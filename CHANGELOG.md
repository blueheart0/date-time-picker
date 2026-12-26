# Changelog

All notable changes to `@blueheart0/date-time-picker` are documented in this file.

## [1.7.1] - 2026-12-26

### Added

- `excludeDisabled` prop on `DateTimeRangePicker` and `DateTimeRangePickerPanel`: rejects ranges that contain a `disabledDate` day between the start and end.
- Server-safe `@blueheart0/date-time-picker/utils` subpath with the date-time and calendar helpers, and a `'use client'` directive on the main entry.
- `isDateTimeDisabled` and the `DateTimeConstraintOptions` type.

### Changed

- `dist/styles.css` no longer ships Tailwind Preflight or declares `:root` / `.dark` tokens. Base styles and default shadcn tokens are scoped to `[data-slot]` elements, including `popover-content` and `dialog-content`. Because these elements now declare the tokens themselves, a host's `:root` `--primary`, `--background`, etc. are no longer inherited through this stylesheet; customize with `--dtp-*` variables.
- Typing in a `DateTimeField` segment is now a draft. It commits when the segment is full, or on `Enter`, blur, or `ArrowLeft` / `ArrowRight`; `Escape` cancels it.
- With `editableTrigger`, explicitly passing `needConfirm` (`true`) makes the inline field read-only so edits go through the overlay.
- `toZonedWallDate` returns a `Date` subclass whose local getters and setters read the zoned wall clock. Its `getTime()` is not a real instant; convert back with `fromZonedWallDate`.
- `disabled` pickers can no longer be opened or committed, and `onClose` also fires when a controlled `open` prop closes the overlay.

### Fixed

- Segment typing works one keystroke at a time in every calendar, including Persian and Japanese era years.
- Date and time constraints are enforced consistently by `editableTrigger`, day clicks, Now, Confirm, and range presets.
- `required` and `disabled` take part in native HTML form validation, and `readOnly` / `disabled` pickers that are already open cannot commit.
- Controlled values stay in sync, and `mode="auto"` keeps the draft when the viewport changes while open.
- Time zones: spring-forward gaps move forward, fall-back folds keep the original offset, results no longer depend on the host time zone, and years 0–99 are preserved.
- Calendars: Japanese era boundaries, Hebrew year switching from Adar I/II, pre-1912 ROC (B.R.O.C.) years, Chinese and Dangi leap month badge and `aria-valuetext`, and faster, untruncated long-range enumeration. `getCalendarDateParts` returns frozen objects from an LRU cache.
- `Input` and `Button` forward refs on React 18.
- `<label htmlFor>` reaches the first segment of `DateTimeField` / `editableTrigger`.
- Range Start/End are WAI-ARIA tabs (`ArrowLeft`, `ArrowRight`, `Home`, `End`) and the summary is announced with `aria-live="polite"`.

### Performance

- `TimePickerPanel` memoizes `disabledTime` results within a render and skips AM/PM checks in 24-hour mode.

## 1.7.0 — 2026-12-25

### Added

- `DateTimeField` and `DateTimePicker` with `editableTrigger` now accept the `calendar` prop for all 15 `CalendarSystem` values. Year widths and month and day limits follow the selected calendar, including 12- or 13-month years and day clamping in month 13 of the Ethiopic and Coptic calendars.
- Japanese dates show an era badge (`data-slot="date-time-field-era"`). Date and time segments accept localized numeral input.
- The package root now exports `getCalendarMonthsInYear`, `getCalendarDaysInMonth`, `getCalendarMonthNumber`, `setCalendarDatePart`, and `stepCalendarDatePart`.
- Interactive Storybook demos `NonGregorianCalendars`, `EditableTriggerNonGregorian`, and `NonGregorianDateTimeFields` show synchronized fields and an editable Persian calendar trigger.

### Testing

- Strengthened `tests/specs/date-time-field.spec.tsx` to 54 tests, raising the `DateTimeField` StrykerJS mutation score from 45.16% to 89.25%. The domain score is 91.52%, and the full Vitest suite has 387 tests.

## 1.6.0 — 2026-12-25

### Added
- Sliding pill indicators on the AM/PM toggle and the `DateTimeRangePicker` Start/End tabs (`data-active-index`), mirrored in RTL.
- Live range hover preview band, forward and backward (`data-range-preview`, `data-range-preview-end`).
- Top and bottom edge fade and proximity scroll snap on time columns.
- Chevron nudge, clear button entrance, open-trigger border highlight, boundary rejection shake (`data-invalid-shake`), and a subtle overlay content stagger.
- Bottom-sheet dialog motion below `640px`.
- `FlagshipInteractions` Storybook story and two Playwright Chromium E2E tests (13 in total).

### Changed
- Inline `--dtp-motion-duration` and `--dtp-motion-ease` now override the `spring` and `subtle` presets too. The `spring` `linear()` curve still ignores `--dtp-motion-ease`.
- No new runtime dependencies.

## 1.5.0 — 2026-12-24

### Added
- Motion system with a `motion` prop (`"default" | "spring" | "subtle" | "none"`) on `DateTimePicker`, `DateTimeRangePicker`, and the panels, plus the `DateTimePickerMotion` type and `dtpMotionClassMap`.
- Directional calendar month transitions, mirrored in right-to-left layouts.
- Micro-interactions: press and hover feedback, day selection pop, range fill, time slot selection, header summary cue, and smooth time column scrolling.
- `--dtp-motion-duration` and `--dtp-motion-ease` CSS custom properties.
- `prefers-reduced-motion` support: spatial motion is removed and time columns jump without smooth scrolling.
- `Motion` Storybook stories, a `motion` control, and a demo playground selector.
- Two Playwright Chromium E2E tests for motion presets, month transition direction, and reduced motion.

### Changed
- Overlay, month, and selection animations use only `opacity` and `transform`. No new runtime dependencies.

## 1.4.1 — 2026-12-24

### Added
- `islamic-tbla`, `islamic-rgsa`, and `coptic` calendar systems (15 in total).
- `getLocaleDefaultNumerals` and `normalizeLocalizedDigits` helpers.
- `close` label (18 languages) and a `closeLabel` prop on the internal `DialogContent`. The built-in pickers still hide the dialog close button.

### Changed
- `getLocaleWeekendDays` reads CLDR data through `Intl.Locale` when the runtime provides it, so some regions differ from before (for example India: Sunday only).
- Gregorian calendar weekday headers longer than three characters (such as Arabic) use the narrow form.

### Fixed
- Time inputs and `DateTimeField` segments accept Arabic-Indic, Persian, Thai, fullwidth, and other localized digits.
- UAE weekends are Saturday/Sunday and Algerian weekends are Friday/Saturday.
- `DialogHeader` aligns to the start edge in right-to-left layouts.

## 1.4.0 — 2026-12-24

### Added
- `calendar` prop (Buddhist, Japanese, ROC, Persian, Islamic, Hebrew, Chinese, Dangi, Indian, Ethiopic) and `numerals` prop, built on `Intl.DateTimeFormat` with no new runtime dependencies.
- `dir`, `showWeekNumber`, `ISOWeek`, `weekendDays` and `dateOrder` props, plus locale helpers such as `getLocaleDirection` and `getLocaleWeekendDays`.
- Built-in labels for 16 additional languages.
- Demo playground controls and presets for locale, calendar system, text direction, numerals, and ISO week numbers.
- `Internationalization` Storybook stories and argTypes for the new props.
- Three Playwright Chromium E2E tests: Arabic RTL (Umm al-Qura), Persian RTL, and Japanese era with week numbers.
- English and Korean documentation for calendar systems, label languages, and LTR/RTL behavior.

### Changed
- Locales other than Korean and English are now formatted with `Intl.DateTimeFormat` unless `displayFormat` is set.
- `DateTimeField` year/month/day `aria-label`s are localized (Korean, the default locale, now reads `년`/`월`/`일`).
- Right-to-left layout uses logical CSS properties.

## 1.3.1 — 2026-12-24

### Added
- Official `shadcn` CLI custom registry (`registry.json`, `scripts/build-registry.mjs`, compiled `public/r/*.json` served at `/r/*.json` on GitHub Pages) for `date-time-picker`, `date-time-field`, `date-time-range-picker`, and `time-picker-panel` with automated import-closure and synchronization checks (`check:registry`, `tests/specs/registry.spec.ts`).
- Real-browser Playwright Chromium E2E test suite (`e2e/date-time-picker.e2e.ts`, `pnpm run test:e2e`) and CI `e2e` job covering Popover/Dialog interaction, keyboard input, `DateTimeField`, `DateTimeRangePicker` presets, Theme Studio computed CSS tokens, dark mode, bilingual routing, and `/r/*.json` registry endpoints.
- `axe-core` automated accessibility test suite (`tests/specs/date-time-picker-a11y.spec.tsx`, 0 ARIA violations across all components).
- Strict npm packaging verification gate (`publint --strict` and `@arethetypeswrong/cli` via `pnpm run check:packages`) wired into CI and Release workflows.
- Expanded domain BDD coverage (Korean/English full granularity formatting matrix, `isKoreanLocale`, exact timezone short names, DST transitions, `stepTimeSegment` second wrap-around, and `normalizeDateTimeRange` identity preservation), raising StrykerJS domain mutation score from **84.74%** to **95.44% total / 96.07% covered**.

### Fixed
- Prevented `PopoverContent` and `DialogContent` from clipping off-screen on compact/short viewports by adding `collisionPadding={8}`, `max-h-[var(--radix-popover-content-available-height)]` / `max-h-[calc(100vh-2rem)]`, and `overflow-y-auto`.
- Split ESM (`dist/index.d.ts`) and CJS (`dist/index.d.cts`) TypeScript declarations under `exports["."]` and added `"engines": { "node": ">=20" }` in `package.json`.
- Extracted theme/slot CSS into `src/styles/date-time-picker.css` (imported by `src/styles/globals.css`) for clean `shadcn` registry distribution.
- Resolved all dev dependency audit advisories (`pnpm audit --audit-level=moderate`: 0 vulnerabilities) via `pnpm-workspace.yaml` overrides and upgraded GitHub Actions workflows to Node 24-compatible major versions.
- Synchronized GitHub Pages docs, Storybook toolbar/argTypes/MDX guides, and READMEs with all `v1.3.x` features.

## 1.3.0 — 2026-12-20

### Added
- 10 built-in light/dark OKLCH theme presets (`neutral`, `ocean`, `emerald`, `amber`, `rose`, `violet`, `teal`, `slate`, `sunset`, `midnight`).
- Composable design axes across all components and Radix portals: `variant` (`default`, `minimal`, `soft`, `outline`, `glass`), `headerVariant` (`solid`, `subtle`, `none`), `dayShape` (`rounded`, `circle`, `square`), `size` (`sm`, `md`, `lg`), `radius` (`none`, `sm`, `md`, `lg`, `xl`), and `orientation` (`horizontal`, `vertical`).
- Extended `components` slots (`Header`, `Footer`, `TriggerIcon`, `ClearIcon` alongside `DayButton`) and fine-grained `classNames` slots (`triggerIcon`, `headerLabel`, `headerValue`, `timeInput`, `meridiemGroup`, `meridiemButton`, `timeOption`, `presetButton`, `nowButton`, `cancelButton`, `confirmButton`).
- Range calendar band styling (`--dtp-range-bg`, `--dtp-range-fg`, `data-range-start`/`middle`/`end`), weekend foreground hook (`--dtp-weekend-fg`, `data-weekend`), and `--dtp-*` styling hooks for `DateTimeField`, `DateTimeRangePicker`, and `aria-invalid`.
- Interactive Theme Studio in the demo site with live prop controls, custom accent color picker, and generated JSX/CSS snippets.
- Expanded Storybook theme/variant showcase and BDD design customization suite (97 tests).

### Fixed
- Removed global `body` rule from `@blueheart0/date-time-picker/styles.css` to prevent polluting consumer apps.

## 1.2.0 — 2026-12-20

### Added
- `DateTimeRangePicker` and `DateTimeRangePickerPanel`: dual-calendar range selection with Start/End time tabs, automatic inverted-range normalization (`normalizeDateTimeRange`), range presets, and `needConfirm={false}` instant apply.
- `DateTimeField`: inline keyboard-first segmented date/time input (`YYYY-MM-DD HH:mm(:ss)`) and `editableTrigger` mode on `DateTimePicker`.
- Granularity and seconds control: `granularity` (`"day" | "hour" | "minute" | "second"`), `showSeconds`, `secondStep`, and 3-column `TimePickerPanel` with auto-advance and auto-scroll.
- Responsive overlay switching: `mode="auto"` with configurable `desktopModeMediaQuery` (switches between Popover on desktop and Dialog on mobile/touch).
- Zero-dependency IANA timezone support via `Intl.DateTimeFormat`: `timeZone`, `showTimeZone`, `toZonedWallDate`, `fromZonedWallDate`, and `getTimeZoneShortName`.
- Convenience constraints & safety: `disablePast`, `disableFuture`, `weekStartsOn`, `numberOfMonths`, and `isValidDate` guarding for `Invalid Date` inputs.
- Demo playground `Range` mode, `Seconds` and `Editable Field` toggles, updated EN/KO API docs, new Storybook stories, and expanded BDD test suite (88 tests).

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
