import React, { useState, useEffect, useMemo } from 'react';
import { Navbar } from './components/Navbar';
import { CategorySelector } from './components/CategorySelector';
import { ModeSelector } from './components/ModeSelector';
import { FlashcardView } from './components/FlashcardView';
import { CharacterChart } from './components/CharacterChart';
import { QuizView } from './components/QuizView';
import { WritingCanvas } from './components/WritingCanvas';
import { CustomCardModal } from './components/CustomCardModal';
import { VocabGroupView } from './components/VocabGroupView';
import { ParticlesView } from './components/ParticlesView';
import { ConjugationView } from './components/ConjugationView';
import { MinnaView } from './components/MinnaView';
import { TobiraView } from './components/TobiraView';
import { QuartetView } from './components/QuartetView';
import { ShinKanzenView } from './components/ShinKanzenView';
import { SouMatomeView } from './components/SouMatomeView';
import { TryJlptView } from './components/TryJlptView';
import { IrodoriView } from './components/IrodoriView';
import { SSWView } from './components/SSWView';
import { DokkaiView } from './components/DokkaiView';
import { ChoukaiView } from './components/ChoukaiView';
import { JftLatsolView } from './components/JftLatsolView';
import { AdvancedGrammarView } from './components/AdvancedGrammarView';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import { HomePortalView } from './components/HomePortalView';
import { RoadmapModal } from './components/RoadmapModal';
import { DeviceSimulator, DevicePreviewMode, DeviceOrientation } from './components/DeviceSimulator';
import { AnimeBackground } from './components/AnimeBackground';
import {
  MainCategory,
  StudyMode,
  CardItem,
  UserItemProgress,
  UserStats,
  LevelFilterOption,
} from './types';
import {
  hiraganaData,
  katakanaData,
  kanjiData,
  vocabData,
  phrasesData,
  particlesCardItems,
  conjugationCardItems,
  minnaCardItems,
  tobiraCardItems,
  quartetCardItems,
  shinKanzenCardItems,
  souMatomeCardItems,
  tryJlptCardItems,
  irodoriCardItems,
  sswCardItems,
  dokkaiN1Data,
  choukaiN1Data,
  getCardsByCategory,
  getAllBuiltInCards,
} from './data';
import { jftLatsolQuestions } from './data/jftLatsolData';
import {
  getStoredProgress,
  saveStoredProgress,
  getStoredStats,
  updateStoredStats,
  getStoredCustomCards,
  saveStoredCustomCards,
} from './utils/storage';
import { registerReadings } from './utils/audio';

export default function App() {
  const [activeCategory, setActiveCategory] = useState<MainCategory>(() => {
    const saved = localStorage.getItem('nihongo_active_category');
    return (saved as MainCategory) || 'home';
  });
  const [studyMode, setStudyMode] = useState<StudyMode>(() => {
    const savedMode = localStorage.getItem('nihongo_study_mode');
    if (savedMode) return savedMode as StudyMode;
    return 'chart';
  });
  const [speechRate, setSpeechRate] = useState<number>(0.9);
  const [isRoadmapModalOpen, setIsRoadmapModalOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const appliedAnimeTheme = localStorage.getItem('nihongo_anime_theme_v1_applied');
    if (!appliedAnimeTheme) {
      return true;
    }
    const saved = localStorage.getItem('nihongo_night_mode');
    if (saved !== null) {
      return saved === 'true';
    }
    return typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  });
  const [animeBgEnabled, setAnimeBgEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem('nihongo_anime_bg_enabled');
    return saved !== null ? saved === 'true' : true;
  });

  useEffect(() => {
    localStorage.setItem('nihongo_anime_theme_v1_applied', 'true');
  }, []);

  useEffect(() => {
    localStorage.setItem('nihongo_anime_bg_enabled', String(animeBgEnabled));
  }, [animeBgEnabled]);

  useEffect(() => {
    localStorage.setItem('nihongo_night_mode', String(isDarkMode));
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      document.body.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.body.classList.remove('dark');
    }
  }, [isDarkMode]);

  const handleToggleDarkMode = () => {
    setIsDarkMode((prev) => !prev);
  };

  const handleToggleAnimeBg = () => {
    setAnimeBgEnabled((prev) => !prev);
  };

  useEffect(() => {
    localStorage.setItem('nihongo_active_category', activeCategory);
    if (activeCategory !== 'home' && activeCategory !== 'search') {
      localStorage.setItem('nihongo_last_active_category', activeCategory);
    }
  }, [activeCategory]);

  useEffect(() => {
    localStorage.setItem('nihongo_study_mode', studyMode);
  }, [studyMode]);

  // Persistence States
  const [customCards, setCustomCards] = useState<CardItem[]>([]);
  const [progress, setProgress] = useState<Record<string, UserItemProgress>>({});
  const [stats, setStats] = useState<UserStats>(getStoredStats());

  // Modal & Navigation States
  const [isAddCustomOpen, setIsAddCustomOpen] = useState(false);
  const [isGlobalSearchOpen, setIsGlobalSearchOpen] = useState(false);
  const [devicePreview, setDevicePreview] = useState<DevicePreviewMode>('desktop');
  const [deviceOrientation, setDeviceOrientation] = useState<DeviceOrientation>('portrait');
  const [initialSearchCardId, setInitialSearchCardId] = useState<string | undefined>(undefined);
  const [writingTargetCard, setWritingTargetCard] = useState<CardItem | null>(null);
  const [vocabGroupTarget, setVocabGroupTarget] = useState<{
    subCategory: string;
    level: LevelFilterOption;
  } | null>(null);
  const [quizGroupTarget, setQuizGroupTarget] = useState<{
    subCategory: string;
    level: LevelFilterOption;
  } | null>(null);

  const handleSelectCardFromSearch = (card: CardItem, category: string) => {
    // Determine which main category this card belongs to
    let targetCat: MainCategory = 'vocab';
    if (card.id.startsWith('h_')) {
      targetCat = 'hiragana';
    } else if (card.id.startsWith('k_')) {
      targetCat = 'katakana';
    } else if (card.id.startsWith('kanji_')) {
      targetCat = 'kanji';
    } else if (card.id.startsWith('grammar_') || card.id.startsWith('p_') || card.subCategory === 'particles') {
      if (card.subCategory === 'particles') {
        targetCat = 'particles';
      } else {
        targetCat = 'phrases';
      }
    } else if (card.id.startsWith('conjugation_') || card.subCategory === 'conjugation') {
      targetCat = 'conjugation';
    } else {
      // It's Minna, Tobira, Quartet, Shin Kanzen, Sou-matome, Try, Irodori, SSW, or custom
      const sub = card.subCategory || '';
      if (card.id.startsWith('minna_') || sub.startsWith('bab_')) {
        targetCat = 'minna';
      } else if (card.id.startsWith('tobira_') || sub.startsWith('tobira_')) {
        targetCat = 'tobira';
      } else if (card.id.startsWith('quartet_') || sub.startsWith('quartet_')) {
        targetCat = 'quartet';
      } else if (card.id.startsWith('shinkanzen_') || sub.startsWith('shinkanzen_')) {
        targetCat = 'shinkanzen';
      } else if (card.id.startsWith('soumatome_') || sub.startsWith('soumatome_')) {
        targetCat = 'soumatome';
      } else if (card.id.startsWith('try_') || sub.startsWith('try_')) {
        targetCat = 'tryjlpt';
      } else if (card.id.startsWith('irodori_') || sub.startsWith('irodori_')) {
        targetCat = 'irodori';
      } else if (card.id.startsWith('ssw_') || sub.startsWith('ssw_')) {
        targetCat = 'ssw';
      } else if (card.id.startsWith('custom_')) {
        targetCat = 'custom';
      } else {
        targetCat = 'vocab';
      }
    }

    // Set the category and active mode to flashcard
    setActiveCategory(targetCat);
    setStudyMode('flashcard');
    setVocabGroupTarget({ subCategory: card.subCategory || 'all', level: card.level || 'all' });
    setInitialSearchCardId(card.id);
  };

  // Initialize data from localStorage on mount
  useEffect(() => {
    setCustomCards(getStoredCustomCards());
    setProgress(getStoredProgress());
    setStats(getStoredStats());
    try {
      const allCards = getAllBuiltInCards();
      registerReadings(allCards);
    } catch {
      // ignore
    }
  }, []);

  // Update progress helper
  const handleUpdateProgress = (id: string, status: 'new' | 'learning' | 'mastered') => {
    const prev = progress[id] || {
      id,
      status: 'new',
      reviewCount: 0,
      correctCount: 0,
      isFavorite: false,
    };

    const isNowMastered = status === 'mastered' && prev.status !== 'mastered';
    const updatedProg: Record<string, UserItemProgress> = {
      ...progress,
      [id]: {
        ...prev,
        status,
        reviewCount: prev.reviewCount + 1,
        lastStudied: Date.now(),
        correctCount: status === 'mastered' ? prev.correctCount + 1 : prev.correctCount,
      },
    };

    setProgress(updatedProg);
    saveStoredProgress(updatedProg);

    // Update stats
    updateStoredStats((s) => {
      const nextStats: UserStats = {
        ...s,
        totalCardsReviewed: s.totalCardsReviewed + 1,
        masteredCount: isNowMastered ? s.masteredCount + 1 : s.masteredCount,
      };
      setStats(nextStats);
      return nextStats;
    });
  };

  // Toggle favorite
  const handleToggleFavorite = (id: string) => {
    const prev = progress[id] || {
      id,
      status: 'new',
      reviewCount: 0,
      correctCount: 0,
      isFavorite: false,
    };

    const updatedProg: Record<string, UserItemProgress> = {
      ...progress,
      [id]: {
        ...prev,
        isFavorite: !prev.isFavorite,
      },
    };

    setProgress(updatedProg);
    saveStoredProgress(updatedProg);
  };

  // Add custom card
  const handleAddCustomCard = (newCard: CardItem) => {
    const updated = [newCard, ...customCards];
    setCustomCards(updated);
    saveStoredCustomCards(updated);
    setIsAddCustomOpen(false);
    setActiveCategory('custom');
  };

  // Delete custom card
  const handleDeleteCustomCard = (id: string) => {
    const updated = customCards.filter((c) => c.id !== id);
    setCustomCards(updated);
    saveStoredCustomCards(updated);
  };

  // Reset progress
  const handleResetProgress = () => {
    setProgress({});
    saveStoredProgress({});
    const initialStats: UserStats = {
      streakDays: 1,
      lastStudyDate: new Date().toISOString().split('T')[0],
      totalCardsReviewed: 0,
      quizCompleted: 0,
      masteredCount: 0,
    };
    setStats(initialStats);
    updateStoredStats(() => initialStats);
  };

  // Quiz completion handler
  const handleCompleteQuiz = (correctCount: number, total: number) => {
    updateStoredStats((s) => {
      const next = {
        ...s,
        quizCompleted: s.quizCompleted + 1,
        totalCardsReviewed: s.totalCardsReviewed + total,
      };
      setStats(next);
      return next;
    });
  };

  // Toggle speech rate (Normal 0.9x / Slow 0.75x)
  const handleToggleSpeechRate = () => {
    setSpeechRate((prev) => (prev === 0.9 ? 0.75 : 0.9));
  };

  // Switch to writing practice from Chart
  const handlePracticeWriting = (item: CardItem) => {
    setWritingTargetCard(item);
    setStudyMode('writing');
  };

  // Get current active cards
  const currentCategoryCards = useMemo(() => {
    return getCardsByCategory(activeCategory, customCards);
  }, [activeCategory, customCards]);

  // All cards combined
  const allCardsCombined = useMemo(() => {
    return [...getAllBuiltInCards(), ...customCards];
  }, [customCards]);

  // Counts for categories
  const categoryCounts: Record<MainCategory, number> = useMemo(() => {
    return {
      home: 0,
      search: allCardsCombined.length,
      minna: minnaCardItems.length,
      tobira: tobiraCardItems.length,
      quartet: quartetCardItems.length,
      shinkanzen: shinKanzenCardItems.length,
      soumatome: souMatomeCardItems.length,
      tryjlpt: tryJlptCardItems.length,
      irodori: irodoriCardItems.length,
      ssw: sswCardItems.length,
      jft_latsol: jftLatsolQuestions.length,
      kanji: kanjiData.length,
      vocab: vocabData.length,
      phrases: phrasesData.length,
      dokkai: dokkaiN1Data.length,
      choukai: choukaiN1Data.length,
      particles: particlesCardItems.length,
      conjugation: conjugationCardItems.length,
      hiragana: hiraganaData.length,
      katakana: katakanaData.length,
      custom: customCards.length,
    };
  }, [allCardsCombined.length, customCards.length]);

  // Show chart option for Minna, Phrases/Advanced Grammar, Tobira, Quartet, Shin Kanzen, Sou-matome, Try JLPT, Irodori, SSW, Vocabulary Groups, Kana, Particles, and Conjugation
  const showChartOption =
    activeCategory === 'phrases' ||
    activeCategory === 'minna' ||
    activeCategory === 'tobira' ||
    activeCategory === 'quartet' ||
    activeCategory === 'shinkanzen' ||
    activeCategory === 'soumatome' ||
    activeCategory === 'tryjlpt' ||
    activeCategory === 'irodori' ||
    activeCategory === 'ssw' ||
    activeCategory === 'jft_latsol' ||
    activeCategory === 'vocab' ||
    activeCategory === 'hiragana' ||
    activeCategory === 'katakana' ||
    activeCategory === 'particles' ||
    activeCategory === 'conjugation';

  // If user is on chart mode and switches to a category without chart, fallback to flashcard
  useEffect(() => {
    if (studyMode === 'chart' && !showChartOption) {
      setStudyMode('flashcard');
    }
  }, [activeCategory, showChartOption, studyMode]);

  // If user is on writing mode and switches to a category other than kanji, hiragana, katakana, fallback to flashcard
  useEffect(() => {
    if (studyMode === 'writing' && activeCategory !== 'kanji' && activeCategory !== 'hiragana' && activeCategory !== 'katakana') {
      setStudyMode('flashcard');
    }
  }, [activeCategory, studyMode]);

  // Scroll to top whenever category or study mode changes so the view is fresh and never scrolled under header
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [activeCategory, studyMode]);

  return (
    <DeviceSimulator
      device={devicePreview}
      orientation={deviceOrientation}
      onChangeDevice={setDevicePreview}
      onToggleOrientation={() =>
        setDeviceOrientation((prev) => (prev === 'portrait' ? 'landscape' : 'portrait'))
      }
      isDarkMode={isDarkMode}
    >
      <div
        className={`relative min-h-screen flex flex-col ${
          isDarkMode ? 'dark text-slate-100' : 'text-slate-800'
        } ${
          animeBgEnabled
            ? 'bg-transparent'
            : isDarkMode
            ? 'bg-slate-950'
            : 'bg-[#faf9f6]'
        } selection:bg-red-600 selection:text-white transition-colors duration-200`}
      >
        {/* Full-screen Animated Crimson Anime Background */}
        <AnimeBackground enabled={animeBgEnabled} isDarkMode={isDarkMode} />

        {/* Top Navigation */}
        <Navbar
          onOpenAddCustom={() => setIsAddCustomOpen(true)}
          onOpenGlobalSearch={() => setActiveCategory('search')}
          devicePreview={devicePreview}
          onSelectDevicePreview={(mode) => setDevicePreview(mode)}
          onToggleRotate={() =>
            setDeviceOrientation((prev) => (prev === 'portrait' ? 'landscape' : 'portrait'))
          }
          orientation={deviceOrientation}
          speechRate={speechRate}
          onToggleSpeechRate={handleToggleSpeechRate}
          onSelectSpeechRate={(rate) => setSpeechRate(rate)}
          onGoHome={() => setActiveCategory('home')}
          isHomeActive={activeCategory === 'home'}
          isDarkMode={isDarkMode}
          onToggleDarkMode={handleToggleDarkMode}
          animeBgEnabled={animeBgEnabled}
          onToggleAnimeBg={handleToggleAnimeBg}
        />

      {/* Main Container */}
      <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 py-3 sm:py-6 flex flex-col gap-3.5 sm:gap-6">
        {/* Category Selector Bar - Only shown when inside lessons */}
        {activeCategory !== 'home' && (
          <section aria-label="Pilihan Kategori Belajar">
            <CategorySelector
              activeCategory={activeCategory}
              onSelectCategory={(cat) => {
                setActiveCategory(cat);
                setWritingTargetCard(null);
                setVocabGroupTarget(null);
                setQuizGroupTarget(null);
                setInitialSearchCardId(undefined);
                if (
                  cat === 'phrases' ||
                  cat === 'minna' ||
                  cat === 'tobira' ||
                  cat === 'quartet' ||
                  cat === 'shinkanzen' ||
                  cat === 'soumatome' ||
                  cat === 'tryjlpt' ||
                  cat === 'irodori' ||
                  cat === 'ssw' ||
                  cat === 'jft_latsol' ||
                  cat === 'particles' ||
                  cat === 'conjugation' ||
                  cat === 'dokkai' ||
                  cat === 'choukai'
                ) {
                  setStudyMode('chart');
                } else if (cat !== 'home') {
                  setStudyMode('flashcard');
                }
              }}
              counts={categoryCounts}
              onOpenAddCustom={() => setIsAddCustomOpen(true)}
              isRoadmapOpen={isRoadmapModalOpen}
              setIsRoadmapOpen={setIsRoadmapModalOpen}
            />
          </section>
        )}

        {/* Mode Selector (Flashcard, Chart/Kelompok, Quiz, Writing) - Hidden on Home & Fullscreen views */}
        {activeCategory !== 'home' && activeCategory !== 'dokkai' && activeCategory !== 'choukai' && activeCategory !== 'jft_latsol' && activeCategory !== 'search' && (
          <section aria-label="Pilihan Mode Belajar">
            <ModeSelector
              currentMode={studyMode}
              onSelectMode={setStudyMode}
              showChartOption={showChartOption}
              activeCategory={activeCategory}
            />
          </section>
        )}

        {/* Dynamic Study Content View */}
        <div className="flex-1 py-1 sm:py-2">
          {activeCategory === 'home' && (
            <HomePortalView
              onSelectCategory={(cat) => {
                setActiveCategory(cat);
                setWritingTargetCard(null);
                setVocabGroupTarget(null);
                setQuizGroupTarget(null);
                setInitialSearchCardId(undefined);
                if (
                  cat === 'phrases' ||
                  cat === 'minna' ||
                  cat === 'tobira' ||
                  cat === 'quartet' ||
                  cat === 'shinkanzen' ||
                  cat === 'soumatome' ||
                  cat === 'tryjlpt' ||
                  cat === 'irodori' ||
                  cat === 'ssw' ||
                  cat === 'jft_latsol' ||
                  cat === 'particles' ||
                  cat === 'conjugation' ||
                  cat === 'dokkai' ||
                  cat === 'choukai'
                ) {
                  setStudyMode('chart');
                } else {
                  setStudyMode('flashcard');
                }
              }}
              onStartPractice={(cat, mode, subCat) => {
                setActiveCategory(cat);
                setStudyMode(mode);
                if (subCat) {
                  setVocabGroupTarget({ subCategory: subCat, level: 'all' });
                }
              }}
              speechRate={speechRate}
              stats={stats}
              onOpenGlobalSearch={() => setActiveCategory('search')}
              onOpenRoadmapModal={() => setIsRoadmapModalOpen(true)}
              onPracticeWriting={handlePracticeWriting}
            />
          )}

          {activeCategory === 'search' && (
            <GlobalSearchModal
              isInline={true}
              allCards={allCardsCombined}
              speechRate={speechRate}
              onSelectCard={handleSelectCardFromSearch}
            />
          )}

          {activeCategory === 'dokkai' && (
            <DokkaiView speechRate={speechRate} />
          )}

          {activeCategory === 'choukai' && (
            <ChoukaiView speechRate={speechRate} />
          )}

          {activeCategory === 'jft_latsol' && (
            <JftLatsolView speechRate={speechRate} />
          )}

          {activeCategory !== 'home' && activeCategory !== 'search' && activeCategory !== 'dokkai' && activeCategory !== 'choukai' && activeCategory !== 'jft_latsol' && studyMode === 'flashcard' && (
            <FlashcardView
              key={`flashcard-${activeCategory}-${vocabGroupTarget?.subCategory || 'all'}-${vocabGroupTarget?.level || 'all'}-${initialSearchCardId || 'none'}`}
              cards={currentCategoryCards}
              progress={progress}
              onUpdateProgress={handleUpdateProgress}
              onToggleFavorite={handleToggleFavorite}
              onPracticeWriting={handlePracticeWriting}
              speechRate={speechRate}
              initialSubCategory={vocabGroupTarget?.subCategory || 'all'}
              initialLevel={vocabGroupTarget?.level || 'all'}
              initialCardId={initialSearchCardId}
            />
          )}

          {studyMode === 'chart' && activeCategory === 'minna' && (
            <MinnaView
              speechRate={speechRate}
              onPracticeLesson={(chapter, part) => {
                const subCat = part && part.includes('Chuukyuu') ? `bab_chuukyu_${chapter}` : `bab_${chapter}`;
                setVocabGroupTarget({ subCategory: subCat, level: 'all' });
                setStudyMode('flashcard');
              }}
              onStartQuiz={(chapter, part) => {
                const subCat = part && part.includes('Chuukyuu') ? `bab_chuukyu_${chapter}` : `bab_${chapter}`;
                setQuizGroupTarget({ subCategory: subCat, level: 'all' });
                setStudyMode('quiz');
              }}
            />
          )}

          {studyMode === 'chart' && activeCategory === 'tobira' && (
            <TobiraView
              speechRate={speechRate}
              onPracticeChapter={(chapter) => {
                setVocabGroupTarget({ subCategory: `tobira_${chapter}`, level: 'all' });
                setStudyMode('flashcard');
              }}
              onStartQuiz={(chapter) => {
                setQuizGroupTarget({ subCategory: `tobira_${chapter}`, level: 'all' });
                setStudyMode('quiz');
              }}
            />
          )}

          {studyMode === 'chart' && activeCategory === 'quartet' && (
            <QuartetView
              speechRate={speechRate}
              onPracticeLesson={(volume, lesson) => {
                setVocabGroupTarget({ subCategory: `quartet_v${volume}_l${lesson}`, level: 'all' });
                setStudyMode('flashcard');
              }}
              onStartQuiz={(volume, lesson) => {
                setQuizGroupTarget({ subCategory: `quartet_v${volume}_l${lesson}`, level: 'all' });
                setStudyMode('quiz');
              }}
            />
          )}

          {studyMode === 'chart' && activeCategory === 'shinkanzen' && (
            <ShinKanzenView
              speechRate={speechRate}
              onPracticeSection={(level, id) => {
                setVocabGroupTarget({ subCategory: `shinkanzen_${level}`, level });
                setStudyMode('flashcard');
              }}
              onStartQuiz={(level, id) => {
                setQuizGroupTarget({ subCategory: `shinkanzen_${level}`, level });
                setStudyMode('quiz');
              }}
            />
          )}

          {studyMode === 'chart' && activeCategory === 'soumatome' && (
            <SouMatomeView
              speechRate={speechRate}
              onPracticeDay={(level, week, day) => {
                setVocabGroupTarget({ subCategory: `soumatome_${level}_w${week}`, level });
                setStudyMode('flashcard');
              }}
              onStartQuiz={(level, week) => {
                setQuizGroupTarget({ subCategory: `soumatome_${level}_w${week}`, level });
                setStudyMode('quiz');
              }}
            />
          )}

          {studyMode === 'chart' && activeCategory === 'tryjlpt' && (
            <TryJlptView
              speechRate={speechRate}
              onPracticeLesson={(level, chapter) => {
                setVocabGroupTarget({ subCategory: `try_${level}_ch${chapter}`, level });
                setStudyMode('flashcard');
              }}
              onStartQuiz={(level, chapter) => {
                setQuizGroupTarget({ subCategory: `try_${level}_ch${chapter}`, level });
                setStudyMode('quiz');
              }}
            />
          )}

          {studyMode === 'chart' && activeCategory === 'irodori' && (
            <IrodoriView
              speechRate={speechRate}
              onPracticeTopic={(topicId) => {
                setVocabGroupTarget({ subCategory: topicId, level: 'all' });
                setStudyMode('flashcard');
              }}
              onStartQuiz={(topicId) => {
                setQuizGroupTarget({ subCategory: topicId, level: 'all' });
                setStudyMode('quiz');
              }}
            />
          )}

          {studyMode === 'chart' && activeCategory === 'ssw' && (
            <SSWView
              speechRate={speechRate}
              onPracticeSector={(sectorId) => {
                setVocabGroupTarget({ subCategory: sectorId, level: 'all' });
                setStudyMode('flashcard');
              }}
              onStartQuiz={(sectorId) => {
                setQuizGroupTarget({ subCategory: sectorId, level: 'all' });
                setStudyMode('quiz');
              }}
            />
          )}

          {studyMode === 'chart' && activeCategory === 'vocab' && (
            <VocabGroupView
              cards={vocabData}
              progress={progress}
              speechRate={speechRate}
              onStartFlashcard={(subCategory, level) => {
                setVocabGroupTarget({ subCategory, level });
                setStudyMode('flashcard');
              }}
              onStartQuiz={(subCategory, level) => {
                setQuizGroupTarget({ subCategory, level });
                setStudyMode('quiz');
              }}
              onToggleFavorite={handleToggleFavorite}
            />
          )}

          {studyMode === 'chart' && (activeCategory === 'hiragana' || activeCategory === 'katakana') && (
            <CharacterChart
              category={activeCategory as 'hiragana' | 'katakana'}
              cards={currentCategoryCards}
              progress={progress}
              speechRate={speechRate}
              onPracticeWriting={handlePracticeWriting}
            />
          )}

          {studyMode === 'chart' && activeCategory === 'phrases' && (
            <AdvancedGrammarView
              speechRate={speechRate}
              onPracticeGrammar={(level, id) => {
                setVocabGroupTarget({ subCategory: id, level });
                setStudyMode('flashcard');
              }}
              onStartQuiz={(level, id) => {
                setQuizGroupTarget({ subCategory: id, level });
                setStudyMode('quiz');
              }}
            />
          )}

          {studyMode === 'chart' && activeCategory === 'particles' && (
            <ParticlesView speechRate={speechRate} />
          )}

          {studyMode === 'chart' && activeCategory === 'conjugation' && (
            <ConjugationView speechRate={speechRate} />
          )}

          {activeCategory !== 'home' && activeCategory !== 'search' && activeCategory !== 'dokkai' && activeCategory !== 'choukai' && activeCategory !== 'jft_latsol' && studyMode === 'quiz' && (
            <QuizView
              key={`quiz-${activeCategory}-${quizGroupTarget?.subCategory || 'all'}-${quizGroupTarget?.level || 'all'}`}
              cardPool={
                quizGroupTarget && activeCategory === 'vocab'
                  ? vocabData
                  : currentCategoryCards.length >= 4
                  ? currentCategoryCards
                  : allCardsCombined
              }
              speechRate={speechRate}
              initialSubCategory={quizGroupTarget?.subCategory}
              initialLevel={quizGroupTarget?.level}
              onCompleteQuiz={handleCompleteQuiz}
            />
          )}

          {activeCategory !== 'home' && activeCategory !== 'search' && activeCategory !== 'dokkai' && activeCategory !== 'choukai' && activeCategory !== 'jft_latsol' && studyMode === 'writing' && (
            <WritingCanvas
              cards={currentCategoryCards.length > 0 ? currentCategoryCards : kanjiData}
              initialCard={writingTargetCard}
              speechRate={speechRate}
            />
          )}
        </div>
      </main>

      {/* Footer */}
      <footer
        className={`relative z-10 border-t py-4 text-center text-xs transition-colors ${
          animeBgEnabled
            ? 'bg-white/62 dark:bg-black/45 backdrop-blur-[8px] border-slate-200/60 dark:border-red-900/45 text-slate-700 dark:text-slate-300'
            : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 text-slate-400'
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>
            日本語クラス &copy; {new Date().getFullYear()} &middot; Materi Belajar Bahasa Jepang (N5–N1 &amp; JFT-Basic)
          </p>
          <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400 font-medium flex-wrap justify-center">
            <span>Minna no Nihongo</span>
            <span aria-hidden="true">&middot;</span>
            <span>JFT-Basic &amp; SSW</span>
            <span aria-hidden="true">&middot;</span>
            <span>JLPT N3–N1</span>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <CustomCardModal
        isOpen={isAddCustomOpen}
        onClose={() => setIsAddCustomOpen(false)}
        customCards={customCards}
        onAddCard={handleAddCustomCard}
        onDeleteCard={handleDeleteCustomCard}
      />

      <GlobalSearchModal
        isOpen={isGlobalSearchOpen}
        onClose={() => setIsGlobalSearchOpen(false)}
        allCards={allCardsCombined}
        speechRate={speechRate}
        onSelectCard={handleSelectCardFromSearch}
      />

      <RoadmapModal
        isOpen={isRoadmapModalOpen}
        onClose={() => setIsRoadmapModalOpen(false)}
        onSelectCategory={(cat) => {
          setIsRoadmapModalOpen(false);
          setActiveCategory(cat);
          if (
            cat === 'phrases' ||
            cat === 'minna' ||
            cat === 'tobira' ||
            cat === 'quartet' ||
            cat === 'shinkanzen' ||
            cat === 'soumatome' ||
            cat === 'tryjlpt' ||
            cat === 'irodori' ||
            cat === 'ssw' ||
            cat === 'jft_latsol' ||
            cat === 'particles' ||
            cat === 'conjugation' ||
            cat === 'dokkai' ||
            cat === 'choukai'
          ) {
            setStudyMode('chart');
          } else if (cat !== 'home') {
            setStudyMode('flashcard');
          }
        }}
      />
      </div>
    </DeviceSimulator>
  );
}
