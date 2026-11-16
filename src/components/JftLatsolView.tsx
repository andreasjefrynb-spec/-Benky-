import React, { useState, useEffect, useMemo } from 'react';
import {
  ExternalLink,
  Plus,
  Trash2,
  CheckCircle2,
  Circle,
  Copy,
  Check,
  Volume2,
  Square,
  Play,
  Pause,
  RotateCcw,
  Clock,
  Award,
  BookOpen,
  Headphones,
  MessageSquare,
  FileText,
  Edit3,
  Link2,
  ChevronRight,
  ChevronLeft,
  AlertCircle,
  Globe,
  Flag,
  LogOut,
  Monitor,
  X,
  Loader2,
  ZoomIn,
} from 'lucide-react';
import {
  JftAttemptRecord,
  JftExternalLink,
  JftLatsolQuestion,
  JftLinkCategory,
  JftParsedExam,
  JftParsedQuestion,
  JftParsedSection,
  JftSectionType,
  JftSubmitResult,
} from '../types';
import {
  DEFAULT_JFT_LATSOL_LINKS,
  JFT_SECTION_INFO,
  calculateJftScaledScore,
  jftLatsolQuestions,
} from '../data/jftLatsolData';
import {
  getStoredJftHistory,
  getStoredJftLinks,
  saveStoredJftHistory,
  saveStoredJftLinks,
} from '../utils/storage';
import { speakJapanese } from '../utils/audio';

interface JftLatsolViewProps {
  speechRate: number;
}

const LINK_CATEGORIES: JftLinkCategory[] = [
  'Google Form',
  'CBT Online',
  'Quizizz / Kahoot',
  'PDF Soal',
  'Video Pembahasan',
  'Lainnya',
];

function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function isValidHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(normalizeUrl(raw));
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function isGoogleFormLink(url: string): boolean {
  try {
    const u = new URL(normalizeUrl(url));
    return (
      u.hostname === 'forms.gle' ||
      (u.hostname === 'docs.google.com' && u.pathname.startsWith('/forms/'))
    );
  } catch {
    return false;
  }
}

function formatHms(sec: number): string {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatMs(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const JftLatsolView: React.FC<JftLatsolViewProps> = ({ speechRate }) => {
  const [activeTab, setActiveTab] = useState<'packages' | 'cbt'>('packages');

  // --- STATE 1: PAKET LATSOL LINK (9 LINK DEFAULT + TAMBAHAN USER) ---
  const [links, setLinks] = useState<JftExternalLink[]>(() => getStoredJftLinks());
  const [showAddForm, setShowAddForm] = useState(false);
  const [formTitle, setFormTitle] = useState('');
  const [formUrl, setFormUrl] = useState('');
  const [formCategory, setFormCategory] = useState<JftLinkCategory>('Google Form');
  const [formNotes, setFormNotes] = useState('');
  const [formError, setFormError] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [linkFilter, setLinkFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [candidateName, setCandidateName] = useState<string>(() => {
    if (typeof window === 'undefined') return 'Peserta JFT';
    return localStorage.getItem('nihongo_jft_candidate') || 'Peserta JFT';
  });
  const [isEditingCandidate, setIsEditingCandidate] = useState(false);

  // --- STATE 2: NATIVE JFT-BASIC CBT UNTUK PAKET LINK (TANPA TAMPILAN GOOGLE FORM) ---
  const [activePackage, setActivePackage] = useState<JftExternalLink | null>(null);
  const [parsedExam, setParsedExam] = useState<JftParsedExam | null>(null);
  const [examLoading, setExamLoading] = useState(false);
  const [examLoadError, setExamLoadError] = useState<string | null>(null);

  const [examViewMode, setExamViewMode] = useState<'question' | 'result'>('question');
  const [activeSecIdx, setActiveSecIdx] = useState(0);
  const [activeQIdx, setActiveQIdx] = useState(0);
  const [formAnswers, setFormAnswers] = useState<Record<string, string>>({});
  const [formFlags, setFormFlags] = useState<Record<string, boolean>>({});
  const [zoomImageUrl, setZoomImageUrl] = useState<string | null>(null);
  const [showFinishConfirm, setShowFinishConfirm] = useState(false);

  const [secTimeRemaining, setSecTimeRemaining] = useState(15 * 60);
  const [timerPaused, setTimerPaused] = useState(false);

  const [isSubmittingForm, setIsSubmittingForm] = useState(false);
  const [submitResult, setSubmitResult] = useState<JftSubmitResult | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // --- STATE 3: SIMULASI CBT BAWAAN (24 SOAL 4 SESI) ---
  const [cbtMode, setCbtMode] = useState<'menu' | 'active' | 'result'>('menu');
  const [cbtExamStyle, setCbtExamStyle] = useState<'exam' | 'practice'>('exam');
  const [selectedSection, setSelectedSection] = useState<'all' | JftSectionType>('all');
  const [activeQuestions, setActiveQuestions] = useState<JftLatsolQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<string, number>>({});
  const [flaggedQuestions, setFlaggedQuestions] = useState<Record<string, boolean>>({});
  const [showReading, setShowReading] = useState(false);
  const [revealedScripts, setRevealedScripts] = useState<Record<string, boolean>>({});
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioRate, setAudioRate] = useState(speechRate || 0.9);
  const [audioPlayCounts, setAudioPlayCounts] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(60 * 60);
  const [attemptHistory, setAttemptHistory] = useState<JftAttemptRecord[]>(() =>
    getStoredJftHistory()
  );

  // Sync links to localStorage
  useEffect(() => {
    saveStoredJftLinks(links);
  }, [links]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('nihongo_jft_candidate', candidateName);
    }
  }, [candidateName]);

  // Countdown timer for active parsed CBT exam
  useEffect(() => {
    if (!parsedExam || examViewMode === 'result' || timerPaused) return;
    const id = window.setInterval(() => {
      setSecTimeRemaining((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [parsedExam, examViewMode, timerPaused]);

  // Countdown timer for built-in 24Q CBT
  useEffect(() => {
    if (activeTab !== 'cbt' || cbtMode !== 'active') return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeTab, cbtMode]);

  const stopAudio = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlayingAudio(false);
  };

  useEffect(() => {
    return () => stopAudio();
  }, []);

  // --- LAUNCH GOOGLE FORM PACKAGE IN NATIVE JFT-BASIC CBT ---
  const handleStartPackageExam = async (item: JftExternalLink, forceRefresh = false) => {
    stopAudio();
    setActivePackage(item);
    setParsedExam(null);
    setExamLoadError(null);
    setExamLoading(true);
    setSubmitResult(null);
    setSubmitError(null);
    setShowFinishConfirm(false);
    setFormAnswers({});
    setFormFlags({});
    setActiveSecIdx(0);
    setActiveQIdx(0);
    setExamViewMode('question');
    setSecTimeRemaining(15 * 60);
    setTimerPaused(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    try {
      const resp = await fetch('/api/jft-form/load', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: item.url, refresh: forceRefresh }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data?.error || 'Gagal memuat paket soal ke mode JFT CBT.');
      }
      if (!data.sections || data.sections.length === 0) {
        throw new Error('Tidak ditemukan daftar soal pilihan ganda pada link tersebut.');
      }
      setParsedExam(data as JftParsedExam);
    } catch (err: any) {
      setExamLoadError(err?.message || 'Terjadi kendala saat mengurai soal ujian.');
    } finally {
      setExamLoading(false);
    }
  };

  const handleExitPackageExam = () => {
    stopAudio();
    setActivePackage(null);
    setParsedExam(null);
    setExamLoadError(null);
    setSubmitResult(null);
    setShowFinishConfirm(false);
  };

  const handleSelectSection = (secIdx: number) => {
    stopAudio();
    setExamViewMode('question');
    setActiveSecIdx(secIdx);
    setActiveQIdx(0);
    setSecTimeRemaining(15 * 60);
  };

  const handleSelectParsedAnswer = (entryId: string, value: string) => {
    setFormAnswers((prev) => ({ ...prev, [entryId]: value }));
  };

  const handlePlayChoukaiTts = (rawText: string) => {
    if (isPlayingAudio) {
      stopAudio();
      return;
    }
    const jpSegments = rawText.match(/[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF\u3000-\u303F\uFF00-\uFFEF0-9０-９、。！？「」\s]+/g);
    const speakText = (jpSegments ? jpSegments.join(' ').replace(/\s+/g, ' ').trim() : rawText).trim();
    if (!speakText) return;
    setIsPlayingAudio(true);
    speakJapanese(speakText, audioRate, () => setIsPlayingAudio(false));
  };

  const handleFinishSectionClick = () => {
    if (!parsedExam) return;
    if (activeSecIdx < parsedExam.sections.length - 1) {
      handleSelectSection(activeSecIdx + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setShowFinishConfirm(true);
    }
  };

  const handleSubmitPackageExam = async () => {
    if (!parsedExam || !activePackage) return;
    stopAudio();
    setShowFinishConfirm(false);
    setIsSubmittingForm(true);
    setSubmitError(null);

    try {
      const resp = await fetch('/api/jft-form/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          formActionUrl: parsedExam.formActionUrl,
          fvv: parsedExam.fvv,
          fbzx: parsedExam.fbzx,
          pageHistory: parsedExam.pageHistory,
          answers: formAnswers,
        }),
      });
      const data: JftSubmitResult & { error?: string } = await resp.json();
      if (!resp.ok) {
        throw new Error(data?.error || 'Gagal mengirim jawaban ujian.');
      }

      setSubmitResult(data);
      setExamViewMode('result');
      setLinks((prev) =>
        prev.map((l) => (l.id === activePackage.id ? { ...l, completed: true } : l))
      );

      if (data.scaledScore250 !== undefined && data.totalPoints !== undefined && data.maxPoints) {
        const newRecord: JftAttemptRecord = {
          id: `jft_pkg_${Date.now()}`,
          date: Date.now(),
          modeLabel: activePackage.title,
          correctCount: Math.round(data.totalPoints),
          totalQuestions: Math.round(data.maxPoints),
          jftScore: data.scaledScore250,
        };
        const updatedHistory = [newRecord, ...attemptHistory].slice(0, 12);
        setAttemptHistory(updatedHistory);
        saveStoredJftHistory(updatedHistory);
      }

      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      setSubmitError(err?.message || 'Terjadi kesalahan saat mengirim jawaban.');
    } finally {
      setIsSubmittingForm(false);
    }
  };

  // --- LINK CRUD HANDLERS ---
  const handleSaveLink = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const normalized = normalizeUrl(formUrl);
    if (!formUrl.trim() || !isValidHttpUrl(normalized)) {
      setFormError('Masukkan URL link latsol yang valid (contoh: https://forms.gle/...).');
      return;
    }

    const cleanTitle =
      formTitle.trim() ||
      (() => {
        try {
          return new URL(normalized).hostname.replace(/^www\./, '');
        } catch {
          return 'Paket Latsol JFT';
        }
      })();

    const computedEmbed =
      normalized.includes('docs.google.com/forms') && !normalized.includes('embedded=true')
        ? normalized.includes('?')
          ? `${normalized}&embedded=true`
          : `${normalized}?embedded=true`
        : undefined;

    if (editingId) {
      setLinks((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? {
                ...item,
                title: cleanTitle,
                url: normalized,
                embedUrl: computedEmbed || item.embedUrl,
                category: formCategory,
                notes: formNotes.trim() || undefined,
              }
            : item
        )
      );
      setEditingId(null);
    } else {
      const newLink: JftExternalLink = {
        id: `jft_link_${Date.now()}`,
        title: cleanTitle,
        url: normalized,
        embedUrl: computedEmbed,
        category: formCategory,
        notes: formNotes.trim() || undefined,
        completed: false,
        createdAt: Date.now(),
      };
      setLinks((prev) => [newLink, ...prev]);
    }

    setFormTitle('');
    setFormUrl('');
    setFormCategory('Google Form');
    setFormNotes('');
    setShowAddForm(false);
  };

  const handleEditLink = (item: JftExternalLink) => {
    setEditingId(item.id);
    setFormTitle(item.title);
    setFormUrl(item.url);
    setFormCategory(item.category);
    setFormNotes(item.notes || '');
    setFormError('');
    setShowAddForm(true);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setFormTitle('');
    setFormUrl('');
    setFormCategory('Google Form');
    setFormNotes('');
    setFormError('');
    setShowAddForm(false);
  };

  const handleToggleComplete = (id: string) => {
    setLinks((prev) =>
      prev.map((l) => (l.id === id ? { ...l, completed: !l.completed } : l))
    );
  };

  const handleDeleteLink = (id: string) => {
    if (activePackage?.id === id) handleExitPackageExam();
    if (editingId === id) handleCancelEdit();
    setLinks((prev) => prev.filter((l) => l.id !== id));
  };

  const handleRestoreDefaults = () => {
    const existingUrls = new Set(links.map((l) => l.url));
    const missing = DEFAULT_JFT_LATSOL_LINKS.filter((d) => !existingUrls.has(d.url));
    if (missing.length > 0) {
      setLinks((prev) => [...prev, ...missing]);
    }
  };

  const handleCopyUrl = async (id: string, url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore
    }
  };

  const filteredLinks = useMemo(() => {
    return links.filter((l) => {
      if (linkFilter === 'pending') return !l.completed;
      if (linkFilter === 'completed') return l.completed;
      return true;
    });
  }, [links, linkFilter]);

  const completedLinkCount = useMemo(
    () => links.filter((l) => l.completed).length,
    [links]
  );

  // --- BUILT-IN 24Q CBT HANDLERS ---
  const startCbtExam = (section: 'all' | JftSectionType, style: 'exam' | 'practice' = cbtExamStyle) => {
    stopAudio();
    const pool =
      section === 'all'
        ? jftLatsolQuestions
        : jftLatsolQuestions.filter((q) => q.section === section);
    setCbtExamStyle(style);
    setSelectedSection(section);
    setActiveQuestions(pool);
    setCurrentIdx(0);
    setUserAnswers({});
    setFlaggedQuestions({});
    setRevealedScripts({});
    setAudioPlayCounts({});
    setShowReading(style === 'practice');
    setSecondsLeft(section === 'all' ? 60 * 60 : 15 * 60);
    setCbtMode('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectOption = (questionId: string, optIndex: number) => {
    setUserAnswers((prev) => ({ ...prev, [questionId]: optIndex }));
  };

  const handleToggleFlag = (questionId: string) => {
    setFlaggedQuestions((prev) => ({ ...prev, [questionId]: !prev[questionId] }));
  };

  const handleFinishExam = () => {
    stopAudio();
    const total = activeQuestions.length;
    const correct = activeQuestions.reduce(
      (acc, q) => (userAnswers[q.id] === q.correctIndex ? acc + 1 : acc),
      0
    );
    const jftScore = calculateJftScaledScore(correct, total);
    const modeLabel =
      selectedSection === 'all'
        ? `Tryout 4 Sesi (${cbtExamStyle === 'exam' ? 'Mode Ujian' : 'Mode Latihan'})`
        : JFT_SECTION_INFO.find((s) => s.id === selectedSection)?.title || 'Latihan Sesi';

    const newRecord: JftAttemptRecord = {
      id: `jft_att_${Date.now()}`,
      date: Date.now(),
      modeLabel,
      correctCount: correct,
      totalQuestions: total,
      jftScore,
    };

    const updatedHistory = [newRecord, ...attemptHistory].slice(0, 12);
    setAttemptHistory(updatedHistory);
    saveStoredJftHistory(updatedHistory);
    setCbtMode('result');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePlayQuestionAudio = async (q: JftLatsolQuestion) => {
    if (isPlayingAudio) {
      stopAudio();
      return;
    }

    setAudioPlayCounts((prev) => ({ ...prev, [q.id]: (prev[q.id] || 0) + 1 }));

    if (q.audioLines && q.audioLines.length > 0) {
      setIsPlayingAudio(true);
      for (let i = 0; i < q.audioLines.length; i++) {
        await new Promise<void>((resolve) => {
          speakJapanese(
            q.audioLines![i].jp,
            audioRate,
            () => setTimeout(resolve, 350),
            q.audioLines![i].reading
          );
        });
      }
      setIsPlayingAudio(false);
    } else {
      setIsPlayingAudio(true);
      speakJapanese(
        q.questionJp,
        audioRate,
        () => setIsPlayingAudio(false),
        q.questionReading
      );
    }
  };

  const currentQuestion = activeQuestions[currentIdx];
  const answeredCount = activeQuestions.filter(
    (q) => userAnswers[q.id] !== undefined
  ).length;
  const flaggedCount = activeQuestions.filter((q) => flaggedQuestions[q.id]).length;

  const examStats = useMemo(() => {
    const total = activeQuestions.length;
    const correct = activeQuestions.reduce(
      (acc, q) => (userAnswers[q.id] === q.correctIndex ? acc + 1 : acc),
      0
    );
    const scaled = calculateJftScaledScore(correct, total);
    const isPass = scaled >= 200;

    const perSection = JFT_SECTION_INFO.map((sec) => {
      const qs = activeQuestions.filter((q) => q.section === sec.id);
      const secCorrect = qs.reduce(
        (acc, q) => (userAnswers[q.id] === q.correctIndex ? acc + 1 : acc),
        0
      );
      return {
        ...sec,
        total: qs.length,
        correct: secCorrect,
      };
    }).filter((s) => s.total > 0);

    return { total, correct, scaled, isPass, perSection };
  }, [activeQuestions, userAnswers]);

  // =========================================================================
  // RENDER MODE A: NATIVE JFT-BASIC CBT UNTUK SEMUA LINK LATSOL
  // (TAMPILAN IDENTIK DENGAN UJIAN RESMI JAPAN FOUNDATION JFT-BASIC — TANPA GOOGLE FORM!)
  // =========================================================================
  if (activePackage) {
    // Loading state while fetching & parsing live form into JFT CBT UI
    if (examLoading) {
      return (
        <div className="w-full max-w-4xl mx-auto rounded-2xl overflow-hidden border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 shadow-lg">
          <div className="bg-[#161616] text-white px-5 py-3 flex items-center justify-between">
            <span className="text-sm font-bold">Test: Japan Foundation Test for Basic Japanese</span>
            <button
              onClick={handleExitPackageExam}
              className="px-3 py-1 rounded-sm bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
            >
              Kembali
            </button>
          </div>
          <div className="bg-[#5e8b1f] h-2 w-full" />
          <div className="p-12 flex flex-col items-center justify-center text-center gap-4">
            <Loader2 className="w-10 h-10 text-[#5e8b1f] animate-spin" />
            <div>
              <h2 className="text-lg font-black text-slate-900 dark:text-slate-100">
                Menyiapkan Ruang Ujian JFT-Basic CBT...
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                Mengonversi soal, gambar ilustrasi, dan audio dari <strong>{activePackage.title}</strong> ke tampilan ujian resmi JFT.
              </p>
            </div>
          </div>
        </div>
      );
    }

    // Error state if custom link cannot be parsed directly (e.g. private form or non-Google Form)
    if (examLoadError || !parsedExam) {
      return (
        <div className="w-full max-w-3xl mx-auto rounded-2xl overflow-hidden border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 shadow-lg">
          <div className="bg-[#161616] text-white px-5 py-3 flex items-center justify-between">
            <span className="text-sm font-bold">JFT-Basic CBT · {activePackage.title}</span>
            <button
              onClick={handleExitPackageExam}
              className="px-3 py-1 rounded-sm bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
            >
              Kembali
            </button>
          </div>
          <div className="bg-[#5e8b1f] h-2 w-full" />
          <div className="p-8 flex flex-col items-center text-center gap-4">
            <AlertCircle className="w-10 h-10 text-amber-500" />
            <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-slate-100">
              Paket Tidak Dapat Dimuat ke Mode CBT Langsung
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-md leading-relaxed">
              {examLoadError || 'Link ini bukan Google Form publik atau memerlukan login akun terlebih dahulu.'}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
              <button
                onClick={() => handleStartPackageExam(activePackage, true)}
                className="px-4 py-2.5 rounded-lg bg-[#5e8b1f] hover:bg-[#4f7719] text-white text-xs font-bold cursor-pointer"
              >
                Coba Muat Ulang
              </button>
              <a
                href={activePackage.url}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-bold flex items-center gap-1.5"
              >
                <span>Buka Link Asli</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <button
                onClick={handleExitPackageExam}
                className="px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Pilih Paket Lain
              </button>
            </div>
          </div>
        </div>
      );
    }

    const activeSection: JftParsedSection =
      parsedExam.sections[activeSecIdx] || parsedExam.sections[0];
    const activeQ: JftParsedQuestion | undefined =
      activeSection?.questions[activeQIdx] || activeSection?.questions[0];

    const totalAnsweredAll = parsedExam.sections.reduce(
      (sum, sec) => sum + sec.questions.filter((q) => Boolean(formAnswers[q.entryId])).length,
      0
    );

    // RESULT SCREEN FOR GOOGLE FORM PACKAGE (100% NATIVE JFT RESULT UI)
    if (examViewMode === 'result' && submitResult) {
      const isPass = (submitResult.scaledScore250 ?? 0) >= 200;
      const hasScore = submitResult.totalPoints !== undefined && submitResult.maxPoints !== undefined;

      return (
        <div className="w-full max-w-6xl mx-auto rounded-lg overflow-hidden border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 shadow-lg flex flex-col">
          {/* Top Black Header */}
          <div className="bg-[#161616] text-white px-5 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs sm:text-sm font-bold">
              <div>Result Summary</div>
              <div className="text-slate-300 font-normal">
                {activePackage.title} ({parsedExam.totalQuestions} Soal)
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleStartPackageExam(activePackage, false)}
                className="px-4 py-2 rounded-sm bg-[#f4df9e] hover:bg-[#edd27b] text-slate-900 text-xs font-bold cursor-pointer"
              >
                Ulangi Ujian
              </button>
              <button
                onClick={handleExitPackageExam}
                className="px-3.5 py-2 rounded-sm bg-white/10 hover:bg-white/20 text-white text-xs font-bold cursor-pointer"
              >
                Daftar Paket
              </button>
            </div>
          </div>
          {/* Olive Green Sub-Bar */}
          <div className="bg-[#5e8b1f] text-white px-5 py-1.5 flex items-center justify-between text-xs font-semibold">
            <span>Test: Japan Foundation Test for Basic Japanese — {activePackage.title}</span>
            <span>Candidate: {candidateName}</span>
          </div>

          <div className="p-5 sm:p-8 flex flex-col gap-6">
            <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-5">
              <div className="flex flex-col gap-1.5">
                {hasScore ? (
                  <>
                    <span
                      className={`text-xs font-extrabold uppercase tracking-wider ${
                        isPass ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      {isPass
                        ? 'MEMENUHI STANDAR KELULUSAN JFT-BASIC A2 (合格)'
                        : 'BELUM MENCAPAI BATAS LULUS 200 POIN'}
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-slate-100 tabular-nums">
                      Skor JFT: {submitResult.scaledScore250} / 250 Poin
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 tabular-nums">
                      Skor Google Form: <strong>{submitResult.totalPoints} / {submitResult.maxPoints}</strong> · Terjawab oleh Anda: {totalAnsweredAll} / {parsedExam.totalQuestions} soal
                    </p>
                  </>
                ) : (
                  <>
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#5e8b1f]">
                      JAWABAN BERHASIL DIKIRIM
                    </span>
                    <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-slate-100">
                      Ujian {activePackage.title} Selesai
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                      {submitResult.message} (Terjawab: {totalAnsweredAll}/{parsedExam.totalQuestions} soal).
                    </p>
                  </>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                {submitResult.viewScoreUrl && (
                  <a
                    href={submitResult.viewScoreUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2.5 rounded-xl bg-[#5e8b1f] hover:bg-[#4e7518] text-white text-xs font-bold flex items-center gap-1.5"
                  >
                    <span>Lihat Halaman Skor Resmi</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>

            {/* Section Completion Summary */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {parsedExam.sections.map((sec, idx) => {
                const ansCnt = sec.questions.filter((q) => Boolean(formAnswers[q.entryId])).length;
                return (
                  <div
                    key={sec.key}
                    className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col gap-1"
                  >
                    <span className="text-[11px] font-bold text-[#5e8b1f]">
                      Sesi {idx + 1} · {sec.jpTitle}
                    </span>
                    <span className="text-xs font-extrabold text-slate-900 dark:text-slate-100">
                      {sec.idTitle}
                    </span>
                    <span className="text-sm font-black tabular-nums text-slate-700 dark:text-slate-200 mt-1">
                      Terjawab {ansCnt}/{sec.questions.length}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Official Answer Review parsed from viewscore */}
            {submitResult.items && submitResult.items.length > 0 && (
              <div className="flex flex-col gap-3">
                <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-slate-100">
                  Kunci Jawaban &amp; Evaluasi Per Nomor
                </h3>
                <div className="flex flex-col gap-2.5">
                  {submitResult.items.map((rev, idx) => (
                    <div
                      key={idx}
                      className={`p-4 rounded-xl border flex flex-col gap-1.5 ${
                        rev.isCorrect === true
                          ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/60'
                          : rev.isCorrect === false
                          ? 'bg-rose-50/40 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/60'
                          : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-slate-800 dark:text-slate-200">
                          Nomor {idx + 1}
                        </span>
                        <span
                          className={`font-extrabold ${
                            rev.isCorrect === true
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : rev.isCorrect === false
                              ? 'text-rose-700 dark:text-rose-400'
                              : 'text-slate-500'
                          }`}
                        >
                          {rev.isCorrect === true
                            ? 'Benar'
                            : rev.isCorrect === false
                            ? 'Salah'
                            : rev.pointsText || 'Terekam'}
                        </span>
                      </div>
                      {rev.title && (
                        <p className="text-xs sm:text-sm font-bold font-jp text-slate-900 dark:text-slate-100 whitespace-pre-line">
                          {rev.title}
                        </p>
                      )}
                      <div className="text-xs text-slate-600 dark:text-slate-300 flex flex-wrap gap-x-4 gap-y-1">
                        <span>
                          <strong>Jawaban Anda:</strong>{' '}
                          <span className="font-jp">{rev.userAnswer}</span>
                        </span>
                        {rev.correctAnswer && (
                          <span className="text-emerald-700 dark:text-emerald-400">
                            <strong>Kunci Benar:</strong>{' '}
                            <span className="font-jp font-bold">{rev.correctAnswer}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      );
    }

    // AUTHENTIC JFT-BASIC TEST SCREEN (EXACT MATCH TO USER'S SCREENSHOT)
    const hasOptionImages = Boolean(activeQ?.options.some((o) => Boolean(o.imageUrl)));
    const hasCustomPrompt = Boolean(activeQ?.title && activeQ.title.trim().length > 0 && !/^(pertanyaan tanpa judul|\d+\.?)$/i.test(activeQ.title.trim()));

    return (
      <div className="w-full max-w-7xl mx-auto rounded-lg overflow-hidden border border-slate-300 dark:border-slate-700 shadow-lg bg-white dark:bg-slate-950 flex flex-col">
        {/* 1. TOP BLACK BAR (Question / Section / Section Time Remaining / Finish Section) */}
        <div className="bg-[#141414] text-white px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-col leading-tight min-w-0">
            <div className="text-sm sm:text-base font-extrabold tabular-nums">
              {`Question: ${activeQ?.numberInSection || 1}`}
            </div>
            <div className="text-xs sm:text-sm text-slate-200 font-semibold truncate">
              Section: {activeSection.enTitle}{' '}
              <span className="text-slate-400 font-jp hidden sm:inline">
                ({activeSection.jpTitle})
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-2 text-white">
              <Clock className="w-5 h-5 text-white shrink-0" />
              <div className="flex flex-col leading-tight">
                <span className="text-[11px] sm:text-xs text-slate-300 font-medium">
                  Section Time Remaining
                </span>
                <span
                  className={`text-sm sm:text-base font-mono font-bold tabular-nums ${
                    secTimeRemaining <= 120 ? 'text-rose-400' : 'text-white'
                  }`}
                >
                  {formatHms(secTimeRemaining)}
                </span>
              </div>
              <button
                onClick={() => setTimerPaused((p) => !p)}
                title={timerPaused ? 'Lanjutkan waktu' : 'Jeda waktu'}
                className="ml-1 p-1 rounded bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                {timerPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleFinishSectionClick}
              disabled={isSubmittingForm}
              className="px-4 sm:px-5 py-2 rounded-sm bg-[#f4df9e] hover:bg-[#edd27b] text-slate-900 text-xs sm:text-sm font-bold shadow-2xs transition-colors cursor-pointer disabled:opacity-60"
            >
              {activeSecIdx < parsedExam.sections.length - 1
                ? 'Finish Section'
                : 'Finish Test'}
            </button>
            <button
              onClick={handleExitPackageExam}
              title="Keluar ke Daftar Paket"
              className="p-2 rounded-sm bg-white/10 hover:bg-rose-600 text-white cursor-pointer transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 2. OLIVE GREEN SUB-HEADER BAR */}
        <div className="bg-[#5e8b1f] text-white px-4 sm:px-6 py-1.5 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-semibold">
          <div className="truncate">
            Test: Japan Foundation Test for Basic Japanese — {activePackage.title}
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <span>Candidate:</span>
            {isEditingCandidate ? (
              <input
                type="text"
                value={candidateName}
                onChange={(e) => setCandidateName(e.target.value)}
                onBlur={() => setIsEditingCandidate(false)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') setIsEditingCandidate(false);
                }}
                autoFocus
                className="px-2 py-0.5 rounded bg-white text-slate-900 text-xs font-bold w-36 focus:outline-hidden"
              />
            ) : (
              <button
                onClick={() => setIsEditingCandidate(true)}
                className="font-bold underline decoration-white/50 hover:decoration-white cursor-pointer flex items-center gap-1"
                title="Klik untuk ubah nama peserta"
              >
                <span>{candidateName}</span>
                <Edit3 className="w-3 h-3 opacity-80" />
              </button>
            )}
          </div>
        </div>

        {/* 3. MAIN SPLIT AREA: LEFT PROGRESS RAIL + QUESTION NUMBER COLUMN + RIGHT WHITE PAPER */}
        <div className="flex flex-col md:flex-row min-h-[620px] bg-white dark:bg-slate-950">
          {/* LEFT NAVIGATION STRIPS (Desktop vertical rails / Mobile top strip) */}
          <div className="flex md:flex-row flex-col border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-800 shrink-0">
            {/* Far-Left Section Progress Rail (Scri... / Co... / List... / Rea...) */}
            <div className="bg-[#f3f4f6] dark:bg-slate-900 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-800 px-2 py-2.5 flex md:flex-col items-center gap-2.5 overflow-x-auto no-scrollbar md:w-[66px]">
              {/* 4 Section Vertical Progress Bars */}
              {parsedExam.sections.map((sec, sIdx) => {
                const isCurSec = sIdx === activeSecIdx;
                const answeredInSec = sec.questions.filter((q) => Boolean(formAnswers[q.entryId])).length;
                const pct = sec.questions.length > 0 ? Math.round((answeredInSec / sec.questions.length) * 100) : 0;

                return (
                  <button
                    key={sec.key}
                    onClick={() => handleSelectSection(sIdx)}
                    title={`${sec.enTitle} (${answeredInSec}/${sec.questions.length})`}
                    className={`flex md:flex-col items-center gap-1.5 px-2 py-1.5 rounded-md cursor-pointer shrink-0 transition-colors ${
                      isCurSec
                        ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-2xs ring-1 ring-[#5e8b1f]/50'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    <span className="text-[11px] font-bold leading-none">{sec.shortLabel}</span>
                    {/* Vertical progress track on desktop */}
                    <div className="hidden md:flex w-2.5 h-16 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden items-end">
                      <div
                        className="w-full bg-[#5e8b1f] transition-all duration-300"
                        style={{ height: `${Math.max(pct, isCurSec ? 14 : 0)}%` }}
                      />
                    </div>
                    <span className="md:hidden text-[10px] font-mono tabular-nums">
                      ({answeredInSec}/{sec.questions.length})
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Adjacent Column: Olive-Green Question Number Tabs with Active Pointer */}
            <div className="bg-white dark:bg-slate-950 p-2 flex md:flex-col gap-1.5 overflow-x-auto md:overflow-y-auto md:max-h-[680px] no-scrollbar md:w-[60px]">
              {activeSection.questions.map((q, qIdx) => {
                const isCurrent = qIdx === activeQIdx;
                const isAnswered = Boolean(formAnswers[q.entryId]);
                const isFlagged = Boolean(formFlags[q.id]);

                return (
                  <button
                    key={q.id}
                    onClick={() => {
                      stopAudio();
                      setActiveQIdx(qIdx);
                    }}
                    style={
                      isCurrent
                        ? { clipPath: 'polygon(0 0, 82% 0, 100% 50%, 82% 100%, 0 100%)' }
                        : undefined
                    }
                    className={`relative h-8 min-w-[38px] md:w-full rounded-sm text-xs font-extrabold tabular-nums flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                      isCurrent
                        ? 'bg-[#5e8b1f] text-white pr-1.5'
                        : isFlagged
                        ? 'bg-amber-400 text-slate-950'
                        : isAnswered
                        ? 'bg-[#5e8b1f]/80 text-white'
                        : 'bg-[#5e8b1f]/20 dark:bg-[#5e8b1f]/30 text-slate-800 dark:text-slate-200 hover:bg-[#5e8b1f]/40'
                    }`}
                    title={`Soal ${q.numberInSection}`}
                  >
                    <span>{q.numberInSection}</span>
                    {isFlagged && !isCurrent && (
                      <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-rose-600" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* RIGHT MAIN CANVAS: CLEAN TEST QUESTION SHEET */}
          <div className="flex-1 p-4 sm:p-8 flex flex-col justify-between gap-6 bg-white dark:bg-slate-950">
            {activeQ ? (
              <>
                <div className="flex flex-col gap-5 max-w-4xl">
                  {/* Light Sky-Blue Instruction Banner (Exact match to screenshot) */}
                  <div className="bg-[#e4f3fc] dark:bg-sky-950/50 px-5 py-3.5 text-slate-900 dark:text-slate-100 text-base sm:text-xl font-medium font-jp leading-relaxed whitespace-pre-line">
                    {hasCustomPrompt
                      ? activeQ.title
                      : activeQ.sectionKey === 'moji_goi'
                      ? 'Look at the illustration and choose the correct word.'
                      : activeQ.sectionKey === 'choukai'
                      ? 'Listen carefully to the audio and choose the correct answer.'
                      : 'Choose the most appropriate answer.'}
                  </div>

                  {/* Additional description from form item if any */}
                  {activeQ.description && (
                    <div className="px-4 py-3 rounded-md bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs sm:text-sm text-slate-700 dark:text-slate-200 whitespace-pre-line leading-relaxed max-w-3xl">
                      {activeQ.description}
                    </div>
                  )}

                  {/* Choukai Audio Player OR Text-Only Listening Notice + Japanese TTS Fallback */}
                  {activeQ.audioDriveIds.length > 0 ? (
                    <div className="p-4 rounded-md bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 flex flex-col gap-2.5 max-w-2xl">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                          <Headphones className="w-4 h-4 text-[#5e8b1f]" />
                          <span>Audio Menyimak (聴解音声)</span>
                        </div>
                        {activeQ.isSharedAudio && (
                          <span className="text-[11px] font-semibold text-[#5e8b1f] dark:text-[#9bd34d]">
                            Audio bersama · lanjutan soal sebelumnya
                          </span>
                        )}
                      </div>
                      {activeQ.audioDriveIds.map((driveId, dIdx) => (
                        <audio
                          key={`${activeQ.id}-${driveId}`}
                          controls
                          preload="metadata"
                          src={`/api/jft-form/audio?id=${encodeURIComponent(driveId)}`}
                          className="w-full h-10"
                        >
                          Browser tidak mendukung pemutar audio {dIdx + 1}.
                        </audio>
                      ))}
                    </div>
                  ) : activeQ.sectionKey === 'choukai' ? (
                    <div className="p-4 rounded-md bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 flex flex-col gap-2.5 max-w-2xl">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="text-xs font-bold text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
                          <Headphones className="w-4 h-4 text-amber-700 dark:text-amber-400" />
                          <span>Sesi Menyimak (聴解) — Kisi-kisi Teks</span>
                        </div>
                        {/[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/.test(
                          `${activeQ.title} ${activeQ.description || ''}`
                        ) && (
                          <button
                            onClick={() =>
                              handlePlayChoukaiTts(
                                `${activeQ.title}\n${activeQ.description || ''}`
                              )
                            }
                            className={`px-3 py-1.5 rounded-sm text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                              isPlayingAudio
                                ? 'bg-rose-600 text-white'
                                : 'bg-[#5e8b1f] hover:bg-[#4e7518] text-white'
                            }`}
                          >
                            {isPlayingAudio ? (
                              <>
                                <Square className="w-3.5 h-3.5" />
                                <span>Hentikan Suara</span>
                              </>
                            ) : (
                              <>
                                <Volume2 className="w-3.5 h-3.5" />
                                <span>Bacakan Teks Jepang</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>
                      <p className="text-xs text-amber-900/90 dark:text-amber-200/90 leading-relaxed whitespace-pre-line">
                        {activeSection.introNote
                          ? activeSection.introNote
                          : 'Pada paket Google Form asli ini, pembuat soal tidak menyertakan file audio MP3 (hanya catatan/gambaran soal dari peserta ujian). Untuk audio MP3 Choukai asli, Anda juga bisa mencoba Paket 4 (GAKUSEI), Paket 6 (HARE), atau Paket 8 (SHIMEMASU).'}
                      </p>
                    </div>
                  ) : null}

                  {/* Stimulus Illustration / Passage Image */}
                  {activeQ.imageUrl && (
                    <div className="flex flex-col items-start gap-1.5">
                      <div className="relative group max-w-2xl">
                        <img
                          src={activeQ.imageUrl}
                          alt={`Ilustrasi soal ${activeQ.numberInSection}`}
                          onClick={() => setZoomImageUrl(activeQ.imageUrl!)}
                          className="max-h-[340px] w-auto object-contain rounded border border-slate-200 dark:border-slate-800 bg-white cursor-zoom-in"
                        />
                        <button
                          onClick={() => setZoomImageUrl(activeQ.imageUrl!)}
                          className="mt-1.5 text-[11px] font-bold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 flex items-center gap-1 cursor-pointer"
                        >
                          <ZoomIn className="w-3.5 h-3.5" />
                          <span>Perbesar Gambar</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Answer Choices (Wide Sharp Rectangular Borders — Matching Screenshot!) */}
                  <div
                    className={
                      hasOptionImages
                        ? 'grid grid-cols-1 sm:grid-cols-3 gap-3.5 max-w-3xl'
                        : 'flex flex-col gap-3 max-w-2xl'
                    }
                  >
                    {activeQ.options.map((opt, optIdx) => {
                      const isPicked = formAnswers[activeQ.entryId] === opt.value;
                      return (
                        <button
                          key={`${opt.value}-${optIdx}`}
                          onClick={() => handleSelectParsedAnswer(activeQ.entryId, opt.value)}
                          className={`border-[1.5px] px-4 py-3 text-left transition-colors cursor-pointer flex ${
                            hasOptionImages
                              ? 'flex-col items-center justify-between gap-2.5 text-center'
                              : 'items-center justify-between gap-3'
                          } ${
                            isPicked
                              ? 'border-[#5e8b1f] bg-[#eef7e1] dark:bg-[#5e8b1f]/25 text-slate-950 dark:text-white ring-2 ring-[#5e8b1f] font-bold'
                              : 'border-slate-800 dark:border-slate-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 hover:bg-sky-50/70 dark:hover:bg-slate-800'
                          }`}
                        >
                          {opt.imageUrl && (
                            <img
                              src={opt.imageUrl}
                              alt={opt.text || `Pilihan ${optIdx + 1}`}
                              className="max-h-40 w-auto object-contain rounded bg-white"
                            />
                          )}
                          <span className="text-base sm:text-lg font-jp leading-snug">
                            {opt.text}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Bottom Prev / Next Bar */}
                <div className="pt-4 mt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 max-w-4xl">
                  <button
                    onClick={() => {
                      stopAudio();
                      setActiveQIdx((i) => Math.max(0, i - 1));
                    }}
                    disabled={activeQIdx === 0}
                    className="px-4 py-2 rounded-sm border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Sebelumnya</span>
                  </button>

                  <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    Total Terjawab: {totalAnsweredAll} / {parsedExam.totalQuestions}
                  </span>

                  {activeQIdx < activeSection.questions.length - 1 ? (
                    <button
                      onClick={() => {
                        stopAudio();
                        setActiveQIdx((i) => Math.min(activeSection.questions.length - 1, i + 1));
                      }}
                      className="px-5 py-2 rounded-sm bg-[#5e8b1f] hover:bg-[#4e7518] text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Berikutnya</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      onClick={handleFinishSectionClick}
                      className="px-5 py-2 rounded-sm bg-[#f4df9e] hover:bg-[#edd27b] text-slate-900 text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>
                        {activeSecIdx < parsedExam.sections.length - 1
                          ? 'Lanjut Sesi Berikutnya'
                          : 'Selesai & Hitung Skor'}
                      </span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </>
            ) : null}
          </div>
        </div>

        {/* Finish Confirmation Modal */}
        {showFinishConfirm && (
          <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-2xs flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 max-w-md w-full p-6 flex flex-col gap-4 shadow-2xl">
              <h3 className="text-lg font-black text-slate-900 dark:text-slate-100">
                Kirim Jawaban &amp; Lihat Skor JFT?
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Anda telah menjawab <strong>{totalAnsweredAll} dari {parsedExam.totalQuestions} soal</strong>. Jawaban akan dikirimkan untuk mendapatkan skor dan kunci pembahasan.
              </p>
              {submitError && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300">
                  {submitError}
                </div>
              )}
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  onClick={() => setShowFinishConfirm(false)}
                  disabled={isSubmittingForm}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  Cek Lagi
                </button>
                <button
                  onClick={handleSubmitPackageExam}
                  disabled={isSubmittingForm}
                  className="px-5 py-2 rounded-xl bg-[#5e8b1f] hover:bg-[#4e7518] text-white text-xs font-extrabold flex items-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {isSubmittingForm && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{isSubmittingForm ? 'Mengirim...' : 'Kirim & Lihat Skor'}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Image Zoom Modal */}
        {zoomImageUrl && (
          <div
            onClick={() => setZoomImageUrl(null)}
            className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4 cursor-zoom-out"
          >
            <img
              src={zoomImageUrl}
              alt="Perbesaran ilustrasi"
              className="max-h-[90vh] max-w-[92vw] object-contain rounded-lg bg-white p-2"
            />
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // RENDER MODE B: LOBBY 9 PAKET LATSOL JFT & SIMULASI CBT BAWAAN
  // =========================================================================
  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col gap-6">
      {/* Header Banner */}
      <div className="bg-[#161616] rounded-3xl overflow-hidden text-white border border-slate-800 flex flex-col">
        <div className="p-5 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex flex-col gap-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300 font-medium">
              <span className="font-bold text-[#a8df58]">国際交流基金日本語基礎テスト</span>
              <span aria-hidden="true">·</span>
              <span>JFT-Basic (A2) CBT</span>
              <span aria-hidden="true">·</span>
              <span>Batas Lulus ≥ 200 / 250 Poin</span>
            </div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-black tracking-tight">
              Simulasi Ujian JFT-Basic (Tanpa Tampilan Google Form)
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Seluruh 9 paket soal dari link Anda langsung dikonversi ke antarmuka ujian resmi JFT-Basic (4 sesi, panel nomor hijau, timer per sesi, gambar &amp; audio terintegrasi).
            </p>
          </div>

          {/* Segmented Tab Switcher */}
          <div className="flex items-center p-1 bg-slate-900 rounded-2xl border border-slate-700 shrink-0 self-start md:self-center">
            <button
              onClick={() => {
                stopAudio();
                setActiveTab('packages');
              }}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 flex items-center gap-2 transition-colors cursor-pointer ${
                activeTab === 'packages'
                  ? 'bg-[#5e8b1f] text-white shadow-xs'
                  : 'text-slate-300 hover:text-white hover:bg-white/10'
              }`}
            >
              <Monitor className="w-4 h-4 shrink-0" />
              <span>9 Paket Latsol CBT ({links.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('cbt')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 flex items-center gap-2 transition-colors cursor-pointer ${
                activeTab === 'cbt'
                  ? 'bg-[#5e8b1f] text-white shadow-xs'
                  : 'text-slate-300 hover:text-white hover:bg-white/10'
              }`}
            >
              <Award className="w-4 h-4 shrink-0" />
              <span>Simulasi Bawaan (24)</span>
            </button>
          </div>
        </div>
        <div className="h-1.5 bg-[#5e8b1f] w-full" />
      </div>

      {/* =================================================================== */}
      {/* TAB 1: DAFTAR 9 PAKET LATSOL LINK (DIBUKA LANGSUNG DALAM MODE JFT)  */}
      {/* =================================================================== */}
      {activeTab === 'packages' && (
        <div className="flex flex-col gap-5">
          {/* Toolbar & Filter */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                <button
                  onClick={() => setLinkFilter('all')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    linkFilter === 'all'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Semua ({links.length})
                </button>
                <button
                  onClick={() => setLinkFilter('pending')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    linkFilter === 'pending'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Belum ({links.length - completedLinkCount})
                </button>
                <button
                  onClick={() => setLinkFilter('completed')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    linkFilter === 'completed'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Selesai ({completedLinkCount})
                </button>
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                Progres Latsol: {completedLinkCount}/{links.length} Paket Selesai
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {links.length < DEFAULT_JFT_LATSOL_LINKS.length && (
                <button
                  onClick={handleRestoreDefaults}
                  className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold cursor-pointer whitespace-nowrap"
                >
                  Pulihkan 9 Paket Default
                </button>
              )}
              <button
                onClick={() => {
                  if (showAddForm && !editingId) {
                    setShowAddForm(false);
                  } else {
                    handleCancelEdit();
                    setShowAddForm(true);
                  }
                }}
                className="px-4 py-2 rounded-xl bg-[#5e8b1f] hover:bg-[#4e7518] text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {showAddForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                <span>{showAddForm ? 'Tutup Form' : 'Tambah Link Latsol'}</span>
              </button>
            </div>
          </div>

          {/* Collapsible Add / Edit Link Form */}
          {showAddForm && (
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-slate-100 mb-3">
                {editingId ? 'Edit Paket Link Latsol JFT' : 'Tambah Paket Link Latsol JFT Baru'}
              </h2>
              <form onSubmit={handleSaveLink} className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    URL / Link Google Form <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={formUrl}
                    onChange={(e) => {
                      setFormUrl(e.target.value);
                      if (formError) setFormError('');
                    }}
                    placeholder="https://forms.gle/..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#5e8b1f]"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    Judul Paket Latsol
                  </label>
                  <input
                    type="text"
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="Contoh: Paket 10 · Tryout JFT"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#5e8b1f]"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    Jenis Platform
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as JftLinkCategory)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-[#5e8b1f] cursor-pointer"
                  >
                    {LINK_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    Catatan / Keterangan Sesi
                  </label>
                  <input
                    type="text"
                    value={formNotes}
                    onChange={(e) => setFormNotes(e.target.value)}
                    placeholder="Tryout 4 Sesi JFT-Basic"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#5e8b1f]"
                  />
                </div>

                {formError && (
                  <div className="md:col-span-2 flex items-start gap-2 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs font-medium">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="md:col-span-2 flex items-center gap-2 pt-1">
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-[#5e8b1f] hover:bg-[#4e7518] text-white text-xs sm:text-sm font-bold flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{editingId ? 'Simpan Perubahan' : 'Simpan Paket'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Grid of Exam Packages */}
          {filteredLinks.length === 0 ? (
            <div className="py-12 px-4 text-center rounded-3xl bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 flex flex-col items-center gap-3">
              <Link2 className="w-8 h-8 text-slate-400" />
              <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
                Belum ada paket pada filter ini
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredLinks.map((item, idx) => {
                const supportsDirectCbt = isGoogleFormLink(item.url);
                return (
                  <div
                    key={item.id}
                    className={`rounded-3xl border p-5 flex flex-col justify-between gap-4 transition-colors ${
                      item.completed
                        ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-900/70'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-[#5e8b1f]'
                    }`}
                  >
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-black text-[#5e8b1f] dark:text-[#9bd34d] tabular-nums">
                            #{idx + 1}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{supportsDirectCbt ? 'Mode JFT CBT' : item.category}</span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={
                              item.completed
                                ? 'font-bold text-emerald-700 dark:text-emerald-400'
                                : 'text-slate-500 dark:text-slate-400'
                            }
                          >
                            {item.completed ? 'Selesai' : 'Siap Ujian'}
                          </span>
                        </div>

                        <button
                          onClick={() => handleToggleComplete(item.id)}
                          title={item.completed ? 'Tandai belum selesai' : 'Tandai selesai'}
                          className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                            item.completed
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-slate-50 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700 hover:text-emerald-600'
                          }`}
                        >
                          {item.completed ? (
                            <CheckCircle2 className="w-4 h-4" />
                          ) : (
                            <Circle className="w-4 h-4" />
                          )}
                        </button>
                      </div>

                      <h3 className="text-base font-black text-slate-900 dark:text-slate-100 leading-snug">
                        {item.title}
                      </h3>

                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {item.notes || 'Tryout JFT-Basic 4 Sesi (Moji/Goi, Kaiwa, Choukai, Dokkai)'}
                      </p>

                      <p className="text-[11px] font-mono text-slate-400 dark:text-slate-500 truncate">
                        {item.url}
                      </p>
                    </div>

                    <div className="flex flex-col gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                      {supportsDirectCbt ? (
                        <button
                          onClick={() => handleStartPackageExam(item)}
                          className="w-full py-2.5 px-4 rounded-xl bg-[#5e8b1f] hover:bg-[#4e7518] text-white text-xs font-extrabold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                        >
                          <Play className="w-3.5 h-3.5" />
                          <span>Mulai Ujian (Tampilan JFT CBT)</span>
                        </button>
                      ) : (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full py-2.5 px-4 rounded-xl bg-[#5e8b1f] hover:bg-[#4e7518] text-white text-xs font-extrabold flex items-center justify-center gap-2 transition-colors"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Buka Link Latsol</span>
                        </a>
                      )}

                      <div className="flex items-center gap-1.5">
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 py-2 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Link Asli</span>
                        </a>

                        <button
                          onClick={() => handleCopyUrl(item.id, item.url)}
                          title="Salin link"
                          className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer transition-colors"
                        >
                          {copiedId === item.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>

                        <button
                          onClick={() => handleEditLink(item)}
                          title="Edit paket"
                          className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer transition-colors"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => handleDeleteLink(item.id)}
                          title="Hapus paket"
                          className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/60 text-slate-500 hover:text-rose-600 dark:text-slate-400 cursor-pointer transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Official Japan Foundation Portal Strip */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#5e8b1f]/15 text-[#5e8b1f] dark:text-[#9bd34d] flex items-center justify-center shrink-0">
                <Globe className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">
                  Portal Resmi Japan Foundation (JFT-Basic &amp; Irodori)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Akses contoh soal sampel resmi dan audio materi Irodori langsung dari situs resmi Jepang.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <a
                href="https://www.jpf.go.jp/jft-basic/e/sample/"
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-bold flex items-center gap-1.5"
              >
                <span>Sample Soal JFT</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://www.irodori.jpf.go.jp/"
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-bold flex items-center gap-1.5"
              >
                <span>Portal Irodori</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 2: SIMULASI CBT BAWAAN (24 SOAL STANDAR JFT-BASIC)              */}
      {/* =================================================================== */}
      {activeTab === 'cbt' && (
        <>
          {/* CBT MENU SCREEN */}
          {cbtMode === 'menu' && (
            <div className="flex flex-col gap-6">
              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                <div className="flex flex-col gap-2 max-w-2xl">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-bold text-[#5e8b1f] dark:text-[#9bd34d]">
                      Simulasi Bawaan
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>24 Soal 4 Sesi Resmi</span>
                    <span aria-hidden="true">·</span>
                    <span>Skala 250 Poin</span>
                  </div>
                  <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-slate-100">
                    Tryout Interaktif JFT-Basic (A2) — Mode Japan Foundation CBT
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Pilih <strong>Mode Ujian Asli</strong> untuk simulasi ujian tanpa bocoran jawaban, atau <strong>Mode Latihan</strong> untuk melihat pembahasan langsung tiap nomor.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    onClick={() => startCbtExam('all', 'exam')}
                    className="px-5 py-3 rounded-2xl bg-[#5e8b1f] hover:bg-[#4e7518] text-white font-bold text-xs sm:text-sm flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Play className="w-4 h-4" />
                    <span>Mulai Mode Ujian Asli (24 Soal)</span>
                  </button>
                  <button
                    onClick={() => startCbtExam('all', 'practice')}
                    className="px-4 py-3 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 font-bold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Mode Latihan Langsung
                  </button>
                </div>
              </div>

              {/* 4 Sections Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {JFT_SECTION_INFO.map((sec) => {
                  const SectionIcon =
                    sec.id === 'moji_goi'
                      ? BookOpen
                      : sec.id === 'kaiwa_hyougen'
                      ? MessageSquare
                      : sec.id === 'choukai'
                      ? Headphones
                      : FileText;

                  return (
                    <div
                      key={sec.id}
                      className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between gap-4"
                    >
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-between">
                          <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center">
                            <SectionIcon className="w-5 h-5" />
                          </div>
                          <span className="text-xs font-bold text-slate-500 dark:text-slate-400 tabular-nums">
                            {sec.targetCount} Soal
                          </span>
                        </div>
                        <p className="text-xs font-jp font-bold text-[#5e8b1f] dark:text-[#9bd34d] mt-1">
                          {sec.jp}
                        </p>
                        <h3 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">
                          {sec.title}
                        </h3>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          {sec.desc}
                        </p>
                      </div>

                      <button
                        onClick={() => startCbtExam(sec.id, 'practice')}
                        className="w-full py-2.5 px-3.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-[#5e8b1f] hover:text-white text-slate-800 dark:text-slate-200 text-xs font-bold flex items-center justify-between transition-colors cursor-pointer"
                      >
                        <span>Latih Sesi Ini</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Attempt History */}
              {attemptHistory.length > 0 && (
                <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 flex flex-col gap-3">
                  <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-slate-100">
                    Riwayat Skor Ujian JFT Anda
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {attemptHistory.slice(0, 6).map((rec) => {
                      const passed = rec.jftScore >= 200;
                      return (
                        <div
                          key={rec.id}
                          className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                              {rec.modeLabel}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                              Benar {rec.correctCount}/{rec.totalQuestions} ·{' '}
                              {new Date(rec.date).toLocaleDateString('id-ID', {
                                day: 'numeric',
                                month: 'short',
                              })}
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <div className="text-base font-black tabular-nums text-slate-900 dark:text-slate-100">
                              {rec.jftScore}/250
                            </div>
                            <div
                              className={`text-[11px] font-bold ${
                                passed
                                  ? 'text-emerald-600 dark:text-emerald-400'
                                  : 'text-amber-600 dark:text-amber-400'
                              }`}
                            >
                              {passed ? 'Lulus (≥200)' : 'Perlu Latihan'}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* CBT ACTIVE QUESTION SCREEN */}
          {cbtMode === 'active' && currentQuestion && (
            <div className="rounded-lg overflow-hidden border border-slate-300 dark:border-slate-700 shadow-lg bg-white dark:bg-slate-950 flex flex-col">
              {/* Top Black CBT Header */}
              <div className="bg-[#141414] text-white px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-col leading-tight min-w-0">
                  <div className="text-sm sm:text-base font-extrabold tabular-nums">
                    Question: {currentIdx + 1} / {activeQuestions.length}
                  </div>
                  <div className="text-xs sm:text-sm text-slate-200 font-semibold truncate">
                    Section: {currentQuestion.sectionLabel} · {currentQuestion.promptType}
                  </div>
                </div>

                <div className="flex items-center gap-2 text-white">
                  <Clock className="w-5 h-5 shrink-0" />
                  <div className="flex flex-col leading-tight">
                    <span className="text-[11px] text-slate-300">Section Time Remaining</span>
                    <span className="text-sm sm:text-base font-mono font-bold tabular-nums">
                      {formatMs(secondsLeft)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => setShowReading((prev) => !prev)}
                    className="px-3 py-1.5 rounded-sm bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
                  >
                    {showReading ? 'Tutup Romaji' : 'Cara Baca'}
                  </button>
                  <button
                    onClick={handleFinishExam}
                    className="px-4 py-2 rounded-sm bg-[#f4df9e] hover:bg-[#edd27b] text-slate-900 text-xs sm:text-sm font-bold cursor-pointer"
                  >
                    Finish Section
                  </button>
                </div>
              </div>

              {/* Olive Green Sub-bar */}
              <div className="bg-[#5e8b1f] text-white px-4 sm:px-6 py-1.5 flex items-center justify-between text-xs sm:text-sm font-semibold">
                <span>
                  Test: Japan Foundation Test for Basic Japanese (
                  {cbtExamStyle === 'exam' ? 'Mode Ujian Asli' : 'Mode Latihan'})
                </span>
                <span>Candidate: {candidateName}</span>
              </div>

              {/* Body Split: Left Question Number Tabs + Main Question Workspace */}
              <div className="flex flex-col md:flex-row">
                <div className="bg-white dark:bg-slate-950 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-800 p-2 flex md:flex-col gap-1.5 overflow-x-auto md:w-[60px] shrink-0">
                  {activeQuestions.map((q, idx) => {
                    const ans = userAnswers[q.id];
                    const isFlagged = flaggedQuestions[q.id];
                    const isCurrent = idx === currentIdx;

                    return (
                      <button
                        key={q.id}
                        onClick={() => {
                          stopAudio();
                          setCurrentIdx(idx);
                        }}
                        style={
                          isCurrent
                            ? { clipPath: 'polygon(0 0, 82% 0, 100% 50%, 82% 100%, 0 100%)' }
                            : undefined
                        }
                        className={`h-8 min-w-[38px] md:w-full rounded-sm text-xs font-extrabold tabular-nums transition-colors cursor-pointer flex items-center justify-center shrink-0 ${
                          isCurrent
                            ? 'bg-[#5e8b1f] text-white pr-1.5'
                            : isFlagged
                            ? 'bg-amber-400 text-slate-950'
                            : ans !== undefined
                            ? 'bg-[#5e8b1f]/80 text-white'
                            : 'bg-[#5e8b1f]/20 dark:bg-[#5e8b1f]/30 text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>

                <div className="flex-1 p-5 sm:p-8 flex flex-col gap-5">
                  <div className="bg-[#e4f3fc] dark:bg-sky-950/50 px-5 py-3.5 text-slate-900 dark:text-slate-100 flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base sm:text-lg font-bold font-jp whitespace-pre-line leading-relaxed">
                        {currentQuestion.questionJp}
                      </h3>
                      {showReading && currentQuestion.questionReading && (
                        <p className="text-xs text-sky-700 dark:text-sky-300 mt-1">
                          {currentQuestion.questionReading}
                        </p>
                      )}
                    </div>
                    {currentQuestion.section !== 'choukai' && (
                      <button
                        onClick={() => handlePlayQuestionAudio(currentQuestion)}
                        title="Dengarkan soal"
                        className="p-2 rounded-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 shrink-0 cursor-pointer"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* Helper buttons */}
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      onClick={() => handleToggleFlag(currentQuestion.id)}
                      className={`px-3 py-1.5 rounded-sm border text-xs font-medium flex items-center gap-1.5 cursor-pointer ${
                        flaggedQuestions[currentQuestion.id]
                          ? 'bg-amber-100 border-amber-500 text-amber-900'
                          : 'bg-white dark:bg-slate-900 border-slate-400 dark:border-slate-600 text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      <Flag className="w-3.5 h-3.5" />
                      <span>
                        {flaggedQuestions[currentQuestion.id]
                          ? 'Ditandai Ragu (見直す)'
                          : 'Tandai Ragu-ragu'}
                      </span>
                    </button>
                    <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      Terjawab: {answeredCount}/{activeQuestions.length} · Ragu: {flaggedCount}
                    </span>
                  </div>

                  {/* Audio Box for Choukai */}
                  {currentQuestion.audioLines && currentQuestion.audioLines.length > 0 && (
                    <div className="p-4 rounded-md bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 flex flex-col gap-3">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <button
                            onClick={() => handlePlayQuestionAudio(currentQuestion)}
                            className={`px-4 py-2 rounded-sm text-xs font-bold flex items-center gap-2 cursor-pointer transition-colors ${
                              isPlayingAudio
                                ? 'bg-rose-600 text-white'
                                : 'bg-[#5e8b1f] hover:bg-[#4e7518] text-white'
                            }`}
                          >
                            {isPlayingAudio ? (
                              <>
                                <Square className="w-3.5 h-3.5" />
                                <span>Hentikan Audio</span>
                              </>
                            ) : (
                              <>
                                <Volume2 className="w-4 h-4" />
                                <span>Putar Audio (音声再生)</span>
                              </>
                            )}
                          </button>

                          <button
                            onClick={() =>
                              setAudioRate((r) => (r === 0.75 ? 0.95 : 0.75))
                            }
                            className="px-3 py-2 rounded-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer tabular-nums"
                          >
                            {audioRate}x
                          </button>

                          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                            Diputar: {audioPlayCounts[currentQuestion.id] || 0}x
                          </span>
                        </div>

                        {cbtExamStyle === 'practice' && (
                          <button
                            onClick={() =>
                              setRevealedScripts((prev) => ({
                                ...prev,
                                [currentQuestion.id]: !prev[currentQuestion.id],
                              }))
                            }
                            className="text-xs font-bold text-[#5e8b1f] hover:underline cursor-pointer"
                          >
                            {revealedScripts[currentQuestion.id]
                              ? 'Sembunyikan Naskah'
                              : 'Lihat Naskah Audio'}
                          </button>
                        )}
                      </div>

                      {cbtExamStyle === 'practice' &&
                        revealedScripts[currentQuestion.id] && (
                          <div className="pt-3 border-t border-slate-200 dark:border-slate-700 flex flex-col gap-2">
                            {currentQuestion.audioLines.map((line, i) => (
                              <div key={i} className="text-xs flex flex-col gap-0.5">
                                <div className="font-bold text-slate-900 dark:text-slate-100 font-jp">
                                  <span className="text-[#5e8b1f] mr-1.5">[{line.speaker}]</span>
                                  {line.jp}
                                </div>
                                <div className="text-slate-500 dark:text-slate-400">
                                  {line.reading} — {line.id}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                    </div>
                  )}

                  {/* Passage & Choices */}
                  <div
                    className={`grid grid-cols-1 ${
                      currentQuestion.passageJp ? 'md:grid-cols-2 gap-6' : 'gap-5'
                    }`}
                  >
                    {currentQuestion.passageJp && (
                      <div className="p-5 rounded-md bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 flex flex-col gap-2.5">
                        {currentQuestion.passageTitle && (
                          <div className="text-xs font-extrabold text-[#5e8b1f] border-b border-slate-200 dark:border-slate-700 pb-2">
                            {currentQuestion.passageTitle}
                          </div>
                        )}
                        <p className="text-sm sm:text-base font-jp font-bold text-slate-900 dark:text-slate-100 whitespace-pre-line leading-relaxed">
                          {currentQuestion.passageJp}
                        </p>
                        {showReading && currentQuestion.passageReading && (
                          <p className="text-xs text-sky-700 dark:text-sky-400 pt-2 border-t border-slate-200 dark:border-slate-700">
                            {currentQuestion.passageReading}
                          </p>
                        )}
                      </div>
                    )}

                    <div className="flex flex-col gap-3 max-w-2xl">
                      {currentQuestion.options.map((opt, oIdx) => {
                        const userPick = userAnswers[currentQuestion.id];
                        const isPicked = userPick === oIdx;
                        const revealCheck =
                          cbtExamStyle === 'practice' && userPick !== undefined;
                        const isCorrectOpt = oIdx === currentQuestion.correctIndex;

                        let boxStyle =
                          'bg-white dark:bg-slate-900 border-slate-800 dark:border-slate-500 hover:bg-sky-50/70 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100';

                        if (revealCheck) {
                          if (isCorrectOpt) {
                            boxStyle =
                              'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-600 text-emerald-950 dark:text-emerald-100';
                          } else if (isPicked && !isCorrectOpt) {
                            boxStyle =
                              'bg-rose-50 dark:bg-rose-950/40 border-rose-600 text-rose-950 dark:text-rose-100';
                          }
                        } else if (isPicked) {
                          boxStyle =
                            'bg-[#eef7e1] dark:bg-[#5e8b1f]/25 border-[#5e8b1f] text-slate-950 dark:text-white ring-2 ring-[#5e8b1f] font-bold';
                        }

                        return (
                          <button
                            key={opt.label}
                            onClick={() => handleSelectOption(currentQuestion.id, oIdx)}
                            className={`w-full px-4 py-3 border-[1.5px] text-left transition-colors cursor-pointer flex items-center justify-between gap-3 ${boxStyle}`}
                          >
                            <div className="min-w-0">
                              <div className="text-sm sm:text-base font-jp">{opt.jp}</div>
                              {(showReading || revealCheck) && opt.reading && (
                                <div className="text-xs opacity-80 mt-0.5">
                                  {opt.reading}
                                  {revealCheck && opt.id ? ` · ${opt.id}` : ''}
                                </div>
                              )}
                            </div>

                            {revealCheck && isCorrectOpt && (
                              <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300 shrink-0">
                                Benar
                              </span>
                            )}
                            {revealCheck && isPicked && !isCorrectOpt && (
                              <span className="text-xs font-bold text-rose-700 dark:text-rose-300 shrink-0">
                                Salah
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Practice Mode Explanation */}
                  {cbtExamStyle === 'practice' &&
                    userAnswers[currentQuestion.id] !== undefined && (
                      <div className="p-4 rounded-md bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex flex-col gap-1.5">
                        <div className="text-xs font-extrabold text-slate-900 dark:text-slate-100">
                          Pembahasan &amp; Arti
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300">
                          <strong>Arti:</strong> {currentQuestion.questionId}
                        </p>
                        <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                          {currentQuestion.explanation}
                        </p>
                      </div>
                    )}

                  {/* Bottom Prev / Next */}
                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
                    <button
                      onClick={() => {
                        stopAudio();
                        setCurrentIdx((i) => Math.max(0, i - 1));
                      }}
                      disabled={currentIdx === 0}
                      className="px-4 py-2 rounded-sm border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 disabled:opacity-40 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>Sebelumnya</span>
                    </button>

                    {currentIdx < activeQuestions.length - 1 ? (
                      <button
                        onClick={() => {
                          stopAudio();
                          setCurrentIdx((i) =>
                            Math.min(activeQuestions.length - 1, i + 1)
                          );
                        }}
                        className="px-5 py-2 rounded-sm bg-[#5e8b1f] hover:bg-[#4e7518] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>Berikutnya</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        onClick={handleFinishExam}
                        className="px-5 py-2 rounded-sm bg-[#f4df9e] hover:bg-[#edd27b] text-slate-900 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Award className="w-4 h-4" />
                        <span>Finish &amp; Hitung Skor</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* CBT RESULT SCREEN */}
          {cbtMode === 'result' && (
            <div className="flex flex-col gap-6">
              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 flex flex-col gap-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 pb-5 border-b border-slate-100 dark:border-slate-800">
                  <div>
                    <span
                      className={`text-xs font-extrabold ${
                        examStats.isPass
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-amber-600 dark:text-amber-400'
                      }`}
                    >
                      {examStats.isPass
                        ? 'MEMENUHI STANDAR KELULUSAN JFT-BASIC A2 (合格)'
                        : 'BELUM MENCAPAI BATAS LULUS (200 POIN)'}
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-slate-100 mt-1 tabular-nums">
                      Skor JFT-Basic: {examStats.scaled} / 250 Poin
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 tabular-nums">
                      Jawaban benar: {examStats.correct} dari {examStats.total} soal (
                      {Math.round(
                        (examStats.correct / Math.max(1, examStats.total)) * 100
                      )}
                      %)
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      onClick={() => startCbtExam(selectedSection, cbtExamStyle)}
                      className="px-4 py-2.5 rounded-xl bg-[#5e8b1f] hover:bg-[#4e7518] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Ulangi Paket Ini</span>
                    </button>
                    <button
                      onClick={() => setCbtMode('menu')}
                      className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold cursor-pointer"
                    >
                      Pilih Sesi Lain
                    </button>
                  </div>
                </div>

                {/* Per Section Breakdown */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  {examStats.perSection.map((sec) => {
                    const pct = Math.round((sec.correct / sec.total) * 100);
                    return (
                      <div
                        key={sec.id}
                        className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 flex flex-col gap-1.5"
                      >
                        <span className="text-xs font-jp font-bold text-[#5e8b1f] dark:text-[#9bd34d]">
                          {sec.jp}
                        </span>
                        <span className="text-sm font-extrabold text-slate-900 dark:text-slate-100">
                          {sec.title}
                        </span>
                        <div className="text-lg font-black tabular-nums text-slate-900 dark:text-slate-100 mt-1">
                          {sec.correct}/{sec.total} ({pct}%)
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Pembahasan Lengkap Semua Nomor */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col gap-4">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                  Kunci Jawaban &amp; Pembahasan Lengkap
                </h3>
                <div className="flex flex-col gap-3">
                  {activeQuestions.map((q, idx) => {
                    const pick = userAnswers[q.id];
                    const isCorrect = pick === q.correctIndex;
                    const correctOpt = q.options[q.correctIndex];
                    return (
                      <div
                        key={q.id}
                        className={`p-4 rounded-2xl border flex flex-col gap-2 ${
                          isCorrect
                            ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/60'
                            : 'bg-rose-50/40 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/60'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-bold text-slate-700 dark:text-slate-200">
                            No. {idx + 1} · {q.sectionLabel}
                          </span>
                          <span
                            className={`font-extrabold ${
                              isCorrect
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-rose-700 dark:text-rose-400'
                            }`}
                          >
                            {isCorrect
                              ? 'Benar'
                              : pick === undefined
                              ? 'Tidak Dijawab'
                              : `Salah (Pilihan: ${q.options[pick]?.label})`}
                          </span>
                        </div>
                        <p className="text-sm font-bold font-jp text-slate-900 dark:text-slate-100 whitespace-pre-line">
                          {q.questionJp}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-300">
                          <strong>Jawaban Benar ({correctOpt.label}):</strong>{' '}
                          <span className="font-jp font-bold">{correctOpt.jp}</span> (
                          {correctOpt.reading} · {correctOpt.id})
                        </p>
                        <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                          {q.explanation}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
