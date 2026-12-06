import React, { useMemo, useState } from 'react';
import { ArrowUpDown, RotateCcw, Search, X } from 'lucide-react';
import { useDataset } from '../context/DatasetContext';
import type { CleanRestaurantRecord } from '../types/restaurant';

type SortField = 'restaurant_name' | 'city' | 'rating' | 'average_cost' | 'total_reviews';

export function RestaurantExplorer() {
  const { activeRecords } = useDataset();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('All');
  const [selectedArea, setSelectedArea] = useState('All');
  const [selectedCuisine, setSelectedCuisine] = useState('All');
  const [selectedType, setSelectedType] = useState<'All' | 'Restaurant' | 'Cafe'>('All');
  const [minRating, setMinRating] = useState<string>('0');
  const [selectedPrice, setSelectedPrice] = useState('All');
  const [sortField, setSortField] = useState<SortField>('rating');
  const [sortAsc, setSortAsc] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<CleanRestaurantRecord | null>(null);

  const cities = useMemo(
    () => ['All', ...Array.from(new Set(activeRecords.map((r) => r.city))).sort()],
    [activeRecords],
  );

  const areas = useMemo(() => {
    const base =
      selectedCity === 'All'
        ? activeRecords
        : activeRecords.filter((r) => r.city === selectedCity);
    return ['All', ...Array.from(new Set(base.map((r) => r.area))).sort()];
  }, [activeRecords, selectedCity]);

  const cuisines = useMemo(
    () => ['All', ...Array.from(new Set(activeRecords.map((r) => r.cuisine))).sort()],
    [activeRecords],
  );

  const handleCityChange = (city: string) => {
    setSelectedCity(city);
    setSelectedArea('All');
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCity('All');
    setSelectedArea('All');
    setSelectedCuisine('All');
    setSelectedType('All');
    setMinRating('0');
    setSelectedPrice('All');
  };

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const minR = Number(minRating);

    return activeRecords
      .filter((r) => {
        if (q && !r.restaurant_name.toLowerCase().includes(q) && !r.area.toLowerCase().includes(q)) {
          return false;
        }
        if (selectedCity !== 'All' && r.city !== selectedCity) return false;
        if (selectedArea !== 'All' && r.area !== selectedArea) return false;
        if (selectedCuisine !== 'All' && r.cuisine !== selectedCuisine) return false;
        if (selectedType !== 'All' && r.restaurant_type !== selectedType) return false;
        if (r.rating < minR) return false;
        if (selectedPrice !== 'All' && r.price_range !== selectedPrice) return false;
        return true;
      })
      .sort((a, b) => {
        const valA = a[sortField];
        const valB = b[sortField];
        if (typeof valA === 'string' && typeof valB === 'string') {
          return sortAsc ? valA.localeCompare(valB) : valB.localeCompare(valA);
        }
        return sortAsc ? Number(valA) - Number(valB) : Number(valB) - Number(valA);
      });
  }, [
    activeRecords,
    searchQuery,
    selectedCity,
    selectedArea,
    selectedCuisine,
    selectedType,
    minRating,
    selectedPrice,
    sortField,
    sortAsc,
  ]);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(field === 'restaurant_name' || field === 'city');
    }
  };

  const selectedCityBenchmark = useMemo(() => {
    if (!selectedRecord) return null;
    const sameCity = activeRecords.filter((r) => r.city === selectedRecord.city);
    const avgCityRating =
      sameCity.reduce((s, r) => s + r.rating, 0) / (sameCity.length || 1);
    const avgCityCost =
      sameCity.reduce((s, r) => s + r.average_cost, 0) / (sameCity.length || 1);
    const rank =
      [...sameCity]
        .sort((a, b) => b.rating - a.rating || b.total_reviews - a.total_reviews)
        .findIndex((r) => r.restaurant_id === selectedRecord.restaurant_id) + 1;

    const siblingBranches = activeRecords
      .filter(
        (r) =>
          r.restaurant_name.toLowerCase() === selectedRecord.restaurant_name.toLowerCase() &&
          r.city === selectedRecord.city,
      )
      .sort((a, b) => b.rating - a.rating || b.total_reviews - a.total_reviews);

    return {
      cityTotal: sameCity.length,
      rank,
      avgCityRating: Number(avgCityRating.toFixed(2)),
      avgCityCost: Math.round(avgCityCost),
      siblingBranches,
    };
  }, [selectedRecord, activeRecords]);

  const searchSummary = useMemo(() => {
    if (!searchQuery.trim() || filteredRecords.length < 2) return null;
    const avgR = filteredRecords.reduce((s, r) => s + r.rating, 0) / filteredRecords.length;
    const minR = Math.min(...filteredRecords.map((r) => r.rating));
    const maxR = Math.max(...filteredRecords.map((r) => r.rating));
    const avgC = Math.round(
      filteredRecords.reduce((s, r) => s + r.average_cost, 0) / filteredRecords.length,
    );
    return {
      avgRating: avgR.toFixed(2),
      minRating: minR.toFixed(1),
      maxRating: maxR.toFixed(1),
      avgCost: avgC,
    };
  }, [searchQuery, filteredRecords]);

  return (
    <div className="space-y-5">
      {/* Filter Controls Card */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Restaurant & Cafe Directory
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Showing <span className="font-mono font-semibold text-slate-800">{filteredRecords.length}</span> of{' '}
              <span className="font-mono">{activeRecords.length}</span> establishments. Click any row for detailed metrics.
            </p>
            {searchSummary && (
              <div className="text-xs text-[#1D4ED8] font-medium mt-1 font-mono tabular-nums">
                Branch Comparison ({filteredRecords.length} matches) · Avg Rating {searchSummary.avgRating} (Range {searchSummary.minRating}–{searchSummary.maxRating}) · Avg Cost ₹{searchSummary.avgCost.toLocaleString('en-IN')}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {(['All', 'Restaurant', 'Cafe'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setSelectedType(t)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    selectedType === t
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          {/* Search Input */}
          <div className="sm:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search restaurant name or area..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] focus:border-transparent"
            />
          </div>

          {/* City Filter */}
          <select
            aria-label="Filter by City"
            value={selectedCity}
            onChange={(e) => handleCityChange(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
          >
            {cities.map((c) => (
              <option key={c} value={c}>
                {c === 'All' ? 'All Cities' : c}
              </option>
            ))}
          </select>

          {/* Area Filter */}
          <select
            aria-label="Filter by Area"
            value={selectedArea}
            onChange={(e) => setSelectedArea(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
          >
            {areas.map((a) => (
              <option key={a} value={a}>
                {a === 'All' ? 'All Areas' : a}
              </option>
            ))}
          </select>

          {/* Cuisine Filter */}
          <select
            aria-label="Filter by Cuisine"
            value={selectedCuisine}
            onChange={(e) => setSelectedCuisine(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
          >
            {cuisines.map((c) => (
              <option key={c} value={c}>
                {c === 'All' ? 'All Cuisines' : c}
              </option>
            ))}
          </select>

          {/* Rating & Price Combined or Separate */}
          <div className="grid grid-cols-2 gap-2">
            <select
              aria-label="Minimum Rating"
              value={minRating}
              onChange={(e) => setMinRating(e.target.value)}
              className="w-full px-2 py-2 text-sm border border-slate-200 rounded-lg bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
            >
              <option value="0">Any ★</option>
              <option value="4.5">4.5+ ★</option>
              <option value="4.0">4.0+ ★</option>
              <option value="3.5">3.5+ ★</option>
            </select>

            <select
              aria-label="Price Range"
              value={selectedPrice}
              onChange={(e) => setSelectedPrice(e.target.value)}
              className="w-full px-2 py-2 text-sm border border-slate-200 rounded-lg bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
            >
              <option value="All">All ₹</option>
              <option value="Budget">Budget</option>
              <option value="Mid-Range">Mid-Range</option>
              <option value="Premium">Premium</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Data Grid */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {filteredRecords.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <div className="font-display font-semibold text-slate-900">
              No matching restaurants or cafes found
            </div>
            <p className="text-sm text-slate-500 max-w-md mx-auto">
              Try broadening your search keyword or resetting one of your active city, cuisine, or rating filters.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="px-4 py-2 rounded-lg bg-[#0B1F3A] text-white text-xs font-medium hover:bg-[#16325C]"
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-medium text-slate-600">
                  <th className="py-3 px-4 font-mono">ID</th>
                  <th className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => toggleSort('restaurant_name')}
                      className="inline-flex items-center gap-1 hover:text-slate-900"
                    >
                      <span>Establishment</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => toggleSort('city')}
                      className="inline-flex items-center gap-1 hover:text-slate-900"
                    >
                      <span>City & Area</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-3 px-4">Type · Cuisine</th>
                  <th className="py-3 px-4">Price Tier</th>
                  <th className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => toggleSort('rating')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 ml-auto"
                    >
                      <span>Rating</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => toggleSort('average_cost')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 ml-auto"
                    >
                      <span>Cost (Two)</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => toggleSort('total_reviews')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 ml-auto"
                    >
                      <span>Reviews</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredRecords.map((rec) => {
                  const ratingColor =
                    rec.rating >= 4.4
                      ? 'text-emerald-700'
                      : rec.rating >= 3.6
                        ? 'text-slate-900'
                        : 'text-rose-700';

                  return (
                    <tr
                      key={rec.restaurant_id}
                      onClick={() => setSelectedRecord(rec)}
                      className="hover:bg-blue-50/50 cursor-pointer transition-colors"
                    >
                      <td className="py-2.5 px-4 font-mono text-xs text-slate-500">
                        {rec.restaurant_id}
                      </td>
                      <td className="py-2.5 px-4 font-medium text-slate-900">
                        {rec.restaurant_name}
                      </td>
                      <td className="py-2.5 px-4 text-xs text-slate-600">
                        {rec.city} · {rec.area}
                      </td>
                      <td className="py-2.5 px-4 text-xs text-slate-600">
                        {rec.restaurant_type} · {rec.cuisine}
                      </td>
                      <td className="py-2.5 px-4 text-xs text-slate-600">
                        {rec.price_range}
                      </td>
                      <td className={`py-2.5 px-4 text-right font-mono tabular-nums font-semibold ${ratingColor}`}>
                        {rec.rating.toFixed(1)}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-700">
                        ₹{rec.average_cost.toLocaleString('en-IN')}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-600">
                        {rec.total_reviews.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Restaurant Details Slide-over Modal */}
      {selectedRecord && selectedCityBenchmark && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/40">
          <div
            className="flex-1"
            onClick={() => setSelectedRecord(null)}
            aria-hidden="true"
          />
          <div className="w-full max-w-md bg-white h-full border-l border-slate-200 p-6 overflow-y-auto flex flex-col justify-between">
            <div className="space-y-6">
              <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
                <div>
                  <div className="text-xs font-mono text-slate-500">
                    {selectedRecord.restaurant_id} · {selectedRecord.restaurant_type}
                  </div>
                  <h3 className="font-display text-xl font-bold text-slate-900 mt-1">
                    {selectedRecord.restaurant_name}
                  </h3>
                  <div className="text-sm text-slate-600 mt-1">
                    {selectedRecord.area}, {selectedRecord.city}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedRecord(null)}
                  className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                  aria-label="Close details panel"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="border border-slate-200 rounded-lg p-3">
                  <div className="text-xs text-slate-500">Rating</div>
                  <div className="font-mono text-xl font-bold text-slate-900 tabular-nums mt-1">
                    {selectedRecord.rating.toFixed(1)}
                  </div>
                </div>
                <div className="border border-slate-200 rounded-lg p-3">
                  <div className="text-xs text-slate-500">Avg Cost</div>
                  <div className="font-mono text-xl font-bold text-slate-900 tabular-nums mt-1">
                    ₹{selectedRecord.average_cost}
                  </div>
                </div>
                <div className="border border-slate-200 rounded-lg p-3">
                  <div className="text-xs text-slate-500">Reviews</div>
                  <div className="font-mono text-xl font-bold text-slate-900 tabular-nums mt-1">
                    {selectedRecord.total_reviews.toLocaleString('en-IN')}
                  </div>
                </div>
              </div>

              <div className="space-y-3 border-t border-slate-200 pt-4 text-sm">
                <h4 className="font-display font-semibold text-slate-900">
                  Profile & City Benchmark
                </h4>
                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-500">Primary Cuisine</span>
                  <span className="font-medium text-slate-900">{selectedRecord.cuisine}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-500">Price Tier</span>
                  <span className="font-medium text-slate-900">{selectedRecord.price_range}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-500">Rank in {selectedRecord.city}</span>
                  <span className="font-mono font-medium text-slate-900">
                    #{selectedCityBenchmark.rank} of {selectedCityBenchmark.cityTotal}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-500">City Avg Rating</span>
                  <span className="font-mono font-medium text-slate-900">
                    {selectedCityBenchmark.avgCityRating.toFixed(2)} (
                    {selectedRecord.rating >= selectedCityBenchmark.avgCityRating
                      ? `+${(selectedRecord.rating - selectedCityBenchmark.avgCityRating).toFixed(2)}`
                      : (selectedRecord.rating - selectedCityBenchmark.avgCityRating).toFixed(2)}
                    )
                  </span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-slate-500">City Avg Cost</span>
                  <span className="font-mono font-medium text-slate-900">
                    ₹{selectedCityBenchmark.avgCityCost.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-xs text-slate-600 leading-relaxed">
                <div className="font-semibold text-slate-800 mb-1">Performance Assessment</div>
                {selectedRecord.rating >= 4.5
                  ? `${selectedRecord.restaurant_name} (${selectedRecord.area}) ranks among the top-performing ${selectedRecord.cuisine} venues in ${selectedRecord.city}, demonstrating strong customer retention across ${selectedRecord.total_reviews.toLocaleString('en-IN')} reviews.`
                  : selectedRecord.rating >= 3.8
                    ? `${selectedRecord.restaurant_name} (${selectedRecord.area}) maintains steady mid-to-upper tier satisfaction within ${selectedRecord.city}, operating at a ${selectedRecord.price_range.toLowerCase()} price point.`
                    : `${selectedRecord.restaurant_name} (${selectedRecord.area}) shows below-average rating performance relative to ${selectedRecord.city} peers, indicating opportunities to improve service consistency and perceived value.`}
              </div>

              {selectedCityBenchmark.siblingBranches.length > 1 && (
                <div className="space-y-2 border-t border-slate-200 pt-4">
                  <h4 className="font-display text-sm font-semibold text-slate-900">
                    Other Branches in {selectedRecord.city} ({selectedCityBenchmark.siblingBranches.length})
                  </h4>
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
                    {selectedCityBenchmark.siblingBranches.map((branch) => {
                      const isCurrent = branch.restaurant_id === selectedRecord.restaurant_id;
                      return (
                        <button
                          key={branch.restaurant_id}
                          type="button"
                          onClick={() => setSelectedRecord(branch)}
                          className={`w-full px-3 py-2 text-left flex items-center justify-between text-xs transition-colors ${
                            isCurrent ? 'bg-blue-50 font-semibold text-slate-900' : 'hover:bg-slate-50 text-slate-700'
                          }`}
                        >
                          <span>
                            {branch.area}
                            {isCurrent ? ' (Current)' : ''}
                          </span>
                          <span className="font-mono tabular-nums text-slate-600">
                            ★ {branch.rating.toFixed(1)} · {branch.total_reviews.toLocaleString('en-IN')} rev
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setSelectedRecord(null)}
              className="mt-6 w-full py-2.5 rounded-lg bg-[#0B1F3A] text-white text-xs font-medium hover:bg-[#16325C]"
            >
              Close Details
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
