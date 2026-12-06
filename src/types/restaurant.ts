export type RestaurantType = 'Restaurant' | 'Cafe';

export type PriceRange = 'Budget' | 'Mid-Range' | 'Premium';

export interface RestaurantRecord {
  restaurant_id: string;
  restaurant_name: string;
  city: string;
  area: string;
  restaurant_type: RestaurantType;
  cuisine: string;
  rating: number | null;
  average_cost: number | null;
  total_reviews: number | null;
  price_range: PriceRange | '';
}

export interface CleanRestaurantRecord {
  restaurant_id: string;
  restaurant_name: string;
  city: string;
  area: string;
  restaurant_type: RestaurantType;
  cuisine: string;
  rating: number;
  average_cost: number;
  total_reviews: number;
  price_range: PriceRange;
}

export interface DataQualityReport {
  totalRows: number;
  validRows: number;
  duplicateIds: number;
  duplicateRows: number;
  missingValueCount: number;
  missingByField: Record<string, number>;
  invalidRows: Array<{ rowIndex: number; reason: string }>;
}

export type PageId =
  | 'dashboard'
  | 'explorer'
  | 'analytics'
  | 'reviews'
  | 'locations'
  | 'data'
  | 'about';
