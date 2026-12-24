import * as React from "react";
import type { Locale } from "date-fns";
import { ko } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { Calendar, type CalendarDayButton } from "@/components/ui/calendar";
import {
  getLocaleDirection,
  type CalendarNumerals,
  type CalendarSystem,
  type TextDirection
} from "@/lib/calendar-systems";
import {
  clampDateTime,
  formatDateTimeDisplay,
  fromZonedWallDate,
  isDateDisabled,
  isTimeDisabled,
  isValidDate,
  mergeDatePreserveTime,
  normalizeToGranularity,
  toZonedWallDate,
  type DateTimeGranularity,
  type HourCycle
} from "@/lib/date-time";
import { cn } from "@/lib/utils";
import {
  dateTimePickerStyles as styles,
  resolveDefaultLabels,
  resolveDesignClasses,
  resolveDesignDataAttrs,
  type DateTimePickerClassNames,
  type DateTimePickerDesignProps
} from "./date-time-picker.styles";
import {
  TimePickerPanel,
  type TimePickerPanelLabels
} from "./time-picker-panel";

export interface DateTimePickerPanelLabels extends TimePickerPanelLabels {
  selected?: string;
  now?: string;
  cancel?: string;
  confirm?: string;
}

export interface DateTimePickerComponents {
  DayButton?: typeof CalendarDayButton;
  Header?: React.ComponentType<{
    value: Date;
    summary: string;
    label: string;
  }>;
  Footer?: React.ComponentType<{
    value: Date;
    onNow: () => void;
    onCancel: () => void;
    onConfirm: () => void;
  }>;
  TriggerIcon?: React.ComponentType<{ className?: string }>;
  ClearIcon?: React.ComponentType<{ className?: string }>;
}

export interface DateTimePickerPreset {
  label: string;
  value: Date | ((now: Date) => Date);
}

export interface DateTimePickerPanelProps extends DateTimePickerDesignProps {
  value: Date;
  onChange?: (next: Date) => void;
  onConfirm?: (confirmed: Date) => void;
  onCancel?: () => void;
  hourCycle?: HourCycle;
  minuteStep?: number;
  granularity?: DateTimeGranularity;
  showSeconds?: boolean;
  secondStep?: number;
  locale?: Locale;
  dir?: TextDirection;
  calendar?: CalendarSystem;
  numerals?: CalendarNumerals;
  showWeekNumber?: boolean;
  ISOWeek?: boolean;
  weekendDays?: readonly number[];
  displayFormat?: string;
  timeZone?: string;
  showTimeZone?: boolean;
  minDate?: Date;
  maxDate?: Date;
  disablePast?: boolean;
  disableFuture?: boolean;
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  numberOfMonths?: number;
  disabledDate?: (date: Date) => boolean;
  disabledTime?: (date: Date) => boolean;
  presets?: DateTimePickerPreset[];
  components?: DateTimePickerComponents;
  labels?: DateTimePickerPanelLabels;
  showFooter?: boolean;
  showActions?: boolean;
  nowProvider?: () => Date;
  style?: React.CSSProperties;
  className?: string;
  classNames?: DateTimePickerClassNames;
}

/**
 * Alternates `"0"` / `"1"` whenever the summary text changes, so CSS can replay
 * the update cue without remounting. `undefined` until the first change.
 */
export function useSummaryTick(summary: string): "0" | "1" | undefined {
  const previousRef = React.useRef(summary);
  const [tick, setTick] = React.useState<"0" | "1">();

  React.useLayoutEffect(() => {
    if (previousRef.current === summary) {
      return;
    }
    previousRef.current = summary;
    setTick(current => (current === "0" ? "1" : "0"));
  }, [summary]);

  return tick;
}

export function DateTimePickerPanel({
  value,
  onChange,
  onConfirm,
  onCancel,
  hourCycle = 12,
  minuteStep = 1,
  granularity = "minute",
  showSeconds = false,
  secondStep = 1,
  locale = ko,
  dir,
  calendar,
  numerals,
  showWeekNumber,
  ISOWeek,
  weekendDays,
  displayFormat,
  timeZone,
  showTimeZone = false,
  minDate,
  maxDate,
  disablePast = false,
  disableFuture = false,
  weekStartsOn,
  numberOfMonths,
  disabledDate,
  disabledTime,
  presets,
  components,
  labels,
  showFooter = true,
  showActions = true,
  nowProvider = () => new Date(),
  theme,
  density,
  variant,
  headerVariant,
  dayShape,
  size,
  radius,
  orientation,
  motion,
  style,
  className,
  classNames
}: DateTimePickerPanelProps) {
  const defaults = resolveDefaultLabels(locale);
  const resolvedDir = dir ?? getLocaleDirection(locale);
  const designProps: DateTimePickerDesignProps = {
    theme,
    density,
    variant,
    headerVariant,
    dayShape,
    size,
    radius,
    orientation,
    motion
  };
  const designClasses = resolveDesignClasses(designProps);
  const designAttrs = resolveDesignDataAttrs(designProps);

  const resolvedGranularity: DateTimeGranularity = showSeconds
    ? "second"
    : granularity;
  const preserveSeconds = resolvedGranularity === "second";

  const toWall = React.useCallback(
    (date: Date) =>
      normalizeToGranularity(
        timeZone ? toZonedWallDate(date, timeZone) : date,
        resolvedGranularity
      ),
    [timeZone, resolvedGranularity]
  );

  const fromWall = React.useCallback(
    (wall: Date) => {
      const normalized = normalizeToGranularity(wall, resolvedGranularity);
      return timeZone ? fromZonedWallDate(normalized, timeZone) : normalized;
    },
    [timeZone, resolvedGranularity]
  );

  const safeValue = isValidDate(value) ? value : nowProvider();
  const effectiveMinDate = React.useMemo(() => {
    const base = disablePast ? nowProvider() : undefined;
    if (!minDate) return base;
    if (!base) return minDate;
    return base.getTime() > minDate.getTime() ? base : minDate;
  }, [minDate, disablePast, nowProvider]);

  const effectiveMaxDate = React.useMemo(() => {
    const base = disableFuture ? nowProvider() : undefined;
    if (!maxDate) return base;
    if (!base) return maxDate;
    return base.getTime() < maxDate.getTime() ? base : maxDate;
  }, [maxDate, disableFuture, nowProvider]);

  const wallMinDate = React.useMemo(
    () => (effectiveMinDate ? toWall(effectiveMinDate) : undefined),
    [effectiveMinDate, toWall]
  );
  const wallMaxDate = React.useMemo(
    () => (effectiveMaxDate ? toWall(effectiveMaxDate) : undefined),
    [effectiveMaxDate, toWall]
  );

  const [draft, setDraft] = React.useState<Date>(() => toWall(safeValue));
  const [month, setMonth] = React.useState<Date>(() => toWall(safeValue));

  const valueTimestamp = safeValue.getTime();

  React.useEffect(() => {
    const normalized = toWall(new Date(valueTimestamp));
    setDraft(normalized);
    setMonth(normalized);
  }, [valueTimestamp, toWall]);

  const updateDraft = (nextWall: Date) => {
    const normalized = normalizeToGranularity(nextWall, resolvedGranularity);
    setDraft(normalized);
    setMonth(normalized);
    onChange?.(fromWall(normalized));
  };

  const handleSelectDay = (day: Date | undefined) => {
    if (!day) {
      return;
    }
    const merged = mergeDatePreserveTime(day, draft, preserveSeconds);
    updateDraft(
      clampDateTime(merged, wallMinDate, wallMaxDate, resolvedGranularity)
    );
  };

  const handleNow = () => {
    const nextWall = clampDateTime(
      toWall(nowProvider()),
      wallMinDate,
      wallMaxDate,
      resolvedGranularity
    );
    updateDraft(nextWall);
  };

  const handleCancel = () => {
    const original = toWall(safeValue);
    setDraft(original);
    setMonth(original);
    onCancel?.();
  };

  const handleConfirm = () => {
    const confirmedWall = clampDateTime(
      draft,
      wallMinDate,
      wallMaxDate,
      resolvedGranularity
    );
    onConfirm?.(fromWall(confirmedWall));
  };

  const summaryText = formatDateTimeDisplay(fromWall(draft), {
    locale,
    formatStr: displayFormat,
    hourCycle,
    granularity: resolvedGranularity,
    timeZone,
    showTimeZone,
    calendar,
    numerals
  });

  const summaryTick = useSummaryTick(summaryText);

  // DayPicker snaps these to month bounds in the active calendar.
  const startMonth = wallMinDate ?? new Date(draft.getFullYear() - 50, 0, 1);
  const endMonth = wallMaxDate ?? new Date(draft.getFullYear() + 50, 11, 1);

  const CustomHeader = components?.Header;
  const CustomFooter = components?.Footer;
  const headerLabel = labels?.selected ?? defaults.selected;

  return (
    <div
      data-slot="date-time-picker-panel"
      dir={resolvedDir}
      {...designAttrs}
      style={style}
      className={cn(
        styles.panelRoot,
        designClasses,
        classNames?.panel,
        className
      )}
    >
      {headerVariant !== "none" &&
        (CustomHeader ? (
          <CustomHeader
            value={fromWall(draft)}
            summary={summaryText}
            label={headerLabel}
          />
        ) : (
          <div
            data-slot="date-time-picker-header"
            className={cn(styles.panelHeader, classNames?.header)}
          >
            <span
              className={cn(styles.panelHeaderLabel, classNames?.headerLabel)}
            >
              {headerLabel}
            </span>
            <span
              data-testid="datetime-summary"
              data-summary-tick={summaryTick}
              className={cn(styles.panelHeaderValue, classNames?.headerValue)}
            >
              {summaryText}
            </span>
          </div>
        ))}

      <div
        className={
          orientation === "vertical"
            ? styles.panelBodyVertical
            : styles.panelBody
        }
      >
        <div
          data-slot="date-time-picker-calendar"
          className={cn(styles.calendarWrapper, classNames?.calendar)}
        >
          <Calendar
            mode="single"
            locale={locale}
            dir={resolvedDir}
            calendar={calendar}
            numerals={numerals}
            showWeekNumber={showWeekNumber}
            ISOWeek={ISOWeek}
            weekendDays={weekendDays}
            weekStartsOn={weekStartsOn}
            numberOfMonths={numberOfMonths}
            captionLayout="dropdown"
            startMonth={startMonth}
            endMonth={endMonth}
            month={month}
            onMonthChange={setMonth}
            selected={draft}
            onSelect={handleSelectDay}
            disabled={day =>
              isDateDisabled(day, wallMinDate, wallMaxDate, disabledDate)
            }
            components={
              components?.DayButton
                ? { DayButton: components.DayButton }
                : undefined
            }
          />
        </div>

        {resolvedGranularity !== "day" && (
          <TimePickerPanel
            value={draft}
            onChange={updateDraft}
            hourCycle={hourCycle}
            minuteStep={minuteStep}
            showSeconds={preserveSeconds}
            secondStep={secondStep}
            hideMinutes={resolvedGranularity === "hour"}
            locale={locale}
            dir={resolvedDir}
            labels={labels}
            minDate={wallMinDate}
            maxDate={wallMaxDate}
            disabledTime={disabledTime}
            className={classNames?.timePanel}
            classNames={classNames}
            motion={motion}
          />
        )}
      </div>

      {presets && presets.length > 0 && (
        <div
          data-slot="date-time-picker-presets"
          className={cn(styles.presetsBar, classNames?.presets)}
        >
          {presets.map(preset => {
            const resolved =
              typeof preset.value === "function"
                ? preset.value(nowProvider())
                : preset.value;
            const resolvedWall = toWall(resolved);
            const clampedWall = clampDateTime(
              resolvedWall,
              wallMinDate,
              wallMaxDate,
              resolvedGranularity
            );
            const isPresetDisabled =
              isDateDisabled(
                resolvedWall,
                wallMinDate,
                wallMaxDate,
                disabledDate
              ) ||
              isTimeDisabled(resolvedWall, {
                minDate: wallMinDate,
                maxDate: wallMaxDate,
                disabledTime
              });

            return (
              <Button
                key={preset.label}
                type="button"
                variant="outline"
                size="sm"
                disabled={isPresetDisabled}
                onClick={() => updateDraft(clampedWall)}
                className={cn(styles.presetButton, classNames?.presetButton)}
              >
                {preset.label}
              </Button>
            );
          })}
        </div>
      )}

      {showFooter &&
        (CustomFooter ? (
          <CustomFooter
            value={fromWall(draft)}
            onNow={handleNow}
            onCancel={handleCancel}
            onConfirm={handleConfirm}
          />
        ) : (
          <div
            data-slot="date-time-picker-footer"
            className={cn(styles.panelFooter, classNames?.footer)}
          >
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleNow}
              className={classNames?.nowButton}
            >
              {labels?.now ?? defaults.now}
            </Button>
            {showActions && (
              <div className={styles.footerActions}>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleCancel}
                  className={classNames?.cancelButton}
                >
                  {labels?.cancel ?? defaults.cancel}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={handleConfirm}
                  className={classNames?.confirmButton}
                >
                  {labels?.confirm ?? defaults.confirm}
                </Button>
              </div>
            )}
          </div>
        ))}
    </div>
  );
}
