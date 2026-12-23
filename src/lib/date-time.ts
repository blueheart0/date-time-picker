import { format, startOfDay, type Locale } from "date-fns";
import { ko } from "date-fns/locale";
import {
  buildCalendarLocaleTag,
  normalizeLocalizedDigits,
  type CalendarNumerals,
  type CalendarSystem
} from "./calendar-systems";

export type HourCycle = 12 | 24;
export type Meridiem = "AM" | "PM";
export type DateTimeGranularity = "day" | "hour" | "minute" | "second";

export interface DateTimeRange {
  from: Date | null;
  to: Date | null;
}

export function isValidDate(date: Date | null | undefined): date is Date {
  return date instanceof Date && Number.isFinite(date.getTime());
}

export function normalizeToMinute(date: Date): Date {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    date.getHours(),
    date.getMinutes(),
    0,
    0
  );
}

export function normalizeToGranularity(
  date: Date,
  granularity: DateTimeGranularity = "minute"
): Date {
  if (granularity === "day") {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);
  }
  if (granularity === "hour") {
    return new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
      date.getHours(),
      0,
      0,
      0
    );
  }
  if (granularity === "second") {
    return new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
      date.getHours(),
      date.getMinutes(),
      date.getSeconds(),
      0
    );
  }
  return normalizeToMinute(date);
}

export function getMeridiem(date: Date): Meridiem {
  return date.getHours() >= 12 ? "PM" : "AM";
}

export function getDisplayHour(date: Date, hourCycle: HourCycle): number {
  const hours = date.getHours();
  if (hourCycle === 24) {
    return hours;
  }
  const mod = hours % 12;
  return mod === 0 ? 12 : mod;
}

export function setHourInCycle(
  date: Date,
  displayHour: number,
  hourCycle: HourCycle,
  meridiem?: Meridiem,
  preserveSeconds = false
): Date {
  const next = preserveSeconds
    ? normalizeToGranularity(date, "second")
    : normalizeToMinute(date);

  if (hourCycle === 24) {
    const clamped = Math.min(23, Math.max(0, Math.trunc(displayHour)));
    next.setHours(clamped);
    return next;
  }

  const clamped12 = Math.min(12, Math.max(1, Math.trunc(displayHour)));
  const targetMeridiem = meridiem ?? getMeridiem(next);
  const hour24 =
    targetMeridiem === "AM"
      ? clamped12 === 12
        ? 0
        : clamped12
      : clamped12 === 12
        ? 12
        : clamped12 + 12;

  next.setHours(hour24);
  return next;
}

export function setMinutesValue(
  date: Date,
  minutes: number,
  preserveSeconds = false
): Date {
  const next = preserveSeconds
    ? normalizeToGranularity(date, "second")
    : normalizeToMinute(date);
  const clamped = Math.min(59, Math.max(0, Math.trunc(minutes)));
  next.setMinutes(clamped);
  return next;
}

export function setSecondsValue(date: Date, seconds: number): Date {
  const next = normalizeToGranularity(date, "second");
  const clamped = Math.min(59, Math.max(0, Math.trunc(seconds)));
  next.setSeconds(clamped);
  return next;
}

export function toggleMeridiem(
  date: Date,
  targetMeridiem: Meridiem,
  preserveSeconds = false
): Date {
  const next = preserveSeconds
    ? normalizeToGranularity(date, "second")
    : normalizeToMinute(date);
  if (getMeridiem(next) === targetMeridiem) {
    return next;
  }
  const hours = next.getHours();
  next.setHours(targetMeridiem === "PM" ? hours + 12 : hours - 12);
  return next;
}

export function mergeDatePreserveTime(
  selectedDay: Date,
  timeSource: Date,
  preserveSeconds = false
): Date {
  return new Date(
    selectedDay.getFullYear(),
    selectedDay.getMonth(),
    selectedDay.getDate(),
    timeSource.getHours(),
    timeSource.getMinutes(),
    preserveSeconds ? timeSource.getSeconds() : 0,
    0
  );
}

export function normalizeMinuteStep(minuteStep = 1): number {
  return Number.isInteger(minuteStep) && minuteStep >= 1 && minuteStep <= 30
    ? minuteStep
    : 1;
}

export function generateHourOptions(hourCycle: HourCycle): number[] {
  if (hourCycle === 24) {
    return Array.from({ length: 24 }, (_, index) => index);
  }
  return Array.from({ length: 12 }, (_, index) => index + 1);
}

export function generateMinuteOptions(minuteStep = 1): number[] {
  const step = normalizeMinuteStep(minuteStep);
  const options: number[] = [];
  for (let minute = 0; minute < 60; minute += step) {
    options.push(minute);
  }
  return options;
}

export function generateSecondOptions(secondStep = 1): number[] {
  return generateMinuteOptions(secondStep);
}

export function parseTimeSegmentInput(
  raw: string,
  segment: "hour" | "minute" | "second",
  hourCycle: HourCycle
): number | null {
  const trimmed = normalizeLocalizedDigits(raw).trim();
  if (!/^\d+$/.test(trimmed)) {
    return null;
  }

  const numeric = Number.parseInt(trimmed, 10);
  if (segment === "minute" || segment === "second") {
    return numeric >= 0 && numeric <= 59 ? numeric : null;
  }

  if (hourCycle === 24) {
    return numeric >= 0 && numeric <= 23 ? numeric : null;
  }

  return numeric >= 1 && numeric <= 12 ? numeric : null;
}

export function stepTimeSegment(
  date: Date,
  segment: "hour" | "minute" | "second",
  delta: 1 | -1,
  step = 1,
  preserveSeconds = false
): Date {
  const next =
    segment === "second" || preserveSeconds
      ? normalizeToGranularity(date, "second")
      : normalizeToMinute(date);

  if (segment === "hour") {
    const nextHour = (next.getHours() + delta + 24) % 24;
    next.setHours(nextHour);
    return next;
  }

  const normalizedStep = normalizeMinuteStep(step);
  if (segment === "second") {
    const nextSecond = (next.getSeconds() + delta * normalizedStep + 60) % 60;
    next.setSeconds(nextSecond);
    return next;
  }

  const nextMinute = (next.getMinutes() + delta * normalizedStep + 60) % 60;
  next.setMinutes(nextMinute);
  return next;
}

export function clampDateTime(
  date: Date,
  minDate?: Date,
  maxDate?: Date,
  granularity: DateTimeGranularity = "minute"
): Date {
  const normalized = normalizeToGranularity(date, granularity);

  if (minDate) {
    const minNormalized = normalizeToGranularity(minDate, granularity);
    if (normalized.getTime() < minNormalized.getTime()) {
      return minNormalized;
    }
  }

  if (maxDate) {
    const maxNormalized = normalizeToGranularity(maxDate, granularity);
    if (normalized.getTime() > maxNormalized.getTime()) {
      return maxNormalized;
    }
  }

  return normalized;
}

export function normalizeDateTimeRange(range: DateTimeRange): DateTimeRange {
  const from = isValidDate(range.from) ? range.from : null;
  const to = isValidDate(range.to) ? range.to : null;
  if (from && to && from.getTime() > to.getTime()) {
    return { from: to, to: from };
  }
  return { from, to };
}

export interface TimeConstraintOptions {
  minDate?: Date;
  maxDate?: Date;
  disabledTime?: (date: Date) => boolean;
}

export function isTimeDisabled(
  candidate: Date,
  options?: TimeConstraintOptions
): boolean {
  const normalized = normalizeToMinute(candidate);

  if (options?.minDate) {
    const minNormalized = normalizeToMinute(options.minDate);
    if (normalized.getTime() < minNormalized.getTime()) {
      return true;
    }
  }

  if (options?.maxDate) {
    const maxNormalized = normalizeToMinute(options.maxDate);
    if (normalized.getTime() > maxNormalized.getTime()) {
      return true;
    }
  }

  return options?.disabledTime ? options.disabledTime(normalized) : false;
}

export function isMinuteDisabled(
  date: Date,
  minute: number,
  options?: TimeConstraintOptions
): boolean {
  return isTimeDisabled(setMinutesValue(date, minute), options);
}

export function isHourDisabled(
  date: Date,
  displayHour: number,
  hourCycle: HourCycle,
  meridiem: Meridiem,
  options?: TimeConstraintOptions & { minuteStep?: number }
): boolean {
  const minuteOptions = generateMinuteOptions(options?.minuteStep);
  const hourCandidate = setHourInCycle(date, displayHour, hourCycle, meridiem);
  return minuteOptions.every(minute =>
    isTimeDisabled(setMinutesValue(hourCandidate, minute), options)
  );
}

export function isMeridiemDisabled(
  date: Date,
  targetMeridiem: Meridiem,
  options?: TimeConstraintOptions & { minuteStep?: number }
): boolean {
  return generateHourOptions(12).every(hour =>
    isHourDisabled(date, hour, 12, targetMeridiem, options)
  );
}

export function isDateDisabled(
  day: Date,
  minDate?: Date,
  maxDate?: Date,
  disabledDate?: (date: Date) => boolean
): boolean {
  const dayStart = startOfDay(day).getTime();

  if (minDate && dayStart < startOfDay(minDate).getTime()) {
    return true;
  }

  if (maxDate && dayStart > startOfDay(maxDate).getTime()) {
    return true;
  }

  return disabledDate ? disabledDate(day) : false;
}

function getZonedDateParts(
  date: Date,
  timeZone: string
): {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
} {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23"
  });
  const parts = formatter.formatToParts(date);
  const lookup = (type: Intl.DateTimeFormatPartTypes): number => {
    const raw = parts.find(part => part.type === type)?.value ?? "0";
    return Number.parseInt(raw, 10);
  };
  const hourRaw = lookup("hour");
  return {
    year: lookup("year"),
    month: lookup("month"),
    day: lookup("day"),
    hour: hourRaw === 24 ? 0 : hourRaw,
    minute: lookup("minute"),
    second: lookup("second")
  };
}

export function getTimeZoneShortName(
  date: Date,
  timeZone: string,
  locale?: Locale
): string {
  try {
    const formatter = new Intl.DateTimeFormat(locale?.code ?? "en-US", {
      timeZone,
      timeZoneName: "short"
    });
    const part = formatter
      .formatToParts(date)
      .find(item => item.type === "timeZoneName");
    return part?.value ?? "";
  } catch {
    return "";
  }
}

export function toZonedWallDate(date: Date, timeZone: string): Date {
  try {
    const parts = getZonedDateParts(date, timeZone);
    return new Date(
      parts.year,
      parts.month - 1,
      parts.day,
      parts.hour,
      parts.minute,
      parts.second,
      0
    );
  } catch {
    return new Date(date.getTime());
  }
}

export function fromZonedWallDate(wallDate: Date, timeZone: string): Date {
  try {
    const targetUtc = Date.UTC(
      wallDate.getFullYear(),
      wallDate.getMonth(),
      wallDate.getDate(),
      wallDate.getHours(),
      wallDate.getMinutes(),
      wallDate.getSeconds(),
      0
    );
    let candidate = new Date(targetUtc);
    for (let pass = 0; pass < 2; pass += 1) {
      const actual = getZonedDateParts(candidate, timeZone);
      const actualUtc = Date.UTC(
        actual.year,
        actual.month - 1,
        actual.day,
        actual.hour,
        actual.minute,
        actual.second,
        0
      );
      const diff = targetUtc - actualUtc;
      if (diff === 0) {
        break;
      }
      candidate = new Date(candidate.getTime() + diff);
    }
    return candidate;
  } catch {
    return new Date(wallDate.getTime());
  }
}

export function isKoreanLocale(locale?: Locale): boolean {
  const code = locale?.code ?? "ko";
  return code.toLowerCase().startsWith("ko");
}

function getDefaultFormatString(
  locale: Locale,
  hourCycle: HourCycle,
  granularity: DateTimeGranularity
): string {
  if (isKoreanLocale(locale)) {
    if (granularity === "day") return "yyyy년 M월 d일 (EEE)";
    if (granularity === "hour") {
      return hourCycle === 24
        ? "yyyy년 M월 d일 (EEE) HH시"
        : "yyyy년 M월 d일 (EEE) a hh시";
    }
    if (granularity === "second") {
      return hourCycle === 24
        ? "yyyy년 M월 d일 (EEE) HH:mm:ss"
        : "yyyy년 M월 d일 (EEE) a hh:mm:ss";
    }
    return hourCycle === 24
      ? "yyyy년 M월 d일 (EEE) HH:mm"
      : "yyyy년 M월 d일 (EEE) a hh:mm";
  }

  if (granularity === "day") return "MMM d, yyyy (EEE)";
  if (granularity === "hour") {
    return hourCycle === 24
      ? "MMM d, yyyy (EEE) HH'h'"
      : "MMM d, yyyy (EEE) hh a";
  }
  if (granularity === "second") {
    return hourCycle === 24
      ? "MMM d, yyyy (EEE) HH:mm:ss"
      : "MMM d, yyyy (EEE) hh:mm:ss a";
  }
  return hourCycle === 24
    ? "MMM d, yyyy (EEE) HH:mm"
    : "MMM d, yyyy (EEE) hh:mm a";
}

function formatWithIntl(
  date: Date,
  localeTag: string,
  hourCycle: HourCycle,
  granularity: DateTimeGranularity,
  timeZone?: string
): string {
  const options: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "short",
    day: "numeric",
    weekday: "short",
    timeZone
  };
  if (granularity !== "day") {
    options.hour = "2-digit";
    options.hourCycle = hourCycle === 24 ? "h23" : "h12";
    if (granularity !== "hour") options.minute = "2-digit";
    if (granularity === "second") options.second = "2-digit";
  }
  try {
    return new Intl.DateTimeFormat(localeTag, options).format(date);
  } catch {
    // An unknown time zone falls back to the local one.
    return new Intl.DateTimeFormat(localeTag, {
      ...options,
      timeZone: undefined
    }).format(date);
  }
}

export function formatDateTimeDisplay(
  date: Date,
  options?: {
    locale?: Locale;
    formatStr?: string;
    hourCycle?: HourCycle;
    granularity?: DateTimeGranularity;
    timeZone?: string;
    showTimeZone?: boolean;
    calendar?: CalendarSystem;
    numerals?: CalendarNumerals;
  }
): string {
  if (!isValidDate(date)) {
    return "";
  }
  const locale = options?.locale ?? ko;
  const hourCycle = options?.hourCycle ?? 12;
  const granularity = options?.granularity ?? "minute";
  const calendar = options?.calendar ?? "gregory";
  const useIntl =
    !options?.formatStr &&
    (calendar !== "gregory" ||
      Boolean(options?.numerals) ||
      !(isKoreanLocale(locale) || /^en\b/i.test(locale.code ?? "")));

  let formatted: string;
  if (useIntl) {
    formatted = formatWithIntl(
      date,
      buildCalendarLocaleTag(
        locale.code ?? "en-US",
        calendar,
        options?.numerals
      ),
      hourCycle,
      granularity,
      options?.timeZone
    );
  } else {
    const displayDate = options?.timeZone
      ? toZonedWallDate(date, options.timeZone)
      : date;
    const formatStr =
      options?.formatStr ??
      getDefaultFormatString(locale, hourCycle, granularity);
    formatted = format(displayDate, formatStr, { locale });
  }

  if (options?.timeZone && options.showTimeZone) {
    const tzName = getTimeZoneShortName(date, options.timeZone, locale);
    return tzName ? `${formatted} (${tzName})` : formatted;
  }

  return formatted;
}

export function padTwoDigits(value: number): string {
  return String(value).padStart(2, "0");
}
