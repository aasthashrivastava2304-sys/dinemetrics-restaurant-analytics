import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, Building2, Coffee, IndianRupee, MapPin, MessageSquare, Star, UtensilsCrossed } from 'lucide-react';
import { useDataset } from '../context/DatasetContext';
import type { PageId } from '../types/restaurant';
import {
  computeCityMetrics,
  computeCuisineMetrics,
  computeDashboardSummary,
  computePriceRangeMetrics,
} from '../utils/analyticsEngine';

interface HomeDashboardProps {
  onNavigate: (page: PageId) => void;
}

const NAVY_PALETTE = ['#0B1F3A', '#1D4ED8', '#3B82F6', '#64748B'];

export function HomeDashboard({ onNavigate }: HomeDashboardProps) {
  const { activeRecords, datasetSourceLabel } = useDataset();
  const [cityChartMetric, setCityChartMetric] = useState<'avgRating' | 'avgCost' | 'total'>('avgRating');

  const summary = useMemo(() => computeDashboardSummary(activeRecords), [activeRecords]);
  const cityMetrics = useMemo(() => computeCityMetrics(activeRecords), [activeRecords]);
  const cuisineMetrics = useMemo(() => computeCuisineMetrics(activeRecords).slice(0, 6), [activeRecords]);
  const priceMetrics = useMemo(() => computePriceRangeMetrics(activeRecords), [activeRecords]);

  const typeDistribution = useMemo(
    () => [
      { name: 'Restaurants', value: summary.totalRestaurants },
      { name: 'Cafes', value: summary.totalCafes },
    ],
    [summary],
  );

  const kpis = [
    {
      label: 'Total Restaurants',
      value: summary.totalRestaurants.toLocaleString('en-IN'),
      sub: `${Math.round((summary.totalRestaurants / (summary.totalVenues || 1)) * 100)}% of venues`,
      icon: UtensilsCrossed,
    },
    {
      label: 'Total Cafes',
      value: summary.totalCafes.toLocaleString('en-IN'),
      sub: `${Math.round((summary.totalCafes / (summary.totalVenues || 1)) * 100)}% of venues`,
      icon: Coffee,
    },
    {
      label: 'Average Rating',
      value: `${summary.averageRating.toFixed(2)} / 5.0`,
      sub: 'Across active venues',
      icon: Star,
    },
    {
      label: 'Total Customer Reviews',
      value: summary.totalReviews.toLocaleString('en-IN'),
      sub: `Avg ${Math.round(summary.totalReviews / (summary.totalVenues || 1)).toLocaleString('en-IN')} / venue`,
      icon: MessageSquare,
    },
    {
      label: 'Average Cost (For Two)',
      value: `₹${summary.averageCost.toLocaleString('en-IN')}`,
      sub: 'Mean dining spend',
      icon: IndianRupee,
    },
    {
      label: 'Cities Covered',
      value: String(summary.citiesCovered),
      sub: `${summary.cuisinesCount} cuisine categories`,
      icon: MapPin,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Intro & Dataset Transparency Notice */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-slate-500">
            {datasetSourceLabel} · {summary.totalVenues} Total Establishments
          </div>
          <h2 className="font-display text-xl font-bold text-slate-900 mt-1">
            Multi-City Restaurant & Cafe Performance Overview
          </h2>
          <p className="text-sm text-slate-600 mt-1 max-w-3xl">
            Multi-city restaurant and cafe analytics spanning Bhopal, Indore, Mumbai, Delhi, Bengaluru, Pune, Jaipur, and Hyderabad.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('explorer')}
            className="px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium transition-colors whitespace-nowrap"
          >
            Browse Explorer
          </button>
          <button
            type="button"
            onClick={() => onNavigate('analytics')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-medium transition-colors whitespace-nowrap"
          >
            <span>Deep Analytics</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 6 KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4" aria-label="Key Performance Indicators">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-500">{kpi.label}</span>
                <Icon className="w-4 h-4 text-[#1D4ED8] shrink-0" />
              </div>
              <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums mt-3">
                {kpi.value}
              </div>
              <div className="text-xs text-slate-500 mt-1">{kpi.sub}</div>
            </div>
          );
        })}
      </section>

      {/* Primary Charts Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* City-wise Performance Bar Chart */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900">
                City-Wise Performance Comparison
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Compare average ratings, dining costs, and venue counts across cities
              </p>
            </div>
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
              <button
                type="button"
                onClick={() => setCityChartMetric('avgRating')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  cityChartMetric === 'avgRating'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Avg Rating
              </button>
              <button
                type="button"
                onClick={() => setCityChartMetric('avgCost')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  cityChartMetric === 'avgCost'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Avg Cost (₹)
              </button>
              <button
                type="button"
                onClick={() => setCityChartMetric('total')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  cityChartMetric === 'total'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Venues
              </button>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cityMetrics} margin={{ top: 10, right: 12, left: 0, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="city"
                  tick={{ fill: '#475569', fontSize: 12 }}
                  axisLine={{ stroke: '#CBD5E1' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#475569', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  domain={cityChartMetric === 'avgRating' ? [3.8, 4.8] : [0, 'auto']}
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
                  formatter={(value) => {
                    const num = Number(value ?? 0);
                    if (cityChartMetric === 'avgCost') return [`₹${num.toLocaleString('en-IN')}`, 'Avg Cost (Two)'];
                    if (cityChartMetric === 'avgRating') return [`${num.toFixed(2)} / 5.0`, 'Avg Rating'];
                    return [num, 'Venues'];
                  }}
                />
                <Bar
                  dataKey={cityChartMetric}
                  fill="#1D4ED8"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={44}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Venue Mix & Price Tier Distribution */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900">
              Establishment & Price Mix
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Restaurants vs. Cafes and pricing tier breakdown
            </p>
          </div>

          <div className="h-48 w-full my-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={typeDistribution}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={74}
                  paddingAngle={3}
                >
                  {typeDistribution.map((entry, idx) => (
                    <Cell key={entry.name} fill={idx === 0 ? '#0B1F3A' : '#2563EB'} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B1F3A',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#FFFFFF',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2 pt-3 border-t border-slate-100">
            {priceMetrics.map((tier, idx) => (
              <div key={tier.priceRange} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-slate-700 font-medium">
                  <span
                    className="w-2.5 h-2.5 rounded-xs inline-block"
                    style={{ backgroundColor: NAVY_PALETTE[idx % NAVY_PALETTE.length] }}
                  />
                  {tier.priceRange}
                </span>
                <span className="font-mono tabular-nums text-slate-600">
                  {tier.count} venues · avg ★ {tier.avgRating.toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom Grid: Top-Rated Restaurants + Popular Cuisines */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top-Rated Table */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900">
                Top-Rated Establishments
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Highest rated restaurants and cafes ranked by rating and review volume
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('analytics')}
              className="text-xs font-medium text-[#1D4ED8] hover:underline whitespace-nowrap"
            >
              View Top 10
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="py-2.5 px-4">Restaurant Name</th>
                  <th className="py-2.5 px-4">City / Area</th>
                  <th className="py-2.5 px-4">Cuisine</th>
                  <th className="py-2.5 px-4 text-right">Rating</th>
                  <th className="py-2.5 px-4 text-right">Cost (₹)</th>
                  <th className="py-2.5 px-4 text-right">Reviews</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {summary.topRated.slice(0, 7).map((item) => (
                  <tr key={item.restaurant_id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-2.5 px-4 font-medium text-slate-900">
                      {item.restaurant_name}
                      <span className="ml-2 text-xs font-normal text-slate-400">
                        {item.restaurant_type}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-xs text-slate-600">
                      {item.city} · {item.area}
                    </td>
                    <td className="py-2.5 px-4 text-xs text-slate-600">{item.cuisine}</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold text-emerald-700">
                      {item.rating.toFixed(1)}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-700">
                      ₹{item.average_cost.toLocaleString('en-IN')}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-600">
                      {item.total_reviews.toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top Cuisines List */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-display text-base font-semibold text-slate-900">
                  Leading Cuisines
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Most represented categories in dataset
                </p>
              </div>
              <Building2 className="w-4 h-4 text-slate-400" />
            </div>

            <div className="space-y-3.5">
              {cuisineMetrics.map((c) => {
                const maxCount = cuisineMetrics[0]?.count || 1;
                const widthPct = Math.round((c.count / maxCount) * 100);
                return (
                  <div key={c.cuisine} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-800">{c.cuisine}</span>
                      <span className="font-mono tabular-nums text-slate-500">
                        {c.count} venues · ₹{c.avgCost}
                      </span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#1D4ED8] rounded-full"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('locations')}
            className="mt-5 w-full py-2 px-3 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors"
          >
            Explore Location & Cuisine Matrix
          </button>
        </div>
      </section>
    </div>
  );
}
