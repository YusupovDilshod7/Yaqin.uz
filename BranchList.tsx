import {
  Bookmark,
  BookmarkCheck,
  Car,
  ExternalLink,
  Footprints,
  MapPin,
  Navigation,
  RefreshCw,
  Star,
} from 'lucide-react';
import {motion} from 'motion/react';
import type {
  BranchPlace,
  RouteSummary,
  TravelModeOption,
} from '../types';
import type {TranslationSchema} from '../i18n/translations';
import {formatCoords, formatDistance, formatDuration} from '../utils/geo';

interface BranchListProps {
  branches: BranchPlace[];
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  onResetSearch: () => void;
  selectedBranch: BranchPlace | null;
  onSelectBranch: (branch: BranchPlace) => void;
  routeTarget: BranchPlace | null;
  onToggleRoute: (branch: BranchPlace) => void;
  travelMode: TravelModeOption;
  onChangeTravelMode: (mode: TravelModeOption) => void;
  routeSummary: RouteSummary | null;
  routeLoading: boolean;
  routeError: string | null;
  savedIds: Record<string, boolean>;
  onToggleSave: (branch: BranchPlace) => void;
  t: TranslationSchema;
}

export function BranchList({
  branches,
  isLoading,
  error,
  onRetry,
  onResetSearch,
  selectedBranch,
  onSelectBranch,
  routeTarget,
  onToggleRoute,
  travelMode,
  onChangeTravelMode,
  routeSummary,
  routeLoading,
  routeError,
  savedIds,
  onToggleSave,
  t,
}: BranchListProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        <div className="text-xs font-medium text-slate-500 dark:text-slate-400 px-1">
          {t.results.searching}
        </div>
        {[0, 1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111724] animate-pulse space-y-2.5"
          >
            <div className="h-4 w-2/3 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-3 w-full rounded bg-slate-100 dark:bg-slate-800/60" />
            <div className="h-3 w-1/2 rounded bg-slate-100 dark:bg-slate-800/60" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 rounded-2xl border border-rose-200 dark:border-rose-900/50 bg-rose-50/60 dark:bg-rose-950/20 text-center space-y-3">
        <h3 className="text-sm font-semibold text-rose-900 dark:text-rose-200">
          {t.results.errorTitle}
        </h3>
        <p className="text-xs text-rose-700 dark:text-rose-300 break-words">
          {error}
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition-colors cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>{t.results.retry}</span>
        </button>
      </div>
    );
  }

  if (branches.length === 0) {
    return (
      <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111724] text-center space-y-3">
        <MapPin className="w-7 h-7 mx-auto text-slate-400" />
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
          {t.results.emptyTitle}
        </h3>
        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          {t.results.emptyBody}
        </p>
        <button
          type="button"
          onClick={onResetSearch}
          className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
        >
          {t.results.resetSearch}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Header count & sort explanation */}
      <div className="flex items-center justify-between gap-2 px-1 text-xs text-slate-500 dark:text-slate-400">
        <span className="font-semibold text-slate-900 dark:text-slate-200 tabular-nums">
          {branches.length} {t.results.branchesFound}
        </span>
        <span className="truncate">{t.results.nearestToYou}</span>
      </div>

      {/* Active Route Summary Banner if routing */}
      {routeTarget && (
        <div className="p-3.5 rounded-2xl border border-amber-500/40 bg-amber-500/10 dark:bg-amber-500/10 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-950 dark:text-white truncate">
              {routeTarget.displayName}
            </span>
            <button
              type="button"
              onClick={() => onToggleRoute(routeTarget)}
              className="text-xs font-medium text-amber-700 dark:text-amber-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.results.clearRoute}
            </button>
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center p-0.5 rounded-lg bg-white/80 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => onChangeTravelMode('DRIVING')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  travelMode === 'DRIVING'
                    ? 'bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Car className="w-3.5 h-3.5" />
                <span>{t.results.routeDrive}</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeTravelMode('WALKING')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  travelMode === 'WALKING'
                    ? 'bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950'
                    : 'text-slate-600 dark:text-slate-400'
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

      {/* Branch Cards List — natural page scroll on mobile, fixed pane on desktop */}
      <div className="space-y-2.5 lg:max-h-[580px] lg:overflow-y-auto lg:pr-1 custom-scrollbar">
        {branches.map((branch, idx) => {
          const isSelected = selectedBranch?.id === branch.id;
          const isRouting = routeTarget?.id === branch.id;
          const isSaved = Boolean(savedIds[branch.id]);

          return (
            <motion.div
              key={branch.id}
              initial={{opacity: 0, y: 8}}
              animate={{opacity: 1, y: 0}}
              transition={{
                duration: 0.18,
                delay: Math.min(idx * 0.025, 0.2),
                ease: [0.16, 1, 0.3, 1],
              }}
              onClick={() => onSelectBranch(branch)}
              className={`group p-4 rounded-2xl border transition-all duration-150 cursor-pointer ${
                isSelected
                  ? 'border-amber-500 bg-amber-50/40 dark:bg-amber-500/10'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111724] hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <span
                    className={`mt-0.5 inline-flex items-center justify-center h-6 min-w-[24px] px-1.5 rounded-md font-mono text-xs font-bold tabular-nums shrink-0 ${
                      isSelected
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <div className="min-w-0 space-y-1">
                    <h3 className="font-display text-sm font-semibold text-slate-950 dark:text-white leading-snug truncate">
                      {branch.displayName}
                    </h3>

                    {/* Zero-pill inline metadata with middot separators */}
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      <span className="font-semibold text-amber-600 dark:text-amber-400">
                        {formatDistance(
                          branch.distanceMeters,
                          t.results.meters,
                          t.results.kilometers
                        )}
                      </span>
                      <span aria-hidden="true">·</span>
                      {branch.openNow === true && (
                        <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                          {t.results.openNow}
                        </span>
                      )}
                      {branch.openNow === false && (
                        <span className="text-rose-600 dark:text-rose-400 font-medium">
                          {t.results.closed}
                        </span>
                      )}
                      {branch.openNow == null && (
                        <span>{t.results.hoursUnknown}</span>
                      )}
                      {branch.rating != null && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 text-slate-700 dark:text-slate-300 font-medium">
                            <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                            {branch.rating.toFixed(1)}
                            {branch.userRatingCount != null && (
                              <span className="text-slate-400 dark:text-slate-500 font-normal">
                                ({branch.userRatingCount})
                              </span>
                            )}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {branch.photoUrl && (
                  <img
                    src={branch.photoUrl}
                    alt={branch.displayName}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                    className="w-14 h-14 rounded-xl object-cover shrink-0 border border-slate-200 dark:border-slate-800"
                  />
                )}
              </div>

              {branch.formattedAddress && (
                <p className="mt-2.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
                  {branch.formattedAddress}
                </p>
              )}

              <div className="mt-2 text-[11px] font-mono text-slate-400 dark:text-slate-500 tabular-nums">
                {t.results.coordinates}: {formatCoords(branch.location)}
              </div>

              {/* Action Buttons */}
              <div
                className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center gap-2"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => onToggleRoute(branch)}
                  className={`flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer active:scale-[0.98] ${
                    isRouting
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-900 dark:bg-slate-800 text-white hover:bg-slate-800 dark:hover:bg-slate-700'
                  }`}
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>
                    {isRouting ? t.results.clearRoute : t.results.showRoute}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleSave(branch)}
                  className={`inline-flex items-center justify-center gap-1 min-h-[44px] sm:min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors whitespace-nowrap cursor-pointer active:scale-[0.98] ${
                    isSaved
                      ? 'border-amber-500/60 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
                  }`}
                >
                  {isSaved ? (
                    <BookmarkCheck className="w-3.5 h-3.5" />
                  ) : (
                    <Bookmark className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {isSaved ? t.results.savedBranch : t.results.saveBranch}
                  </span>
                </button>

                {branch.googleMapsURI && (
                  <a
                    href={branch.googleMapsURI}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={t.results.openInMaps}
                    aria-label={t.results.openInMaps}
                    className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] sm:min-h-[38px] sm:min-w-[38px] rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600 transition-colors"
                  >
                    <ExternalLink className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                  </a>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
