import {
  endOfMonth,
  endOfYear,
  format,
  startOfMonth,
  startOfYear,
  subMonths,
  differenceInCalendarDays,
  addDays,
} from "date-fns";

export const RANGE_PRESETS = [
  "this-month",
  "last-month",
  "last-3m",
  "last-6m",
  "last-12m",
  "ytd",
  "custom",
] as const;

export type RangePreset = (typeof RANGE_PRESETS)[number];

export interface DateRange {
  from: string; // yyyy-MM-dd
  to: string;
  preset: RangePreset;
}

export function presetToRange(
  preset: RangePreset,
  reference = new Date(),
): { from: string; to: string } {
  const fmt = (d: Date) => format(d, "yyyy-MM-dd");
  switch (preset) {
    case "this-month":
      return { from: fmt(startOfMonth(reference)), to: fmt(endOfMonth(reference)) };
    case "last-month": {
      const ref = subMonths(reference, 1);
      return { from: fmt(startOfMonth(ref)), to: fmt(endOfMonth(ref)) };
    }
    case "last-3m":
      return {
        from: fmt(startOfMonth(subMonths(reference, 2))),
        to: fmt(endOfMonth(reference)),
      };
    case "last-6m":
      return {
        from: fmt(startOfMonth(subMonths(reference, 5))),
        to: fmt(endOfMonth(reference)),
      };
    case "last-12m":
      return {
        from: fmt(startOfMonth(subMonths(reference, 11))),
        to: fmt(endOfMonth(reference)),
      };
    case "ytd":
      return { from: fmt(startOfYear(reference)), to: fmt(endOfYear(reference)) };
    default:
      return { from: fmt(startOfMonth(reference)), to: fmt(endOfMonth(reference)) };
  }
}

export function parseRangeFromSearch(sp: {
  from?: string;
  to?: string;
  preset?: string;
}): DateRange {
  const presetCandidate = sp.preset as RangePreset | undefined;
  if (presetCandidate && RANGE_PRESETS.includes(presetCandidate) && presetCandidate !== "custom") {
    const r = presetToRange(presetCandidate);
    return { ...r, preset: presetCandidate };
  }
  if (sp.from && sp.to) {
    return { from: sp.from, to: sp.to, preset: "custom" };
  }
  const r = presetToRange("this-month");
  return { ...r, preset: "this-month" };
}

/** Período anterior de mesma duração — usado para deltas (% e absoluto). */
export function previousPeriod(range: { from: string; to: string }): {
  from: string;
  to: string;
} {
  const fromD = new Date(range.from);
  const toD = new Date(range.to);
  const days = differenceInCalendarDays(toD, fromD) + 1;
  const prevTo = addDays(fromD, -1);
  const prevFrom = addDays(prevTo, -(days - 1));
  return {
    from: format(prevFrom, "yyyy-MM-dd"),
    to: format(prevTo, "yyyy-MM-dd"),
  };
}

export const PRESET_LABELS_PT: Record<RangePreset, string> = {
  "this-month": "Este mês",
  "last-month": "Mês passado",
  "last-3m": "Últimos 3 meses",
  "last-6m": "Últimos 6 meses",
  "last-12m": "Últimos 12 meses",
  ytd: "Ano corrente",
  custom: "Personalizado",
};
