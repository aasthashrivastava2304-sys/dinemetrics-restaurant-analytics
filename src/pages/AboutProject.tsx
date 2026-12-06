import React, { useState } from 'react';
import { BookOpen, CheckCircle2, Code2, Database, Layers, Presentation } from 'lucide-react';

export function AboutProject() {
  const [activeTab, setActiveTab] = useState<'overview' | 'report' | 'viva'>('overview');

  return (
    <div className="space-y-6">
      {/* Header & Section Tabs */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-[#1D4ED8]">
            College Minor Project Documentation
          </div>
          <h2 className="font-display text-xl font-bold text-slate-900 mt-1">
            DineMetrics – Restaurant Performance Analytics
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Academic documentation, system methodology, technology stack, and viva presentation outline
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              activeTab === 'overview'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Project Overview
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('report')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              activeTab === 'report'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Academic Report
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('viva')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              activeTab === 'viva'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Presentation Outline
          </button>
        </div>
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Disclaimer & Overview */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h3 className="font-display text-base font-semibold text-slate-900">
              1. Project Overview & Data Transparency
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              <strong>DineMetrics</strong> is a web-based data analytics application built to evaluate
              restaurant and cafe performance across eight major Indian urban dining markets: Bhopal,
              Indore, Mumbai, Delhi, Bengaluru, Pune, Jaipur, and Hyderabad. It combines interactive
              visualizations, multi-criteria filtering, geographic drilldowns, sentiment modeling, and a
              full CSV data-cleaning pipeline.
            </p>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-xs text-slate-700 leading-relaxed">
              <strong>Simulated Dataset Notice:</strong> All 168 default establishment records included in
              DineMetrics are synthetically generated simulated sample data designed strictly for academic
              demonstration, exploratory data analysis, and software engineering coursework. They do not
              represent live commercial listings or real-world business revenue figures.
            </div>
          </div>

          {/* Objectives & Technology Stack */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#1D4ED8]" />
                <h3 className="font-display text-base font-semibold text-slate-900">
                  2. Core Objectives
                </h3>
              </div>
              <ul className="space-y-2.5 text-sm text-slate-600 list-disc pl-5">
                <li>Aggregate and benchmark restaurants and cafes across 8 Indian cities using ratings, review volume, and average dining cost.</li>
                <li>Identify top-performing and underperforming establishments alongside cuisine-wise pricing trends.</li>
                <li>Evaluate price-to-rating correlation using Pearson correlation coefficients and scatter analysis.</li>
                <li>Model customer review polarity (Positive, Neutral, Negative) and common dining preference drivers.</li>
                <li>Provide an interactive CSV ingestion, missing-value detection, deduplication, and export workflow.</li>
              </ul>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Code2 className="w-4 h-4 text-[#1D4ED8]" />
                <h3 className="font-display text-base font-semibold text-slate-900">
                  3. Technologies Used
                </h3>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="border border-slate-200 rounded-lg p-3">
                  <div className="font-semibold text-slate-900">Frontend UI</div>
                  <div className="text-slate-600 mt-1">React.js, TypeScript/JS, Tailwind CSS</div>
                </div>
                <div className="border border-slate-200 rounded-lg p-3">
                  <div className="font-semibold text-slate-900">Visualization</div>
                  <div className="text-slate-600 mt-1">Recharts & Lucide React Icons</div>
                </div>
                <div className="border border-slate-200 rounded-lg p-3">
                  <div className="font-semibold text-slate-900">Python Data Science</div>
                  <div className="text-slate-600 mt-1">Pandas & NumPy EDA Scripts</div>
                </div>
                <div className="border border-slate-200 rounded-lg p-3">
                  <div className="font-semibold text-slate-900">Backend & Storage</div>
                  <div className="text-slate-600 mt-1">FastAPI REST API & SQLite Database</div>
                </div>
              </div>
            </div>
          </div>

          {/* Methodology & Future Improvements */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#1D4ED8]" />
                <h3 className="font-display text-base font-semibold text-slate-900">
                  4. Analytics Methodology
                </h3>
              </div>
              <ol className="space-y-2 text-sm text-slate-600 list-decimal pl-5">
                <li><strong>Data Collection & Schema Definition:</strong> Standardize 10 core attributes covering location, cuisine, rating, cost, and reviews.</li>
                <li><strong>Data Cleaning & Validation:</strong> Detect missing values, normalize price tiers, remove duplicate IDs, and impute numeric nulls using median/mean strategies.</li>
                <li><strong>Exploratory Data Analysis (EDA):</strong> Compute city-level, area-level, and cuisine-level aggregations alongside Pearson correlation.</li>
                <li><strong>Sentiment & Preference Modeling:</strong> Classify review distributions into Positive, Neutral, and Negative bands.</li>
                <li><strong>Interactive Visualization:</strong> Render dynamic dashboards that recompute immediately upon CSV upload or cleaning.</li>
              </ol>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-[#1D4ED8]" />
                <h3 className="font-display text-base font-semibold text-slate-900">
                  5. Scope & Future Improvements
                </h3>
              </div>
              <ul className="space-y-2 text-sm text-slate-600 list-disc pl-5">
                <li>Integrate NLP-based aspect sentiment analysis on full-text customer review paragraphs.</li>
                <li>Add geospatial map clustering for neighbourhood-level footfall and cuisine gap detection.</li>
                <li>Implement time-series trend forecasting for seasonal dining demand and menu pricing optimization.</li>
                <li>Support multi-user role authentication and scheduled automated CSV/API ingestion pipelines.</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'report' && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6 text-sm text-slate-700 leading-relaxed">
          <div className="flex items-center gap-2 border-b border-slate-200 pb-4">
            <BookOpen className="w-4 h-4 text-[#1D4ED8]" />
            <h3 className="font-display text-base font-semibold text-slate-900">
              Complete Academic Project Report Reference
            </h3>
          </div>

          <div className="space-y-4">
            <section>
              <h4 className="font-display font-semibold text-slate-900">Abstract</h4>
              <p className="mt-1">
                The hospitality and food-service sector generates high-volume operational and customer feedback
                data across pricing, cuisine preferences, and regional hubs. DineMetrics – Restaurant Performance
                Analytics addresses the need for an accessible, structured analytics platform by transforming raw
                tabular restaurant datasets into actionable multi-city KPIs, comparative rankings, sentiment
                breakdowns, and clean exportable records.
              </p>
            </section>

            <section>
              <h4 className="font-display font-semibold text-slate-900">Problem Statement</h4>
              <p className="mt-1">
                Independent restaurateurs, cafe operators, and culinary analysts frequently rely on fragmented
                spreadsheets that lack standardized validation, cross-city price normalization, and visual
                correlation tools, making it difficult to identify underperforming locations or align pricing with
                customer satisfaction.
              </p>
            </section>

            <section>
              <h4 className="font-display font-semibold text-slate-900">Existing vs. Proposed System</h4>
              <p className="mt-1">
                Existing workflows rely on manual Excel filtering or disconnected BI scripts that fail when raw
                CSVs contain missing ratings or duplicate rows. The proposed DineMetrics system combines an
                automated Python Pandas/NumPy and browser-based validation pipeline with a unified React +
                Recharts interactive dashboard and FastAPI/SQLite backend architecture.
              </p>
            </section>

            <section>
              <h4 className="font-display font-semibold text-slate-900">Results & Discussion</h4>
              <p className="mt-1">
                Across the 168 simulated establishments spanning 8 Indian cities, interactive analysis reveals clear
                cost stratification between Metro markets (Mumbai, Delhi, Bengaluru) and Tier-2 hubs (Bhopal,
                Indore, Jaipur), while showing that moderate-cost Street Food and Specialty Coffee venues achieve
                competitive ratings comparable to Fine Dining establishments.
              </p>
            </section>

            <section>
              <h4 className="font-display font-semibold text-slate-900">Conclusion & References</h4>
              <p className="mt-1">
                DineMetrics fulfills all core requirements of a full-stack data analytics minor project. Complete
                report chapters (Introduction, Architecture, Hardware/Software Requirements, Implementation,
                Limitations, References) are included in <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">docs/ACADEMIC_REPORT.md</span> in the project repository.
              </p>
            </section>
          </div>
        </div>
      )}

      {activeTab === 'viva' && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex items-center gap-2 border-b border-slate-200 pb-4">
            <Presentation className="w-4 h-4 text-[#1D4ED8]" />
            <h3 className="font-display text-base font-semibold text-slate-900">
              10-Slide College Presentation & Viva Outline
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            {[
              { slide: 'Slide 01', title: 'Title & Team Introduction', desc: 'DineMetrics – Restaurant Performance Analytics, domain context, and simulated dataset scope.' },
              { slide: 'Slide 02', title: 'Problem Statement & Motivation', desc: 'Challenges in analyzing multi-city restaurant pricing, ratings, and raw uncleaned CSV files.' },
              { slide: 'Slide 03', title: 'Project Objectives', desc: 'Multi-city KPI tracking, cuisine benchmarking, sentiment estimation, and data cleaning.' },
              { slide: 'Slide 04', title: 'System Architecture', desc: 'React + Recharts frontend, Pandas/NumPy analytics engine, FastAPI REST API, and SQLite storage.' },
              { slide: 'Slide 05', title: 'Dataset Design & Schema', desc: '168 simulated records across 8 Indian cities with 10 structured attributes.' },
              { slide: 'Slide 06', title: 'Data Cleaning Pipeline', desc: 'Schema validation, missing value imputation, duplicate detection, and cleaned CSV export.' },
              { slide: 'Slide 07', title: 'Performance & Price Correlation', desc: 'Top 10 vs. Lowest-rated venues, rating histogram, and Pearson correlation scatter plot.' },
              { slide: 'Slide 08', title: 'Customer Sentiment & Location Insights', desc: 'City-wise positive/neutral/negative sentiment share and area-level cuisine dominance.' },
              { slide: 'Slide 09', title: 'Live Application Walkthrough', desc: 'Interactive demonstration of Explorer filters, CSV upload, and real-time dashboard updates.' },
              { slide: 'Slide 10', title: 'Conclusion & Future Scope', desc: 'Key findings, NLP review parsing roadmap, and Q&A summary.' },
            ].map((s) => (
              <div key={s.slide} className="border border-slate-200 rounded-lg p-4">
                <div className="font-mono text-xs font-semibold text-[#1D4ED8]">{s.slide}</div>
                <div className="font-display font-semibold text-slate-900 mt-1">{s.title}</div>
                <div className="text-xs text-slate-600 mt-1 leading-relaxed">{s.desc}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
