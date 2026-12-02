// Finds subscriptions in a list of card or bank charges. No DOM access: unit-tested in Node.
import { addDays, addMonths, daysBetween, fmtDate, parseDate, round2, sum } from './fin.js';

/** Gap between charges that counts as a cadence, with the allowed tolerance in days. */
export const CADENCES = [
  { name: 'Weekly', days: 7, tol: 3, perYear: 52 },
  { name: 'Every 2 weeks', days: 14, tol: 4, perYear: 26 },
  { name: 'Monthly', days: 30, tol: 5, perYear: 12, months: 1 },
  { name: 'Yearly', days: 365, tol: 15, perYear: 1, months: 12 },
];

const median = (a) => {
  const s = [...a].sort((x, y) => x - y);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

/** "$1,234.50" -> 1234.5, "(45.00)" or "-45" -> -45. Blank or junk -> NaN. */
export function parseAmount(s) {
  const t = String(s ?? '').trim();
  const v = parseFloat(t.replace(/[^0-9.]/g, ''));
  if (!Number.isFinite(v)) return NaN;
  return /^\(.*\)$/.test(t) || t.includes('-') ? -v : v;
}

/** "2026-11-03" or "11/03/2026" (month first) -> "2026-11-03". Impossible dates return null. */
export function isoDate(s) {
  const t = String(s ?? '').trim();
  const us = t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  const x = us ? `${us[3]}-${us[1].padStart(2, '0')}-${us[2].padStart(2, '0')}` : t;
  // The regex guards first: fmtDate throws on an invalid date.
  return /^\d{4}-\d{2}-\d{2}$/.test(x) && fmtDate(parseDate(x)) === x ? x : null;
}

/** Merchant name without the noise: upper case, no punctuation marks, no tokens that hold digits. */
export function normalizeMerchant(desc) {
  const raw = String(desc ?? '').trim().toUpperCase();
  const cleaned = raw.replace(/[#*,]/g, ' ').split(/\s+/).filter((t) => t && !/\d/.test(t)).join(' ');
  return cleaned || raw || 'UNKNOWN';
}

/**
 * CSV data rows [date, description, amount] to charges. If any amount is negative, only negatives
 * are charges (bank style). Otherwise every positive amount is a charge.
 */
export function readCharges(rows) {
  const parsed = (rows || []).map((r) => ({ date: isoDate(r[0]), desc: r[1] ?? '', amt: parseAmount(r[2]) }))
    .filter((x) => x.date && Number.isFinite(x.amt) && x.amt !== 0);
  const outflow = parsed.some((x) => x.amt < 0);
  return parsed.filter((x) => (outflow ? x.amt < 0 : x.amt > 0))
    .map((x) => ({ date: x.date, desc: x.desc, amount: Math.abs(x.amt) }));
}

/**
 * A merchant is recurring when it has 3+ charges, the median gap between them is near a cadence,
 * and every amount is within 10% of the median amount.
 * Returns series sorted by yearly cost, plus the total yearly cost.
 */
export function findRecurring(charges) {
  const groups = new Map();
  for (const c of charges || []) {
    const key = normalizeMerchant(c.desc);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(c);
  }
  const series = [];
  for (const [merchant, list] of groups) {
    if (list.length < 3) continue;
    const sorted = [...list].sort((a, b) => a.date.localeCompare(b.date));
    const dates = sorted.map((c) => parseDate(c.date));
    const gaps = dates.slice(1).map((d, i) => daysBetween(dates[i], d));
    const cadence = CADENCES.find((c) => Math.abs(median(gaps) - c.days) <= c.tol);
    if (!cadence) continue;
    const amounts = sorted.map((c) => c.amount);
    const typical = median(amounts);
    if (amounts.some((a) => Math.abs(a - typical) > 0.1 * typical)) continue;
    const last = dates[dates.length - 1];
    series.push({
      merchant,
      cadence: cadence.name,
      count: list.length,
      typical: round2(typical),
      yearly: round2(typical * cadence.perYear),
      last: fmtDate(last),
      next: fmtDate(cadence.months ? addMonths(last, cadence.months) : addDays(last, cadence.days)),
    });
  }
  series.sort((a, b) => b.yearly - a.yearly);
  return { series, total: round2(sum(series.map((s) => s.yearly))) };
}
