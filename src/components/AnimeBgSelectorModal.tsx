import React, { useEffect, useMemo, useState } from 'react';
import { Check, Eye, EyeOff, Shuffle, X } from 'lucide-react';
import {
  ANIME_THEMES,
  ANIME_THEME_CATEGORIES,
  AnimeThemeCategory,
  PARTICLE_STYLE_LABELS,
  getAnimeThemeById,
  getAnimeThemePreviewSrc,
} from '../data/animeThemes';

interface AnimeBgSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedThemeId: string;
  onSelectTheme: (themeId: string) => void;
  animeBgEnabled: boolean;
  onToggleAnimeBg: () => void;
}

export const AnimeBgSelectorModal: React.FC<AnimeBgSelectorModalProps> = ({
  isOpen,
  onClose,
  selectedThemeId,
  onSelectTheme,
  animeBgEnabled,
  onToggleAnimeBg,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<AnimeThemeCategory>('all');

  const activeTheme = useMemo(() => getAnimeThemeById(selectedThemeId), [selectedThemeId]);

  const filteredThemes = useMemo(() => {
    if (categoryFilter === 'all') return ANIME_THEMES;
    return ANIME_THEMES.filter((theme) => theme.category === categoryFilter);
  }, [categoryFilter]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleRandomTheme = () => {
    const others = ANIME_THEMES.filter((t) => t.id !== selectedThemeId);
    const pool = others.length > 0 ? others : ANIME_THEMES;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    onSelectTheme(picked.id);
    if (!animeBgEnabled) {
      onToggleAnimeBg();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/55 backdrop-blur-[4px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="anime-bg-modal-title"
    >
      <div
        className="w-full max-w-5xl max-h-[88vh] flex flex-col rounded-2xl border border-slate-200/80 dark:border-slate-700/80 bg-white/92 dark:bg-slate-950/90 backdrop-blur-md shadow-2xl overflow-hidden text-slate-900 dark:text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b border-slate-200/80 dark:border-slate-800/90 shrink-0">
          <div className="min-w-0">
            <h2
              id="anime-bg-modal-title"
              className="text-base sm:text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 truncate"
            >
              Pilih Background Anime
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5 truncate">
              <span>{ANIME_THEMES.length} tema HD hidup</span>
              <span aria-hidden="true" className="mx-1.5">&middot;</span>
              <span>Aktif: {activeTheme.name} ({activeTheme.jpName})</span>
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleRandomTheme}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              title="Pilih tema anime secara acak"
            >
              <Shuffle className="w-3.5 h-3.5 shrink-0" />
              <span>Acak</span>
            </button>

            <button
              type="button"
              onClick={onToggleAnimeBg}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                animeBgEnabled
                  ? 'border-slate-300 dark:border-slate-600 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
              title={animeBgEnabled ? 'Matikan background anime' : 'Nyalakan background anime'}
            >
              {animeBgEnabled ? (
                <>
                  <Eye className="w-3.5 h-3.5 shrink-0" />
                  <span>Aktif</span>
                </>
              ) : (
                <>
                  <EyeOff className="w-3.5 h-3.5 shrink-0" />
                  <span>Mati</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer shrink-0"
              aria-label="Tutup pilihan background anime"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Interactive Element Filter Bar */}
        <div className="px-4 sm:px-6 py-3 border-b border-slate-200/70 dark:border-slate-800/80 flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0">
          {ANIME_THEME_CATEGORIES.map((cat) => {
            const isActive = categoryFilter === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                    : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                {cat.label}
              </button>
            );
          })}

          <button
            type="button"
            onClick={handleRandomTheme}
            className="sm:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Shuffle className="w-3.5 h-3.5 shrink-0" />
            <span>Acak</span>
          </button>
        </div>

        {/* Scrollable 21 HD Theme Grid */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-4 sm:p-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {filteredThemes.map((theme) => {
              const isSelected = theme.id === selectedThemeId;
              const previewSrc = getAnimeThemePreviewSrc(theme);
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => {
                    onSelectTheme(theme.id);
                    if (!animeBgEnabled) {
                      onToggleAnimeBg();
                    }
                  }}
                  className={`group text-left rounded-xl overflow-hidden transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-slate-500 border ${
                    isSelected
                      ? 'border-transparent'
                      : 'border-slate-200/80 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600'
                  }`}
                  style={
                    isSelected
                      ? {
                          boxShadow: `0 0 0 2px ${theme.palette.accentHex}, 0 8px 22px -6px ${theme.palette.accentHex}66`,
                        }
                      : undefined
                  }
                >
                  {/* Preview Frame with Fallback Gradient */}
                  <div
                    className="relative aspect-video w-full overflow-hidden"
                    style={{
                      background: `radial-gradient(circle at 50% 40%, ${theme.palette.accentHex}55, ${theme.palette.bgHex} 80%)`,
                    }}
                  >
                    <img
                      src={previewSrc}
                      alt={`${theme.name} - ${theme.subtitle}`}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                      style={theme.imageFilter ? { filter: theme.imageFilter } : undefined}
                      draggable={false}
                    />
                    {theme.overlayTint && (
                      <div
                        className="absolute inset-0 pointer-events-none"
                        style={{ background: theme.overlayTint }}
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />

                    {/* Selected indicator */}
                    {isSelected && (
                      <div
                        className="absolute top-2 right-2 w-6 h-6 rounded-full flex items-center justify-center text-white shadow-md"
                        style={{ backgroundColor: theme.palette.accentHex }}
                        aria-hidden="true"
                      >
                        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                      </div>
                    )}

                    {/* Theme Name on Measured Contrast Scrim */}
                    <div className="absolute inset-x-0 bottom-0 px-2.5 py-2 flex items-end justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm font-semibold text-white truncate leading-tight">
                          {theme.name}
                        </div>
                        <div className="text-[11px] text-white/80 font-jp truncate leading-tight mt-0.5">
                          {theme.jpName} · {theme.subtitle}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Clean Unboxed Footer Metadata */}
                  <div className="px-2.5 py-2 bg-slate-50/90 dark:bg-slate-900/80 flex items-center justify-between gap-2 text-[11px] text-slate-600 dark:text-slate-400">
                    <span className="truncate">{PARTICLE_STYLE_LABELS[theme.particleStyle]}</span>
                    <span
                      className="w-3.5 h-3.5 rounded-full shrink-0 border border-black/15 dark:border-white/25"
                      style={{ backgroundColor: theme.palette.accentHex }}
                      aria-hidden="true"
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Quiet Footer */}
        <div className="px-4 sm:px-6 py-3 border-t border-slate-200/80 dark:border-slate-800/90 flex items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400 shrink-0">
          <span className="truncate">
            Efek animasi dan warna otomatis mengikuti anime yang dipilih.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg font-medium bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap shrink-0"
          >
            Selesai
          </button>
        </div>
      </div>
    </div>
  );
};
