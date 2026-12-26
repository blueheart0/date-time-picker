import * as React from "react";
import { constructFrom, type Locale } from "date-fns";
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
  isCandidateDisabled?: (date: Date) => boolean;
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
  "aria-label"?: string;
  "aria-labelledby"?: string;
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
type SegmentDraft = { segment: SegmentKey; text: string };

const DATE_SEGMENTS: Record<DateSegmentOrder, DateSegmentKey[]> = {
  ymd: ["year", "month", "day"],
  mdy: ["month", "day", "year"],
  dmy: ["day", "month", "year"]
};

export function DateTimeField({
  id,
  value,
  onChange,
  isCandidateDisabled,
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
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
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
  const yearMinDigits = calendar === "japanese" || calendar === "roc" ? 1 : yearMaxLength;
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

  const beforeRoc = calendar === "roc" && wallValue.getFullYear() < 1912;
  const yearInputLength = beforeRoc ? 4 : yearMaxLength;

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
    const candidate = timeZone ? fromZonedWallDate(normalized, timeZone, safeValue) : normalized;
    if (!isCandidateDisabled?.(candidate)) onChange(candidate);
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

  const [draft, setDraft] = React.useState<SegmentDraft | null>(null);
  const draftRef = React.useRef<SegmentDraft | null>(null);
  const updateDraft = (next: SegmentDraft | null) => {
    draftRef.current = next;
    setDraft(next);
  };

  const commitSegment = (segment: SegmentKey, raw: string) => {
    if (segment === "year" && raw.length < yearMinDigits) return;

    const numeric = Number.parseInt(raw, 10);
    const next = constructFrom(wallValue, wallValue.getTime());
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

    if (segment === "year" || segment === "month" || segment === "day") {
      emitWall(setCalendarDatePart(next, calendar, segment, numeric));
    } else if (segment === "hour") {
      emitWall(setHourInCycle(next, numeric, hourCycle, getMeridiem(next), hasSecond));
    } else if (segment === "minute") {
      emitWall(setMinutesValue(next, numeric, hasSecond));
    } else {
      emitWall(setSecondsValue(next, numeric));
    }
  };

  const commitDraft = (segment: SegmentKey) => {
    const current = draftRef.current;
    if (current?.segment !== segment) return;
    updateDraft(null);
    if (current.text && !disabled && !readOnly) commitSegment(segment, current.text);
  };

  const handleSegmentChange = (segment: SegmentKey, input: string) => {
    if (disabled || readOnly) return;
    const raw = normalizeLocalizedDigits(input);
    if (!/^\d*$/.test(raw)) {
      updateDraft(null);
      shake();
      return;
    }
    const maxLength = segment === "year" ? yearInputLength : 2;
    if (raw.length < maxLength) {
      updateDraft({ segment, text: raw });
      return;
    }
    updateDraft(null);
    commitSegment(segment, raw);
    focusAdjacent(segment, 1);
  };

  const handleKeyDown = (
    segment: SegmentKey,
    event: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (disabled || readOnly) {
      return;
    }

    if (event.key === "Escape" && draftRef.current?.segment === segment) {
      event.preventDefault();
      event.stopPropagation();
      updateDraft(null);
      return;
    }
    if (event.key === "Enter" && draftRef.current?.segment === segment) {
      event.preventDefault();
      commitDraft(segment);
      return;
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      commitDraft(segment);
      focusAdjacent(segment, -1);
      return;
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      commitDraft(segment);
      focusAdjacent(segment, 1);
      return;
    }

    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      updateDraft(null);
      const delta: 1 | -1 = event.key === "ArrowUp" ? 1 : -1;
      const next = constructFrom(wallValue, wallValue.getTime());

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
    calendar !== "gregory" && calendar !== "buddhist"
      ? getCalendarDateParts(wallValue, calendar, locale.code)
      : undefined;
  const eraBadge = calendar === "japanese" || beforeRoc ? calendarParts?.era : undefined;
  const calendarYear =
    calendar === "gregory"
      ? wallValue.getFullYear()
      : calendar === "buddhist"
        ? wallValue.getFullYear() + 543
        : (calendarParts?.year ?? wallValue.getFullYear());
  const calendarMonth = getCalendarMonthNumber(wallValue, calendar);
  const calendarDay = calendarParts?.day ?? wallValue.getDate();
  const dateValues: Record<DateSegmentKey, string> = {
    year: String(calendarYear).padStart(yearMaxLength, "0"),
    month: padTwoDigits(calendarMonth),
    day: padTwoDigits(calendarDay)
  };

  const firstSegment = segments[0];
  const renderSegment = (segment: SegmentKey, value: string) => (
    <input
      ref={el => {
        refs.current[segment] = el;
      }}
      type="text"
      inputMode="numeric"
      maxLength={segment === "year" ? yearInputLength : 2}
      disabled={disabled}
      readOnly={readOnly}
      {...(segment === firstSegment && (id || ariaLabel || ariaLabelledBy) ? {
        id,
        "aria-label": ariaLabel,
        "aria-labelledby": ariaLabelledBy,
        "aria-invalid": ariaInvalid,
        "aria-describedby": ariaDescribedBy,
        // The native label supplies the name when present. Keep a fallback for id-only fields.
        title: labels?.[segment] ?? defaults[segment]
      } : { "aria-label": labels?.[segment] ?? defaults[segment] })}
      {...(segment === "month" && calendarParts?.monthLabel ? {
        role: "spinbutton",
        "aria-valuenow": calendarMonth,
        "aria-valuetext": calendarParts.monthLabel
      } : {})}
      value={draft?.segment === segment ? draft.text : value}
      onFocus={event => event.currentTarget.select()}
      onBlur={() => commitDraft(segment)}
      onChange={event => handleSegmentChange(segment, event.currentTarget.value)}
      onKeyDown={event => handleKeyDown(segment, event)}
      className={cn(styles.fieldSegmentInput, segment === "year" ? "w-11" : "w-7")}
    />
  );

  return (
    <div
      role="group"
      data-slot="date-time-field"
      data-invalid-shake={shakeTick}
      dir={resolvedDir}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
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
        {eraBadge && (
          <span
            data-slot="date-time-field-era"
            className="select-none rounded bg-[var(--dtp-muted,var(--muted))] px-1 py-0.5 text-[10px] font-medium text-[var(--dtp-muted-fg,var(--muted-foreground))]"
          >
            {eraBadge}
          </span>
        )}
        {DATE_SEGMENTS[resolvedOrder].map((segment, index) => (
          <React.Fragment key={segment}>
            {index > 0 && (
              <span aria-hidden="true" className={styles.fieldSeparator}>
                -
              </span>
            )}
            {renderSegment(segment, dateValues[segment])}
            {segment === "month" && calendarParts?.isLeapMonth && (
              <span data-slot="date-time-field-leap-month" aria-hidden="true" className="text-[10px]">
                {calendarParts.monthLabel}
              </span>
            )}
          </React.Fragment>
        ))}

        {hasHour && (
          <>
            <span aria-hidden="true" className="w-1.5" />
            {renderSegment("hour", displayHour)}
          </>
        )}

        {hasMinute && (
          <>
            <span aria-hidden="true" className={styles.fieldSeparator}>
              :
            </span>
            {renderSegment("minute", displayMinute)}
          </>
        )}

        {hasSecond && (
          <>
            <span aria-hidden="true" className={styles.fieldSeparator}>
              :
            </span>
            {renderSegment("second", displaySecond)}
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
