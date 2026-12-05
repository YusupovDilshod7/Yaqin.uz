import {useCallback, useEffect, useRef, useState} from 'react';
import {
  AdvancedMarker,
  ColorScheme,
  InfoWindow,
  Map as GoogleMap,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {Car, ExternalLink, Footprints, Navigation, Star, X} from 'lucide-react';
import type {
  BranchPlace,
  Language,
  LatLngPoint,
  RouteSummary,
  TravelModeOption,
} from '../types';
import type {TranslationSchema} from '../i18n/translations';
import {formatCoords, formatDistance, formatDuration} from '../utils/geo';
import {RoutePolylineOverlay} from '../hooks/useRouteCalculator';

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

function MapCameraSync({
  focusTarget,
  branches,
  routeActive,
}: {
  focusTarget: {center: LatLngPoint; zoom: number; seq: number};
  branches: BranchPlace[];
  routeActive: boolean;
}) {
  const map = useMap();
  const coreLib = useMapsLibrary('core');
  const lastSeqRef = useRef<number>(-1);
  const lastBranchIdsRef = useRef<string>('');

  useEffect(() => {
    if (!map) return;
    if (lastSeqRef.current !== focusTarget.seq) {
      lastSeqRef.current = focusTarget.seq;
      map.panTo(focusTarget.center);
      map.setZoom(focusTarget.zoom);
    }
  }, [
    map,
    focusTarget.center.lat,
    focusTarget.center.lng,
    focusTarget.zoom,
    focusTarget.seq,
  ]);

  useEffect(() => {
    if (!map || !coreLib || routeActive || branches.length === 0) return;
    const signature = branches.map((b) => b.id).join(',');
    if (lastBranchIdsRef.current === signature) return;
    lastBranchIdsRef.current = signature;

    const bounds = new coreLib.LatLngBounds();
    let count = 0;
    branches.slice(0, 12).forEach((b) => {
      bounds.extend(b.location);
      count++;
    });
    if (count > 1) {
      map.fitBounds(bounds, {top: 64, right: 48, bottom: 64, left: 48});
    } else if (count === 1) {
      map.panTo(branches[0].location);
      map.setZoom(15);
    }
  }, [map, coreLib, branches, routeActive]);

  return null;
}

function BranchMarkerItem({
  branch,
  index,
  isSelected,
  onSelect,
}: {
  branch: BranchPlace;
  index: number;
  isSelected: boolean;
  onSelect: (
    branch: BranchPlace,
    marker: google.maps.marker.AdvancedMarkerElement | null
  ) => void;
}) {
  const markerRef = useRef<google.maps.marker.AdvancedMarkerElement | null>(
    null
  );

  const setRef = useCallback(
    (m: google.maps.marker.AdvancedMarkerElement | null) => {
      markerRef.current = m;
    },
    []
  );

  return (
    <AdvancedMarker
      ref={setRef}
      position={branch.location}
      title={branch.displayName}
      zIndex={isSelected ? 50 : 20 - Math.min(index, 19)}
      onClick={() => onSelect(branch, markerRef.current)}
    >
      <div
        className={`flex items-center justify-center rounded-full font-mono text-xs font-bold tabular-nums shadow-lg transition-transform duration-150 ${
          isSelected
            ? 'h-9 min-w-[36px] px-2.5 bg-amber-500 text-slate-950 ring-4 ring-amber-400/40 scale-110'
            : 'h-7 min-w-[28px] px-2 bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950 border border-white/80 dark:border-slate-900 hover:scale-110'
        }`}
      >
        {index + 1}
      </div>
    </AdvancedMarker>
  );
}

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
  const [activeAnchor, setActiveAnchor] =
    useState<google.maps.marker.AdvancedMarkerElement | null>(null);
  const [infoOpen, setInfoOpen] = useState(false);

  const handleMarkerSelect = useCallback(
    (
      branch: BranchPlace,
      marker: google.maps.marker.AdvancedMarkerElement | null
    ) => {
      onSelectBranch(branch);
      setActiveAnchor(marker);
      setInfoOpen(true);
    },
    [onSelectBranch]
  );

  useEffect(() => {
    if (!selectedBranch) {
      setInfoOpen(false);
      setActiveAnchor(null);
    }
  }, [selectedBranch]);

  const routeTargetIsCustom =
    Boolean(routeTarget) && !branches.some((b) => b.id === routeTarget?.id);

  return (
    <div
      className={`relative w-full ${mobileHeightClass} lg:h-[620px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 ${
        mapPickMode !== 'none'
          ? 'cursor-crosshair ring-2 ring-amber-500'
          : ''
      }`}
    >
      {mapPickMode !== 'none' && (
        <div
          className={`absolute top-2.5 left-1/2 -translate-x-1/2 z-20 max-w-[calc(100%-20px)] flex items-center gap-2 pl-3.5 pr-1.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold shadow-lg ${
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
        <div className="absolute bottom-2.5 left-2.5 right-2.5 sm:bottom-3 sm:left-3 sm:right-auto sm:min-w-[330px] sm:max-w-[420px] z-20 p-3 sm:p-3.5 rounded-xl bg-white/95 dark:bg-[#0B0F17]/95 backdrop-blur-md border border-slate-200 dark:border-slate-700 shadow-xl space-y-2">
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

      <GoogleMap
        mapId="DEMO_MAP_ID"
        colorScheme={isDark ? ColorScheme.DARK : ColorScheme.LIGHT}
        defaultCenter={mapFocusTarget.center}
        defaultZoom={mapFocusTarget.zoom}
        gestureHandling="greedy"
        disableDefaultUI={false}
        mapTypeControl={false}
        streetViewControl={false}
        fullscreenControl={true}
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        style={{width: '100%', height: '100%'}}
        onClick={(ev) => {
          if (mapPickMode === 'origin' && ev.detail.latLng) {
            onPickOriginOnMap({
              lat: ev.detail.latLng.lat,
              lng: ev.detail.latLng.lng,
            });
          } else if (mapPickMode === 'destination' && ev.detail.latLng) {
            onPickDestinationOnMap({
              lat: ev.detail.latLng.lat,
              lng: ev.detail.latLng.lng,
            });
          } else {
            setInfoOpen(false);
          }
        }}
      >
        <MapCameraSync
          focusTarget={mapFocusTarget}
          branches={branches}
          routeActive={Boolean(routeTarget)}
        />

        {/* User Current / Dropped Location Marker (A) */}
        <AdvancedMarker position={userLocation} zIndex={60} title="A">
          <div className="relative flex items-center justify-center">
            <span className="absolute h-10 w-10 rounded-full bg-emerald-500/25 animate-ping" />
            <div className="relative h-7 w-7 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-950 shadow-md flex items-center justify-center font-mono text-[11px] font-bold text-slate-950">
              A
            </div>
          </div>
        </AdvancedMarker>

        {/* Custom Destination Marker (B) when destination is outside branch results */}
        {routeTargetIsCustom && routeTarget && (
          <AdvancedMarker
            position={routeTarget.location}
            zIndex={58}
            title={routeTarget.displayName}
          >
            <div className="h-8 w-8 rounded-full bg-amber-500 border-2 border-white dark:border-slate-950 shadow-lg flex items-center justify-center font-mono text-xs font-bold text-slate-950">
              B
            </div>
          </AdvancedMarker>
        )}

        {/* Branch Markers */}
        {branches.map((branch, idx) => (
          <BranchMarkerItem
            key={branch.id}
            branch={branch}
            index={idx}
            isSelected={selectedBranch?.id === branch.id}
            onSelect={handleMarkerSelect}
          />
        ))}

        {/* Anchored InfoWindow for Selected Branch */}
        {infoOpen && selectedBranch && activeAnchor && (
          <InfoWindow
            anchor={activeAnchor}
            maxWidth={290}
            onCloseClick={() => setInfoOpen(false)}
          >
            <div className="p-1 text-slate-900 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <h4 className="font-semibold text-sm leading-snug text-slate-950">
                  {selectedBranch.displayName}
                </h4>
                {selectedBranch.rating != null && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 shrink-0 tabular-nums">
                    <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                    {selectedBranch.rating.toFixed(1)}
                  </span>
                )}
              </div>

              {selectedBranch.formattedAddress && (
                <p className="text-xs text-slate-600 leading-relaxed">
                  {selectedBranch.formattedAddress}
                </p>
              )}

              <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 tabular-nums pt-1 border-t border-slate-200">
                <span>
                  {formatDistance(
                    selectedBranch.distanceMeters,
                    t.results.meters,
                    t.results.kilometers
                  )}{' '}
                  {t.results.away}
                </span>
                <span>{formatCoords(selectedBranch.location)}</span>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onRequestRoute(selectedBranch)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  {t.results.showRoute}
                </button>
                {selectedBranch.googleMapsURI && (
                  <a
                    href={selectedBranch.googleMapsURI}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center p-1.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 transition-colors"
                    title={t.results.openInMaps}
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          </InfoWindow>
        )}

        {/* Live Route Polyline */}
        <RoutePolylineOverlay
          origin={routeTarget ? userLocation : null}
          destination={routeTarget ? routeTarget.location : null}
          travelMode={travelMode}
          onSummaryChange={onRouteSummaryChange}
        />
      </GoogleMap>
    </div>
  );
}
