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
  PenTool,
  Search,
  Volume2,
} from 'lucide-react';
import { CardItem, MainCategory, StudyMode, UserStats } from '../types';
import { kanjiData } from '../data/kanjiData';
import { vocabData } from '../data/vocabData';
import { soundManager } from '../utils/audio';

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
  indexLabel: string;
  title: string;
  audience: string;
  summary: string;
  primaryActionLabel: string;
  primaryCategory: MainCategory;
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
    indexLabel: '01',
    title: 'Mulai dari Nol (N5–N4)',
    audience: 'Cocok untuk pemula atau yang ingin memperkuat dasar',
    summary:
      'Ikuti 3 langkah berurutan dari pengenalan huruf, tata bahasa Minna no Nihongo Bab 1–50, hingga partikel dan konjugasi.',
    primaryActionLabel: 'Mulai dari Huruf Hiragana',
    primaryCategory: 'hiragana',
    steps: [
      {
        stepNumber: 'Langkah 1',
        title: 'Huruf Hiragana & Katakana',
        detail: 'Kuasai 46 huruf dasar, cara baca, dan latihan menulis.',
        category: 'hiragana',
      },
      {
        stepNumber: 'Langkah 2',
        title: 'Minna no Nihongo (Bab 1–50)',
        detail: 'Pola kalimat inti, kosakata bab, dan contoh percakapan.',
        category: 'minna',
      },
      {
        stepNumber: 'Langkah 3',
        title: 'Partikel & Konjugasi Kata Kerja',
        detail: 'Pahami 20 partikel penting serta 14 perubahan bentuk verba.',
        category: 'particles',
      },
    ],
  },
  {
    id: 'kerja_jft',
    indexLabel: '02',
    title: 'Siap Kerja Jepang & JFT-Basic (A2)',
    audience: 'Fokus kelulusan JFT-Basic A2 & visa SSW Tokutei Ginou',
    summary:
      'Latih simulasi ujian resmi 4 sesi dengan 9 paket CBT, pelajari percakapan situasi nyata Irodori, dan kosakata 12 sektor kerja.',
    primaryActionLabel: 'Buka 9 Paket Latsol JFT CBT',
    primaryCategory: 'jft_latsol',
    steps: [
      {
        stepNumber: 'Langkah 1',
        title: 'Simulasi Latsol JFT-Basic (CBT)',
        detail: 'Kerjakan 9 paket tryout & simulasi 4 sesi skala 250 poin.',
        category: 'jft_latsol',
      },
      {
        stepNumber: 'Langkah 2',
        title: 'Irodori Can-Do (18 Topik)',
        detail: 'Dialog praktis kehidupan sehari-hari standar Japan Foundation.',
        category: 'irodori',
      },
      {
        stepNumber: 'Langkah 3',
        title: 'Materi Kerja SSW (12 Sektor)',
        detail: 'Istilah kerja Kaigo, Restoran, Manufaktur, Konstruksi, dan lainnya.',
        category: 'ssw',
      },
    ],
  },
  {
    id: 'jlpt',
    indexLabel: '03',
    title: 'Target Lulus JLPT (N3–N1)',
    audience: 'Untuk tingkat menengah hingga mahir yang mengejar sertifikat JLPT',
    summary:
      'Perdalam tata bahasa berbasis konteks cerita, analisis soal jebakan, pemahaman bacaan wacana, dan latihan menyimak.',
    primaryActionLabel: 'Buka TRY! JLPT N3',
    primaryCategory: 'tryjlpt',
    steps: [
      {
        stepNumber: 'Langkah 1',
        title: 'TRY! JLPT N3 & Sou-matome',
        detail: 'Pola kalimat kontekstual serta target belajar terstruktur.',
        category: 'tryjlpt',
      },
      {
        stepNumber: 'Langkah 2',
        title: 'Shin Kanzen Master N3',
        detail: 'Bedah perbedaan nuansa kalimat dan soal jebakan ujian.',
        category: 'shinkanzen',
      },
      {
        stepNumber: 'Langkah 3',
        title: 'Dokkai & Choukai (N3–N1)',
        detail: 'Latihan membaca wacana panjang dan menyimak dialog natural.',
        category: 'dokkai',
      },
    ],
  },
];

export const HomePortalView: React.FC<HomePortalViewProps> = ({
  onSelectCategory,
  speechRate,
  onOpenGlobalSearch,
  onOpenRoadmapModal,
  onPracticeWriting,
}) => {
  const [selectedTrackId, setSelectedTrackId] = useState<TrackId>('kerja_jft');
  const [isPlayingKotoba, setIsPlayingKotoba] = useState(false);

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour >= 4 && hour < 11) {
      return { jp: 'おはようございます', id: 'Selamat Pagi' };
    }
    if (hour >= 11 && hour < 18) {
      return { jp: 'こんにちは', id: 'Selamat Siang' };
    }
    return { jp: 'こんばんは', id: 'Selamat Malam' };
  }, []);

  const { kanjiOfTheDay, kotobaOfTheDay } = useMemo(() => {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const oneDay = 1000 * 60 * 60 * 24;
    const dayOfYear = Math.floor((now.getTime() - start.getTime()) / oneDay);

    const k = kanjiData[dayOfYear % kanjiData.length] || kanjiData[0];
    const v = vocabData[(dayOfYear * 17) % vocabData.length] || vocabData[0];
    return { kanjiOfTheDay: k, kotobaOfTheDay: v };
  }, []);

  const lastStudied = useMemo(() => {
    try {
      const savedCat = localStorage.getItem('nihongo_last_active_category') as MainCategory | null;
      if (savedCat && savedCat !== 'home' && savedCat !== 'search') {
        const names: Partial<Record<MainCategory, string>> = {
          minna: 'Minna no Nihongo (Bab 1–50)',
          jft_latsol: 'Latsol JFT-Basic (A2) CBT',
          irodori: 'Irodori Can-Do (A1–A2)',
          ssw: 'Materi Kerja SSW (12 Sektor)',
          tryjlpt: 'TRY! JLPT N3 Tata Bahasa',
          shinkanzen: 'Shin Kanzen Master N3',
          soumatome: 'Nihongo Sou-matome N3',
          tobira: 'Tobira Gateway to Advanced',
          quartet: 'Quartet Intermediate',
          phrases: 'Tata Bahasa & Pola Kalimat',
          kanji: 'Kanji (N5–N3)',
          vocab: 'Kosakata Komprehensif',
          particles: '20 Partikel Kunci',
          conjugation: '14 Konjugasi Kata Kerja',
          dokkai: 'Membaca Dokkai (N1–N3)',
          choukai: 'Menyimak Choukai (N1–N3)',
          hiragana: 'Huruf Hiragana',
          katakana: 'Huruf Katakana',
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
    () => LEARNING_TRACKS.find((t) => t.id === selectedTrackId) || LEARNING_TRACKS[0],
    [selectedTrackId]
  );

  const handlePlayKotoba = () => {
    if (!kotobaOfTheDay) return;
    setIsPlayingKotoba(true);
    soundManager.speak(kotobaOfTheDay.japanese, speechRate);
    setTimeout(() => setIsPlayingKotoba(false), 1200);
  };

  const handlePlayKanji = () => {
    if (!kanjiOfTheDay) return;
    soundManager.speak(kanjiOfTheDay.japanese, speechRate);
  };

  return (
    <div className="flex flex-col gap-8 sm:gap-10 max-w-5xl mx-auto pb-12">
      {/* 1. HERO UTAMA: SATU TITIK MULAI YANG JELAS */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-9 transition-colors">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="flex flex-col gap-3 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span className="font-jp font-semibold text-rose-600 dark:text-rose-400">
                {greeting.jp}
              </span>
              <span aria-hidden="true">·</span>
              <span>{greeting.id}</span>
              <span aria-hidden="true">·</span>
              <span>Panduan Belajar Terarah</span>
            </div>

            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 dark:text-slate-100 tracking-tight leading-tight text-balance">
              Pilih satu tujuan belajar, lalu ikuti langkahnya.
            </h2>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
              Semua materi disusun berurutan dari dasar huruf Kana, Bab 1–50, persiapan kerja JFT-Basic &amp; SSW, hingga JLPT N3. Kamu cukup memilih salah satu jalur di bawah tanpa perlu mencari-cari menu.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              {lastStudied ? (
                <button
                  onClick={() => onSelectCategory(lastStudied.cat)}
                  className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>Lanjutkan: {lastStudied.name}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
              ) : (
                <button
                  onClick={() => onSelectCategory('minna')}
                  className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>Mulai Belajar Bab 1</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
              )}

              <button
                onClick={onOpenRoadmapModal}
                className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-sm font-medium flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <GraduationCap className="w-4 h-4 text-slate-600 dark:text-slate-300 shrink-0" />
                <span>Lihat Peta Belajar</span>
              </button>

              <button
                onClick={onOpenGlobalSearch}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-medium flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Search className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
                <span>Cari Kata</span>
              </button>
            </div>
          </div>

          {/* 3-Item Quick Stats / Ringkasan Isi Aplikasi */}
          <div className="shrink-0 grid grid-cols-3 lg:grid-cols-1 gap-4 lg:gap-3 pt-4 lg:pt-0 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 lg:pl-7">
            <button
              onClick={() => onSelectCategory('jft_latsol')}
              className="text-left group cursor-pointer"
            >
              <div className="text-lg sm:text-xl font-bold tabular-nums text-slate-900 dark:text-slate-100 group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors">
                9 Paket
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Tryout CBT JFT-Basic
              </div>
            </button>

            <button
              onClick={() => onSelectCategory('minna')}
              className="text-left group cursor-pointer"
            >
              <div className="text-lg sm:text-xl font-bold tabular-nums text-slate-900 dark:text-slate-100 group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors">
                50 Bab
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Minna no Nihongo Lengkap
              </div>
            </button>

            <button
              onClick={() => onSelectCategory('vocab')}
              className="text-left group cursor-pointer"
            >
              <div className="text-lg sm:text-xl font-bold tabular-nums text-slate-900 dark:text-slate-100 group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors">
                4.200+
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Kosakata &amp; 650 Kanji
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* 2. PANDUAN JALUR BELAJAR 3 LANGKAH (BIAR TIDAK BINGUNG) */}
      <section className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">
              Mau Fokus ke Mana Hari Ini?
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Pilih salah satu dari 3 jalur di bawah untuk melihat urutan langkah belajarnya.
            </p>
          </div>

          {/* Interactive Track Tabs */}
          <div
            className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/90 rounded-xl border border-slate-200 dark:border-slate-700 overflow-x-auto no-scrollbar shrink-0"
            role="tablist"
            aria-label="Pilih jalur tujuan belajar"
          >
            <button
              role="tab"
              aria-selected={selectedTrackId === 'pemula'}
              onClick={() => setSelectedTrackId('pemula')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                selectedTrackId === 'pemula'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span>Pemula (N5–N4)</span>
            </button>

            <button
              role="tab"
              aria-selected={selectedTrackId === 'kerja_jft'}
              onClick={() => setSelectedTrackId('kerja_jft')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                selectedTrackId === 'kerja_jft'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Briefcase className="w-3.5 h-3.5 shrink-0" />
              <span>Kerja &amp; JFT-Basic</span>
            </button>

            <button
              role="tab"
              aria-selected={selectedTrackId === 'jlpt'}
              onClick={() => setSelectedTrackId('jlpt')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                selectedTrackId === 'jlpt'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Award className="w-3.5 h-3.5 shrink-0" />
              <span>Ujian JLPT N3–N1</span>
            </button>
          </div>
        </div>

        {/* Active Track Container */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-7 flex flex-col gap-6 transition-colors">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
            <div className="max-w-2xl">
              <div className="text-xs font-medium text-rose-600 dark:text-rose-400">
                Jalur {activeTrack.indexLabel} · {activeTrack.audience}
              </div>
              <h4 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100 mt-1">
                {activeTrack.title}
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                {activeTrack.summary}
              </p>
            </div>

            <button
              onClick={() => onSelectCategory(activeTrack.primaryCategory)}
              className="px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-slate-200 text-white dark:text-slate-900 text-xs sm:text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start md:self-center"
            >
              <span>{activeTrack.primaryActionLabel}</span>
              <ChevronRight className="w-4 h-4 shrink-0" />
            </button>
          </div>

          {/* 3 Concrete Ordered Steps */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {activeTrack.steps.map((step) => (
              <button
                key={step.title}
                onClick={() => onSelectCategory(step.category)}
                className="group text-left p-4 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 hover:bg-rose-50/70 dark:hover:bg-rose-950/30 border border-slate-200/80 dark:border-slate-700/80 hover:border-rose-300 dark:hover:border-rose-700 transition-colors cursor-pointer flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold text-rose-600 dark:text-rose-400">
                    <span>{step.stepNumber}</span>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors" />
                  </div>
                  <h5 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 mt-1.5">
                    {step.title}
                  </h5>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                    {step.detail}
                  </p>
                </div>

                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors">
                  Buka materi →
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 3. KAMUS & ALAT LATIHAN CEPAT */}
      <section className="flex flex-col gap-3.5">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
            Alat Latihan &amp; Referensi Cepat
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Akses langsung kapan saja saat butuh mengecek kanji, kata, partikel, atau latihan menyimak.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <button
            onClick={() => onSelectCategory('kanji')}
            className="p-4 rounded-2xl bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/80 border border-slate-200 dark:border-slate-800 hover:border-rose-300 dark:hover:border-rose-700 text-left transition-colors cursor-pointer flex flex-col justify-between gap-3 group"
          >
            <div className="flex items-center justify-between">
              <span className="font-jp text-xl font-bold text-rose-600 dark:text-rose-400">
                漢
              </span>
              <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                650 Kanji
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Urutan coretan &amp; cara baca
              </p>
            </div>
          </button>

          <button
            onClick={() => onSelectCategory('vocab')}
            className="p-4 rounded-2xl bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/80 border border-slate-200 dark:border-slate-800 hover:border-rose-300 dark:hover:border-rose-700 text-left transition-colors cursor-pointer flex flex-col justify-between gap-3 group"
          >
            <div className="flex items-center justify-between">
              <Layers className="w-5 h-5 text-slate-700 dark:text-slate-300" />
              <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                4.200+ Kosakata
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Flashcard &amp; kuis per tema
              </p>
            </div>
          </button>

          <button
            onClick={() => onSelectCategory('conjugation')}
            className="p-4 rounded-2xl bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/80 border border-slate-200 dark:border-slate-800 hover:border-rose-300 dark:hover:border-rose-700 text-left transition-colors cursor-pointer flex flex-col justify-between gap-3 group"
          >
            <div className="flex items-center justify-between">
              <Compass className="w-5 h-5 text-slate-700 dark:text-slate-300" />
              <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                14 Konjugasi
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Bentuk Te, Nai, Ta, Masu, dll
              </p>
            </div>
          </button>

          <button
            onClick={() => onSelectCategory('choukai')}
            className="p-4 rounded-2xl bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/80 border border-slate-200 dark:border-slate-800 hover:border-rose-300 dark:hover:border-rose-700 text-left transition-colors cursor-pointer flex flex-col justify-between gap-3 group"
          >
            <div className="flex items-center justify-between">
              <Headphones className="w-5 h-5 text-slate-700 dark:text-slate-300" />
              <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Latihan Choukai
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Menyimak percakapan kerja
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* 4. KENALI 1 KANJI & 1 KATA HARI INI */}
      <section className="flex flex-col gap-3.5">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
            Bacaan Singkat Hari Ini
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Kenali satu karakter kanji dan satu kosakata secara santai setiap hari.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {kanjiOfTheDay && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 flex flex-col justify-between gap-4 transition-colors">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 flex items-center justify-center font-jp text-3xl font-bold shrink-0">
                    {kanjiOfTheDay.japanese}
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-semibold text-rose-600 dark:text-rose-400">
                        Kanji {kanjiOfTheDay.level || 'N5'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{kanjiOfTheDay.strokes} coretan</span>
                    </div>
                    <h4 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
                      {kanjiOfTheDay.meaningId}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-jp">
                      {kanjiOfTheDay.onyomi || kanjiOfTheDay.kunyomi || kanjiOfTheDay.reading}
                    </p>
                  </div>
                </div>

                <button
                  onClick={handlePlayKanji}
                  className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                  title="Dengarkan cara baca kanji"
                  aria-label="Putar suara pelafalan kanji"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>

              {kanjiOfTheDay.mnemonic && (
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pt-3 border-t border-slate-100 dark:border-slate-800">
                  <span className="font-semibold text-slate-800 dark:text-slate-100">
                    Catatan ingatan:
                  </span>{' '}
                  {kanjiOfTheDay.mnemonic}
                </p>
              )}

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  Contoh: {kanjiOfTheDay.exampleJp || '—'}
                </span>
                <button
                  onClick={() => onPracticeWriting(kanjiOfTheDay)}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <PenTool className="w-3.5 h-3.5 shrink-0" />
                  <span>Latihan Tulis</span>
                </button>
              </div>
            </div>
          )}

          {kotobaOfTheDay && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 flex flex-col justify-between gap-4 transition-colors">
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-col gap-0.5">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-rose-600 dark:text-rose-400">
                      Kosakata {kotobaOfTheDay.level || 'N5'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Pilihan hari ini</span>
                  </div>
                  <div className="flex items-baseline gap-2 mt-0.5">
                    <h4 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 font-jp">
                      {kotobaOfTheDay.japanese}
                    </h4>
                    {kotobaOfTheDay.furigana && (
                      <span className="text-xs text-slate-500 dark:text-slate-400 font-jp">
                        ({kotobaOfTheDay.furigana})
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                    {kotobaOfTheDay.reading}
                  </p>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-1">
                    {kotobaOfTheDay.meaningId}
                  </p>
                </div>

                <button
                  onClick={handlePlayKotoba}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                    isPlayingKotoba
                      ? 'bg-rose-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
                  }`}
                  title="Dengarkan pelafalan"
                  aria-label="Putar audio kosakata"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>

              {kotobaOfTheDay.exampleJp && (
                <div className="text-xs text-slate-600 dark:text-slate-300 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-0.5">
                  <span className="font-jp text-slate-800 dark:text-slate-100 font-medium">
                    {kotobaOfTheDay.exampleJp}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">
                    {kotobaOfTheDay.exampleId}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  Tema: {kotobaOfTheDay.subCategory?.replace(/_/g, ' ') || 'Umum'}
                </span>
                <button
                  onClick={() => onSelectCategory('vocab')}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <BookOpen className="w-3.5 h-3.5 shrink-0" />
                  <span>Buka Kosakata</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
