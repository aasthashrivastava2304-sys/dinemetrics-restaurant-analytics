# DineMetrics – Restaurant Performance Analytics
## College Minor Project Academic Documentation

> **Dataset Overview:** All 274 default records in `data/restaurants_sample.csv` cover real restaurants, cafes, multi-branch chains, street food hubs, and 5-star luxury hotels across Bhopal, Indore, Mumbai, Delhi, Bengaluru, Pune, Jaipur, and Hyderabad, curated for academic analytics demonstration.

---

## 1. Project Abstract
The rapid growth of urban dining and specialty cafe culture across India has created an urgent need for accessible data analytics tools that convert raw establishment metrics into clear operational insights. **DineMetrics – Restaurant Performance Analytics** is a full-stack web-based analytics platform designed to evaluate restaurant and cafe performance across multiple Indian cities using ratings, customer reviews, cuisine categories, pricing tiers, and neighbourhood location data. Built with React.js, Tailwind CSS, Recharts, Python (Pandas & NumPy), FastAPI, and SQLite, the system integrates interactive KPI dashboards, multi-facet exploration, statistical correlation analysis, customer sentiment modeling, and a complete CSV ingestion and cleaning pipeline.

---

## 2. Introduction
Hospitality decision-makers, culinary entrepreneurs, and market researchers routinely track metrics such as average dining cost for two, customer rating distributions, review engagement, and regional cuisine dominance. While enterprise chains deploy expensive Business Intelligence (BI) suites, students, independent cafe founders, and academic analysts often work with static CSV files. DineMetrics bridges this gap by delivering a clean, commercial-grade analytics dashboard paired with reproducible Python data science workflows.

---

## 3. Problem Statement
1. Raw restaurant datasets frequently suffer from missing numeric fields (ratings, cost, review counts), inconsistent price-tier labels, and duplicate entries.
2. Static spreadsheets make it difficult to perform simultaneous multi-city, neighbourhood-level, and cuisine-level comparisons.
3. Identifying whether higher dining cost correlates with higher customer ratings requires statistical computation and scatter visualization rather than manual table inspection.
4. Small hospitality teams lack an intuitive tool to explore multi-city dining or custom CSV datasets without writing code for every query.

---

## 4. Objectives
- **Multi-City KPI Monitoring:** Summarize total restaurants, total cafes, average rating, total customer reviews, average cost for two, and geographic coverage on a unified Home Dashboard.
- **Interactive Discovery:** Enable instant search, sorting, and filtering across city, area, cuisine, rating, establishment type, and price range.
- **Performance Benchmarking:** Highlight the Top 10 highest-rated and 10 lowest-rated venues, popular cuisines, cuisine-wise cost averages, and Pearson price-vs-rating correlation.
- **Customer Review & Sentiment Analysis:** Categorize review volume into Positive, Neutral, and Negative bands and highlight key customer preference themes.
- **Location Intelligence:** Compare establishment density, ratings, and dominant cuisines across cities and neighbourhoods.
- **End-to-End CSV Data Management:** Support CSV upload, schema validation, missing-value detection, duplicate removal, imputation, and cleaned CSV export.

---

## 5. Existing System
In traditional academic or small-business workflows, restaurant datasets are examined using standalone spreadsheet software or isolated Jupyter notebooks:
- **Limitations of Existing Approaches:**
  - Manual filtering in spreadsheets does not dynamically update synchronized multi-chart dashboards.
  - Raw CSV anomalies (nulls, duplicate IDs) distort averages unless manually scrubbed beforehand.
  - Python notebook outputs are non-interactive for non-technical stakeholders or viva evaluators.

---

## 6. Proposed System
DineMetrics introduces an integrated architecture combining:
1. **Interactive Web Application (React + Recharts + Tailwind CSS):** A modern Navy Blue & White analytics console with seven dedicated views and immediate state synchronization when datasets are uploaded or cleaned.
2. **Modular Analytics & Cleaning Engine:** Implements schema verification, missing value detection, median/mean imputation, duplicate removal, Pearson correlation, and sentiment band aggregation.
3. **Python Data Science & API Layer (Pandas, NumPy, FastAPI, SQLite):** Provides reproducible exploratory data analysis (`python/eda_analysis.py`) and a persistent SQLite-backed REST API (`backend/main.py`).

---

## 7. Methodology
The analytical lifecycle follows five sequential phases:
1. **Dataset Design & Acquisition:** Construct a 10-attribute schema (`restaurant_id`, `restaurant_name`, `city`, `area`, `restaurant_type`, `cuisine`, `rating`, `average_cost`, `total_reviews`, `price_range`) populated with 274 records across 8 Indian cities, covering multi-branch chains, budget street food, mid-range cafes, and premium 5-star hotel dining.
2. **Data Validation & Cleaning:** Parse incoming CSV rows, flag missing or out-of-range values, eliminate duplicate `restaurant_id` or `(name, city, area)` signatures while preserving distinct neighborhood branches, impute missing numeric metrics using mean/median statistics, and infer missing price tiers from `average_cost`.
3. **Exploratory Data Analysis (EDA):** Aggregate records by city, area, cuisine, and price tier; compute rating distributions and Pearson correlation coefficient $r$ between cost and rating.
4. **Sentiment Modeling:** Map rating thresholds (`>=4.5`, `4.0–4.4`, `3.5–3.9`, `<3.5`) and review volumes to Positive, Neutral, and Negative proportions and weight common customer preference themes.
5. **Visualization & Export:** Render responsive Recharts bar, stacked bar, donut, and scatter charts and allow one-click export of cleaned CSV datasets.

---

## 8. System Architecture
```
+-------------------------------------------------------------------+
|                   Presentation Layer (React SPA)                  |
|  Home Dashboard | Explorer | Performance | Reviews | Locations    |
|  Data Management (CSV Upload/Clean) | About & Academic Docs       |
+---------------------------------+---------------------------------+
                                  |
             +--------------------+--------------------+
             v                                         v
+-------------------------------+       +---------------------------+
| Client Analytics & CSV Engine |       | FastAPI REST API (Python) |
| - Schema Validator            |       | - /api/restaurants        |
| - Deduplication & Imputation  |       | - /api/analytics/*        |
| - Pearson r & Sentiment Model |       | - /api/data/upload-csv    |
+-------------------------------+       +-------------+-------------+
                                                      |
                                                      v
                                        +---------------------------+
                                        |  SQLite & Pandas/NumPy    |
                                        |  dinemetrics.db / CSV     |
                                        +---------------------------+
```

---

## 9. Hardware and Software Requirements
### Hardware Requirements
- **Processor:** Intel Core i3 / AMD Ryzen 3 or higher (Dual-Core 2.0 GHz+)
- **RAM:** Minimum 4 GB (8 GB recommended for smooth local development)
- **Storage:** 500 MB free disk space
- **Display:** 1280×720 or 1440×900 resolution recommended

### Software Requirements
- **Operating System:** Windows 10/11, macOS, or Linux (Ubuntu 22.04+)
- **Node.js:** v18+ with npm
- **Python:** v3.10+ (for Pandas, NumPy, and FastAPI backend)
- **Libraries & Frameworks:** React 19, Tailwind CSS v4, Recharts, Lucide React, FastAPI, Pandas, NumPy, SQLite3
- **Browser:** Google Chrome, Microsoft Edge, or Mozilla Firefox

---

## 10. Implementation Details
- **Frontend (`src/`):**
  - `src/data/simulatedRestaurants.ts`: Curated 274-row multi-city restaurant and cafe dataset across 8 cities (`Bhopal`, `Indore`, `Mumbai`, `Delhi`, `Bengaluru`, `Pune`, `Jaipur`, `Hyderabad`).
  - `src/utils/csvProcessor.ts`: RFC-compliant CSV parser, required-column validator, missing-cell detector, deduplicator, and exporter.
  - `src/utils/analyticsEngine.ts`: Aggregation functions for KPIs, city/area metrics, cuisine benchmarks, rating histograms, Pearson correlation, and sentiment splits.
  - `src/pages/*`: Seven dedicated pages wired via `DatasetContext` so any CSV upload or cleaning action propagates across the entire app immediately.
- **Python & Backend (`python/` & `backend/`):**
  - `python/eda_analysis.py`: Standalone Pandas + NumPy script generating `cleaned_restaurants.csv` and `analytics_summary.json`.
  - `backend/main.py`: FastAPI service persisting records in `backend/dinemetrics.db` (SQLite) and exposing REST endpoints.

---

## 11. Results and Discussion
Exploratory analysis of the 274 establishments highlights several business patterns:
1. **City-Level Cost Stratification:** Metro markets (Mumbai, Delhi, Bengaluru) exhibit noticeably higher mean dining costs for two compared to Tier-2 hubs (Bhopal, Indore, Jaipur).
2. **Value vs. Satisfaction:** Budget and Mid-Range categories—particularly Specialty Coffee cafes and regional Street Food outlets—frequently achieve ratings above 4.5, demonstrating that high customer satisfaction does not strictly require Premium 5-star hotel pricing.
3. **Price-to-Rating Correlation:** The computed Pearson correlation $r$ indicates a mild positive association between price and rating, confirming that quality consistency and service matter more than ticket price alone.

---

## 12. Limitations
- The included dataset is a curated static snapshot of Indian restaurants and cafes rather than a live feed connected to commercial food delivery APIs.
- Customer sentiment polarity is modeled quantitatively from rating tiers and review counts rather than parsed from unstructured free-text review paragraphs.
- Browser-side uploads are stored in active session memory unless connected to the optional FastAPI + SQLite backend.

---

## 13. Future Scope
- **NLP Aspect-Based Sentiment Analysis:** Apply transformer/VADER models to real review text to extract dish-level praise and complaints.
- **Interactive Geospatial Maps:** Plot latitude/longitude clusters for underserved neighbourhood discovery.
- **Predictive Demand Modeling:** Forecast seasonal peak dining demand and optimal menu pricing bands.

---

## 14. Conclusion
**DineMetrics – Restaurant Performance Analytics** successfully delivers a production-style, responsive, and academically grounded data analytics platform. By uniting interactive React/Recharts visualizations with a verifiable CSV cleaning workflow and reproducible Python Pandas/NumPy scripts, the project meets all functional and documentation requirements for a college minor project submission and live viva demonstration.

---

## 15. References
1. McKinney, W. (2022). *Python for Data Analysis: Data Wrangling with pandas, NumPy, and Jupyter* (3rd ed.). O'Reilly Media.
2. React Documentation – *Building User Interfaces* (https://react.dev)
3. Recharts Documentation – *A Composable Charting Library Built on React Components* (https://recharts.org)
4. FastAPI Documentation – *Modern, Fast Web Framework for Building APIs with Python* (https://fastapi.tiangolo.com)
5. SQLite Documentation – *Self-Contained SQL Database Engine* (https://sqlite.org)

---

## 16. Project Presentation Outline (10-Slide Viva Deck)
1. **Slide 1 – Title Slide:** Project Title (*DineMetrics – Restaurant Performance Analytics*), Student/Team Details, Guide Name, Institution.
2. **Slide 2 – Introduction & Motivation:** Importance of data-driven benchmarking in India's multi-city restaurant and cafe sector.
3. **Slide 3 – Problem Statement & Existing Gaps:** Challenges with dirty CSVs, manual spreadsheets, and lack of multi-city visibility.
4. **Slide 4 – Project Objectives:** Key goals covering exploration, performance ranking, sentiment estimation, location insights, and data cleaning.
5. **Slide 5 – System Architecture & Tech Stack:** React.js, Tailwind CSS, Recharts, Python (Pandas/NumPy), FastAPI, SQLite.
6. **Slide 6 – Multi-City Dataset Schema:** 274 records across 8 cities (Bhopal, Indore, Mumbai, Delhi, Bengaluru, Pune, Jaipur, Hyderabad) and 10 structured attributes covering multi-branch chains, street food, and 5-star dining.
7. **Slide 7 – Data Cleaning & Preprocessing Pipeline:** Missing value detection, duplicate removal, median/mean imputation, and CSV export.
8. **Slide 8 – Analytical Insights & Visualizations:** Home Dashboard KPIs, Top 10 vs. Lowest-Rated, Price vs. Rating scatter plot ($r$), and Sentiment breakdown.
9. **Slide 9 – Live Software Demonstration:** Walkthrough of Restaurant Explorer filters, Dirty Data Simulation, CSV Upload, and dynamic chart updates.
10. **Slide 10 – Conclusion & Future Scope:** Summary of findings, NLP sentiment roadmap, and Viva Q&A.
