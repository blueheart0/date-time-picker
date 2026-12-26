import type { DocSlug, Lang } from "./router";

export type DocBlock =
  | { kind: "p"; text: string }
  | { kind: "ul"; items: readonly string[] }
  | { kind: "code"; title?: string; code: string }
  | {
      kind: "table";
      headers: readonly string[];
      rows: readonly (readonly string[])[];
    };

export interface DocSection {
  id: string;
  heading: string;
  blocks: readonly DocBlock[];
}

export interface DocContent {
  title: string;
  summary: string;
  sections: readonly DocSection[];
}

const enDocs: Record<DocSlug, DocContent> = {
  api: {
    title: "Component API",
    summary:
      "Props, locale-aware defaults, keyboard behavior, and pure date-time helper exports included in @blueheart0/date-time-picker.",
    sections: [
      {
        id: "date-time-picker-props",
        heading: "DateTimePicker",
        blocks: [
          {
            kind: "p",
            text: "Top-level overlay picker supporting floating `Popover`, centered `Dialog`, and trigger-less externally controlled modals (`hideTrigger`)."
          },
          {
            kind: "table",
            headers: ["Prop", "Type", "Default", "Description"],
            rows: [
              ["value / defaultValue", "Date | null", "null", "Controlled or uncontrolled selected timestamp."],
              ["onChange", "(date: Date | null) => void", "-", "Called on Confirm or when the clear button resets to `null`."],
              ["mode", '"popover" | "dialog" | "auto"', '"popover"', "Overlay surface; `auto` switches between Popover (desktop) and Dialog (mobile/touch) via `desktopModeMediaQuery`."],
              ["open / defaultOpen", "boolean", "false", "Controlled or uncontrolled overlay open state."],
              ["onOpenChange / onClose", "callbacks", "-", "Invoked when open state changes or the overlay closes."],
              ["hourCycle", "12 | 24", "12", "12-hour cycle with AM/PM toggle or 24-hour cycle."],
              ["minuteStep / secondStep", "number", "1", "Minute/second interval (clamped integer between 1 and 30)."],
              ["granularity / showSeconds", '"day" | "hour" | "minute" | "second" / boolean', '"minute" / false', "Smallest selectable unit; `showSeconds` enables 3-column HH:mm:ss selection."],
              ["locale", "Locale", "ko", "`date-fns` locale; automatically selects matching date format, dropdowns, placeholder, and labels."],
              ["dir", '"ltr" | "rtl"', "from locale", "Text direction; forwarded to the trigger, Radix portals, and `DirectionProvider`."],
              ["calendar", "CalendarSystem", '"gregory"', "One of 15 calendar systems for the calendar panel and the date segments of `editableTrigger`."],
              ["numerals", "CalendarNumerals", "-", "Digit system (`latn`, `arab`, `arabext`, `thai`, `deva`, `hanidec`, ...) for calendar and formatted date text."],
              ["showWeekNumber / ISOWeek", "boolean", "false", "Week number column; `ISOWeek` switches to ISO 8601 weeks starting on Monday."],
              ["weekendDays", "readonly number[]", "from locale", "Days (`0` = Sunday) marked with `data-weekend`."],
              ["dateOrder", '"ymd" | "mdy" | "dmy" | "auto"', '"ymd"', "Segment order of the `editableTrigger` / `DateTimeField` input; `auto` follows the locale."],
              ["displayFormat", "string", "auto", "Custom `date-fns` format string for trigger and panel summary."],
              ["timeZone / showTimeZone", "string / boolean", "- / false", "Zero-dependency IANA timezone conversion (`Intl.DateTimeFormat`) and badge display."],
              ["placeholder", "string", "auto by locale", "Trigger text shown when value is `null`."],
              ["clearable", "boolean", "false", "Displays a clear (`X`) button and enables `Backspace`/`Delete` clear."],
              ["editableTrigger", "boolean", "false", "Renders an inline segmented `DateTimeField` with a calendar button and passes through `calendar`."],
              ["needConfirm", "boolean", "true", "When `false`, emits `onChange` immediately and hides Cancel/Confirm buttons. Passing `true` explicitly makes the `editableTrigger` field read-only."],
              ["presets", "DateTimePickerPreset[]", "-", "Quick selection buttons rendered above the footer."],
              ["id / name / required / readOnly", "form props", "-", "`<label htmlFor>` association (first segment with `editableTrigger`), form value under `name`, native `required` / `disabled` validation, and read-only guard."],
              ["aria-invalid / aria-describedby", "ARIA props", "-", "Validation state and description wiring on the trigger/field."],
              ["disabled", "boolean", "false", "Disables trigger and clear button interactions."],
              ["hideTrigger", "boolean", "false", "Hides the built-in trigger button for external modal control."],
              ["minDate / maxDate / disablePast / disableFuture", "Date / boolean", "-", "Inclusive date/time bounds, enforced for typed input, day clicks, Now, Confirm, and presets."],
              ["weekStartsOn / numberOfMonths", "0..6 / number", "locale / 1", "Passed through to `react-day-picker` v10."],
              ["disabledDate / disabledTime", "(date: Date) => boolean", "-", "Custom predicates to disable calendar days or specific hours/minutes."],
              ["components", "{ DayButton, Header, Footer, TriggerIcon, ClearIcon }", "-", "Custom slot components replacing day cells, header, footer, trigger icon, or clear icon."],
              ["labels", "DateTimePickerLabels", "auto by locale", "Override button, field, `am`/`pm`, `second`, clear, and accessible dialog labels."],
              ["nowProvider", "() => Date", "() => new Date()", "Injectable clock for deterministic Now behavior and tests."],
              ["theme", '"neutral" | "ocean" | "emerald" | "amber" | "rose" | "violet" | "teal" | "slate" | "sunset" | "midnight"', '"neutral"', "10 built-in OKLCH presets forwarded to Radix portals."],
              ["variant", '"default" | "minimal" | "soft" | "outline" | "glass"', '"default"', "Appearance variant forwarded to Radix portals."],
              ["headerVariant / dayShape / orientation", "design axes", "solid / rounded / horizontal", "Controls header style (`solid | subtle | none`), cell shape (`rounded | circle | square`), and layout direction."],
              ["size / radius / density", "design axes", "md / md / default", "Sizing scale (`sm | md | lg`), radius preset (`none..xl`), and compact density."],
              ["motion", '"default" | "spring" | "subtle" | "none"', '"default"', "Motion preset for overlays, month transitions, and micro-interactions, forwarded to Radix portals."],
              ["style", "CSSProperties", "-", "Inline styles including `--dtp-*` variables, forwarded to portals."],
              ["classNames", "DateTimePickerClassNames", "-", "Fine-grained slot class overrides (`root`, `trigger`, `triggerIcon`, `clearButton`, `content`, `panel`, `header`, `headerLabel`, `headerValue`, `calendar`, `timePanel`, `timeInput`, `meridiemGroup`, `meridiemButton`, `timeOption`, `presets`, `presetButton`, `footer`, `nowButton`, `cancelButton`, `confirmButton`)."]
            ]
          }
        ]
      },
      {
        id: "range-and-forms",
        heading: "Ranges, forms & server code",
        blocks: [
          {
            kind: "ul",
            items: [
              "`DateTimeRangePicker` checks both endpoints against the constraints. Add `excludeDisabled` (default `false`) to also reject ranges that span a `disabledDate` day.",
              "Start/End are WAI-ARIA tabs (`ArrowLeft`, `ArrowRight`, `Home`, `End`), and the range summary is announced politely.",
              "`required` and `disabled` take part in native form validation; a range submits `<name>From` and `<name>To` as ISO strings.",
              "React 18 and 19 are supported. The main entry is `'use client'`; server code imports helpers from `@blueheart0/date-time-picker/utils`."
            ]
          },
          {
            kind: "code",
            title: "BookingForm.tsx",
            code: `<form>
  <label htmlFor="appointment">Appointment</label>
  <DateTimePicker id="appointment" name="appointment" required editableTrigger />

  <DateTimeRangePicker
    name="stay"
    disabledDate={date => date.getDay() === 0}
    excludeDisabled
  />
  <button type="submit">Save</button>
</form>`
          }
        ]
      },
      {
        id: "panels",
        heading: "DateTimePickerPanel & TimePickerPanel",
        blocks: [
          {
            kind: "p",
            text: "Use `DateTimePickerPanel` to embed the calendar and time selector inline without an overlay, or `TimePickerPanel` when you only need time selection."
          },
          {
            kind: "code",
            title: "InlinePanel.tsx",
            code: `import { DateTimePickerPanel, TimePickerPanel } from "@blueheart0/date-time-picker";
import { enUS } from "date-fns/locale";

<DateTimePickerPanel
  value={value}
  onChange={setValue}
  locale={enUS}
  theme="emerald"
  density="compact"
  hourCycle={24}
  minuteStep={10}
  showFooter={false}
/>

<TimePickerPanel value={value} onChange={setValue} locale={enUS} hourCycle={12} minuteStep={15} />`
          }
        ]
      },
      {
        id: "calendar-systems",
        heading: "15 calendar systems",
        blocks: [
          {
            kind: "p",
            text: "Pass `calendar` to a date picker or calendar panel. Conversion relies on the runtime's `Intl` (ICU) data, so no extra dependency is installed. The selected value is always a native `Date`."
          },
          {
            kind: "table",
            headers: ["calendar", "Name", "Months & years"],
            rows: [
              ["gregory", "Gregorian", "Default."],
              ["buddhist", "Thai Buddhist", "Gregorian months, Buddhist Era years."],
              ["japanese", "Japanese era", "Gregorian months, era names such as Reiwa."],
              ["roc", "Republic of China (Minguo)", "Gregorian months, Minguo years."],
              ["persian", "Persian (Solar Hijri)", "Native solar months."],
              ["islamic-umalqura", "Islamic Umm al-Qura", "Native lunar months."],
              ["islamic-civil", "Islamic civil (tabular)", "Native lunar months."],
              ["islamic-tbla", "Islamic tabular (astronomical)", "Native lunar months."],
              ["islamic-rgsa", "Islamic (Saudi sighting)", "Native lunar months."],
              ["hebrew", "Hebrew", "Native lunisolar months, including leap months."],
              ["chinese", "Chinese", "Native lunisolar months."],
              ["dangi", "Korean Dangi", "Native lunisolar months."],
              ["indian", "Indian National (Saka)", "Native solar months."],
              ["ethiopic", "Ethiopic", "13 native months."],
              ["coptic", "Coptic", "13 native months."]
            ]
          },
          {
            kind: "p",
            text: "Custom `displayFormat` strings format Gregorian dates with Latin digits. Numeric time inputs and time columns also display Latin digits."
          },
          {
            kind: "code",
            title: "PersianPicker.tsx",
            code: `import { DateTimePicker } from "@blueheart0/date-time-picker";
import { faIR } from "date-fns/locale";

<DateTimePicker locale={faIR} calendar="persian" numerals="arabext" />`
          }
        ]
      },
      {
        id: "date-time-field",
        heading: "DateTimeField",
        blocks: [
          {
            kind: "p",
            text: "`DateTimeField` and `DateTimePicker` with `editableTrigger` support all 15 `CalendarSystem` values through `calendar` (default `\"gregory\"`). Date segments adapt their year width and month and day limits, including month 13 in the Ethiopic and Coptic calendars. Japanese dates show an era badge such as Reiwa. Segments accept localized digits and display Latin digits. Typed digits stay a draft until the segment is full or you press `Enter`, move with `ArrowLeft`/`ArrowRight`, or blur; `Escape` cancels. Chinese and Dangi leap months get a badge, and pre-1912 ROC years show B.R.O.C. Values are native `Date` objects."
          },
          {
            kind: "table",
            headers: ["Prop","Type","Default","Description"],
            rows: [
              ["calendar", "CalendarSystem", '"gregory"', "Calendar used to display and edit the year, month, and day segments."]
            ]
          },
          {
            kind: "code",
            title: "JapaneseCalendarFields.tsx",
            code: `import { useState } from "react";
import { DateTimeField, DateTimePicker } from "@blueheart0/date-time-picker";
import { ja } from "date-fns/locale";

export function JapaneseCalendarFields() {
  const [value, setValue] = useState<Date | null>(new Date(2026, 4, 15));

  return (
    <>
      <DateTimeField
        value={value}
        onChange={setValue}
        locale={ja}
        calendar="japanese"
        dateOrder="auto"
      />

      <DateTimePicker
        value={value}
        onChange={setValue}
        locale={ja}
        calendar="japanese"
        dateOrder="auto"
        editableTrigger
      />
    </>
  );
}`
          }
        ]
      },
      {
        id: "locales-rtl",
        heading: "Locales & LTR/RTL",
        blocks: [
          {
            kind: "p",
            text: "Built-in label dictionaries cover 18 languages: `ko`, `en`, `ja`, `zh-CN`, `zh-TW`, `es`, `fr`, `de`, `pt`, `it`, `ru`, `ar`, `he`, `fa`, `th`, `vi`, `tr`, `hi`. Other locales fall back to English labels; override any string with `labels`."
          },
          {
            kind: "ul",
            items: [
              "`dir` is detected from the locale (Arabic, Hebrew, Persian, Urdu and other RTL languages) and can be forced with `dir=\"ltr\"` or `dir=\"rtl\"`.",
              "The direction reaches the trigger wrapper, `PopoverContent` / `DialogContent`, and Radix `DirectionProvider`; spacing uses logical CSS properties and calendar chevrons are mirrored.",
              "Numeric time inputs, time columns, and `DateTimeField` segments remain left-to-right so digits are never reordered.",
              "`weekendDays` defaults to the CLDR weekend from `Intl.Locale` (for example Friday for Iran, Friday and Saturday for Saudi Arabia and Algeria, Saturday and Sunday for the UAE), with a static fallback.",
              "`getLocaleDefaultNumerals(locale)` returns the locale's usual digit system for the `numerals` prop.",
              "Time inputs and `DateTimeField` accept Arabic-Indic, Persian, Thai, fullwidth and other localized digits; `normalizeLocalizedDigits` converts them to ASCII.",
              "Long Gregorian weekday names, such as Arabic, are shown in their narrow form.",
              "The `close` label is localized for dialog close buttons; the built-in pickers hide that button.",
              "Use `dateOrder=\"auto\"` to order `DateTimeField` segments the way the locale writes dates."
            ]
          }
        ]
      },
      {
        id: "motion",
        heading: "Motion & reduced motion",
        blocks: [
          {
            kind: "p",
            text: "Pass `motion` to `DateTimePicker`, `DateTimeRangePicker`, or any panel. It adds no runtime dependency; everything is CSS."
          },
          {
            kind: "table",
            headers: ["motion", "Duration", "Behavior"],
            rows: [
              ["default", "180ms", "Fade, scale, and slide with a smooth ease-out curve."],
              ["spring", "260ms", "Physics-based `linear()` spring for overlay entry and day selection, with a `cubic-bezier` fallback."],
              ["subtle", "130ms", "Shorter `ease-out` motion with less scale and no overlay slide."],
              ["none", "0ms", "No animations or transitions inside the picker."]
            ]
          },
          {
            kind: "ul",
            items: [
              "Keyframe animations move only opacity and transform properties (`transform`, `translate`, `scale`), so they never trigger layout.",
              "Month navigation slides the grid in the direction of travel, mirrored in right-to-left layouts.",
              "With `prefers-reduced-motion: reduce`, slide, scale, and spring are removed; only short fades and color changes remain, and time columns jump instead of scrolling smoothly.",
              "Inline `--dtp-motion-duration` and `--dtp-motion-ease` override the built-in timing of `default`, `spring`, and `subtle`. The exception is the `spring` `linear()` curve, which ignores `--dtp-motion-ease`."
            ]
          },
          {
            kind: "p",
            text: "v1.6.0 adds the following polish, all in pure CSS on top of a few `data-*` attributes."
          },
          {
            kind: "ul",
            items: [
              "Sliding pill indicators (`::before` + `data-active-index`) on the AM/PM toggle and the `DateTimeRangePicker` Start/End tabs, mirrored in RTL.",
              "Live range hover preview band while choosing the end date, both forward and backward (`data-range-preview`, `data-range-preview-end`).",
              "Time scroll columns fade at the top and bottom edges (`mask-image` + `scroll-padding-block`) and use proximity scroll snap.",
              "Calendar chevrons nudge on hover with the individual `translate` property, so it composes with `rtl:rotate-180`.",
              "The clear button animates in (`dtp-clear-in`), an open trigger highlights its border, and overlay content staggers subtly (`0 / 20 / 40ms`; not with `subtle` or `none`).",
              "Rejected or clamped time input shakes `TimePickerPanel` and `DateTimeField` (`data-invalid-shake`).",
              "Below `640px`, dialogs enter and leave with a bottom-sheet motion."
            ]
          },
          {
            kind: "code",
            title: "MotionPicker.tsx",
            code: `<DateTimePicker motion="spring" />

<DateTimePicker
  style={{ "--dtp-motion-duration": "360ms" } as React.CSSProperties}
/>`
          }
        ]
      },
      {
        id: "keyboard",
        heading: "Keyboard & interaction",
        blocks: [
          {
            kind: "ul",
            items: [
              "Type directly into the `HH` and `mm` numeric inputs (`inputMode=\"numeric\"`). Out-of-range drafts restore cleanly on `blur`.",
              "Press `ArrowUp` or `ArrowDown` inside hour or minute inputs to wrap-around step values respecting `minuteStep`.",
              "In `DateTimeField`, the first `Escape` cancels an unfinished segment draft.",
              "With `timeZone`, a time skipped by daylight saving moves forward, and a repeated time keeps the value's original offset.",
              "Press `Escape` or click outside to close an open `Popover` or `Dialog` without firing `onChange`.",
              "Noon (`12:00 PM`) and midnight (`12:00 AM`) convert cleanly between 12-hour and 24-hour cycles with seconds/ms zeroed."
            ]
          }
        ]
      },
      {
        id: "domain-utils",
        heading: "Pure domain helpers",
        blocks: [
          {
            kind: "p",
            text: "Exported from the package root: `DateTimePicker`, `DateTimePickerPanel`, `DateTimeRangePicker`, `DateTimeRangePickerPanel`, `DateTimeField`, `TimePickerPanel`, `useResolvedOverlayMode`, `isKoreanLocale`, `isValidDate`, `normalizeToMinute`, `normalizeToGranularity`, `normalizeDateTimeRange`, `getMeridiem`, `getDisplayHour`, `setHourInCycle`, `setMinutesValue`, `setSecondsValue`, `toggleMeridiem`, `mergeDatePreserveTime`, `normalizeMinuteStep`, `generateHourOptions`, `generateMinuteOptions`, `generateSecondOptions`, `parseTimeSegmentInput`, `stepTimeSegment`, `clampDateTime`, `isDateDisabled`, `isTimeDisabled`, `isMinuteDisabled`, `isHourDisabled`, `isMeridiemDisabled`, `getTimeZoneShortName`, `toZonedWallDate`, `fromZonedWallDate`, `formatDateTimeDisplay`, `padTwoDigits`, `getLocaleDirection`, `getLocaleWeekendDays`, `getLocaleDefaultCalendar`, `getLocaleDefaultNumerals`, `normalizeLocalizedDigits`, `getLocaleDateSegmentOrder`, `getCalendarDateParts`, `getCalendarMonthsInYear`, `getCalendarDaysInMonth`, `getCalendarMonthNumber`, `setCalendarDatePart`, `stepCalendarDatePart`, `buildCalendarLocaleTag`, `createCalendarDateLibOverrides`, `createCalendarFormatters`, and `isDateTimeDisabled`. The non-component helpers are also available from the server-safe `@blueheart0/date-time-picker/utils` subpath."
          }
        ]
      }
    ]
  },
  theming: {
    title: "Theming & dark mode",
    summary:
      "Public --dtp-* CSS custom properties, 10 built-in OKLCH presets, 5 variants, layout axes, and portal-safe dark mode.",
    sections: [
      {
        id: "stylesheet",
        heading: "Loading the stylesheet",
        blocks: [
          {
            kind: "p",
            text: "Import the prebuilt stylesheet once in your app entry file. It ships no Tailwind Preflight and declares no `:root` / `.dark` tokens. `--dtp-*` variables fall back to shadcn token names whose defaults are declared on the picker's `[data-slot]` elements (including `popover-content` and `dialog-content`), so your `:root` shadcn tokens are not inherited; set `--dtp-*` to match your brand."
          },
          {
            kind: "code",
            title: "main.tsx",
            code: `import "@blueheart0/date-time-picker/styles.css";`
          }
        ]
      },
      {
        id: "presets",
        heading: "Built-in theme & density presets",
        blocks: [
          {
            kind: "p",
            text: "Five calibrated light/dark OKLCH presets ship in `styles.css`. Pass `theme` and `density` as props (forwarded automatically to Radix portals) or apply the matching class on a parent wrapper."
          },
          {
            kind: "table",
            headers: ["Preset / Class", "Description"],
            rows: [
              ["neutral / .dtp-theme-neutral", "Default monochrome palette based on the `--primary` and `--border` tokens."],
              ["ocean / .dtp-theme-ocean", "Crisp blue/cyan accent palette with calibrated dark-mode contrast."],
              ["emerald / .dtp-theme-emerald", "Green botanical accent palette with slightly softer `0.75rem` corners."],
              ["amber / .dtp-theme-amber", "Warm gold/amber accent palette for scheduling or booking flows."],
              ["rose / .dtp-theme-rose", "Coral/rose accent palette with `0.875rem` rounded surfaces."],
              ["compact / .dtp-density-compact", "Tighter sizing (`1.75rem` cells, `2rem` trigger height, `11.5rem` scroll lists)."]
            ]
          }
        ]
      },
      {
        id: "css-tokens",
        heading: "All --dtp-* custom properties",
        blocks: [
          {
            kind: "table",
            headers: ["Variable", "Default / Fallback", "Role"],
            rows: [
              ["--dtp-bg", "var(--background)", "Trigger button and time list background."],
              ["--dtp-fg", "var(--foreground)", "Primary text color."],
              ["--dtp-surface", "var(--popover)", "Overlay and calendar surface color."],
              ["--dtp-muted", "var(--muted)", "Footer tint, meridiem rail, and subtle surfaces."],
              ["--dtp-muted-fg", "var(--muted-foreground)", "Placeholder, weekdays, and field labels."],
              ["--dtp-border", "var(--border)", "Input borders, dividers, and overlay outline."],
              ["--dtp-accent", "var(--primary)", "Header bar, selected day, active slot, and Confirm button."],
              ["--dtp-accent-fg", "var(--primary-foreground)", "Text/icon color on `--dtp-accent`."],
              ["--dtp-hover-bg", "var(--accent)", "Hover background for days, trigger, and clear button."],
              ["--dtp-hover-fg", "var(--accent-foreground)", "Hover text color."],
              ["--dtp-ring", "var(--ring)", "Keyboard focus ring color."],
              ["--dtp-radius", "var(--radius)", "Shared corner radius across trigger, panel, and overlays."],
              ["--dtp-trigger-width", "280px", "Maximum trigger width."],
              ["--dtp-trigger-height", "2.25rem", "Trigger button height."],
              ["--dtp-cell-size", "2rem", "Calendar day button width and height."],
              ["--dtp-time-height", "13.5rem", "Scrollable height of hour and minute columns."],
              ["--dtp-shadow", "Elevation shadow", "Shadow on Popover and Dialog overlays."],
              ["--dtp-motion-duration", "180ms", "Base animation and transition duration (`spring` 260ms, `subtle` 130ms)."],
              ["--dtp-motion-ease", "cubic-bezier(0.22, 1, 0.36, 1)", "Easing for overlay entry, month transitions, and selection (`subtle` uses `ease-out`)."],
              ["--dtp-font-family", "inherit", "Font family override scoped to picker slots."]
            ]
          }
        ]
      },
      {
        id: "dark-mode",
        heading: "Dark mode & Radix portals",
        blocks: [
          {
            kind: "p",
            text: "Because Radix `PopoverContent` and `DialogContent` render in portals on `document.body`, toggle `.dark` on `<html>` (`document.documentElement`) rather than a nested wrapper so overlays inherit dark tokens."
          },
          {
            kind: "code",
            title: "theme.ts",
            code: `const isDark = scheme === "dark" || (scheme === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
document.documentElement.classList.toggle("dark", isDark);
document.documentElement.style.colorScheme = isDark ? "dark" : "light";`
          }
        ]
      }
    ]
  },
  customizing: {
    title: "Customizing styles",
    summary:
      "Target individual slots via classNames, stable [data-slot] CSS selectors, and custom DayButton components.",
    sections: [
      {
        id: "three-levels",
        heading: "Three levels of customization",
        blocks: [
          {
            kind: "table",
            headers: ["Level", "Best for", "Mechanism"],
            rows: [
              ["1. Presets & density", "Fast brand alignment or compact sidebars", '`theme="ocean"`, `density="compact"`'],
              ["2. CSS variables", "Exact colors, radii, cell size, scroll height", "`--dtp-*` on `:root`, wrapper, or `style` prop"],
              ["3. Slots & selectors", "Gradients, shadows, badges, prices in cells", "`classNames`, `[data-slot=\"...\"]`, `components={{ DayButton }}`"]
            ]
          }
        ]
      },
      {
        id: "data-slots",
        heading: "Public [data-slot] selectors",
        blocks: [
          {
            kind: "table",
            headers: ["Selector", "Target element"],
            rows: [
              ['[data-slot="date-time-picker"]', "Trigger wrapper root element."],
              ['[data-slot="date-time-picker-trigger"]', "Trigger button."],
              ['[data-slot="date-time-picker-clear"]', "Clear (`X`) button."],
              ['[data-slot="date-time-picker-content"]', "Inner wrapper inside Popover/Dialog portal."],
              ['[data-slot="date-time-picker-panel"]', "Panel root (header + calendar + time + footer)."],
              ['[data-slot="date-time-picker-header"]', "Top summary bar."],
              ['[data-slot="date-time-picker-calendar"]', "Calendar wrapper."],
              ['[data-slot="calendar-day-button"]', "Each day button (`[data-selected=\"true\"]`, `[data-today=\"true\"]`)."],
              ['[data-slot="time-picker-panel"]', "Time selector panel root."],
              ['[data-slot="time-picker-inputs"]', "Numeric `HH` / `mm` inputs and meridiem area."],
              ['[data-slot="time-picker-meridiem"]', "AM/PM toggle group."],
              ['[data-slot="time-picker-columns"]', "Scrollable hour and minute lists."],
              ['[data-slot="date-time-picker-footer"]', "Bottom Now / Cancel / Confirm bar."]
            ]
          }
        ]
      },
      {
        id: "classnames-recipe",
        heading: "classNames recipe (portal-safe)",
        blocks: [
          {
            kind: "code",
            title: "CustomSlots.tsx",
            code: `<DateTimePicker
  theme="ocean"
  density="compact"
  classNames={{
    trigger: "rounded-full px-4 shadow-sm",
    content: "border-2 border-sky-500/40",
    header: "bg-gradient-to-r from-indigo-600 to-sky-500 text-white",
    footer: "bg-slate-50 dark:bg-slate-900"
  }}
  style={{ "--dtp-radius": "0.875rem" } as React.CSSProperties}
/>`
          }
        ]
      },
      {
        id: "day-button-slot",
        heading: "Custom DayButton with rates or event dots",
        blocks: [
          {
            kind: "code",
            title: "PriceDayButton.tsx",
            code: `import { CalendarDayButton, DateTimePicker } from "@blueheart0/date-time-picker";

function PriceDayButton(props: React.ComponentProps<typeof CalendarDayButton>) {
  const isPromo = props.day.date.getDate() % 4 === 0 && !props.modifiers.outside;
  return (
    <div className="relative flex size-full items-center justify-center">
      <CalendarDayButton {...props} className="pb-2.5" />
      {!props.modifiers.outside && (
        <span className={isPromo ? "absolute bottom-0.5 text-[9px] font-semibold text-emerald-600" : "absolute bottom-0.5 text-[9px] text-muted-foreground"}>
          {isPromo ? "$45" : "$60"}
        </span>
      )}
    </div>
  );
}

<DateTimePicker
  style={{ "--dtp-cell-size": "2.625rem" } as React.CSSProperties}
  components={{ DayButton: PriceDayButton }}
/>`
          }
        ]
      }
    ]
  },
  testing: {
    title: "Testing & architecture",
    summary:
      "How domain logic, locale-aware defaults, theming portal forwarding, and UI overlays are verified.",
    sections: [
      {
        id: "bdd-testing",
        heading: "Gherkin BDD, accessibility & registry tests",
        blocks: [
          {
            kind: "p",
            text: "Vitest runs unit and component tests, scenarios from 7 Gherkin `.feature` suites (`@amiceli/vitest-cucumber`), `axe-core` accessibility audits, and `shadcn` registry synchronization checks under `tests/specs/`."
          },
          {
            kind: "ul",
            items: [
              "`date-time-domain.feature`: runs in Node covering hour cycles, noon/midnight boundaries, leap years, clamping, time constraints, granularity, IANA DST timezone conversion, and KO/EN `formatDateTimeDisplay`.",
              "`date-time-picker-popover.feature` · `date-time-picker-dialog-and-keyboard.feature`: cover preview-before-confirm, cancel rollback, `Dialog`, `hideTrigger`, keyboard stepping, blur restore, custom `DayButton`, and portal forwarding.",
              "`date-time-picker-enhancements.feature` · `date-time-picker-v12.feature` · `date-time-picker-design.feature`: cover presets, `needConfirm`, `DateTimeField`, `DateTimeRangePicker`, seconds/granularity, `mode=\"auto\"`, 10 themes, and 5 variants.",
              "`date-time-picker-i18n-rtl.feature` · `calendar-systems.spec.ts`: cover locale labels, calendar systems, numerals, and RTL behavior.",
              "`date-time-picker-a11y.spec.tsx` & `registry.spec.ts`: verify 0 `axe-core` ARIA violations across all components and keep `public/r/*.json` synchronized with `registry.json`."
            ]
          }
        ]
      },
      {
        id: "e2e-testing",
        heading: "Playwright real-browser E2E tests",
        blocks: [
          {
            kind: "p",
            text: "Real Chromium E2E tests under `e2e/date-time-picker.e2e.ts` verify Radix portal layout, keyboard input, `Dialog` Escape dismissal, `DateTimeField` segment editing, `DateTimeRangePicker` presets, Theme Studio computed CSS tokens, dark mode, bilingual routing, `/r/*.json` registry endpoints, Arabic and Persian RTL calendars, Japanese era with ISO week numbers, motion presets with directional month transitions, `prefers-reduced-motion`, sliding pill indicators with the range hover preview, and the mobile sheet dialog with an inline duration override (15 tests in total)."
          }
        ]
      },
      {
        id: "mutation-scores",
        heading: "StrykerJS mutation testing",
        blocks: [
          {
            kind: "p",
            text: "Mutation runs execute via `@stryker-mutator/vitest-runner` and `@stryker-mutator/typescript-checker` (`break: 80`). The v1.7.0 mutation scores are **91.52% for the domain** and **89.25% for `DateTimeField`**. Static Tailwind class maps live in `date-time-picker.styles.ts` and are excluded so scores reflect behavioral logic only."
          }
        ]
      },
      {
        id: "release-pipeline",
        heading: "CI, Pages & npm release workflows",
        blocks: [
          {
            kind: "ul",
            items: [
              "`ci.yml`: runs `typecheck`, `test:run`, `build`, `check:registry`, `pack:check`, `check:packages` (`publint` + `attw`), and Playwright Chromium `test:e2e` on pushes and pull requests.",
              "`deploy-pages.yml`: builds the bilingual demo/docs site (`/`, `/ko/`, `/docs/*`), compiled `shadcn` registry (`/r/*.json`), and Storybook 11 (`/storybook/`) into `build-pages/` and deploys to GitHub Pages.",
              "`release.yml`: manual `workflow_dispatch` with dry-run default (`publish: false`); when enabled, publishes `@blueheart0/date-time-picker` with `--provenance`, pushes tag `v<version>`, and creates a GitHub Release."
            ]
          }
        ]
      }
    ]
  }
};

const koDocs: Record<DocSlug, DocContent> = {
  api: {
    title: "컴포넌트 API",
    summary:
      "@blueheart0/date-time-picker의 전체 Props, 로케일 자동 기본값, 키보드 조작 규칙, 순수 도메인 유틸 함수 명세입니다.",
    sections: [
      {
        id: "date-time-picker-props",
        heading: "DateTimePicker",
        blocks: [
          {
            kind: "p",
            text: "기본 플로팅 `Popover`, 중앙 `Dialog` 모달, 트리거 없는 외부 제어 모달(`hideTrigger`)을 모두 지원하는 최상위 컴포넌트입니다."
          },
          {
            kind: "table",
            headers: ["Prop", "타입", "기본값", "설명"],
            rows: [
              ["value / defaultValue", "Date | null", "null", "제어 / 비제어 선택 일시 값."],
              ["onChange", "(date: Date | null) => void", "-", "`확인` 클릭 또는 초기화(`X`) 시 호출."],
              ["mode", '"popover" | "dialog" | "auto"', '"popover"', "오버레이 방식. `auto`는 `desktopModeMediaQuery` 기준으로 데스크톱(Popover)/모바일(Dialog) 자동 전환."],
              ["open / defaultOpen", "boolean", "false", "제어 / 비제어 열림 상태."],
              ["onOpenChange / onClose", "callbacks", "-", "열림 상태 변경 및 닫힘 이벤트 콜백."],
              ["hourCycle", "12 | 24", "12", "12시간제(AM/PM 토글) 또는 24시간제."],
              ["minuteStep / secondStep", "number", "1", "분/초 선택 간격(1~30 정수 범위로 보정)."],
              ["granularity / showSeconds", '"day" | "hour" | "minute" | "second" / boolean', '"minute" / false', "최소 선택 단위 제어. `showSeconds`로 HH:mm:ss 3컬럼 선택 활성화."],
              ["locale", "Locale", "ko", "`date-fns` 로케일. 날짜 포맷·월 드롭다운·placeholder·라벨 기본 언어가 자동으로 맞춰집니다."],
              ["dir", '"ltr" | "rtl"', "로케일 자동", "글자 방향. 트리거, Radix 포털, `DirectionProvider`까지 전달됩니다."],
              ["calendar", "CalendarSystem", '"gregory"', "달력 패널과 `editableTrigger`의 날짜 입력 칸에 적용하는 15종 달력 체계."],
              ["numerals", "CalendarNumerals", "-", "달력과 날짜 문자열의 숫자 표기(`latn`, `arab`, `arabext`, `thai`, `deva`, `hanidec` 등)."],
              ["showWeekNumber / ISOWeek", "boolean", "false", "주차 열 표시. `ISOWeek`는 월요일 시작 ISO 8601 주차를 사용합니다."],
              ["weekendDays", "readonly number[]", "로케일 자동", "`data-weekend`를 붙일 요일(`0` = 일요일)."],
              ["dateOrder", '"ymd" | "mdy" | "dmy" | "auto"', '"ymd"', "`editableTrigger` / `DateTimeField`의 연·월·일 순서. `auto`는 로케일을 따릅니다."],
              ["displayFormat", "string", "자동", "트리거 및 패널 요약 영역의 커스텀 포맷 문자열."],
              ["timeZone / showTimeZone", "string / boolean", "- / false", "외부 패키지 없는 IANA 타임존 변환(`Intl.DateTimeFormat`) 및 배지 표시."],
              ["placeholder", "string", "로케일 자동", "값이 `null`일 때 트리거 버튼에 표시할 문구."],
              ["clearable", "boolean", "false", "초기화(`X`) 버튼 표시 및 `Backspace`/`Delete` 키 초기화 지원."],
              ["editableTrigger", "boolean", "false", "인라인 세그먼트 `DateTimeField`와 달력 버튼을 표시하고 필드에 `calendar`를 전달합니다."],
              ["needConfirm", "boolean", "true", "`false`이면 확인/취소 버튼을 숨기고 변경 즉시 `onChange` 호출. `true`를 명시하면 `editableTrigger` 필드는 읽기 전용."],
              ["presets", "DateTimePickerPreset[]", "-", "푸터 상단에 표시되는 빠른 선택 프리셋 버튼 목록."],
              ["id / name / required / readOnly", "form props", "-", "`<label htmlFor>` 연결(`editableTrigger`는 첫 입력 칸), `name` 제출값, `required` / `disabled` 기본 폼 검증, 읽기 전용 제어."],
              ["aria-invalid / aria-describedby", "ARIA props", "-", "유효성 오류 상태 및 설명 요소 연결."],
              ["disabled", "boolean", "false", "트리거 및 초기화 버튼 상호작용 비활성화."],
              ["hideTrigger", "boolean", "false", "외부 제어 모달용 내장 트리거 버튼 숨김."],
              ["minDate / maxDate / disablePast / disableFuture", "Date / boolean", "-", "최소/최대 일시 제한. 직접 입력, 날짜 클릭, 현재, 확인, 프리셋에 모두 적용."],
              ["weekStartsOn / numberOfMonths", "0..6 / number", "로케일 / 1", "`react-day-picker` v10으로 그대로 전달."],
              ["disabledDate / disabledTime", "(date: Date) => boolean", "-", "특정 날짜 또는 시간대를 비활성화하는 커스텀 판별 함수."],
              ["components", "{ DayButton, Header, Footer, TriggerIcon, ClearIcon }", "-", "달력 날짜 셀, 헤더, 푸터, 트리거 아이콘, 초기화 아이콘 교체용 커스텀 슬롯."],
              ["labels", "DateTimePickerLabels", "로케일 자동", "버튼, 입력 라벨, `am`/`pm`, `second`, 초기화 및 다이얼로그 접근성 문구 재정의."],
              ["nowProvider", "() => Date", "() => new Date()", "`현재` 버튼과 테스트 결정론적 실행을 위한 시계 주입 함수."],
              ["theme", '"neutral" | "ocean" | "emerald" | "amber" | "rose" | "violet" | "teal" | "slate" | "sunset" | "midnight"', '"neutral"', "Radix 포털까지 전달되는 10종 내장 OKLCH 프리셋."],
              ["variant", '"default" | "minimal" | "soft" | "outline" | "glass"', '"default"', "Radix 포털까지 전달되는 5종 외형 variant."],
              ["headerVariant / dayShape / orientation", "design axes", "solid / rounded / horizontal", "헤더 스타일(`solid | subtle | none`), 날짜 셀 모양(`rounded | circle | square`), 배치 방향."],
              ["size / radius / density", "design axes", "md / md / default", "크기(`sm | md | lg`), 모서리 반경(`none..xl`), 컴팩트 밀도."],
              ["motion", '"default" | "spring" | "subtle" | "none"', '"default"', "오버레이, 월 전환, 마이크로 인터랙션의 모션 프리셋. Radix 포털까지 전달됩니다."],
              ["style", "CSSProperties", "-", "`--dtp-*` 인라인 변수 포함(포털까지 자동 전달)."],
              ["classNames", "DateTimePickerClassNames", "-", "세부 슬롯 클래스(`root`, `trigger`, `triggerIcon`, `clearButton`, `content`, `panel`, `header`, `headerLabel`, `headerValue`, `calendar`, `timePanel`, `timeInput`, `meridiemGroup`, `meridiemButton`, `timeOption`, `presets`, `presetButton`, `footer`, `nowButton`, `cancelButton`, `confirmButton`)."]
            ]
          }
        ]
      },
      {
        id: "range-and-forms",
        heading: "범위, 폼, 서버 코드",
        blocks: [
          {
            kind: "ul",
            items: [
              "`DateTimeRangePicker`는 시작과 종료 모두 제약을 검사합니다. `excludeDisabled`(기본값 `false`)를 켜면 `disabledDate` 날짜를 포함하는 범위도 거부합니다.",
              "시작/종료는 WAI-ARIA 탭(`ArrowLeft`, `ArrowRight`, `Home`, `End`)이며 범위 요약을 정중하게(polite) 알립니다.",
              "`required`와 `disabled`는 기본 폼 검증에 반영되며, 범위는 `<name>From`, `<name>To`를 ISO 문자열로 제출합니다.",
              "React 18과 19를 지원합니다. 메인 진입점은 `'use client'`이며 서버 코드는 `@blueheart0/date-time-picker/utils`에서 헬퍼를 임포트합니다."
            ]
          },
          {
            kind: "code",
            title: "BookingForm.tsx",
            code: `<form>
  <label htmlFor="appointment">예약 일시</label>
  <DateTimePicker id="appointment" name="appointment" required editableTrigger />

  <DateTimeRangePicker
    name="stay"
    disabledDate={date => date.getDay() === 0}
    excludeDisabled
  />
  <button type="submit">저장</button>
</form>`
          }
        ]
      },
      {
        id: "panels",
        heading: "DateTimePickerPanel & TimePickerPanel",
        blocks: [
          {
            kind: "p",
            text: "오버레이 없이 달력과 시간 패널을 화면에 직접 임베딩하려면 `DateTimePickerPanel`, 시간 선택기만 단독으로 사용하려면 `TimePickerPanel`을 임포트하세요."
          },
          {
            kind: "code",
            title: "InlinePanel.tsx",
            code: `import { DateTimePickerPanel, TimePickerPanel } from "@blueheart0/date-time-picker";
import { ko } from "date-fns/locale";

<DateTimePickerPanel
  value={value}
  onChange={setValue}
  locale={ko}
  theme="emerald"
  density="compact"
  hourCycle={24}
  minuteStep={10}
  showFooter={false}
/>

<TimePickerPanel value={value} onChange={setValue} locale={ko} hourCycle={12} minuteStep={15} />`
          }
        ]
      },
      {
        id: "calendar-systems",
        heading: "15종 달력 체계",
        blocks: [
          {
            kind: "p",
            text: "날짜 피커와 달력 패널에 `calendar`를 전달하세요. 런타임의 `Intl`(ICU) 데이터를 사용하므로 추가 의존성이 없으며, 선택 값은 항상 표준 `Date`입니다."
          },
          {
            kind: "table",
            headers: ["calendar", "이름", "월·연도 구조"],
            rows: [
              ["gregory", "그레고리력", "기본값."],
              ["buddhist", "태국 불기", "그레고리력 월, 불기 연도."],
              ["japanese", "일본 연호", "그레고리력 월, 레이와 등 연호 표기."],
              ["roc", "민국력", "그레고리력 월, 민국 연도."],
              ["persian", "페르시아력(태양 히즈라)", "고유 태양력 월."],
              ["islamic-umalqura", "이슬람력(움 알쿠라)", "고유 태음력 월."],
              ["islamic-civil", "이슬람력(표준 산술)", "고유 태음력 월."],
              ["islamic-tbla", "이슬람력(산술, 천문 기점)", "고유 태음력 월."],
              ["islamic-rgsa", "이슬람력(사우디 관측)", "고유 태음력 월."],
              ["hebrew", "히브리력", "윤달을 포함한 태음태양력 월."],
              ["chinese", "중국 음력", "태음태양력 월."],
              ["dangi", "단기 음력", "태음태양력 월."],
              ["indian", "인도 국정력(사카)", "고유 태양력 월."],
              ["ethiopic", "에티오피아력", "13개월 체계."],
              ["coptic", "콥트력", "13개월 체계."]
            ]
          },
          {
            kind: "p",
            text: "사용자 지정 `displayFormat`은 그레고리력 날짜를 라틴 숫자로 출력합니다. 숫자 시간 입력란과 시간 컬럼도 라틴 숫자로 표시합니다."
          },
          {
            kind: "code",
            title: "PersianPicker.tsx",
            code: `import { DateTimePicker } from "@blueheart0/date-time-picker";
import { faIR } from "date-fns/locale";

<DateTimePicker locale={faIR} calendar="persian" numerals="arabext" />`
          }
        ]
      },
      {
        id: "date-time-field",
        heading: "DateTimeField",
        blocks: [
          {
            kind: "p",
            text: "`DateTimeField`와 `editableTrigger`를 사용하는 `DateTimePicker`는 `calendar`(기본값 `\"gregory\"`)로 15종 `CalendarSystem`을 모두 지원합니다. 연도 자릿수와 월·일 범위는 달력에 맞춰 바뀌며 에티오피아력과 콥트력은 13월을 지원합니다. 일본력은 레이와 같은 연호 배지를 표시합니다. 입력 칸은 현지 숫자를 받아 라틴 숫자로 표시합니다. 입력한 숫자는 칸이 가득 차거나 `Enter`, `ArrowLeft`/`ArrowRight` 이동, 포커스 이탈 시 확정되며 `Escape`로 취소합니다. 중국·단기 음력 윤달은 배지로, 1912년 이전 민국력은 B.R.O.C.로 표시합니다. 값은 표준 `Date`입니다."
          },
          {
            kind: "table",
            headers: ["Prop","타입","기본값","설명"],
            rows: [
              ["calendar", "CalendarSystem", '"gregory"', "연·월·일 입력 칸을 표시하고 편집할 때 적용하는 달력 체계."]
            ]
          },
          {
            kind: "code",
            title: "JapaneseCalendarFields.tsx",
            code: `import { useState } from "react";
import { DateTimeField, DateTimePicker } from "@blueheart0/date-time-picker";
import { ja } from "date-fns/locale";

export function JapaneseCalendarFields() {
  const [value, setValue] = useState<Date | null>(new Date(2026, 4, 15));

  return (
    <>
      <DateTimeField
        value={value}
        onChange={setValue}
        locale={ja}
        calendar="japanese"
        dateOrder="auto"
      />

      <DateTimePicker
        value={value}
        onChange={setValue}
        locale={ja}
        calendar="japanese"
        dateOrder="auto"
        editableTrigger
      />
    </>
  );
}`
          }
        ]
      },
      {
        id: "locales-rtl",
        heading: "로케일과 LTR/RTL",
        blocks: [
          {
            kind: "p",
            text: "18개 언어의 기본 라벨 사전을 내장합니다: `ko`, `en`, `ja`, `zh-CN`, `zh-TW`, `es`, `fr`, `de`, `pt`, `it`, `ru`, `ar`, `he`, `fa`, `th`, `vi`, `tr`, `hi`. 그 외 로케일은 영어 라벨을 사용하며 모든 문구는 `labels`로 재정의할 수 있습니다."
          },
          {
            kind: "ul",
            items: [
              "`dir`은 로케일(아랍어, 히브리어, 페르시아어, 우르두어 등)에서 자동 감지하며 `dir=\"ltr\"` / `dir=\"rtl\"`로 강제할 수 있습니다.",
              "방향은 트리거 래퍼, `PopoverContent` / `DialogContent`, Radix `DirectionProvider`까지 전달되며 간격은 CSS 논리 속성을 사용하고 달력 화살표는 좌우 반전됩니다.",
              "숫자 시간 입력란, 시간 컬럼, `DateTimeField` 세그먼트는 숫자 순서가 뒤바뀌지 않도록 LTR을 유지합니다.",
              "`weekendDays` 기본값은 `Intl.Locale`의 CLDR 주말을 따릅니다(예: 이란은 금요일, 사우디·알제리는 금·토, UAE는 토·일). 지원하지 않으면 정적 표를 사용합니다.",
              "`getLocaleDefaultNumerals(locale)`는 `numerals` prop에 전달할 로케일 기본 숫자 표기를 반환합니다.",
              "시간 입력란과 `DateTimeField`는 아랍-인도, 페르시아, 태국, 전각 등 현지 숫자를 받으며 `normalizeLocalizedDigits`로 ASCII 변환할 수 있습니다.",
              "아랍어처럼 긴 그레고리력 요일명은 좁은 표기로 보여 줍니다.",
              "`close` 라벨은 다이얼로그 닫기 버튼용으로 현지화됩니다. 내장 피커는 이 버튼을 숨깁니다.",
              "`dateOrder=\"auto\"`를 사용하면 `DateTimeField`의 연·월·일 순서가 로케일 표기를 따릅니다."
            ]
          }
        ]
      },
      {
        id: "motion",
        heading: "모션과 동작 줄이기",
        blocks: [
          {
            kind: "p",
            text: "`DateTimePicker`, `DateTimeRangePicker`, 각 패널에 `motion`을 전달하세요. 모두 CSS로 구현해 런타임 의존성이 늘지 않습니다."
          },
          {
            kind: "table",
            headers: ["motion", "지속 시간", "동작"],
            rows: [
              ["default", "180ms", "부드러운 ease-out 곡선의 페이드·확대·슬라이드."],
              ["spring", "260ms", "오버레이 등장과 날짜 선택에 물리 기반 `linear()` 스프링을 적용하며 `cubic-bezier`로 폴백합니다."],
              ["subtle", "130ms", "확대를 줄이고 오버레이 슬라이드를 없앤 짧은 `ease-out` 모션."],
              ["none", "0ms", "피커 내부의 애니메이션과 전환을 모두 끕니다."]
            ]
          },
          {
            kind: "ul",
            items: [
              "키프레임 애니메이션은 불투명도와 변형 속성(`transform`, `translate`, `scale`)만 움직이므로 레이아웃을 다시 계산하지 않습니다.",
              "월을 이동하면 달력 그리드가 이동 방향으로 슬라이드하며, RTL 배치에서는 좌우가 반전됩니다.",
              "`prefers-reduced-motion: reduce`에서는 슬라이드·확대·스프링을 제거하고 짧은 페이드와 색상 변화만 남기며, 시간 컬럼은 부드러운 스크롤 없이 바로 이동합니다.",
              "인라인 `--dtp-motion-duration`, `--dtp-motion-ease`는 `default`, `spring`, `subtle`의 기본 타이밍보다 우선합니다. 단, `spring`의 `linear()` 곡선에는 `--dtp-motion-ease`가 적용되지 않습니다."
            ]
          },
          {
            kind: "p",
            text: "v1.6.0에서는 몇 개의 `data-*` 속성 위에 순수 CSS로 다음 마감 효과를 추가했습니다."
          },
          {
            kind: "ul",
            items: [
              "오전/오후 토글과 `DateTimeRangePicker` 시작/종료 탭의 슬라이딩 알약 표시(`::before` + `data-active-index`, RTL 반전).",
              "종료일을 고르는 동안 앞뒤 방향 모두 표시되는 범위 호버 미리보기 띠(`data-range-preview`, `data-range-preview-end`).",
              "시간 스크롤 컬럼의 위·아래 가장자리 페이드(`mask-image` + `scroll-padding-block`)와 근접 스크롤 스냅.",
              "달력 화살표는 호버 시 개별 `translate` 속성으로 살짝 움직여 `rtl:rotate-180`과 함께 동작합니다.",
              "초기화 버튼 등장(`dtp-clear-in`), 열린 트리거의 테두리 강조, 오버레이 내부의 은은한 순차 등장(`0 / 20 / 40ms`, `subtle`·`none` 제외).",
              "거부되거나 범위로 보정된 시간 입력은 `TimePickerPanel`과 `DateTimeField`가 살짝 흔들립니다(`data-invalid-shake`).",
              "`640px` 미만에서는 다이얼로그가 하단 시트 모션으로 열리고 닫힙니다."
            ]
          },
          {
            kind: "code",
            title: "MotionPicker.tsx",
            code: `<DateTimePicker motion="spring" />

<DateTimePicker
  style={{ "--dtp-motion-duration": "360ms" } as React.CSSProperties}
/>`
          }
        ]
      },
      {
        id: "keyboard",
        heading: "키보드 및 경계값 동작",
        blocks: [
          {
            kind: "ul",
            items: [
              "`HH` / `mm` 숫자 입력란(`inputMode=\"numeric\"`)에 직접 입력할 수 있으며, 유효 범위를 벗어난 임시 입력은 `blur` 시 이전 유효값으로 복원됩니다.",
              "`ArrowUp` / `ArrowDown` 키로 시·분을 `minuteStep` 단위로 순환 증감합니다.",
              "`DateTimeField`에서 첫 번째 `Escape`는 확정하지 않은 입력을 취소합니다.",
              "`timeZone` 사용 시 서머타임으로 건너뛴 시간은 앞으로 보정하고, 반복되는 시간은 값의 기존 오프셋을 유지합니다.",
              "`Escape` 또는 외부 영역 클릭 시 `onChange`를 호출하지 않고 오버레이를 닫습니다.",
              "정오(`12:00 PM`)와 자정(`12:00 AM`)이 12/24시간제 사이에서 오차 없이 변환되며 초·밀리초는 항상 `0`으로 정규화됩니다."
            ]
          }
        ]
      },
      {
        id: "domain-utils",
        heading: "순수 도메인 유틸리티",
        blocks: [
          {
            kind: "p",
            text: "패키지 루트에서 함께 제공하는 컴포넌트·유틸: `DateTimePicker`, `DateTimePickerPanel`, `DateTimeRangePicker`, `DateTimeRangePickerPanel`, `DateTimeField`, `TimePickerPanel`, `useResolvedOverlayMode`, `isKoreanLocale`, `isValidDate`, `normalizeToMinute`, `normalizeToGranularity`, `normalizeDateTimeRange`, `getMeridiem`, `getDisplayHour`, `setHourInCycle`, `setMinutesValue`, `setSecondsValue`, `toggleMeridiem`, `mergeDatePreserveTime`, `normalizeMinuteStep`, `generateHourOptions`, `generateMinuteOptions`, `generateSecondOptions`, `parseTimeSegmentInput`, `stepTimeSegment`, `clampDateTime`, `isDateDisabled`, `isTimeDisabled`, `isMinuteDisabled`, `isHourDisabled`, `isMeridiemDisabled`, `getTimeZoneShortName`, `toZonedWallDate`, `fromZonedWallDate`, `formatDateTimeDisplay`, `padTwoDigits`, `getLocaleDirection`, `getLocaleWeekendDays`, `getLocaleDefaultCalendar`, `getLocaleDefaultNumerals`, `normalizeLocalizedDigits`, `getLocaleDateSegmentOrder`, `getCalendarDateParts`, `getCalendarMonthsInYear`, `getCalendarDaysInMonth`, `getCalendarMonthNumber`, `setCalendarDatePart`, `stepCalendarDatePart`, `buildCalendarLocaleTag`, `createCalendarDateLibOverrides`, `createCalendarFormatters`, `isDateTimeDisabled`. 컴포넌트가 아닌 헬퍼는 서버 안전 서브패스 `@blueheart0/date-time-picker/utils`에서도 임포트할 수 있습니다."
          }
        ]
      }
    ]
  },
  theming: {
    title: "테마와 다크 모드",
    summary:
      "공개 --dtp-* CSS 변수, 10종 내장 OKLCH 프리셋, 5종 외형 variant, 레이아웃 축, Radix 포털 다크 모드 적용 가이드입니다.",
    sections: [
      {
        id: "stylesheet",
        heading: "스타일시트 불러오기",
        blocks: [
          {
            kind: "p",
            text: "앱 진입점에서 배포된 스타일시트를 한 번 임포트하세요. Tailwind Preflight를 포함하지 않고 `:root` / `.dark` 토큰을 선언하지 않습니다. `--dtp-*` 변수는 shadcn 토큰 이름을 폴백으로 쓰며 그 기본값은 피커의 `[data-slot]` 요소(`popover-content`, `dialog-content` 포함)에 선언됩니다. 따라서 `:root`의 shadcn 토큰은 상속되지 않으므로 브랜드 색은 `--dtp-*`로 지정하세요."
          },
          {
            kind: "code",
            title: "main.tsx",
            code: `import "@blueheart0/date-time-picker/styles.css";`
          }
        ]
      },
      {
        id: "presets",
        heading: "내장 테마 및 밀도 프리셋",
        blocks: [
          {
            kind: "p",
            text: "라이트·다크 대비가 조정된 10종 OKLCH 프리셋이 `styles.css`에 기본 포함됩니다. `theme` / `variant` / `density` prop으로 전달하면 Radix 포털까지 자동으로 적용됩니다."
          },
          {
            kind: "table",
            headers: ["프리셋 / 클래스", "설명"],
            rows: [
              ["neutral / .dtp-theme-neutral", "`--primary`·`--border` 토큰을 따르는 기본 뉴트럴 테마."],
              ["ocean / .dtp-theme-ocean", "선명한 블루/시안 강조 팔레트 및 다크 모드 대비 보정."],
              ["emerald / .dtp-theme-emerald", "에메랄드 그린 강조 팔레트와 부드러운 `0.75rem` 모서리."],
              ["amber / .dtp-theme-amber", "예약·일정 화면에 어울리는 따뜻한 앰버/골드 팔레트."],
              ["rose / .dtp-theme-rose", "코랄/로즈 강조 팔레트와 `0.875rem` 둥근 표면."],
              ["compact / .dtp-density-compact", "좁은 사이드바·백오피스용(`1.75rem` 셀, `2rem` 트리거, `11.5rem` 스크롤 높이)."]
            ]
          }
        ]
      },
      {
        id: "css-tokens",
        heading: "전체 --dtp-* 커스텀 프로퍼티",
        blocks: [
          {
            kind: "table",
            headers: ["변수", "기본 폴백", "역할"],
            rows: [
              ["--dtp-bg", "var(--background)", "트리거 버튼 및 시간 목록 배경색."],
              ["--dtp-fg", "var(--foreground)", "기본 텍스트 색상."],
              ["--dtp-surface", "var(--popover)", "오버레이 및 달력 표면 배경색."],
              ["--dtp-muted", "var(--muted)", "푸터 틴트, AM/PM 레일 등 보조 배경색."],
              ["--dtp-muted-fg", "var(--muted-foreground)", "placeholder, 요일 헤더, 입력 라벨."],
              ["--dtp-border", "var(--border)", "테두리, 구분선, 오버레이 외곽선."],
              ["--dtp-accent", "var(--primary)", "헤더 바, 선택 날짜, 활성 시간 버튼, 확인 버튼."],
              ["--dtp-accent-fg", "var(--primary-foreground)", "`--dtp-accent` 위의 텍스트·아이콘."],
              ["--dtp-hover-bg", "var(--accent)", "날짜·트리거·초기화 버튼 호버 배경."],
              ["--dtp-hover-fg", "var(--accent-foreground)", "호버 텍스트 색상."],
              ["--dtp-ring", "var(--ring)", "키보드 포커스 링 색상."],
              ["--dtp-radius", "var(--radius)", "트리거·패널·오버레이 공통 모서리 반경."],
              ["--dtp-trigger-width", "280px", "트리거 최대 너비."],
              ["--dtp-trigger-height", "2.25rem", "트리거 버튼 높이."],
              ["--dtp-cell-size", "2rem", "달력 날짜 버튼 가로·세로 크기."],
              ["--dtp-time-height", "13.5rem", "시·분 스크롤 목록 높이."],
              ["--dtp-shadow", "기본 그림자", "Popover·Dialog 오버레이 그림자."],
              ["--dtp-motion-duration", "180ms", "애니메이션·전환 기본 지속 시간(`spring` 260ms, `subtle` 130ms)."],
              ["--dtp-motion-ease", "cubic-bezier(0.22, 1, 0.36, 1)", "오버레이 등장, 월 전환, 선택 효과의 이징(`subtle`은 `ease-out`)."],
              ["--dtp-font-family", "inherit", "피커 슬롯 전용 글꼴 재정의."]
            ]
          }
        ]
      },
      {
        id: "dark-mode",
        heading: "다크 모드와 Radix 포털",
        blocks: [
          {
            kind: "p",
            text: "Radix `PopoverContent`와 `DialogContent`는 `document.body` 포털에 렌더링되므로 내부 래퍼가 아닌 `<html>`(`document.documentElement`)에 `.dark` 클래스를 토글해야 오버레이 포털까지 다크 테마가 적용됩니다."
          },
          {
            kind: "code",
            title: "theme.ts",
            code: `const isDark = scheme === "dark" || (scheme === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
document.documentElement.classList.toggle("dark", isDark);
document.documentElement.style.colorScheme = isDark ? "dark" : "light";`
          }
        ]
      }
    ]
  },
  customizing: {
    title: "스타일 커스터마이징",
    summary:
      "classNames prop, 안정적인 [data-slot] 공개 선택자, 커스텀 DayButton 슬롯으로 모든 파트를 세밀하게 꾸미는 방법입니다.",
    sections: [
      {
        id: "three-levels",
        heading: "3단계 커스터마이징 전략",
        blocks: [
          {
            kind: "table",
            headers: ["단계", "적합한 경우", "사용 방법"],
            rows: [
              ["1. 프리셋 · 밀도", "빠른 브랜드 색상 적용, 컴팩트 사이드바", '`theme="ocean"`, `density="compact"`'],
              ["2. CSS 변수", "정확한 색상·모서리·셀 크기·스크롤 높이", "`:root`, 래퍼, `style` prop에 `--dtp-*` 지정"],
              ["3. 슬롯 · 선택자", "그라데이션, 그림자, 날짜 셀 배지·요금", "`classNames`, `[data-slot=\"...\"]`, `components={{ DayButton }}`"]
            ]
          }
        ]
      },
      {
        id: "data-slots",
        heading: "공개 [data-slot] 선택자",
        blocks: [
          {
            kind: "table",
            headers: ["선택자", "대상 요소"],
            rows: [
              ['[data-slot="date-time-picker"]', "트리거 래퍼 루트 요소."],
              ['[data-slot="date-time-picker-trigger"]', "트리거 버튼."],
              ['[data-slot="date-time-picker-clear"]', "초기화(`X`) 버튼."],
              ['[data-slot="date-time-picker-content"]', "Popover/Dialog 포털 내부 패널 래퍼."],
              ['[data-slot="date-time-picker-panel"]', "패널 루트(헤더 + 달력 + 시간 + 푸터)."],
              ['[data-slot="date-time-picker-header"]', "상단 요약 바."],
              ['[data-slot="date-time-picker-calendar"]', "달력 컨테이너."],
              ['[data-slot="calendar-day-button"]', "개별 날짜 버튼 (`[data-selected=\"true\"]`, `[data-today=\"true\"]`)."],
              ['[data-slot="time-picker-panel"]', "시간 패널 루트."],
              ['[data-slot="time-picker-inputs"]', "`HH` / `mm` 숫자 입력 및 오전/오후 영역."],
              ['[data-slot="time-picker-meridiem"]', "AM/PM 토글 그룹."],
              ['[data-slot="time-picker-columns"]', "시·분 스크롤 목록."],
              ['[data-slot="date-time-picker-footer"]', "하단 현재 / 취소 / 확인 바."]
            ]
          }
        ]
      },
      {
        id: "classnames-recipe",
        heading: "classNames 레시피 (포털 자동 전달)",
        blocks: [
          {
            kind: "code",
            title: "CustomSlots.tsx",
            code: `<DateTimePicker
  theme="ocean"
  density="compact"
  classNames={{
    trigger: "rounded-full px-4 shadow-sm",
    content: "border-2 border-sky-500/40",
    header: "bg-gradient-to-r from-indigo-600 to-sky-500 text-white",
    footer: "bg-slate-50 dark:bg-slate-900"
  }}
  style={{ "--dtp-radius": "0.875rem" } as React.CSSProperties}
/>`
          }
        ]
      },
      {
        id: "day-button-slot",
        heading: "요금·이벤트 점을 표시하는 커스텀 DayButton",
        blocks: [
          {
            kind: "code",
            title: "PriceDayButton.tsx",
            code: `import { CalendarDayButton, DateTimePicker } from "@blueheart0/date-time-picker";

function PriceDayButton(props: React.ComponentProps<typeof CalendarDayButton>) {
  const isPromo = props.day.date.getDate() % 4 === 0 && !props.modifiers.outside;
  return (
    <div className="relative flex size-full items-center justify-center">
      <CalendarDayButton {...props} className="pb-2.5" />
      {!props.modifiers.outside && (
        <span className={isPromo ? "absolute bottom-0.5 text-[9px] font-semibold text-emerald-600" : "absolute bottom-0.5 text-[9px] text-muted-foreground"}>
          {isPromo ? "₩45k" : "₩60k"}
        </span>
      )}
    </div>
  );
}

<DateTimePicker
  style={{ "--dtp-cell-size": "2.625rem" } as React.CSSProperties}
  components={{ DayButton: PriceDayButton }}
/>`
          }
        ]
      }
    ]
  },
  testing: {
    title: "테스트와 품질 검증",
    summary:
      "도메인 로직, 로케일 자동 기본값, 테마 포털 전달, 오버레이 동작을 검증하는 BDD·뮤테이션 테스트 및 CI 파이프라인입니다.",
    sections: [
      {
        id: "bdd-testing",
        heading: "Gherkin BDD · 접근성 · 레지스트리 테스트",
        blocks: [
          {
            kind: "p",
            text: "Vitest로 단위·컴포넌트 테스트, `@amiceli/vitest-cucumber` 기반 Gherkin 명세 7개(`tests/features/`), `axe-core` 접근성 감사, `shadcn` 레지스트리 동기화 검증(`tests/specs/`)을 실행합니다."
          },
          {
            kind: "ul",
            items: [
              "`date-time-domain.feature`: Node 환경에서 12/24시간제, 정오/자정 경계값, 윤년, 클램핑, 시간 제약, 단위 정규화, IANA 서머타임(DST) 타임존 변환, 한/영 `formatDateTimeDisplay` 검증.",
              "`date-time-picker-popover.feature` · `date-time-picker-dialog-and-keyboard.feature`: 확인 전 미리보기, 취소 복원, `Dialog`, `hideTrigger`, 키보드 증감·복원, 커스텀 `DayButton`, 포털 전달 검증.",
              "`date-time-picker-enhancements.feature` · `date-time-picker-v12.feature` · `date-time-picker-design.feature`: 프리셋, `needConfirm`, `DateTimeField`, `DateTimeRangePicker`, 초(s)/단위 제어, `mode=\"auto\"`, 10종 테마 및 5종 외형 검증.",
              "`date-time-picker-i18n-rtl.feature` · `calendar-systems.spec.ts`: 로케일 라벨, 달력 체계, 숫자 표기, RTL 동작 검증.",
              "`date-time-picker-a11y.spec.tsx` · `registry.spec.ts`: 전 컴포넌트 `axe-core` ARIA 위반 0건 및 `registry.json` ↔ `public/r/*.json` 동기화 검증."
            ]
          }
        ]
      },
      {
        id: "e2e-testing",
        heading: "Playwright 실브라우저 E2E 테스트",
        blocks: [
          {
            kind: "p",
            text: "`e2e/date-time-picker.e2e.ts`에서 실제 Chromium 브라우저로 Radix 포털 렌더링, 키보드 입력, `Dialog` Escape 닫기, `DateTimeField` 세그먼트 편집, `DateTimeRangePicker` 프리셋, Theme Studio 실제 CSS 계산값, 다크 모드, 한/영 라우팅, `/r/*.json` 엔드포인트, 아랍어·페르시아어 RTL 달력, 일본 연호와 ISO 주차, 모션 프리셋과 방향성 월 전환, `prefers-reduced-motion`, 슬라이딩 알약 표시와 범위 호버 미리보기, 인라인 지속 시간 재정의를 포함한 모바일 시트 다이얼로그 등을 검증합니다(총 15건)."
          }
        ]
      },
      {
        id: "mutation-scores",
        heading: "StrykerJS 뮤테이션 테스트",
        blocks: [
          {
            kind: "p",
            text: "`@stryker-mutator/vitest-runner`와 `@stryker-mutator/typescript-checker`(`break: 80`)로 검증합니다. v1.7.0 뮤테이션 점수는 **도메인 91.52%, `DateTimeField` 89.25%**입니다. 정적 스타일 맵은 `date-time-picker.styles.ts`로 분리해 순수 동작 로직의 검증 강도를 측정합니다."
          }
        ]
      },
      {
        id: "release-pipeline",
        heading: "CI · Pages · npm 릴리스 파이프라인",
        blocks: [
          {
            kind: "ul",
            items: [
              "`ci.yml`: 푸시 및 PR마다 `typecheck`, `test:run`, `build`, `check:registry`, `pack:check`, `check:packages`(`publint` + `attw`), Playwright Chromium `test:e2e`를 실행합니다.",
              "`deploy-pages.yml`: 한/영 데모·문서 사이트(`/`, `/ko/`, `/docs/*`), `shadcn` 레지스트리(`/r/*.json`), Storybook 11(`/storybook/`)을 `build-pages/`로 조립해 GitHub Pages에 배포합니다.",
              "`release.yml`: `workflow_dispatch` 수동 실행 전용이며 기본값은 dry-run(`publish: false`)입니다. `publish: true` 선택 시 `--provenance`로 npm에 배포하고 `v<version>` 태그·GitHub Release를 생성합니다."
            ]
          }
        ]
      }
    ]
  }
};

export function getDoc(slug: DocSlug, lang: Lang): DocContent {
  return lang === "ko" ? koDocs[slug] : enDocs[slug];
}
