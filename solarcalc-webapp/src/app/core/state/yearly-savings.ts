import {MonthlySummary} from '@/core/api/models';

export interface SavingsRow {
  /** "2026", or null for the average row. */
  year: string | null;
  /** Months with data that went into the row. */
  months: number;
  /** Solar savings (feed-in, household, heating, wallbox). */
  solar: number;
  /** What the dynamic tariff saved against the fixed contract price; negative when it cost more. */
  dynamic: number;
  total: number;
}

function row(year: string | null, months: MonthlySummary[], factor = 1): SavingsRow {
  const solar = months.reduce((a, m) => a + m.totalSavings, 0) * factor;
  const dynamic = months.reduce((a, m) => a + m.dynamicTariffDelta, 0) * factor;
  return { year, months: months.length, solar, dynamic, total: solar + dynamic };
}

/**
 * One row per calendar year plus the average year. The average is the mean month times 12,
 * so a partly entered year does not pull it down.
 */
export function buildYearlySavings(months: MonthlySummary[]): { years: SavingsRow[]; average: SavingsRow } | null {
  if (months.length === 0) return null;
  const byYear = new Map<string, MonthlySummary[]>();
  for (const m of months) {
    const y = m.period.slice(0, 4);
    byYear.set(y, [...(byYear.get(y) ?? []), m]);
  }
  const years = [...byYear].sort(([a], [b]) => a.localeCompare(b)).map(([y, ms]) => row(y, ms));
  return { years, average: row(null, months, 12 / months.length) };
}
