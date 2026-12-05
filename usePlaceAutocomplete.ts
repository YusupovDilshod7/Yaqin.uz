import {useCallback, useEffect, useRef, useState} from 'react';
import type {Language, LatLngPoint, PlaceSuggestionItem} from '../types';

interface PhotonAutocompleteFeature {
  geometry?: {
    coordinates?: [number, number];
  };
  properties?: {
    osm_type?: string;
    osm_id?: number;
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

const UZ_BBOX = '55.9,37.1,73.2,45.6';

export function usePlaceAutocomplete(
  inputValue: string,
  biasCenter: LatLngPoint,
  _language: Language,
  enabled: boolean
) {
  const lastFetchedKeyRef = useRef<string | null>(null);
  const [suggestions, setSuggestions] = useState<PlaceSuggestionItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const trimmed = inputValue.trim();
  const biasLat = biasCenter.lat.toFixed(3);
  const biasLng = biasCenter.lng.toFixed(3);

  useEffect(() => {
    if (!enabled) return;

    if (trimmed.length < 2) {
      lastFetchedKeyRef.current = null;
      setSuggestions((prev) => (prev.length > 0 ? [] : prev));
      setIsLoading(false);
      return;
    }

    const requestKey = `${trimmed}::${biasLat},${biasLng}`;
    if (lastFetchedKeyRef.current === requestKey) return;

    const controller = new AbortController();
    let completed = false;

    const timerId = window.setTimeout(async () => {
      if (controller.signal.aborted) return;
      lastFetchedKeyRef.current = requestKey;
      setIsLoading(true);

      try {
        const url = new URL('https://photon.komoot.io/api/');
        url.searchParams.set('q', trimmed);
        url.searchParams.set('lat', biasLat);
        url.searchParams.set('lon', biasLng);
        url.searchParams.set('limit', '6');
        url.searchParams.set('bbox', UZ_BBOX);

        const res = await fetch(url.toString(), {signal: controller.signal});
        if (!res.ok) throw new Error('Autocomplete request failed');
        const data = (await res.json()) as {
          features?: PhotonAutocompleteFeature[];
        };

        if (controller.signal.aborted) return;
        completed = true;

        const mapped: PlaceSuggestionItem[] = [];
        const seen = new Set<string>();

        for (const feat of data.features ?? []) {
          const coords = feat.geometry?.coordinates;
          const p = feat.properties;
          if (!coords || coords.length < 2 || !p) continue;
          if (p.countrycode && p.countrycode.toUpperCase() !== 'UZ') continue;

          const primary =
            p.name ||
            (p.street
              ? p.housenumber
                ? `${p.street}, ${p.housenumber}`
                : p.street
              : p.district || p.city);
          if (!primary) continue;

          const sub = [
            p.name && p.street ? p.street : null,
            p.locality || p.district,
            p.city || p.state,
          ]
            .filter(Boolean)
            .join(', ');

          const fullLabel = sub ? `${primary}, ${sub}` : primary;
          if (seen.has(fullLabel.toLowerCase())) continue;
          seen.add(fullLabel.toLowerCase());

          mapped.push({
            id: `${p.osm_type ?? 'N'}-${p.osm_id ?? mapped.length}-${coords[1].toFixed(4)}`,
            label: primary,
            sublabel: sub || undefined,
            location: {lat: coords[1], lng: coords[0]},
          });
        }

        setSuggestions(mapped);
        setIsLoading(false);
      } catch {
        if (controller.signal.aborted) return;
        completed = true;
        setSuggestions([]);
        setIsLoading(false);
      }
    }, 260);

    return () => {
      controller.abort();
      window.clearTimeout(timerId);
      if (!completed) {
        if (lastFetchedKeyRef.current === requestKey) {
          lastFetchedKeyRef.current = null;
        }
        setIsLoading(false);
      }
    };
  }, [trimmed, biasLat, biasLng, enabled]);

  const resetSession = useCallback(() => {
    lastFetchedKeyRef.current = null;
    setSuggestions([]);
    setIsLoading(false);
  }, []);

  return {suggestions, isLoading, resetSession};
}
