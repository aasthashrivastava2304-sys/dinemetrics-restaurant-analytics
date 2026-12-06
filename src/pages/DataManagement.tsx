import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FlaskConical,
  RotateCcw,
  Sparkles,
  Upload,
} from 'lucide-react';
import { useDataset } from '../context/DatasetContext';
import { REQUIRED_COLUMNS } from '../utils/csvProcessor';

export function DataManagement() {
  const {
    rawRecords,
    activeRecords,
    qualityReport,
    datasetSourceLabel,
    isDirtyPending,
    lastCleanSummary,
    uploadCsvContent,
    cleanCurrentDataset,
    resetToSimulatedSample,
    loadDirtyDemoSample,
    downloadSampleCsv,
    downloadCleanedCsv,
  } = useDataset();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null,
  );
  const [previewMode, setPreviewMode] = useState<'raw' | 'cleaned'>('raw');
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = (file: File) => {
    if (!file.name.toLowerCase().endsWith('.csv')) {
      setStatusMessage({ type: 'error', text: 'Invalid file type. Please upload a .csv file.' });
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = String(e.target?.result ?? '');
      const result = uploadCsvContent(text, file.name);
      setStatusMessage({
        type: result.ok ? 'success' : 'error',
        text: result.message,
      });
      if (result.ok) {
        setPreviewMode('raw');
      }
    };
    reader.onerror = () => {
      setStatusMessage({ type: 'error', text: 'Failed to read the selected CSV file.' });
    };
    reader.readAsText(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFile(file);
    }
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFile(file);
    }
  };

  const displayedRows = previewMode === 'raw' ? rawRecords : activeRecords;

  return (
    <div className="space-y-6">
      {/* Upload & Actions Panel */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Dataset Ingestion, Cleaning & Export Pipeline
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Active source: <span className="font-medium text-slate-800">{datasetSourceLabel}</span>. Uploading or cleaning updates all dashboard charts immediately.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={downloadSampleCsv}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Sample CSV</span>
            </button>
            <button
              type="button"
              onClick={() => {
                loadDirtyDemoSample();
                setPreviewMode('raw');
                setStatusMessage({
                  type: 'success',
                  text: 'Injected 4 test rows containing missing values and duplicate IDs for cleaning demonstration.',
                });
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 text-xs font-medium text-amber-900 transition-colors whitespace-nowrap"
            >
              <FlaskConical className="w-3.5 h-3.5" />
              <span>Simulate Dirty Data</span>
            </button>
            <button
              type="button"
              onClick={() => {
                resetToSimulatedSample();
                setStatusMessage({
                  type: 'success',
                  text: 'Restored default 168-record simulated Indian restaurant dataset.',
                });
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Default</span>
            </button>
          </div>
        </div>

        {/* CSV Dropzone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-xl p-6 text-center transition-colors ${
            isDragging
              ? 'border-[#1D4ED8] bg-blue-50/60'
              : 'border-slate-300 bg-slate-50/50 hover:border-slate-400'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            onChange={handleFileChange}
            className="hidden"
          />
          <FileSpreadsheet className="w-8 h-8 text-[#1D4ED8] mx-auto mb-2" />
          <div className="font-display font-semibold text-sm text-slate-900">
            Upload Restaurant Dataset (.CSV)
          </div>
          <p className="text-xs text-slate-500 mt-1 max-w-xl mx-auto">
            Required schema: <span className="font-mono text-slate-700">{REQUIRED_COLUMNS.join(', ')}</span>
          </p>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0B1F3A] hover:bg-[#16325C] text-white text-xs font-medium transition-colors"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Select CSV File</span>
          </button>
        </div>

        {/* Status / Validation Feedback */}
        {statusMessage && (
          <div
            className={`p-3.5 rounded-lg border text-xs flex items-center gap-2.5 ${
              statusMessage.type === 'error'
                ? 'bg-rose-50 border-rose-200 text-rose-800'
                : 'bg-emerald-50 border-emerald-200 text-emerald-800'
            }`}
          >
            {statusMessage.type === 'error' ? (
              <AlertTriangle className="w-4 h-4 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            )}
            <span>{statusMessage.text}</span>
          </div>
        )}

        {lastCleanSummary && (
          <div className="p-3.5 rounded-lg border border-blue-200 bg-blue-50 text-blue-900 text-xs flex items-center gap-2.5">
            <Sparkles className="w-4 h-4 shrink-0 text-[#1D4ED8]" />
            <span>{lastCleanSummary}</span>
          </div>
        )}
      </section>

      {/* Data Quality Audit Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs font-medium text-slate-500">Total Uploaded Rows</div>
          <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums mt-2">
            {qualityReport.totalRows}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {qualityReport.validRows} rows fully valid
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs font-medium text-slate-500">Missing Values Detected</div>
          <div
            className={`font-mono text-2xl font-bold tabular-nums mt-2 ${
              qualityReport.missingValueCount > 0 ? 'text-amber-700' : 'text-emerald-700'
            }`}
          >
            {qualityReport.missingValueCount}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Across numeric & category fields
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs font-medium text-slate-500">Duplicate Records</div>
          <div
            className={`font-mono text-2xl font-bold tabular-nums mt-2 ${
              qualityReport.duplicateIds + qualityReport.duplicateRows > 0
                ? 'text-rose-700'
                : 'text-emerald-700'
            }`}
          >
            {qualityReport.duplicateIds + qualityReport.duplicateRows}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {qualityReport.duplicateIds} duplicate IDs · {qualityReport.duplicateRows} name/city matches
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between">
          <div>
            <div className="text-xs font-medium text-slate-500">Cleaning Actions</div>
            <div className="text-xs text-slate-600 mt-1">
              {isDirtyPending
                ? 'Run deduplication & median imputation.'
                : 'Dataset is clean and synchronized.'}
            </div>
          </div>
          <div className="flex items-center gap-2 mt-3">
            <button
              type="button"
              onClick={cleanCurrentDataset}
              disabled={!isDirtyPending}
              className={`flex-1 py-2 px-3 rounded-lg text-xs font-medium transition-colors ${
                isDirtyPending
                  ? 'bg-[#1D4ED8] hover:bg-[#1E40AF] text-white'
                  : 'bg-slate-100 text-slate-400 cursor-not-allowed'
              }`}
            >
              Clean & Deduplicate
            </button>
            <button
              type="button"
              onClick={downloadCleanedCsv}
              className="py-2 px-3 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700"
            >
              Export
            </button>
          </div>
        </div>
      </section>

      {/* Missing Values Breakdown (if any) */}
      {isDirtyPending && (
        <section className="bg-white border border-amber-200 rounded-xl p-5 space-y-3">
          <h3 className="font-display text-sm font-semibold text-slate-900">
            Detected Data Quality Issues
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
            {Object.entries(qualityReport.missingByField)
              .filter(([, count]) => count > 0)
              .map(([field, count]) => (
                <div key={field} className="border border-amber-200 bg-amber-50/50 rounded-lg p-2.5">
                  <div className="font-mono text-slate-600">{field}</div>
                  <div className="font-mono font-bold text-amber-800 mt-1">{count} missing</div>
                </div>
              ))}
          </div>
          {qualityReport.invalidRows.length > 0 && (
            <div className="text-xs text-slate-600 space-y-1 pt-2 border-t border-slate-100">
              {qualityReport.invalidRows.slice(0, 6).map((issue) => (
                <div key={`${issue.rowIndex}-${issue.reason}`}>
                  <span className="font-mono font-semibold text-slate-800">Row {issue.rowIndex}:</span>{' '}
                  {issue.reason}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Data Preview Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900">
              Dataset Preview ({displayedRows.length} rows)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Inspect raw uploaded rows vs. deduplicated and imputed analytics-ready records
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setPreviewMode('raw')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                previewMode === 'raw'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Raw Input ({rawRecords.length})
            </button>
            <button
              type="button"
              onClick={() => setPreviewMode('cleaned')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                previewMode === 'cleaned'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Cleaned Active ({activeRecords.length})
            </button>
          </div>
        </div>

        <div className="overflow-x-auto max-h-[420px] overflow-y-auto">
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 bg-slate-50 z-10">
              <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                <th className="py-2.5 px-4 font-mono">#</th>
                <th className="py-2.5 px-4 font-mono">restaurant_id</th>
                <th className="py-2.5 px-4">restaurant_name</th>
                <th className="py-2.5 px-4">city</th>
                <th className="py-2.5 px-4">area</th>
                <th className="py-2.5 px-4">type</th>
                <th className="py-2.5 px-4">cuisine</th>
                <th className="py-2.5 px-4 text-right">rating</th>
                <th className="py-2.5 px-4 text-right">average_cost</th>
                <th className="py-2.5 px-4 text-right">total_reviews</th>
                <th className="py-2.5 px-4">price_range</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {displayedRows.slice(0, 60).map((row, idx) => (
                <tr key={`${row.restaurant_id}-${idx}`} className="hover:bg-slate-50/80">
                  <td className="py-2 px-4 font-mono text-slate-400">{idx + 1}</td>
                  <td className="py-2 px-4 font-mono text-slate-700">{row.restaurant_id || 'MISSING'}</td>
                  <td className="py-2 px-4 font-medium text-slate-900">{row.restaurant_name || 'MISSING'}</td>
                  <td className="py-2 px-4 text-slate-700">{row.city || 'MISSING'}</td>
                  <td className="py-2 px-4 text-slate-600">{row.area || 'MISSING'}</td>
                  <td className="py-2 px-4 text-slate-600">{row.restaurant_type}</td>
                  <td className="py-2 px-4 text-slate-600">{row.cuisine || 'MISSING'}</td>
                  <td
                    className={`py-2 px-4 text-right font-mono tabular-nums ${
                      row.rating === null ? 'text-amber-700 font-semibold' : 'text-slate-800'
                    }`}
                  >
                    {row.rating === null ? 'NULL' : row.rating.toFixed(1)}
                  </td>
                  <td
                    className={`py-2 px-4 text-right font-mono tabular-nums ${
                      row.average_cost === null ? 'text-amber-700 font-semibold' : 'text-slate-800'
                    }`}
                  >
                    {row.average_cost === null ? 'NULL' : `₹${row.average_cost}`}
                  </td>
                  <td
                    className={`py-2 px-4 text-right font-mono tabular-nums ${
                      row.total_reviews === null ? 'text-amber-700 font-semibold' : 'text-slate-800'
                    }`}
                  >
                    {row.total_reviews === null ? 'NULL' : row.total_reviews}
                  </td>
                  <td
                    className={`py-2 px-4 ${
                      !row.price_range ? 'text-amber-700 font-semibold' : 'text-slate-600'
                    }`}
                  >
                    {row.price_range || 'MISSING'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {displayedRows.length > 60 && (
          <div className="px-5 py-2.5 bg-slate-50 border-t border-slate-200 text-xs text-slate-500">
            Showing first 60 of {displayedRows.length} rows in preview table. Export CSV to view all rows.
          </div>
        )}
      </section>
    </div>
  );
}
