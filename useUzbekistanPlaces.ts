import {useCallback, useMemo, useState} from 'react';
import type {BranchPlace, Language, LatLngPoint} from '../types';
import {
  isOpenInUzbekistan,
  LOCAL_UZBEKISTAN_PLACES,
  type LocalUzbekistanPlace,
} from '../data/uzbekistanPlaces';
import {UZBEKISTAN_REGIONS} from '../data/uzbekistan';
import {getDistanceMeters} from '../utils/geo';

export interface PlacesSearchParams {
  query: string;
  userLocation: LatLngPoint;
  searchCenter: LatLngPoint;
  radiusMeters: number;
  openNowOnly: boolean;
  nationwide: boolean;
  regionName: string;
  includedType?: string;
  language: Language;
  triggerSeq: number;
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[‘’'`´!?,.-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const REGION_BY_EN_NAME = new Map(
  UZBEKISTAN_REGIONS.map((r) => [r.name.en.toLowerCase(), r.id])
);

function matchesQuery(place: LocalUzbekistanPlace, rawQuery: string): boolean {
  const normQuery = normalizeText(rawQuery);
  if (!normQuery) return true;

  // Special handling for queries like "Bon! Cafe" -> match brand "Bon!" reliably
  const haystack = normalizeText(
    [
      place.displayName,
      place.brand ?? '',
      place.formattedAddress,
      place.category,
      ...place.keywords,
    ].join(' ')
  );

  if (haystack.includes(normQuery)) return true;

  if (place.brand) {
    const normBrand = normalizeText(place.brand);
    if (normQuery.includes(normBrand) || normBrand.includes(normQuery)) {
      return true;
    }
  }

  const tokens = normQuery.split(' ').filter((tok) => tok.length >= 2);
  if (tokens.length === 0) return true;

  // Ignore generic filler words when matching multi-word brand presets
  const meaningfulTokens = tokens.filter(
    (tok) => tok !== 'cafe' && tok !== 'coffee' && tok !== 'house' && tok !== 'pizza'
  );
  const checkTokens = meaningfulTokens.length > 0 ? meaningfulTokens : tokens;
  return checkTokens.every((tok) => haystack.includes(tok));
}

export function useUzbekistanPlaces(params: PlacesSearchParams) {
  const [refreshTick, setRefreshTick] = useState(0);

  const trimmedQuery = params.query.trim();
  const userLat = params.userLocation.lat;
  const userLng = params.userLocation.lng;
  const centerLat = params.searchCenter.lat;
  const centerLng = params.searchCenter.lng;
  const clampedRadius = Math.min(Math.max(params.radiusMeters, 1000), 50000);
  const includedType = params.includedType ?? 'cafe';
  const selectedRegionId = params.regionName
    ? REGION_BY_EN_NAME.get(params.regionName.toLowerCase())
    : undefined;

  const branches: BranchPlace[] = useMemo(() => {
    const userPt: LatLngPoint = {lat: userLat, lng: userLng};
    const centerPt: LatLngPoint = {lat: centerLat, lng: centerLng};

    const filtered = LOCAL_UZBEKISTAN_PLACES.filter((place) => {
      const openNow = isOpenInUzbekistan(place.openHours);
      if (params.openNowOnly && !openNow) {
        return false;
      }

      if (trimmedQuery.length > 0) {
        if (!matchesQuery(place, trimmedQuery)) {
          return false;
        }
      } else if (place.category !== includedType) {
        return false;
      }

      if (!params.nationwide) {
        const distFromCenter = getDistanceMeters(centerPt, {
          lat: place.lat,
          lng: place.lng,
        });
        const inSelectedRegion =
          Boolean(selectedRegionId) &&
          selectedRegionId !== 'all' &&
          place.regionId === selectedRegionId &&
          clampedRadius >= 10000;

        if (distFromCenter > clampedRadius && !inSelectedRegion) {
          return false;
        }
      }

      return true;
    });

    return filtered
      .map((place): BranchPlace => {
        const loc: LatLngPoint = {lat: place.lat, lng: place.lng};
        return {
          id: place.id,
          displayName: place.displayName,
          formattedAddress: place.formattedAddress,
          location: loc,
          primaryType: place.category,
          rating: place.rating,
          userRatingCount: place.userRatingCount,
          openNow: isOpenInUzbekistan(place.openHours),
          photoUrl: place.photoUrl,
          googleMapsURI: `https://www.openstreetmap.org/?mlat=${place.lat.toFixed(6)}&mlon=${place.lng.toFixed(6)}#map=17/${place.lat.toFixed(6)}/${place.lng.toFixed(6)}`,
          distanceMeters: getDistanceMeters(userPt, loc),
        };
      })
      .sort((a, b) => (a.distanceMeters ?? 0) - (b.distanceMeters ?? 0))
      .slice(0, 30);
  }, [
    trimmedQuery,
    userLat,
    userLng,
    centerLat,
    centerLng,
    clampedRadius,
    params.openNowOnly,
    params.nationwide,
    selectedRegionId,
    includedType,
    params.triggerSeq,
    refreshTick,
  ]);

  const retry = useCallback(() => {
    setRefreshTick((c) => c + 1);
  }, []);

  return {
    branches,
    isLoading: false,
    error: null as string | null,
    retry,
    isReady: true,
  };
}
