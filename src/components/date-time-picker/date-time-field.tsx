import * as React from "react";
import type { Locale } from "date-fns";
import { ko } from "date-fns/locale";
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
}

type SegmentKey = "year" | "month" | "day" | "hour" | "minute" | "second";

function clampDaysInMonth(year: number, monthIndex: number, day: number): number {
  const maxDay = new Date(year, monthIndex + 1, 0).getDate();
  return Math.min(maxDay, Math.max(1, day));
}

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
  className
}: DateTimeFieldProps) {
  const defaults = resolveDefaultLabels(locale);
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
    const list: SegmentKey[] = ["year", "month", "day"];
    if (hasHour) list.push("hour");
    if (hasMinute) list.push("minute");
    if (hasSecond) list.push("second");
    return list;
  }, [hasHour, hasMinute, hasSecond]);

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

  const handleSegmentChange = (segment: SegmentKey, raw: string) => {
    if (!/^\d*$/.test(raw)) {
      return;
    }
    if (raw === "") {
      return;
    }
    const numeric = Number.parseInt(raw, 10);
    const next = new Date(wallValue.getTime());

    if (segment === "year") {
      if (raw.length < 4) {
        return;
      }
      const year = Math.min(9999, Math.max(1900, numeric));
      const day = clampDaysInMonth(year, next.getMonth(), next.getDate());
      next.setFullYear(year, next.getMonth(), day);
      emitWall(next);
      focusAdjacent(segment, 1);
      return;
    }

    if (segment === "month") {
      const month = Math.min(12, Math.max(1, numeric));
      const day = clampDaysInMonth(next.getFullYear(), month - 1, next.getDate());
      next.setMonth(month - 1, day);
      emitWall(next);
      if (raw.length >= 2) focusAdjacent(segment, 1);
      return;
    }

    if (segment === "day") {
      const day = clampDaysInMonth(next.getFullYear(), next.getMonth(), numeric);
      next.setDate(day);
      emitWall(next);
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

      if (segment === "year") {
        const year = next.getFullYear() + delta;
        const day = clampDaysInMonth(year, next.getMonth(), next.getDate());
        next.setFullYear(year, next.getMonth(), day);
        emitWall(next);
      } else if (segment === "month") {
        const month = (next.getMonth() + delta + 12) % 12;
        const day = clampDaysInMonth(next.getFullYear(), month, next.getDate());
        next.setMonth(month, day);
        emitWall(next);
      } else if (segment === "day") {
        next.setDate(next.getDate() + delta);
        emitWall(next);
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

  const displayYear = String(wallValue.getFullYear()).padStart(4, "0");
  const displayMonth = padTwoDigits(wallValue.getMonth() + 1);
  const displayDay = padTwoDigits(wallValue.getDate());
  const displayHour = padTwoDigits(getDisplayHour(wallValue, hourCycle));
  const displayMinute = padTwoDigits(wallValue.getMinutes());
  const displaySecond = padTwoDigits(wallValue.getSeconds());
  const meridiem = getMeridiem(wallValue);

  return (
    <div
      id={id}
      role="group"
      data-slot="date-time-field"
      aria-invalid={ariaInvalid}
      aria-describedby={ariaDescribedBy}
      aria-readonly={readOnly || undefined}
      className={cn(
        styles.fieldRoot,
        disabled && "opacity-50 pointer-events-none",
        className
      )}
    >
      <input
        ref={el => {
          refs.current.year = el;
        }}
        type="text"
        inputMode="numeric"
        maxLength={4}
        disabled={disabled}
        readOnly={readOnly}
        aria-label="Year"
        value={displayYear}
        onFocus={e => e.currentTarget.select()}
        onChange={e => handleSegmentChange("year", e.target.value)}
        onKeyDown={e => handleKeyDown("year", e)}
        className={cn(styles.fieldSegmentInput, "w-11")}
      />
      <span aria-hidden="true" className={styles.fieldSeparator}>
        -
      </span>
      <input
        ref={el => {
          refs.current.month = el;
        }}
        type="text"
        inputMode="numeric"
        maxLength={2}
        disabled={disabled}
        readOnly={readOnly}
        aria-label="Month"
        value={displayMonth}
        onFocus={e => e.currentTarget.select()}
        onChange={e => handleSegmentChange("month", e.target.value)}
        onKeyDown={e => handleKeyDown("month", e)}
        className={cn(styles.fieldSegmentInput, "w-7")}
      />
      <span aria-hidden="true" className={styles.fieldSeparator}>
        -
      </span>
      <input
        ref={el => {
          refs.current.day = el;
        }}
        type="text"
        inputMode="numeric"
        maxLength={2}
        disabled={disabled}
        readOnly={readOnly}
        aria-label="Day"
        value={displayDay}
        onFocus={e => e.currentTarget.select()}
        onChange={e => handleSegmentChange("day", e.target.value)}
        onKeyDown={e => handleKeyDown("day", e)}
        className={cn(styles.fieldSegmentInput, "w-7")}
      />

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
            aria-label={defaults.hour}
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
            aria-label={defaults.minute}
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
            aria-label={defaults.second}
            value={displaySecond}
            onFocus={e => e.currentTarget.select()}
            onChange={e => handleSegmentChange("second", e.target.value)}
            onKeyDown={e => handleKeyDown("second", e)}
            className={cn(styles.fieldSegmentInput, "w-7")}
          />
        </>
      )}

      {hasHour && hourCycle === 12 && (
        <button
          type="button"
          disabled={disabled || readOnly}
          aria-label={defaults.meridiem}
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
            "ml-0.5 cursor-pointer px-1 text-xs font-semibold hover:bg-[var(--dtp-hover-bg,var(--accent))]"
          )}
        >
          {meridiem}
        </button>
      )}

      {tzLabel && (
        <span className="ml-1 rounded bg-[var(--dtp-muted,var(--muted))] px-1 py-0.5 text-[10px] font-medium text-[var(--dtp-muted-fg,var(--muted-foreground))]">
          {tzLabel}
        </span>
      )}
    </div>
  );
}
