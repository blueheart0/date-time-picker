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

## Key features

- **Popover · Dialog · Auto · Range · Field**: Floating `Popover`, modal `Dialog`, responsive `mode="auto"`, externally controlled `hideTrigger`, inline `DateTimeField` / `editableTrigger`, and dual-calendar `DateTimeRangePicker`.
- **Embeddable panels**: Compose `DateTimePickerPanel` and `TimePickerPanel` directly without an overlay.
- **Fast time input**: Scrollable hour/minute columns (`ScrollArea`) with auto-scroll to the selected option, protected direct numeric input (`HH` / `mm`) with auto-advance, `ArrowUp` / `ArrowDown` wrap-around stepping, `ArrowLeft` / `ArrowRight` segment navigation, and `a` / `p` AM/PM shortcuts.
- **Flexible constraints & form integration**: `hourCycle={12 | 24}`, `minuteStep`, `minDate` / `maxDate`, `disabledDate`, `disabledTime`, `presets`, `needConfirm={false}`, `clearable` (plus `Backspace`/`Delete` clear), `readOnly`, `id` / `name` / `required` / `aria-invalid` / `aria-describedby`, and injectable `nowProvider`.
- **Customizable & accessible**: 10 built-in theme presets (`theme`), 5 appearance variants (`variant`), `headerVariant`, `dayShape`, `size`, `radius`, `orientation`, `--dtp-*` CSS variables, fine-grained `classNames`, public `[data-slot]` selectors, `components` slots (`DayButton`, `Header`, `Footer`, `TriggerIcon`, `ClearIcon`), portal-safe `.dark` mode, automatic EN/KO `locale` defaults, `labels` (including `am` / `pm` / `second`), and full `aria-*` semantics.
- **Pure domain logic**: Minute/granularity normalization, noon/midnight 12-hour conversion, time constraints, IANA timezone conversion, and leap-year-safe date merging verified with Gherkin BDD + `axe-core` (102 tests) and StrykerJS mutation testing (84.74% total / 90.31% covered).

## Documentation

- [Component API](https://blueheart0.github.io/date-time-picker/docs/api/) — Props, keyboard behavior, and pure date-time utilities
- [Theming & Dark mode](https://blueheart0.github.io/date-time-picker/docs/theming/) — `--dtp-*` CSS variables, 10 built-in presets (`theme`), 5 variants, layout axes, and portal-safe dark mode
- [Customizing styles](https://blueheart0.github.io/date-time-picker/docs/customizing/) — `classNames` overrides, public `[data-slot]` selectors, and `DayButton` recipes
- [Testing & Architecture](https://blueheart0.github.io/date-time-picker/docs/testing/) — BDD + `axe-core` (102 tests), StrykerJS mutation testing (84.74%), `publint`/`attw`, and release pipeline
- [Storybook](https://blueheart0.github.io/date-time-picker/storybook/) — Interactive MDX guides and component stories (EN / KO)
- [Changelog](./CHANGELOG.md)

## Development

```bash
# Start demo dev server
pnpm run dev

# Start Storybook (http://localhost:6006)
pnpm run storybook

# Type check, BDD tests, library + demo build, package check
pnpm run typecheck
pnpm run test:run
pnpm run build
pnpm run pack:check

# Build unified GitHub Pages site (demo at / and Storybook at /storybook/)
pnpm run build:pages
pnpm run preview:pages

# Run StrykerJS mutation tests (domain + UI components)
pnpm run test:mutation
```

## License

[MIT](./LICENSE)
