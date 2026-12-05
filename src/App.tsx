import {useCallback, useEffect, useMemo, useState} from 'react';
import {APIProvider} from '@vis.gl/react-google-maps';
import {AnimatePresence, MotionConfig, motion} from 'motion/react';
import type {
  BranchPlace,
  BrandPreset,
  Language,
  LatLngPoint,
  PageId,
  RegionItem,
  RouteSummary,
  TravelModeOption,
} from './types';
import {TRANSLATIONS} from './i18n/translations';
import {UZBEKISTAN_REGIONS} from './data/uzbekistan';
import {useUzbekistanPlaces} from './hooks/useUzbekistanPlaces';
import {Header} from './components/Header';
import {ExplorePage} from './components/ExplorePage';
import {BrandsPage} from './components/BrandsPage';
import {RegionsPage} from './components/RegionsPage';
import {SavedPage} from './components/SavedPage';
import type {MapPickMode} from './components/UzbekistanMap';
import {formatCoords, getDistanceMeters} from './utils/geo';

const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? '';
const SAVED_STORAGE_KEY = 'joytop_saved_branches_v1';

const DEFAULT_TASHKENT: LatLngPoint = {lat: 41.31108, lng: 69.27973};

function readInitialUrlState(): {
  lat?: number;
  lng?: number;
  q?: string;
} {
  try {
    const params = new URLSearchParams(window.location.search);
    const lat = Number(params.get('lat'));
    const lng = Number(params.get('lng'));
    const q = params.get('q') ?? undefined;
    if (Number.isFinite(lat) && Number.isFinite(lng) && lat !== 0 && lng !== 0) {
      return {lat, lng, q};
    }
    return {q};
  } catch {
    return {};
  }
}

function loadSavedBranches(): BranchPlace[] {
  try {
    const raw = localStorage.getItem(SAVED_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as BranchPlace[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

interface MainWorkspaceProps {
  quotaExceeded: boolean;
}

function MainWorkspace({quotaExceeded}: MainWorkspaceProps) {
  const initialUrl = useMemo(() => readInitialUrlState(), []);

  const [language, setLanguage] = useState<Language>(() => {
    const stored = localStorage.getItem('joytop_lang');
    if (stored === 'uz' || stored === 'ru' || stored === 'en') return stored;
    return 'uz';
  });

  const [isDark, setIsDark] = useState<boolean>(() => {
    const stored = localStorage.getItem('joytop_theme');
    if (stored === 'light') return false;
    return true;
  });

  const [activePage, setActivePage] = useState<PageId>('explore');

  const [userLocation, setUserLocation] = useState<LatLngPoint>(() =>
    initialUrl.lat && initialUrl.lng
      ? {lat: initialUrl.lat, lng: initialUrl.lng}
      : DEFAULT_TASHKENT
  );
  const [searchCenter, setSearchCenter] = useState<LatLngPoint>(() =>
    initialUrl.lat && initialUrl.lng
      ? {lat: initialUrl.lat, lng: initialUrl.lng}
      : DEFAULT_TASHKENT
  );
  const [mapFocusTarget, setMapFocusTarget] = useState<{
    center: LatLngPoint;
    zoom: number;
    seq: number;
  }>({
    center:
      initialUrl.lat && initialUrl.lng
        ? {lat: initialUrl.lat, lng: initialUrl.lng}
        : DEFAULT_TASHKENT,
    zoom: 13,
    seq: 0,
  });

  const [selectedRegion, setSelectedRegion] = useState<RegionItem>(
    UZBEKISTAN_REGIONS[1] // Toshkent default center, switchable to All Uzbekistan or any region
  );
  const [nationwide, setNationwide] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>(initialUrl.q ?? '');
  const [committedQuery, setCommittedQuery] = useState<string>(
    initialUrl.q ?? ''
  );
  const [selectedCategory, setSelectedCategory] = useState<string>('cafe');
  const [openNowOnly, setOpenNowOnly] = useState<boolean>(false);
  const [radiusMeters, setRadiusMeters] = useState<number>(10000);
  const [triggerSeq, setTriggerSeq] = useState<number>(1);

  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [locationNotice, setLocationNotice] = useState<string | null>(null);
  const [userLocationLabel, setUserLocationLabel] = useState<string>(() =>
    initialUrl.lat && initialUrl.lng
      ? `${initialUrl.lat.toFixed(5)}, ${initialUrl.lng.toFixed(5)}`
      : 'Toshkent markazi'
  );
  const [mapPickMode, setMapPickMode] = useState<MapPickMode>('none');
  const [shareCopied, setShareCopied] = useState<boolean>(false);

  const [selectedBranch, setSelectedBranch] = useState<BranchPlace | null>(
    null
  );
  const [routeTarget, setRouteTarget] = useState<BranchPlace | null>(null);
  const [travelMode, setTravelMode] = useState<TravelModeOption>('DRIVING');
  const [routeSummary, setRouteSummary] = useState<RouteSummary | null>(null);
  const [routeLoading, setRouteLoading] = useState<boolean>(false);
  const [routeError, setRouteError] = useState<string | null>(null);

  const [savedBranches, setSavedBranches] = useState<BranchPlace[]>(() =>
    loadSavedBranches()
  );

  const t = TRANSLATIONS[language];

  // Sync dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    localStorage.setItem('joytop_theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  // Sync language attribute
  useEffect(() => {
    document.documentElement.lang = language;
    localStorage.setItem('joytop_lang', language);
  }, [language]);

  // Persist saved branches cleanly
  useEffect(() => {
    try {
      const serializable = savedBranches.map(({placeRef: _ref, ...rest}) => rest);
      localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(serializable));
    } catch {
      // Ignore storage quota issues
    }
  }, [savedBranches]);

  const savedIds = useMemo(() => {
    const mapObj: Record<string, boolean> = {};
    savedBranches.forEach((b) => {
      mapObj[b.id] = true;
    });
    return mapObj;
  }, [savedBranches]);

  const {branches, isLoading, error, retry} = useUzbekistanPlaces({
    query: committedQuery,
    userLocation,
    searchCenter,
    radiusMeters,
    openNowOnly,
    nationwide,
    regionName:
      selectedRegion.id === 'all' ? '' : selectedRegion.name.en,
    includedType: committedQuery ? undefined : selectedCategory,
    language,
    triggerSeq,
  });

  const handleLocateMe = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationNotice(t.hero.locationDenied);
      return;
    }
    setIsLocating(true);
    setLocationNotice(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const pt: LatLngPoint = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
        setUserLocation(pt);
        setUserLocationLabel(formatCoords(pt));
        setSearchCenter(pt);
        setNationwide(false);
        setMapPickMode('none');
        setSelectedBranch(null);
        setMapFocusTarget((prev) => ({center: pt, zoom: 14, seq: prev.seq + 1}));
        setTriggerSeq((s) => s + 1);
        setIsLocating(false);
        setLocationNotice(t.hero.locationDetected);
        setActivePage('explore');
      },
      () => {
        setIsLocating(false);
        setLocationNotice(t.hero.locationDenied);
        setMapPickMode('origin');
        setActivePage('explore');
      },
      {enableHighAccuracy: true, timeout: 10000, maximumAge: 30000}
    );
  }, [t.hero.locationDenied, t.hero.locationDetected]);

  const handleSetCustomOrigin = useCallback(
    (point: LatLngPoint, label: string) => {
      setUserLocation(point);
      setUserLocationLabel(label);
      setSearchCenter(point);
      setNationwide(false);
      setMapPickMode('none');
      setSelectedBranch(null);
      setLocationNotice(t.hero.locationDetected);
      setMapFocusTarget((prev) => ({
        center: point,
        zoom: 14,
        seq: prev.seq + 1,
      }));
      setTriggerSeq((s) => s + 1);
    },
    [t.hero.locationDetected]
  );

  const handleDropPin = useCallback(
    (point: LatLngPoint) => {
      handleSetCustomOrigin(point, formatCoords(point));
    },
    [handleSetCustomOrigin]
  );

  const handlePickDestinationOnMap = useCallback(
    (point: LatLngPoint) => {
      setMapPickMode('none');
      const customDest: BranchPlace = {
        id: `custom-dest-${point.lat.toFixed(5)}-${point.lng.toFixed(5)}`,
        displayName: `${t.hero.customPointName} (${formatCoords(point)})`,
        formattedAddress: formatCoords(point),
        location: point,
        distanceMeters: getDistanceMeters(userLocation, point),
      };
      setSelectedBranch(null);
      setRouteTarget(customDest);
    },
    [t.hero.customPointName, userLocation]
  );

  const handleShareLocation = useCallback(() => {
    const url = new URL(window.location.href);
    url.searchParams.set('lat', userLocation.lat.toFixed(5));
    url.searchParams.set('lng', userLocation.lng.toFixed(5));
    if (committedQuery) {
      url.searchParams.set('q', committedQuery);
    } else {
      url.searchParams.delete('q');
    }
    void navigator.clipboard?.writeText(url.toString()).then(() => {
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 2200);
    });
  }, [userLocation, committedQuery]);

  const handleCommitSearch = useCallback(
    (query: string, includedType?: string) => {
      const cleaned = query.trim();
      setCommittedQuery(cleaned);
      if (includedType) {
        setSelectedCategory(includedType);
      }
      setSelectedBranch(null);
      setRouteTarget(null);
      setTriggerSeq((s) => s + 1);
    },
    []
  );

  const handleSelectCategory = useCallback((catType: string) => {
    setSearchQuery('');
    setCommittedQuery('');
    setSelectedCategory(catType);
    setSelectedBranch(null);
    setRouteTarget(null);
    setTriggerSeq((s) => s + 1);
  }, []);

  const handleSelectRegionById = useCallback(
    (regionId: string) => {
      const found =
        UZBEKISTAN_REGIONS.find((r) => r.id === regionId) ??
        UZBEKISTAN_REGIONS[0];
      setSelectedRegion(found);
      if (found.id === 'all') {
        setNationwide(true);
        setMapFocusTarget((prev) => ({
          center: found.center,
          zoom: found.zoom,
          seq: prev.seq + 1,
        }));
      } else {
        setNationwide(false);
        setSearchCenter(found.center);
        setRadiusMeters(found.searchRadiusMeters);
        setMapFocusTarget((prev) => ({
          center: found.center,
          zoom: found.zoom,
          seq: prev.seq + 1,
        }));
      }
      setSelectedBranch(null);
      setRouteTarget(null);
      setTriggerSeq((s) => s + 1);
    },
    []
  );

  const handleSelectAutocompleteDestination = useCallback(
    (point: LatLngPoint, label: string) => {
      const destPlace: BranchPlace = {
        id: `dest-${point.lat.toFixed(5)}-${point.lng.toFixed(5)}`,
        displayName: label,
        formattedAddress: formatCoords(point),
        location: point,
        distanceMeters: getDistanceMeters(userLocation, point),
      };
      setSearchCenter(point);
      setCommittedQuery(label);
      setNationwide(false);
      setSelectedBranch(destPlace);
      setRouteTarget(destPlace);
      setMapFocusTarget((prev) => ({
        center: point,
        zoom: 14,
        seq: prev.seq + 1,
      }));
      setTriggerSeq((s) => s + 1);
    },
    [userLocation]
  );

  const handleSelectBrandFromDirectory = useCallback((brand: BrandPreset) => {
    setSearchQuery(brand.query);
    setCommittedQuery(brand.query);
    setSelectedBranch(null);
    setRouteTarget(null);
    setActivePage('explore');
    setTriggerSeq((s) => s + 1);
  }, []);

  const handleSelectRegionFromDirectory = useCallback(
    (region: RegionItem) => {
      handleSelectRegionById(region.id);
      setActivePage('explore');
    },
    [handleSelectRegionById]
  );

  const handleToggleRoute = useCallback((branch: BranchPlace) => {
    setSelectedBranch(branch);
    setRouteTarget((prev) => (prev?.id === branch.id ? null : branch));
  }, []);

  const handleRouteSummaryChange = useCallback(
    (
      summary: RouteSummary | null,
      loading: boolean,
      err: string | null
    ) => {
      setRouteSummary(summary);
      setRouteLoading(loading);
      setRouteError(err);
    },
    []
  );

  const handleToggleSave = useCallback((branch: BranchPlace) => {
    setSavedBranches((prev) => {
      const exists = prev.some((b) => b.id === branch.id);
      if (exists) {
        return prev.filter((b) => b.id !== branch.id);
      }
      const {placeRef: _ref, ...cleanBranch} = branch;
      return [cleanBranch, ...prev];
    });
  }, []);

  const handleRemoveSaved = useCallback((branchId: string) => {
    setSavedBranches((prev) => prev.filter((b) => b.id !== branchId));
  }, []);

  const handleViewSavedOnMap = useCallback((branch: BranchPlace) => {
    setSearchQuery(branch.displayName);
    setCommittedQuery(branch.displayName);
    setSearchCenter(branch.location);
    setSelectedBranch(branch);
    setRouteTarget(branch);
    setNationwide(false);
    setMapFocusTarget((prev) => ({
      center: branch.location,
      zoom: 15,
      seq: prev.seq + 1,
    }));
    setActivePage('explore');
    setTriggerSeq((s) => s + 1);
  }, []);

  const handleResetSearch = useCallback(() => {
    setSearchQuery('');
    setCommittedQuery('');
    setOpenNowOnly(false);
    setNationwide(false);
    setSearchCenter(userLocation);
    setTriggerSeq((s) => s + 1);
  }, [userLocation]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-[#0B0F17] dark:text-slate-100 pb-20 md:pb-0 transition-colors duration-150">
      {/* Required Demo Key Quota Banner */}
      {quotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <Header
        activePage={activePage}
        onNavigate={setActivePage}
        language={language}
        onLanguageChange={setLanguage}
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
        onLocateMe={handleLocateMe}
        isLocating={isLocating}
        userLocation={userLocation}
        onShareLocation={handleShareLocation}
        shareCopied={shareCopied}
        savedCount={savedBranches.length}
        t={t}
      />

      {/* Page-to-Page Animated Transitions */}
      <main className="flex-1">
        <AnimatePresence mode="wait">
          {activePage === 'explore' && (
            <motion.div
              key="explore"
              initial={{opacity: 0, y: 10}}
              animate={{opacity: 1, y: 0}}
              exit={{opacity: 0, y: -8}}
              transition={{duration: 0.2, ease: [0.16, 1, 0.3, 1]}}
            >
              <ExplorePage
                language={language}
                t={t}
                isDark={isDark}
                userLocation={userLocation}
                userLocationLabel={userLocationLabel}
                onLocateMe={handleLocateMe}
                isLocating={isLocating}
                onSetCustomOrigin={handleSetCustomOrigin}
                locationNotice={locationNotice}
                searchQuery={searchQuery}
                committedQuery={committedQuery}
                onSearchQueryChange={setSearchQuery}
                onCommitSearch={handleCommitSearch}
                selectedCategory={selectedCategory}
                onSelectCategory={handleSelectCategory}
                selectedRegion={selectedRegion}
                onSelectRegion={handleSelectRegionById}
                nationwide={nationwide}
                onToggleNationwide={(val) => {
                  setNationwide(val);
                  if (val) {
                    setSelectedRegion(UZBEKISTAN_REGIONS[0]);
                    setMapFocusTarget((prev) => ({
                      center: UZBEKISTAN_REGIONS[0].center,
                      zoom: 6,
                      seq: prev.seq + 1,
                    }));
                  } else {
                    setSearchCenter(userLocation);
                    setMapFocusTarget((prev) => ({
                      center: userLocation,
                      zoom: 13,
                      seq: prev.seq + 1,
                    }));
                  }
                  setTriggerSeq((s) => s + 1);
                }}
                openNowOnly={openNowOnly}
                onToggleOpenNow={() => {
                  setOpenNowOnly((o) => !o);
                  setTriggerSeq((s) => s + 1);
                }}
                radiusMeters={radiusMeters}
                onRadiusChange={(r) => {
                  setRadiusMeters(r);
                  setTriggerSeq((s) => s + 1);
                }}
                mapPickMode={mapPickMode}
                onSetMapPickMode={setMapPickMode}
                onPickOriginOnMap={handleDropPin}
                onPickDestinationOnMap={handlePickDestinationOnMap}
                onSelectAutocompleteDestination={handleSelectAutocompleteDestination}
                mapFocusTarget={mapFocusTarget}
                branches={branches}
                isLoading={isLoading}
                error={error}
                onRetry={retry}
                onResetSearch={handleResetSearch}
                selectedBranch={selectedBranch}
                onSelectBranch={(b) => {
                  setSelectedBranch(b);
                  setMapFocusTarget((prev) => ({
                    center: b.location,
                    zoom: 15,
                    seq: prev.seq + 1,
                  }));
                }}
                routeTarget={routeTarget}
                onToggleRoute={handleToggleRoute}
                onClearRoute={() => setRouteTarget(null)}
                travelMode={travelMode}
                onChangeTravelMode={setTravelMode}
                routeSummary={routeSummary}
                routeLoading={routeLoading}
                routeError={routeError}
                onRouteSummaryChange={handleRouteSummaryChange}
                savedIds={savedIds}
                onToggleSave={handleToggleSave}
                onNavigate={setActivePage}
              />
            </motion.div>
          )}

          {activePage === 'brands' && (
            <motion.div
              key="brands"
              initial={{opacity: 0, y: 10}}
              animate={{opacity: 1, y: 0}}
              exit={{opacity: 0, y: -8}}
              transition={{duration: 0.2, ease: [0.16, 1, 0.3, 1]}}
            >
              <BrandsPage
                language={language}
                t={t}
                onSelectBrand={handleSelectBrandFromDirectory}
              />
            </motion.div>
          )}

          {activePage === 'regions' && (
            <motion.div
              key="regions"
              initial={{opacity: 0, y: 10}}
              animate={{opacity: 1, y: 0}}
              exit={{opacity: 0, y: -8}}
              transition={{duration: 0.2, ease: [0.16, 1, 0.3, 1]}}
            >
              <RegionsPage
                language={language}
                t={t}
                onSelectRegion={handleSelectRegionFromDirectory}
              />
            </motion.div>
          )}

          {activePage === 'saved' && (
            <motion.div
              key="saved"
              initial={{opacity: 0, y: 10}}
              animate={{opacity: 1, y: 0}}
              exit={{opacity: 0, y: -8}}
              transition={{duration: 0.2, ease: [0.16, 1, 0.3, 1]}}
            >
              <SavedPage
                savedBranches={savedBranches}
                userLocation={userLocation}
                t={t}
                onViewOnMap={handleViewSavedOnMap}
                onRemoveSaved={handleRemoveSaved}
                onGoExplore={() => setActivePage('explore')}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#0B0F17] mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div className="space-y-1">
            <div className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Yaqin.uz
            </div>
            <p>{t.footer.tagline}</p>
            <p className="text-[11px] text-slate-400 dark:text-slate-500">
              {t.footer.privacyNote}
            </p>
          </div>
          <div className="text-left sm:text-right space-y-1">
            <p className="font-medium text-slate-700 dark:text-slate-300">
              {t.footer.coverage}
            </p>
            <p className="text-[11px] text-slate-400 dark:text-slate-500">
              © {new Date().getFullYear()} Yaqin.uz · Google Maps Platform
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  const [quotaExceeded, setQuotaExceeded] = useState(false);

  useEffect(() => {
    const handler = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handler);
    return () => window.removeEventListener('gmp-quota-exceeded', handler);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <APIProvider apiKey={MAPS_API_KEY} region="UZ">
        <MainWorkspace quotaExceeded={quotaExceeded} />
      </APIProvider>
    </MotionConfig>
  );
}
