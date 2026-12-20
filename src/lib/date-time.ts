import { format, startOfDay, type Locale } from "date-fns";
import { ko } from "date-fns/locale";

export type HourCycle = 12 | 24;
export type Meridiem = "AM" | "PM";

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
  meridiem?: Meridiem
): Date {
  const next = normalizeToMinute(date);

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

export function setMinutesValue(date: Date, minutes: number): Date {
  const next = normalizeToMinute(date);
  const clamped = Math.min(59, Math.max(0, Math.trunc(minutes)));
  next.setMinutes(clamped);
  return next;
}

export function toggleMeridiem(date: Date, targetMeridiem: Meridiem): Date {
  const next = normalizeToMinute(date);
  if (getMeridiem(next) === targetMeridiem) {
    return next;
  }
  const hours = next.getHours();
  next.setHours(targetMeridiem === "PM" ? hours + 12 : hours - 12);
  return next;
}

export function mergeDatePreserveTime(selectedDay: Date, timeSource: Date): Date {
  return new Date(
    selectedDay.getFullYear(),
    selectedDay.getMonth(),
    selectedDay.getDate(),
    timeSource.getHours(),
    timeSource.getMinutes(),
    0,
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

export function parseTimeSegmentInput(
  raw: string,
  segment: "hour" | "minute",
  hourCycle: HourCycle
): number | null {
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) {
    return null;
  }

  const numeric = Number.parseInt(trimmed, 10);
  if (segment === "minute") {
    return numeric >= 0 && numeric <= 59 ? numeric : null;
  }

  if (hourCycle === 24) {
    return numeric >= 0 && numeric <= 23 ? numeric : null;
  }

  return numeric >= 1 && numeric <= 12 ? numeric : null;
}

export function stepTimeSegment(
  date: Date,
  segment: "hour" | "minute",
  delta: 1 | -1,
  minuteStep = 1
): Date {
  const next = normalizeToMinute(date);

  if (segment === "hour") {
    const nextHour = (next.getHours() + delta + 24) % 24;
    next.setHours(nextHour);
    return next;
  }

  const step = normalizeMinuteStep(minuteStep);
  const nextMinute = (next.getMinutes() + delta * step + 60) % 60;
  next.setMinutes(nextMinute);
  return next;
}

export function clampDateTime(
  date: Date,
  minDate?: Date,
  maxDate?: Date
): Date {
  const normalized = normalizeToMinute(date);

  if (minDate) {
    const minNormalized = normalizeToMinute(minDate);
    if (normalized.getTime() < minNormalized.getTime()) {
      return minNormalized;
    }
  }

  if (maxDate) {
    const maxNormalized = normalizeToMinute(maxDate);
    if (normalized.getTime() > maxNormalized.getTime()) {
      return maxNormalized;
    }
  }

  return normalized;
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

export function isKoreanLocale(locale?: Locale): boolean {
  const code = locale?.code ?? "ko";
  return code.toLowerCase().startsWith("ko");
}

export function formatDateTimeDisplay(
  date: Date,
  options?: {
    locale?: Locale;
    formatStr?: string;
    hourCycle?: HourCycle;
  }
): string {
  const locale = options?.locale ?? ko;
  const hourCycle = options?.hourCycle ?? 12;
  const defaultFormat = isKoreanLocale(locale)
    ? hourCycle === 24
      ? "yyyy년 M월 d일 (EEE) HH:mm"
      : "yyyy년 M월 d일 (EEE) a hh:mm"
    : hourCycle === 24
      ? "MMM d, yyyy (EEE) HH:mm"
      : "MMM d, yyyy (EEE) hh:mm a";
  const formatStr = options?.formatStr ?? defaultFormat;

  return format(date, formatStr, { locale });
}

export function padTwoDigits(value: number): string {
  return String(value).padStart(2, "0");
}
