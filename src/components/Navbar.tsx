import React, { useState, useEffect, useRef } from 'react';
import {
  Volume2,
  SlidersHorizontal,
  Search,
  Home,
  Moon,
  Sun,
  Monitor,
  Tablet,
  Smartphone,
  ChevronDown,
  Check,
  RotateCw,
  Flame,
} from 'lucide-react';
import { soundManager } from '../utils/audio';
import { AudioSettingsModal } from './AudioSettingsModal';
import { DevicePreviewMode, DeviceOrientation } from './DeviceSimulator';

interface NavbarProps {
  onOpenAddCustom?: () => void;
  onOpenGlobalSearch: () => void;
  devicePreview?: DevicePreviewMode;
  onSelectDevicePreview?: (mode: DevicePreviewMode) => void;
  onToggleRotate?: () => void;
  orientation?: DeviceOrientation;
  speechRate: number;
  onToggleSpeechRate: () => void;
  onSelectSpeechRate?: (rate: number) => void;
  onGoHome?: () => void;
  isHomeActive?: boolean;
  isDarkMode?: boolean;
  onToggleDarkMode?: () => void;
  animeBgEnabled?: boolean;
  onToggleAnimeBg?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenAddCustom,
  onOpenGlobalSearch,
  devicePreview = 'desktop',
  onSelectDevicePreview,
  onToggleRotate,
  orientation = 'portrait',
  speechRate,
  onToggleSpeechRate,
  onSelectSpeechRate,
  onGoHome,
  isHomeActive = false,
  isDarkMode = false,
  onToggleDarkMode,
  animeBgEnabled = false,
  onToggleAnimeBg,
}) => {
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [isAudioSettingsOpen, setIsAudioSettingsOpen] = useState(false);
  const [isDeviceMenuOpen, setIsDeviceMenuOpen] = useState(false);
  const deviceMenuRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (deviceMenuRef.current && !deviceMenuRef.current.contains(e.target as Node)) {
        setIsDeviceMenuOpen(false);
      }
    };
    if (isDeviceMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isDeviceMenuOpen]);

  useEffect(() => {
    const unsubPlayback = soundManager.onPlaybackChange((playing) => {
      setIsPlayingAudio(playing);
    });

    return () => {
      unsubPlayback();
    };
  }, []);

  const handleTestAudio = () => {
    soundManager.speak('こんにちは！日本語の勉強を始めましょう。', speechRate);
  };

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
            ? 'anime-glass-header bg-white/62 dark:bg-black/45 border-slate-200/70 dark:border-red-900/50'
            : 'bg-white/95 dark:bg-slate-900/95 border-slate-200/90 dark:border-slate-800'
        }`}
      >
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2">
          {/* Brand Logo & Name (Clickable to Go Home) */}
          <button
            onClick={onGoHome}
            className="flex items-center gap-2 sm:gap-3 min-w-0 shrink text-left cursor-pointer group focus:outline-hidden"
            title="Kembali ke Beranda Utama"
          >
            <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-br from-rose-500 to-red-600 text-white flex items-center justify-center font-bold text-lg sm:text-2xl shadow-md shadow-rose-200/60 dark:shadow-rose-950/40 shrink-0 select-none group-hover:scale-105 transition-transform">
              日
            </div>
            <div className="min-w-0">
              <h1 className="text-base sm:text-2xl md:text-3xl font-black text-slate-900 dark:text-slate-100 group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors font-jp tracking-wide leading-none truncate">
                日本語クラス
              </h1>
            </div>
          </button>

          {/* Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Home Button */}
            {onGoHome && (
              <button
                onClick={onGoHome}
                className={`flex items-center gap-1.5 min-h-[38px] sm:min-h-[44px] px-2.5 sm:px-3 py-1.5 rounded-xl border transition-all cursor-pointer select-none active:scale-95 shadow-3xs ${
                  isHomeActive
                    ? 'border-rose-300 bg-rose-500 text-white font-black'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold'
                }`}
                title="Buka Beranda Utama"
                aria-label="Kembali ke beranda"
              >
                <Home className="w-4 h-4 shrink-0" />
                <span className="text-xs leading-none hidden sm:inline">
                  Beranda
                </span>
              </button>
            )}

            {/* Search Button */}
            <button
              onClick={onOpenGlobalSearch}
              className="flex items-center gap-1.5 min-h-[38px] sm:min-h-[44px] px-2.5 sm:px-3.5 py-1.5 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/80 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/60 active:bg-rose-200 text-rose-700 dark:text-rose-300 transition-all cursor-pointer select-none active:scale-95 shadow-3xs"
              title="Pencarian Global: Cari kata apapun di seluruh materi"
              aria-label="Buka pencarian kata & terjemahan"
            >
              <Search className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
              <span className="text-xs font-black leading-none text-rose-700 dark:text-rose-300 hidden xs:inline">
                Cari Kata
              </span>
            </button>

            {/* Device Preview Selector (Desktop only) */}
            {onSelectDevicePreview && (
              <div className="relative hidden md:block" ref={deviceMenuRef}>
                <button
                  id="device-preview-navbar-btn"
                  onClick={() => setIsDeviceMenuOpen(!isDeviceMenuOpen)}
                  className={`flex items-center gap-1.5 min-h-[38px] sm:min-h-[44px] px-2.5 sm:px-3 py-1.5 rounded-xl border transition-all cursor-pointer select-none active:scale-95 shadow-3xs ${
                    devicePreview !== 'desktop'
                      ? 'border-indigo-500/60 bg-indigo-600 text-white font-black shadow-md shadow-indigo-500/20'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold'
                  }`}
                  title="Pilih Tampilan Layar (Device Preview)"
                  aria-label="Pilih Tampilan Perangkat"
                >
                  {devicePreview === 'mobile' ? (
                    <Smartphone className="w-4 h-4 text-amber-300 shrink-0" />
                  ) : devicePreview === 'tablet' ? (
                    <Tablet className="w-4 h-4 text-cyan-300 shrink-0" />
                  ) : (
                    <Monitor className="w-4 h-4 text-slate-600 dark:text-slate-300 shrink-0" />
                  )}
                  <span className="text-xs leading-none font-bold hidden lg:inline">
                    {devicePreview === 'mobile'
                      ? 'Mobile'
                      : devicePreview === 'tablet'
                      ? 'Tablet'
                      : 'Current screen'}
                  </span>
                  <ChevronDown className={`w-3.5 h-3.5 opacity-70 transition-transform ${isDeviceMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {/* Dropdown Menu for Device Selection */}
                {isDeviceMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-52 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700/80 shadow-2xl p-1.5 z-50 flex flex-col gap-1 backdrop-blur-md animate-in fade-in slide-in-from-top-2 duration-150">
                    <button
                      onClick={() => {
                        onSelectDevicePreview('desktop');
                        setIsDeviceMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left transition-all cursor-pointer ${
                        devicePreview === 'desktop'
                          ? 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 font-black'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Monitor className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
                        <span className="text-xs">Current screen size</span>
                      </div>
                      {devicePreview === 'desktop' && (
                        <Check className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                      )}
                    </button>

                    <button
                      onClick={() => {
                        onSelectDevicePreview('mobile');
                        setIsDeviceMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left transition-all cursor-pointer ${
                        devicePreview === 'mobile'
                          ? 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 font-black'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Smartphone className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
                        <span className="text-xs">Mobile</span>
                      </div>
                      {devicePreview === 'mobile' && (
                        <Check className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                      )}
                    </button>

                    <button
                      onClick={() => {
                        onSelectDevicePreview('tablet');
                        setIsDeviceMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left transition-all cursor-pointer ${
                        devicePreview === 'tablet'
                          ? 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 font-black'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Tablet className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
                        <span className="text-xs">Tablet</span>
                      </div>
                      {devicePreview === 'tablet' && (
                        <Check className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                      )}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Anime Background Toggle Button */}
            {onToggleAnimeBg && (
              <button
                id="anime-bg-toggle-btn"
                onClick={onToggleAnimeBg}
                className={`flex items-center justify-center w-[38px] sm:w-[44px] h-[38px] sm:h-[44px] rounded-xl border transition-all cursor-pointer select-none active:scale-95 shadow-3xs shrink-0 ${
                  animeBgEnabled
                    ? 'border-red-500/70 bg-red-600/20 hover:bg-red-600/30 text-red-600 dark:text-red-400'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400'
                }`}
                title={animeBgEnabled ? 'Matikan Background Anime' : 'Aktifkan Background Anime'}
                aria-label={animeBgEnabled ? 'Matikan Background Anime' : 'Aktifkan Background Anime'}
              >
                <Flame className="w-4 h-4 shrink-0" />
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

