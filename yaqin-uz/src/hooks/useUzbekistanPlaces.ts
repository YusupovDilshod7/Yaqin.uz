import {useCallback, useEffect, useRef, useState} from 'react';
import {useMapsLibrary} from '@vis.gl/react-google-maps';
import type {BranchPlace, Language, LatLngPoint} from '../types';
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

function isQuotaError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes('429') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('OVER_QUERY_LIMIT') ||
    msg.includes('Quota')
  );
}

function toLatLngPoint(
  loc: google.maps.LatLng | google.maps.LatLngLiteral | null | undefined
): LatLngPoint | null {
  if (!loc) return null;
  const lat = typeof loc.lat === 'function' ? loc.lat() : loc.lat;
  const lng = typeof loc.lng === 'function' ? loc.lng() : loc.lng;
  if (typeof lat !== 'number' || typeof lng !== 'number') return null;
  return {lat, lng};
}

const UZBEKISTAN_BOUNDS: google.maps.LatLngBoundsLiteral = {
  south: 37.1,
  west: 55.9,
  north: 45.6,
  east: 73.2,
};

export function useUzbekistanPlaces(params: PlacesSearchParams) {
  const placesLib = useMapsLibrary('places');

  const [branches, setBranches] = useState<BranchPlace[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const lastFetchedKeyRef = useRef<string | null>(null);
  const requestIdRef = useRef<number>(0);
  const [retryCount, setRetryCount] = useState(0);

  const trimmedQuery = params.query.trim();
  const userLat = params.userLocation.lat;
  const userLng = params.userLocation.lng;
  const centerLat = params.searchCenter.lat;
  const centerLng = params.searchCenter.lng;
  const clampedRadius = Math.min(Math.max(params.radiusMeters, 1000), 50000);
  const includedType = params.includedType ?? '';

  useEffect(() => {
    if (!placesLib) return;

    const requestKey = [
      trimmedQuery,
      userLat.toFixed(4),
      userLng.toFixed(4),
      centerLat.toFixed(4),
      centerLng.toFixed(4),
      clampedRadius,
      params.openNowOnly ? '1' : '0',
      params.nationwide ? 'uz' : 'local',
      params.regionName,
      includedType,
      params.language,
      params.triggerSeq,
      retryCount,
    ].join('|');

    if (lastFetchedKeyRef.current === requestKey) return;
    lastFetchedKeyRef.current = requestKey;

    let cancelled = false;
    const reqId = ++requestIdRef.current;

    setIsLoading(true);
    setError(null);

    const runSearch = async () => {
      try {
        const fields = [
          'id',
          'displayName',
          'formattedAddress',
          'location',
          'rating',
          'userRatingCount',
          'businessStatus',
          'regularOpeningHours',
          'googleMapsURI',
          'photos',
          'primaryType',
        ];

        let rawPlaces: google.maps.places.Place[] = [];

        if (trimmedQuery.length > 0) {
          const locationText = params.nationwide
            ? `${trimmedQuery}, Uzbekistan`
            : params.regionName
              ? `${trimmedQuery}, ${params.regionName}, Uzbekistan`
              : trimmedQuery;

          const textRequest: google.maps.places.SearchByTextRequest = {
            textQuery: locationText,
            fields,
            ...(params.nationwide
              ? {locationRestriction: UZBEKISTAN_BOUNDS}
              : {
                  locationBias: {
                    center: {lat: centerLat, lng: centerLng},
                    radius: clampedRadius,
                  },
                }),
            ...(params.openNowOnly ? {isOpenNow: true} : {}),
            maxResultCount: 20,
            region: 'UZ',
            language: params.language,
            internalUsageAttributionIds: ['gmp_mcp_codeassist_v1_aistudio'],
          };

          const response = await placesLib.Place.searchByText(textRequest);
          rawPlaces = response.places ?? [];
        } else {
          const nearbyRequest: google.maps.places.SearchNearbyRequest = {
            fields,
            locationRestriction: {
              center: {lat: centerLat, lng: centerLng},
              radius: clampedRadius,
            },
            includedPrimaryTypes: includedType
              ? [includedType]
              : ['cafe', 'bakery', 'restaurant'],
            rankPreference: placesLib.SearchNearbyRankPreference.DISTANCE,
            maxResultCount: 20,
            region: 'UZ',
            language: params.language,
            internalUsageAttributionIds: ['gmp_mcp_codeassist_v1_aistudio'],
          };

          const response = await placesLib.Place.searchNearby(nearbyRequest);
          rawPlaces = response.places ?? [];
        }

        if (cancelled || reqId !== requestIdRef.current) return;

        const mapped: BranchPlace[] = await Promise.all(
          rawPlaces.map(async (p) => {
            const loc = toLatLngPoint(p.location) ?? {
              lat: centerLat,
              lng: centerLng,
            };
            let openNow: boolean | null = null;
            try {
              if (p.regularOpeningHours) {
                const openStatus = await p.isOpen();
                if (typeof openStatus === 'boolean') {
                  openNow = openStatus;
                }
              }
            } catch {
              openNow = null;
            }

            let photoUrl: string | null = null;
            let photoAttribution: string | null = null;
            if (p.photos && p.photos.length > 0) {
              try {
                photoUrl = p.photos[0].getURI({maxWidth: 480});
                photoAttribution =
                  p.photos[0].authorAttributions?.[0]?.displayName ?? null;
              } catch {
                photoUrl = null;
              }
            }

            return {
              id: p.id,
              displayName: p.displayName ?? trimmedQuery,
              formattedAddress: p.formattedAddress ?? '',
              location: loc,
              rating: p.rating ?? null,
              userRatingCount: p.userRatingCount ?? null,
              businessStatus: p.businessStatus ?? null,
              openNow,
              googleMapsURI: p.googleMapsURI ?? null,
              photoUrl,
              photoAttribution,
              primaryType: p.primaryType ?? null,
              distanceMeters: getDistanceMeters(
                {lat: userLat, lng: userLng},
                loc
              ),
              placeRef: p,
            };
          })
        );

        if (cancelled || reqId !== requestIdRef.current) return;

        const filtered = params.openNowOnly
          ? mapped.filter((b) => b.openNow !== false)
          : mapped;

        // Sort nearest to user location first
        filtered.sort(
          (a, b) => (a.distanceMeters ?? 0) - (b.distanceMeters ?? 0)
        );

        setBranches(filtered);
        setIsLoading(false);
      } catch (err: unknown) {
        if (cancelled || reqId !== requestIdRef.current) return;
        // Tier 2: Check for quota exhaustion and keep lastFetchedKeyRef latched (no auto-retry)
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        setError(
          err instanceof Error ? err.message : 'Places search failed.'
        );
        setBranches([]);
        setIsLoading(false);
      }
    };

    void runSearch();

    return () => {
      cancelled = true;
    };
  }, [
    placesLib,
    trimmedQuery,
    userLat,
    userLng,
    centerLat,
    centerLng,
    clampedRadius,
    params.openNowOnly,
    params.nationwide,
    params.regionName,
    includedType,
    params.language,
    params.triggerSeq,
    retryCount,
  ]);

  const retry = useCallback(() => {
    lastFetchedKeyRef.current = null;
    setError(null);
    setRetryCount((c) => c + 1);
  }, []);

  return {
    branches,
    isLoading,
    error,
    retry,
    isReady: Boolean(placesLib),
  };
}
