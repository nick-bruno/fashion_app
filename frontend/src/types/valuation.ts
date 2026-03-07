export interface ClothingAnalysis {
  detected_category: string;
  detected_brand: string;
  detected_condition: string;
  color: string;
  material: string;
  notable_features: string[];
  description_for_search: string;
  brand_confidence: number;
}

export interface SourceNote {
  category: string;
  brand: string;
  condition: string;
}

export interface ReconciledInputs {
  category: string;
  brand: string;
  condition: string;
  source_notes: SourceNote;
}

export interface PriceValuation {
  low_price: number | null;
  mid_price: number | null;
  high_price: number | null;
  currency: string;
  confidence: string;
  confidence_reason: string;
  condition_adjustment_applied: number;
}

export interface ComparableItem {
  title: string;
  price: number;
  condition: string;
  source: string;
  url: string;
  image_url: string;
}

export interface PlatformRecommendation {
  platform: string;
  fee_percent: number;
  estimated_fee: number;
  net_proceeds: number;
  best_for: string;
  url: string;
}

export interface GeneratedListing {
  title: string;
  description: string;
  hashtags: string[];
}

export interface ListingRequest {
  brand: string;
  category: string;
  condition: string;
  color: string;
  material: string;
  notable_features: string[];
  mid_price: number | null;
}

export interface RetailLink {
  url: string | null;
  title: string | null;
  snippet: string | null;
  reason: string | null;
}

export interface ValuationResponse {
  analysis: ClothingAnalysis;
  user_inputs_reconciled: ReconciledInputs;
  valuation: PriceValuation;
  comparables: ComparableItem[];
  platform_recommendations: PlatformRecommendation[];
  retail_link: RetailLink | null;
}
