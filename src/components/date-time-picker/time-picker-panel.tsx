import * as React from "react";
import type { Locale } from "date-fns";
import { ko } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  clampDateTime,
  generateHourOptions,
  generateMinuteOptions,
  getDisplayHour,
  getMeridiem,
  isHourDisabled,
  isMeridiemDisabled,
  isMinuteDisabled,
  isTimeDisabled,
  padTwoDigits,
  parseTimeSegmentInput,
  setHourInCycle,
  setMinutesValue,
  stepTimeSegment,
  toggleMeridiem,
  type HourCycle,
  type Meridiem,
  type TimeConstraintOptions
} from "@/lib/date-time";
import { cn } from "@/lib/utils";
import {
  dateTimePickerStyles as styles,
  resolveDefaultLabels
} from "./date-time-picker.styles";

export interface TimePickerPanelLabels {
  hour?: string;
  minute?: string;
  meridiem?: string;
  am?: string;
  pm?: string;
}

export interface TimePickerPanelProps {
  value: Date;
  onChange: (next: Date) => void;
  hourCycle?: HourCycle;
  minuteStep?: number;
  locale?: Locale;
  labels?: TimePickerPanelLabels;
  minDate?: Date;
  maxDate?: Date;
  disabledTime?: (date: Date) => boolean;
  className?: string;
  style?: React.CSSProperties;
}

export function TimePickerPanel({
  value,
  onChange,
  hourCycle = 12,
  minuteStep = 1,
  locale = ko,
  labels,
  minDate,
  maxDate,
  disabledTime,
  className,
  style
}: TimePickerPanelProps) {
  const defaults = resolveDefaultLabels(locale);
  const hourLabel = labels?.hour ?? defaults.hour;
  const minuteLabel = labels?.minute ?? defaults.minute;
  const meridiemLabel = labels?.meridiem ?? defaults.meridiem;
  const amLabel = labels?.am ?? "AM";
  const pmLabel = labels?.pm ?? "PM";
  const listSuffix = defaults.listSuffix;

  const currentMeridiem = getMeridiem(value);
  const currentDisplayHour = getDisplayHour(value, hourCycle);
  const currentMinute = value.getMinutes();

  const constraintOptions: TimeConstraintOptions = React.useMemo(
    () => ({ minDate, maxDate, disabledTime }),
    [minDate, maxDate, disabledTime]
  );

  const hourInputRef = React.useRef<HTMLInputElement>(null);
  const minuteInputRef = React.useRef<HTMLInputElement>(null);
  const hourFocusedRef = React.useRef(false);
  const minuteFocusedRef = React.useRef(false);
  const hourListRef = React.useRef<HTMLDivElement>(null);
  const minuteListRef = React.useRef<HTMLDivElement>(null);

  const [hourDraft, setHourDraft] = React.useState(() =>
    padTwoDigits(currentDisplayHour)
  );
  const [minuteDraft, setMinuteDraft] = React.useState(() =>
    padTwoDigits(currentMinute)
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
    const selectedHour = hourListRef.current?.querySelector<HTMLElement>(
      '[data-selected="true"]'
    );
    if (selectedHour && typeof selectedHour.scrollIntoView === "function") {
      selectedHour.scrollIntoView({ block: "nearest" });
    }
    const selectedMinute = minuteListRef.current?.querySelector<HTMLElement>(
      '[data-selected="true"]'
    );
    if (selectedMinute && typeof selectedMinute.scrollIntoView === "function") {
      selectedMinute.scrollIntoView({ block: "nearest" });
    }
  }, [currentDisplayHour, currentMinute]);

  const hourOptions = React.useMemo(
    () => generateHourOptions(hourCycle),
    [hourCycle]
  );
  const minuteOptions = React.useMemo(
    () => generateMinuteOptions(minuteStep),
    [minuteStep]
  );

  const amDisabled = isMeridiemDisabled(value, "AM", {
    ...constraintOptions,
    minuteStep
  });
  const pmDisabled = isMeridiemDisabled(value, "PM", {
    ...constraintOptions,
    minuteStep
  });

  const emitIfAllowed = (candidate: Date): Date | null => {
    const clamped = clampDateTime(candidate, minDate, maxDate);
    if (isTimeDisabled(clamped, constraintOptions)) {
      return null;
    }
    onChange(clamped);
    return clamped;
  };

  const handleHourInputChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const raw = event.target.value;
    setHourDraft(raw);
    const parsed = parseTimeSegmentInput(raw, "hour", hourCycle);
    if (parsed !== null) {
      emitIfAllowed(setHourInCycle(value, parsed, hourCycle, currentMeridiem));
      if (raw.trim().length >= 2) {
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
      emitIfAllowed(setMinutesValue(value, parsed));
    }
  };

  const handleMeridiemClick = (target: Meridiem) => {
    emitIfAllowed(toggleMeridiem(value, target));
  };

  const handleSegmentKeyDown = (
    segment: "hour" | "minute",
    event: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (event.key === "ArrowUp") {
      event.preventDefault();
      const next = emitIfAllowed(stepTimeSegment(value, segment, 1, minuteStep));
      if (next) {
        if (segment === "hour") {
          setHourDraft(padTwoDigits(getDisplayHour(next, hourCycle)));
        } else {
          setMinuteDraft(padTwoDigits(next.getMinutes()));
        }
      }
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      const next = emitIfAllowed(
        stepTimeSegment(value, segment, -1, minuteStep)
      );
      if (next) {
        if (segment === "hour") {
          setHourDraft(padTwoDigits(getDisplayHour(next, hourCycle)));
        } else {
          setMinuteDraft(padTwoDigits(next.getMinutes()));
        }
      }
      return;
    }

    const input = event.currentTarget;
    const isAllSelected =
      input.selectionStart === 0 && input.selectionEnd === input.value.length;

    if (
      segment === "hour" &&
      event.key === "ArrowRight" &&
      (isAllSelected || input.selectionStart === input.value.length)
    ) {
      event.preventDefault();
      minuteInputRef.current?.focus();
      return;
    }

    if (
      segment === "minute" &&
      event.key === "ArrowLeft" &&
      (isAllSelected || input.selectionStart === 0)
    ) {
      event.preventDefault();
      hourInputRef.current?.focus();
      return;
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

  return (
    <div
      data-slot="time-picker-panel"
      className={cn(styles.timePanelRoot, className)}
      style={style}
    >
      <div
        data-slot="time-picker-inputs"
        className={styles.timeInputsSection}
      >
        <div className={styles.timeInputsRow}>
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
              className={styles.timeInput}
            />
          </div>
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
              className={styles.timeInput}
            />
          </div>
        </div>

        {hourCycle === 12 && (
          <div
            role="group"
            data-slot="time-picker-meridiem"
            aria-label={meridiemLabel}
            className={styles.meridiemGroup}
          >
            <Button
              type="button"
              size="sm"
              variant={currentMeridiem === "AM" ? "default" : "ghost"}
              aria-pressed={currentMeridiem === "AM"}
              disabled={amDisabled}
              onClick={() => handleMeridiemClick("AM")}
              className={styles.meridiemItem}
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
              className={styles.meridiemItem}
            >
              {pmLabel}
            </Button>
          </div>
        )}
      </div>

      <div
        data-slot="time-picker-columns"
        className={styles.timeColumnsWrapper}
      >
        <div className={styles.timeColumn}>
          <span className={styles.timeColumnHeader}>{hourLabel}</span>
          <ScrollArea className={styles.timeScrollArea}>
            <div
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
                        setHourInCycle(value, hour, hourCycle, currentMeridiem)
                      )
                    }
                    className={styles.timeOptionButton}
                  >
                    {padTwoDigits(hour)}
                  </Button>
                );
              })}
            </div>
          </ScrollArea>
        </div>

        <div className={styles.timeColumn}>
          <span className={styles.timeColumnHeader}>{minuteLabel}</span>
          <ScrollArea className={styles.timeScrollArea}>
            <div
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
                    onClick={() => emitIfAllowed(setMinutesValue(value, minute))}
                    className={styles.timeOptionButton}
                  >
                    {padTwoDigits(minute)}
                  </Button>
                );
              })}
            </div>
          </ScrollArea>
        </div>
      </div>
    </div>
  );
}
