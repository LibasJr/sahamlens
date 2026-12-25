// Watchdog-only wrapper: unknown calendar years are errors, never assumed open.
import { isTradingDay } from '../shared/calendar/idx-trading-calendar.ts';
import { pathToFileURL } from 'node:url';

const VERIFIED_YEARS = new Set(['2026', '2027']);
const DAY = 86_400_000;

export function isTradingDate(dateKey) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) throw new Error(`Invalid calendar date: ${dateKey}`);
  const date = new Date(`${dateKey}T00:00:00Z`);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== dateKey) throw new Error(`Invalid calendar date: ${dateKey}`);
  if (!VERIFIED_YEARS.has(dateKey.slice(0, 4))) throw new Error(`IDX calendar unavailable for ${dateKey.slice(0, 4)}`);
  return isTradingDay(date);
}

export function lastExpectedTradingDay(dateKey) {
  let cursor = new Date(`${dateKey}T00:00:00Z`);
  // Validate even weekend dates before walking backwards.
  isTradingDate(dateKey);
  while (!isTradingDate(cursor.toISOString().slice(0, 10))) cursor = new Date(cursor.getTime() - DAY);
  return cursor.toISOString().slice(0, 10);
}

export function missingTradingDays(from, to) {
  if (!from) return null;
  isTradingDate(from);
  isTradingDate(to);
  let count = 0;
  for (let cursor = new Date(new Date(`${from}T00:00:00Z`).getTime() + DAY); cursor.toISOString().slice(0, 10) <= to; cursor = new Date(cursor.getTime() + DAY)) {
    if (isTradingDate(cursor.toISOString().slice(0, 10))) count++;
  }
  return count;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    console.log(isTradingDate(process.argv[2]) ? 'open' : 'closed');
  } catch (error) {
    console.error(`idx-calendar: ${error.message}`);
    process.exitCode = 2;
  }
}
