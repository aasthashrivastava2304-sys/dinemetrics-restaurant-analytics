"""
DineMetrics – FastAPI + SQLite + Pandas/NumPy Backend API
Run locally with: uvicorn backend.main:app --reload --port 8000
"""

from contextlib import asynccontextmanager
import io
from pathlib import Path
import sqlite3
from typing import Optional

from fastapi import FastAPI, File, HTTPException, Query, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
import numpy as np
import pandas as pd

BASE_DIR = Path(__file__).resolve().parent.parent
SAMPLE_CSV_PATH = BASE_DIR / "data" / "restaurants_sample.csv"
DB_PATH = Path(__file__).resolve().parent / "dinemetrics.db"

REQUIRED_COLUMNS = {
    "restaurant_id",
    "restaurant_name",
    "city",
    "area",
    "restaurant_type",
    "cuisine",
    "rating",
    "average_cost",
    "total_reviews",
    "price_range",
}


def get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    with get_connection() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS restaurants (
                restaurant_id TEXT PRIMARY KEY,
                restaurant_name TEXT NOT NULL,
                city TEXT NOT NULL,
                area TEXT NOT NULL,
                restaurant_type TEXT NOT NULL,
                cuisine TEXT NOT NULL,
                rating REAL NOT NULL,
                average_cost INTEGER NOT NULL,
                total_reviews INTEGER NOT NULL,
                price_range TEXT NOT NULL
            )
            """
        )
        count = conn.execute("SELECT COUNT(*) FROM restaurants").fetchone()[0]
        if count == 0 and SAMPLE_CSV_PATH.exists():
            df = pd.read_csv(SAMPLE_CSV_PATH)
            df.to_sql("restaurants", conn, if_exists="append", index=False)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_db()
    yield


app = FastAPI(
    title="DineMetrics – Restaurant Performance Analytics API",
    version="1.0.0",
    description="REST API backed by SQLite, Pandas, and NumPy analyzing simulated Indian restaurant data.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


def load_df() -> pd.DataFrame:
    with get_connection() as conn:
        return pd.read_sql_query("SELECT * FROM restaurants", conn)


@app.get("/api/health")
def health_check():
    df = load_df()
    return {"status": "ok", "records": int(len(df)), "dataset": "Simulated Sample Data"}


@app.get("/api/restaurants")
def list_restaurants(
    city: Optional[str] = Query(default=None),
    area: Optional[str] = Query(default=None),
    cuisine: Optional[str] = Query(default=None),
    restaurant_type: Optional[str] = Query(default=None),
    min_rating: float = Query(default=0.0, ge=0.0, le=5.0),
    price_range: Optional[str] = Query(default=None),
    search: Optional[str] = Query(default=None),
):
    df = load_df()
    if city and city != "All":
        df = df[df["city"] == city]
    if area and area != "All":
        df = df[df["area"] == area]
    if cuisine and cuisine != "All":
        df = df[df["cuisine"] == cuisine]
    if restaurant_type and restaurant_type != "All":
        df = df[df["restaurant_type"] == restaurant_type]
    if min_rating > 0:
        df = df[df["rating"] >= min_rating]
    if price_range and price_range != "All":
        df = df[df["price_range"] == price_range]
    if search:
        q = search.strip().lower()
        df = df[
            df["restaurant_name"].str.lower().str.contains(q, na=False)
            | df["area"].str.lower().str.contains(q, na=False)
        ]

    return {"count": int(len(df)), "data": df.to_dict(orient="records")}


@app.get("/api/analytics/summary")
def analytics_summary():
    df = load_df()
    if df.empty:
        return {"total_venues": 0}

    return {
        "total_venues": int(len(df)),
        "total_restaurants": int((df["restaurant_type"] == "Restaurant").sum()),
        "total_cafes": int((df["restaurant_type"] == "Cafe").sum()),
        "average_rating": round(float(df["rating"].mean()), 2),
        "total_reviews": int(df["total_reviews"].sum()),
        "average_cost": int(round(float(df["average_cost"].mean()))),
        "cities_covered": int(df["city"].nunique()),
        "top_rated": df.sort_values(by=["rating", "total_reviews"], ascending=[False, False])
        .head(10)
        .to_dict(orient="records"),
    }


@app.get("/api/analytics/performance")
def analytics_performance(city: Optional[str] = Query(default=None)):
    df = load_df()
    if city and city != "All":
        df = df[df["city"] == city]

    corr = 0.0
    if len(df) >= 2:
        corr = round(float(np.corrcoef(df["average_cost"], df["rating"])[0, 1]), 3)

    cuisine_stats = (
        df.groupby("cuisine")
        .agg(count=("restaurant_id", "count"), avg_rating=("rating", "mean"), avg_cost=("average_cost", "mean"))
        .round({"avg_rating": 2, "avg_cost": 0})
        .reset_index()
        .sort_values(by="count", ascending=False)
    )

    return {
        "pearson_cost_rating": corr,
        "top_10": df.sort_values(by=["rating", "total_reviews"], ascending=[False, False])
        .head(10)
        .to_dict(orient="records"),
        "lowest_10": df.sort_values(by=["rating", "total_reviews"], ascending=[True, True])
        .head(10)
        .to_dict(orient="records"),
        "cuisines": cuisine_stats.to_dict(orient="records"),
    }


@app.get("/api/analytics/locations")
def analytics_locations():
    df = load_df()
    by_city = (
        df.groupby("city")
        .agg(
            total=("restaurant_id", "count"),
            avg_rating=("rating", "mean"),
            avg_cost=("average_cost", "mean"),
            total_reviews=("total_reviews", "sum"),
        )
        .round({"avg_rating": 2, "avg_cost": 0})
        .reset_index()
    )
    by_area = (
        df.groupby(["city", "area"])
        .agg(count=("restaurant_id", "count"), avg_rating=("rating", "mean"), avg_cost=("average_cost", "mean"))
        .round({"avg_rating": 2, "avg_cost": 0})
        .reset_index()
    )
    return {
        "cities": by_city.to_dict(orient="records"),
        "areas": by_area.to_dict(orient="records"),
    }


@app.post("/api/data/upload-csv")
async def upload_csv(file: UploadFile = File(...)):
    if not file.filename or not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only .csv files are accepted.")

    raw_bytes = await file.read()
    try:
        df = pd.read_csv(io.BytesIO(raw_bytes))
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Failed to parse CSV: {exc}") from exc

    missing_cols = REQUIRED_COLUMNS - set(df.columns.str.strip())
    if missing_cols:
        raise HTTPException(status_code=400, detail=f"Missing required columns: {sorted(missing_cols)}")

    missing_values = int(df.isna().sum().sum())
    duplicates = int(df.duplicated(subset=["restaurant_id"]).sum())

    # Clean & persist to SQLite
    df = df.dropna(subset=["restaurant_name", "city"]).drop_duplicates(subset=["restaurant_id"], keep="first")
    df["rating"] = df["rating"].fillna(round(float(df["rating"].mean() or 4.0), 1)).astype(float)
    df["average_cost"] = df["average_cost"].fillna(int(df["average_cost"].median() or 750)).astype(int)
    df["total_reviews"] = df["total_reviews"].fillna(int(df["total_reviews"].median() or 500)).astype(int)
    df["area"] = df["area"].fillna("Central District")
    df["cuisine"] = df["cuisine"].fillna("North Indian")
    df["price_range"] = df["price_range"].fillna("Mid-Range")

    with get_connection() as conn:
        conn.execute("DELETE FROM restaurants")
        df[list(REQUIRED_COLUMNS)].to_sql("restaurants", conn, if_exists="append", index=False)

    return {
        "message": "CSV uploaded, cleaned, and persisted to SQLite.",
        "rows_persisted": int(len(df)),
        "missing_values_imputed": missing_values,
        "duplicates_removed": duplicates,
    }


@app.get("/api/data/export")
def export_csv():
    df = load_df()
    buffer = io.StringIO()
    df.to_csv(buffer, index=False)
    buffer.seek(0)
    return StreamingResponse(
        iter([buffer.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=dinemetrics_export.csv"},
    )
