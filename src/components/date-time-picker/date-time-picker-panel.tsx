import * as React from "react";
import type { Locale } from "date-fns";
import { ko } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { Calendar, type CalendarDayButton } from "@/components/ui/calendar";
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
  dtpDensityClassMap,
  dtpThemeClassMap,
  resolveDefaultLabels,
  type DateTimePickerClassNames,
  type DateTimePickerDensity,
  type DateTimePickerTheme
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
}

export interface DateTimePickerPreset {
  label: string;
  value: Date | ((now: Date) => Date);
}

export interface DateTimePickerPanelProps {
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
  theme?: DateTimePickerTheme;
  density?: DateTimePickerDensity;
  style?: React.CSSProperties;
  className?: string;
  classNames?: Pick<
    DateTimePickerClassNames,
    "panel" | "header" | "calendar" | "timePanel" | "presets" | "footer"
  >;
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
  style,
  className,
  classNames
}: DateTimePickerPanelProps) {
  const defaults = resolveDefaultLabels(locale);
  const themeClass = theme ? dtpThemeClassMap[theme] : undefined;
  const densityClass = density ? dtpDensityClassMap[density] : undefined;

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
    showTimeZone
  });

  const startMonth = wallMinDate
    ? new Date(wallMinDate.getFullYear(), wallMinDate.getMonth(), 1)
    : new Date(draft.getFullYear() - 50, 0, 1);
  const endMonth = wallMaxDate
    ? new Date(wallMaxDate.getFullYear(), wallMaxDate.getMonth(), 1)
    : new Date(draft.getFullYear() + 50, 11, 1);

  return (
    <div
      data-slot="date-time-picker-panel"
      data-theme={theme}
      data-density={density}
      style={style}
      className={cn(
        styles.panelRoot,
        themeClass,
        densityClass,
        classNames?.panel,
        className
      )}
    >
      <div
        data-slot="date-time-picker-header"
        className={cn(styles.panelHeader, classNames?.header)}
      >
        <span className={styles.panelHeaderLabel}>
          {labels?.selected ?? defaults.selected}
        </span>
        <span
          data-testid="datetime-summary"
          className={styles.panelHeaderValue}
        >
          {summaryText}
        </span>
      </div>

      <div className={styles.panelBody}>
        <div
          data-slot="date-time-picker-calendar"
          className={cn(styles.calendarWrapper, classNames?.calendar)}
        >
          <Calendar
            mode="single"
            locale={locale}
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
            components={components}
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
            labels={labels}
            minDate={wallMinDate}
            maxDate={wallMaxDate}
            disabledTime={disabledTime}
            className={classNames?.timePanel}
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
                className={styles.presetButton}
              >
                {preset.label}
              </Button>
            );
          })}
        </div>
      )}

      {showFooter && (
        <div
          data-slot="date-time-picker-footer"
          className={cn(styles.panelFooter, classNames?.footer)}
        >
          <Button type="button" variant="ghost" size="sm" onClick={handleNow}>
            {labels?.now ?? defaults.now}
          </Button>
          {showActions && (
            <div className={styles.footerActions}>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleCancel}
              >
                {labels?.cancel ?? defaults.cancel}
              </Button>
              <Button type="button" size="sm" onClick={handleConfirm}>
                {labels?.confirm ?? defaults.confirm}
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
