import React, { createContext, useContext, useMemo, useState } from 'react';
import { DIRTY_TEST_ROWS, SIMULATED_RESTAURANTS } from '../data/simulatedRestaurants';
import type { CleanRestaurantRecord, DataQualityReport, RestaurantRecord } from '../types/restaurant';
import {
  cleanDatasetRecords,
  exportRecordsToCsv,
  inspectDataQuality,
  parseAndValidateCsv,
  triggerCsvDownload,
} from '../utils/csvProcessor';

interface DatasetContextValue {
  rawRecords: RestaurantRecord[];
  activeRecords: CleanRestaurantRecord[];
  qualityReport: DataQualityReport;
  datasetSourceLabel: string;
  isDirtyPending: boolean;
  lastCleanSummary: string | null;
  uploadCsvContent: (csvText: string, fileName: string) => { ok: boolean; message: string };
  cleanCurrentDataset: () => void;
  resetToSimulatedSample: () => void;
  loadDirtyDemoSample: () => void;
  downloadSampleCsv: () => void;
  downloadCleanedCsv: () => void;
}

const DatasetContext = createContext<DatasetContextValue | null>(null);

export function DatasetProvider({ children }: { children: React.ReactNode }) {
  const [rawRecords, setRawRecords] = useState<RestaurantRecord[]>(SIMULATED_RESTAURANTS);
  const [activeRecords, setActiveRecords] = useState<CleanRestaurantRecord[]>(SIMULATED_RESTAURANTS);
  const [datasetSourceLabel, setDatasetSourceLabel] = useState<string>('Indian Dining Dataset (8 Cities)');
  const [lastCleanSummary, setLastCleanSummary] = useState<string | null>(null);

  const qualityReport = useMemo(() => inspectDataQuality(rawRecords), [rawRecords]);

  const isDirtyPending =
    qualityReport.missingValueCount > 0 ||
    qualityReport.duplicateIds > 0 ||
    qualityReport.duplicateRows > 0;

  const uploadCsvContent = (csvText: string, fileName: string) => {
    const parsed = parseAndValidateCsv(csvText);
    if (!parsed.success) {
      return { ok: false, message: parsed.error ?? 'Failed to parse CSV file.' };
    }

    setRawRecords(parsed.records);
    const cleanedResult = cleanDatasetRecords(parsed.records);
    setActiveRecords(cleanedResult.cleaned);
    setDatasetSourceLabel(`Uploaded: ${fileName}`);
    setLastCleanSummary(null);

    return {
      ok: true,
      message: `Loaded ${parsed.records.length} rows from ${fileName}. ${
        parsed.quality.missingValueCount > 0 || parsed.quality.duplicateIds > 0
          ? 'Quality issues detected in raw preview — run Clean & Deduplicate to finalize.'
          : 'All rows passed schema validation.'
      }`,
    };
  };

  const cleanCurrentDataset = () => {
    const result = cleanDatasetRecords(rawRecords);
    setRawRecords(result.cleaned);
    setActiveRecords(result.cleaned);
    setLastCleanSummary(
      `Cleaned ${result.cleaned.length} valid records · Removed ${result.removedDuplicates} duplicate(s) · Imputed ${result.imputedValues} missing value(s)${
        result.droppedUnrecoverable > 0 ? ` · Dropped ${result.droppedUnrecoverable} incomplete row(s)` : ''
      }.`,
    );
  };

  const resetToSimulatedSample = () => {
    setRawRecords(SIMULATED_RESTAURANTS);
    setActiveRecords(SIMULATED_RESTAURANTS);
    setDatasetSourceLabel('Indian Dining Dataset (8 Cities)');
    setLastCleanSummary(null);
  };

  const loadDirtyDemoSample = () => {
    const combined: RestaurantRecord[] = [...DIRTY_TEST_ROWS, ...SIMULATED_RESTAURANTS];
    setRawRecords(combined);
    const cleaned = cleanDatasetRecords(combined);
    setActiveRecords(cleaned.cleaned);
    setDatasetSourceLabel('Indian Dining Dataset + Quality Test Rows');
    setLastCleanSummary(null);
  };

  const downloadSampleCsv = () => {
    const csv = exportRecordsToCsv(SIMULATED_RESTAURANTS);
    triggerCsvDownload('dinemetrics_simulated_sample_168.csv', csv);
  };

  const downloadCleanedCsv = () => {
    const csv = exportRecordsToCsv(activeRecords);
    triggerCsvDownload('dinemetrics_cleaned_dataset.csv', csv);
  };

  return (
    <DatasetContext.Provider
      value={{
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
      }}
    >
      {children}
    </DatasetContext.Provider>
  );
}

export function useDataset() {
  const ctx = useContext(DatasetContext);
  if (!ctx) throw new Error('useDataset must be used inside DatasetProvider');
  return ctx;
}
