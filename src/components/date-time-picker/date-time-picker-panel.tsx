import * as React from "react";
import type { Locale } from "date-fns";
import { ko } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { Calendar, type CalendarDayButton } from "@/components/ui/calendar";
import {
  clampDateTime,
  formatDateTimeDisplay,
  isDateDisabled,
  mergeDatePreserveTime,
  normalizeToMinute,
  type HourCycle
} from "@/lib/date-time";
import { dateTimePickerStyles as styles } from "./date-time-picker.styles";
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
  components?: DateTimePickerComponents;
  labels?: DateTimePickerPanelLabels;
  showFooter?: boolean;
  nowProvider?: () => Date;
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
  components,
  labels,
  showFooter = true,
  nowProvider = () => new Date()
}: DateTimePickerPanelProps) {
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
    updateDraft(mergeDatePreserveTime(day, draft));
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
    <div data-slot="date-time-picker-panel" className={styles.panelRoot}>
      <div className={styles.panelHeader}>
        <span className={styles.panelHeaderLabel}>
          {labels?.selected ?? "선택 일시"}
        </span>
        <span
          data-testid="datetime-summary"
          className={styles.panelHeaderValue}
        >
          {summaryText}
        </span>
      </div>

      <div className={styles.panelBody}>
        <div className={styles.calendarWrapper}>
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
          labels={labels}
        />
      </div>

      {showFooter && (
        <div className={styles.panelFooter}>
          <Button type="button" variant="ghost" size="sm" onClick={handleNow}>
            {labels?.now ?? "현재"}
          </Button>
          <div className={styles.footerActions}>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCancel}
            >
              {labels?.cancel ?? "취소"}
            </Button>
            <Button type="button" size="sm" onClick={handleConfirm}>
              {labels?.confirm ?? "확인"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
