import * as React from "react";
import type { Locale } from "date-fns";
import { ko } from "date-fns/locale";
import { CalendarClockIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from "@/components/ui/popover";
import {
  clampDateTime,
  formatDateTimeDisplay,
  type HourCycle
} from "@/lib/date-time";
import { cn } from "@/lib/utils";
import {
  DateTimePickerPanel,
  type DateTimePickerComponents,
  type DateTimePickerPanelLabels
} from "./date-time-picker-panel";
import { dateTimePickerStyles as styles } from "./date-time-picker.styles";

export interface DateTimePickerLabels extends DateTimePickerPanelLabels {
  clear?: string;
  dialogTitle?: string;
  dialogDescription?: string;
}

export interface DateTimePickerProps {
  value?: Date | null;
  defaultValue?: Date | null;
  onChange?: (date: Date | null) => void;
  mode?: "popover" | "dialog";
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onClose?: () => void;
  hourCycle?: HourCycle;
  minuteStep?: number;
  locale?: Locale;
  displayFormat?: string;
  placeholder?: string;
  disabled?: boolean;
  clearable?: boolean;
  hideTrigger?: boolean;
  minDate?: Date;
  maxDate?: Date;
  disabledDate?: (date: Date) => boolean;
  components?: DateTimePickerComponents;
  labels?: DateTimePickerLabels;
  nowProvider?: () => Date;
  className?: string;
}

export function DateTimePicker({
  value,
  defaultValue = null,
  onChange,
  mode = "popover",
  open,
  defaultOpen = false,
  onOpenChange,
  onClose,
  hourCycle = 12,
  minuteStep = 1,
  locale = ko,
  displayFormat,
  placeholder = "날짜와 시간을 선택하세요",
  disabled = false,
  clearable = false,
  hideTrigger = false,
  minDate,
  maxDate,
  disabledDate,
  components,
  labels,
  nowProvider = () => new Date(),
  className
}: DateTimePickerProps) {
  const isValueControlled = value !== undefined;
  const [uncontrolledValue, setUncontrolledValue] =
    React.useState<Date | null>(defaultValue);
  const currentValue = isValueControlled ? value : uncontrolledValue;

  const isOpenControlled = open !== undefined;
  const [uncontrolledOpen, setUncontrolledOpen] =
    React.useState<boolean>(defaultOpen);
  const isOpen = isOpenControlled ? open : uncontrolledOpen;

  const setOpenState = (nextOpen: boolean) => {
    if (!isOpenControlled) {
      setUncontrolledOpen(nextOpen);
    }
    onOpenChange?.(nextOpen);
    if (!nextOpen) {
      onClose?.();
    }
  };

  const commitValue = (nextValue: Date | null) => {
    if (!isValueControlled) {
      setUncontrolledValue(nextValue);
    }
    onChange?.(nextValue);
  };

  const handleConfirm = (confirmed: Date) => {
    commitValue(confirmed);
    setOpenState(false);
  };

  const handleCancel = () => {
    setOpenState(false);
  };

  const handleClear = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    commitValue(null);
  };

  const panelValue = React.useMemo(
    () => currentValue ?? clampDateTime(nowProvider(), minDate, maxDate),
    [currentValue, nowProvider, minDate, maxDate]
  );

  const formattedTriggerText = currentValue
    ? formatDateTimeDisplay(currentValue, {
        locale,
        formatStr: displayFormat,
        hourCycle
      })
    : placeholder;

  const triggerButton = (
    <Button
      type="button"
      variant="outline"
      disabled={disabled}
      data-slot="date-time-picker-trigger"
      className={cn(
        styles.triggerButton,
        !currentValue && styles.triggerPlaceholder
      )}
    >
      <CalendarClockIcon className="size-4 shrink-0 text-muted-foreground" />
      <span className="truncate">{formattedTriggerText}</span>
    </Button>
  );

  const panelElement = (
    <DateTimePickerPanel
      value={panelValue}
      onConfirm={handleConfirm}
      onCancel={handleCancel}
      hourCycle={hourCycle}
      minuteStep={minuteStep}
      locale={locale}
      displayFormat={displayFormat}
      minDate={minDate}
      maxDate={maxDate}
      disabledDate={disabledDate}
      components={components}
      labels={labels}
      nowProvider={nowProvider}
    />
  );

  const showClearButton = clearable && Boolean(currentValue) && !disabled;

  if (mode === "dialog") {
    return (
      <Dialog open={isOpen} onOpenChange={setOpenState}>
        {!hideTrigger && (
          <div
            data-slot="date-time-picker"
            className={cn(styles.triggerWrapper, className)}
          >
            <DialogTrigger asChild>{triggerButton}</DialogTrigger>
            {showClearButton && (
              <button
                type="button"
                aria-label={labels?.clear ?? "선택 초기화"}
                onClick={handleClear}
                className={styles.clearButton}
              >
                <XIcon className="size-3.5" />
              </button>
            )}
          </div>
        )}
        <DialogContent
          showCloseButton={false}
          className={styles.dialogContent}
        >
          <DialogTitle className="sr-only">
            {labels?.dialogTitle ?? "날짜 및 시간 선택"}
          </DialogTitle>
          <DialogDescription className="sr-only">
            {labels?.dialogDescription ??
              "달력에서 날짜를 고르고 시간과 분을 선택한 뒤 확인 버튼을 누르세요."}
          </DialogDescription>
          {panelElement}
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Popover open={isOpen} onOpenChange={setOpenState}>
      {!hideTrigger && (
        <div
          data-slot="date-time-picker"
          className={cn(styles.triggerWrapper, className)}
        >
          <PopoverTrigger asChild>{triggerButton}</PopoverTrigger>
          {showClearButton && (
            <button
              type="button"
              aria-label={labels?.clear ?? "선택 초기화"}
              onClick={handleClear}
              className={styles.clearButton}
            >
              <XIcon className="size-3.5" />
            </button>
          )}
        </div>
      )}
      <PopoverContent className={styles.popoverContent}>
        {panelElement}
      </PopoverContent>
    </Popover>
  );
}
