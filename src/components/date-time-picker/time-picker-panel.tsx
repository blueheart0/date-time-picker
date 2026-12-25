import * as React from "react";
import type { Locale } from "date-fns";
import { ko } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  getLocaleDirection,
  normalizeLocalizedDigits,
  type TextDirection
} from "@/lib/calendar-systems";
import {
  clampDateTime,
  generateHourOptions,
  generateMinuteOptions,
  generateSecondOptions,
  getDisplayHour,
  getMeridiem,
  isHourDisabled,
  isMeridiemDisabled,
  isMinuteDisabled,
  isTimeDisabled,
  normalizeToGranularity,
  padTwoDigits,
  parseTimeSegmentInput,
  setHourInCycle,
  setMinutesValue,
  setSecondsValue,
  stepTimeSegment,
  toggleMeridiem,
  type HourCycle,
  type Meridiem,
  type TimeConstraintOptions
} from "@/lib/date-time";
import { cn } from "@/lib/utils";
import {
  dateTimePickerStyles as styles,
  dtpMotionClassMap,
  resolveDefaultLabels,
  type DateTimePickerClassNames,
  type DateTimePickerMotion
} from "./date-time-picker.styles";

export interface TimePickerPanelLabels {
  hour?: string;
  minute?: string;
  second?: string;
  meridiem?: string;
  am?: string;
  pm?: string;
}

export interface TimePickerPanelProps {
  value: Date;
  onChange: (next: Date) => void;
  hourCycle?: HourCycle;
  minuteStep?: number;
  showSeconds?: boolean;
  secondStep?: number;
  hideMinutes?: boolean;
  locale?: Locale;
  dir?: TextDirection;
  labels?: TimePickerPanelLabels;
  minDate?: Date;
  maxDate?: Date;
  disabledTime?: (date: Date) => boolean;
  className?: string;
  classNames?: Pick<
    DateTimePickerClassNames,
    "timeInput" | "meridiemGroup" | "meridiemButton" | "timeOption"
  >;
  style?: React.CSSProperties;
  motion?: DateTimePickerMotion;
}

export function TimePickerPanel({
  value,
  onChange,
  hourCycle = 12,
  minuteStep = 1,
  showSeconds = false,
  secondStep = 1,
  hideMinutes = false,
  locale = ko,
  dir,
  labels,
  minDate,
  maxDate,
  disabledTime,
  className,
  classNames,
  style,
  motion
}: TimePickerPanelProps) {
  const defaults = resolveDefaultLabels(locale);
  const hourLabel = labels?.hour ?? defaults.hour;
  const minuteLabel = labels?.minute ?? defaults.minute;
  const secondLabel = labels?.second ?? defaults.second;
  const meridiemLabel = labels?.meridiem ?? defaults.meridiem;
  const amLabel = labels?.am ?? defaults.am;
  const pmLabel = labels?.pm ?? defaults.pm;
  const resolvedDir = dir ?? getLocaleDirection(locale);
  const listSuffix = defaults.listSuffix;

  const preserveSeconds = showSeconds;
  const granularity = showSeconds ? "second" : hideMinutes ? "hour" : "minute";

  const currentMeridiem = getMeridiem(value);
  const currentDisplayHour = getDisplayHour(value, hourCycle);
  const currentMinute = value.getMinutes();
  const currentSecond = value.getSeconds();

  const constraintOptions: TimeConstraintOptions = React.useMemo(
    () => ({ minDate, maxDate, disabledTime }),
    [minDate, maxDate, disabledTime]
  );

  const hourInputRef = React.useRef<HTMLInputElement>(null);
  const minuteInputRef = React.useRef<HTMLInputElement>(null);
  const secondInputRef = React.useRef<HTMLInputElement>(null);
  const hourFocusedRef = React.useRef(false);
  const minuteFocusedRef = React.useRef(false);
  const secondFocusedRef = React.useRef(false);
  const hourListRef = React.useRef<HTMLDivElement>(null);
  const minuteListRef = React.useRef<HTMLDivElement>(null);
  const secondListRef = React.useRef<HTMLDivElement>(null);

  const [hourDraft, setHourDraft] = React.useState(() =>
    padTwoDigits(currentDisplayHour)
  );
  const [minuteDraft, setMinuteDraft] = React.useState(() =>
    padTwoDigits(currentMinute)
  );
  const [secondDraft, setSecondDraft] = React.useState(() =>
    padTwoDigits(currentSecond)
  );

  React.useEffect(() => {
    if (!hourFocusedRef.current) {
      setHourDraft(padTwoDigits(currentDisplayHour));
    }
  }, [currentDisplayHour]);

  React.useEffect(() => {
    if (!minuteFocusedRef.current) {
      setMinuteDraft(padTwoDigits(currentMinute));
    }
  }, [currentMinute]);

  React.useEffect(() => {
    if (!secondFocusedRef.current) {
      setSecondDraft(padTwoDigits(currentSecond));
    }
  }, [currentSecond]);

  // The first scroll (on open) is instant; later selection changes glide.
  const hasMountedRef = React.useRef(false);

  React.useEffect(() => {
    let behavior: ScrollBehavior | undefined;
    if (hasMountedRef.current) {
      const reduceMotion =
        motion === "none" ||
        window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
      behavior = reduceMotion ? "auto" : "smooth";
    }
    hasMountedRef.current = true;

    const scrollSelected = (container: HTMLDivElement | null) => {
      const selected = container?.querySelector<HTMLElement>(
        '[data-selected="true"]'
      );
      if (selected && typeof selected.scrollIntoView === "function") {
        selected.scrollIntoView(
          behavior ? { block: "nearest", behavior } : { block: "nearest" }
        );
      }
    };
    scrollSelected(hourListRef.current);
    if (!hideMinutes) {
      scrollSelected(minuteListRef.current);
    }
    if (showSeconds) {
      scrollSelected(secondListRef.current);
    }
    // `motion` is read at scroll time only; changing it must not scroll.
  }, [currentDisplayHour, currentMinute, currentSecond, hideMinutes, showSeconds]);

  const hourOptions = React.useMemo(
    () => generateHourOptions(hourCycle),
    [hourCycle]
  );
  const minuteOptions = React.useMemo(
    () => generateMinuteOptions(minuteStep),
    [minuteStep]
  );
  const secondOptions = React.useMemo(
    () => generateSecondOptions(secondStep),
    [secondStep]
  );

  const amDisabled = isMeridiemDisabled(value, "AM", {
    ...constraintOptions,
    minuteStep
  });
  const pmDisabled = isMeridiemDisabled(value, "PM", {
    ...constraintOptions,
    minuteStep
  });

  // Alternates so CSS restarts the shake on consecutive rejections.
  const [shakeTick, setShakeTick] = React.useState<0 | 1>();
  const shake = () => setShakeTick(previous => (previous === 0 ? 1 : 0));

  // `reportClamp`: also shake when min/max replaces a typed or stepped value.
  const emitIfAllowed = (
    candidate: Date,
    reportClamp = false
  ): Date | null => {
    const clamped = clampDateTime(candidate, minDate, maxDate, granularity);
    if (isTimeDisabled(clamped, constraintOptions)) {
      shake();
      return null;
    }
    if (
      reportClamp &&
      clamped.getTime() !==
        normalizeToGranularity(candidate, granularity).getTime()
    ) {
      shake();
    }
    onChange(clamped);
    return clamped;
  };

  // A first digit that can still grow ("1" of "10") is not a finished entry.
  const isCompleteEntry = (raw: string, max: number) =>
    raw.trim().length >= 2 ||
    Number(normalizeLocalizedDigits(raw)) * 10 > max;

  const handleHourInputChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const raw = event.target.value;
    setHourDraft(raw);
    const parsed = parseTimeSegmentInput(raw, "hour", hourCycle);
    if (parsed !== null) {
      emitIfAllowed(
        setHourInCycle(
          value,
          parsed,
          hourCycle,
          currentMeridiem,
          preserveSeconds
        ),
        isCompleteEntry(raw, hourCycle === 24 ? 23 : 12)
      );
      if (raw.trim().length >= 2 && !hideMinutes) {
        minuteInputRef.current?.focus();
        minuteInputRef.current?.select();
      }
    }
  };

  const handleMinuteInputChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const raw = event.target.value;
    setMinuteDraft(raw);
    const parsed = parseTimeSegmentInput(raw, "minute", hourCycle);
    if (parsed !== null) {
      emitIfAllowed(
        setMinutesValue(value, parsed, preserveSeconds),
        isCompleteEntry(raw, 59)
      );
      if (raw.trim().length >= 2 && showSeconds) {
        secondInputRef.current?.focus();
        secondInputRef.current?.select();
      }
    }
  };

  const handleSecondInputChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const raw = event.target.value;
    setSecondDraft(raw);
    const parsed = parseTimeSegmentInput(raw, "second", hourCycle);
    if (parsed !== null) {
      emitIfAllowed(
        setSecondsValue(value, parsed),
        isCompleteEntry(raw, 59)
      );
    }
  };

  const handleMeridiemClick = (target: Meridiem) => {
    emitIfAllowed(toggleMeridiem(value, target, preserveSeconds));
  };

  const handleSegmentKeyDown = (
    segment: "hour" | "minute" | "second",
    event: React.KeyboardEvent<HTMLInputElement>
  ) => {
    const step = segment === "second" ? secondStep : minuteStep;
    if (event.key === "ArrowUp") {
      event.preventDefault();
      const next = emitIfAllowed(
        stepTimeSegment(value, segment, 1, step, preserveSeconds),
        true
      );
      if (next) {
        if (segment === "hour") {
          setHourDraft(padTwoDigits(getDisplayHour(next, hourCycle)));
        } else if (segment === "minute") {
          setMinuteDraft(padTwoDigits(next.getMinutes()));
        } else {
          setSecondDraft(padTwoDigits(next.getSeconds()));
        }
      }
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      const next = emitIfAllowed(
        stepTimeSegment(value, segment, -1, step, preserveSeconds),
        true
      );
      if (next) {
        if (segment === "hour") {
          setHourDraft(padTwoDigits(getDisplayHour(next, hourCycle)));
        } else if (segment === "minute") {
          setMinuteDraft(padTwoDigits(next.getMinutes()));
        } else {
          setSecondDraft(padTwoDigits(next.getSeconds()));
        }
      }
      return;
    }

    const input = event.currentTarget;
    const isAllSelected =
      input.selectionStart === 0 && input.selectionEnd === input.value.length;
    const atEnd = isAllSelected || input.selectionStart === input.value.length;
    const atStart = isAllSelected || input.selectionStart === 0;

    if (event.key === "ArrowRight" && atEnd) {
      if (segment === "hour" && !hideMinutes) {
        event.preventDefault();
        minuteInputRef.current?.focus();
        return;
      }
      if (segment === "minute" && showSeconds) {
        event.preventDefault();
        secondInputRef.current?.focus();
        return;
      }
    }

    if (event.key === "ArrowLeft" && atStart) {
      if (segment === "second") {
        event.preventDefault();
        minuteInputRef.current?.focus();
        return;
      }
      if (segment === "minute") {
        event.preventDefault();
        hourInputRef.current?.focus();
        return;
      }
    }

    if (hourCycle === 12) {
      if ((event.key === "a" || event.key === "A") && !amDisabled) {
        event.preventDefault();
        handleMeridiemClick("AM");
      } else if ((event.key === "p" || event.key === "P") && !pmDisabled) {
        event.preventDefault();
        handleMeridiemClick("PM");
      }
    }
  };

  const inputClass = cn(
    showSeconds ? styles.timeInputCompact : styles.timeInput,
    classNames?.timeInput
  );
  const visibleColumns = showSeconds ? 3 : hideMinutes ? 1 : 2;

  return (
    <div
      data-slot="time-picker-panel"
      data-motion={motion}
      dir={resolvedDir}
      className={cn(
        showSeconds ? styles.timePanelRootWide : styles.timePanelRoot,
        motion ? dtpMotionClassMap[motion] : undefined,
        className
      )}
      style={style}
    >
      <div
        data-slot="time-picker-inputs"
        data-invalid-shake={shakeTick}
        className={styles.timeInputsSection}
      >
        <div dir="ltr" className={styles.timeInputsRow}>
          <div className={styles.timeSegmentGroup}>
            <span className={styles.timeSegmentLabel}>{hourLabel}</span>
            <Input
              ref={hourInputRef}
              aria-label={hourLabel}
              inputMode="numeric"
              maxLength={2}
              value={hourDraft}
              onFocus={() => {
                hourFocusedRef.current = true;
              }}
              onChange={handleHourInputChange}
              onBlur={() => {
                hourFocusedRef.current = false;
                setHourDraft(padTwoDigits(currentDisplayHour));
              }}
              onKeyDown={event => handleSegmentKeyDown("hour", event)}
              className={inputClass}
            />
          </div>

          {!hideMinutes && (
            <>
              <span aria-hidden="true" className={styles.timeColon}>
                :
              </span>
              <div className={styles.timeSegmentGroup}>
                <span className={styles.timeSegmentLabel}>{minuteLabel}</span>
                <Input
                  ref={minuteInputRef}
                  aria-label={minuteLabel}
                  inputMode="numeric"
                  maxLength={2}
                  value={minuteDraft}
                  onFocus={() => {
                    minuteFocusedRef.current = true;
                  }}
                  onChange={handleMinuteInputChange}
                  onBlur={() => {
                    minuteFocusedRef.current = false;
                    setMinuteDraft(padTwoDigits(currentMinute));
                  }}
                  onKeyDown={event => handleSegmentKeyDown("minute", event)}
                  className={inputClass}
                />
              </div>
            </>
          )}

          {showSeconds && (
            <>
              <span aria-hidden="true" className={styles.timeColon}>
                :
              </span>
              <div className={styles.timeSegmentGroup}>
                <span className={styles.timeSegmentLabel}>{secondLabel}</span>
                <Input
                  ref={secondInputRef}
                  aria-label={secondLabel}
                  inputMode="numeric"
                  maxLength={2}
                  value={secondDraft}
                  onFocus={() => {
                    secondFocusedRef.current = true;
                  }}
                  onChange={handleSecondInputChange}
                  onBlur={() => {
                    secondFocusedRef.current = false;
                    setSecondDraft(padTwoDigits(currentSecond));
                  }}
                  onKeyDown={event => handleSegmentKeyDown("second", event)}
                  className={inputClass}
                />
              </div>
            </>
          )}
        </div>

        {hourCycle === 12 && (
          <div
            role="group"
            data-slot="time-picker-meridiem"
            data-active-index={currentMeridiem === "PM" ? "1" : "0"}
            aria-label={meridiemLabel}
            className={cn(styles.meridiemGroup, classNames?.meridiemGroup)}
          >
            <Button
              type="button"
              size="sm"
              variant={currentMeridiem === "AM" ? "default" : "ghost"}
              aria-pressed={currentMeridiem === "AM"}
              disabled={amDisabled}
              onClick={() => handleMeridiemClick("AM")}
              className={cn(styles.meridiemItem, classNames?.meridiemButton)}
            >
              {amLabel}
            </Button>
            <Button
              type="button"
              size="sm"
              variant={currentMeridiem === "PM" ? "default" : "ghost"}
              aria-pressed={currentMeridiem === "PM"}
              disabled={pmDisabled}
              onClick={() => handleMeridiemClick("PM")}
              className={cn(styles.meridiemItem, classNames?.meridiemButton)}
            >
              {pmLabel}
            </Button>
          </div>
        )}
      </div>

      <div
        data-slot="time-picker-columns"
        dir="ltr"
        className={
          visibleColumns === 3
            ? styles.timeColumnsWrapper3
            : visibleColumns === 1
              ? "grid grid-cols-1 gap-2"
              : styles.timeColumnsWrapper
        }
      >
        <div className={styles.timeColumn}>
          <span className={styles.timeColumnHeader}>{hourLabel}</span>
          <ScrollArea
            data-slot="time-picker-scroll"
            dir={resolvedDir}
            className={styles.timeScrollArea}
          >
            <div
              data-slot="time-picker-list"
              ref={hourListRef}
              role="group"
              aria-label={`${hourLabel} ${listSuffix}`}
              className={styles.timeList}
            >
              {hourOptions.map(hour => {
                const isSelected = hour === currentDisplayHour;
                const isDisabled = isHourDisabled(
                  value,
                  hour,
                  hourCycle,
                  currentMeridiem,
                  { ...constraintOptions, minuteStep }
                );
                return (
                  <Button
                    key={hour}
                    type="button"
                    size="sm"
                    variant={isSelected ? "default" : "ghost"}
                    disabled={isDisabled}
                    data-selected={isSelected ? "true" : "false"}
                    aria-pressed={isSelected}
                    aria-label={`${padTwoDigits(hour)}${hourLabel}`}
                    onClick={() =>
                      emitIfAllowed(
                        setHourInCycle(
                          value,
                          hour,
                          hourCycle,
                          currentMeridiem,
                          preserveSeconds
                        )
                      )
                    }
                    className={cn(styles.timeOptionButton, classNames?.timeOption)}
                  >
                    {padTwoDigits(hour)}
                  </Button>
                );
              })}
            </div>
          </ScrollArea>
        </div>

        {!hideMinutes && (
          <div className={styles.timeColumn}>
            <span className={styles.timeColumnHeader}>{minuteLabel}</span>
            <ScrollArea
              data-slot="time-picker-scroll"
              dir={resolvedDir}
              className={styles.timeScrollArea}
            >
              <div
                data-slot="time-picker-list"
                ref={minuteListRef}
                role="group"
                aria-label={`${minuteLabel} ${listSuffix}`}
                className={styles.timeList}
              >
                {minuteOptions.map(minute => {
                  const isSelected = minute === currentMinute;
                  const isDisabled = isMinuteDisabled(
                    value,
                    minute,
                    constraintOptions
                  );
                  return (
                    <Button
                      key={minute}
                      type="button"
                      size="sm"
                      variant={isSelected ? "default" : "ghost"}
                      disabled={isDisabled}
                      data-selected={isSelected ? "true" : "false"}
                      aria-pressed={isSelected}
                      aria-label={`${padTwoDigits(minute)}${minuteLabel}`}
                      onClick={() =>
                        emitIfAllowed(
                          setMinutesValue(value, minute, preserveSeconds)
                        )
                      }
                      className={cn(
                        styles.timeOptionButton,
                        classNames?.timeOption
                      )}
                    >
                      {padTwoDigits(minute)}
                    </Button>
                  );
                })}
              </div>
            </ScrollArea>
          </div>
        )}

        {showSeconds && (
          <div className={styles.timeColumn}>
            <span className={styles.timeColumnHeader}>{secondLabel}</span>
            <ScrollArea
              data-slot="time-picker-scroll"
              dir={resolvedDir}
              className={styles.timeScrollArea}
            >
              <div
                data-slot="time-picker-list"
                ref={secondListRef}
                role="group"
                aria-label={`${secondLabel} ${listSuffix}`}
                className={styles.timeList}
              >
                {secondOptions.map(second => {
                  const isSelected = second === currentSecond;
                  return (
                    <Button
                      key={second}
                      type="button"
                      size="sm"
                      variant={isSelected ? "default" : "ghost"}
                      data-selected={isSelected ? "true" : "false"}
                      aria-pressed={isSelected}
                      aria-label={`${padTwoDigits(second)}${secondLabel}`}
                      onClick={() =>
                        emitIfAllowed(setSecondsValue(value, second))
                      }
                      className={cn(
                        styles.timeOptionButton,
                        classNames?.timeOption
                      )}
                    >
                      {padTwoDigits(second)}
                    </Button>
                  );
                })}
              </div>
            </ScrollArea>
          </div>
        )}
      </div>
    </div>
  );
}
