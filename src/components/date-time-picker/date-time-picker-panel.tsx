import * as React from "react";
import type { Locale } from "date-fns";
import { ko } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { Calendar, type CalendarDayButton } from "@/components/ui/calendar";
import {
  clampDateTime,
  formatDateTimeDisplay,
  isDateDisabled,
  isTimeDisabled,
  mergeDatePreserveTime,
  normalizeToMinute,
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
  locale?: Locale;
  displayFormat?: string;
  minDate?: Date;
  maxDate?: Date;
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
  locale = ko,
  displayFormat,
  minDate,
  maxDate,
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

  const [draft, setDraft] = React.useState<Date>(() => normalizeToMinute(value));
  const [month, setMonth] = React.useState<Date>(() => normalizeToMinute(value));

  const valueTimestamp = value.getTime();

  React.useEffect(() => {
    const normalized = normalizeToMinute(new Date(valueTimestamp));
    setDraft(normalized);
    setMonth(normalized);
  }, [valueTimestamp]);

  const updateDraft = (next: Date) => {
    const normalized = normalizeToMinute(next);
    setDraft(normalized);
    setMonth(normalized);
    onChange?.(normalized);
  };

  const handleSelectDay = (day: Date | undefined) => {
    if (!day) {
      return;
    }
    updateDraft(clampDateTime(mergeDatePreserveTime(day, draft), minDate, maxDate));
  };

  const handleNow = () => {
    const next = clampDateTime(nowProvider(), minDate, maxDate);
    updateDraft(next);
  };

  const handleCancel = () => {
    const original = normalizeToMinute(value);
    setDraft(original);
    setMonth(original);
    onCancel?.();
  };

  const handleConfirm = () => {
    const confirmed = clampDateTime(draft, minDate, maxDate);
    onConfirm?.(confirmed);
  };

  const summaryText = formatDateTimeDisplay(draft, {
    locale,
    formatStr: displayFormat,
    hourCycle
  });

  const startMonth = minDate
    ? new Date(minDate.getFullYear(), minDate.getMonth(), 1)
    : new Date(draft.getFullYear() - 50, 0, 1);
  const endMonth = maxDate
    ? new Date(maxDate.getFullYear(), maxDate.getMonth(), 1)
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
            captionLayout="dropdown"
            startMonth={startMonth}
            endMonth={endMonth}
            month={month}
            onMonthChange={setMonth}
            selected={draft}
            onSelect={handleSelectDay}
            disabled={day =>
              isDateDisabled(day, minDate, maxDate, disabledDate)
            }
            components={components}
          />
        </div>

        <TimePickerPanel
          value={draft}
          onChange={updateDraft}
          hourCycle={hourCycle}
          minuteStep={minuteStep}
          locale={locale}
          labels={labels}
          minDate={minDate}
          maxDate={maxDate}
          disabledTime={disabledTime}
          className={classNames?.timePanel}
        />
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
            const clamped = clampDateTime(resolved, minDate, maxDate);
            const isPresetDisabled =
              isDateDisabled(resolved, minDate, maxDate, disabledDate) ||
              isTimeDisabled(resolved, { minDate, maxDate, disabledTime });

            return (
              <Button
                key={preset.label}
                type="button"
                variant="outline"
                size="sm"
                disabled={isPresetDisabled}
                onClick={() => updateDraft(clamped)}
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
