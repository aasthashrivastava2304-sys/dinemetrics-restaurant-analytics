import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useDataset } from '../context/DatasetContext';
import { computeSentimentAnalysis } from '../utils/analyticsEngine';

const SENTIMENT_COLORS = {
  positive: '#059669',
  neutral: '#D97706',
  negative: '#DC2626',
};

export function CustomerReviewAnalysis() {
  const { activeRecords } = useDataset();
  const [cityFilter, setCityFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState<'All' | 'Restaurant' | 'Cafe'>('All');

  const cities = useMemo(
    () => ['All', ...Array.from(new Set(activeRecords.map((r) => r.city))).sort()],
    [activeRecords],
  );

  const scoped = useMemo(
    () =>
      activeRecords.filter((r) => {
        if (cityFilter !== 'All' && r.city !== cityFilter) return false;
        if (typeFilter !== 'All' && r.restaurant_type !== typeFilter) return false;
        return true;
      }),
    [activeRecords, cityFilter, typeFilter],
  );

  const sentiment = useMemo(() => computeSentimentAnalysis(scoped), [scoped]);

  const pieData = useMemo(
    () => [
      { name: 'Positive', value: sentiment.positiveReviews, color: SENTIMENT_COLORS.positive },
      { name: 'Neutral', value: sentiment.neutralReviews, color: SENTIMENT_COLORS.neutral },
      { name: 'Negative', value: sentiment.negativeReviews, color: SENTIMENT_COLORS.negative },
    ],
    [sentiment],
  );

  return (
    <div className="space-y-6">
      {/* Header & Filters */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Customer Review & Sentiment Analysis
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Simulated sentiment breakdown modeled from rating thresholds and customer review volumes
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(['All', 'Restaurant', 'Cafe'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  typeFilter === t
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <select
            aria-label="Filter sentiment by city"
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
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

      {/* Sentiment KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs font-medium text-slate-500">Customer Satisfaction Index</div>
          <div className="font-mono text-2xl font-bold text-[#0B1F3A] tabular-nums mt-2">
            {sentiment.satisfactionScore.toFixed(1)}%
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Weighted across {sentiment.totalReviews.toLocaleString('en-IN')} reviews
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs font-medium text-emerald-700">Positive Sentiment</div>
          <div className="font-mono text-2xl font-bold text-emerald-700 tabular-nums mt-2">
            {sentiment.positivePct.toFixed(1)}%
          </div>
          <div className="text-xs text-slate-500 font-mono tabular-nums mt-1">
            {sentiment.positiveReviews.toLocaleString('en-IN')} reviews
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs font-medium text-amber-700">Neutral Sentiment</div>
          <div className="font-mono text-2xl font-bold text-amber-700 tabular-nums mt-2">
            {sentiment.neutralPct.toFixed(1)}%
          </div>
          <div className="text-xs text-slate-500 font-mono tabular-nums mt-1">
            {sentiment.neutralReviews.toLocaleString('en-IN')} reviews
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs font-medium text-rose-700">Negative Sentiment</div>
          <div className="font-mono text-2xl font-bold text-rose-700 tabular-nums mt-2">
            {sentiment.negativePct.toFixed(1)}%
          </div>
          <div className="text-xs text-slate-500 font-mono tabular-nums mt-1">
            {sentiment.negativeReviews.toLocaleString('en-IN')} reviews
          </div>
        </div>
      </section>

      {/* Sentiment Charts Row */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900">
              Sentiment Polarity Share
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Proportion of positive, neutral, and negative feedback
            </p>
          </div>
          <div className="h-60 w-full my-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={80}
                  paddingAngle={3}
                >
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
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
                  formatter={(v) => [Number(v ?? 0).toLocaleString('en-IN'), 'Reviews']}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2 border-t border-slate-100 pt-3 text-xs">
            {pieData.map((item) => (
              <div key={item.name} className="flex items-center justify-between">
                <span className="flex items-center gap-2 font-medium text-slate-700">
                  <span
                    className="w-2.5 h-2.5 rounded-xs inline-block"
                    style={{ backgroundColor: item.color }}
                  />
                  {item.name}
                </span>
                <span className="font-mono tabular-nums text-slate-600">
                  {item.value.toLocaleString('en-IN')}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5">
          <h3 className="font-display text-base font-semibold text-slate-900">
            City-Wise Review Sentiment Volume
          </h3>
          <p className="text-xs text-slate-500 mt-0.5 mb-4">
            Stacked positive, neutral, and negative review counts across Indian cities
          </p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sentiment.byCity} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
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
                <Bar dataKey="positive" name="Positive" stackId="a" fill={SENTIMENT_COLORS.positive} />
                <Bar dataKey="neutral" name="Neutral" stackId="a" fill={SENTIMENT_COLORS.neutral} />
                <Bar
                  dataKey="negative"
                  name="Negative"
                  stackId="a"
                  fill={SENTIMENT_COLORS.negative}
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Rating Bands & Customer Preference Themes */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h3 className="font-display text-base font-semibold text-slate-900">
            Common Customer Preferences & Experience Drivers
          </h3>
          <p className="text-xs text-slate-500 mt-0.5 mb-4">
            Modeled customer mention volume and positive approval rate by dining attribute
          </p>
          <div className="space-y-4">
            {sentiment.preferences.map((pref) => (
              <div key={pref.theme} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div>
                    <span className="font-medium text-slate-900">{pref.theme}</span>
                    <span className="ml-2 text-slate-400">· {pref.category}</span>
                  </div>
                  <span className="font-mono tabular-nums text-slate-600">
                    {pref.positiveRate}% positive ({pref.mentions.toLocaleString('en-IN')} mentions)
                  </span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#1D4ED8] rounded-full"
                    style={{ width: `${pref.positiveRate}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h3 className="font-display text-base font-semibold text-slate-900">
              Review Volume by Satisfaction Band
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Mapping establishment rating brackets to customer review volume
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-medium text-slate-500">
                  <th className="py-2.5 px-4">Rating Tier</th>
                  <th className="py-2.5 px-4">Sentiment</th>
                  <th className="py-2.5 px-4 text-right">Venues</th>
                  <th className="py-2.5 px-4 text-right">Total Reviews</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {sentiment.ratingBands.map((band) => (
                  <tr key={band.band} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-medium text-slate-900">{band.band}</td>
                    <td
                      className={`py-3 px-4 text-xs font-medium ${
                        band.sentimentLabel === 'Positive'
                          ? 'text-emerald-700'
                          : band.sentimentLabel === 'Neutral'
                            ? 'text-amber-700'
                            : 'text-rose-700'
                      }`}
                    >
                      {band.sentimentLabel}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                      {band.venues}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                      {band.reviews.toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
