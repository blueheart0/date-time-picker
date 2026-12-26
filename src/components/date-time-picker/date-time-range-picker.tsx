import * as React from "react";
import { addDays, isSameDay, startOfDay, type Locale } from "date-fns";
import { ko } from "date-fns/locale";
import { CalendarRangeIcon, XIcon } from "lucide-react";
import { Direction, Tabs } from "radix-ui";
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
  getDateTimeBounds,
  isDateDisabled,
  isDateTimeDisabled,
  isValidDate,
  mergeDatePreserveTime,
  normalizeDateTimeRange,
  normalizeToGranularity,
  toZonedWallDate,
  type DateTimeGranularity,
  type DateTimeRange,
  type HourCycle
} from "@/lib/date-time";
import { createLocalDate, createUtcDate, WallDate } from "@/lib/date-construction";
import { cn } from "@/lib/utils";
import {
  useResolvedOverlayMode,
  useOnPickerClose,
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
  disabled?: boolean;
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
  excludeDisabled?: boolean;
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
  disabled = false,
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
  excludeDisabled = false,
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
    (wall: Date, reference?: Date | null) => {
      const normalized = normalizeToGranularity(wall, resolvedGranularity);
      return timeZone ? fromZonedWallDate(normalized, timeZone, reference) : normalized;
    },
    [timeZone, resolvedGranularity]
  );

  const now = nowProvider();
  const instantConstraints = {
    minDate,
    maxDate,
    disablePast,
    disableFuture,
    disabledDate,
    disabledTime,
    granularity: resolvedGranularity,
    timeZone
  };
  const bounds = getDateTimeBounds({ ...instantConstraints, now });
  const wallMinDate = bounds.minDate && toWall(bounds.minDate);
  const wallMaxDate = bounds.maxDate && toWall(bounds.maxDate);
  const isDayDisabled = (day: Date) =>
    disabled || isDateDisabled(day, wallMinDate, wallMaxDate, disabledDate);

  const toWallRange = (range: DateTimeRange): DateTimeRange => ({
    from: isValidDate(range.from) ? toWall(range.from) : null,
    to: isValidDate(range.to) ? toWall(range.to) : null
  });

  const [draftInstants, setDraft] = React.useState<DateTimeRange>(value);
  const draft = toWallRange(draftInstants);
  const [activeEdge, setActiveEdge] = React.useState<"from" | "to">("from");
  const [month, setMonth] = React.useState<Date>(() =>
    draft.from ?? draft.to ?? toWall(now)
  );

  const isCandidateDisabled = (wall: Date) =>
    disabled || isDateTimeDisabled(fromWall(wall, draftInstants[activeEdge]), { ...instantConstraints, now });

  const [hoveredDay, setHoveredDay] = React.useState<Date | null>(null);
  // A range on a single day can still be extended by another click.
  const awaitsEnd = draft.from !== null && (draft.to === null || isSameDay(draft.from, draft.to));

  const fromTs = isValidDate(value.from) ? value.from.getTime() : null;
  const toTs = isValidDate(value.to) ? value.to.getTime() : null;

  React.useEffect(() => {
    const from = fromTs !== null ? new Date(fromTs) : null;
    const to = toTs !== null ? new Date(toTs) : null;
    setDraft({ from, to });
    const selected = from ?? to;
    if (selected) setMonth(toWall(selected));
    setHoveredDay(null);
  }, [fromTs, toTs, toWall]);

  const fromWallRange = (range: DateTimeRange, references = draftInstants): DateTimeRange => ({
    from: range.from && fromWall(range.from, references.from),
    to: range.to && fromWall(range.to, references.to)
  });

  const isRangeDisabled = ({ from, to }: DateTimeRange, actionNow = now) => {
    const options = { ...instantConstraints, now: actionNow };
    if (disabled || (from && isDateTimeDisabled(from, options)) ||
      (to && isDateTimeDisabled(to, options))) return true;
    if (!from || !to) return false;
    if (from > to) return true;

    if (excludeDisabled && disabledDate) {
      for (let day = addDays(startOfDay(toWall(from)), 1), end = startOfDay(toWall(to));
        day < end; day = addDays(day, 1)) {
        if (isDayDisabled(day)) return true;
      }
    }
    return false;
  };

  const resolveRange = (range: DateTimeRange, references = draftInstants) =>
    normalizeDateTimeRange(fromWallRange(range, references));

  const commitDraft = (range: DateTimeRange, actionNow = nowProvider()) => {
    if (isRangeDisabled(range, actionNow)) return false;
    setDraft(range);
    onChange?.(range);
    return true;
  };

  const handleRangeSelect = (selected: DateRange | undefined) => {
    if (disabled || (selected?.from && isDayDisabled(selected.from)) ||
      (selected?.to && isDayDisabled(selected.to))) return;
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
    commitDraft(resolveRange({ from: nextFrom, to: nextTo }));
  };

  const activeTimeValue = draft[activeEdge] ?? toWall(nowProvider());

  const handleTimeChange = (nextWall: Date) => {
    if (isCandidateDisabled(nextWall)) return;
    const next = {
      from: activeEdge === "from" ? nextWall : draft.from,
      to: activeEdge === "to" ? nextWall : draft.to
    };
    // Let a confirmation draft repair one invalid endpoint at a time.
    if (onChange) {
      commitDraft(resolveRange(next));
    } else {
      setDraft(resolveRange(next));
    }
  };

  const handleConfirm = () => {
    const range = resolveRange(draft);
    if (!isRangeDisabled(range, nowProvider())) {
      onConfirm?.(range);
    }
  };

  const nowWall = toWall(now);
  const normalizedNow = fromWall(nowWall, now);
  const nowRange = { from: normalizedNow, to: normalizedNow };

  const handleCancel = () => {
    setDraft(value);
    onCancel?.();
  };

  const formatEdge = (instant: Date | null) =>
    isValidDate(instant)
      ? formatDateTimeDisplay(instant, {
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

  const summaryText = `${formatEdge(draftInstants.from)}${rangeSeparator}${formatEdge(draftInstants.to)}`;
  const summaryTick = useSummaryTick(summaryText);

  // DayPicker snaps these to month bounds in the active calendar.
  const monthBound = (year: number, monthIndex: number) => month instanceof WallDate
    ? new WallDate(createUtcDate(year, monthIndex, 1).getTime())
    : createLocalDate(year, monthIndex, 1);
  const startMonth = wallMinDate ?? monthBound(month.getFullYear() - 50, 0);
  const endMonth = wallMaxDate ?? monthBound(month.getFullYear() + 50, 11);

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
      <div
        data-slot={headerVariant === "none" ? undefined : "date-time-picker-header"}
        className={headerVariant === "none" ? "sr-only" : cn(styles.panelHeader, classNames?.header)}
      >
        {headerVariant !== "none" && (
          <span className={cn(styles.panelHeaderLabel, classNames?.headerLabel)}>
            {labels?.selected ?? defaults.selected}
          </span>
        )}
        <span
          aria-live="polite"
          aria-atomic="true"
          data-testid="datetime-range-summary"
          data-summary-tick={summaryTick}
          className={cn(styles.panelHeaderValue, classNames?.headerValue)}
        >
          {summaryText}
        </span>
      </div>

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
            today={nowWall}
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
            disabled={isDayDisabled}
            components={
              components?.DayButton
                ? { DayButton: components.DayButton }
                : undefined
            }
          />
        </div>

        {resolvedGranularity !== "day" && (
          <Tabs.Root
            value={activeEdge}
            onValueChange={edge => setActiveEdge(edge === "to" ? "to" : "from")}
            dir={resolvedDir}
            className="flex flex-col"
          >
            <Tabs.List
              loop
              aria-label={`${startLabel}${rangeSeparator}${endLabel}`}
              data-slot="range-tabs"
              data-active-index={activeEdge === "to" ? "1" : "0"}
              className={styles.rangeTabs}
            >
              {(["from", "to"] as const).map(edge => (
                <Tabs.Trigger key={edge} value={edge} disabled={disabled} asChild>
                  <Button
                    size="sm"
                    variant={activeEdge === edge ? "default" : "ghost"}
                    onClick={() => setActiveEdge(edge)}
                    className={styles.rangeTabButton}
                  >
                    <span>{edge === "from" ? startLabel : endLabel}</span>
                  </Button>
                </Tabs.Trigger>
              ))}
            </Tabs.List>
            {(["from", "to"] as const).map(edge => (
              <Tabs.Content key={edge} value={edge} tabIndex={-1}>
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
                  minDate={timeZone ? undefined : wallMinDate}
                  maxDate={timeZone ? undefined : wallMaxDate}
                  disabled={disabled}
                  disabledTime={isCandidateDisabled}
                  className={classNames?.timePanel}
                  classNames={classNames}
                  motion={motion}
                />
              </Tabs.Content>
            ))}
          </Tabs.Root>
        )}
      </div>

      {presets && presets.length > 0 && (
        <div
          data-slot="date-time-picker-presets"
          className={cn(styles.presetsBar, classNames?.presets)}
        >
          {presets.map(preset => {
            const resolved = typeof preset.value === "function" ? preset.value(now) : preset.value;
            const range = resolveRange(toWallRange(resolved), resolved);
            const invalidEndpoint = (resolved.from !== null && !range.from) ||
              (resolved.to !== null && !range.to);
            return (
              <Button
                key={preset.label}
                type="button"
                variant="outline"
                size="sm"
                disabled={invalidEndpoint || isRangeDisabled(range)}
                onClick={() => {
                  if (!invalidEndpoint && commitDraft(range)) {
                    const selected = range.from ?? range.to;
                    if (selected) setMonth(toWall(selected));
                  }
                }}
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
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={isRangeDisabled(nowRange)}
            onClick={() => {
              const actionNow = nowProvider();
              const wall = toWall(actionNow);
              const instant = fromWall(wall, actionNow);
              if (commitDraft({ from: instant, to: instant }, actionNow)) setMonth(wall);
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
              <Button
                type="button"
                size="sm"
                disabled={isRangeDisabled(resolveRange(draft))}
                onClick={handleConfirm}
              >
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
  excludeDisabled?: boolean;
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
  excludeDisabled = false,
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
  const isLocked = disabled || readOnly;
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
  const resolvedMode = useResolvedOverlayMode(mode, desktopModeMediaQuery, isOpen);
  useOnPickerClose(isOpen, onClose);

  const setOpenState = (nextOpen: boolean) => {
    if (isLocked && nextOpen) {
      return;
    }
    if (!isOpenControlled) {
      setUncontrolledOpen(nextOpen);
    }
    onOpenChange?.(nextOpen);
  };

  const commitValue = (nextRange: DateTimeRange) => {
    if (isLocked) return;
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

  const formInputs = name || required ? (
    <>
      <input
        type="text"
        className="sr-only pointer-events-none"
        tabIndex={-1}
        aria-hidden="true"
        onChange={() => {}}
        disabled={disabled}
        name={name ? `${name}From` : undefined}
        value={currentValue.from ? currentValue.from.toISOString() : ""}
        required={required}
      />
      <input
        type="text"
        className="sr-only pointer-events-none"
        tabIndex={-1}
        aria-hidden="true"
        onChange={() => {}}
        disabled={disabled}
        name={name ? `${name}To` : undefined}
        value={currentValue.to ? currentValue.to.toISOString() : ""}
        required={required}
      />
    </>
  ) : null;

  const panelElement = (
    <DateTimeRangePickerPanel
      value={currentValue}
      disabled={isLocked}
      onChange={!needConfirm ? commitValue : undefined}
      onConfirm={confirmed => {
        if (isLocked) return;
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
      excludeDisabled={excludeDisabled}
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
      {formInputs}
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
