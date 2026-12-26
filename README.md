# date-time-picker

[![npm](https://img.shields.io/npm/v/@blueheart0/date-time-picker?label=npm)](https://www.npmjs.com/package/@blueheart0/date-time-picker)
[![CI](https://github.com/blueheart0/date-time-picker/actions/workflows/ci.yml/badge.svg)](https://github.com/blueheart0/date-time-picker/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](./LICENSE)

Accessible date and time picker component library for **React 18 / 19**, built with **shadcn/ui** (`new-york`), **Tailwind CSS v4**, **Radix UI**, **react-day-picker v10**, and **date-fns v4**.

**[Website & Live Demo](https://blueheart0.github.io/date-time-picker/)** ·
[Docs](https://blueheart0.github.io/date-time-picker/docs/api/) ·
[Theming](https://blueheart0.github.io/date-time-picker/docs/theming/) ·
[Storybook](https://blueheart0.github.io/date-time-picker/storybook/) ·
[한국어](./README.ko.md)

## Quick start

```bash
npm install @blueheart0/date-time-picker
```

Or copy the source directly into your project via the **shadcn CLI registry**:

```bash
npx shadcn@latest add https://blueheart0.github.io/date-time-picker/r/date-time-picker.json
```

`react` and `react-dom` (`^18.0.0 || ^19.0.0`) are required as `peerDependencies`.

```tsx
import { useState } from "react";
import { DateTimePicker } from "@blueheart0/date-time-picker";
import "@blueheart0/date-time-picker/styles.css";

export function AppointmentField() {
  const [value, setValue] = useState<Date | null>(new Date(2026, 4, 15, 14, 30));

  return (
    <DateTimePicker
      value={value}
      onChange={setValue}
      mode="popover" // or "dialog"
      hourCycle={12} // or 24
      minuteStep={5}
      clearable
    />
  );
}
```

### Server components and styles (v1.7.1)

The main entry is marked `'use client'`. In server code, import pure helpers from the `utils` subpath:

```ts
import { isDateTimeDisabled, fromZonedWallDate } from "@blueheart0/date-time-picker/utils";
```

`styles.css` is scoped to the picker: no Tailwind Preflight and no `:root` / `.dark` token declarations. Its default tokens are declared on `[data-slot]` elements (including `popover-content` and `dialog-content`), so your app's `:root` shadcn tokens are not inherited. Set `--dtp-*` variables (for example `--dtp-accent`) to match your brand.

### Forms and labels (v1.7.1)

`<label htmlFor>` works with the trigger and with the first segment of `DateTimeField` / `editableTrigger`. `required` and `disabled` take part in native form validation.

```tsx
<form>
  <label htmlFor="appointment">Appointment</label>
  <DateTimePicker id="appointment" name="appointment" required editableTrigger />
  <button type="submit">Save</button>
</form>
```

### Ranges without disabled days (v1.7.1)

```tsx
<DateTimeRangePicker
  disabledDate={date => date.getDay() === 0}
  excludeDisabled // also reject ranges that span a disabled day
/>
```

### Externally controlled dialog (`hideTrigger`)

```tsx
<DateTimePicker
  mode="dialog"
  hideTrigger
  open={open}
  onOpenChange={setOpen}
  value={value}
  onChange={setValue}
/>
```

## Internationalization (v1.4.0)

```tsx
import { DateTimePicker } from "@blueheart0/date-time-picker";
import { arSA, de, faIR, ja } from "date-fns/locale";

// Right-to-left is detected from the locale
<DateTimePicker locale={arSA} calendar="islamic-umalqura" numerals="arab" />
<DateTimePicker locale={faIR} calendar="persian" numerals="arabext" />

// Japanese era years
<DateTimePicker locale={ja} calendar="japanese" />

// ISO week numbers, custom weekend, locale date order in the inline input
<DateTimePicker
  locale={de}
  showWeekNumber
  ISOWeek
  weekendDays={[0, 6]}
  editableTrigger
  dateOrder="auto"
/>
```

### Built-in label languages (18)

| Code | Language | Code | Language | Code | Language |
| --- | --- | --- | --- | --- | --- |
| `ko` | Korean | `fr` | French | `he` | Hebrew |
| `en` | English | `de` | German | `fa` | Persian |
| `ja` | Japanese | `pt` | Portuguese | `th` | Thai |
| `zh-CN` | Chinese (Simplified) | `it` | Italian | `vi` | Vietnamese |
| `zh-TW` | Chinese (Traditional) | `ru` | Russian | `tr` | Turkish |
| `es` | Spanish | `ar` | Arabic | `hi` | Hindi |

Other locales fall back to English labels. Any string can be overridden with `labels`.

### Calendar systems (15, zero extra dependencies)

| `calendar` | Name | `calendar` | Name |
| --- | --- | --- | --- |
| `gregory` (default) | Gregorian | `islamic-civil` | Islamic civil |
| `buddhist` | Thai Buddhist | `hebrew` | Hebrew |
| `japanese` | Japanese era | `chinese` | Chinese lunisolar |
| `roc` | Minguo (Taiwan) | `dangi` | Korean lunisolar |
| `persian` | Solar Hijri | `indian` | Indian National (Saka) |
| `islamic-umalqura` | Umm al-Qura | `ethiopic` | Ethiopic |
| `islamic-tbla` | Islamic tabular (astronomical) | `coptic` | Coptic |
| `islamic-rgsa` | Islamic (Saudi sighting) | | |

### Arabic-world and numeral support (v1.4.1)

- **Weekends** follow CLDR via `Intl.Locale` (UAE: Saturday/Sunday, Algeria: Friday/Saturday), with a static fallback.
- **`getLocaleDefaultNumerals(locale)`** returns the locale's usual digit system, ready to pass to `numerals`.
- **Localized digit input**: Arabic-Indic, Persian, Thai, fullwidth and other decimal digits work in time inputs and `DateTimeField`; `normalizeLocalizedDigits` is exported.
- **Compact weekday headers** for Gregorian calendars whose short names are long, such as Arabic.
- **`labels.close`** is localized for dialog close buttons (the built-in pickers hide that button).

### Related props

| Prop | Default | Description |
| --- | --- | --- |
| `calendar` | `"gregory"` | Calendar system for the picker and the date segments of `DateTimeField` / `editableTrigger` |
| `numerals` | unset | Digit system (`latn`, `arab`, `arabext`, `thai`, `deva`, `hanidec`, ...) |
| `showWeekNumber` / `ISOWeek` | `false` | Week number column; ISO 8601 (Monday start) weeks |
| `weekendDays` | from locale | Days (`0` = Sunday) marked with `data-weekend` |
| `dir` | from locale | `"ltr"` or `"rtl"` |
| `dateOrder` | `"ymd"` | `DateTimeField` / `editableTrigger` order; `"auto"` follows the locale |

Since v1.7.0, `DateTimeField` and `DateTimePicker` with `editableTrigger` support all 15 `CalendarSystem` values through `calendar` (default `"gregory"`). Date segments adapt their year width and month and day limits, including month 13 in the Ethiopic and Coptic calendars. Japanese dates show an era badge such as Reiwa. Segments accept localized digits and display Latin digits. Since v1.7.1, typed digits stay a draft until the segment is full or you press `Enter`, move away, or blur; `Escape` cancels. Values are native `Date` objects. Calendars use the runtime's `Intl` (ICU) data.

Custom `displayFormat` strings format Gregorian dates with Latin digits. Numeric time inputs and time columns also display Latin digits.

The package root exports `getCalendarMonthsInYear`, `getCalendarDaysInMonth`, `getCalendarMonthNumber`, `setCalendarDatePart`, and `stepCalendarDatePart` to inspect calendar limits and month numbers and to edit or step year, month, or day.

### LTR / RTL

- `dir` is auto-detected for Arabic, Hebrew, Persian, Urdu and other RTL locales.
- It is applied to the trigger, Popover/Dialog portals, and Radix `DirectionProvider`.
- Layout uses logical CSS properties and calendar chevrons are mirrored.
- Time inputs, time columns, and `DateTimeField` segments stay left-to-right.

## Motion (v1.5.0 – v1.6.0)

```tsx
<DateTimePicker motion="spring" />

// Custom timing, also works with spring and subtle
<DateTimePicker
  motion="spring"
  style={{ "--dtp-motion-duration": "360ms" } as React.CSSProperties}
/>
```

| `motion` | Duration | Behavior |
| --- | --- | --- |
| `"default"` | 180ms | Fade, scale, and slide with a smooth ease-out curve |
| `"spring"` | 260ms | `linear()` spring for overlay entry and day selection, with a `cubic-bezier` fallback |
| `"subtle"` | 130ms | Shorter `ease-out` motion with less scale and no overlay slide |
| `"none"` | 0ms | No animations or transitions inside the picker |

- Keyframe animations move only opacity and transform properties; calendar months slide in the direction of travel, mirrored in RTL.
- Inline `--dtp-motion-duration` and `--dtp-motion-ease` override `default`, `spring`, and `subtle`. The `spring` `linear()` curve ignores `--dtp-motion-ease`.
- `prefers-reduced-motion: reduce` removes slide, scale, and spring, leaving short fades and color changes.

v1.6.0 polish:

1. **Sliding pill indicators** on the AM/PM toggle and range Start/End tabs, mirrored in RTL.
2. **Live range hover preview** band, forward and backward.
3. **Time column edge fade** and proximity scroll snap.
4. **Micro-interactions**: chevron nudge, clear button entrance, open-trigger highlight, and subtle overlay stagger.
5. **Boundary rejection shake** on `TimePickerPanel` and `DateTimeField`.
6. **Mobile bottom-sheet motion** for dialogs below `640px`.

## Key features

- **Popover · Dialog · Auto · Range · Field**: Floating `Popover`, modal `Dialog`, responsive `mode="auto"`, externally controlled `hideTrigger`, inline `DateTimeField` / `editableTrigger`, and dual-calendar `DateTimeRangePicker`.
- **Embeddable panels**: Compose `DateTimePickerPanel` and `TimePickerPanel` directly without an overlay.
- **Fast time input**: Scrollable hour/minute columns (`ScrollArea`) with auto-scroll to the selected option, protected direct numeric input (`HH` / `mm`) with auto-advance, `ArrowUp` / `ArrowDown` wrap-around stepping, `ArrowLeft` / `ArrowRight` segment navigation, and `a` / `p` AM/PM shortcuts.
- **Flexible constraints & form integration**: `hourCycle={12 | 24}`, `minuteStep`, `minDate` / `maxDate`, `disabledDate`, `disabledTime`, `presets`, `needConfirm={false}`, `clearable` (plus `Backspace`/`Delete` clear), `readOnly`, `id` / `name` / `required` / `aria-invalid` / `aria-describedby`, and injectable `nowProvider`.
- **Customizable & accessible**: 10 built-in theme presets (`theme`), 5 appearance variants (`variant`), `headerVariant`, `dayShape`, `size`, `radius`, `orientation`, `--dtp-*` CSS variables, fine-grained `classNames`, public `[data-slot]` selectors, `components` slots (`DayButton`, `Header`, `Footer`, `TriggerIcon`, `ClearIcon`), portal-safe `.dark` mode, automatic `locale` defaults for 18 languages, `labels` (including `am` / `pm` / `second`), and full `aria-*` semantics.
- **Verification**. Vitest covers Gherkin BDD scenarios, `axe-core` accessibility, and registry synchronization; Playwright has 15 Chromium E2E tests. StrykerJS mutation scores, last recorded at v1.7.0, are 91.52% for the domain and 89.25% for `DateTimeField`.

## Documentation

- [Component API](https://blueheart0.github.io/date-time-picker/docs/api/) — Props, keyboard behavior, and pure date-time utilities
- [Theming & Dark mode](https://blueheart0.github.io/date-time-picker/docs/theming/) — `--dtp-*` CSS variables, 10 built-in presets (`theme`), 5 variants, layout axes, and portal-safe dark mode
- [Customizing styles](https://blueheart0.github.io/date-time-picker/docs/customizing/) — `classNames` overrides, public `[data-slot]` selectors, and `DayButton` recipes
- [Testing & Architecture](https://blueheart0.github.io/date-time-picker/docs/testing/) — BDD + `axe-core` + registry, Playwright Chromium E2E (15 tests), StrykerJS mutation testing, `publint`/`attw`, and release pipeline
- [Storybook](https://blueheart0.github.io/date-time-picker/storybook/) — Interactive MDX guides and component stories (EN / KO)
- [shadcn Registry](https://blueheart0.github.io/date-time-picker/r/registry.json) — Direct source install via `npx shadcn@latest add`
- [Changelog](./CHANGELOG.md)

## Development

```bash
# Start demo dev server
pnpm run dev

# Start Storybook (http://localhost:6006)
pnpm run storybook

# Type check, BDD/a11y/registry tests, Playwright E2E, builds, package checks
pnpm run typecheck
pnpm run test:run
pnpm run test:e2e
pnpm run build
pnpm run check:registry
pnpm run pack:check
pnpm run check:packages

# Build unified GitHub Pages site (demo at /, registry at /r/, Storybook at /storybook/)
pnpm run build:pages
pnpm run preview:pages

# Run StrykerJS mutation tests (domain + UI components)
pnpm run test:mutation
```

## License

[MIT](./LICENSE)
