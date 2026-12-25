import * as React from "react";
import type { Locale } from "date-fns";
import { ko } from "date-fns/locale";
import { CalendarClockIcon, XIcon } from "lucide-react";
import { Direction } from "radix-ui";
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
  getLocaleDirection,
  type CalendarNumerals,
  type CalendarSystem,
  type DateSegmentOrder,
  type TextDirection
} from "@/lib/calendar-systems";
import {
  clampDateTime,
  formatDateTimeDisplay,
  isValidDate,
  type DateTimeGranularity,
  type HourCycle
} from "@/lib/date-time";
import { cn } from "@/lib/utils";
import { DateTimeField } from "./date-time-field";
import {
  DateTimePickerPanel,
  type DateTimePickerComponents,
  type DateTimePickerPanelLabels,
  type DateTimePickerPreset
} from "./date-time-picker-panel";
import {
  dateTimePickerStyles as styles,
  resolveDefaultLabels,
  resolveDesignClasses,
  resolveDesignDataAttrs,
  type DateTimePickerClassNames,
  type DateTimePickerDesignProps
} from "./date-time-picker.styles";

export type DateTimePickerMode = "popover" | "dialog" | "auto";

const DEFAULT_DESKTOP_MEDIA_QUERY = "(pointer: fine) and (min-width: 640px)";

export function useResolvedOverlayMode(
  mode: DateTimePickerMode,
  desktopModeMediaQuery = DEFAULT_DESKTOP_MEDIA_QUERY
): "popover" | "dialog" {
  const getInitial = (): "popover" | "dialog" => {
    if (mode !== "auto") return mode;
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return "popover";
    }
    return window.matchMedia(desktopModeMediaQuery).matches
      ? "popover"
      : "dialog";
  };

  const [resolved, setResolved] = React.useState<"popover" | "dialog">(
    getInitial
  );

  React.useEffect(() => {
    if (mode !== "auto") {
      setResolved(mode);
      return;
    }
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      setResolved("popover");
      return;
    }
    const mq = window.matchMedia(desktopModeMediaQuery);
    const update = () => setResolved(mq.matches ? "popover" : "dialog");
    update();
    if (typeof mq.addEventListener === "function") {
      mq.addEventListener("change", update);
      return () => mq.removeEventListener("change", update);
    }
    return undefined;
  }, [mode, desktopModeMediaQuery]);

  return resolved;
}

export interface DateTimePickerLabels extends DateTimePickerPanelLabels {
  clear?: string;
  openPicker?: string;
  dialogTitle?: string;
  dialogDescription?: string;
  close?: string;
  year?: string;
  month?: string;
  day?: string;
}

export interface DateTimePickerProps extends DateTimePickerDesignProps {
  id?: string;
  name?: string;
  required?: boolean;
  readOnly?: boolean;
  "aria-invalid"?: boolean | "true" | "false";
  "aria-describedby"?: string;
  value?: Date | null;
  defaultValue?: Date | null;
  onChange?: (date: Date | null) => void;
  mode?: DateTimePickerMode;
  desktopModeMediaQuery?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onClose?: () => void;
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
  dateOrder?: DateSegmentOrder | "auto";
  displayFormat?: string;
  timeZone?: string;
  showTimeZone?: boolean;
  placeholder?: string;
  disabled?: boolean;
  clearable?: boolean;
  editableTrigger?: boolean;
  hideTrigger?: boolean;
  needConfirm?: boolean;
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
  labels?: DateTimePickerLabels;
  nowProvider?: () => Date;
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
  desktopModeMediaQuery = DEFAULT_DESKTOP_MEDIA_QUERY,
  open,
  defaultOpen = false,
  onOpenChange,
  onClose,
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
  dateOrder,
  displayFormat,
  timeZone,
  showTimeZone = false,
  placeholder,
  disabled = false,
  clearable = false,
  editableTrigger = false,
  hideTrigger = false,
  needConfirm = true,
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
}: DateTimePickerProps) {
  const defaults = resolveDefaultLabels(locale);
  const resolvedDir = dir ?? getLocaleDirection(locale);
  const resolvedPlaceholder = placeholder ?? defaults.placeholder;
  const resolvedGranularity: DateTimeGranularity = showSeconds
    ? "second"
    : granularity;
  const resolvedMode = useResolvedOverlayMode(mode, desktopModeMediaQuery);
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

  const isValueControlled = value !== undefined;
  const safeDefaultValue = isValidDate(defaultValue) ? defaultValue : null;
  const [uncontrolledValue, setUncontrolledValue] =
    React.useState<Date | null>(safeDefaultValue);
  const rawCurrentValue = isValueControlled ? value : uncontrolledValue;
  const currentValue = isValidDate(rawCurrentValue) ? rawCurrentValue : null;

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
    const safeNext = isValidDate(nextValue) ? nextValue : null;
    if (!isValueControlled) {
      setUncontrolledValue(safeNext);
    }
    onChange?.(safeNext);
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
    () =>
      currentValue ??
      clampDateTime(nowProvider(), minDate, maxDate, resolvedGranularity),
    [currentValue, nowProvider, minDate, maxDate, resolvedGranularity]
  );

  const formattedTriggerText = currentValue
    ? formatDateTimeDisplay(currentValue, {
        locale,
        formatStr: displayFormat,
        hourCycle,
        granularity: resolvedGranularity,
        timeZone,
        showTimeZone,
        calendar,
        numerals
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

  const TriggerIcon = components?.TriggerIcon ?? CalendarClockIcon;
  const ClearIcon = components?.ClearIcon ?? XIcon;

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
      <TriggerIcon
        className={cn(
          "size-4 shrink-0 text-[var(--dtp-muted-fg,var(--muted-foreground))]",
          classNames?.triggerIcon
        )}
      />
      <span className="truncate">{formattedTriggerText}</span>
    </Button>
  );

  const openIconButton = (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      disabled={disabled}
      aria-label={labels?.openPicker ?? defaults.openPicker}
      data-slot="date-time-picker-trigger"
      className="size-7 shrink-0"
    >
      <TriggerIcon
        className={cn(
          "size-4 text-[var(--dtp-muted-fg,var(--muted-foreground))]",
          classNames?.triggerIcon
        )}
      />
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
      granularity={resolvedGranularity}
      showSeconds={showSeconds}
      secondStep={secondStep}
      locale={locale}
      dir={resolvedDir}
      calendar={calendar}
      numerals={numerals}
      showWeekNumber={showWeekNumber}
      ISOWeek={ISOWeek}
      weekendDays={weekendDays}
      displayFormat={displayFormat}
      timeZone={timeZone}
      showTimeZone={showTimeZone}
      minDate={minDate}
      maxDate={maxDate}
      disablePast={disablePast}
      disableFuture={disableFuture}
      weekStartsOn={weekStartsOn}
      numberOfMonths={numberOfMonths}
      disabledDate={disabledDate}
      disabledTime={disabledTime}
      presets={presets}
      showActions={needConfirm}
      components={components}
      labels={labels}
      nowProvider={nowProvider}
      headerVariant={headerVariant}
      dayShape={dayShape}
      orientation={orientation}
      motion={motion}
      classNames={classNames}
    />
  );

  const showClearButton =
    clearable && Boolean(currentValue) && !disabled && !readOnly;

  const renderTriggerArea = (Trigger: typeof PopoverTrigger) => {
    if (hideTrigger) {
      return hiddenInput;
    }

    if (editableTrigger) {
      return (
        <div
          data-slot="date-time-picker"
          dir={resolvedDir}
          {...designAttrs}
          style={style}
          className={cn(
            styles.editableTriggerWrapper,
            "w-fit",
            designClasses,
            classNames?.root,
            className
          )}
        >
          <DateTimeField
            id={id}
            value={currentValue}
            onChange={commitValue}
            hourCycle={hourCycle}
            minuteStep={minuteStep}
            secondStep={secondStep}
            granularity={resolvedGranularity}
            showSeconds={showSeconds}
            locale={locale}
            dir={resolvedDir}
            dateOrder={dateOrder}
            calendar={calendar}
            labels={labels}
            timeZone={timeZone}
            showTimeZone={showTimeZone}
            disabled={disabled}
            readOnly={readOnly}
            aria-invalid={ariaInvalid}
            aria-describedby={ariaDescribedBy}
            nowProvider={nowProvider}
            className="border-0 bg-transparent px-1 py-0 shadow-none focus-within:ring-0"
          />
          {hiddenInput}
          {showClearButton && (
            <button
              type="button"
              data-slot="date-time-picker-clear"
              aria-label={labels?.clear ?? defaults.clear}
              onClick={handleClear}
              className="inline-flex size-6 cursor-pointer items-center justify-center rounded-sm text-[var(--dtp-muted-fg,var(--muted-foreground))] hover:bg-[var(--dtp-hover-bg,var(--accent))]"
            >
              <ClearIcon className="size-3.5" />
            </button>
          )}
          <Trigger asChild>{openIconButton}</Trigger>
        </div>
      );
    }

    return (
      <div
        data-slot="date-time-picker"
        dir={resolvedDir}
        {...designAttrs}
        style={style}
        className={cn(
          styles.triggerWrapper,
          designClasses,
          classNames?.root,
          className
        )}
      >
        <Trigger asChild>{triggerButton}</Trigger>
        {hiddenInput}
        {showClearButton && (
          <button
            type="button"
            data-slot="date-time-picker-clear"
            aria-label={labels?.clear ?? defaults.clear}
            onClick={handleClear}
            className={cn(styles.clearButton, classNames?.clearButton)}
          >
            <ClearIcon className="size-3.5" />
          </button>
        )}
      </div>
    );
  };

  if (resolvedMode === "dialog") {
    return (
      <Direction.DirectionProvider dir={resolvedDir}>
        <Dialog open={isOpen} onOpenChange={setOpenState}>
          {renderTriggerArea(DialogTrigger)}
          <DialogContent
            dir={resolvedDir}
            showCloseButton={false}
            closeLabel={labels?.close ?? defaults.close}
            {...designAttrs}
            style={style}
            className={cn(
              styles.dialogContent,
              designClasses,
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
      </Direction.DirectionProvider>
    );
  }

  return (
    <Direction.DirectionProvider dir={resolvedDir}>
      <Popover open={isOpen} onOpenChange={setOpenState}>
        {renderTriggerArea(PopoverTrigger)}
        <PopoverContent
          dir={resolvedDir}
          aria-label={labels?.dialogTitle ?? defaults.dialogTitle}
          {...designAttrs}
          style={style}
          className={cn(
            styles.popoverContent,
            designClasses,
            classNames?.content
          )}
        >
          <div data-slot="date-time-picker-content" className="contents">
            {panelElement}
          </div>
        </PopoverContent>
      </Popover>
    </Direction.DirectionProvider>
  );
}
