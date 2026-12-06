import type {
  CleanRestaurantRecord,
  DataQualityReport,
  PriceRange,
  RestaurantRecord,
  RestaurantType,
} from '../types/restaurant';

export const REQUIRED_COLUMNS = [
  'restaurant_id',
  'restaurant_name',
  'city',
  'area',
  'restaurant_type',
  'cuisine',
  'rating',
  'average_cost',
  'total_reviews',
  'price_range',
] as const;

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

export function inferPriceRange(cost: number): PriceRange {
  if (cost <= 450) return 'Budget';
  if (cost < 1500) return 'Mid-Range';
  return 'Premium';
}

function normalizePriceRange(value: string, cost: number | null): PriceRange | '' {
  const trimmed = value.trim().toLowerCase();
  if (trimmed === 'budget' || trimmed === 'low') return 'Budget';
  if (trimmed === 'mid-range' || trimmed === 'mid range' || trimmed === 'moderate') return 'Mid-Range';
  if (trimmed === 'premium' || trimmed === 'high' || trimmed === 'fine dining' || trimmed === 'luxury') {
    return 'Premium';
  }
  if (cost !== null && !Number.isNaN(cost)) return inferPriceRange(cost);
  return '';
}

function normalizeRestaurantType(value: string): RestaurantType {
  return value.trim().toLowerCase() === 'cafe' ? 'Cafe' : 'Restaurant';
}

export interface CsvParseResult {
  success: boolean;
  error?: string;
  records: RestaurantRecord[];
  quality: DataQualityReport;
}

export function parseAndValidateCsv(csvText: string): CsvParseResult {
  const lines = csvText
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .filter((l) => l.trim().length > 0);

  if (lines.length < 2) {
    return {
      success: false,
      error: 'CSV file must contain a header row and at least one data row.',
      records: [],
      quality: {
        totalRows: 0,
        validRows: 0,
        duplicateIds: 0,
        duplicateRows: 0,
        missingValueCount: 0,
        missingByField: {},
        invalidRows: [],
      },
    };
  }

  const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase().trim());
  const missingColumns = REQUIRED_COLUMNS.filter((col) => !headers.includes(col));

  if (missingColumns.length > 0) {
    return {
      success: false,
      error: `Missing required CSV columns: ${missingColumns.join(', ')}`,
      records: [],
      quality: {
        totalRows: lines.length - 1,
        validRows: 0,
        duplicateIds: 0,
        duplicateRows: 0,
        missingValueCount: 0,
        missingByField: {},
        invalidRows: [],
      },
    };
  }

  const colIdx = Object.fromEntries(headers.map((h, idx) => [h, idx]));
  const records: RestaurantRecord[] = [];

  for (let i = 1; i < lines.length; i += 1) {
    const cells = parseCsvLine(lines[i]);
    const get = (col: string) => (cells[colIdx[col]] ?? '').trim();

    const rawRating = get('rating');
    const rawCost = get('average_cost');
    const rawReviews = get('total_reviews');

    const parsedRating = rawRating === '' ? null : Number(rawRating);
    const parsedCost = rawCost === '' ? null : Number(rawCost);
    const parsedReviews = rawReviews === '' ? null : Number(rawReviews);

    const validRating =
      parsedRating !== null && !Number.isNaN(parsedRating) && parsedRating >= 0 && parsedRating <= 5
        ? Number(parsedRating.toFixed(1))
        : null;
    const validCost =
      parsedCost !== null && !Number.isNaN(parsedCost) && parsedCost > 0 ? Math.round(parsedCost) : null;
    const validReviews =
      parsedReviews !== null && !Number.isNaN(parsedReviews) && parsedReviews >= 0
        ? Math.round(parsedReviews)
        : null;

    records.push({
      restaurant_id: get('restaurant_id'),
      restaurant_name: get('restaurant_name'),
      city: get('city'),
      area: get('area'),
      restaurant_type: normalizeRestaurantType(get('restaurant_type') || 'Restaurant'),
      cuisine: get('cuisine'),
      rating: validRating,
      average_cost: validCost,
      total_reviews: validReviews,
      price_range: normalizePriceRange(get('price_range'), validCost),
    });
  }

  const quality = inspectDataQuality(records);

  return {
    success: true,
    records,
    quality,
  };
}

export function inspectDataQuality(records: RestaurantRecord[]): DataQualityReport {
  const missingByField: Record<string, number> = {
    restaurant_id: 0,
    restaurant_name: 0,
    city: 0,
    area: 0,
    cuisine: 0,
    rating: 0,
    average_cost: 0,
    total_reviews: 0,
    price_range: 0,
  };

  const seenIds = new Set<string>();
  const seenSignatures = new Set<string>();
  let duplicateIds = 0;
  let duplicateRows = 0;
  let missingValueCount = 0;
  const invalidRows: Array<{ rowIndex: number; reason: string }> = [];

  records.forEach((rec, idx) => {
    const rowReasons: string[] = [];

    if (!rec.restaurant_id) {
      missingByField.restaurant_id += 1;
      missingValueCount += 1;
      rowReasons.push('Missing ID');
    }
    if (!rec.restaurant_name) {
      missingByField.restaurant_name += 1;
      missingValueCount += 1;
      rowReasons.push('Missing Name');
    }
    if (!rec.city) {
      missingByField.city += 1;
      missingValueCount += 1;
      rowReasons.push('Missing City');
    }
    if (!rec.area) {
      missingByField.area += 1;
      missingValueCount += 1;
      rowReasons.push('Missing Area');
    }
    if (!rec.cuisine) {
      missingByField.cuisine += 1;
      missingValueCount += 1;
      rowReasons.push('Missing Cuisine');
    }
    if (rec.rating === null || Number.isNaN(rec.rating)) {
      missingByField.rating += 1;
      missingValueCount += 1;
      rowReasons.push('Missing/Invalid Rating');
    }
    if (rec.average_cost === null || Number.isNaN(rec.average_cost)) {
      missingByField.average_cost += 1;
      missingValueCount += 1;
      rowReasons.push('Missing/Invalid Cost');
    }
    if (rec.total_reviews === null || Number.isNaN(rec.total_reviews)) {
      missingByField.total_reviews += 1;
      missingValueCount += 1;
      rowReasons.push('Missing Reviews');
    }
    if (!rec.price_range) {
      missingByField.price_range += 1;
      missingValueCount += 1;
      rowReasons.push('Missing Price Range');
    }

    if (rec.restaurant_id) {
      if (seenIds.has(rec.restaurant_id)) {
        duplicateIds += 1;
        rowReasons.push(`Duplicate ID (${rec.restaurant_id})`);
      }
      seenIds.add(rec.restaurant_id);
    }

    const sig = `${rec.restaurant_name.toLowerCase()}|${rec.city.toLowerCase()}|${rec.area.toLowerCase()}`;
    if (rec.restaurant_name && rec.city) {
      if (seenSignatures.has(sig)) {
        duplicateRows += 1;
      }
      seenSignatures.add(sig);
    }

    if (rowReasons.length > 0) {
      invalidRows.push({ rowIndex: idx + 1, reason: rowReasons.join('; ') });
    }
  });

  const validRows = records.length - invalidRows.length;

  return {
    totalRows: records.length,
    validRows: Math.max(0, validRows),
    duplicateIds,
    duplicateRows,
    missingValueCount,
    missingByField,
    invalidRows,
  };
}

export function cleanDatasetRecords(records: RestaurantRecord[]): {
  cleaned: CleanRestaurantRecord[];
  removedDuplicates: number;
  imputedValues: number;
  droppedUnrecoverable: number;
} {
  // Compute medians/averages from valid entries for imputation (mirrors Pandas fillna)
  const validRatings = records.map((r) => r.rating).filter((v): v is number => v !== null);
  const validCosts = records.map((r) => r.average_cost).filter((v): v is number => v !== null);
  const validReviews = records.map((r) => r.total_reviews).filter((v): v is number => v !== null);

  const avgRating =
    validRatings.length > 0
      ? Number((validRatings.reduce((a, b) => a + b, 0) / validRatings.length).toFixed(1))
      : 4.0;
  const medianCost =
    validCosts.length > 0
      ? [...validCosts].sort((a, b) => a - b)[Math.floor(validCosts.length / 2)]
      : 750;
  const medianReviews =
    validReviews.length > 0
      ? [...validReviews].sort((a, b) => a - b)[Math.floor(validReviews.length / 2)]
      : 500;

  const seenIds = new Set<string>();
  const seenSignatures = new Set<string>();
  const cleaned: CleanRestaurantRecord[] = [];
  let removedDuplicates = 0;
  let imputedValues = 0;
  let droppedUnrecoverable = 0;

  records.forEach((rec, index) => {
    // Drop records without core identity fields
    if (!rec.restaurant_name.trim() || !rec.city.trim()) {
      droppedUnrecoverable += 1;
      return;
    }

    const id = rec.restaurant_id.trim() || `DM-AUTO-${index + 1}`;
    const trimmedArea = rec.area.trim() || 'Central District';
    const sig = `${rec.restaurant_name.trim().toLowerCase()}|${rec.city.trim().toLowerCase()}|${trimmedArea.toLowerCase()}`;

    if (seenIds.has(id) || seenSignatures.has(sig)) {
      removedDuplicates += 1;
      return;
    }
    seenIds.add(id);
    seenSignatures.add(sig);

    let rating = rec.rating;
    if (rating === null || Number.isNaN(rating)) {
      rating = avgRating;
      imputedValues += 1;
    }

    let average_cost = rec.average_cost;
    if (average_cost === null || Number.isNaN(average_cost)) {
      average_cost = medianCost;
      imputedValues += 1;
    }

    let total_reviews = rec.total_reviews;
    if (total_reviews === null || Number.isNaN(total_reviews)) {
      total_reviews = medianReviews;
      imputedValues += 1;
    }

    let area = rec.area.trim();
    if (!area) {
      area = 'Central District';
      imputedValues += 1;
    }

    let cuisine = rec.cuisine.trim();
    if (!cuisine) {
      cuisine = 'North Indian';
      imputedValues += 1;
    }

    let price_range = rec.price_range;
    if (!price_range) {
      price_range = inferPriceRange(average_cost);
      imputedValues += 1;
    }

    cleaned.push({
      restaurant_id: id,
      restaurant_name: rec.restaurant_name.trim(),
      city: rec.city.trim(),
      area,
      restaurant_type: rec.restaurant_type,
      cuisine,
      rating: Number(Math.min(5, Math.max(1, rating)).toFixed(1)),
      average_cost: Math.round(average_cost),
      total_reviews: Math.round(total_reviews),
      price_range,
    });
  });

  return {
    cleaned,
    removedDuplicates,
    imputedValues,
    droppedUnrecoverable,
  };
}

export function exportRecordsToCsv(records: RestaurantRecord[]): string {
  const header = REQUIRED_COLUMNS.join(',');
  const escape = (val: string | number | null) => {
    if (val === null || val === undefined) return '';
    const str = String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = records.map((r) =>
    [
      escape(r.restaurant_id),
      escape(r.restaurant_name),
      escape(r.city),
      escape(r.area),
      escape(r.restaurant_type),
      escape(r.cuisine),
      escape(r.rating),
      escape(r.average_cost),
      escape(r.total_reviews),
      escape(r.price_range),
    ].join(','),
  );

  return [header, ...rows].join('\n');
}

export function triggerCsvDownload(filename: string, csvContent: string) {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
