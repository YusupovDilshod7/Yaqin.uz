import {useCallback, useMemo, useState} from 'react';
import type {Language, LatLngPoint, PlaceSuggestionItem} from '../types';
import {UZBEKISTAN_REGIONS} from '../data/uzbekistan';
import {
  LOCAL_UZBEKISTAN_PLACES,
  UZBEKISTAN_LANDMARKS,
} from '../data/uzbekistanPlaces';
import {getDistanceMeters} from '../utils/geo';

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[‘’'`´!?,.-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function usePlaceAutocomplete(
  inputValue: string,
  biasCenter: LatLngPoint,
  language: Language,
  enabled: boolean
) {
  const [dismissedQuery, setDismissedQuery] = useState<string | null>(null);
  const trimmed = inputValue.trim();

  const suggestions: PlaceSuggestionItem[] = useMemo(() => {
    if (!enabled || trimmed.length < 2 || dismissedQuery === trimmed) {
      return [];
    }

    const q = normalizeText(trimmed);
    if (!q) return [];

    interface RankedItem {
      item: PlaceSuggestionItem;
      score: number;
      distance: number;
    }

    const candidates: RankedItem[] = [];
    const seen = new Set<string>();

    const pushCandidate = (
      item: PlaceSuggestionItem,
      searchable: string,
      boost: number
    ) => {
      const key = `${item.label.toLowerCase()}::${item.location.lat.toFixed(3)},${item.location.lng.toFixed(3)}`;
      if (seen.has(key)) return;

      const normHay = normalizeText(searchable);
      if (!normHay.includes(q)) return;

      seen.add(key);
      const startsWith = normalizeText(item.label).startsWith(q) ? 10 : 0;
      const dist = getDistanceMeters(biasCenter, item.location);
      candidates.push({
        item,
        score: boost + startsWith,
        distance: dist,
      });
    };

    // 1. Uzbekistan Regions
    for (const reg of UZBEKISTAN_REGIONS) {
      if (reg.id === 'all') continue;
      const label = reg.name[language];
      pushCandidate(
        {
          id: `reg-${reg.id}`,
          label,
          sublabel: reg.subtitle[language],
          location: reg.center,
        },
        `${reg.name.uz} ${reg.name.ru} ${reg.name.en} ${reg.subtitle[language]}`,
        20
      );
    }

    // 2. Popular Landmarks & Districts
    for (const lm of UZBEKISTAN_LANDMARKS) {
      pushCandidate(
        {
          id: lm.id,
          label: lm.label,
          sublabel: lm.sublabel,
          location: {lat: lm.lat, lng: lm.lng},
        },
        `${lm.label} ${lm.sublabel} ${lm.keywords.join(' ')}`,
        15
      );
    }

    // 3. Local Uzbekistan Branches
    for (const place of LOCAL_UZBEKISTAN_PLACES) {
      pushCandidate(
        {
          id: `ac-${place.id}`,
          label: place.displayName,
          sublabel: place.formattedAddress,
          location: {lat: place.lat, lng: place.lng},
        },
        `${place.displayName} ${place.brand ?? ''} ${place.formattedAddress} ${place.keywords.join(' ')}`,
        8
      );
    }

    candidates.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.distance - b.distance;
    });

    return candidates.slice(0, 6).map((c) => c.item);
  }, [trimmed, biasCenter, language, enabled, dismissedQuery]);

  const resetSession = useCallback(() => {
    setDismissedQuery(trimmed || null);
  }, [trimmed]);

  return {suggestions, isLoading: false, resetSession};
}
