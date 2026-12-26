import { constructFrom } from "date-fns/constructFrom";
import type { Locale } from "date-fns";
import { addDays } from "date-fns/addDays";
import type { DateLib, Formatters } from "react-day-picker";

import { createLocalDate, createUtcDate, WallDate } from "./date-construction";

export type CalendarSystem =
  | "gregory"
  | "buddhist"
  | "japanese"
  | "roc"
  | "persian"
  | "islamic-umalqura"
  | "islamic-civil"
  | "islamic-tbla"
  | "islamic-rgsa"
  | "hebrew"
  | "chinese"
  | "dangi"
  | "indian"
  | "ethiopic"
  | "coptic";

export type CalendarNumerals =
  | "latn"
  | "arab"
  | "arabext"
  | "deva"
  | "beng"
  | "guru"
  | "gujr"
  | "orya"
  | "tamldec"
  | "telu"
  | "knda"
  | "mlym"
  | "thai"
  | "mymr"
  | "khmr"
  | "geez"
  | "laoo"
  | "tibt"
  | "hanidec";

export type TextDirection = "ltr" | "rtl";
export type DateSegmentOrder = "ymd" | "mdy" | "dmy";

export interface CalendarDateParts {
  era?: string;
  year: number;
  monthKey: string;
  monthNumber: number;
  monthLabel?: string;
  isLeapMonth?: boolean;
  day: number;
}

/* -------------------------------------------------------------------------- */
/* Locale helpers                                                             */
/* -------------------------------------------------------------------------- */

const RTL_LANGUAGES = new Set([
  "ar",
  "he",
  "iw",
  "fa",
  "ur",
  "ps",
  "sd",
  "ug",
  "yi",
  "dv"
]);
const RTL_SCRIPTS = new Set(["arab", "hebr", "thaa", "nkoo", "adlm", "syrc"]);

/** A date-fns `Locale`, a (partial) react-day-picker locale, or a BCP 47 tag. */
type LocaleInput = Locale | { code?: string } | string | undefined;

function getLocaleCode(locale?: LocaleInput): string | undefined {
  return typeof locale === "string" ? locale : locale?.code;
}

function splitLocale(locale?: LocaleInput): {
  language: string;
  script?: string;
  region?: string;
} {
  const subtags = (getLocaleCode(locale) ?? "")
    .toLowerCase()
    .split(/[-_]/);
  const extensionStart = subtags.findIndex(tag => tag.length === 1);
  const core = extensionStart === -1 ? subtags : subtags.slice(0, extensionStart);
  return {
    language: core[0] ?? "",
    script: core.slice(1).find(tag => /^[a-z]{4}$/.test(tag)),
    region: core.slice(1).find(tag => /^([a-z]{2}|\d{3})$/.test(tag))
  };
}

export function getLocaleDirection(locale?: LocaleInput): TextDirection {
  const { language, script } = splitLocale(locale);
  if (script) {
    return RTL_SCRIPTS.has(script) ? "rtl" : "ltr";
  }
  return RTL_LANGUAGES.has(language) ? "rtl" : "ltr";
}

const SAT_SUN_ARABIC_REGIONS = new Set(["ma", "tn", "lb", "ae"]);

/** `Intl.Locale` info members that are not available in every runtime. */
type LocaleInfo = Intl.Locale & {
  getWeekInfo?: () => { weekend?: number[] };
  weekInfo?: { weekend?: number[] };
  getNumberingSystems?: () => string[];
  numberingSystems?: string[];
};

function toLocaleInfo(code: string): LocaleInfo {
  return new Intl.Locale(code.replace(/_/g, "-")) as LocaleInfo;
}

/** CLDR weekend as `Date.getDay()` numbers, when the runtime exposes it. */
function getCldrWeekendDays(code: string): number[] | undefined {
  try {
    const info = toLocaleInfo(code);
    const weekend = info.getWeekInfo?.()?.weekend ?? info.weekInfo?.weekend;
    if (!weekend?.length) return undefined;
    // ISO weekdays run 1 (Monday) to 7 (Sunday).
    return Array.from(new Set(weekend.map(day => day % 7))).sort(
      (a, b) => a - b
    );
  } catch {
    return undefined;
  }
}

export function getLocaleWeekendDays(locale?: LocaleInput): readonly number[] {
  const code = getLocaleCode(locale);
  const cldr = code ? getCldrWeekendDays(code) : undefined;
  if (cldr) {
    return cldr;
  }
  const { language, region } = splitLocale(locale);
  if (language === "fa" || language === "ps") {
    return [5];
  }
  if (language === "he" || language === "iw") {
    return [5, 6];
  }
  if (language === "ar" && !SAT_SUN_ARABIC_REGIONS.has(region ?? "")) {
    return [5, 6];
  }
  return [0, 6];
}

const SUPPORTED_NUMERALS: ReadonlySet<string> = new Set<CalendarNumerals>([
  "latn",
  "arab",
  "arabext",
  "deva",
  "beng",
  "guru",
  "gujr",
  "orya",
  "tamldec",
  "telu",
  "knda",
  "mlym",
  "thai",
  "mymr",
  "khmr",
  "geez",
  "laoo",
  "tibt",
  "hanidec"
]);

const ARABIC_DIGIT_REGIONS = new Set([
  "sa",
  "eg",
  "kw",
  "qa",
  "bh",
  "om",
  "jo",
  "lb",
  "iq",
  "sy",
  "sd",
  "ye"
]);

export function getLocaleDefaultNumerals(
  locale?: LocaleInput
): CalendarNumerals {
  const code = getLocaleCode(locale);
  if (code) {
    try {
      const info = toLocaleInfo(code);
      const system =
        info.getNumberingSystems?.()?.[0] ?? info.numberingSystems?.[0];
      if (system && SUPPORTED_NUMERALS.has(system)) {
        return system as CalendarNumerals;
      }
    } catch {
      // Fall through to the static table.
    }
  }
  const { language, region } = splitLocale(locale);
  if (language === "ar" && ARABIC_DIGIT_REGIONS.has(region ?? "")) {
    return "arab";
  }
  if (language === "fa" || language === "ps") return "arabext";
  return "latn";
}

/** Code points of "0" for every decimal digit block accepted as input. */
const DIGIT_ZEROS = [
  0x0660, // Arabic-Indic
  0x06f0, // Extended Arabic-Indic (Persian, Urdu)
  0x0966, // Devanagari
  0x09e6, // Bengali
  0x0a66, // Gurmukhi
  0x0ae6, // Gujarati
  0x0b66, // Oriya
  0x0be6, // Tamil
  0x0c66, // Telugu
  0x0ce6, // Kannada
  0x0d66, // Malayalam
  0x0e50, // Thai
  0x0ed0, // Lao
  0x0f20, // Tibetan
  0x1040, // Myanmar
  0x17e0, // Khmer
  0xff10 // Fullwidth
] as const;

const LOCALIZED_DIGIT =
  /[\u0660-\u0669\u06F0-\u06F9\u0966-\u096F\u09E6-\u09EF\u0A66-\u0A6F\u0AE6-\u0AEF\u0B66-\u0B6F\u0BE6-\u0BEF\u0C66-\u0C6F\u0CE6-\u0CEF\u0D66-\u0D6F\u0E50-\u0E59\u0ED0-\u0ED9\u0F20-\u0F29\u1040-\u1049\u17E0-\u17E9\uFF10-\uFF19]/g;

/** Converts localized decimal digits to ASCII; other characters are kept. */
export function normalizeLocalizedDigits(input: string): string {
  return input.replace(LOCALIZED_DIGIT, digit => {
    const code = digit.charCodeAt(0);
    const zero = DIGIT_ZEROS.find(start => code >= start && code <= start + 9);
    return zero === undefined ? digit : String(code - zero);
  });
}

export function getLocaleDefaultCalendar(locale?: LocaleInput): CalendarSystem {
  const { language, region } = splitLocale(locale);
  if (language === "fa") return "persian";
  if (language === "ar" && region === "sa") return "islamic-umalqura";
  if (language === "he" || language === "iw") return "hebrew";
  if (language === "th") return "buddhist";
  return "gregory";
}

export function buildCalendarLocaleTag(
  localeCode: string,
  calendar?: CalendarSystem,
  numerals?: CalendarNumerals
): string {
  let base = "en-US";
  try {
    // `baseName` drops every existing extension, including `-u-` duplicates.
    base = new Intl.Locale(localeCode.replace(/_/g, "-")).baseName;
  } catch {
    // Keep the fallback for malformed codes.
  }
  const extensions = [
    calendar ? `ca-${calendar}` : "",
    numerals ? `nu-${numerals}` : ""
  ].filter(Boolean);
  return extensions.length ? `${base}-u-${extensions.join("-")}` : base;
}

export function getLocaleDateSegmentOrder(
  locale?: LocaleInput
): DateSegmentOrder {
  const code = getLocaleCode(locale);
  const { language, region } = splitLocale(locale);
  if (code) {
    try {
      const tag = buildCalendarLocaleTag(code, "gregory");
      if (Intl.DateTimeFormat.supportedLocalesOf(tag).length > 0) {
        const order = new Intl.DateTimeFormat(tag)
          .formatToParts(createLocalDate(2026, 4, 15))
          .map(part =>
            part.type === "year"
              ? "y"
              : part.type === "month"
                ? "m"
                : part.type === "day"
                  ? "d"
                  : ""
          )
          .join("");
        if (order === "ymd" || order === "mdy" || order === "dmy") {
          return order;
        }
      }
    } catch {
      // Fall through to the static table.
    }
  }
  if (!language || ["ko", "ja", "zh"].includes(language)) return "ymd";
  if (language === "en" && region === "us") return "mdy";
  return "dmy";
}

/* -------------------------------------------------------------------------- */
/* Calendar date parts                                                        */
/* -------------------------------------------------------------------------- */

const MAX_CACHE_ENTRIES = 20000;

function remember<V>(cache: Map<string, V>, key: string, compute: () => V): V {
  const hit = cache.get(key);
  if (hit !== undefined) {
    cache.delete(key);
    cache.set(key, hit);
    return hit;
  }
  const value = compute();
  if (cache.size >= MAX_CACHE_ENTRIES) {
    cache.delete(cache.keys().next().value!);
  }
  cache.set(key, value);
  return value;
}

const formatterCache = new Map<string, Intl.DateTimeFormat>();
const partsCache = new Map<string, CalendarDateParts>();

function getFormatter(
  tag: string,
  options: Intl.DateTimeFormatOptions
): Intl.DateTimeFormat {
  return remember(
    formatterCache,
    `${tag}|${JSON.stringify(options)}`,
    () => new Intl.DateTimeFormat(tag, options)
  );
}

// Stable month identities in the en-US Hebrew calendar, with both leap
// variants sharing Adar's position in a common year.
const HEBREW_MONTHS = [
  "Tishri", "Heshvan", "Kislev", "Tevet", "Shevat", "Adar",
  "Nisan", "Iyar", "Sivan", "Tamuz", "Av", "Elul"
];
const isAdar = (monthKey: string) => /^Adar(?: I{1,2})?$/.test(monthKey);

export function getCalendarDateParts(
  date: Date,
  calendar: CalendarSystem,
  localeCode?: string
): CalendarDateParts {
  const year = date.getFullYear();
  const month = date.getMonth();
  const day = date.getDate();

  return remember(
    partsCache,
    `${calendar}|${localeCode ?? ""}|${year}|${month}|${day}`,
    () => {
      // Format the wall-clock day at UTC noon so DST and historical offsets
      // can never shift it to a neighbouring day.
      const utc = createUtcDate(year, month, day, 12);
      const options: Intl.DateTimeFormatOptions = {
        year: "numeric",
        month: "numeric",
        day: "numeric",
        era: "short",
        timeZone: "UTC"
      };
      // Numbers are always read from en-US; `localeCode` only localizes the era.
      const parts = getFormatter(
        buildCalendarLocaleTag("en-US", calendar, "latn"),
        options
      ).formatToParts(utc);
      const read = (list: Intl.DateTimeFormatPart[], type: string) =>
        list.find(part => (part.type as string) === type)?.value;
      const localizedParts = localeCode
        ? getFormatter(
            buildCalendarLocaleTag(localeCode, calendar, "latn"),
            options
          ).formatToParts(utc)
        : parts;
      const era = read(localizedParts, "era");
      const monthKey = read(parts, "month") ?? "";
      const lunar = calendar === "chinese" || calendar === "dangi";

      return Object.freeze({
        ...(era ? { era } : {}),
        year: Number.parseInt(
          read(parts, "relatedYear") ?? read(parts, "year") ?? "0",
          10
        ),
        monthKey,
        monthNumber: calendar === "hebrew"
          ? HEBREW_MONTHS.indexOf(isAdar(monthKey) ? "Adar" : monthKey) + 1
          : Number.parseInt(monthKey.match(/\d+/)?.[0] ?? "", 10) || 0,
        ...(lunar ? {
          monthLabel: read(localizedParts, "month"),
          isLeapMonth: monthKey.endsWith("bis")
        } : {}),
        day: Number.parseInt(read(parts, "day") ?? "0", 10)
      });
    }
  );
}

/* -------------------------------------------------------------------------- */
/* react-day-picker DateLib overrides                                         */
/* -------------------------------------------------------------------------- */

type NonGregorianCalendar = Exclude<
  CalendarSystem,
  "gregory" | "buddhist" | "japanese" | "roc"
>;

const GREGORIAN_ALIGNED = new Set<CalendarSystem>([
  "gregory",
  "buddhist",
  "japanese",
  "roc"
]);

const LUNAR_MONTH_DAYS = 29.530588853;

const overridesCache = new Map<
  NonGregorianCalendar,
  Partial<typeof DateLib.prototype>
>();

function buildOverrides(
  calendar: NonGregorianCalendar
): Partial<typeof DateLib.prototype> {
  const yearMonthsCache = new Map<string, number[]>();
  const monthLengthCache = new Map<string, number>();
  const dayFormatter = getFormatter(buildCalendarLocaleTag("en-US", calendar, "latn"), {
    day: "numeric",
    timeZone: "UTC"
  });

  const parts = (date: Date) => getCalendarDateParts(date, calendar);
  const dayNumber = (date: Date) =>
    createUtcDate(date.getFullYear(), date.getMonth(), date.getDate()).getTime() / 86_400_000;
  const midnight = (date: Date) => {
    const next = constructFrom(date, date.getTime());
    next.setHours(0, 0, 0, 0);
    return next;
  };

  const isSameYear = (left: Date, right: Date) => {
    const a = parts(left);
    const b = parts(right);
    return a.year === b.year && a.era === b.era;
  };
  const isSameMonth = (left: Date, right: Date) =>
    isSameYear(left, right) && parts(left).monthKey === parts(right).monthKey;

  const startOfMonth = (date: Date): Date => {
    let cursor = addDays(midnight(date), 1 - parts(date).day);
    // Guard against calendars with skipped or repeated day numbers.
    for (let i = 0; i < 40 && !isSameMonth(cursor, date); i += 1) {
      cursor = addDays(cursor, 1);
    }
    return midnight(cursor);
  };
  const nextMonthStart = (monthStart: Date): Date => {
    const day = dayNumber(monthStart);
    const length = remember(monthLengthCache, String(day), () => {
      // A probe at day 31 is in the next month. The five- or six-day
      // epagomenal month uses its own upper bound to avoid skipping ahead.
      const shortMonth = (calendar === "ethiopic" || calendar === "coptic") &&
        parts(monthStart).monthNumber === 13;
      const jump = shortMonth ? 6 : 31;
      const probe = new Date((day + jump) * 86_400_000);
      return Number.isFinite(probe.getTime()) ? jump + 1 - Number(dayFormatter.format(probe)) : NaN;
    });
    // The end of Date's supported interval can leave no representable next month.
    return length > 0 ? midnight(addDays(monthStart, length)) : new Date(NaN);
  };
  const previousMonthStart = (monthStart: Date): Date =>
    startOfMonth(addDays(monthStart, -1));
  const endOfMonth = (date: Date): Date => {
    const end = addDays(nextMonthStart(startOfMonth(date)), -1);
    end.setHours(23, 59, 59, 999);
    return end;
  };

  /** Every month start of the calendar year containing `date`. */
  const yearMonths = (date: Date): Date[] => {
    const { era, year } = parts(date);
    const timestamps = remember(yearMonthsCache, `${era}|${year}|${date instanceof WallDate}`, () => {
      let first = startOfMonth(date);
      for (let i = 0; i < 14; i += 1) {
        const previous = previousMonthStart(first);
        if (!isSameYear(previous, date)) break;
        first = previous;
      }
      const months = [first.getTime()];
      let cursor = nextMonthStart(first);
      for (let i = 0; i < 14 && isSameYear(cursor, date); i += 1) {
        months.push(cursor.getTime());
        cursor = nextMonthStart(cursor);
      }
      return months;
    });
    return timestamps.map(timestamp => constructFrom(date, timestamp));
  };

  const startOfYear = (date: Date): Date =>
    yearMonths(date)[0] ?? startOfMonth(date);
  const endOfYear = (date: Date): Date => {
    const months = yearMonths(date);
    return endOfMonth(months[months.length - 1] ?? startOfMonth(date));
  };

  /** Move `source`'s day-of-month and time onto another month, clamping. */
  const moveToMonth = (source: Date, monthStart: Date): Date => {
    const lastDay = parts(endOfMonth(monthStart)).day;
    const next = addDays(monthStart, Math.min(parts(source).day, lastDay) - 1);
    next.setHours(
      source.getHours(),
      source.getMinutes(),
      source.getSeconds(),
      source.getMilliseconds()
    );
    return next;
  };

  const addMonths = (date: Date, amount: number): Date => {
    let cursor = startOfMonth(date);
    const steps = Math.abs(Math.trunc(amount));
    for (let i = 0; i < steps && Number.isFinite(cursor.getTime()); i += 1) {
      cursor = amount > 0 ? nextMonthStart(cursor) : previousMonthStart(cursor);
    }
    return Number.isFinite(cursor.getTime()) ? moveToMonth(date, cursor) : cursor;
  };

  const getMonth = (date: Date): number => {
    const { monthKey } = parts(date);
    return yearMonths(date).findIndex(
      month => parts(month).monthKey === monthKey
    );
  };

  const setMonth = (date: Date, month: number): Date => {
    const months = yearMonths(date);
    const first = months[0] ?? startOfMonth(date);
    const target = months[month] ?? startOfMonth(addMonths(first, month));
    return moveToMonth(date, target);
  };

  const setYear = (date: Date, year: number): Date => {
    const current = parts(date);
    if (current.year === year) return constructFrom(date, date.getTime());
    const yearLength = calendar.startsWith("islamic") ? 354.367 : 365.2425;
    let probe = addDays(date, Math.round((year - current.year) * yearLength));
    for (let i = 0; i < 24 && parts(probe).year !== year; i += 1) {
      probe = addDays(probe, parts(probe).year < year ? 29 : -29);
    }
    const months = yearMonths(probe);
    const target =
      months.find(month => parts(month).monthKey === current.monthKey) ??
      (calendar === "hebrew" && isAdar(current.monthKey)
        ? months.find(month => isAdar(parts(month).monthKey))
        : undefined) ??
      months.find(
        month => parts(month).monthNumber === current.monthNumber
      ) ??
      months[months.length - 1] ??
      startOfMonth(probe);
    return moveToMonth(date, target);
  };

  const differenceInCalendarMonths = (left: Date, right: Date): number => {
    if (calendar === "persian" || calendar === "indian") {
      const a = parts(left);
      const b = parts(right);
      return (a.year - b.year) * 12 + a.monthNumber - b.monthNumber;
    }
    if (calendar === "ethiopic" || calendar === "coptic") {
      const a = parts(left);
      const b = parts(right);
      return (a.year - b.year) * 13 + a.monthNumber - b.monthNumber;
    }
    // Lunar month starts stay within a couple of days of the mean lunation.
    return Math.round(
      (dayNumber(startOfMonth(left)) - dayNumber(startOfMonth(right))) /
        LUNAR_MONTH_DAYS
    );
  };

  const eachMonthOfInterval = (interval: {
    start: Date | number | string;
    end: Date | number | string;
  }): Date[] => {
    let start = constructFrom(interval.start instanceof Date ? interval.start : undefined, interval.start);
    let end = constructFrom(interval.end instanceof Date ? interval.end : start, interval.end);
    if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime())) return [];
    const reversed = start > end;
    if (reversed) [start, end] = [end, start];
    const months: Date[] = [];
    let cursor = startOfMonth(start);
    while (cursor <= end) {
      months.push(cursor);
      cursor = nextMonthStart(cursor);
    }
    return reversed ? months.reverse() : months;
  };

  const eachYearOfInterval = (interval: {
    start: Date | number | string;
    end: Date | number | string;
  }): Date[] => {
    let start = constructFrom(interval.start instanceof Date ? interval.start : undefined, interval.start);
    let end = constructFrom(interval.end instanceof Date ? interval.end : start, interval.end);
    if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime())) return [];
    const reversed = start > end;
    if (reversed) [start, end] = [end, start];
    const years: Date[] = [];
    let cursor = startOfYear(start);
    while (cursor <= end) {
      years.push(cursor);
      // Even the shortest supported year has more than 349 days.
      const probe = addDays(cursor, 349);
      if (!Number.isFinite(probe.getTime())) break;
      let next = startOfMonth(probe);
      while (Number.isFinite(next.getTime()) && isSameYear(next, cursor)) {
        next = nextMonthStart(next);
      }
      cursor = next;
    }
    return reversed ? years.reverse() : years;
  };

  return {
    startOfMonth,
    endOfMonth,
    addMonths,
    addYears: (date: Date, amount: number) =>
      setYear(date, parts(date).year + amount),
    isSameMonth,
    isSameYear,
    getYear: (date: Date) => parts(date).year,
    getMonth,
    startOfYear,
    endOfYear,
    eachMonthOfInterval,
    eachYearOfInterval,
    differenceInCalendarMonths,
    setMonth,
    setYear
  };
}

/**
 * Returns `DateLib` overrides for calendars whose months differ from the
 * Gregorian ones, and `undefined` otherwise.
 */
export function createCalendarDateLibOverrides(
  calendar: CalendarSystem | undefined,
  // Month arithmetic is locale independent; kept for API symmetry.
  localeCode?: string
): Partial<typeof DateLib.prototype> | undefined {
  void localeCode;
  if (!calendar || GREGORIAN_ALIGNED.has(calendar)) {
    return undefined;
  }
  const key = calendar as NonGregorianCalendar;
  let overrides = overridesCache.get(key);
  if (!overrides) {
    overrides = buildOverrides(key);
    overridesCache.set(key, overrides);
  }
  return overrides;
}

/* -------------------------------------------------------------------------- */
/* Calendar field helpers                                                     */
/* -------------------------------------------------------------------------- */

function clampNumber(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function daysInGregorianMonth(year: number, monthIndex: number): number {
  return createUtcDate(year, monthIndex + 1, 0).getUTCDate();
}

export function getCalendarMonthsInYear(
  date: Date,
  calendar: CalendarSystem
): number {
  if (GREGORIAN_ALIGNED.has(calendar)) {
    return 12;
  }
  const overrides = createCalendarDateLibOverrides(calendar)!;
  return overrides.eachMonthOfInterval!({
    start: overrides.startOfYear!(date),
    end: overrides.endOfYear!(date)
  }).length;
}

export function getCalendarDaysInMonth(
  date: Date,
  calendar: CalendarSystem
): number {
  if (GREGORIAN_ALIGNED.has(calendar)) {
    return daysInGregorianMonth(date.getFullYear(), date.getMonth());
  }
  const overrides = createCalendarDateLibOverrides(calendar)!;
  return getCalendarDateParts(overrides.endOfMonth!(date), calendar).day;
}

/** The one-based position in a calendar year, including any intercalary month. */
export function getCalendarMonthNumber(
  date: Date,
  calendar: CalendarSystem
): number {
  if (GREGORIAN_ALIGNED.has(calendar)) {
    return date.getMonth() + 1;
  }
  const overrides = createCalendarDateLibOverrides(calendar)!;
  return overrides.getMonth!(date) + 1;
}

const JAPANESE_ERA_STARTS: { era: string; date: [number, number, number] }[] = [
  { era: "Meiji", date: [1868, 9, 23] },
  { era: "Taishō", date: [1912, 6, 30] },
  { era: "Shōwa", date: [1926, 11, 25] },
  { era: "Heisei", date: [1989, 0, 8] },
  { era: "Reiwa", date: [2019, 4, 1] }
];

function isBeforeDate(date: Date, [year, month, day]: [number, number, number]) {
  return createUtcDate(date.getFullYear(), date.getMonth(), date.getDate()) <
    createUtcDate(year, month, day);
}

function setGregorianYear(date: Date, year: number) {
  const month = date.getMonth();
  date.setFullYear(year, month, Math.min(date.getDate(), daysInGregorianMonth(year, month)));
}

export function setCalendarDatePart(
  date: Date,
  calendar: CalendarSystem,
  part: "year" | "month" | "day",
  value: number
): Date {
  if (!GREGORIAN_ALIGNED.has(calendar)) {
    const overrides = createCalendarDateLibOverrides(calendar)!;
    if (part === "year") {
      return overrides.setYear!(date, Math.min(9999, Math.max(1, value)));
    }
    if (part === "month") {
      const clamped = clampNumber(
        value,
        1,
        getCalendarMonthsInYear(date, calendar)
      );
      return overrides.setMonth!(date, clamped - 1);
    }
    const clamped = clampNumber(
      value,
      1,
      getCalendarDaysInMonth(date, calendar)
    );
    const next = addDays(overrides.startOfMonth!(date), clamped - 1);
    next.setHours(
      date.getHours(),
      date.getMinutes(),
      date.getSeconds(),
      date.getMilliseconds()
    );
    return next;
  }

  const next = constructFrom(date, date.getTime());
  if (part === "year") {
    const originalYear = date.getFullYear();
    let gregorianYear = value;
    if (calendar === "buddhist") {
      gregorianYear = value - 543;
    } else if (calendar === "roc") {
      if (!(value >= 1)) return next;
      gregorianYear = originalYear < 1912 ? 1912 - value : 1911 + value;
    } else if (calendar === "japanese") {
      if (!(value >= 1)) return next;
      const { year, era } = getCalendarDateParts(date, calendar);
      gregorianYear = originalYear - year + value;
      const start = JAPANESE_ERA_STARTS.find(entry => entry.era === era);
      const end = start && JAPANESE_ERA_STARTS[JAPANESE_ERA_STARTS.indexOf(start) + 1];
      setGregorianYear(next, clampNumber(gregorianYear, -9999, 9999));
      if (start && isBeforeDate(next, start.date)) next.setFullYear(...start.date);
      if (end && !isBeforeDate(next, end.date)) {
        const [year, month, day] = end.date;
        next.setFullYear(year, month, day - 1);
      }
      return getCalendarDateParts(next, calendar).era === era ? next : constructFrom(date, date);
    }
    setGregorianYear(next, clampNumber(gregorianYear, -9999, 9999));
    return next;
  }

  if (part === "month") {
    const month = clampNumber(value, 1, 12) - 1;
    const day = clampNumber(
      next.getDate(),
      1,
      daysInGregorianMonth(next.getFullYear(), month)
    );
    next.setMonth(month, day);
    return next;
  }

  const day = clampNumber(
    value,
    1,
    daysInGregorianMonth(next.getFullYear(), next.getMonth())
  );
  next.setDate(day);
  return next;
}

/** Month segments wrap within the year. Use DateLib.addMonths for navigation across years. */
export function stepCalendarDatePart(
  date: Date,
  calendar: CalendarSystem,
  part: "year" | "month" | "day",
  delta: 1 | -1
): Date {
  if (part === "day") {
    const next = constructFrom(date, date.getTime());
    next.setDate(next.getDate() + delta);
    return next;
  }

  if (part === "year" && (calendar === "japanese" || calendar === "roc")) {
    return setCalendarDatePart(date, calendar, part, getCalendarDateParts(date, calendar).year + delta);
  }

  if (!GREGORIAN_ALIGNED.has(calendar)) {
    const overrides = createCalendarDateLibOverrides(calendar)!;
    if (part === "year") {
      return overrides.addYears!(date, delta);
    }
    const monthsInYear = getCalendarMonthsInYear(date, calendar);
    const current = getCalendarMonthNumber(date, calendar) - 1;
    const month = (current + delta + monthsInYear) % monthsInYear;
    return overrides.setMonth!(date, month);
  }

  const next = constructFrom(date, date.getTime());
  if (part === "year") {
    const year = next.getFullYear() + delta;
    const day = clampNumber(
      next.getDate(),
      1,
      daysInGregorianMonth(year, next.getMonth())
    );
    next.setFullYear(year, next.getMonth(), day);
    return next;
  }
  const month = (next.getMonth() + delta + 12) % 12;
  const day = clampNumber(
    next.getDate(),
    1,
    daysInGregorianMonth(next.getFullYear(), month)
  );
  next.setMonth(month, day);
  return next;
}

/* -------------------------------------------------------------------------- */
/* react-day-picker formatters                                                */
/* -------------------------------------------------------------------------- */

export function createCalendarFormatters(
  calendar: CalendarSystem | undefined,
  localeCode?: string,
  numerals?: CalendarNumerals
): Partial<Formatters> {
  if ((!calendar || calendar === "gregory") && !numerals) {
    return {};
  }
  // Always pin the calendar: locales such as `fa` or `th` default to their own.
  const tag = buildCalendarLocaleTag(
    localeCode ?? "en-US",
    calendar ?? "gregory",
    numerals
  );
  const formatWith = (date: Date, options: Intl.DateTimeFormatOptions) =>
    getFormatter(tag, date instanceof WallDate ? { ...options, timeZone: "UTC" } : options).format(date);

  const formatYear = (date: Date) =>
    formatWith(date, {
      year: "numeric",
      ...(calendar === "japanese" ? { era: "long" as const } : {})
    });

  return {
    formatDay: (date: Date) =>
      getFormatter(tag, { day: "numeric", ...(date instanceof WallDate ? { timeZone: "UTC" } : {}) })
        .formatToParts(date)
        .find(part => part.type === "day")?.value ?? String(date.getDate()),
    formatCaption: (date: Date) =>
      formatWith(date, {
        year: "numeric",
        month: "long",
        ...(calendar === "japanese" ? { era: "long" as const } : {})
      }),
    formatMonthDropdown: (date: Date) => formatWith(date, { month: "short" }),
    formatYearDropdown: (date: Date) => {
      if (calendar !== "japanese") {
        return formatYear(date);
      }
      // A Gregorian year can span two eras (e.g. 2019: Heisei 31 / Reiwa 1).
      const start = formatYear(date);
      const yearEnd = constructFrom(date, date.getTime());
      yearEnd.setMonth(11, 31);
      const end = formatYear(yearEnd);
      return start === end ? start : `${start} / ${end}`;
    },
    formatWeekdayName: (date: Date) => {
      const short = formatWith(date, { weekday: "short" });
      return short.replace(/\.$/, "").length > 3
        ? formatWith(date, { weekday: "narrow" })
        : short;
    }
  };
}
