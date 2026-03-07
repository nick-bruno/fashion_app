import client from './client';
import type { GeneratedListing, ListingRequest, ValuationResponse } from '../types/valuation';

export async function postValuation(
  image: File,
  category?: string,
  brand?: string,
  condition?: string,
): Promise<ValuationResponse> {
  const formData = new FormData();
  formData.append('image', image);
  if (category) formData.append('category', category);
  if (brand) formData.append('brand', brand);
  if (condition) formData.append('condition', condition);

  const { data } = await client.post<ValuationResponse>('/valuate', formData);
  return data;
}

export async function postGenerateListing(request: ListingRequest): Promise<GeneratedListing> {
  const { data } = await client.post<GeneratedListing>('/generate-listing', request);
  return data;
}
