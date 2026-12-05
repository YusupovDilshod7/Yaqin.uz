import {useEffect, useRef, useState} from 'react';
import {
  ArrowRight,
  ChevronDown,
  Clock,
  Crosshair,
  List,
  LocateFixed,
  Map as MapIcon,
  Navigation,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import type {
  BranchPlace,
  Language,
  LatLngPoint,
  PageId,
  RegionItem,
  RouteSummary,
  TravelModeOption,
} from '../types';
import type {TranslationSchema} from '../i18n/translations';
import {
  CATEGORY_PRESETS,
  POPULAR_BRANDS,
  SAMARKAND_IMAGE,
  UZBEKISTAN_REGIONS,
} from '../data/uzbekistan';
import {usePlaceAutocomplete} from '../hooks/usePlaceAutocomplete';
import {formatCoords, parseLatLngInput} from '../utils/geo';
import {BranchList} from './BranchList';
import {UzbekistanMap, type MapPickMode} from './UzbekistanMap';

interface ExplorePageProps {
  language: Language;
  t: TranslationSchema;
  isDark: boolean;
  userLocation: LatLngPoint;
  userLocationLabel: string;
  onLocateMe: () => void;
  isLocating: boolean;
  onSetCustomOrigin: (point: LatLngPoint, label: string) => void;
  locationNotice: string | null;
  searchQuery: string;
  committedQuery: string;
  onSearchQueryChange: (val: string) => void;
  onCommitSearch: (query: string, includedType?: string) => void;
  selectedCategory: string;
  onSelectCategory: (catType: string) => void;
  selectedRegion: RegionItem;
  onSelectRegion: (regionId: string) => void;
  nationwide: boolean;
  onToggleNationwide: (val: boolean) => void;
  openNowOnly: boolean;
  onToggleOpenNow: () => void;
  radiusMeters: number;
  onRadiusChange: (r: number) => void;
  mapPickMode: MapPickMode;
  onSetMapPickMode: (mode: MapPickMode) => void;
  onPickOriginOnMap: (point: LatLngPoint) => void;
  onPickDestinationOnMap: (point: LatLngPoint) => void;
  onSelectAutocompleteDestination: (point: LatLngPoint, label: string) => void;
  mapFocusTarget: {center: LatLngPoint; zoom: number; seq: number};
  branches: BranchPlace[];
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  onResetSearch: () => void;
  selectedBranch: BranchPlace | null;
  onSelectBranch: (branch: BranchPlace) => void;
  routeTarget: BranchPlace | null;
  onToggleRoute: (branch: BranchPlace) => void;
  onClearRoute: () => void;
  travelMode: TravelModeOption;
  onChangeTravelMode: (mode: TravelModeOption) => void;
  routeSummary: RouteSummary | null;
  routeLoading: boolean;
  routeError: string | null;
  onRouteSummaryChange: (
    summary: RouteSummary | null,
    loading: boolean,
    error: string | null
  ) => void;
  savedIds: Record<string, boolean>;
  onToggleSave: (branch: BranchPlace) => void;
  onNavigate: (page: PageId) => void;
}

type MobileWorkspaceView = 'all' | 'map' | 'list';

export function ExplorePage({
  language,
  t,
  isDark,
  userLocation,
  userLocationLabel,
  onLocateMe,
  isLocating,
  onSetCustomOrigin,
  locationNotice,
  searchQuery,
  committedQuery,
  onSearchQueryChange,
  onCommitSearch,
  selectedCategory,
  onSelectCategory,
  selectedRegion,
  onSelectRegion,
  nationwide,
  onToggleNationwide,
  openNowOnly,
  onToggleOpenNow,
  radiusMeters,
  onRadiusChange,
  mapPickMode,
  onSetMapPickMode,
  onPickOriginOnMap,
  onPickDestinationOnMap,
  onSelectAutocompleteDestination,
  mapFocusTarget,
  branches,
  isLoading,
  error,
  onRetry,
  onResetSearch,
  selectedBranch,
  onSelectBranch,
  routeTarget,
  onToggleRoute,
  onClearRoute,
  travelMode,
  onChangeTravelMode,
  routeSummary,
  routeLoading,
  routeError,
  onRouteSummaryChange,
  savedIds,
  onToggleSave,
  onNavigate,
}: ExplorePageProps) {
  const [originInput, setOriginInput] = useState(userLocationLabel);
  const [originFocused, setOriginFocused] = useState(false);
  const [destFocused, setDestFocused] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [mobileView, setMobileView] = useState<MobileWorkspaceView>('all');

  const mapSectionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setOriginInput(userLocationLabel);
  }, [userLocationLabel]);

  const scrollToMapOnMobile = () => {
    if (window.innerWidth < 1024) {
      window.setTimeout(() => {
        mapSectionRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }, 60);
    }
  };

  const {
    suggestions: originSuggestions,
    resetSession: resetOriginSession,
  } = usePlaceAutocomplete(
    originInput,
    userLocation,
    language,
    originFocused
  );

  const {
    suggestions: destSuggestions,
    resetSession: resetDestSession,
  } = usePlaceAutocomplete(
    searchQuery,
    selectedRegion.id === 'all' ? userLocation : selectedRegion.center,
    language,
    destFocused
  );

  const handleOriginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseLatLngInput(originInput);
    if (parsed) {
      setOriginFocused(false);
      resetOriginSession();
      onSetCustomOrigin(parsed, formatCoords(parsed));
    } else if (originSuggestions[0]?.placePrediction) {
      void handleOriginSuggestionPick(originSuggestions[0]);
    }
  };

  const handleOriginSuggestionPick = async (
    suggestion: google.maps.places.AutocompleteSuggestion
  ) => {
    const pred = suggestion.placePrediction;
    if (!pred) return;
    const text = pred.text.text;
    setOriginFocused(false);
    setOriginInput(text);
    try {
      const place = pred.toPlace();
      await place.fetchFields({fields: ['location', 'displayName']});
      resetOriginSession();
      if (place.location) {
        onSetCustomOrigin(
          {lat: place.location.lat(), lng: place.location.lng()},
          place.displayName ?? text
        );
      }
    } catch {
      resetOriginSession();
    }
  };

  const handleDestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setDestFocused(false);
    resetDestSession();
    const parsed = parseLatLngInput(searchQuery);
    if (parsed) {
      onPickDestinationOnMap(parsed);
      if (mobileView === 'list') setMobileView('all');
      scrollToMapOnMobile();
      return;
    }
    onCommitSearch(searchQuery);
  };

  const handleDestSuggestionPick = async (
    suggestion: google.maps.places.AutocompleteSuggestion
  ) => {
    const pred = suggestion.placePrediction;
    if (!pred) return;
    const text = pred.text.text;
    setDestFocused(false);
    onSearchQueryChange(text);
    try {
      const place = pred.toPlace();
      await place.fetchFields({fields: ['location', 'displayName']});
      resetDestSession();
      if (place.location) {
        onSelectAutocompleteDestination(
          {lat: place.location.lat(), lng: place.location.lng()},
          place.displayName ?? text
        );
        if (mobileView === 'list') setMobileView('all');
        scrollToMapOnMobile();
      } else {
        onCommitSearch(text);
      }
    } catch {
      resetDestSession();
      onCommitSearch(text);
    }
  };

  const handleToggleMapPick = (mode: 'origin' | 'destination') => {
    const next = mapPickMode === mode ? 'none' : mode;
    onSetMapPickMode(next);
    if (next !== 'none') {
      if (mobileView === 'list') setMobileView('map');
      scrollToMapOnMobile();
    }
  };

  const handleRouteAction = (branch: BranchPlace) => {
    const willActivate = routeTarget?.id !== branch.id;
    onToggleRoute(branch);
    if (willActivate && window.innerWidth < 1024) {
      if (mobileView === 'list') setMobileView('all');
      scrollToMapOnMobile();
    }
  };

  const handleSelectBranchAction = (branch: BranchPlace) => {
    onSelectBranch(branch);
    if (window.innerWidth < 1024 && mobileView === 'list') {
      setMobileView('all');
      scrollToMapOnMobile();
    }
  };

  const radiusKmLabel = `${Math.round(radiusMeters / 1000)} km`;
  const activeScopeSummary = nationwide
    ? t.controls.nationwideMode
    : `${selectedRegion.name[language]} · ${radiusKmLabel}`;

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-3 sm:py-5 space-y-3.5 sm:space-y-4">
      {/* Compact Unified Location A -> Destination B Search & Route Dock */}
      <section className="p-3.5 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111724] space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-2">
          <div>
            <p className="text-[11px] sm:text-xs font-medium text-amber-600 dark:text-amber-400">
              {t.hero.kicker}
            </p>
            <h1
              className="font-display text-lg sm:text-2xl font-bold tracking-tight text-slate-950 dark:text-white leading-snug sm:leading-tight"
              style={{textWrap: 'balance'}}
            >
              {t.hero.title}
            </h1>
          </div>
          {locationNotice && (
            <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium shrink-0">
              {locationNotice}
            </p>
          )}
        </div>

        {/* Two-column A (My Location) & B (Brand / Destination + Route) inputs */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-end">
          {/* A: User Location Input */}
          <form
            onSubmit={handleOriginSubmit}
            className="lg:col-span-5 relative space-y-1.5"
          >
            <div className="flex items-center justify-between gap-2 text-xs">
              <label
                htmlFor="origin-location-input"
                className="font-semibold text-emerald-600 dark:text-emerald-400 truncate"
              >
                {t.hero.myLocationLabel}
              </label>
              <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500 tabular-nums shrink-0">
                {formatCoords(userLocation)}
              </span>
            </div>

            <div className="relative flex items-center gap-1.5">
              <div className="relative flex-1 min-w-0">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-emerald-500 text-slate-950 font-mono text-[11px] font-bold flex items-center justify-center pointer-events-none">
                  A
                </span>
                <input
                  id="origin-location-input"
                  type="text"
                  enterKeyHint="search"
                  value={originInput}
                  onFocus={() => setOriginFocused(true)}
                  onBlur={() => {
                    window.setTimeout(() => setOriginFocused(false), 200);
                  }}
                  onChange={(e) => setOriginInput(e.target.value)}
                  placeholder={t.hero.myLocationPlaceholder}
                  className="w-full h-11 pl-10 pr-9 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/90 text-base sm:text-sm text-slate-950 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-emerald-500 transition-colors"
                />
                {originInput && (
                  <button
                    type="button"
                    aria-label={t.controls.cancel}
                    onClick={() => setOriginInput('')}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[34px] min-w-[34px] flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}

                {/* Origin Autocomplete Dropdown */}
                {originFocused && originSuggestions.length > 0 && (
                  <ul className="absolute left-0 right-0 top-[calc(100%+6px)] z-30 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl overflow-hidden divide-y divide-slate-100 dark:divide-slate-800 max-h-64 overflow-y-auto">
                    {originSuggestions.slice(0, 5).map((s) => {
                      const pred = s.placePrediction;
                      if (!pred) return null;
                      return (
                        <li key={pred.placeId || pred.text.text}>
                          <button
                            type="button"
                            onPointerDown={(ev) => {
                              ev.preventDefault();
                              void handleOriginSuggestionPick(s);
                            }}
                            className="w-full min-h-[44px] text-left px-4 py-2.5 text-sm text-slate-800 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-slate-800 active:bg-emerald-100 dark:active:bg-slate-700 transition-colors cursor-pointer"
                          >
                            {pred.text.text}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              <button
                type="button"
                onClick={onLocateMe}
                disabled={isLocating}
                title={t.nav.locateMe}
                aria-label={t.nav.locateMe}
                className="h-11 w-11 shrink-0 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 hover:border-emerald-500 active:scale-95 text-emerald-600 dark:text-emerald-400 flex items-center justify-center transition-all cursor-pointer disabled:opacity-60"
              >
                <LocateFixed
                  className={`w-4 h-4 ${isLocating ? 'animate-spin' : ''}`}
                />
              </button>

              <button
                type="button"
                onClick={() => handleToggleMapPick('origin')}
                title={t.hero.dropPinButton}
                aria-label={t.hero.dropPinButton}
                className={`h-11 min-w-[44px] px-3 shrink-0 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer whitespace-nowrap ${
                  mapPickMode === 'origin'
                    ? 'border-emerald-500 bg-emerald-500 text-slate-950'
                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-500/70'
                }`}
              >
                <Crosshair className="w-4 h-4" />
                <span className="hidden sm:inline">
                  {mapPickMode === 'origin'
                    ? t.hero.dropPinActive
                    : t.hero.dropPinButton}
                </span>
              </button>
            </div>
          </form>

          {/* B: Brand / Destination Search & Route Input */}
          <form
            onSubmit={handleDestSubmit}
            className="lg:col-span-7 relative space-y-1.5"
          >
            <label
              htmlFor="destination-search-input"
              className="block text-xs font-semibold text-amber-600 dark:text-amber-400"
            >
              {t.hero.destinationLabel}
            </label>

            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1 min-w-0">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="destination-search-input"
                  type="text"
                  enterKeyHint="search"
                  value={searchQuery}
                  onFocus={() => setDestFocused(true)}
                  onBlur={() => {
                    window.setTimeout(() => setDestFocused(false), 200);
                  }}
                  onChange={(e) => onSearchQueryChange(e.target.value)}
                  placeholder={t.hero.destinationPlaceholder}
                  className="w-full h-11 pl-10 pr-9 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/90 text-base sm:text-sm text-slate-950 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-amber-500 transition-colors"
                />
                {searchQuery && (
                  <button
                    type="button"
                    aria-label={t.results.resetSearch}
                    onClick={() => {
                      onSearchQueryChange('');
                      onCommitSearch('');
                    }}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[34px] min-w-[34px] flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}

                {/* Destination Autocomplete Dropdown */}
                {destFocused && destSuggestions.length > 0 && (
                  <ul className="absolute left-0 right-0 top-[calc(100%+6px)] z-30 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl overflow-hidden divide-y divide-slate-100 dark:divide-slate-800 max-h-64 overflow-y-auto">
                    {destSuggestions.slice(0, 5).map((s) => {
                      const pred = s.placePrediction;
                      if (!pred) return null;
                      return (
                        <li key={pred.placeId || pred.text.text}>
                          <button
                            type="button"
                            onPointerDown={(ev) => {
                              ev.preventDefault();
                              void handleDestSuggestionPick(s);
                            }}
                            className="w-full min-h-[44px] text-left px-4 py-2.5 text-sm text-slate-800 dark:text-slate-200 hover:bg-amber-50 dark:hover:bg-slate-800 active:bg-amber-100 dark:active:bg-slate-700 transition-colors flex items-center justify-between gap-2 cursor-pointer"
                          >
                            <span className="truncate">{pred.text.text}</span>
                            <span className="text-[11px] font-medium text-amber-600 dark:text-amber-400 shrink-0">
                              {t.hero.routeToAnyPlace}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              <div className="grid grid-cols-2 sm:flex items-center gap-2 shrink-0">
                <button
                  type="submit"
                  className="h-11 px-4 sm:px-5 rounded-xl bg-slate-950 dark:bg-amber-500 hover:bg-slate-800 dark:hover:bg-amber-400 active:scale-[0.98] text-white dark:text-slate-950 text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.hero.searchButton}
                </button>

                <button
                  type="button"
                  onClick={() => handleToggleMapPick('destination')}
                  className={`inline-flex items-center justify-center gap-1.5 h-11 px-3 sm:px-3.5 rounded-xl text-xs sm:text-sm font-semibold border transition-all active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer ${
                    mapPickMode === 'destination'
                      ? 'border-amber-500 bg-amber-500 text-slate-950'
                      : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-amber-500/70'
                  }`}
                >
                  <Navigation className="w-4 h-4 shrink-0" />
                  <span className="truncate">
                    {mapPickMode === 'destination'
                      ? t.hero.pickDestinationActive
                      : t.hero.pickDestinationButton}
                  </span>
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Quick Brand Buttons — single swipeable row on mobile, wrapped on desktop */}
        <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center gap-1.5 overflow-x-auto no-scrollbar sm:flex-wrap">
          {POPULAR_BRANDS.slice(0, 7).map((brand) => {
            const active =
              committedQuery.toLowerCase() === brand.query.toLowerCase();
            return (
              <button
                key={brand.id}
                type="button"
                onClick={() => {
                  onSearchQueryChange(brand.query);
                  onCommitSearch(brand.query);
                }}
                className={`min-h-[38px] sm:min-h-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer active:scale-95 ${
                  active
                    ? 'bg-amber-500 text-slate-950 font-semibold'
                    : 'bg-slate-100 dark:bg-slate-800/90 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {brand.query}
              </button>
            );
          })}
        </div>

        {/* Category Strip + Mobile Filter Drawer Toggle */}
        <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800/80 space-y-2.5 sm:space-y-0 sm:flex sm:flex-wrap sm:items-center sm:justify-between sm:gap-2.5">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full">
            {CATEGORY_PRESETS.map((cat) => {
              const active =
                !committedQuery && selectedCategory === cat.includedType;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onSelectCategory(cat.includedType)}
                  className={`min-h-[38px] sm:min-h-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer active:scale-95 ${
                    active
                      ? 'bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950 font-semibold'
                      : 'bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {cat.label[language]}
                </button>
              );
            })}
          </div>

          {/* Mobile compact filter summary bar */}
          <div className="flex sm:hidden items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((o) => !o)}
              aria-expanded={mobileFiltersOpen}
              className="inline-flex items-center gap-2 min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-amber-500" />
              <span>{t.controls.filtersButton}</span>
              <span aria-hidden="true" className="text-slate-400">
                ·
              </span>
              <span className="text-slate-500 dark:text-slate-400 truncate max-w-[140px]">
                {activeScopeSummary}
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-150 ${
                  mobileFiltersOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            <button
              type="button"
              onClick={onToggleOpenNow}
              className={`inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-xl border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                openNowOnly
                  ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>{t.controls.openNowOnly}</span>
            </button>
          </div>

          {/* Region, Nationwide & Radius Controls (collapsible on mobile, inline on sm+) */}
          <div
            className={`${
              mobileFiltersOpen ? 'flex' : 'hidden'
            } sm:flex flex-wrap items-center gap-2`}
          >
            {/* Nearby vs All Uzbekistan Mode */}
            <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => onToggleNationwide(false)}
                className={`min-h-[36px] sm:min-h-0 px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  !nationwide
                    ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {t.controls.nearbyMode}
              </button>
              <button
                type="button"
                onClick={() => onToggleNationwide(true)}
                className={`min-h-[36px] sm:min-h-0 px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  nationwide
                    ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {t.controls.nationwideMode}
              </button>
            </div>

            {/* Region Selector */}
            <label className="inline-flex items-center gap-1.5 min-h-[40px] sm:min-h-0 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs">
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={selectedRegion.id}
                onChange={(e) => onSelectRegion(e.target.value)}
                aria-label={t.controls.regionLabel}
                className="bg-transparent text-base sm:text-xs text-slate-800 dark:text-slate-200 font-medium focus:outline-none cursor-pointer"
              >
                {UZBEKISTAN_REGIONS.map((reg) => (
                  <option
                    key={reg.id}
                    value={reg.id}
                    className="bg-white dark:bg-slate-900"
                  >
                    {reg.name[language]}
                  </option>
                ))}
              </select>
            </label>

            {/* Radius Selector */}
            {!nationwide && (
              <select
                value={radiusMeters}
                onChange={(e) => onRadiusChange(Number(e.target.value))}
                aria-label={t.controls.radiusLabel}
                className="min-h-[40px] sm:min-h-0 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-base sm:text-xs font-mono font-medium text-slate-800 dark:text-slate-200 focus:outline-none cursor-pointer tabular-nums"
              >
                <option value={3000}>3 km</option>
                <option value={10000}>10 km</option>
                <option value={25000}>25 km</option>
                <option value={50000}>50 km</option>
              </select>
            )}

            {/* Open Now Filter (desktop/tablet; on mobile shown beside filter toggle) */}
            <button
              type="button"
              onClick={onToggleOpenNow}
              className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                openNowOnly
                  ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>{t.controls.openNowOnly}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Mobile Workspace View Switcher (Split / Map / List) */}
      <div
        role="tablist"
        aria-label="Mobile workspace view"
        className="lg:hidden grid grid-cols-3 gap-1 p-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111724]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mobileView === 'all'}
          onClick={() => setMobileView('all')}
          className={`min-h-[42px] px-2 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
            mobileView === 'all'
              ? 'bg-slate-950 text-white dark:bg-amber-500 dark:text-slate-950'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <span>{t.controls.viewAll}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={mobileView === 'map'}
          onClick={() => setMobileView('map')}
          className={`min-h-[42px] px-2 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
            mobileView === 'map'
              ? 'bg-slate-950 text-white dark:bg-amber-500 dark:text-slate-950'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <MapIcon className="w-3.5 h-3.5" />
          <span>{t.controls.viewMap}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={mobileView === 'list'}
          onClick={() => setMobileView('list')}
          className={`min-h-[42px] px-2 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer tabular-nums ${
            mobileView === 'list'
              ? 'bg-slate-950 text-white dark:bg-amber-500 dark:text-slate-950'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <List className="w-3.5 h-3.5" />
          <span>
            {t.controls.viewList}
            {branches.length > 0 ? ` (${branches.length})` : ''}
          </span>
        </button>
      </div>

      {/* Main Split Interactive Workspace: Map + Nearest Branches */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div
          className={`lg:col-span-5 order-2 lg:order-1 ${
            mobileView === 'map' ? 'hidden lg:block' : 'block'
          }`}
        >
          <BranchList
            branches={branches}
            isLoading={isLoading}
            error={error}
            onRetry={onRetry}
            onResetSearch={onResetSearch}
            selectedBranch={selectedBranch}
            onSelectBranch={handleSelectBranchAction}
            routeTarget={routeTarget}
            onToggleRoute={handleRouteAction}
            travelMode={travelMode}
            onChangeTravelMode={onChangeTravelMode}
            routeSummary={routeSummary}
            routeLoading={routeLoading}
            routeError={routeError}
            savedIds={savedIds}
            onToggleSave={onToggleSave}
            t={t}
          />
        </div>

        <div
          ref={mapSectionRef}
          className={`lg:col-span-7 order-1 lg:order-2 scroll-mt-14 ${
            mobileView === 'list' ? 'hidden lg:block' : 'block'
          }`}
        >
          <UzbekistanMap
            userLocation={userLocation}
            mapFocusTarget={mapFocusTarget}
            branches={branches}
            selectedBranch={selectedBranch}
            onSelectBranch={onSelectBranch}
            routeTarget={routeTarget}
            travelMode={travelMode}
            onChangeTravelMode={onChangeTravelMode}
            onRequestRoute={onToggleRoute}
            onClearRoute={onClearRoute}
            routeSummary={routeSummary}
            routeLoading={routeLoading}
            routeError={routeError}
            onRouteSummaryChange={onRouteSummaryChange}
            mapPickMode={mapPickMode}
            onCancelMapPick={() => onSetMapPickMode('none')}
            onPickOriginOnMap={onPickOriginOnMap}
            onPickDestinationOnMap={onPickDestinationOnMap}
            mobileHeightClass={
              mobileView === 'map'
                ? 'h-[62dvh] min-h-[380px] sm:h-[540px]'
                : 'h-[280px] sm:h-[420px]'
            }
            isDark={isDark}
            language={language}
            t={t}
          />
        </div>
      </section>

      {/* Regional Discovery Banner */}
      <section className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900">
        <img
          src={SAMARKAND_IMAGE}
          alt="Samarkand Uzbekistan architectural skyline at twilight"
          referrerPolicy="no-referrer"
          className="w-full h-48 sm:h-64 object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-transparent" />
        <div className="absolute inset-0 p-5 sm:p-8 flex flex-col justify-end sm:justify-center max-w-xl space-y-2.5 sm:space-y-3">
          <h2 className="font-display text-lg sm:text-2xl font-bold text-white leading-tight">
            {t.regionsPage.title}
          </h2>
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed line-clamp-3 sm:line-clamp-none">
            {t.regionsPage.subtitle}
          </p>
          <div>
            <button
              type="button"
              onClick={() => onNavigate('regions')}
              className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              <span>{t.nav.regions}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
