import { Objective } from '../types';

export function getTodayISO(): string {
  return toISO(new Date());
}

export function getYesterdayISO(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return toISO(d);
}

function toISO(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addDays(dateISO: string, days: number): string {
  const d = new Date(dateISO + 'T00:00:00');
  d.setDate(d.getDate() + days);
  return toISO(d);
}

export function daysBetween(date1ISO: string, date2ISO: string): number {
  const d1 = new Date(date1ISO + 'T00:00:00').getTime();
  const d2 = new Date(date2ISO + 'T00:00:00').getTime();
  return Math.round((d2 - d1) / (1000 * 60 * 60 * 24));
}

export function formatDate(dateISO: string, lang: 'fr' | 'en'): string {
  const d = new Date(dateISO + 'T00:00:00');
  const locale = lang === 'fr' ? 'fr-FR' : 'en-US';
  return d.toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' });
}

/** Returns true if the given ISO date falls on one of activeDays (0=Sun…6=Sat) */
export function isActiveDay(dateISO: string, activeDays: number[]): boolean {
  const d = new Date(dateISO + 'T00:00:00');
  return activeDays.includes(d.getDay());
}

/** Count how many days in [startISO, endISO) are active days */
export function countActiveDaysInRange(
  startISO: string,
  endISO: string,
  activeDays: number[]
): number {
  if (activeDays.length === 0) return 0;
  let count = 0;
  let cursor = startISO;
  while (cursor < endISO) {
    if (isActiveDay(cursor, activeDays)) count++;
    cursor = addDays(cursor, 1);
  }
  return count;
}

export function getObjectiveEndDate(obj: Objective): string {
  return addDays(obj.startDate, obj.currentDuration);
}

export function getObjectiveDaysLeft(obj: Objective): number {
  const today = getTodayISO();
  const endDate = getObjectiveEndDate(obj);
  return Math.max(0, daysBetween(today, endDate));
}
