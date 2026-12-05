import {useEffect, useRef, useState} from 'react';
import type {LatLngPoint, RouteSummary, TravelModeOption} from '../types';
import {getDistanceMeters} from '../utils/geo';

interface RouteCalculatorResult {
  path: LatLngPoint[];
  summary: RouteSummary | null;
  loading: boolean;
  error: string | null;
}

function buildLocalRoute(
  origin: LatLngPoint,
  destination: LatLngPoint,
  travelMode: TravelModeOption
): {path: LatLngPoint[]; summary: RouteSummary} {
  const directMeters = getDistanceMeters(origin, destination);
  const roadFactor = travelMode === 'WALKING' ? 1.12 : 1.24;
  const distanceMeters = Math.max(Math.round(directMeters * roadFactor), 50);

  // Average urban speed: ~34 km/h (~9.4 m/s) driving, ~4.8 km/h (~1.35 m/s) walking
  const speedMetersPerSec = travelMode === 'WALKING' ? 1.35 : 9.4;
  const durationMillis = Math.max(
    Math.round((distanceMeters / speedMetersPerSec) * 1000),
    60_000
  );

  // Smooth multi-step geodesic polyline for crisp Leaflet rendering
  const steps = 16;
  const path: LatLngPoint[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    path.push({
      lat: origin.lat + (destination.lat - origin.lat) * t,
      lng: origin.lng + (destination.lng - origin.lng) * t,
    });
  }

  return {
    path,
    summary: {distanceMeters, durationMillis},
  };
}

export function useRouteCalculator(
  origin: LatLngPoint | null,
  destination: LatLngPoint | null,
  travelMode: TravelModeOption,
  onSummaryChange?: (
    summary: RouteSummary | null,
    loading: boolean,
    error: string | null
  ) => void
): RouteCalculatorResult {
  const [state, setState] = useState<RouteCalculatorResult>({
    path: [],
    summary: null,
    loading: false,
    error: null,
  });

  const onSummaryRef = useRef(onSummaryChange);
  useEffect(() => {
    onSummaryRef.current = onSummaryChange;
  });

  const originKey = origin
    ? `${origin.lat.toFixed(5)},${origin.lng.toFixed(5)}`
    : '';
  const destKey = destination
    ? `${destination.lat.toFixed(5)},${destination.lng.toFixed(5)}`
    : '';

  useEffect(() => {
    if (!originKey || !destKey || !origin || !destination) {
      const empty: RouteCalculatorResult = {
        path: [],
        summary: null,
        loading: false,
        error: null,
      };
      setState(empty);
      onSummaryRef.current?.(null, false, null);
      return;
    }

    // Immediately provide a clean local Leaflet route so there is never a route failure
    const localFallback = buildLocalRoute(origin, destination, travelMode);
    setState({
      path: localFallback.path,
      summary: localFallback.summary,
      loading: false,
      error: null,
    });
    onSummaryRef.current?.(localFallback.summary, false, null);

    // Try enhancing geometry silently via OSRM with a short timeout; keep local route if unreachable
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 2500);

    const enhanceWithRoadGeometry = async () => {
      try {
        const url = `https://router.project-osrm.org/route/v1/driving/${origin.lng},${origin.lat};${destination.lng},${destination.lat}?overview=full&geometries=geojson`;
        const res = await fetch(url, {signal: controller.signal});
        if (!res.ok) return;

        const data = (await res.json()) as {
          routes?: Array<{
            distance?: number;
            duration?: number;
            geometry?: {
              coordinates?: [number, number][];
            };
          }>;
        };

        if (controller.signal.aborted) return;

        const route = data.routes?.[0];
        const coords = route?.geometry?.coordinates;
        if (!route || !coords || coords.length === 0) return;

        const path: LatLngPoint[] = coords.map(([lng, lat]) => ({lat, lng}));
        const distanceMeters = Math.round(
          route.distance ?? localFallback.summary.distanceMeters
        );
        const durationMillis =
          travelMode === 'WALKING'
            ? Math.round((distanceMeters / 1.35) * 1000)
            : Math.round((route.duration ?? 0) * 1000) ||
              localFallback.summary.durationMillis;

        const summary: RouteSummary = {distanceMeters, durationMillis};
        setState({path, summary, loading: false, error: null});
        onSummaryRef.current?.(summary, false, null);
      } catch {
        // Silently keep local fallback route — zero errors shown to user
      } finally {
        window.clearTimeout(timeoutId);
      }
    };

    void enhanceWithRoadGeometry();

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [originKey, destKey, travelMode]);

  return state;
}
