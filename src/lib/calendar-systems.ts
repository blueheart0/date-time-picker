import type { Locale } from "date-fns";
import { addDays } from "date-fns/addDays";
import type { DateLib, Formatters } from "react-day-picker";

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
          .formatToParts(new Date(2026, 4, 15))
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
    return hit;
  }
  const value = compute();
  if (cache.size >= MAX_CACHE_ENTRIES) {
    cache.clear();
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
      const utc = new Date(Date.UTC(2000, month, day, 12));
      utc.setUTCFullYear(year, month, day);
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
      const era = localeCode
        ? read(
            getFormatter(
              buildCalendarLocaleTag(localeCode, calendar, "latn"),
              options
            ).formatToParts(utc),
            "era"
          )
        : read(parts, "era");
      const monthKey = read(parts, "month") ?? "";

      return {
        ...(era ? { era } : {}),
        year: Number.parseInt(
          read(parts, "relatedYear") ?? read(parts, "year") ?? "0",
          10
        ),
        monthKey,
        monthNumber: Number.parseInt(monthKey.match(/\d+/)?.[0] ?? "", 10) || 0,
        day: Number.parseInt(read(parts, "day") ?? "0", 10)
      };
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
const MAX_MONTH_INTERVAL = 2400;
const MAX_YEAR_INTERVAL = 500;

const overridesCache = new Map<
  NonGregorianCalendar,
  Partial<typeof DateLib.prototype>
>();

function buildOverrides(
  calendar: NonGregorianCalendar
): Partial<typeof DateLib.prototype> {
  const yearMonthsCache = new Map<string, number[]>();

  const parts = (date: Date) => getCalendarDateParts(date, calendar);
  const dayNumber = (date: Date) =>
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000;
  const midnight = (date: Date) => {
    const next = new Date(date.getTime());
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
    return cursor;
  };
  const nextMonthStart = (monthStart: Date): Date => {
    let cursor = addDays(monthStart, 1);
    for (let i = 0; i < 40 && isSameMonth(cursor, monthStart); i += 1) {
      cursor = addDays(cursor, 1);
    }
    return cursor;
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
    const timestamps = remember(yearMonthsCache, `${era}|${year}`, () => {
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
    return timestamps.map(timestamp => new Date(timestamp));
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
    const steps = Math.min(Math.abs(Math.trunc(amount)), MAX_MONTH_INTERVAL);
    for (let i = 0; i < steps; i += 1) {
      cursor = amount > 0 ? nextMonthStart(cursor) : previousMonthStart(cursor);
    }
    return moveToMonth(date, cursor);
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
    const yearLength = calendar.startsWith("islamic") ? 354.367 : 365.2425;
    let probe = addDays(date, Math.round((year - current.year) * yearLength));
    for (let i = 0; i < 24 && parts(probe).year !== year; i += 1) {
      probe = addDays(probe, parts(probe).year < year ? 29 : -29);
    }
    const months = yearMonths(probe);
    const target =
      months.find(month => parts(month).monthKey === current.monthKey) ??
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
    let start = new Date(interval.start);
    let end = new Date(interval.end);
    const reversed = start > end;
    if (reversed) [start, end] = [end, start];
    const months: Date[] = [];
    let cursor = startOfMonth(start);
    while (cursor <= end && months.length < MAX_MONTH_INTERVAL) {
      months.push(cursor);
      cursor = nextMonthStart(cursor);
    }
    return reversed ? months.reverse() : months;
  };

  const eachYearOfInterval = (interval: {
    start: Date | number | string;
    end: Date | number | string;
  }): Date[] => {
    let start = new Date(interval.start);
    let end = new Date(interval.end);
    const reversed = start > end;
    if (reversed) [start, end] = [end, start];
    const years: Date[] = [];
    let cursor = startOfYear(start);
    while (cursor <= end && years.length < MAX_YEAR_INTERVAL) {
      years.push(cursor);
      // The shortest supported year has 353 days; skip close to its end.
      let next = startOfMonth(addDays(cursor, 325));
      for (let i = 0; i < 4 && isSameYear(next, cursor); i += 1) {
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
  return new Date(year, monthIndex + 1, 0).getDate();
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

  const next = new Date(date.getTime());
  if (part === "year") {
    let gregorianYear: number;
    if (calendar === "buddhist") {
      gregorianYear = clampNumber(value - 543, 1900, 9999);
    } else if (calendar === "roc") {
      gregorianYear = clampNumber(value + 1911, 1912, 9999);
    } else if (calendar === "japanese") {
      const offset =
        date.getFullYear() - getCalendarDateParts(date, "japanese").year;
      gregorianYear = clampNumber(
        offset + Math.max(1, value),
        1900,
        9999
      );
    } else {
      gregorianYear = clampNumber(value, 1900, 9999);
    }
    const month = next.getMonth();
    const day = clampNumber(
      next.getDate(),
      1,
      daysInGregorianMonth(gregorianYear, month)
    );
    next.setFullYear(gregorianYear, month, day);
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

export function stepCalendarDatePart(
  date: Date,
  calendar: CalendarSystem,
  part: "year" | "month" | "day",
  delta: 1 | -1
): Date {
  if (part === "day") {
    const next = new Date(date.getTime());
    next.setDate(next.getDate() + delta);
    return next;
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

  const next = new Date(date.getTime());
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
    getFormatter(tag, options).format(date);

  const formatYear = (date: Date) =>
    formatWith(date, {
      year: "numeric",
      ...(calendar === "japanese" ? { era: "long" as const } : {})
    });

  return {
    formatDay: (date: Date) =>
      getFormatter(tag, { day: "numeric" })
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
      const end = formatYear(new Date(date.getFullYear(), 11, 31));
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
