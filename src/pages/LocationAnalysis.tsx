import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useDataset } from '../context/DatasetContext';
import { computeAreaMetrics, computeCityMetrics } from '../utils/analyticsEngine';

export function LocationAnalysis() {
  const { activeRecords } = useDataset();
  const [selectedCity, setSelectedCity] = useState<string>('All');

  const cities = useMemo(
    () => ['All', ...Array.from(new Set(activeRecords.map((r) => r.city))).sort()],
    [activeRecords],
  );

  const cityMetrics = useMemo(() => computeCityMetrics(activeRecords), [activeRecords]);
  const areaMetrics = useMemo(
    () => computeAreaMetrics(activeRecords, selectedCity),
    [activeRecords, selectedCity],
  );

  const topAreasChart = useMemo(() => areaMetrics.slice(0, 12), [areaMetrics]);

  return (
    <div className="space-y-6">
      {/* Header & City Selector */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Geographic & Area-Wise Location Analysis
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Compare restaurant density, cafe distribution, dominant cuisines, and ratings across cities and neighbourhoods
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label htmlFor="location-city-select" className="text-xs font-medium text-slate-600">
            City Drilldown:
          </label>
          <select
            id="location-city-select"
            value={selectedCity}
            onChange={(e) => setSelectedCity(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
          >
            {cities.map((c) => (
              <option key={c} value={c}>
                {c === 'All' ? 'All Cities' : c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* City Distribution & Ratings by City */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h3 className="font-display text-base font-semibold text-slate-900">
            Restaurant & Cafe Distribution by City
          </h3>
          <p className="text-xs text-slate-500 mt-0.5 mb-4">
            Breakdown of full-service restaurants vs. cafes across markets
          </p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cityMetrics} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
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
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="restaurants" name="Restaurants" stackId="v" fill="#0B1F3A" />
                <Bar
                  dataKey="cafes"
                  name="Cafes"
                  stackId="v"
                  fill="#2563EB"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h3 className="font-display text-base font-semibold text-slate-900">
            Average Ratings by Area ({selectedCity === 'All' ? 'Top 12 Areas' : selectedCity})
          </h3>
          <p className="text-xs text-slate-500 mt-0.5 mb-4">
            Highest-rated local dining hubs in the selected scope
          </p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={topAreasChart}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 20, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis
                  type="number"
                  domain={[3.0, 5.0]}
                  tick={{ fill: '#475569', fontSize: 11 }}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="area"
                  width={118}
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
                  formatter={(v) => [`${Number(v ?? 0).toFixed(2)} / 5.0`, 'Avg Rating']}
                />
                <Bar dataKey="avgRating" fill="#1D4ED8" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Popular Cuisines by City Summary Cards */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h3 className="font-display text-base font-semibold text-slate-900">
            City-Wise Popular Cuisines & Benchmarks
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Leading cuisine category, average rating, and mean cost per city
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-medium text-slate-500">
                <th className="py-2.5 px-4">City</th>
                <th className="py-2.5 px-4">Most Popular Cuisine</th>
                <th className="py-2.5 px-4 text-right">Restaurants</th>
                <th className="py-2.5 px-4 text-right">Cafes</th>
                <th className="py-2.5 px-4 text-right">Avg Rating</th>
                <th className="py-2.5 px-4 text-right">Avg Cost (₹)</th>
                <th className="py-2.5 px-4 text-right">Total Reviews</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {cityMetrics.map((c) => (
                <tr key={c.city} className="hover:bg-slate-50/70">
                  <td className="py-2.5 px-4 font-medium text-slate-900">{c.city}</td>
                  <td className="py-2.5 px-4 text-xs text-slate-700">{c.topCuisine}</td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-700">
                    {c.restaurants}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-700">
                    {c.cafes}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold text-[#1D4ED8]">
                    {c.avgRating.toFixed(2)}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-700">
                    ₹{c.avgCost.toLocaleString('en-IN')}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-600">
                    {c.totalReviews.toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Area-Wise Comparison Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900">
              Area-Wise Neighbourhood Comparison
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {areaMetrics.length} locality hubs in {selectedCity === 'All' ? 'all 8 cities' : selectedCity}
            </p>
          </div>
        </div>
        <div className="overflow-x-auto max-h-96 overflow-y-auto">
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 bg-slate-50 z-10">
              <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                <th className="py-2.5 px-4">Area / Neighbourhood</th>
                <th className="py-2.5 px-4">City</th>
                <th className="py-2.5 px-4">Top Cuisine</th>
                <th className="py-2.5 px-4 text-right">Venues</th>
                <th className="py-2.5 px-4 text-right">Avg Rating</th>
                <th className="py-2.5 px-4 text-right">Avg Cost (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {areaMetrics.map((a) => (
                <tr key={`${a.city}-${a.area}`} className="hover:bg-slate-50/70">
                  <td className="py-2.5 px-4 font-medium text-slate-900">{a.area}</td>
                  <td className="py-2.5 px-4 text-xs text-slate-600">{a.city}</td>
                  <td className="py-2.5 px-4 text-xs text-slate-600">{a.topCuisine}</td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-700">
                    {a.count}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold text-emerald-700">
                    {a.avgRating.toFixed(2)}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-700">
                    ₹{a.avgCost.toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
