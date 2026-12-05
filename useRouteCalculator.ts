import {useEffect, useRef, useState} from 'react';
import type {LatLngPoint, RouteSummary, TravelModeOption} from '../types';

interface RouteCalculatorResult {
  path: LatLngPoint[];
  summary: RouteSummary | null;
  loading: boolean;
  error: string | null;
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

  const originKey = origin ? `${origin.lat.toFixed(5)},${origin.lng.toFixed(5)}` : '';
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

    const controller = new AbortController();
    setState((prev) => ({...prev, loading: true, error: null}));
    onSummaryRef.current?.(null, true, null);

    const fetchRoute = async () => {
      try {
        const url = `https://router.project-osrm.org/route/v1/driving/${origin.lng},${origin.lat};${destination.lng},${destination.lat}?overview=full&geometries=geojson`;
        const res = await fetch(url, {signal: controller.signal});
        if (!res.ok) throw new Error('Route request failed');

        const data = (await res.json()) as {
          code?: string;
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
        if (!route || !coords || coords.length === 0) {
          setState({
            path: [],
            summary: null,
            loading: false,
            error: 'No route found',
          });
          onSummaryRef.current?.(null, false, 'No route found');
          return;
        }

        const path: LatLngPoint[] = coords.map(([lng, lat]) => ({lat, lng}));
        const distanceMeters = Math.round(route.distance ?? 0);
        // OSRM public server returns driving duration; estimate ~4.8 km/h (1.35 m/s) for walking
        const durationMillis =
          travelMode === 'WALKING'
            ? Math.round((distanceMeters / 1.35) * 1000)
            : Math.round((route.duration ?? 0) * 1000);

        const summary: RouteSummary = {distanceMeters, durationMillis};
        setState({path, summary, loading: false, error: null});
        onSummaryRef.current?.(summary, false, null);
      } catch (err: unknown) {
        if (controller.signal.aborted) return;
        const msg = err instanceof Error ? err.message : 'Route failed';
        setState({path: [], summary: null, loading: false, error: msg});
        onSummaryRef.current?.(null, false, msg);
      }
    };

    void fetchRoute();

    return () => {
      controller.abort();
    };
  }, [originKey, destKey, travelMode]);

  return state;
}
