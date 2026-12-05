import {Bookmark, ExternalLink, MapPin, Star, Trash2} from 'lucide-react';
import {motion} from 'motion/react';
import type {BranchPlace, LatLngPoint} from '../types';
import type {TranslationSchema} from '../i18n/translations';
import {formatCoords, formatDistance, getDistanceMeters} from '../utils/geo';

interface SavedPageProps {
  savedBranches: BranchPlace[];
  userLocation: LatLngPoint;
  t: TranslationSchema;
  onViewOnMap: (branch: BranchPlace) => void;
  onRemoveSaved: (branchId: string) => void;
  onGoExplore: () => void;
}

export function SavedPage({
  savedBranches,
  userLocation,
  t,
  onViewOnMap,
  onRemoveSaved,
  onGoExplore,
}: SavedPageProps) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="max-w-2xl space-y-2">
        <h1
          className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-white"
          style={{textWrap: 'balance'}}
        >
          {t.savedPage.title}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
          {t.savedPage.subtitle}
        </p>
      </div>

      {savedBranches.length === 0 ? (
        <div className="p-10 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111724] text-center max-w-xl space-y-3">
          <Bookmark className="w-8 h-8 mx-auto text-slate-400" />
          <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
            {t.savedPage.emptyTitle}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            {t.savedPage.emptyBody}
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={onGoExplore}
              className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-semibold transition-colors cursor-pointer"
            >
              {t.savedPage.goExplore}
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {savedBranches.map((branch, idx) => {
            const dist = getDistanceMeters(userLocation, branch.location);
            return (
              <motion.div
                key={branch.id}
                initial={{opacity: 0, y: 8}}
                animate={{opacity: 1, y: 0}}
                transition={{
                  duration: 0.18,
                  delay: idx * 0.03,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111724] flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-display text-base font-bold text-slate-950 dark:text-white leading-snug">
                      {branch.displayName}
                    </h2>
                    {branch.rating != null && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 dark:text-amber-400 tabular-nums shrink-0">
                        <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                        {branch.rating.toFixed(1)}
                      </span>
                    )}
                  </div>

                  <div className="text-xs text-amber-600 dark:text-amber-400 font-semibold tabular-nums">
                    {formatDistance(dist, t.results.meters, t.results.kilometers)}{' '}
                    {t.results.away}
                  </div>

                  {branch.formattedAddress && (
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {branch.formattedAddress}
                    </p>
                  )}

                  <div className="text-[11px] font-mono text-slate-400 dark:text-slate-500 tabular-nums">
                    {formatCoords(branch.location)}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onViewOnMap(branch)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold transition-opacity hover:opacity-90 cursor-pointer active:scale-[0.98]"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{t.savedPage.viewOnMap}</span>
                  </button>

                  {branch.googleMapsURI && (
                    <a
                      href={branch.googleMapsURI}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] sm:min-h-[38px] sm:min-w-[38px] rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300"
                      title={t.results.openInMaps}
                      aria-label={t.results.openInMaps}
                    >
                      <ExternalLink className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={() => onRemoveSaved(branch.id)}
                    aria-label={t.savedPage.remove}
                    title={t.savedPage.remove}
                    className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] sm:min-h-[38px] sm:min-w-[38px] rounded-xl border border-slate-200 dark:border-slate-700 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
