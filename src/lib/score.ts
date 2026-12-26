import { differenceInDays, parseISO } from 'date-fns';
import type { Person, Meeting } from './types';

export type ScoreColor = 'green' | 'yellow' | 'red';

export function getLastMeeting(person: Person, meetings: Meeting[]): Meeting | null {
  const sorted = meetings
    .filter((m) => m.personIds.includes(person.id))
    .sort((a, b) => b.date.localeCompare(a.date));
  return sorted[0] ?? null;
}

export function getDaysSince(meeting: Meeting | null): number | null {
  if (!meeting) return null;
  return differenceInDays(new Date(), parseISO(meeting.date));
}

/**
 * Base score – bestimmt grün/gelb/rot.
 * Tiefe des letzten Treffens verlängert, wie lange es "hält":
 *   depth 5 (Standard) = 1×, depth 10 = 2×, depth 1 = 0,2×
 */
export function getScore(person: Person, meetings: Meeting[]): number {
  const last = getLastMeeting(person, meetings);
  const days = getDaysSince(last);
  if (days === null) return Infinity;
  if (person.rhythmDays <= 0) return Infinity;
  const depthFactor = last?.depth ? last.depth / 5 : 1;
  return days / (person.rhythmDays * depthFactor);
}

/**
 * Sort-Score – bestimmt die Reihenfolge in der Liste.
 * Enge Freunde (hohe closeness) erscheinen weiter oben.
 *   closeness 5 (Standard) = 1×, closeness 10 = 2×, closeness 1 = 0,2×
 */
export function getSortScore(person: Person, meetings: Meeting[]): number {
  const base = getScore(person, meetings);
  if (!isFinite(base)) return Infinity;
  const closeness = person.closeness ?? 5;
  return base * (closeness / 5);
}

export function getScoreColor(score: number): ScoreColor {
  if (score < 0.8) return 'green';
  if (score <= 1.2) return 'yellow';
  return 'red';
}

export const SCORE_COLORS: Record<ScoreColor, string> = {
  green: '#22c55e',
  yellow: '#f59e0b',
  red: '#ef4444',
};

export const SCORE_BG: Record<ScoreColor, string> = {
  green: 'bg-green-500',
  yellow: 'bg-amber-400',
  red: 'bg-red-500',
};

export const SCORE_TEXT: Record<ScoreColor, string> = {
  green: 'text-green-700',
  yellow: 'text-amber-700',
  red: 'text-red-600',
};

export const SCORE_BORDER: Record<ScoreColor, string> = {
  green: 'border-green-500',
  yellow: 'border-amber-400',
  red: 'border-red-500',
};

export function formatDaysAgo(days: number | null): string {
  if (days === null) return 'Noch nie';
  if (days === 0) return 'Heute';
  if (days === 1) return 'Gestern';
  return `vor ${days} Tagen`;
}

export function isBirthdayToday(birthday?: string): boolean {
  if (!birthday) return false;
  const today = new Date();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  return birthday === `${mm}-${dd}`;
}
