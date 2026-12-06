import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from 'recharts';
import { useDataset } from '../context/DatasetContext';
import {
  computeCityMetrics,
  computeCostRatingCorrelation,
  computeCuisineMetrics,
  computeDashboardSummary,
  computeRatingDistribution,
} from '../utils/analyticsEngine';

export function PerformanceAnalytics() {
  const { activeRecords } = useDataset();
  const [cityFilter, setCityFilter] = useState<string>('All');
  const [rankingTab, setRankingTab] = useState<'top' | 'lowest'>('top');

  const cities = useMemo(
    () => ['All', ...Array.from(new Set(activeRecords.map((r) => r.city))).sort()],
    [activeRecords],
  );

  const scopedRecords = useMemo(
    () =>
      cityFilter === 'All'
        ? activeRecords
        : activeRecords.filter((r) => r.city === cityFilter),
    [activeRecords, cityFilter],
  );

  const summary = useMemo(() => computeDashboardSummary(scopedRecords), [scopedRecords]);
  const cityMetrics = useMemo(() => computeCityMetrics(activeRecords), [activeRecords]);
  const cuisineMetrics = useMemo(() => computeCuisineMetrics(scopedRecords), [scopedRecords]);
  const ratingDistribution = useMemo(() => computeRatingDistribution(scopedRecords), [scopedRecords]);
  const correlationR = useMemo(() => computeCostRatingCorrelation(scopedRecords), [scopedRecords]);

  const scatterData = useMemo(
    () =>
      scopedRecords.map((r) => ({
        name: r.restaurant_name,
        city: r.city,
        cost: r.average_cost,
        rating: r.rating,
        reviews: r.total_reviews,
      })),
    [scopedRecords],
  );

  const rankedList = rankingTab === 'top' ? summary.topRated : summary.lowestRated;

  return (
    <div className="space-y-6">
      {/* Scope Filter Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Performance & Pricing Analytics
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Ranking benchmarks, cuisine pricing power, rating histograms, and cost-to-rating correlation
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label htmlFor="analytics-city-select" className="text-xs font-medium text-slate-600">
            Scope:
          </label>
          <select
            id="analytics-city-select"
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
          >
            {cities.map((c) => (
              <option key={c} value={c}>
                {c === 'All' ? 'All 8 Cities' : c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Top 10 & Lowest-Rated Rankings + Rating Distribution */}
      <section className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900">
                {rankingTab === 'top' ? 'Top 10 Highest-Rated Venues' : '10 Lowest-Rated Venues'}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {rankingTab === 'top'
                  ? 'Leading establishments ranked by rating and review count'
                  : 'Underperforming venues needing service or quality intervention'}
              </p>
            </div>
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => setRankingTab('top')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                  rankingTab === 'top'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Top 10
              </button>
              <button
                type="button"
                onClick={() => setRankingTab('lowest')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                  rankingTab === 'lowest'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Lowest-Rated
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-medium text-slate-500">
                  <th className="py-2.5 px-4 font-mono">#</th>
                  <th className="py-2.5 px-4">Name</th>
                  <th className="py-2.5 px-4">City · Area</th>
                  <th className="py-2.5 px-4">Cuisine</th>
                  <th className="py-2.5 px-4 text-right">Rating</th>
                  <th className="py-2.5 px-4 text-right">Cost (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {rankedList.map((item, idx) => (
                  <tr key={item.restaurant_id} className="hover:bg-slate-50/70">
                    <td className="py-2 px-4 font-mono text-xs text-slate-400">{idx + 1}</td>
                    <td className="py-2 px-4 font-medium text-slate-900">{item.restaurant_name}</td>
                    <td className="py-2 px-4 text-xs text-slate-600">{item.city} · {item.area}</td>
                    <td className="py-2 px-4 text-xs text-slate-600">{item.cuisine}</td>
                    <td
                      className={`py-2 px-4 text-right font-mono tabular-nums font-semibold ${
                        rankingTab === 'top' ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {item.rating.toFixed(1)}
                    </td>
                    <td className="py-2 px-4 text-right font-mono tabular-nums text-slate-700">
                      ₹{item.average_cost.toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Rating Distribution Histogram */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900">
              Rating Distribution
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Frequency of establishments across customer rating bands
            </p>
          </div>

          <div className="h-64 w-full my-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ratingDistribution} margin={{ top: 10, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="range" tick={{ fill: '#475569', fontSize: 11 }} tickLine={false} />
                <YAxis tick={{ fill: '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  cursor={{ fill: '#F1F5F9' }}
                  contentStyle={{
                    backgroundColor: '#0B1F3A',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#FFFFFF',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={42}>
                  {ratingDistribution.map((entry, idx) => (
                    <Cell
                      key={entry.range}
                      fill={idx >= 3 ? '#1D4ED8' : idx === 2 ? '#0B1F3A' : '#64748B'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100 text-xs">
            <div>
              <div className="text-slate-500">Top Rated (4.5+)</div>
              <div className="font-mono font-semibold text-slate-900 mt-0.5">
                {ratingDistribution.slice(3).reduce((s, b) => s + b.count, 0)} venues
              </div>
            </div>
            <div>
              <div className="text-slate-500">Moderate (&le;4.2)</div>
              <div className="font-mono font-semibold text-amber-700 mt-0.5">
                {ratingDistribution.slice(0, 2).reduce((s, b) => s + b.count, 0)} venues
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Cuisines & Average Cost by Cuisine */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h3 className="font-display text-base font-semibold text-slate-900">
            Popular Cuisines by Venue Count
          </h3>
          <p className="text-xs text-slate-500 mt-0.5 mb-4">
            Distribution of cuisine categories in {cityFilter === 'All' ? 'all cities' : cityFilter}
          </p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={cuisineMetrics}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 24, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis type="number" tick={{ fill: '#475569', fontSize: 11 }} tickLine={false} />
                <YAxis
                  type="category"
                  dataKey="cuisine"
                  width={120}
                  tick={{ fill: '#334155', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#F1F5F9' }}
                  contentStyle={{
                    backgroundColor: '#0B1F3A',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#FFFFFF',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" name="Venues" fill="#0B1F3A" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h3 className="font-display text-base font-semibold text-slate-900">
            Average Cost by Cuisine (₹ for Two)
          </h3>
          <p className="text-xs text-slate-500 mt-0.5 mb-4">
            Comparing dining expenditure across cuisines
          </p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={[...cuisineMetrics].sort((a, b) => b.avgCost - a.avgCost)}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 24, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis type="number" tick={{ fill: '#475569', fontSize: 11 }} tickLine={false} />
                <YAxis
                  type="category"
                  dataKey="cuisine"
                  width={120}
                  tick={{ fill: '#334155', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#F1F5F9' }}
                  contentStyle={{
                    backgroundColor: '#0B1F3A',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#FFFFFF',
                    fontSize: '12px',
                  }}
                  formatter={(v) => [`₹${Number(v ?? 0).toLocaleString('en-IN')}`, 'Avg Cost']}
                />
                <Bar dataKey="avgCost" name="Avg Cost" fill="#1D4ED8" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* City-wise Comparison & Price vs Rating Scatter */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h3 className="font-display text-base font-semibold text-slate-900">
            City-Wise Average Cost Comparison
          </h3>
          <p className="text-xs text-slate-500 mt-0.5 mb-4">
            Mean cost for two diners across all 8 metropolitan and Tier-2 markets
          </p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[...cityMetrics].sort((a, b) => b.avgCost - a.avgCost)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="city" tick={{ fill: '#475569', fontSize: 11 }} tickLine={false} />
                <YAxis tick={{ fill: '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  cursor={{ fill: '#F1F5F9' }}
                  contentStyle={{
                    backgroundColor: '#0B1F3A',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#FFFFFF',
                    fontSize: '12px',
                  }}
                  formatter={(v) => [`₹${Number(v ?? 0).toLocaleString('en-IN')}`, 'Avg Cost']}
                />
                <Bar dataKey="avgCost" fill="#0B1F3A" radius={[6, 6, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-start justify-between gap-2 mb-4">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900">
                Price vs. Rating Analysis
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Relationship between average dining cost (₹) and customer rating
              </p>
            </div>
            <div className="text-right shrink-0">
              <div className="text-[11px] text-slate-500">Pearson Correlation</div>
              <div className="font-mono text-sm font-semibold text-[#1D4ED8] tabular-nums">
                r = {correlationR}
              </div>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 10, right: 12, bottom: 8, left: -8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis
                  type="number"
                  dataKey="cost"
                  name="Avg Cost"
                  unit="₹"
                  tick={{ fill: '#475569', fontSize: 11 }}
                />
                <YAxis
                  type="number"
                  dataKey="rating"
                  name="Rating"
                  domain={[3.6, 5.0]}
                  tick={{ fill: '#475569', fontSize: 11 }}
                />
                <ZAxis type="number" dataKey="reviews" range={[35, 220]} name="Reviews" />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3' }}
                  contentStyle={{
                    backgroundColor: '#0B1F3A',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#FFFFFF',
                    fontSize: '12px',
                  }}
                  formatter={(value, name) => {
                    if (name === 'Avg Cost') return [`₹${Number(value ?? 0)}`, name];
                    return [value, name];
                  }}
                />
                <Scatter name="Establishments" data={scatterData} fill="#1D4ED8" fillOpacity={0.72} />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>
    </div>
  );
}
