import * as React from "react";
import type { Locale } from "date-fns";
import { ko } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  generateHourOptions,
  generateMinuteOptions,
  getDisplayHour,
  getMeridiem,
  padTwoDigits,
  parseTimeSegmentInput,
  setHourInCycle,
  setMinutesValue,
  stepTimeSegment,
  toggleMeridiem,
  type HourCycle,
  type Meridiem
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
}

export interface TimePickerPanelProps {
  value: Date;
  onChange: (next: Date) => void;
  hourCycle?: HourCycle;
  minuteStep?: number;
  locale?: Locale;
  labels?: TimePickerPanelLabels;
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
  className,
  style
}: TimePickerPanelProps) {
  const defaults = resolveDefaultLabels(locale);
  const hourLabel = labels?.hour ?? defaults.hour;
  const minuteLabel = labels?.minute ?? defaults.minute;
  const meridiemLabel = labels?.meridiem ?? defaults.meridiem;
  const listSuffix = defaults.listSuffix;

  const currentMeridiem = getMeridiem(value);
  const currentDisplayHour = getDisplayHour(value, hourCycle);
  const currentMinute = value.getMinutes();

  const [hourDraft, setHourDraft] = React.useState(() =>
    padTwoDigits(currentDisplayHour)
  );
  const [minuteDraft, setMinuteDraft] = React.useState(() =>
    padTwoDigits(currentMinute)
  );

  React.useEffect(() => {
    setHourDraft(padTwoDigits(currentDisplayHour));
  }, [currentDisplayHour]);

  React.useEffect(() => {
    setMinuteDraft(padTwoDigits(currentMinute));
  }, [currentMinute]);

  const hourOptions = React.useMemo(
    () => generateHourOptions(hourCycle),
    [hourCycle]
  );
  const minuteOptions = React.useMemo(
    () => generateMinuteOptions(minuteStep),
    [minuteStep]
  );

  const handleHourInputChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const raw = event.target.value;
    setHourDraft(raw);
    const parsed = parseTimeSegmentInput(raw, "hour", hourCycle);
    if (parsed !== null) {
      onChange(setHourInCycle(value, parsed, hourCycle, currentMeridiem));
    }
  };

  const handleMinuteInputChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const raw = event.target.value;
    setMinuteDraft(raw);
    const parsed = parseTimeSegmentInput(raw, "minute", hourCycle);
    if (parsed !== null) {
      onChange(setMinutesValue(value, parsed));
    }
  };

  const handleSegmentKeyDown = (
    segment: "hour" | "minute",
    event: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (event.key === "ArrowUp") {
      event.preventDefault();
      onChange(stepTimeSegment(value, segment, 1, minuteStep));
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      onChange(stepTimeSegment(value, segment, -1, minuteStep));
    }
  };

  const handleMeridiemClick = (target: Meridiem) => {
    onChange(toggleMeridiem(value, target));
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
              aria-label={hourLabel}
              inputMode="numeric"
              maxLength={2}
              value={hourDraft}
              onChange={handleHourInputChange}
              onBlur={() => setHourDraft(padTwoDigits(currentDisplayHour))}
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
              aria-label={minuteLabel}
              inputMode="numeric"
              maxLength={2}
              value={minuteDraft}
              onChange={handleMinuteInputChange}
              onBlur={() => setMinuteDraft(padTwoDigits(currentMinute))}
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
              onClick={() => handleMeridiemClick("AM")}
              className={styles.meridiemItem}
            >
              AM
            </Button>
            <Button
              type="button"
              size="sm"
              variant={currentMeridiem === "PM" ? "default" : "ghost"}
              aria-pressed={currentMeridiem === "PM"}
              onClick={() => handleMeridiemClick("PM")}
              className={styles.meridiemItem}
            >
              PM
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
              role="group"
              aria-label={`${hourLabel} ${listSuffix}`}
              className={styles.timeList}
            >
              {hourOptions.map(hour => {
                const isSelected = hour === currentDisplayHour;
                return (
                  <Button
                    key={hour}
                    type="button"
                    size="sm"
                    variant={isSelected ? "default" : "ghost"}
                    data-selected={isSelected ? "true" : "false"}
                    aria-pressed={isSelected}
                    aria-label={`${padTwoDigits(hour)}${hourLabel}`}
                    onClick={() =>
                      onChange(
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
              role="group"
              aria-label={`${minuteLabel} ${listSuffix}`}
              className={styles.timeList}
            >
              {minuteOptions.map(minute => {
                const isSelected = minute === currentMinute;
                return (
                  <Button
                    key={minute}
                    type="button"
                    size="sm"
                    variant={isSelected ? "default" : "ghost"}
                    data-selected={isSelected ? "true" : "false"}
                    aria-pressed={isSelected}
                    aria-label={`${padTwoDigits(minute)}${minuteLabel}`}
                    onClick={() => onChange(setMinutesValue(value, minute))}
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
