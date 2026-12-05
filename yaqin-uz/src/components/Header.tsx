import {
  Bookmark,
  Compass,
  Globe,
  LocateFixed,
  MapPin,
  Moon,
  Share2,
  Store,
  Sun,
} from 'lucide-react';
import type {Language, LatLngPoint, PageId} from '../types';
import type {TranslationSchema} from '../i18n/translations';
import {formatCoords} from '../utils/geo';

interface HeaderProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onLocateMe: () => void;
  isLocating: boolean;
  userLocation: LatLngPoint;
  onShareLocation: () => void;
  shareCopied: boolean;
  savedCount: number;
  t: TranslationSchema;
}

export function Header({
  activePage,
  onNavigate,
  language,
  onLanguageChange,
  isDark,
  onToggleTheme,
  onLocateMe,
  isLocating,
  userLocation,
  onShareLocation,
  shareCopied,
  savedCount,
  t,
}: HeaderProps) {
  const navItems: Array<{id: PageId; label: string}> = [
    {id: 'explore', label: t.nav.explore},
    {id: 'brands', label: t.nav.brands},
    {id: 'regions', label: t.nav.regions},
    {
      id: 'saved',
      label:
        savedCount > 0 ? `${t.nav.saved} (${savedCount})` : t.nav.saved,
    },
  ];

  return (
    <>
      {/* Top Bar Contract: strictly 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800/80 bg-white/95 dark:bg-[#0B0F17]/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 h-12 sm:h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single-line brand wordmark only */}
          <button
            type="button"
            onClick={() => onNavigate('explore')}
            className="font-display text-lg sm:text-xl font-bold tracking-tight text-slate-950 dark:text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-500 rounded-sm min-h-[44px] flex items-center"
          >
            Yaqin.uz
          </button>

          {/* Zone 2: Clean single-line text nav links (desktop) */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {navItems.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-500 ${
                    isActive
                      ? 'text-slate-950 dark:text-white font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-slate-100'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute left-0 right-0 -bottom-[19px] h-0.5 bg-amber-500" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onLocateMe}
              disabled={isLocating}
              className="inline-flex items-center gap-1.5 sm:gap-2 min-h-[38px] sm:min-h-[40px] px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-[0.98] text-slate-950 text-xs sm:text-sm font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
            >
              <LocateFixed
                className={`w-4 h-4 shrink-0 ${isLocating ? 'animate-spin' : ''}`}
              />
              <span className="max-w-[155px] sm:max-w-none truncate">
                {isLocating ? t.hero.locating : t.nav.locateMe}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Workspace Utility Strip below header: Language (UZ/RU/EN), Theme (Dark/Light), Active Location */}
      <div className="border-b border-slate-200/80 dark:border-slate-800/60 bg-slate-100/70 dark:bg-[#101622]">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2 sm:gap-3 text-xs text-slate-600 dark:text-slate-400 min-w-0">
            <MapPin className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span className="font-mono text-[11px] sm:text-xs tabular-nums truncate">
              {formatCoords(userLocation)}
            </span>
            <span aria-hidden="true" className="text-slate-400 dark:text-slate-600">
              ·
            </span>
            <button
              type="button"
              onClick={onShareLocation}
              className="inline-flex items-center gap-1 min-h-[36px] sm:min-h-0 text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-amber-600 dark:hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>
                {shareCopied ? t.hero.locationCopied : t.hero.shareLocation}
              </span>
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0 ml-auto">
            {/* 3-Language Switcher */}
            <div
              role="group"
              aria-label="Language"
              className="inline-flex items-center p-0.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
            >
              <Globe className="w-3.5 h-3.5 text-slate-400 mx-1.5 hidden sm:block" />
              {(['uz', 'ru', 'en'] as Language[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => onLanguageChange(lang)}
                  className={`min-h-[34px] sm:min-h-[28px] px-2.5 py-1 rounded-md text-xs font-semibold uppercase transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    language === lang
                      ? 'bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  {lang === 'uz' ? 'O‘Z' : lang.toUpperCase()}
                </button>
              ))}
            </div>

            {/* Dark / Light Mode Toggle */}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? t.controls.lightMode : t.controls.darkMode}
              title={isDark ? t.controls.lightMode : t.controls.darkMode}
              className="inline-flex items-center justify-center gap-1.5 min-h-[38px] min-w-[38px] sm:min-h-[32px] sm:min-w-0 px-2.5 sm:px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-amber-500/60 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isDark ? (
                <>
                  <Sun className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-amber-400" />
                  <span className="hidden sm:inline">{t.controls.lightMode}</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-slate-700" />
                  <span className="hidden sm:inline">{t.controls.darkMode}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Fixed Bottom Thumb-Zone Navigation (44px+ hitboxes, <= 15% viewport height) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#0B0F17]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 pb-safe shadow-[0_-4px_20px_rgba(0,0,0,0.08)] dark:shadow-[0_-4px_20px_rgba(0,0,0,0.35)]"
      >
        <div className="grid grid-cols-4 h-[52px] items-center">
          {(
            [
              {id: 'explore', label: t.nav.explore, Icon: MapPin},
              {id: 'brands', label: t.nav.brands, Icon: Store},
              {id: 'regions', label: t.nav.regions, Icon: Compass},
              {
                id: 'saved',
                label:
                  savedCount > 0 ? `${t.nav.saved} (${savedCount})` : t.nav.saved,
                Icon: Bookmark,
              },
            ] as const
          ).map(({id, label, Icon}) => {
            const active = activePage === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onNavigate(id)}
                className={`flex flex-col items-center justify-center min-h-[44px] px-1 gap-0.5 transition-colors cursor-pointer active:scale-95 ${
                  active
                    ? 'text-amber-600 dark:text-amber-400 font-semibold'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className="w-[18px] h-[18px]" />
                <span className="text-[11px] leading-none whitespace-nowrap max-w-full truncate">
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
