import {useState} from 'react';
import {ArrowRight, Store} from 'lucide-react';
import {motion} from 'motion/react';
import type {BrandPreset, Language} from '../types';
import type {TranslationSchema} from '../i18n/translations';
import {POPULAR_BRANDS} from '../data/uzbekistan';

interface BrandsPageProps {
  language: Language;
  t: TranslationSchema;
  onSelectBrand: (brand: BrandPreset) => void;
}

type CategoryFilter =
  | 'all'
  | 'bakery'
  | 'coffee'
  | 'fastfood'
  | 'restaurant'
  | 'retail';

export function BrandsPage({language, t, onSelectBrand}: BrandsPageProps) {
  const [filter, setFilter] = useState<CategoryFilter>('all');

  const filteredBrands =
    filter === 'all'
      ? POPULAR_BRANDS
      : POPULAR_BRANDS.filter((b) => b.category === filter);

  const filterKeys: CategoryFilter[] = [
    'all',
    'bakery',
    'coffee',
    'fastfood',
    'restaurant',
    'retail',
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-7">
      <div className="max-w-2xl space-y-2">
        <h1
          className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-white"
          style={{textWrap: 'balance'}}
        >
          {t.brandsPage.title}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          {t.brandsPage.subtitle}
        </p>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {filterKeys.map((key) => {
          const active = filter === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`min-h-[42px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer active:scale-95 ${
                active
                  ? 'bg-slate-950 text-white dark:bg-amber-500 dark:text-slate-950 font-semibold'
                  : 'bg-white dark:bg-[#111724] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              {t.brandsPage.categories[key]}
            </button>
          );
        })}
      </div>

      {/* Brands Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredBrands.map((brand, idx) => (
          <motion.article
            key={brand.id}
            initial={{opacity: 0, y: 10}}
            animate={{opacity: 1, y: 0}}
            transition={{
              duration: 0.2,
              delay: idx * 0.03,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="group rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111724] flex flex-col justify-between transition-colors hover:border-amber-500/60"
          >
            <div>
              <div className="relative aspect-[4/3] overflow-hidden bg-slate-900">
                <img
                  src={brand.image}
                  alt={brand.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-white">
                  <span className="text-xs font-medium text-amber-300">
                    {t.brandsPage.categories[brand.category]}
                  </span>
                  <Store className="w-4 h-4 text-white/80" />
                </div>
              </div>

              <div className="p-5 space-y-1.5">
                <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                  {brand.name}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {brand.tagline[language]}
                </p>
              </div>
            </div>

            <div className="px-5 pb-5">
              <button
                type="button"
                onClick={() => onSelectBrand(brand)}
                className="w-full inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-xl bg-slate-950 dark:bg-slate-800 hover:bg-amber-500 hover:text-slate-950 dark:hover:bg-amber-500 dark:hover:text-slate-950 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
              >
                <span>{t.brandsPage.findNearest}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.article>
        ))}
      </div>
    </div>
  );
}
