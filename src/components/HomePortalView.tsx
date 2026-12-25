import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  ChevronRight,
  Compass,
  GraduationCap,
  Headphones,
  Layers,
  Search,
} from 'lucide-react';
import { CardItem, MainCategory, StudyMode, UserStats } from '../types';

interface HomePortalViewProps {
  onSelectCategory: (category: MainCategory) => void;
  onStartPractice: (category: MainCategory, mode: StudyMode, subCategory?: string) => void;
  speechRate: number;
  stats: UserStats;
  onOpenGlobalSearch: () => void;
  onOpenRoadmapModal: () => void;
  onPracticeWriting: (item: CardItem) => void;
}

type TrackId = 'pemula' | 'kerja_jft' | 'jlpt';

interface LearningTrack {
  id: TrackId;
  label: string;
  primaryLabel: string;
  primaryCategory: MainCategory;
  icon: 'book' | 'briefcase' | 'award';
  steps: {
    stepNumber: string;
    title: string;
    detail: string;
    category: MainCategory;
  }[];
}

const LEARNING_TRACKS: LearningTrack[] = [
  {
    id: 'pemula',
    label: 'Pemula N5–N4',
    primaryLabel: 'Mulai Huruf Hiragana',
    primaryCategory: 'hiragana',
    icon: 'book',
    steps: [
      {
        stepNumber: '1',
        title: 'Hiragana & Katakana',
        detail: '46 huruf dasar & latihan tulis',
        category: 'hiragana',
      },
      {
        stepNumber: '2',
        title: 'Minna Bab 1–50',
        detail: 'Pola kalimat & percakapan',
        category: 'minna',
      },
      {
        stepNumber: '3',
        title: 'Partikel & Konjugasi',
        detail: '20 partikel & 14 perubahan verba',
        category: 'particles',
      },
    ],
  },
  {
    id: 'kerja_jft',
    label: 'Kerja & JFT',
    primaryLabel: 'Mulai Latsol JFT CBT',
    primaryCategory: 'jft_latsol',
    icon: 'briefcase',
    steps: [
      {
        stepNumber: '1',
        title: 'Latsol JFT-Basic (CBT)',
        detail: '9 paket tryout 4 sesi',
        category: 'jft_latsol',
      },
      {
        stepNumber: '2',
        title: 'Irodori Can-Do',
        detail: '18 topik dialog sehari-hari',
        category: 'irodori',
      },
      {
        stepNumber: '3',
        title: 'Materi Kerja SSW',
        detail: '12 sektor kerja Jepang',
        category: 'ssw',
      },
    ],
  },
  {
    id: 'jlpt',
    label: 'JLPT N3–N1',
    primaryLabel: 'Buka TRY! JLPT N3',
    primaryCategory: 'tryjlpt',
    icon: 'award',
    steps: [
      {
        stepNumber: '1',
        title: 'TRY! & Sou-matome',
        detail: 'Pola kalimat kontekstual',
        category: 'tryjlpt',
      },
      {
        stepNumber: '2',
        title: 'Shin Kanzen N3',
        detail: 'Nuansa & soal jebakan',
        category: 'shinkanzen',
      },
      {
        stepNumber: '3',
        title: 'Dokkai & Choukai',
        detail: 'Bacaan & menyimak N3–N1',
        category: 'dokkai',
      },
    ],
  },
];

export const HomePortalView: React.FC<HomePortalViewProps> = ({
  onSelectCategory,
  onOpenGlobalSearch,
  onOpenRoadmapModal,
}) => {
  const [selectedTrackId, setSelectedTrackId] = useState<TrackId>('kerja_jft');

  const lastStudied = useMemo(() => {
    try {
      const savedCat = localStorage.getItem('nihongo_last_active_category') as MainCategory | null;
      if (savedCat && savedCat !== 'home' && savedCat !== 'search') {
        const names: Partial<Record<MainCategory, string>> = {
          minna: 'Minna Bab 1–50',
          jft_latsol: 'Latsol JFT CBT',
          irodori: 'Irodori Can-Do',
          ssw: 'Materi Kerja SSW',
          tryjlpt: 'TRY! JLPT N3',
          shinkanzen: 'Shin Kanzen N3',
          soumatome: 'Sou-matome N3',
          tobira: 'Tobira',
          quartet: 'Quartet',
          phrases: 'Tata Bahasa',
          kanji: 'Kanji',
          vocab: 'Kosakata',
          particles: 'Partikel',
          conjugation: 'Konjugasi',
          dokkai: 'Dokkai',
          choukai: 'Choukai',
          hiragana: 'Hiragana',
          katakana: 'Katakana',
        };
        return {
          cat: savedCat,
          name: names[savedCat] || savedCat,
        };
      }
    } catch {
      // ignore
    }
    return null;
  }, []);

  const activeTrack = useMemo(
    () => LEARNING_TRACKS.find((t) => t.id === selectedTrackId) || LEARNING_TRACKS[1],
    [selectedTrackId]
  );

  const renderTrackIcon = (icon: LearningTrack['icon']) => {
    if (icon === 'book') return <BookOpen className="w-3.5 h-3.5 shrink-0" />;
    if (icon === 'briefcase') return <Briefcase className="w-3.5 h-3.5 shrink-0" />;
    return <Award className="w-3.5 h-3.5 shrink-0" />;
  };

  return (
    <div className="flex flex-col justify-between min-h-[calc(100vh-10.5rem)] sm:min-h-[calc(100vh-11.5rem)] max-w-5xl w-full mx-auto py-3 sm:py-6 gap-6">
      {/* 1. UPPER ACTIONS — Compact floating controls so the anime eyes & flames shine unobstructed */}
      <section className="flex flex-col items-center text-center pt-1 sm:pt-2 px-2">
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {lastStudied ? (
            <button
              onClick={() => onSelectCategory(lastStudied.cat)}
              className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-lg shadow-red-950/50"
            >
              <span>Lanjutkan: {lastStudied.name}</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          ) : (
            <button
              onClick={() => onSelectCategory(activeTrack.primaryCategory)}
              className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-lg shadow-red-950/50"
            >
              <span>{activeTrack.primaryLabel}</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          )}

          <button
            onClick={onOpenGlobalSearch}
            className="px-4 py-2.5 rounded-xl bg-white/75 dark:bg-black/45 hover:bg-white/90 dark:hover:bg-black/65 backdrop-blur-[6px] border border-slate-300/70 dark:border-red-900/55 text-slate-900 dark:text-slate-100 text-sm font-medium flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Search className="w-4 h-4 shrink-0" />
            <span>Cari Kata</span>
          </button>

          <button
            onClick={onOpenRoadmapModal}
            className="px-4 py-2.5 rounded-xl bg-white/75 dark:bg-black/45 hover:bg-white/90 dark:hover:bg-black/65 backdrop-blur-[6px] border border-slate-300/70 dark:border-red-900/55 text-slate-900 dark:text-slate-100 text-sm font-medium flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <GraduationCap className="w-4 h-4 shrink-0" />
            <span>Peta Belajar</span>
          </button>
        </div>
      </section>

      {/* Open visual breathing window letting the glowing eyes, horizontal flare & sword crossguard stand out */}
      <div className="flex-1 min-h-[20vh] sm:min-h-[26vh] pointer-events-none" aria-hidden="true" />

      {/* 2. SIMPLIFIED BOTTOM DOCK — Clean track tabs, 3 concise step cards & compact quick tools */}
      <section className="flex flex-col gap-3">
        {/* Track Selector Tabs */}
        <div className="flex items-center justify-center">
          <div
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-white/75 dark:bg-black/50 backdrop-blur-[8px] border border-slate-200/80 dark:border-red-900/50 overflow-x-auto no-scrollbar max-w-full"
            role="tablist"
            aria-label="Pilih jalur tujuan belajar"
          >
            {LEARNING_TRACKS.map((track) => {
              const isActive = selectedTrackId === track.id;
              return (
                <button
                  key={track.id}
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedTrackId(track.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-rose-600 text-white shadow-xs'
                      : 'text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  {renderTrackIcon(track.icon)}
                  <span>{track.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3 Concise Ordered Step Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
          {activeTrack.steps.map((step) => (
            <button
              key={step.title}
              onClick={() => onSelectCategory(step.category)}
              className="group text-left px-4 py-3.5 rounded-2xl bg-white/70 dark:bg-black/48 hover:bg-white/88 dark:hover:bg-red-950/58 backdrop-blur-[8px] border border-slate-200/80 dark:border-red-900/50 hover:border-rose-400 dark:hover:border-red-600/80 transition-colors cursor-pointer flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 tabular-nums">
                  Langkah {step.stepNumber}
                </div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate mt-0.5">
                  {step.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 truncate mt-0.5">
                  {step.detail}
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 dark:text-slate-300 group-hover:text-rose-600 dark:group-hover:text-rose-400 group-hover:translate-x-0.5 transition-all shrink-0" />
            </button>
          ))}
        </div>

        {/* Compact Quick Access Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <button
            onClick={() => onSelectCategory('kanji')}
            className="px-3.5 py-2.5 rounded-xl bg-white/62 dark:bg-black/40 hover:bg-white/80 dark:hover:bg-red-950/52 backdrop-blur-[6px] border border-slate-200/75 dark:border-red-900/40 text-slate-900 dark:text-slate-100 text-xs font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2 truncate">
              <span className="font-jp text-sm font-bold text-rose-600 dark:text-rose-400">漢</span>
              <span>Kanji (650)</span>
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          </button>

          <button
            onClick={() => onSelectCategory('vocab')}
            className="px-3.5 py-2.5 rounded-xl bg-white/62 dark:bg-black/40 hover:bg-white/80 dark:hover:bg-red-950/52 backdrop-blur-[6px] border border-slate-200/75 dark:border-red-900/40 text-slate-900 dark:text-slate-100 text-xs font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2 truncate">
              <Layers className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0" />
              <span>Kosakata</span>
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          </button>

          <button
            onClick={() => onSelectCategory('conjugation')}
            className="px-3.5 py-2.5 rounded-xl bg-white/62 dark:bg-black/40 hover:bg-white/80 dark:hover:bg-red-950/52 backdrop-blur-[6px] border border-slate-200/75 dark:border-red-900/40 text-slate-900 dark:text-slate-100 text-xs font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2 truncate">
              <Compass className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0" />
              <span>Konjugasi</span>
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          </button>

          <button
            onClick={() => onSelectCategory('choukai')}
            className="px-3.5 py-2.5 rounded-xl bg-white/62 dark:bg-black/40 hover:bg-white/80 dark:hover:bg-red-950/52 backdrop-blur-[6px] border border-slate-200/75 dark:border-red-900/40 text-slate-900 dark:text-slate-100 text-xs font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2 truncate">
              <Headphones className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0" />
              <span>Choukai</span>
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          </button>
        </div>
      </section>
    </div>
  );
};
