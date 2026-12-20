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
  type DateTimePickerPanelLabels,
  type DateTimePickerPreset
} from "./date-time-picker-panel";
import {
  dateTimePickerStyles as styles,
  dtpDensityClassMap,
  dtpThemeClassMap,
  resolveDefaultLabels,
  type DateTimePickerClassNames,
  type DateTimePickerDensity,
  type DateTimePickerTheme
} from "./date-time-picker.styles";

export interface DateTimePickerLabels extends DateTimePickerPanelLabels {
  clear?: string;
  dialogTitle?: string;
  dialogDescription?: string;
}

export interface DateTimePickerProps {
  id?: string;
  name?: string;
  required?: boolean;
  readOnly?: boolean;
  "aria-invalid"?: boolean | "true" | "false";
  "aria-describedby"?: string;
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
  needConfirm?: boolean;
  minDate?: Date;
  maxDate?: Date;
  disabledDate?: (date: Date) => boolean;
  disabledTime?: (date: Date) => boolean;
  presets?: DateTimePickerPreset[];
  components?: DateTimePickerComponents;
  labels?: DateTimePickerLabels;
  nowProvider?: () => Date;
  theme?: DateTimePickerTheme;
  density?: DateTimePickerDensity;
  style?: React.CSSProperties;
  className?: string;
  classNames?: DateTimePickerClassNames;
}

export function DateTimePicker({
  id,
  name,
  required,
  readOnly = false,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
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
  placeholder,
  disabled = false,
  clearable = false,
  hideTrigger = false,
  needConfirm = true,
  minDate,
  maxDate,
  disabledDate,
  disabledTime,
  presets,
  components,
  labels,
  nowProvider = () => new Date(),
  theme,
  density,
  style,
  className,
  classNames
}: DateTimePickerProps) {
  const defaults = resolveDefaultLabels(locale);
  const resolvedPlaceholder = placeholder ?? defaults.placeholder;
  const themeClass = theme ? dtpThemeClassMap[theme] : undefined;
  const densityClass = density ? dtpDensityClassMap[density] : undefined;

  const isValueControlled = value !== undefined;
  const [uncontrolledValue, setUncontrolledValue] =
    React.useState<Date | null>(defaultValue);
  const currentValue = isValueControlled ? value : uncontrolledValue;

  const isOpenControlled = open !== undefined;
  const [uncontrolledOpen, setUncontrolledOpen] =
    React.useState<boolean>(defaultOpen);
  const isOpen = isOpenControlled ? open : uncontrolledOpen;

  const setOpenState = (nextOpen: boolean) => {
    if (readOnly && nextOpen) {
      return;
    }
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
    : resolvedPlaceholder;

  const handleTriggerKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>
  ) => {
    if (
      clearable &&
      Boolean(currentValue) &&
      !disabled &&
      !readOnly &&
      (event.key === "Backspace" || event.key === "Delete")
    ) {
      event.preventDefault();
      commitValue(null);
    }
  };

  const triggerButton = (
    <Button
      id={id}
      type="button"
      variant="outline"
      disabled={disabled}
      aria-invalid={ariaInvalid}
      aria-describedby={ariaDescribedBy}
      aria-readonly={readOnly || undefined}
      onKeyDown={handleTriggerKeyDown}
      data-slot="date-time-picker-trigger"
      data-placeholder={!currentValue ? "true" : undefined}
      className={cn(
        styles.triggerButton,
        !currentValue && styles.triggerPlaceholder,
        classNames?.trigger
      )}
    >
      <CalendarClockIcon className="size-4 shrink-0 text-[var(--dtp-muted-fg,var(--muted-foreground))]" />
      <span className="truncate">{formattedTriggerText}</span>
    </Button>
  );

  const hiddenInput = name ? (
    <input
      type="hidden"
      name={name}
      value={currentValue ? currentValue.toISOString() : ""}
      required={required}
    />
  ) : null;

  const panelElement = (
    <DateTimePickerPanel
      value={panelValue}
      onChange={!needConfirm ? commitValue : undefined}
      onConfirm={handleConfirm}
      onCancel={handleCancel}
      hourCycle={hourCycle}
      minuteStep={minuteStep}
      locale={locale}
      displayFormat={displayFormat}
      minDate={minDate}
      maxDate={maxDate}
      disabledDate={disabledDate}
      disabledTime={disabledTime}
      presets={presets}
      showActions={needConfirm}
      components={components}
      labels={labels}
      nowProvider={nowProvider}
      classNames={classNames}
    />
  );

  const showClearButton =
    clearable && Boolean(currentValue) && !disabled && !readOnly;

  if (mode === "dialog") {
    return (
      <Dialog open={isOpen} onOpenChange={setOpenState}>
        {hideTrigger && hiddenInput}
        {!hideTrigger && (
          <div
            data-slot="date-time-picker"
            data-theme={theme}
            data-density={density}
            style={style}
            className={cn(
              styles.triggerWrapper,
              themeClass,
              densityClass,
              classNames?.root,
              className
            )}
          >
            <DialogTrigger asChild>{triggerButton}</DialogTrigger>
            {hiddenInput}
            {showClearButton && (
              <button
                type="button"
                data-slot="date-time-picker-clear"
                aria-label={labels?.clear ?? defaults.clear}
                onClick={handleClear}
                className={cn(styles.clearButton, classNames?.clearButton)}
              >
                <XIcon className="size-3.5" />
              </button>
            )}
          </div>
        )}
        <DialogContent
          showCloseButton={false}
          data-theme={theme}
          data-density={density}
          style={style}
          className={cn(
            styles.dialogContent,
            themeClass,
            densityClass,
            classNames?.content
          )}
        >
          <DialogTitle className="sr-only">
            {labels?.dialogTitle ?? defaults.dialogTitle}
          </DialogTitle>
          <DialogDescription className="sr-only">
            {labels?.dialogDescription ?? defaults.dialogDescription}
          </DialogDescription>
          <div data-slot="date-time-picker-content" className="contents">
            {panelElement}
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Popover open={isOpen} onOpenChange={setOpenState}>
      {hideTrigger && hiddenInput}
      {!hideTrigger && (
        <div
          data-slot="date-time-picker"
          data-theme={theme}
          data-density={density}
          style={style}
          className={cn(
            styles.triggerWrapper,
            themeClass,
            densityClass,
            classNames?.root,
            className
          )}
        >
          <PopoverTrigger asChild>{triggerButton}</PopoverTrigger>
          {hiddenInput}
          {showClearButton && (
            <button
              type="button"
              data-slot="date-time-picker-clear"
              aria-label={labels?.clear ?? defaults.clear}
              onClick={handleClear}
              className={cn(styles.clearButton, classNames?.clearButton)}
            >
              <XIcon className="size-3.5" />
            </button>
          )}
        </div>
      )}
      <PopoverContent
        data-theme={theme}
        data-density={density}
        style={style}
        className={cn(
          styles.popoverContent,
          themeClass,
          densityClass,
          classNames?.content
        )}
      >
        <div data-slot="date-time-picker-content" className="contents">
          {panelElement}
        </div>
      </PopoverContent>
    </Popover>
  );
}
