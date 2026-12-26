import React, { useMemo, useState } from 'react';
import {
  Volume2,
  Moon,
  Sun,
  Flame,
} from 'lucide-react';
import { AudioSettingsModal } from './AudioSettingsModal';
import { AnimeBgSelectorModal } from './AnimeBgSelectorModal';
import { getAnimeThemeById } from '../data/animeThemes';

interface NavbarProps {
  speechRate: number;
  onToggleSpeechRate: () => void;
  onSelectSpeechRate?: (rate: number) => void;
  onGoHome?: () => void;
  isDarkMode?: boolean;
  onToggleDarkMode?: () => void;
  animeBgEnabled?: boolean;
  onToggleAnimeBg?: () => void;
  animeThemeId?: string;
  onSelectAnimeTheme?: (themeId: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  speechRate,
  onToggleSpeechRate,
  onSelectSpeechRate,
  onGoHome,
  isDarkMode = false,
  onToggleDarkMode,
  animeBgEnabled = false,
  onToggleAnimeBg,
  animeThemeId = 'crimson-flame',
  onSelectAnimeTheme,
}) => {
  const [isAudioSettingsOpen, setIsAudioSettingsOpen] = useState(false);
  const [isBgSelectorOpen, setIsBgSelectorOpen] = useState(false);

  const activeTheme = useMemo(() => getAnimeThemeById(animeThemeId), [animeThemeId]);

  const handleSelectRate = (rate: number) => {
    if (onSelectSpeechRate) {
      onSelectSpeechRate(rate);
    } else {
      onToggleSpeechRate();
    }
  };

  return (
    <>
      <header
        className={`sticky top-0 z-40 backdrop-blur-[8px] border-b shadow-xs transition-colors ${
          animeBgEnabled
            ? 'anime-glass-header bg-white/62 dark:bg-black/45 border-slate-200/70'
            : 'bg-white/95 dark:bg-slate-900/95 border-slate-200/90 dark:border-slate-800'
        }`}
        style={
          animeBgEnabled && isDarkMode
            ? { borderColor: `${activeTheme.palette.accentHex}55` }
            : undefined
        }
      >
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2">
          {/* Brand Logo & Name (Clickable to Go Home) */}
          <button
            onClick={onGoHome}
            className="flex items-center gap-2 sm:gap-3 min-w-0 shrink text-left cursor-pointer group focus:outline-hidden"
            title="Kembali ke Beranda Utama"
          >
            <div
              className="w-9 h-9 sm:w-11 sm:h-11 rounded-2xl text-white flex items-center justify-center font-bold text-lg sm:text-2xl shadow-md shrink-0 select-none group-hover:scale-105 transition-transform"
              style={
                animeBgEnabled
                  ? {
                      background: `linear-gradient(135deg, ${activeTheme.palette.accentHex}, ${activeTheme.palette.bgHex})`,
                    }
                  : {
                      background: 'linear-gradient(135deg, #f43f5e, #dc2626)',
                    }
              }
            >
              日
            </div>
            <div className="min-w-0">
              <h1 className="text-base sm:text-2xl md:text-3xl font-black text-slate-900 dark:text-slate-100 transition-colors font-jp tracking-wide leading-none truncate">
                日本語クラス
              </h1>
            </div>
          </button>

          {/* Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Anime Background Theme Picker Button */}
            {onToggleAnimeBg && onSelectAnimeTheme && (
              <button
                id="anime-bg-toggle-btn"
                onClick={() => setIsBgSelectorOpen(true)}
                className={`flex items-center justify-center gap-1.5 px-2.5 sm:px-3 h-[38px] sm:h-[44px] rounded-xl border transition-all cursor-pointer select-none active:scale-95 shadow-3xs shrink-0 text-xs font-medium whitespace-nowrap ${
                  animeBgEnabled
                    ? 'hover:opacity-90'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400'
                }`}
                style={
                  animeBgEnabled
                    ? {
                        borderColor: `${activeTheme.palette.accentHex}88`,
                        backgroundColor: `${activeTheme.palette.accentHex}24`,
                        color: activeTheme.palette.accentHex,
                      }
                    : undefined
                }
                title={`Pilih Background Anime (${activeTheme.name})`}
                aria-label="Pilih background anime"
              >
                <Flame className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline text-slate-800 dark:text-slate-100">
                  Tema
                </span>
              </button>
            )}

            {/* Nightmode Toggle Button */}
            {onToggleDarkMode && (
              <button
                id="nightmode-toggle-btn"
                onClick={onToggleDarkMode}
                className={`flex items-center justify-center w-[38px] sm:w-[44px] h-[38px] sm:h-[44px] rounded-xl border transition-all cursor-pointer select-none active:scale-95 shadow-3xs shrink-0 ${
                  isDarkMode
                    ? 'border-amber-400/60 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
                }`}
                title={isDarkMode ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Malam'}
                aria-label={isDarkMode ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Malam'}
              >
                {isDarkMode ? (
                  <Sun className="w-4 h-4 text-amber-400 shrink-0" />
                ) : (
                  <Moon className="w-4 h-4 text-slate-600 dark:text-slate-300 shrink-0" />
                )}
              </button>
            )}

            {/* Audio Settings Button */}
            <button
              id="audio-settings-btn"
              onClick={() => setIsAudioSettingsOpen(true)}
              className="flex items-center justify-center w-[38px] sm:w-[44px] h-[38px] sm:h-[44px] rounded-xl border border-slate-200/90 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 active:bg-slate-200 text-slate-700 dark:text-slate-200 transition-all cursor-pointer select-none active:scale-95 shrink-0"
              title="Pengaturan Suara: Ubah kecepatan dan suara pelafalan"
              aria-label="Pengaturan suara pelafalan"
            >
              <Volume2 className="w-4 h-4 sm:w-5 sm:h-5 text-slate-600 dark:text-slate-300 shrink-0" />
            </button>
          </div>
        </div>
      </header>

      {/* Anime Background Selector Modal */}
      {onToggleAnimeBg && onSelectAnimeTheme && (
        <AnimeBgSelectorModal
          isOpen={isBgSelectorOpen}
          onClose={() => setIsBgSelectorOpen(false)}
          selectedThemeId={animeThemeId}
          onSelectTheme={onSelectAnimeTheme}
          animeBgEnabled={animeBgEnabled}
          onToggleAnimeBg={onToggleAnimeBg}
        />
      )}

      {/* Audio Settings Modal */}
      <AudioSettingsModal
        isOpen={isAudioSettingsOpen}
        onClose={() => setIsAudioSettingsOpen(false)}
        speechRate={speechRate}
        onSelectSpeechRate={handleSelectRate}
      />
    </>
  );
};
