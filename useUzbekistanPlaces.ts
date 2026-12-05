import {useCallback, useEffect, useRef, useState} from 'react';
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

interface PhotonFeature {
  geometry?: {
    coordinates?: [number, number];
  };
  properties?: {
    osm_type?: string;
    osm_id?: number;
    osm_key?: string;
    osm_value?: string;
    name?: string;
    street?: string;
    housenumber?: string;
    locality?: string;
    district?: string;
    city?: string;
    state?: string;
    countrycode?: string;
  };
}

interface NominatimItem {
  place_id: number;
  osm_type?: string;
  osm_id?: number;
  lat: string;
  lon: string;
  category?: string;
  type?: string;
  name?: string;
  display_name: string;
  address?: Record<string, string>;
}

const UZ_BBOX = '55.9,37.1,73.2,45.6';

function isInsideUzbekistan(pt: LatLngPoint): boolean {
  return pt.lat >= 37.0 && pt.lat <= 45.7 && pt.lng >= 55.8 && pt.lng <= 73.3;
}

function buildViewbox(center: LatLngPoint, radiusMeters: number): string {
  const latDelta = Math.min(Math.max(radiusMeters / 111320, 0.03), 1.8);
  const lngDelta = Math.min(
    Math.max(
      radiusMeters / (111320 * Math.cos((center.lat * Math.PI) / 180)),
      0.04
    ),
    2.4
  );
  const left = (center.lng - lngDelta).toFixed(5);
  const top = (center.lat + latDelta).toFixed(5);
  const right = (center.lng + lngDelta).toFixed(5);
  const bottom = (center.lat - latDelta).toFixed(5);
  return `${left},${top},${right},${bottom}`;
}

function formatPhotonAddress(p: NonNullable<PhotonFeature['properties']>): string {
  const parts = [
    p.street ? (p.housenumber ? `${p.street}, ${p.housenumber}` : p.street) : null,
    p.locality || p.district,
    p.city || p.state,
  ].filter(Boolean);
  return parts.join(', ');
}

function getCategorySearchConfig(includedType: string): {
  nominatimQueries: string[];
  photonTag?: string;
  photonQuery: string;
} {
  switch (includedType) {
    case 'restaurant':
      return {
        nominatimQueries: ['restaurant'],
        photonTag: 'amenity:restaurant',
        photonQuery: 'restaurant',
      };
    case 'bakery':
      return {
        nominatimQueries: ['bakery', 'confectionery'],
        photonTag: 'shop:bakery',
        photonQuery: 'bakery',
      };
    case 'supermarket':
      return {
        nominatimQueries: ['supermarket'],
        photonTag: 'shop:supermarket',
        photonQuery: 'supermarket',
      };
    case 'pharmacy':
      return {
        nominatimQueries: ['pharmacy'],
        photonTag: 'amenity:pharmacy',
        photonQuery: 'pharmacy',
      };
    case 'cafe':
    default:
      return {
        nominatimQueries: ['cafe'],
        photonTag: 'amenity:cafe',
        photonQuery: 'cafe',
      };
  }
}

export function useUzbekistanPlaces(params: PlacesSearchParams) {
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
  const includedType = params.includedType ?? 'cafe';

  useEffect(() => {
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

    const controller = new AbortController();
    const reqId = ++requestIdRef.current;

    setIsLoading(true);
    setError(null);

    const runSearch = async () => {
      try {
        const collected: BranchPlace[] = [];
        const seenKeys = new Set<string>();

        const addPlace = (place: BranchPlace) => {
          if (!isInsideUzbekistan(place.location)) return;
          const dedupKey = `${place.displayName.toLowerCase()}::${place.location.lat.toFixed(4)},${place.location.lng.toFixed(4)}`;
          if (seenKeys.has(dedupKey)) return;
          seenKeys.add(dedupKey);
          collected.push(place);
        };

        if (trimmedQuery.length > 0) {
          const regionSuffix =
            !params.nationwide && params.regionName ? ` ${params.regionName}` : '';

          const photonUrl = new URL('https://photon.komoot.io/api/');
          photonUrl.searchParams.set('q', `${trimmedQuery}${regionSuffix}`);
          photonUrl.searchParams.set('lat', String(centerLat));
          photonUrl.searchParams.set('lon', String(centerLng));
          photonUrl.searchParams.set('limit', '30');
          photonUrl.searchParams.set('bbox', UZ_BBOX);

          const nomUrl = new URL('https://nominatim.openstreetmap.org/search');
          nomUrl.searchParams.set('q', `${trimmedQuery}${regionSuffix}`);
          nomUrl.searchParams.set('format', 'jsonv2');
          nomUrl.searchParams.set('countrycodes', 'uz');
          nomUrl.searchParams.set('addressdetails', '1');
          nomUrl.searchParams.set('limit', '25');
          if (!params.nationwide) {
            nomUrl.searchParams.set(
              'viewbox',
              buildViewbox({lat: centerLat, lng: centerLng}, clampedRadius)
            );
          }

          const [photonRes, nomRes] = await Promise.allSettled([
            fetch(photonUrl.toString(), {signal: controller.signal}),
            fetch(nomUrl.toString(), {
              signal: controller.signal,
              headers: {'Accept-Language': params.language},
            }),
          ]);

          if (photonRes.status === 'fulfilled' && photonRes.value.ok) {
            const data = (await photonRes.value.json()) as {
              features?: PhotonFeature[];
            };
            for (const feat of data.features ?? []) {
              const coords = feat.geometry?.coordinates;
              const props = feat.properties;
              if (!coords || coords.length < 2 || !props) continue;
              if (props.countrycode && props.countrycode.toUpperCase() !== 'UZ') {
                continue;
              }
              const loc = {lat: coords[1], lng: coords[0]};
              const title = props.name || trimmedQuery;
              addPlace({
                id: `osm-${props.osm_type ?? 'N'}-${props.osm_id ?? `${loc.lat.toFixed(5)}-${loc.lng.toFixed(5)}`}`,
                displayName: title,
                formattedAddress: formatPhotonAddress(props),
                location: loc,
                primaryType: props.osm_value ?? props.osm_key ?? null,
                openNow: null,
                googleMapsURI: `https://maps.google.com/?q=${loc.lat.toFixed(6)},${loc.lng.toFixed(6)}`,
                distanceMeters: getDistanceMeters(
                  {lat: userLat, lng: userLng},
                  loc
                ),
              });
            }
          }

          if (nomRes.status === 'fulfilled' && nomRes.value.ok) {
            const items = (await nomRes.value.json()) as NominatimItem[];
            for (const item of items) {
              const lat = Number(item.lat);
              const lng = Number(item.lon);
              if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;
              const loc = {lat, lng};
              const fallbackName =
                item.display_name.split(',')[0]?.trim() || trimmedQuery;
              addPlace({
                id: `nom-${item.osm_type ?? 'n'}-${item.osm_id ?? item.place_id}`,
                displayName: item.name || fallbackName,
                formattedAddress: item.display_name,
                location: loc,
                primaryType: item.type ?? item.category ?? null,
                openNow: null,
                googleMapsURI: `https://maps.google.com/?q=${lat.toFixed(6)},${lng.toFixed(6)}`,
                distanceMeters: getDistanceMeters(
                  {lat: userLat, lng: userLng},
                  loc
                ),
              });
            }
          }
        } else {
          const catConfig = getCategorySearchConfig(includedType);
          const viewbox = buildViewbox(
            {lat: centerLat, lng: centerLng},
            clampedRadius
          );

          const nomUrl = new URL('https://nominatim.openstreetmap.org/search');
          nomUrl.searchParams.set('q', catConfig.nominatimQueries[0]);
          nomUrl.searchParams.set('format', 'jsonv2');
          nomUrl.searchParams.set('countrycodes', 'uz');
          nomUrl.searchParams.set('addressdetails', '1');
          nomUrl.searchParams.set('viewbox', viewbox);
          nomUrl.searchParams.set('bounded', '1');
          nomUrl.searchParams.set('limit', '20');

          const photonUrl = new URL('https://photon.komoot.io/api/');
          photonUrl.searchParams.set(
            'q',
            params.regionName
              ? `${catConfig.photonQuery} ${params.regionName}`
              : catConfig.photonQuery
          );
          if (catConfig.photonTag) {
            photonUrl.searchParams.set('osm_tag', catConfig.photonTag);
          }
          photonUrl.searchParams.set('lat', String(centerLat));
          photonUrl.searchParams.set('lon', String(centerLng));
          photonUrl.searchParams.set('limit', '20');
          photonUrl.searchParams.set('bbox', UZ_BBOX);

          const [nomRes, photonRes] = await Promise.allSettled([
            fetch(nomUrl.toString(), {
              signal: controller.signal,
              headers: {'Accept-Language': params.language},
            }),
            fetch(photonUrl.toString(), {signal: controller.signal}),
          ]);

          if (nomRes.status === 'fulfilled' && nomRes.value.ok) {
            const items = (await nomRes.value.json()) as NominatimItem[];
            for (const item of items) {
              const lat = Number(item.lat);
              const lng = Number(item.lon);
              if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;
              const loc = {lat, lng};
              const fallbackName =
                item.display_name.split(',')[0]?.trim() ||
                catConfig.photonQuery;
              addPlace({
                id: `nom-${item.osm_type ?? 'n'}-${item.osm_id ?? item.place_id}`,
                displayName: item.name || fallbackName,
                formattedAddress: item.display_name,
                location: loc,
                primaryType: item.type ?? item.category ?? includedType,
                openNow: null,
                googleMapsURI: `https://maps.google.com/?q=${lat.toFixed(6)},${lng.toFixed(6)}`,
                distanceMeters: getDistanceMeters(
                  {lat: userLat, lng: userLng},
                  loc
                ),
              });
            }
          }

          if (photonRes.status === 'fulfilled' && photonRes.value.ok) {
            const data = (await photonRes.value.json()) as {
              features?: PhotonFeature[];
            };
            for (const feat of data.features ?? []) {
              const coords = feat.geometry?.coordinates;
              const props = feat.properties;
              if (!coords || coords.length < 2 || !props) continue;
              if (props.countrycode && props.countrycode.toUpperCase() !== 'UZ') {
                continue;
              }
              const loc = {lat: coords[1], lng: coords[0]};
              const distFromCenter = getDistanceMeters(
                {lat: centerLat, lng: centerLng},
                loc
              );
              if (!params.nationwide && distFromCenter > clampedRadius * 1.4) {
                continue;
              }
              addPlace({
                id: `osm-${props.osm_type ?? 'N'}-${props.osm_id ?? `${loc.lat.toFixed(5)}-${loc.lng.toFixed(5)}`}`,
                displayName: props.name || catConfig.photonQuery,
                formattedAddress: formatPhotonAddress(props),
                location: loc,
                primaryType: props.osm_value ?? includedType,
                openNow: null,
                googleMapsURI: `https://maps.google.com/?q=${loc.lat.toFixed(6)},${loc.lng.toFixed(6)}`,
                distanceMeters: getDistanceMeters(
                  {lat: userLat, lng: userLng},
                  loc
                ),
              });
            }
          }
        }

        if (controller.signal.aborted || reqId !== requestIdRef.current) return;

        collected.sort(
          (a, b) => (a.distanceMeters ?? 0) - (b.distanceMeters ?? 0)
        );

        setBranches(collected.slice(0, 25));
        setIsLoading(false);
      } catch (err: unknown) {
        if (controller.signal.aborted || reqId !== requestIdRef.current) return;
        setError(
          err instanceof Error ? err.message : 'Unable to fetch places.'
        );
        setBranches([]);
        setIsLoading(false);
      }
    };

    void runSearch();

    return () => {
      controller.abort();
    };
  }, [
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
    isReady: true,
  };
}
