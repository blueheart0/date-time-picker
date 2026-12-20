# Changelog

All notable changes to `@blueheart0/date-time-picker` are documented in this file.

## 1.1.0 — 2026-12-20

### Added
- Domain time constraint helpers (`TimeConstraintOptions`, `isTimeDisabled`, `isMinuteDisabled`, `isHourDisabled`, `isMeridiemDisabled`) and `disabledTime` prop across `TimePickerPanel`, `DateTimePickerPanel`, and `DateTimePicker`.
- Time constraint enforcement for AM/PM, hour, and minute buttons with immediate `clampDateTime` adjustment on boundary day changes.
- Quick `presets` bar (`DateTimePickerPreset`, `data-slot="date-time-picker-presets"`, `classNames.presets`) and instant apply mode (`needConfirm={false}`).
- Form and accessibility props on `DateTimePicker`: `id`, `name` (hidden input), `required`, `readOnly`, `aria-invalid`, `aria-describedby`, and `Backspace`/`Delete` keyboard clear.
- Custom `labels.am` / `labels.pm` support (defaults remain `"AM"` / `"PM"`).
- `AGENTS.md` handoff guide and weekly `github-actions` `.github/dependabot.yml`.
- Expanded Gherkin BDD suite (70 tests, domain mutation score 96.24%) and `PresetsAndInstantApply` Storybook story.

### Fixed
- Protected focused hour/minute input drafts from premature `useEffect` overwrites during continuous 24-hour typing (e.g. typing `"14"`), added auto-advance to minutes on 2-digit hour entry, `ArrowLeft`/`ArrowRight` segment navigation, `a`/`p` meridiem shortcuts in 12-hour mode, and `scrollIntoView({ block: "nearest" })` for selected time options.

## 1.0.0 — 2026-12-20

### Added
- Rebuilt the component library on `shadcn/ui` (`new-york`), React 19 (peer `^18 || ^19`), TypeScript, Tailwind CSS v4, Radix UI, `react-day-picker` v10, and `date-fns` v4.
- `DateTimePicker` with default `mode="popover"` and modal `mode="dialog"` (including externally controlled `hideTrigger` + `open` / `onOpenChange`).
- Standalone `DateTimePickerPanel` and `TimePickerPanel` with scrollable hour/minute columns, direct numeric input (`HH` / `mm`), and `ArrowUp` / `ArrowDown` wrap-around stepping.
- `hourCycle` (`12 | 24`), `minuteStep` (`1–30`), `clearable`, `minDate` / `maxDate` / `disabledDate`, `locale`, `labels`, `nowProvider`, and custom `components={{ DayButton }}` slot.
- 3-tier theming & customization system: 5 built-in light/dark presets (`theme`: `neutral`, `ocean`, `emerald`, `amber`, `rose`), `density="compact"`, `--dtp-*` CSS custom properties, `classNames`, stable `[data-slot="..."]` selectors, and automatic English/Korean default formats & labels by `locale`.
- Dual ESM/CJS library build (`dist/index.js`, `dist/index.cjs`, `dist/index.d.ts`, `dist/styles.css`).
- Bilingual GitHub Pages documentation site (`/`, `/ko/`, `/docs/*`) and Storybook 11 with MDX guides, light/auto/dark theming, and `en`/`ko` toolbar switching.
- Gherkin BDD tests via `@amiceli/vitest-cucumber` (55 tests) and StrykerJS mutation testing (95.81% score).

### Fixed
- Invisible cancel button text from legacy styling.
- Inverted initial AM/PM state and noon (`12:00 PM`) / midnight (`12:00 AM`) mapping errors.
- Leap-year `dayOfYear` calculation drift in date utilities.
