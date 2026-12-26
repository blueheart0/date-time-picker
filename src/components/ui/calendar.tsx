import * as React from "react";
import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon
} from "lucide-react";
import {
  DateLib,
  DayPicker,
  getDefaultClassNames,
  type DayButton,
  type Formatters
} from "react-day-picker";
import {
  buildCalendarLocaleTag,
  createCalendarDateLibOverrides,
  createCalendarFormatters,
  getLocaleWeekendDays,
  type CalendarNumerals,
  type CalendarSystem,
  type TextDirection
} from "@/lib/calendar-systems";
import { createLocalDate, createUtcDate, WallDate } from "@/lib/date-construction";
import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";

const WeekendDaysContext = React.createContext<readonly number[]>([0, 6]);

type MonthTransition = {
  dir: "forward" | "backward";
  // Alternates so CSS restarts the animation on consecutive navigations.
  parity: 0 | 1;
};

const MonthTransitionContext = React.createContext<MonthTransition | null>(null);

type RangePreview = { from: Date; to: Date };

const RangePreviewContext = React.createContext<{
  preview?: RangePreview;
  onDayHover?: (date: Date | null) => void;
}>({});

function toDayTime(date: Date) {
  return createUtcDate(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

// Module level on purpose: a stable component type keeps the grid mounted.
function CalendarMonthGrid({
  className,
  onMouseLeave,
  ...gridProps
}: React.ComponentProps<"table">) {
  const transition = React.useContext(MonthTransitionContext);
  const { onDayHover } = React.useContext(RangePreviewContext);
  return (
    <table
      data-slot="calendar-month-grid"
      data-month-transition={
        transition ? `${transition.dir}-${transition.parity}` : undefined
      }
      className={className}
      {...gridProps}
      onMouseLeave={event => {
        onMouseLeave?.(event);
        onDayHover?.(null);
      }}
    />
  );
}

function isSameGregorianMonth(left: Date, right: Date) {
  return (
    left.getFullYear() === right.getFullYear() &&
    left.getMonth() === right.getMonth()
  );
}

// `DayPickerProps` is a discriminated union on `mode`; a plain `Omit` would
// collapse it and drop mode-specific props such as `selected` and `onSelect`.
type DistributiveOmit<T, K extends PropertyKey> = T extends unknown
  ? Omit<T, K>
  : never;

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  captionLayout = "label",
  buttonVariant = "ghost",
  formatters,
  components,
  calendar,
  weekendDays,
  dir,
  dateLib,
  labels,
  numerals,
  rangePreview,
  onDayHover,
  ...props
}: DistributiveOmit<React.ComponentProps<typeof DayPicker>, "numerals"> & {
  rangePreview?: RangePreview;
  onDayHover?: (date: Date | null) => void;
  buttonVariant?: React.ComponentProps<typeof Button>["variant"];
  calendar?: CalendarSystem;
  numerals?: CalendarNumerals;
  weekendDays?: readonly number[];
  dir?: TextDirection;
}) {
  const defaultClassNames = getDefaultClassNames();
  const localeCode = props.locale?.code;

  const usesWallDates = (props.month ?? props.defaultMonth ?? props.today) instanceof WallDate;
  const mergedDateLib = React.useMemo(() => {
    const overrides = createCalendarDateLibOverrides(calendar, localeCode);
    const newDate = (year: number, month: number, day: number) => usesWallDates
      ? new WallDate(createUtcDate(year, month, day).getTime())
      : createLocalDate(year, month, day);
    return { ...(props.timeZone ? {} : { newDate }), ...overrides, ...dateLib };
  }, [calendar, localeCode, dateLib, props.timeZone, usesWallDates]);

  const isSameMonth = mergedDateLib?.isSameMonth ?? isSameGregorianMonth;
  const [monthTransition, setMonthTransition] =
    React.useState<MonthTransition | null>(null);
  const prevMonthRef = React.useRef<Date>(
    props.month ?? props.defaultMonth ?? props.today ?? new Date()
  );

  const trackMonth = (next: Date) => {
    const previous = prevMonthRef.current;
    prevMonthRef.current = next;
    if (isSameMonth(previous, next)) {
      return;
    }
    const direction = next > previous ? "forward" : "backward";
    setMonthTransition(current => ({
      dir: direction,
      parity: current?.parity === 0 ? 1 : 0
    }));
  };

  // Controlled: follow `month`, so a change the parent rejects never animates.
  const controlledMonthTime = props.month?.getTime();
  React.useLayoutEffect(() => {
    if (controlledMonthTime !== undefined) {
      trackMonth(usesWallDates ? new WallDate(controlledMonthTime) : new Date(controlledMonthTime));
    }
  }, [controlledMonthTime, usesWallDates]);

  const handleMonthChange = (next: Date) => {
    if (props.month === undefined) {
      trackMonth(next);
    }
    props.onMonthChange?.(next);
  };

  // Keep aria-labels in the same calendar as the visible day numbers.
  const calendarLabels = React.useMemo(() => {
    if (!calendar || calendar === "gregory") {
      return undefined;
    }
    const tag = buildCalendarLocaleTag(
      localeCode ?? "en-US",
      calendar,
      numerals
    );
    const timeZone = usesWallDates ? "UTC" : props.timeZone;
    const dayFormat = new Intl.DateTimeFormat(tag, { dateStyle: "full", timeZone });
    const monthFormat = new Intl.DateTimeFormat(tag, {
      timeZone,
      year: "numeric",
      month: "long"
    });
    const todayWord =
      typeof Intl.RelativeTimeFormat === "function"
        ? new Intl.RelativeTimeFormat(tag, { numeric: "auto" }).format(0, "day")
        : "Today";
    return {
      labelDayButton: (
        date: Date,
        modifiers: { today?: boolean; selected?: boolean }
      ) => {
        const label = dayFormat.format(date);
        return modifiers.today ? `${todayWord}, ${label}` : label;
      },
      labelGrid: (date: Date) => monthFormat.format(date)
    };
  }, [calendar, localeCode, numerals, props.timeZone, usesWallDates]);

  // Long weekday names (e.g. Arabic) do not fit a day cell; use narrow ones.
  const weekdayFormatters = React.useMemo<Partial<Formatters>>(() => {
    if (!localeCode) {
      return {};
    }
    const tag = buildCalendarLocaleTag(localeCode, "gregory");
    const timeZone = usesWallDates ? "UTC" : props.timeZone;
    const short = new Intl.DateTimeFormat(tag, { weekday: "short", timeZone });
    const narrow = new Intl.DateTimeFormat(tag, { weekday: "narrow", timeZone });
    return {
      formatWeekdayName: (date, options, lib) =>
        short.format(date).replace(/\.$/, "").length > 3
          ? narrow.format(date)
          : (lib ?? new DateLib(options)).format(date, "cccccc")
    };
  }, [localeCode, props.timeZone, usesWallDates]);

  return (
    <WeekendDaysContext.Provider
      value={weekendDays ?? getLocaleWeekendDays(props.locale)}
    >
    <MonthTransitionContext.Provider value={monthTransition}>
    <RangePreviewContext.Provider
      value={{ preview: rangePreview, onDayHover }}
    >
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn(
        "group/calendar bg-[var(--dtp-surface,var(--background))] p-3 [--cell-size:var(--dtp-cell-size,2rem)]",
        className
      )}
      captionLayout={captionLayout}
      formatters={{
        formatMonthDropdown: date =>
          date.toLocaleString(
            buildCalendarLocaleTag(localeCode ?? "ko-KR", "gregory"),
            { month: "short" }
          ),
        ...weekdayFormatters,
        ...createCalendarFormatters(calendar, localeCode, numerals),
        ...formatters
      }}
      classNames={{
        root: cn("w-fit", defaultClassNames.root),
        months: cn(
          "relative flex flex-col gap-4 md:flex-row",
          defaultClassNames.months
        ),
        month: cn("flex w-full flex-col gap-3", defaultClassNames.month),
        nav: cn(
          "absolute inset-x-0 top-0 flex w-full items-center justify-between gap-1",
          defaultClassNames.nav
        ),
        button_previous: cn(
          buttonVariants({ variant: buttonVariant }),
          "size-(--cell-size) p-0 select-none aria-disabled:opacity-50",
          defaultClassNames.button_previous,
          "dtp-nav-prev"
        ),
        button_next: cn(
          buttonVariants({ variant: buttonVariant }),
          "size-(--cell-size) p-0 select-none aria-disabled:opacity-50",
          defaultClassNames.button_next,
          "dtp-nav-next"
        ),
        month_caption: cn(
          "flex h-(--cell-size) w-full items-center justify-center px-(--cell-size)",
          defaultClassNames.month_caption
        ),
        dropdowns: cn(
          "flex h-(--cell-size) w-full items-center justify-center gap-1.5 text-sm font-medium",
          defaultClassNames.dropdowns
        ),
        dropdown_root: cn(
          "relative rounded-md border border-input shadow-xs has-focus:border-ring has-focus:ring-[3px] has-focus:ring-ring/50",
          defaultClassNames.dropdown_root
        ),
        dropdown: cn(
          "absolute inset-0 cursor-pointer bg-popover opacity-0",
          defaultClassNames.dropdown
        ),
        caption_label: cn(
          "select-none font-medium",
          captionLayout === "label"
            ? "text-sm"
            : "flex h-8 items-center gap-1 rounded-md pe-1 ps-2 text-sm [&>svg]:size-3.5 [&>svg]:text-muted-foreground",
          defaultClassNames.caption_label
        ),
        month_grid: cn("w-full border-collapse", defaultClassNames.month_grid),
        weekdays: cn("flex", defaultClassNames.weekdays),
        weekday: cn(
          "w-(--cell-size) flex-1 rounded-md text-[0.8rem] font-normal text-muted-foreground select-none",
          defaultClassNames.weekday
        ),
        week: cn("mt-1.5 flex w-full", defaultClassNames.week),
        week_number_header: cn(
          "w-(--cell-size) select-none",
          defaultClassNames.week_number_header
        ),
        week_number: cn(
          "flex size-(--cell-size) items-center justify-center text-[0.8rem] text-muted-foreground tabular-nums select-none",
          defaultClassNames.week_number
        ),
        day: cn(
          "group/day relative aspect-square size-(--cell-size) p-0 text-center select-none",
          defaultClassNames.day
        ),
        day_button: cn(
          "size-full",
          defaultClassNames.day_button
        ),
        today: cn(
          "rounded-md bg-accent text-accent-foreground data-[selected=true]:rounded-none",
          defaultClassNames.today
        ),
        outside: cn(
          "text-muted-foreground opacity-50 aria-selected:text-muted-foreground",
          defaultClassNames.outside
        ),
        disabled: cn(
          "text-muted-foreground opacity-40",
          defaultClassNames.disabled
        ),
        hidden: cn("invisible", defaultClassNames.hidden),
        selected: cn("bg-transparent", defaultClassNames.selected),
        ...classNames
      }}
      components={{
        Chevron: ({ className: iconClassName, orientation, ...iconProps }) => {
          // DayPicker already swaps left/right for `dir="rtl"`; undo that so
          // the CSS `rtl:rotate-180` mirrors the icon exactly once.
          const side =
            dir === "rtl" && orientation === "left"
              ? "right"
              : dir === "rtl" && orientation === "right"
                ? "left"
                : orientation;
          const mirror = dir === "ltr" ? undefined : "rtl:rotate-180";
          if (side === "left") {
            return (
              <ChevronLeftIcon
                className={cn("size-4", mirror, iconClassName)}
                {...iconProps}
              />
            );
          }
          if (side === "right") {
            return (
              <ChevronRightIcon
                className={cn("size-4", mirror, iconClassName)}
                {...iconProps}
              />
            );
          }
          return (
            <ChevronDownIcon
              className={cn("size-4", iconClassName)}
              {...iconProps}
            />
          );
        },
        DayButton: CalendarDayButton,
        MonthGrid: CalendarMonthGrid,
        ...components
      }}
      {...props}
      dir={dir}
      // `hanidec` is not a DayPicker numeral system; `Intl` formatters handle it.
      numerals={numerals === "hanidec" ? undefined : numerals}
      dateLib={mergedDateLib}
      labels={{ ...calendarLabels, ...labels }}
      onMonthChange={handleMonthChange}
    />
    </RangePreviewContext.Provider>
    </MonthTransitionContext.Provider>
    </WeekendDaysContext.Provider>
  );
}

function CalendarDayButton({
  className,
  day,
  modifiers,
  onMouseEnter,
  onFocus,
  ...props
}: React.ComponentProps<typeof DayButton>) {
  const ref = React.useRef<HTMLButtonElement>(null);

  React.useEffect(() => {
    if (modifiers.focused) {
      ref.current?.focus();
    }
  }, [modifiers.focused]);

  const localDayKey = `${day.date.getFullYear()}-${String(day.date.getMonth() + 1).padStart(2, "0")}-${String(day.date.getDate()).padStart(2, "0")}`;
  const weekendDays = React.useContext(WeekendDaysContext);
  const isWeekendDay = weekendDays.includes(day.date.getDay());

  const { preview, onDayHover } = React.useContext(RangePreviewContext);
  let isPreviewMiddle = false;
  let previewEndDir: "forward" | "backward" | undefined;
  if (preview) {
    const dayTime = toDayTime(day.date);
    const fromTime = toDayTime(preview.from);
    const toTime = toDayTime(preview.to);
    isPreviewMiddle =
      dayTime > Math.min(fromTime, toTime) &&
      dayTime < Math.max(fromTime, toTime);
    if (dayTime === toTime && toTime !== fromTime) {
      previewEndDir = toTime < fromTime ? "backward" : "forward";
    }
  }

  return (
    <Button
      ref={ref}
      variant="ghost"
      size="icon"
      data-slot="calendar-day-button"
      data-day={localDayKey}
      data-selected={modifiers.selected ? "true" : undefined}
      data-today={modifiers.today ? "true" : undefined}
      data-range-start={modifiers.range_start ? "true" : undefined}
      data-range-middle={modifiers.range_middle ? "true" : undefined}
      data-range-end={modifiers.range_end ? "true" : undefined}
      data-weekend={isWeekendDay ? "true" : undefined}
      data-range-preview={isPreviewMiddle ? "true" : undefined}
      data-range-preview-end={previewEndDir ? "true" : undefined}
      data-range-preview-dir={previewEndDir}
      className={cn(
        "size-(--cell-size) rounded-[var(--dtp-day-radius,var(--dtp-radius,0.375rem))] p-0 text-sm font-normal transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 data-[selected=true]:bg-primary data-[selected=true]:text-primary-foreground data-[selected=true]:hover:bg-primary data-[selected=true]:hover:text-primary-foreground",
        modifiers.outside && "text-muted-foreground opacity-50",
        modifiers.today && !modifiers.selected && "border border-primary/40 font-semibold",
        className
      )}
      {...props}
      onMouseEnter={event => {
        onMouseEnter?.(event);
        onDayHover?.(day.date);
      }}
      onFocus={event => {
        onFocus?.(event);
        onDayHover?.(day.date);
      }}
    />
  );
}

export { Calendar, CalendarDayButton };
