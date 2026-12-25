import * as React from "react";
import type { Locale } from "date-fns";
import { ko } from "date-fns/locale";
import { CalendarRangeIcon, XIcon } from "lucide-react";
import { Direction } from "radix-ui";
import type { DateRange } from "react-day-picker";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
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
  type TextDirection
} from "@/lib/calendar-systems";
import {
  clampDateTime,
  formatDateTimeDisplay,
  fromZonedWallDate,
  isDateDisabled,
  isValidDate,
  mergeDatePreserveTime,
  normalizeDateTimeRange,
  normalizeToGranularity,
  toZonedWallDate,
  type DateTimeGranularity,
  type DateTimeRange,
  type HourCycle
} from "@/lib/date-time";
import { cn } from "@/lib/utils";
import {
  useResolvedOverlayMode,
  type DateTimePickerLabels,
  type DateTimePickerMode
} from "./date-time-picker";
import {
  useSummaryTick,
  type DateTimePickerComponents
} from "./date-time-picker-panel";
import {
  dateTimePickerStyles as styles,
  resolveDefaultLabels,
  resolveDesignClasses,
  resolveDesignDataAttrs,
  type DateTimePickerClassNames,
  type DateTimePickerDesignProps
} from "./date-time-picker.styles";
import { TimePickerPanel } from "./time-picker-panel";

export interface DateTimeRangePreset {
  label: string;
  value: DateTimeRange | ((now: Date) => DateTimeRange);
}

export interface DateTimeRangePickerLabels extends DateTimePickerLabels {
  close?: string;
  rangeStart?: string;
  rangeEnd?: string;
  rangeSeparator?: string;
}

export interface DateTimeRangePickerPanelProps
  extends DateTimePickerDesignProps {
  value: DateTimeRange;
  onChange?: (next: DateTimeRange) => void;
  onConfirm?: (confirmed: DateTimeRange) => void;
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
  presets?: DateTimeRangePreset[];
  components?: DateTimePickerComponents;
  labels?: DateTimeRangePickerLabels;
  showFooter?: boolean;
  showActions?: boolean;
  nowProvider?: () => Date;
  style?: React.CSSProperties;
  className?: string;
  classNames?: DateTimePickerClassNames;
}

export function DateTimeRangePickerPanel({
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
  numberOfMonths = 2,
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
}: DateTimeRangePickerPanelProps) {
  const defaults = resolveDefaultLabels(locale);
  const startLabel = labels?.rangeStart ?? defaults.rangeStart;
  const endLabel = labels?.rangeEnd ?? defaults.rangeEnd;
  const resolvedDir = dir ?? getLocaleDirection(locale);
  const rangeSeparator =
    labels?.rangeSeparator ?? (resolvedDir === "rtl" ? " ← " : " → ");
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

  const normalizeWallRange = (range: DateTimeRange): DateTimeRange => ({
    from: isValidDate(range.from) ? toWall(range.from) : null,
    to: isValidDate(range.to) ? toWall(range.to) : null
  });

  const [draft, setDraft] = React.useState<DateTimeRange>(() =>
    normalizeWallRange(value)
  );
  const [activeEdge, setActiveEdge] = React.useState<"from" | "to">("from");
  const [month, setMonth] = React.useState<Date>(() =>
    draft.from ?? draft.to ?? toWall(nowProvider())
  );

  const [hoveredDay, setHoveredDay] = React.useState<Date | null>(null);
  // The first click yields `to === from`, and a later click still extends a
  // single-day range, so preview both that and a missing end.
  const awaitsEnd =
    draft.from !== null &&
    (draft.to === null ||
      draft.from.toDateString() === draft.to.toDateString());

  const fromTs = isValidDate(value.from) ? value.from.getTime() : null;
  const toTs = isValidDate(value.to) ? value.to.getTime() : null;

  React.useEffect(() => {
    setDraft({
      from: fromTs !== null ? toWall(new Date(fromTs)) : null,
      to: toTs !== null ? toWall(new Date(toTs)) : null
    });
  }, [fromTs, toTs, toWall]);

  const commitDraft = (nextWallRange: DateTimeRange) => {
    const normalizedWall = normalizeDateTimeRange(nextWallRange);
    setDraft(normalizedWall);
    onChange?.({
      from: normalizedWall.from ? fromWall(normalizedWall.from) : null,
      to: normalizedWall.to ? fromWall(normalizedWall.to) : null
    });
  };

  const handleRangeSelect = (selected: DateRange | undefined) => {
    setHoveredDay(null);
    const fallbackTime = draft[activeEdge] ?? toWall(nowProvider());
    const nextFrom = selected?.from
      ? clampDateTime(
          mergeDatePreserveTime(
            selected.from,
            draft.from ?? fallbackTime,
            preserveSeconds
          ),
          wallMinDate,
          wallMaxDate,
          resolvedGranularity
        )
      : null;
    const nextTo = selected?.to
      ? clampDateTime(
          mergeDatePreserveTime(
            selected.to,
            draft.to ?? fallbackTime,
            preserveSeconds
          ),
          wallMinDate,
          wallMaxDate,
          resolvedGranularity
        )
      : null;
    commitDraft({ from: nextFrom, to: nextTo });
  };

  const activeTimeValue = draft[activeEdge] ?? toWall(nowProvider());

  const handleTimeChange = (nextWall: Date) => {
    const clamped = clampDateTime(
      nextWall,
      wallMinDate,
      wallMaxDate,
      resolvedGranularity
    );
    commitDraft({
      from: activeEdge === "from" ? clamped : draft.from,
      to: activeEdge === "to" ? clamped : draft.to
    });
  };

  const handleConfirm = () => {
    const normalizedWall = normalizeDateTimeRange(draft);
    onConfirm?.({
      from: normalizedWall.from ? fromWall(normalizedWall.from) : null,
      to: normalizedWall.to ? fromWall(normalizedWall.to) : null
    });
  };

  const handleCancel = () => {
    setDraft(normalizeWallRange(value));
    onCancel?.();
  };

  const formatEdge = (wallDate: Date | null) =>
    wallDate
      ? formatDateTimeDisplay(fromWall(wallDate), {
          locale,
          formatStr: displayFormat,
          hourCycle,
          granularity: resolvedGranularity,
          timeZone,
          showTimeZone,
          calendar,
          numerals
        })
      : "-";

  const summaryText = `${formatEdge(draft.from)}${rangeSeparator}${formatEdge(draft.to)}`;
  const summaryTick = useSummaryTick(summaryText);

  // DayPicker snaps these to month bounds in the active calendar.
  const startMonth = wallMinDate ?? new Date(month.getFullYear() - 50, 0, 1);
  const endMonth = wallMaxDate ?? new Date(month.getFullYear() + 50, 11, 1);

  return (
    <div
      data-slot="date-time-range-picker-panel"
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
      {headerVariant !== "none" && (
        <div
          data-slot="date-time-picker-header"
          className={cn(styles.panelHeader, classNames?.header)}
        >
          <span
            className={cn(styles.panelHeaderLabel, classNames?.headerLabel)}
          >
            {labels?.selected ?? defaults.selected}
          </span>
          <span
            data-testid="datetime-range-summary"
            data-summary-tick={summaryTick}
            className={cn(styles.panelHeaderValue, classNames?.headerValue)}
          >
            {summaryText}
          </span>
        </div>
      )}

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
            mode="range"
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
            selected={
              draft.from || draft.to
                ? { from: draft.from ?? undefined, to: draft.to ?? undefined }
                : undefined
            }
            onSelect={handleRangeSelect}
            rangePreview={
              awaitsEnd && draft.from && hoveredDay
                ? { from: draft.from, to: hoveredDay }
                : undefined
            }
            onDayHover={setHoveredDay}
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
          <div className="flex flex-col">
            <div
              role="tablist"
              data-slot="range-tabs"
              data-active-index={activeEdge === "to" ? "1" : "0"}
              className={styles.rangeTabs}
            >
              <Button
                type="button"
                role="tab"
                size="sm"
                aria-selected={activeEdge === "from"}
                variant={activeEdge === "from" ? "default" : "ghost"}
                onClick={() => setActiveEdge("from")}
                className={styles.rangeTabButton}
              >
                <span>{startLabel}</span>
              </Button>
              <Button
                type="button"
                role="tab"
                size="sm"
                aria-selected={activeEdge === "to"}
                variant={activeEdge === "to" ? "default" : "ghost"}
                onClick={() => setActiveEdge("to")}
                className={styles.rangeTabButton}
              >
                <span>{endLabel}</span>
              </Button>
            </div>
            <TimePickerPanel
              value={activeTimeValue}
              onChange={handleTimeChange}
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
          </div>
        )}
      </div>

      {presets && presets.length > 0 && (
        <div
          data-slot="date-time-picker-presets"
          className={cn(styles.presetsBar, classNames?.presets)}
        >
          {presets.map(preset => (
            <Button
              key={preset.label}
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                const resolved =
                  typeof preset.value === "function"
                    ? preset.value(nowProvider())
                    : preset.value;
                const wallRange = normalizeWallRange(resolved);
                commitDraft(wallRange);
                if (wallRange.from) {
                  setMonth(wallRange.from);
                }
              }}
              className={styles.presetButton}
            >
              {preset.label}
            </Button>
          ))}
        </div>
      )}

      {showFooter && (
        <div
          data-slot="date-time-picker-footer"
          className={cn(styles.panelFooter, classNames?.footer)}
        >
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              const nowWall = clampDateTime(
                toWall(nowProvider()),
                wallMinDate,
                wallMaxDate,
                resolvedGranularity
              );
              commitDraft({ from: nowWall, to: nowWall });
            }}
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

export interface DateTimeRangePickerProps extends DateTimePickerDesignProps {
  id?: string;
  name?: string;
  required?: boolean;
  readOnly?: boolean;
  "aria-invalid"?: boolean | "true" | "false";
  "aria-describedby"?: string;
  value?: DateTimeRange;
  defaultValue?: DateTimeRange;
  onChange?: (range: DateTimeRange) => void;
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
  displayFormat?: string;
  timeZone?: string;
  showTimeZone?: boolean;
  placeholder?: string;
  disabled?: boolean;
  clearable?: boolean;
  needConfirm?: boolean;
  minDate?: Date;
  maxDate?: Date;
  disablePast?: boolean;
  disableFuture?: boolean;
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  numberOfMonths?: number;
  disabledDate?: (date: Date) => boolean;
  disabledTime?: (date: Date) => boolean;
  presets?: DateTimeRangePreset[];
  components?: DateTimePickerComponents;
  labels?: DateTimeRangePickerLabels;
  nowProvider?: () => Date;
  style?: React.CSSProperties;
  className?: string;
  classNames?: DateTimePickerClassNames;
}

export function DateTimeRangePicker({
  id,
  name,
  required,
  readOnly = false,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  value,
  defaultValue = { from: null, to: null },
  onChange,
  mode = "popover",
  desktopModeMediaQuery,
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
  displayFormat,
  timeZone,
  showTimeZone = false,
  placeholder,
  disabled = false,
  clearable = false,
  needConfirm = true,
  minDate,
  maxDate,
  disablePast = false,
  disableFuture = false,
  weekStartsOn,
  numberOfMonths = 2,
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
}: DateTimeRangePickerProps) {
  const defaults = resolveDefaultLabels(locale);
  const resolvedDir = dir ?? getLocaleDirection(locale);
  const rangeSeparator =
    labels?.rangeSeparator ?? (resolvedDir === "rtl" ? " ← " : " → ");
  const resolvedPlaceholder = placeholder ?? defaults.rangePlaceholder;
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
  const [uncontrolledValue, setUncontrolledValue] =
    React.useState<DateTimeRange>(() => normalizeDateTimeRange(defaultValue));
  const currentValue = normalizeDateTimeRange(
    isValueControlled ? value : uncontrolledValue
  );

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

  const commitValue = (nextRange: DateTimeRange) => {
    const normalized = normalizeDateTimeRange(nextRange);
    if (!isValueControlled) {
      setUncontrolledValue(normalized);
    }
    onChange?.(normalized);
  };

  const hasValue = Boolean(currentValue.from || currentValue.to);
  const formatOptions = {
    locale,
    formatStr: displayFormat,
    hourCycle,
    granularity: resolvedGranularity,
    timeZone,
    showTimeZone,
    calendar,
    numerals
  };
  const triggerText = hasValue
    ? `${currentValue.from ? formatDateTimeDisplay(currentValue.from, formatOptions) : "..."}${rangeSeparator}${currentValue.to ? formatDateTimeDisplay(currentValue.to, formatOptions) : "..."}`
    : resolvedPlaceholder;

  const showClearButton = clearable && hasValue && !disabled && !readOnly;

  const triggerButton = (
    <Button
      id={id}
      type="button"
      variant="outline"
      disabled={disabled}
      aria-invalid={ariaInvalid}
      aria-describedby={ariaDescribedBy}
      aria-readonly={readOnly || undefined}
      data-slot="date-time-range-picker-trigger"
      data-placeholder={!hasValue ? "true" : undefined}
      className={cn(
        styles.triggerButton,
        !hasValue && styles.triggerPlaceholder,
        classNames?.trigger
      )}
    >
      <CalendarRangeIcon className="size-4 shrink-0 text-[var(--dtp-muted-fg,var(--muted-foreground))]" />
      <span className="truncate">{triggerText}</span>
    </Button>
  );

  const hiddenInputs = name ? (
    <>
      <input
        type="hidden"
        name={`${name}From`}
        value={currentValue.from ? currentValue.from.toISOString() : ""}
        required={required}
      />
      <input
        type="hidden"
        name={`${name}To`}
        value={currentValue.to ? currentValue.to.toISOString() : ""}
        required={required}
      />
    </>
  ) : null;

  const panelElement = (
    <DateTimeRangePickerPanel
      value={currentValue}
      onChange={!needConfirm ? commitValue : undefined}
      onConfirm={confirmed => {
        commitValue(confirmed);
        setOpenState(false);
      }}
      onCancel={() => setOpenState(false)}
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

  const triggerWrapper = (Trigger: typeof PopoverTrigger) => (
    <div
      data-slot="date-time-range-picker"
      dir={resolvedDir}
      {...designAttrs}
      style={style}
      className={cn(
        styles.rangeTriggerWrapper,
        designClasses,
        classNames?.root,
        className
      )}
    >
      <Trigger asChild>{triggerButton}</Trigger>
      {hiddenInputs}
      {showClearButton && (
        <button
          type="button"
          data-slot="date-time-picker-clear"
          aria-label={labels?.clear ?? defaults.clear}
          onClick={event => {
            event.stopPropagation();
            commitValue({ from: null, to: null });
          }}
          className={cn(styles.clearButton, classNames?.clearButton)}
        >
          <XIcon className="size-3.5" />
        </button>
      )}
    </div>
  );

  if (resolvedMode === "dialog") {
    return (
      <Direction.DirectionProvider dir={resolvedDir}>
        <Dialog open={isOpen} onOpenChange={setOpenState}>
          {triggerWrapper(DialogTrigger)}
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
        {triggerWrapper(PopoverTrigger)}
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
