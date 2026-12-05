export type Language = 'uz' | 'ru' | 'en';

export type PageId = 'explore' | 'brands' | 'regions' | 'saved';

export type TravelModeOption = 'DRIVING' | 'WALKING';

export interface LatLngPoint {
  lat: number;
  lng: number;
}

export interface RegionItem {
  id: string;
  name: Record<Language, string>;
  subtitle: Record<Language, string>;
  center: LatLngPoint;
  zoom: number;
  searchRadiusMeters: number;
  featured?: boolean;
  image?: string;
}

export interface BrandPreset {
  id: string;
  name: string;
  query: string;
  category: 'bakery' | 'coffee' | 'fastfood' | 'restaurant' | 'retail';
  tagline: Record<Language, string>;
  accentColor: string;
  image: string;
}

export interface CategoryPreset {
  id: string;
  includedType: string;
  query: Record<Language, string>;
  label: Record<Language, string>;
}

export interface BranchPlace {
  id: string;
  displayName: string;
  formattedAddress: string;
  location: LatLngPoint;
  rating?: number | null;
  userRatingCount?: number | null;
  businessStatus?: string | null;
  openNow?: boolean | null;
  googleMapsURI?: string | null;
  photoUrl?: string | null;
  photoAttribution?: string | null;
  primaryType?: string | null;
  distanceMeters?: number;
}

export interface PlaceSuggestionItem {
  id: string;
  label: string;
  sublabel?: string;
  location: LatLngPoint;
}

export interface RouteSummary {
  distanceMeters: number;
  durationMillis: number;
}
