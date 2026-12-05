import {useEffect, useRef} from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {Car, Footprints, X} from 'lucide-react';
import type {
  BranchPlace,
  Language,
  LatLngPoint,
  RouteSummary,
  TravelModeOption,
} from '../types';
import type {TranslationSchema} from '../i18n/translations';
import {formatCoords, formatDistance, formatDuration} from '../utils/geo';
import {useRouteCalculator} from '../hooks/useRouteCalculator';

export type MapPickMode = 'none' | 'origin' | 'destination';

interface UzbekistanMapProps {
  userLocation: LatLngPoint;
  mapFocusTarget: {center: LatLngPoint; zoom: number; seq: number};
  branches: BranchPlace[];
  selectedBranch: BranchPlace | null;
  onSelectBranch: (branch: BranchPlace) => void;
  routeTarget: BranchPlace | null;
  travelMode: TravelModeOption;
  onChangeTravelMode: (mode: TravelModeOption) => void;
  onRequestRoute: (branch: BranchPlace) => void;
  onClearRoute: () => void;
  routeSummary: RouteSummary | null;
  routeLoading: boolean;
  routeError: string | null;
  onRouteSummaryChange: (
    summary: RouteSummary | null,
    loading: boolean,
    error: string | null
  ) => void;
  mapPickMode: MapPickMode;
  onCancelMapPick: () => void;
  onPickOriginOnMap: (point: LatLngPoint) => void;
  onPickDestinationOnMap: (point: LatLngPoint) => void;
  mobileHeightClass?: string;
  isDark: boolean;
  language: Language;
  t: TranslationSchema;
}

const DARK_TILES =
  'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';
const LIGHT_TILES =
  'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';
const OSM_FALLBACK_TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

export function UzbekistanMap({
  userLocation,
  mapFocusTarget,
  branches,
  selectedBranch,
  onSelectBranch,
  routeTarget,
  travelMode,
  onChangeTravelMode,
  onRequestRoute,
  onClearRoute,
  routeSummary,
  routeLoading,
  routeError,
  onRouteSummaryChange,
  mapPickMode,
  onCancelMapPick,
  onPickOriginOnMap,
  onPickDestinationOnMap,
  mobileHeightClass = 'h-[300px] sm:h-[440px]',
  isDark,
  t,
}: UzbekistanMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const originMarkerRef = useRef<L.Marker | null>(null);
  const customDestMarkerRef = useRef<L.Marker | null>(null);
  const routeLayerRef = useRef<L.Polyline | null>(null);

  const lastSeqRef = useRef<number>(-1);
  const lastBranchSigRef = useRef<string>('');
  const mapPickModeRef = useRef<MapPickMode>(mapPickMode);
  const callbacksRef = useRef({
    onPickOriginOnMap,
    onPickDestinationOnMap,
    onSelectBranch,
    onRequestRoute,
  });

  useEffect(() => {
    mapPickModeRef.current = mapPickMode;
  }, [mapPickMode]);

  useEffect(() => {
    callbacksRef.current = {
      onPickOriginOnMap,
      onPickDestinationOnMap,
      onSelectBranch,
      onRequestRoute,
    };
  }, [
    onPickOriginOnMap,
    onPickDestinationOnMap,
    onSelectBranch,
    onRequestRoute,
  ]);

  const {path: routePath} = useRouteCalculator(
    routeTarget ? userLocation : null,
    routeTarget ? routeTarget.location : null,
    travelMode,
    onRouteSummaryChange
  );

  // Initialize Leaflet Map cleanly
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [mapFocusTarget.center.lat, mapFocusTarget.center.lng],
      zoom: mapFocusTarget.zoom,
      zoomControl: false,
      attributionControl: true,
    });

    L.control.zoom({position: 'topright'}).addTo(map);

    let fallbackApplied = false;
    const tiles = L.tileLayer(isDark ? DARK_TILES : LIGHT_TILES, {
      attribution: '&copy; OpenStreetMap &copy; CARTO',
      subdomains: 'abcd',
      maxZoom: 19,
    });
    tiles.on('tileerror', () => {
      if (!fallbackApplied) {
        fallbackApplied = true;
        tiles.setUrl(OSM_FALLBACK_TILES);
      }
    });
    tiles.addTo(map);

    const markersGroup = L.layerGroup().addTo(map);

    map.on('click', (ev: L.LeafletMouseEvent) => {
      const mode = mapPickModeRef.current;
      if (mode === 'origin') {
        callbacksRef.current.onPickOriginOnMap({
          lat: ev.latlng.lat,
          lng: ev.latlng.lng,
        });
      } else if (mode === 'destination') {
        callbacksRef.current.onPickDestinationOnMap({
          lat: ev.latlng.lat,
          lng: ev.latlng.lng,
        });
      }
    });

    mapRef.current = map;
    tileLayerRef.current = tiles;
    markersLayerRef.current = markersGroup;

    // Ensure Leaflet recalculates size when switching mobile tabs/views
    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize({animate: false});
    });
    resizeObserver.observe(containerRef.current);

    return () => {
      resizeObserver.disconnect();
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      markersLayerRef.current = null;
      originMarkerRef.current = null;
      customDestMarkerRef.current = null;
      routeLayerRef.current = null;
    };
  }, []);

  // Swap Dark/Light map tiles dynamically
  useEffect(() => {
    if (!tileLayerRef.current) return;
    tileLayerRef.current.setUrl(isDark ? DARK_TILES : LIGHT_TILES);
  }, [isDark]);

  // Sync camera focus target
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (lastSeqRef.current !== mapFocusTarget.seq) {
      lastSeqRef.current = mapFocusTarget.seq;
      map.flyTo(
        [mapFocusTarget.center.lat, mapFocusTarget.center.lng],
        mapFocusTarget.zoom,
        {duration: 0.45}
      );
    }
  }, [
    mapFocusTarget.center.lat,
    mapFocusTarget.center.lng,
    mapFocusTarget.zoom,
    mapFocusTarget.seq,
  ]);

  // Render A (User Origin) Marker
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const icon = L.divIcon({
      className: '',
      iconSize: [32, 32],
      iconAnchor: [16, 16],
      html: `<div style="position:relative;display:flex;align-items:center;justify-content:center;width:32px;height:32px;">
        <span style="position:absolute;inset:0;border-radius:9999px;background:rgba(16,185,129,0.28);"></span>
        <div style="position:relative;width:26px;height:26px;border-radius:9999px;background:#10b981;border:2px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center;font-family:monospace;font-size:11px;font-weight:700;color:#020617;">A</div>
      </div>`,
    });

    if (originMarkerRef.current) {
      originMarkerRef.current.setLatLng([userLocation.lat, userLocation.lng]);
      originMarkerRef.current.setIcon(icon);
    } else {
      originMarkerRef.current = L.marker(
        [userLocation.lat, userLocation.lng],
        {icon, zIndexOffset: 600}
      ).addTo(map);
    }
  }, [userLocation.lat, userLocation.lng]);

  // Render Custom Destination Marker (B) when destination is outside branch list
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const isCustom =
      Boolean(routeTarget) && !branches.some((b) => b.id === routeTarget?.id);

    if (!isCustom || !routeTarget) {
      if (customDestMarkerRef.current) {
        customDestMarkerRef.current.remove();
        customDestMarkerRef.current = null;
      }
      return;
    }

    const icon = L.divIcon({
      className: '',
      iconSize: [30, 30],
      iconAnchor: [15, 15],
      html: `<div style="width:30px;height:30px;border-radius:9999px;background:#f59e0b;border:2px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,0.4);display:flex;align-items:center;justify-content:center;font-family:monospace;font-size:12px;font-weight:700;color:#020617;">B</div>`,
    });

    if (customDestMarkerRef.current) {
      customDestMarkerRef.current.setLatLng([
        routeTarget.location.lat,
        routeTarget.location.lng,
      ]);
      customDestMarkerRef.current.setIcon(icon);
    } else {
      customDestMarkerRef.current = L.marker(
        [routeTarget.location.lat, routeTarget.location.lng],
        {icon, zIndexOffset: 580}
      ).addTo(map);
    }
  }, [routeTarget, branches]);

  // Render Branch Markers & Safe DOM Popups + Fit Bounds
  useEffect(() => {
    const map = mapRef.current;
    const group = markersLayerRef.current;
    if (!map || !group) return;

    group.clearLayers();

    branches.forEach((branch, idx) => {
      const isSelected = selectedBranch?.id === branch.id;
      const bg = isSelected
        ? '#f59e0b'
        : isDark
          ? '#f1f5f9'
          : '#0f172a';
      const fg = isSelected
        ? '#020617'
        : isDark
          ? '#020617'
          : '#ffffff';
      const ring = isSelected ? '0 0 0 4px rgba(245,158,11,0.35)' : '0 2px 8px rgba(0,0,0,0.35)';
      const size = isSelected ? 34 : 28;

      const icon = L.divIcon({
        className: '',
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
        html: `<div style="width:${size}px;height:${size}px;border-radius:9999px;background:${bg};color:${fg};border:2px solid rgba(255,255,255,0.9);box-shadow:${ring};display:flex;align-items:center;justify-content:center;font-family:monospace;font-size:12px;font-weight:700;">${idx + 1}</div>`,
      });

      const marker = L.marker([branch.location.lat, branch.location.lng], {
        icon,
        zIndexOffset: isSelected ? 500 : 200 - Math.min(idx, 100),
      });

      // Build popup safely with DOM nodes (no innerHTML XSS risk)
      const popupRoot = document.createElement('div');
      popupRoot.style.minWidth = '200px';
      popupRoot.style.maxWidth = '250px';
      popupRoot.style.fontFamily = 'inherit';

      const titleEl = document.createElement('div');
      titleEl.textContent = branch.displayName;
      titleEl.style.fontWeight = '700';
      titleEl.style.fontSize = '13px';
      titleEl.style.color = '#0f172a';
      titleEl.style.marginBottom = '4px';
      popupRoot.appendChild(titleEl);

      if (branch.formattedAddress) {
        const addrEl = document.createElement('div');
        addrEl.textContent = branch.formattedAddress;
        addrEl.style.fontSize = '11px';
        addrEl.style.color = '#475569';
        addrEl.style.marginBottom = '6px';
        addrEl.style.lineHeight = '1.35';
        popupRoot.appendChild(addrEl);
      }

      const metaEl = document.createElement('div');
      metaEl.textContent = `${formatDistance(branch.distanceMeters, t.results.meters, t.results.kilometers)} · ${formatCoords(branch.location)}`;
      metaEl.style.fontSize = '11px';
      metaEl.style.fontFamily = 'monospace';
      metaEl.style.color = '#64748b';
      metaEl.style.marginBottom = '8px';
      popupRoot.appendChild(metaEl);

      const routeBtn = document.createElement('button');
      routeBtn.type = 'button';
      routeBtn.textContent = t.results.showRoute;
      routeBtn.style.width = '100%';
      routeBtn.style.padding = '7px 10px';
      routeBtn.style.borderRadius = '8px';
      routeBtn.style.background = '#0f172a';
      routeBtn.style.color = '#ffffff';
      routeBtn.style.fontSize = '12px';
      routeBtn.style.fontWeight = '600';
      routeBtn.style.border = 'none';
      routeBtn.style.cursor = 'pointer';
      routeBtn.onclick = (e) => {
        e.stopPropagation();
        callbacksRef.current.onRequestRoute(branch);
        marker.closePopup();
      };
      popupRoot.appendChild(routeBtn);

      marker.bindPopup(popupRoot, {closeButton: true});
      marker.on('click', () => {
        callbacksRef.current.onSelectBranch(branch);
      });

      marker.addTo(group);
      if (isSelected) {
        marker.openPopup();
      }
    });

    const sig = branches.map((b) => b.id).join(',');
    if (!routeTarget && branches.length > 0 && lastBranchSigRef.current !== sig) {
      lastBranchSigRef.current = sig;
      const bounds = L.latLngBounds(
        branches.slice(0, 12).map((b) => [b.location.lat, b.location.lng])
      );
      if (branches.length > 1) {
        map.fitBounds(bounds, {padding: [44, 44], maxZoom: 15});
      } else {
        map.flyTo([branches[0].location.lat, branches[0].location.lng], 15, {
          duration: 0.4,
        });
      }
    }
  }, [
    branches,
    selectedBranch?.id,
    isDark,
    routeTarget,
    t.results.meters,
    t.results.kilometers,
    t.results.showRoute,
  ]);

  // Draw Live Route Polyline & Fit Route Bounds
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (routeLayerRef.current) {
      routeLayerRef.current.remove();
      routeLayerRef.current = null;
    }

    if (!routeTarget || routePath.length === 0) return;

    const latLngs: L.LatLngExpression[] = routePath.map((p) => [p.lat, p.lng]);
    const poly = L.polyline(latLngs, {
      color: '#F59E0B',
      weight: 5,
      opacity: 0.92,
      lineJoin: 'round',
    }).addTo(map);

    routeLayerRef.current = poly;
    map.fitBounds(poly.getBounds(), {padding: [52, 52], maxZoom: 16});
  }, [routePath, routeTarget]);

  return (
    <div
      className={`relative isolate z-0 w-full ${mobileHeightClass} lg:h-[620px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 ${
        mapPickMode !== 'none'
          ? 'cursor-crosshair ring-2 ring-amber-500'
          : ''
      }`}
    >
      {mapPickMode !== 'none' && (
        <div
          className={`absolute top-2.5 left-1/2 -translate-x-1/2 z-[1000] max-w-[calc(100%-20px)] flex items-center gap-2 pl-3.5 pr-1.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold shadow-lg ${
            mapPickMode === 'origin'
              ? 'bg-emerald-500 text-slate-950'
              : 'bg-amber-500 text-slate-950'
          }`}
        >
          <span className="leading-snug text-center">
            {mapPickMode === 'origin'
              ? t.hero.dropPinHint
              : t.hero.pickDestinationHint}
          </span>
          <button
            type="button"
            onClick={onCancelMapPick}
            aria-label={t.controls.cancel}
            className="min-h-[32px] min-w-[32px] rounded-lg bg-black/15 hover:bg-black/25 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Floating Route HUD Overlay on Map when routing to any destination */}
      {routeTarget && (
        <div className="absolute bottom-2.5 left-2.5 right-2.5 sm:bottom-3 sm:left-3 sm:right-auto sm:min-w-[330px] sm:max-w-[420px] z-[1000] p-3 sm:p-3.5 rounded-xl bg-white/95 dark:bg-[#0B0F17]/95 backdrop-blur-md border border-slate-200 dark:border-slate-700 shadow-xl space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[11px] font-mono text-amber-600 dark:text-amber-400">
                A → B
              </div>
              <div className="text-xs sm:text-sm font-semibold text-slate-950 dark:text-white truncate">
                {routeTarget.displayName}
              </div>
            </div>
            <button
              type="button"
              onClick={onClearRoute}
              aria-label={t.results.clearRoute}
              className="min-h-[36px] min-w-[36px] sm:min-h-0 sm:min-w-0 p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => onChangeTravelMode('DRIVING')}
                className={`inline-flex items-center gap-1 min-h-[36px] sm:min-h-0 px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  travelMode === 'DRIVING'
                    ? 'bg-slate-950 text-white dark:bg-amber-500 dark:text-slate-950'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <Car className="w-3.5 h-3.5" />
                <span>{t.results.routeDrive}</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeTravelMode('WALKING')}
                className={`inline-flex items-center gap-1 min-h-[36px] sm:min-h-0 px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  travelMode === 'WALKING'
                    ? 'bg-slate-950 text-white dark:bg-amber-500 dark:text-slate-950'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <Footprints className="w-3.5 h-3.5" />
                <span>{t.results.routeWalk}</span>
              </button>
            </div>

            <div className="text-xs font-mono font-semibold text-slate-900 dark:text-amber-300 tabular-nums">
              {routeLoading
                ? t.results.computingRoute
                : routeError
                  ? t.results.routeUnavailable
                  : routeSummary
                    ? `${formatDistance(
                        routeSummary.distanceMeters,
                        t.results.meters,
                        t.results.kilometers
                      )} · ${formatDuration(
                        routeSummary.durationMillis,
                        t.results.minutes
                      )}`
                    : null}
            </div>
          </div>
        </div>
      )}

      {/* Map Mount Container */}
      <div ref={containerRef} className="w-full h-full" />
    </div>
  );
}
