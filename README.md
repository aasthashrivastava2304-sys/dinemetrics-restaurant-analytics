# DineMetrics – Restaurant Performance Analytics

A full-stack, college-ready minor project for analyzing multi-city Indian restaurant and cafe performance using interactive React visualizations, a live CSV cleaning pipeline, and reproducible Python (Pandas/NumPy), FastAPI, and SQLite modules.

> **Dataset Overview:** All 274 default records in `data/restaurants_sample.csv` cover real restaurants, cafes, street food stalls, and 5-star hotel dining establishments across 8 Indian cities (Bhopal, Indore, Mumbai, Delhi, Bengaluru, Pune, Jaipur, and Hyderabad) curated for academic analytics demonstration.

---

## Features

1. **Home Dashboard**: KPI cards (total restaurants, cafes, average rating, total customer reviews, average cost for two, cities covered), interactive city performance chart, establishment/price mix, and top-rated venues.
2. **Restaurant Explorer**: Search by name/area, multi-select filtering (city, dynamic area, cuisine, type, minimum rating, price tier), column sorting, and a slide-over detail drawer with city benchmarks.
3. **Performance Analytics**: Top 10 vs. Lowest-Rated tables, rating distribution histogram, popular cuisines, average cost by cuisine, city-wise cost comparison, and Price vs. Rating scatter plot with Pearson correlation ($r$).
4. **Customer Review Analysis**: Positive, neutral, and negative review sentiment share, city-wise stacked sentiment bars, rating band satisfaction table, and customer preference drivers.
5. **Location Analysis**: City distribution (restaurants vs. cafes), area-wise comparison table, top cuisines by city, and neighbourhood ratings.
6. **Data Management**: CSV upload, schema validation, missing value detection, duplicate removal, dirty-data quality testing, raw vs. cleaned preview, sample CSV download, and cleaned CSV export.
7. **About Project**: Project overview, technology stack, methodology, academic report summary, and 10-slide viva presentation outline.

---

## Project Structure

```text
├── backend/
│   └── main.py                  # FastAPI + SQLite + Pandas/NumPy REST API
├── data/
│   └── restaurants_sample.csv   # 274 restaurant & cafe records across 8 Indian cities
├── docs/
│   └── ACADEMIC_REPORT.md       # Complete college minor project report & presentation outline
├── public/data/
│   └── restaurants_sample.csv   # Public CSV copy for direct browser access
├── python/
│   └── eda_analysis.py          # Standalone Pandas & NumPy EDA and cleaning script
├── src/
│   ├── components/Layout.tsx    # Navy & White sidebar + top bar shell
│   ├── context/DatasetContext.tsx
│   ├── data/simulatedRestaurants.ts
│   ├── pages/                   # 7 application pages
│   ├── types/restaurant.ts
│   ├── utils/analyticsEngine.ts
│   └── utils/csvProcessor.ts
├── package.json
├── requirements.txt
└── README.md
```

---

## Setup & Execution Instructions

### 1. Run the Frontend Web Application (React + Vite)
```bash
npm install
npm run dev
```
Open `http://localhost:3000` in your browser.

Build for production:
```bash
npm run build
```

### 2. Run the Python Data Analysis Script (Pandas & NumPy)
```bash
python3 -m venv .venv
source .venv/bin/activate   # On Windows: .venv\Scripts\activate
pip install -r requirements.txt
python python/eda_analysis.py
```
Outputs cleaned CSV and summary JSON inside `python/output/`.

### 3. Run the Optional FastAPI + SQLite Backend
```bash
uvicorn backend.main:app --reload --port 8000
```
Interactive Swagger API docs will be available at `http://localhost:8000/docs`.
