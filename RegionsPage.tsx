import {ArrowRight, MapPin} from 'lucide-react';
import {motion} from 'motion/react';
import type {Language, RegionItem} from '../types';
import type {TranslationSchema} from '../i18n/translations';
import {SAMARKAND_IMAGE, UZBEKISTAN_REGIONS} from '../data/uzbekistan';
import {formatCoords} from '../utils/geo';

interface RegionsPageProps {
  language: Language;
  t: TranslationSchema;
  onSelectRegion: (region: RegionItem) => void;
}

export function RegionsPage({
  language,
  t,
  onSelectRegion,
}: RegionsPageProps) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Banner */}
      <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900">
        <img
          src={SAMARKAND_IMAGE}
          alt="Uzbekistan architectural heritage at dusk"
          referrerPolicy="no-referrer"
          className="w-full h-56 sm:h-72 object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/20" />
        <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8 max-w-2xl space-y-2">
          <h1
            className="font-display text-2xl sm:text-3xl font-bold text-white"
            style={{textWrap: 'balance'}}
          >
            {t.regionsPage.title}
          </h1>
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
            {t.regionsPage.subtitle}
          </p>
        </div>
      </div>

      {/* All 15 Uzbekistan Regions & Cities */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {UZBEKISTAN_REGIONS.map((region, idx) => (
          <motion.button
            key={region.id}
            type="button"
            initial={{opacity: 0, y: 8}}
            animate={{opacity: 1, y: 0}}
            transition={{
              duration: 0.18,
              delay: idx * 0.02,
              ease: [0.16, 1, 0.3, 1],
            }}
            onClick={() => onSelectRegion(region)}
            className="text-left p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111724] hover:border-amber-500/70 transition-colors flex flex-col justify-between gap-4 cursor-pointer group"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-base sm:text-lg font-bold text-slate-950 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                  {region.name[language]}
                </h2>
                <MapPin className="w-4 h-4 text-slate-400 group-hover:text-amber-500 transition-colors shrink-0" />
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {region.subtitle[language]}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
              <span className="font-mono text-slate-400 dark:text-slate-500 tabular-nums">
                {formatCoords(region.center)}
              </span>
              <span className="inline-flex items-center gap-1 font-semibold text-amber-600 dark:text-amber-400 whitespace-nowrap">
                <span>{t.regionsPage.exploreRegion}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
