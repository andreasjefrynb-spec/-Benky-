import {
  CardItem,
  JftAttemptRecord,
  JftExternalLink,
  UserItemProgress,
  UserStats,
} from '../types';
import { DEFAULT_JFT_LATSOL_LINKS } from '../data/jftLatsolData';

const PROGRESS_KEY = 'nihongo_progress_v1';
const STATS_KEY = 'nihongo_stats_v1';
const CUSTOM_CARDS_KEY = 'nihongo_custom_cards_v1';

export function getStoredProgress(): Record<string, UserItemProgress> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveStoredProgress(progress: Record<string, UserItemProgress>) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch (e) {
    console.error('Failed to save progress:', e);
  }
}

export function getStoredStats(): UserStats {
  const defaultStats: UserStats = {
    streakDays: 1,
    lastStudyDate: new Date().toISOString().split('T')[0],
    totalCardsReviewed: 0,
    quizCompleted: 0,
    masteredCount: 0,
  };

  if (typeof window === 'undefined') return defaultStats;
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return defaultStats;
    const data = JSON.parse(raw) as UserStats;

    // Check streak
    const today = new Date().toISOString().split('T')[0];
    if (data.lastStudyDate !== today) {
      const lastDate = new Date(data.lastStudyDate);
      const currentDate = new Date(today);
      const diffDays = Math.round((currentDate.getTime() - lastDate.getTime()) / (1000 * 3600 * 24));
      
      if (diffDays === 1) {
        data.streakDays += 1;
        data.lastStudyDate = today;
      } else if (diffDays > 1) {
        data.streakDays = 1;
        data.lastStudyDate = today;
      }
      localStorage.setItem(STATS_KEY, JSON.stringify(data));
    }

    return data;
  } catch {
    return defaultStats;
  }
}

export function updateStoredStats(updater: (prev: UserStats) => UserStats) {
  if (typeof window === 'undefined') return;
  try {
    const current = getStoredStats();
    const updated = updater(current);
    localStorage.setItem(STATS_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error('Failed to update stats:', e);
  }
}

export function getStoredCustomCards(): CardItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(CUSTOM_CARDS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveStoredCustomCards(cards: CardItem[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(CUSTOM_CARDS_KEY, JSON.stringify(cards));
  } catch (e) {
    console.error('Failed to save custom cards:', e);
  }
}

const JFT_LINKS_KEY = 'nihongo_jft_links_v1';
const JFT_LINKS_SEEDED_KEY = 'nihongo_jft_links_seeded_v2';
const JFT_HISTORY_KEY = 'nihongo_jft_history_v1';

export function getStoredJftLinks(): JftExternalLink[] {
  if (typeof window === 'undefined') return DEFAULT_JFT_LATSOL_LINKS;
  try {
    const raw = localStorage.getItem(JFT_LINKS_KEY);
    const existing: JftExternalLink[] = raw ? JSON.parse(raw) : [];
    const seeded = localStorage.getItem(JFT_LINKS_SEEDED_KEY);
    if (!seeded) {
      const existingUrls = new Set(existing.map((e) => e.url));
      const toAdd = DEFAULT_JFT_LATSOL_LINKS.filter((d) => !existingUrls.has(d.url));
      const merged = [...existing, ...toAdd];
      localStorage.setItem(JFT_LINKS_KEY, JSON.stringify(merged));
      localStorage.setItem(JFT_LINKS_SEEDED_KEY, 'true');
      return merged;
    }
    return existing;
  } catch {
    return DEFAULT_JFT_LATSOL_LINKS;
  }
}

export function saveStoredJftLinks(links: JftExternalLink[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(JFT_LINKS_KEY, JSON.stringify(links));
  } catch (e) {
    console.error('Failed to save JFT links:', e);
  }
}

export function getStoredJftHistory(): JftAttemptRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(JFT_HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveStoredJftHistory(records: JftAttemptRecord[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(JFT_HISTORY_KEY, JSON.stringify(records));
  } catch (e) {
    console.error('Failed to save JFT history:', e);
  }
}

