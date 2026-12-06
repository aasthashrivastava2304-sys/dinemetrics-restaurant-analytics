"""
DineMetrics – Exploratory Data Analysis & Cleaning Script (Pandas + NumPy)
Analyzes simulated restaurant and cafe performance across 8 Indian cities.
"""

from pathlib import Path
import json
import numpy as np
import pandas as pd

DATA_PATH = Path(__file__).resolve().parent.parent / "data" / "restaurants_sample.csv"
OUTPUT_DIR = Path(__file__).resolve().parent / "output"


def infer_price_range(cost: float) -> str:
    if cost <= 450:
        return "Budget"
    if cost < 1500:
        return "Mid-Range"
    return "Premium"


def load_and_clean_dataset(csv_path: Path) -> tuple[pd.DataFrame, dict]:
    df = pd.read_csv(csv_path)
    raw_count = int(len(df))

    missing_before = df.isna().sum().to_dict()
    duplicate_ids = int(df.duplicated(subset=["restaurant_id"]).sum())

    # Drop records missing essential identifiers
    df = df.dropna(subset=["restaurant_name", "city"]).copy()
    df = df.drop_duplicates(subset=["restaurant_id"], keep="first")

    # Numeric imputation using NumPy/Pandas statistics
    if df["rating"].isna().any():
        df["rating"] = df["rating"].fillna(round(float(df["rating"].mean()), 1))
    if df["average_cost"].isna().any():
        df["average_cost"] = df["average_cost"].fillna(float(df["average_cost"].median()))
    if df["total_reviews"].isna().any():
        df["total_reviews"] = df["total_reviews"].fillna(float(df["total_reviews"].median()))

    df["area"] = df["area"].fillna("Central District")
    df["cuisine"] = df["cuisine"].fillna("North Indian")
    df["rating"] = np.clip(df["rating"].astype(float), 1.0, 5.0).round(1)
    df["average_cost"] = df["average_cost"].astype(int)
    df["total_reviews"] = df["total_reviews"].astype(int)
    df["price_range"] = df.apply(
        lambda row: row["price_range"]
        if pd.notna(row["price_range"]) and str(row["price_range"]).strip() != ""
        else infer_price_range(row["average_cost"]),
        axis=1,
    )

    report = {
        "raw_rows": raw_count,
        "cleaned_rows": int(len(df)),
        "duplicates_removed": duplicate_ids,
        "missing_before_cleaning": {k: int(v) for k, v in missing_before.items()},
    }
    return df, report


def compute_analytics(df: pd.DataFrame) -> dict:
    total_restaurants = int((df["restaurant_type"] == "Restaurant").sum())
    total_cafes = int((df["restaurant_type"] == "Cafe").sum())

    # Pearson correlation between average_cost and rating using NumPy
    corr_matrix = np.corrcoef(df["average_cost"].to_numpy(), df["rating"].to_numpy())
    price_rating_corr = round(float(corr_matrix[0, 1]), 3)

    city_summary = (
        df.groupby("city")
        .agg(
            venue_count=("restaurant_id", "count"),
            avg_rating=("rating", "mean"),
            avg_cost=("average_cost", "mean"),
            total_reviews=("total_reviews", "sum"),
        )
        .round({"avg_rating": 2, "avg_cost": 0})
        .reset_index()
        .sort_values(by="avg_rating", ascending=False)
    )

    cuisine_summary = (
        df.groupby("cuisine")
        .agg(
            venue_count=("restaurant_id", "count"),
            avg_rating=("rating", "mean"),
            avg_cost=("average_cost", "mean"),
        )
        .round({"avg_rating": 2, "avg_cost": 0})
        .reset_index()
        .sort_values(by="venue_count", ascending=False)
    )

    top_10 = df.sort_values(by=["rating", "total_reviews"], ascending=[False, False]).head(10)
    lowest_10 = df.sort_values(by=["rating", "total_reviews"], ascending=[True, True]).head(10)

    return {
        "kpis": {
            "total_establishments": int(len(df)),
            "total_restaurants": total_restaurants,
            "total_cafes": total_cafes,
            "average_rating": round(float(df["rating"].mean()), 2),
            "total_reviews": int(df["total_reviews"].sum()),
            "average_cost_inr": int(round(float(df["average_cost"].mean()))),
            "cities_covered": int(df["city"].nunique()),
            "cost_rating_pearson_r": price_rating_corr,
        },
        "city_summary": city_summary.to_dict(orient="records"),
        "cuisine_summary": cuisine_summary.to_dict(orient="records"),
        "top_10_restaurants": top_10[
            ["restaurant_id", "restaurant_name", "city", "cuisine", "rating", "average_cost"]
        ].to_dict(orient="records"),
        "lowest_10_restaurants": lowest_10[
            ["restaurant_id", "restaurant_name", "city", "cuisine", "rating", "average_cost"]
        ].to_dict(orient="records"),
    }


def main() -> None:
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    cleaned_df, quality_report = load_and_clean_dataset(DATA_PATH)
    analytics = compute_analytics(cleaned_df)

    cleaned_csv_path = OUTPUT_DIR / "cleaned_restaurants.csv"
    summary_json_path = OUTPUT_DIR / "analytics_summary.json"

    cleaned_df.to_csv(cleaned_csv_path, index=False)
    with open(summary_json_path, "w", encoding="utf-8") as f:
        json.dump({"quality_report": quality_report, "analytics": analytics}, f, indent=2)

    print("=== DineMetrics Python EDA Summary (Simulated Dataset) ===")
    print(json.dumps(analytics["kpis"], indent=2))
    print(f"\nExported cleaned dataset -> {cleaned_csv_path}")
    print(f"Exported analytics summary -> {summary_json_path}")


if __name__ == "__main__":
    main()
