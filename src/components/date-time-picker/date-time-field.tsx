import * as React from "react";
import type { Locale } from "date-fns";
import { ko } from "date-fns/locale";
import {
  getCalendarDateParts,
  getCalendarDaysInMonth,
  getCalendarMonthNumber,
  getCalendarMonthsInYear,
  getLocaleDateSegmentOrder,
  getLocaleDirection,
  normalizeLocalizedDigits,
  setCalendarDatePart,
  stepCalendarDatePart,
  type CalendarSystem,
  type DateSegmentOrder,
  type TextDirection
} from "@/lib/calendar-systems";
import {
  fromZonedWallDate,
  getDisplayHour,
  getMeridiem,
  getTimeZoneShortName,
  isValidDate,
  normalizeToGranularity,
  padTwoDigits,
  setHourInCycle,
  setMinutesValue,
  setSecondsValue,
  stepTimeSegment,
  toggleMeridiem,
  toZonedWallDate,
  type DateTimeGranularity,
  type HourCycle
} from "@/lib/date-time";
import { cn } from "@/lib/utils";
import {
  dateTimePickerStyles as styles,
  resolveDefaultLabels
} from "./date-time-picker.styles";

export interface DateTimeFieldProps {
  id?: string;
  value: Date | null;
  onChange: (next: Date | null) => void;
  hourCycle?: HourCycle;
  minuteStep?: number;
  secondStep?: number;
  granularity?: DateTimeGranularity;
  showSeconds?: boolean;
  locale?: Locale;
  timeZone?: string;
  showTimeZone?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  "aria-invalid"?: boolean | "true" | "false";
  "aria-describedby"?: string;
  nowProvider?: () => Date;
  className?: string;
  dir?: TextDirection;
  dateOrder?: DateSegmentOrder | "auto";
  calendar?: CalendarSystem;
  labels?: {
    year?: string;
    month?: string;
    day?: string;
    hour?: string;
    minute?: string;
    second?: string;
    meridiem?: string;
    am?: string;
    pm?: string;
  };
}

type SegmentKey = "year" | "month" | "day" | "hour" | "minute" | "second";
type DateSegmentKey = "year" | "month" | "day";

const DATE_SEGMENTS: Record<DateSegmentOrder, DateSegmentKey[]> = {
  ymd: ["year", "month", "day"],
  mdy: ["month", "day", "year"],
  dmy: ["day", "month", "year"]
};

export function DateTimeField({
  id,
  value,
  onChange,
  hourCycle = 12,
  minuteStep = 1,
  secondStep = 1,
  granularity = "minute",
  showSeconds = false,
  locale = ko,
  timeZone,
  showTimeZone = false,
  disabled = false,
  readOnly = false,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  nowProvider = () => new Date(),
  className,
  dir,
  dateOrder = "ymd",
  calendar = "gregory",
  labels
}: DateTimeFieldProps) {
  const defaults = resolveDefaultLabels(locale);
  const resolvedDir = dir ?? getLocaleDirection(locale);
  const resolvedOrder =
    dateOrder === "auto" ? getLocaleDateSegmentOrder(locale) : dateOrder;
  const yearMaxLength = calendar === "japanese" ? 2 : calendar === "roc" ? 3 : 4;
  const yearMinDigits = calendar === "japanese" ? 1 : yearMaxLength;
  const resolvedGranularity: DateTimeGranularity = showSeconds
    ? "second"
    : granularity;
  const hasHour = resolvedGranularity !== "day";
  const hasMinute =
    resolvedGranularity === "minute" || resolvedGranularity === "second";
  const hasSecond = resolvedGranularity === "second";

  const safeValue = isValidDate(value) ? value : null;
  const wallValue = React.useMemo(() => {
    const base = safeValue ?? nowProvider();
    const normalized = timeZone ? toZonedWallDate(base, timeZone) : base;
    return normalizeToGranularity(normalized, resolvedGranularity);
  }, [safeValue, nowProvider, timeZone, resolvedGranularity]);

  const segments: SegmentKey[] = React.useMemo(() => {
    const list: SegmentKey[] = [...DATE_SEGMENTS[resolvedOrder]];
    if (hasHour) list.push("hour");
    if (hasMinute) list.push("minute");
    if (hasSecond) list.push("second");
    return list;
  }, [resolvedOrder, hasHour, hasMinute, hasSecond]);

  const refs = React.useRef<Record<SegmentKey, HTMLInputElement | null>>({
    year: null,
    month: null,
    day: null,
    hour: null,
    minute: null,
    second: null
  });

  const emitWall = (nextWall: Date) => {
    if (disabled || readOnly) {
      return;
    }
    const normalized = normalizeToGranularity(nextWall, resolvedGranularity);
    onChange(timeZone ? fromZonedWallDate(normalized, timeZone) : normalized);
  };

  const focusAdjacent = (current: SegmentKey, delta: 1 | -1) => {
    const index = segments.indexOf(current);
    const target = segments[index + delta];
    if (target) {
      refs.current[target]?.focus();
      refs.current[target]?.select();
    }
  };

  // Alternates so CSS restarts the shake on consecutive rejections.
  const [shakeTick, setShakeTick] = React.useState<0 | 1>();
  const shake = () => setShakeTick(previous => (previous === 0 ? 1 : 0));

  const handleSegmentChange = (segment: SegmentKey, input: string) => {
    const raw = normalizeLocalizedDigits(input);
    if (!/^\d*$/.test(raw)) {
      shake();
      return;
    }
    if (raw === "") {
      return;
    }
    const numeric = Number.parseInt(raw, 10);
    const next = new Date(wallValue.getTime());
    const segmentMax: Record<SegmentKey, number> = {
      year: 9999,
      month: getCalendarMonthsInYear(next, calendar),
      day: getCalendarDaysInMonth(next, calendar),
      hour: hourCycle === 24 ? 23 : 12,
      minute: 59,
      second: 59
    };
    // Out-of-range values are still clamped below; the shake only signals it.
    if (numeric > segmentMax[segment]) {
      shake();
    }

    if (segment === "year") {
      if (raw.length < yearMinDigits) {
        return;
      }
      emitWall(setCalendarDatePart(next, calendar, "year", numeric));
      if (raw.length >= yearMaxLength) focusAdjacent(segment, 1);
      return;
    }

    if (segment === "month") {
      emitWall(setCalendarDatePart(next, calendar, "month", numeric));
      if (raw.length >= 2) focusAdjacent(segment, 1);
      return;
    }

    if (segment === "day") {
      emitWall(setCalendarDatePart(next, calendar, "day", numeric));
      if (raw.length >= 2) focusAdjacent(segment, 1);
      return;
    }

    if (segment === "hour") {
      const updated = setHourInCycle(
        next,
        numeric,
        hourCycle,
        getMeridiem(next),
        hasSecond
      );
      emitWall(updated);
      if (raw.length >= 2) focusAdjacent(segment, 1);
      return;
    }

    if (segment === "minute") {
      emitWall(setMinutesValue(next, numeric, hasSecond));
      if (raw.length >= 2) focusAdjacent(segment, 1);
      return;
    }

    emitWall(setSecondsValue(next, numeric));
  };

  const handleKeyDown = (
    segment: SegmentKey,
    event: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (disabled || readOnly) {
      return;
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      focusAdjacent(segment, -1);
      return;
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      focusAdjacent(segment, 1);
      return;
    }

    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      const delta: 1 | -1 = event.key === "ArrowUp" ? 1 : -1;
      const next = new Date(wallValue.getTime());

      if (
        segment === "year" ||
        segment === "month" ||
        segment === "day"
      ) {
        emitWall(stepCalendarDatePart(next, calendar, segment, delta));
      } else {
        const step = segment === "second" ? secondStep : minuteStep;
        emitWall(stepTimeSegment(next, segment, delta, step, hasSecond));
      }
      return;
    }

    if (hourCycle === 12 && hasHour) {
      if (event.key === "a" || event.key === "A") {
        event.preventDefault();
        emitWall(toggleMeridiem(wallValue, "AM", hasSecond));
      } else if (event.key === "p" || event.key === "P") {
        event.preventDefault();
        emitWall(toggleMeridiem(wallValue, "PM", hasSecond));
      }
    }
  };

  const tzLabel =
    timeZone && showTimeZone
      ? getTimeZoneShortName(safeValue ?? nowProvider(), timeZone, locale)
      : "";

  const displayHour = padTwoDigits(getDisplayHour(wallValue, hourCycle));
  const displayMinute = padTwoDigits(wallValue.getMinutes());
  const displaySecond = padTwoDigits(wallValue.getSeconds());
  const meridiem = getMeridiem(wallValue);
  const calendarParts =
    calendar === "japanese" ||
    (calendar !== "gregory" &&
      calendar !== "buddhist" &&
      calendar !== "roc")
      ? getCalendarDateParts(wallValue, calendar, locale.code)
      : undefined;
  const japaneseEra =
    calendar === "japanese" ? calendarParts?.era : undefined;
  const calendarYear =
    calendar === "gregory"
      ? wallValue.getFullYear()
      : calendar === "buddhist"
        ? wallValue.getFullYear() + 543
        : calendar === "roc"
          ? wallValue.getFullYear() - 1911
          : (calendarParts?.year ?? wallValue.getFullYear());
  const calendarMonth = getCalendarMonthNumber(wallValue, calendar);
  const calendarDay = calendarParts?.day ?? wallValue.getDate();
  const dateValues: Record<DateSegmentKey, string> = {
    year: String(calendarYear).padStart(yearMaxLength, "0"),
    month: padTwoDigits(calendarMonth),
    day: padTwoDigits(calendarDay)
  };

  return (
    <div
      id={id}
      role="group"
      data-slot="date-time-field"
      data-invalid-shake={shakeTick}
      dir={resolvedDir}
      aria-invalid={ariaInvalid}
      aria-describedby={ariaDescribedBy}
      aria-readonly={readOnly || undefined}
      className={cn(
        styles.fieldRoot,
        disabled && "opacity-50 pointer-events-none",
        className
      )}
    >
      <span
        dir="ltr"
        data-slot="date-time-field-segments"
        className="inline-flex flex-wrap items-center gap-0.5"
      >
        {calendar === "japanese" && japaneseEra && (
          <span
            data-slot="date-time-field-era"
            className="select-none rounded bg-[var(--dtp-muted,var(--muted))] px-1 py-0.5 text-[10px] font-medium text-[var(--dtp-muted-fg,var(--muted-foreground))]"
          >
            {japaneseEra}
          </span>
        )}
        {DATE_SEGMENTS[resolvedOrder].map((segment, index) => (
          <React.Fragment key={segment}>
            {index > 0 && (
              <span aria-hidden="true" className={styles.fieldSeparator}>
                -
              </span>
            )}
            <input
              ref={el => {
                refs.current[segment] = el;
              }}
              type="text"
              inputMode="numeric"
              maxLength={segment === "year" ? yearMaxLength : 2}
              disabled={disabled}
              readOnly={readOnly}
              aria-label={labels?.[segment] ?? defaults[segment]}
              value={dateValues[segment]}
              onFocus={e => e.currentTarget.select()}
              onChange={e => handleSegmentChange(segment, e.target.value)}
              onKeyDown={e => handleKeyDown(segment, e)}
              className={cn(
                styles.fieldSegmentInput,
                segment === "year" ? "w-11" : "w-7"
              )}
            />
          </React.Fragment>
        ))}

        {hasHour && (
          <>
            <span aria-hidden="true" className="w-1.5" />
            <input
              ref={el => {
                refs.current.hour = el;
              }}
              type="text"
              inputMode="numeric"
              maxLength={2}
              disabled={disabled}
              readOnly={readOnly}
              aria-label={labels?.hour ?? defaults.hour}
              value={displayHour}
              onFocus={e => e.currentTarget.select()}
              onChange={e => handleSegmentChange("hour", e.target.value)}
              onKeyDown={e => handleKeyDown("hour", e)}
              className={cn(styles.fieldSegmentInput, "w-7")}
            />
          </>
        )}

        {hasMinute && (
          <>
            <span aria-hidden="true" className={styles.fieldSeparator}>
              :
            </span>
            <input
              ref={el => {
                refs.current.minute = el;
              }}
              type="text"
              inputMode="numeric"
              maxLength={2}
              disabled={disabled}
              readOnly={readOnly}
              aria-label={labels?.minute ?? defaults.minute}
              value={displayMinute}
              onFocus={e => e.currentTarget.select()}
              onChange={e => handleSegmentChange("minute", e.target.value)}
              onKeyDown={e => handleKeyDown("minute", e)}
              className={cn(styles.fieldSegmentInput, "w-7")}
            />
          </>
        )}

        {hasSecond && (
          <>
            <span aria-hidden="true" className={styles.fieldSeparator}>
              :
            </span>
            <input
              ref={el => {
                refs.current.second = el;
              }}
              type="text"
              inputMode="numeric"
              maxLength={2}
              disabled={disabled}
              readOnly={readOnly}
              aria-label={labels?.second ?? defaults.second}
              value={displaySecond}
              onFocus={e => e.currentTarget.select()}
              onChange={e => handleSegmentChange("second", e.target.value)}
              onKeyDown={e => handleKeyDown("second", e)}
              className={cn(styles.fieldSegmentInput, "w-7")}
            />
          </>
        )}
      </span>

      {hasHour && hourCycle === 12 && (
        <button
          type="button"
          disabled={disabled || readOnly}
          aria-label={labels?.meridiem ?? defaults.meridiem}
          onClick={() =>
            emitWall(
              toggleMeridiem(
                wallValue,
                meridiem === "AM" ? "PM" : "AM",
                hasSecond
              )
            )
          }
          className={cn(
            styles.fieldSegmentInput,
            "ms-0.5 cursor-pointer px-1 text-xs font-semibold hover:bg-[var(--dtp-hover-bg,var(--accent))]"
          )}
        >
          {meridiem === "AM"
            ? (labels?.am ?? defaults.am)
            : (labels?.pm ?? defaults.pm)}
        </button>
      )}

      {tzLabel && (
        <span className="ms-1 rounded bg-[var(--dtp-muted,var(--muted))] px-1 py-0.5 text-[10px] font-medium text-[var(--dtp-muted-fg,var(--muted-foreground))]">
          {tzLabel}
        </span>
      )}
    </div>
  );
}
