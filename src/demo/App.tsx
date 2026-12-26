import * as React from "react";
import { addDays, format, isWeekend, subDays } from "date-fns";
import { enUS, ko } from "date-fns/locale";
import { CheckIcon, CopyIcon, ExternalLinkIcon } from "lucide-react";
import {
  DateTimePicker,
  DateTimePickerPanel,
  DateTimeRangePicker,
  type DateTimePickerDayShape,
  type DateTimePickerHeaderVariant,
  type DateTimePickerMotion,
  type DateTimePickerOrientation,
  type DateTimePickerRadius,
  type DateTimePickerSize,
  type DateTimePickerTheme,
  type DateTimePickerVariant,
  type CalendarSystem
} from "@/components/date-time-picker";
import { Button } from "@/components/ui/button";
import { CalendarDayButton } from "@/components/ui/calendar";
import type { DateTimeRange, HourCycle } from "@/lib/date-time";
import { getDoc } from "./docs";
import { strings } from "./i18n";
import {
  CALENDAR_KEYS,
  DEFAULT_INTL_SETTINGS,
  DEMO_LOCALES,
  DIRECTION_KEYS,
  INTL_PRESETS,
  LOCALE_KEYS,
  NUMERAL_KEYS,
  isSameIntlSettings,
  type DemoDirection,
  type DemoIntlSettings,
  type DemoLocaleKey,
  type DemoNumerals
} from "./intl";
import {
  DOC_SLUGS,
  NPM_URL,
  REPO_URL,
  STORYBOOK_URL,
  href,
  parseRoute,
  routePath,
  type DocSlug,
  type Lang,
  type Route
} from "./router";

type Scheme = "light" | "system" | "dark";
type DemoMode = "popover" | "dialog" | "external" | "inline" | "range";
type SnippetTab = "popover" | "dialog" | "inline";

const THEME_OPTIONS: readonly {
  id: DateTimePickerTheme;
  label: string;
  swatch: string;
  accentCss: string;
}[] = [
  { id: "neutral", label: "Neutral", swatch: "#18181b", accentCss: "oklch(0.205 0 0)" },
  { id: "ocean", label: "Ocean", swatch: "#2563eb", accentCss: "oklch(0.52 0.17 248)" },
  { id: "emerald", label: "Emerald", swatch: "#059669", accentCss: "oklch(0.51 0.14 162)" },
  { id: "amber", label: "Amber", swatch: "#d97706", accentCss: "oklch(0.58 0.16 68)" },
  { id: "rose", label: "Rose", swatch: "#e11d48", accentCss: "oklch(0.55 0.19 14)" },
  { id: "violet", label: "Violet", swatch: "#7c3aed", accentCss: "oklch(0.52 0.21 292)" },
  { id: "teal", label: "Teal", swatch: "#0d9488", accentCss: "oklch(0.5 0.12 195)" },
  { id: "slate", label: "Slate", swatch: "#475569", accentCss: "oklch(0.36 0.03 255)" },
  { id: "sunset", label: "Sunset", swatch: "#ea580c", accentCss: "oklch(0.6 0.19 36)" },
  { id: "midnight", label: "Midnight", swatch: "#1e293b", accentCss: "oklch(0.72 0.16 260)" }
];

const SNIPPETS: Record<SnippetTab, { title: string; code: string }> = {
  popover: {
    title: "AppointmentField.tsx",
    code: `import { useState } from "react";
import { DateTimePicker } from "@blueheart0/date-time-picker";
import { enUS } from "date-fns/locale";
import "@blueheart0/date-time-picker/styles.css";

export function AppointmentField() {
  const [value, setValue] = useState<Date | null>(new Date(2026, 4, 15, 14, 30));

  return (
    <DateTimePicker
      value={value}
      onChange={setValue}
      locale={enUS}
      theme="ocean"
      mode="popover"
      hourCycle={12}
      minuteStep={5}
      clearable
    />
  );
}`
  },
  dialog: {
    title: "ControlledModal.tsx",
    code: `import { useState } from "react";
import { DateTimePicker } from "@blueheart0/date-time-picker";
import "@blueheart0/date-time-picker/styles.css";

export function ControlledModal() {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState<Date | null>(new Date(2026, 4, 20, 9, 0));

  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Pick date & time
      </button>
      <DateTimePicker
        mode="dialog"
        theme="emerald"
        density="compact"
        hideTrigger
        open={open}
        onOpenChange={setOpen}
        value={value}
        onChange={setValue}
      />
    </>
  );
}`
  },
  inline: {
    title: "InlineSchedulePanel.tsx",
    code: `import { useState } from "react";
import { DateTimePickerPanel } from "@blueheart0/date-time-picker";
import "@blueheart0/date-time-picker/styles.css";

export function InlineSchedulePanel() {
  const [value, setValue] = useState<Date>(() => new Date(2026, 4, 10, 18, 15));

  return (
    <DateTimePickerPanel
      value={value}
      onChange={setValue}
      theme="amber"
      hourCycle={24}
      minuteStep={10}
      showFooter={false}
    />
  );
}`
  }
};

const INSTALL_CMD = "npm install @blueheart0/date-time-picker";

const MOTION_OPTIONS: readonly DateTimePickerMotion[] = [
  "default",
  "spring",
  "subtle",
  "none"
];

function CustomEventDayButton(
  props: React.ComponentProps<typeof CalendarDayButton>
) {
  const hasEvent =
    props.day.date.getDate() % 5 === 0 && !props.modifiers.outside;

  return (
    <div className="relative flex size-full items-center justify-center">
      <CalendarDayButton {...props} />
      {hasEvent && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-1 size-1 rounded-full bg-[var(--dtp-accent,var(--primary))]"
        />
      )}
    </div>
  );
}

function InlineCodeText({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`)/g);
  return (
    <>
      {parts.map((part, index) => {
        if (part.startsWith("`") && part.endsWith("`")) {
          return <code key={index}>{part.slice(1, -1)}</code>;
        }
        return <React.Fragment key={index}>{part}</React.Fragment>;
      })}
    </>
  );
}

function CodeBlock({
  code,
  title,
  inline = false,
  copyLabel,
  copiedLabel
}: {
  code: string;
  title?: string;
  inline?: boolean;
  copyLabel: string;
  copiedLabel: string;
}) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  if (inline) {
    return (
      <div className="code-block">
        <div className="code-block-inline">
          <pre>
            <code>{code}</code>
          </pre>
          <button type="button" className="code-copy-btn" onClick={handleCopy}>
            {copied ? (
              <CheckIcon className="size-3.5" />
            ) : (
              <CopyIcon className="size-3.5" />
            )}
            <span>{copied ? copiedLabel : copyLabel}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="code-block">
      <div className="code-block-header">
        <span>{title ?? "tsx"}</span>
        <button type="button" className="code-copy-btn" onClick={handleCopy}>
          {copied ? (
            <CheckIcon className="size-3.5" />
          ) : (
            <CopyIcon className="size-3.5" />
          )}
          <span>{copied ? copiedLabel : copyLabel}</span>
        </button>
      </div>
      <pre>
        <code>{code}</code>
      </pre>
    </div>
  );
}

function isInternalHref(url: string): boolean {
  return !url.startsWith("http") && !url.includes("/storybook/");
}

function NavLink({
  to,
  onNavigate,
  className,
  active,
  external = false,
  children
}: {
  to: string;
  onNavigate: (to: string) => void;
  className?: string;
  active?: boolean;
  external?: boolean;
  children: React.ReactNode;
}) {
  return (
    <a
      href={to}
      className={className}
      data-active={active ? "true" : undefined}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
      onClick={event => {
        if (
          external ||
          !isInternalHref(to) ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey ||
          event.button !== 0
        ) {
          return;
        }
        event.preventDefault();
        onNavigate(to);
      }}
    >
      {children}
    </a>
  );
}

function DemoSelect<T extends string>({
  testId,
  label,
  value,
  options,
  optionLabel,
  onChange
}: {
  testId: string;
  label: string;
  value: T;
  options: readonly T[];
  optionLabel?: (option: T) => string;
  onChange: (next: T) => void;
}) {
  return (
    <div className="demo-select">
      <label htmlFor={testId}>{label}</label>
      <select
        id={testId}
        data-testid={testId}
        value={value}
        onChange={event => onChange(event.target.value as T)}
      >
        {options.map(option => (
          <option key={option} value={option}>
            {optionLabel ? optionLabel(option) : option}
          </option>
        ))}
      </select>
    </div>
  );
}

function HomePage({
  lang,
  onNavigate
}: {
  lang: Lang;
  onNavigate: (to: string) => void;
}) {
  const t = strings(lang);
  const activeLocale = lang === "ko" ? ko : enUS;

  const [demoMode, setDemoMode] = React.useState<DemoMode>("popover");
  const [hourCycle, setHourCycle] = React.useState<HourCycle>(12);
  const [minuteStep, setMinuteStep] = React.useState<number>(5);
  const [theme, setTheme] = React.useState<DateTimePickerTheme>("ocean");
  const [studioVariant, setStudioVariant] =
    React.useState<DateTimePickerVariant>("default");
  const [studioHeader, setStudioHeader] =
    React.useState<DateTimePickerHeaderVariant>("solid");
  const [studioDayShape, setStudioDayShape] =
    React.useState<DateTimePickerDayShape>("rounded");
  const [studioSize, setStudioSize] =
    React.useState<DateTimePickerSize>("md");
  const [studioRadius, setStudioRadius] =
    React.useState<DateTimePickerRadius>("md");
  const [studioOrientation, setStudioOrientation] =
    React.useState<DateTimePickerOrientation>("horizontal");
  const [customAccent, setCustomAccent] = React.useState<string>("");
  const [compact, setCompact] = React.useState(false);
  const [clearable, setClearable] = React.useState(true);
  const [useConstraints, setUseConstraints] = React.useState(false);
  const [useCustomDay, setUseCustomDay] = React.useState(false);
  const [showSeconds, setShowSeconds] = React.useState(false);
  const [editableTrigger, setEditableTrigger] = React.useState(false);
  const [motion, setMotion] = React.useState<DateTimePickerMotion>("default");
  const [snippetTab, setSnippetTab] = React.useState<SnippetTab>("popover");
  const [intl, setIntl] = React.useState<DemoIntlSettings>(
    DEFAULT_INTL_SETTINGS
  );
  const updateIntl = (patch: Partial<DemoIntlSettings>) =>
    setIntl(previous => ({ ...previous, ...patch }));

  // Playground pickers only; the Theme Studio keeps following the site language.
  const intlProps = {
    locale: intl.locale === "auto" ? activeLocale : DEMO_LOCALES[intl.locale],
    dir: intl.dir === "auto" ? undefined : intl.dir,
    calendar: intl.calendar,
    numerals: intl.numerals === "default" ? undefined : intl.numerals,
    showWeekNumber: intl.weekNumbers,
    ISOWeek: intl.weekNumbers
  };
  // Localized dates (era names, long month names) need a wider trigger.
  const intlStyle = isSameIntlSettings(intl, DEFAULT_INTL_SETTINGS)
    ? undefined
    : ({
        "--dtp-trigger-width": "24rem",
        "--dtp-range-trigger-width": "40rem"
      } as React.CSSProperties);
  const dateOrder = intl.locale === "auto" ? undefined : ("auto" as const);

  const [pickerValue, setPickerValue] = React.useState<Date | null>(
    () => new Date(2026, 4, 15, 14, 30, 0, 0)
  );
  const [rangeValue, setRangeValue] = React.useState<DateTimeRange>(() => ({
    from: new Date(2026, 4, 15, 9, 0, 0, 0),
    to: new Date(2026, 4, 18, 18, 30, 0, 0)
  }));
  const [inlineValue, setInlineValue] = React.useState<Date>(
    () => new Date(2026, 4, 15, 14, 30, 0, 0)
  );
  const [themeValue, setThemeValue] = React.useState<Date>(
    () => new Date(2026, 4, 20, 10, 30, 0, 0)
  );
  const [externalOpen, setExternalOpen] = React.useState(false);

  const minDate = React.useMemo(
    () => (useConstraints ? subDays(new Date(), 3) : undefined),
    [useConstraints]
  );
  const maxDate = React.useMemo(
    () => (useConstraints ? addDays(new Date(), 30) : undefined),
    [useConstraints]
  );

  const disabledDate = useConstraints
    ? (date: Date) => isWeekend(date)
    : undefined;
  const customComponents = useCustomDay
    ? { DayButton: CustomEventDayButton }
    : undefined;
  const density = compact ? "compact" : "default";

  const activeSnippet = SNIPPETS[snippetTab];
  const displayValue = demoMode === "inline" ? inlineValue : pickerValue;
  const modeHint =
    demoMode === "popover"
      ? t.demo.hintPopover
      : demoMode === "dialog"
        ? t.demo.hintDialog
        : demoMode === "external"
          ? t.demo.hintExternal
          : t.demo.hintInline;

  const selectedThemeMeta =
    THEME_OPTIONS.find(option => option.id === theme) ?? THEME_OPTIONS[0]!;
  const studioStyle = customAccent
    ? ({ "--dtp-accent": customAccent } as React.CSSProperties)
    : undefined;
  const liveThemeCss = `import "@blueheart0/date-time-picker/styles.css";

// 1. Composable design props (forwarded to Radix portals)
<DateTimePicker
  theme="${theme}"
  variant="${studioVariant}"
  headerVariant="${studioHeader}"
  dayShape="${studioDayShape}"
  size="${studioSize}"
  radius="${studioRadius}"
  orientation="${studioOrientation}"
  density="${density}"
  locale={${lang === "ko" ? "ko" : "enUS"}}${customAccent ? `\n  style={{ "--dtp-accent": "${customAccent}" } as React.CSSProperties}` : ""}
/>

// 2. Or override --dtp-* variables directly in CSS
.custom-picker {
  --dtp-accent: ${customAccent || selectedThemeMeta.accentCss};
  --dtp-day-radius: ${studioDayShape === "circle" ? "9999px" : studioDayShape === "square" ? "0px" : "0.375rem"};
  --dtp-radius: ${studioRadius === "none" ? "0px" : studioRadius === "sm" ? "0.25rem" : studioRadius === "md" ? "0.5rem" : studioRadius === "lg" ? "0.875rem" : "1.25rem"};
}`;

  const sbThemeUrl = `${STORYBOOK_URL}${lang === "ko" ? "?path=/docs/theming-overview--docs&globals=locale:ko" : "?path=/docs/theming-overview--docs"}`;

  return (
    <main className="home">
      <header className="hero">
        <h1 className="hero-title">{t.hero.title}</h1>
        <p className="hero-body">{t.hero.body}</p>
        <div className="hero-actions">
          <Button asChild>
            <a
              href={href(lang, "docs/api/")}
              onClick={event => {
                event.preventDefault();
                onNavigate(href(lang, "docs/api/"));
              }}
            >
              {t.hero.start}
            </a>
          </Button>
          <Button asChild variant="outline">
            <a
              href={
                lang === "ko"
                  ? `${STORYBOOK_URL}?globals=locale:ko`
                  : STORYBOOK_URL
              }
            >
              {t.hero.storybook}
              <ExternalLinkIcon className="size-3.5" />
            </a>
          </Button>
          <Button asChild variant="ghost">
            <a href={REPO_URL} target="_blank" rel="noreferrer">
              {t.hero.github}
            </a>
          </Button>
        </div>
        <div className="hero-install">
          <CodeBlock
            inline
            code={INSTALL_CMD}
            copyLabel={t.quick.copy}
            copiedLabel={t.quick.copied}
          />
        </div>
      </header>

      <section className="hero-demo" aria-label={t.demo.label}>
        <div className="hero-demo-bar">
          <div className="control-chip-group" role="group" aria-label="Mode">
            {(
              [
                ["popover", t.demo.modePopover],
                ["dialog", t.demo.modeDialog],
                ["external", t.demo.modeExternal],
                ["inline", t.demo.modeInline],
                ["range", "Range"]
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                className="control-chip"
                aria-pressed={demoMode === value}
                onClick={() => setDemoMode(value)}
              >
                {label}
              </button>
            ))}
          </div>

          <div
            className="control-chip-group"
            role="group"
            aria-label="Hour cycle"
          >
            <button
              type="button"
              className="control-chip"
              aria-pressed={hourCycle === 12}
              onClick={() => setHourCycle(12)}
            >
              {t.demo.hour12}
            </button>
            <button
              type="button"
              className="control-chip"
              aria-pressed={hourCycle === 24}
              onClick={() => setHourCycle(24)}
            >
              {t.demo.hour24}
            </button>
          </div>

          <div
            className="control-chip-group"
            role="group"
            aria-label="Minute step"
          >
            {[1, 5, 15].map(step => (
              <button
                key={step}
                type="button"
                className="control-chip"
                aria-pressed={minuteStep === step}
                onClick={() => setMinuteStep(step)}
              >
                {t.demo.stepUnit(step)}
              </button>
            ))}
          </div>

          <span className="hero-demo-spacer" />

          <div
            className="control-chip-group"
            role="group"
            aria-label={t.demo.themeLabel}
          >
            {THEME_OPTIONS.map(option => (
              <button
                key={option.id}
                type="button"
                className="control-chip"
                aria-pressed={theme === option.id}
                onClick={() => setTheme(option.id)}
              >
                <span
                  aria-hidden="true"
                  className="theme-swatch"
                  style={{ backgroundColor: option.swatch }}
                />
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className="hero-demo-stage">
          <div className="flex flex-wrap items-center gap-4">
            <label className="toggle-label">
              <input
                type="checkbox"
                checked={compact}
                onChange={event => setCompact(event.target.checked)}
              />
              {t.demo.compact}
            </label>
            <label className="toggle-label">
              <input
                type="checkbox"
                checked={clearable}
                onChange={event => setClearable(event.target.checked)}
              />
              {t.demo.clearable}
            </label>
            <label className="toggle-label">
              <input
                type="checkbox"
                checked={useConstraints}
                onChange={event => setUseConstraints(event.target.checked)}
              />
              {t.demo.constraints}
            </label>
            <label className="toggle-label">
              <input
                type="checkbox"
                checked={useCustomDay}
                onChange={event => setUseCustomDay(event.target.checked)}
              />
              {t.demo.customDay}
            </label>
            <label className="toggle-label">
              <input
                type="checkbox"
                checked={showSeconds}
                onChange={event => setShowSeconds(event.target.checked)}
              />
              {lang === "ko" ? "초(s)" : "Seconds"}
            </label>
            {demoMode === "popover" && (
              <label className="toggle-label">
                <input
                  type="checkbox"
                  checked={editableTrigger}
                  onChange={event => setEditableTrigger(event.target.checked)}
                />
                {lang === "ko" ? "인라인 입력" : "Editable Field"}
              </label>
            )}
            <DemoSelect<DateTimePickerMotion>
              testId="demo-motion-select"
              label={t.demo.motionLabel}
              value={motion}
              options={MOTION_OPTIONS}
              optionLabel={option => t.demo.motionOptions[option]}
              onChange={setMotion}
            />
          </div>

          <div className="demo-intl">
            <div className="demo-intl-head">
              <p className="demo-intl-title">{t.intl.title}</p>
              <p className="demo-intl-lead">{t.intl.lead}</p>
            </div>
            <div
              className="control-chip-group"
              role="group"
              aria-label={t.intl.presetsLabel}
            >
              {INTL_PRESETS.map(preset => (
                <button
                  key={preset.id}
                  type="button"
                  className="control-chip"
                  data-testid={`demo-intl-preset-${preset.id}`}
                  aria-pressed={isSameIntlSettings(intl, preset.settings)}
                  onClick={() => setIntl(preset.settings)}
                >
                  {t.intl.presets[preset.id]}
                </button>
              ))}
            </div>
            <div className="demo-intl-controls">
              <DemoSelect<DemoLocaleKey>
                testId="demo-locale-select"
                label={t.intl.locale}
                value={intl.locale}
                options={LOCALE_KEYS}
                onChange={locale => updateIntl({ locale })}
              />
              <DemoSelect<CalendarSystem>
                testId="demo-calendar-select"
                label={t.intl.calendar}
                value={intl.calendar}
                options={CALENDAR_KEYS}
                onChange={calendar => updateIntl({ calendar })}
              />
              <DemoSelect<DemoDirection>
                testId="demo-dir-select"
                label={t.intl.direction}
                value={intl.dir}
                options={DIRECTION_KEYS}
                onChange={dir => updateIntl({ dir })}
              />
              <DemoSelect<DemoNumerals>
                testId="demo-numerals-select"
                label={t.intl.numerals}
                value={intl.numerals}
                options={NUMERAL_KEYS}
                onChange={numerals => updateIntl({ numerals })}
              />
              <label className="toggle-label">
                <input
                  type="checkbox"
                  data-testid="demo-week-number-toggle"
                  checked={intl.weekNumbers}
                  onChange={event =>
                    updateIntl({ weekNumbers: event.target.checked })
                  }
                />
                {t.intl.weekNumbers}
              </label>
            </div>
          </div>

          <div className="hero-demo-preview">
            {demoMode === "popover" && (
              <DateTimePicker
                value={pickerValue}
                onChange={setPickerValue}
                mode="popover"
                theme={theme}
                motion={motion}
                density={density}
                hourCycle={hourCycle}
                minuteStep={minuteStep}
                showSeconds={showSeconds}
                editableTrigger={editableTrigger}
                clearable={clearable}
                {...intlProps}
                dateOrder={dateOrder}
                style={intlStyle}
                minDate={minDate}
                maxDate={maxDate}
                disabledDate={disabledDate}
                components={customComponents}
              />
            )}

            {demoMode === "dialog" && (
              <DateTimePicker
                value={pickerValue}
                onChange={setPickerValue}
                mode="dialog"
                theme={theme}
                motion={motion}
                density={density}
                hourCycle={hourCycle}
                minuteStep={minuteStep}
                showSeconds={showSeconds}
                clearable={clearable}
                {...intlProps}
                style={intlStyle}
                minDate={minDate}
                maxDate={maxDate}
                disabledDate={disabledDate}
                components={customComponents}
              />
            )}

            {demoMode === "external" && (
              <>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setExternalOpen(true)}
                >
                  {t.demo.openExternal}
                </Button>
                <DateTimePicker
                  mode="dialog"
                  hideTrigger
                  motion={motion}
                  theme={theme}
                  density={density}
                  open={externalOpen}
                  onOpenChange={setExternalOpen}
                  value={pickerValue}
                  onChange={setPickerValue}
                  hourCycle={hourCycle}
                  minuteStep={minuteStep}
                  {...intlProps}
                  minDate={minDate}
                  maxDate={maxDate}
                  disabledDate={disabledDate}
                  components={customComponents}
                />
              </>
            )}

            {demoMode === "inline" && (
              <div className="hero-demo-panel-frame">
                <DateTimePickerPanel
                  value={inlineValue}
                  onChange={setInlineValue}
                  onConfirm={setInlineValue}
                  motion={motion}
                  theme={theme}
                  density={density}
                  hourCycle={hourCycle}
                  minuteStep={minuteStep}
                  showSeconds={showSeconds}
                  {...intlProps}
                  minDate={minDate}
                  maxDate={maxDate}
                  disabledDate={disabledDate}
                  components={customComponents}
                />
              </div>
            )}

            {demoMode === "range" && (
              <DateTimeRangePicker
                value={rangeValue}
                onChange={setRangeValue}
                motion={motion}
                theme={theme}
                density={density}
                hourCycle={hourCycle}
                minuteStep={minuteStep}
                showSeconds={showSeconds}
                clearable={clearable}
                {...intlProps}
                style={intlStyle}
                minDate={minDate}
                maxDate={maxDate}
                disabledDate={disabledDate}
                components={customComponents}
                presets={[
                  {
                    label: lang === "ko" ? "오늘" : "Today",
                    value: {
                      from: new Date(2026, 4, 15, 0, 0),
                      to: new Date(2026, 4, 15, 23, 59)
                    }
                  },
                  {
                    label: lang === "ko" ? "다음 7일" : "Next 7d",
                    value: now => ({ from: now, to: addDays(now, 7) })
                  }
                ]}
              />
            )}
          </div>

          <div className="hero-demo-meta">
            <span>
              {t.demo.selectedLabel}:{" "}
              <strong>
                {demoMode === "range"
                  ? `${rangeValue.from ? format(rangeValue.from, showSeconds ? "yyyy-MM-dd HH:mm:ss" : "yyyy-MM-dd HH:mm", { locale: activeLocale }) : "..."} → ${rangeValue.to ? format(rangeValue.to, showSeconds ? "yyyy-MM-dd HH:mm:ss" : "yyyy-MM-dd HH:mm", { locale: activeLocale }) : "..."}`
                  : displayValue
                    ? format(
                        displayValue,
                        showSeconds ? "yyyy-MM-dd HH:mm:ss" : "yyyy-MM-dd HH:mm",
                        { locale: activeLocale }
                      )
                    : "null"}
              </strong>
            </span>
            <span>{modeHint}</span>
          </div>
        </div>
      </section>

      <section aria-labelledby="quick-title">
        <div className="section-head">
          <h2 id="quick-title" className="section-title">
            {t.quick.title}
          </h2>
          <p className="section-lead">{t.quick.lead}</p>
        </div>

        <div className="quick-controls">
          <div
            className="control-chip-group"
            role="group"
            aria-label={t.quick.tabLabel}
          >
            {(
              [
                ["popover", t.quick.tabPopover],
                ["dialog", t.quick.tabDialog],
                ["inline", t.quick.tabInline]
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                className="control-chip"
                aria-pressed={snippetTab === key}
                onClick={() => setSnippetTab(key)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="quick-links">
            <NavLink
              to={href(lang, "docs/api/")}
              onNavigate={onNavigate}
              className="inline-link"
            >
              {t.quick.docsLink}
            </NavLink>
            <a
              href={
                lang === "ko"
                  ? `${STORYBOOK_URL}?globals=locale:ko`
                  : STORYBOOK_URL
              }
              className="inline-link"
            >
              {t.quick.storybookLink}
            </a>
          </div>
        </div>

        <div className="quick-snippets">
          <CodeBlock
            inline
            code={INSTALL_CMD}
            copyLabel={t.quick.copy}
            copiedLabel={t.quick.copied}
          />
          <CodeBlock
            title={activeSnippet.title}
            code={activeSnippet.code}
            copyLabel={t.quick.copy}
            copiedLabel={t.quick.copied}
          />
        </div>
      </section>

      <section aria-labelledby="theming-title">
        <div className="section-head">
          <h2 id="theming-title" className="section-title">
            {t.themeSection.title}
          </h2>
          <p className="section-lead">{t.themeSection.lead}</p>
        </div>

        <div className="quick-controls">
          <div
            className="control-chip-group"
            role="group"
            aria-label={t.demo.themeLabel}
          >
            {THEME_OPTIONS.map(option => (
              <button
                key={option.id}
                type="button"
                className="control-chip"
                aria-pressed={theme === option.id}
                onClick={() => setTheme(option.id)}
              >
                <span
                  aria-hidden="true"
                  className="theme-swatch"
                  style={{ backgroundColor: option.swatch }}
                />
                {option.label}
              </button>
            ))}
          </div>

          <div className="quick-links">
            <NavLink
              to={href(lang, "docs/theming/")}
              onNavigate={onNavigate}
              className="inline-link"
            >
              {t.themeSection.themingLink}
            </NavLink>
            <NavLink
              to={href(lang, "docs/customizing/")}
              onNavigate={onNavigate}
              className="inline-link"
            >
              {t.themeSection.customizingLink}
            </NavLink>
            <a href={sbThemeUrl} className="inline-link">
              {t.themeSection.storybookLink}
            </a>
          </div>
        </div>

        <div className="quick-controls flex-col items-start gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <div
              className="control-chip-group flex-wrap"
              role="group"
              aria-label="Variant"
            >
              {(["default", "minimal", "soft", "outline", "glass"] as const).map(
                v => (
                  <button
                    key={v}
                    type="button"
                    className="control-chip"
                    aria-pressed={studioVariant === v}
                    onClick={() => setStudioVariant(v)}
                  >
                    {v}
                  </button>
                )
              )}
            </div>
            <div
              className="control-chip-group"
              role="group"
              aria-label="Header variant"
            >
              {(["solid", "subtle", "none"] as const).map(h => (
                <button
                  key={h}
                  type="button"
                  className="control-chip"
                  aria-pressed={studioHeader === h}
                  onClick={() => setStudioHeader(h)}
                >
                  hdr:{h}
                </button>
              ))}
            </div>
            <div
              className="control-chip-group"
              role="group"
              aria-label="Day shape"
            >
              {(["rounded", "circle", "square"] as const).map(d => (
                <button
                  key={d}
                  type="button"
                  className="control-chip"
                  aria-pressed={studioDayShape === d}
                  onClick={() => setStudioDayShape(d)}
                >
                  {d}
                </button>
              ))}
            </div>
            <div className="control-chip-group" role="group" aria-label="Size">
              {(["sm", "md", "lg"] as const).map(s => (
                <button
                  key={s}
                  type="button"
                  className="control-chip"
                  aria-pressed={studioSize === s}
                  onClick={() => setStudioSize(s)}
                >
                  {s}
                </button>
              ))}
            </div>
            <div
              className="control-chip-group"
              role="group"
              aria-label="Radius"
            >
              {(["none", "sm", "md", "lg", "xl"] as const).map(r => (
                <button
                  key={r}
                  type="button"
                  className="control-chip"
                  aria-pressed={studioRadius === r}
                  onClick={() => setStudioRadius(r)}
                >
                  r:{r}
                </button>
              ))}
            </div>
            <div
              className="control-chip-group"
              role="group"
              aria-label="Orientation"
            >
              {(["horizontal", "vertical"] as const).map(o => (
                <button
                  key={o}
                  type="button"
                  className="control-chip"
                  aria-pressed={studioOrientation === o}
                  onClick={() => setStudioOrientation(o)}
                >
                  {o === "horizontal" ? "row" : "col"}
                </button>
              ))}
            </div>
            <label className="toggle-label gap-1.5">
              <span>{lang === "ko" ? "강조색" : "Accent"}</span>
              <input
                type="color"
                aria-label="Custom accent color"
                value={customAccent || selectedThemeMeta.swatch}
                onChange={e => setCustomAccent(e.target.value)}
                className="h-6 w-8 cursor-pointer rounded border border-border bg-transparent p-0"
              />
              {customAccent && (
                <button
                  type="button"
                  className="text-xs underline opacity-75 hover:opacity-100"
                  onClick={() => setCustomAccent("")}
                >
                  reset
                </button>
              )}
            </label>
          </div>
        </div>

        <div className="theme-showcase-grid">
          <div className="hero-demo-panel-frame">
            <DateTimePickerPanel
              value={themeValue}
              onChange={setThemeValue}
              onConfirm={setThemeValue}
              theme={theme}
              variant={studioVariant}
              headerVariant={studioHeader}
              dayShape={studioDayShape}
              size={studioSize}
              radius={studioRadius}
              orientation={studioOrientation}
              density={density}
              style={studioStyle}
              locale={activeLocale}
              hourCycle={hourCycle}
              minuteStep={minuteStep}
            />
          </div>
          <CodeBlock
            title="theming.tsx"
            code={liveThemeCss}
            copyLabel={t.quick.copy}
            copiedLabel={t.quick.copied}
          />
        </div>
      </section>

      <section aria-labelledby="cases-title">
        <div className="section-head">
          <h2 id="cases-title" className="section-title">
            {t.cases.title}
          </h2>
          <p className="section-lead">{t.cases.intro}</p>
        </div>
        <dl className="case-list">
          {t.cases.items.map(([title, body]) => (
            <div key={title} className="case">
              <dt>{title}</dt>
              <dd>
                <InlineCodeText text={body} />
              </dd>
            </div>
          ))}
        </dl>
        <NavLink
          to={href(lang, "docs/api/")}
          onNavigate={onNavigate}
          className="inline-link text-sm font-semibold"
        >
          {t.cases.more}
        </NavLink>
      </section>

      <section aria-labelledby="docs-title">
        <h2 id="docs-title" className="section-title">
          {t.docs.title}
        </h2>
        <ul className="doc-links">
          {DOC_SLUGS.map(slug => (
            <li key={slug}>
              <NavLink
                to={href(lang, `docs/${slug}/`)}
                onNavigate={onNavigate}
              >
                {t.docs.navTitle[slug]}
              </NavLink>
              <p>{t.docs.desc[slug]}</p>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}

function DocPage({
  lang,
  slug,
  onNavigate
}: {
  lang: Lang;
  slug: DocSlug;
  onNavigate: (to: string) => void;
}) {
  const t = strings(lang);
  const content = getDoc(slug, lang);
  const [navOpen, setNavOpen] = React.useState(false);

  React.useEffect(() => {
    setNavOpen(false);
  }, [slug, lang]);

  const idx = DOC_SLUGS.indexOf(slug);
  const prevSlug = idx > 0 ? DOC_SLUGS[idx - 1] : undefined;
  const nextSlug = idx < DOC_SLUGS.length - 1 ? DOC_SLUGS[idx + 1] : undefined;

  return (
    <div className="doc-layout">
      <aside className="doc-nav" aria-label={t.docs.guide}>
        <button
          type="button"
          className="doc-nav-toggle"
          aria-expanded={navOpen}
          aria-controls="doc-nav-panel"
          onClick={() => setNavOpen(prev => !prev)}
        >
          <span>{navOpen ? t.docs.menuClose : t.docs.menuOpen}</span>
          <span aria-hidden="true">{navOpen ? "▴" : "▾"}</span>
        </button>
        <div id="doc-nav-panel" className="doc-nav-panel" data-open={navOpen}>
          <p className="doc-nav-group-title">{t.docs.guide}</p>
          <ul className="doc-nav-list">
            {DOC_SLUGS.map(item => (
              <li key={item}>
                <NavLink
                  to={href(lang, `docs/${item}/`)}
                  onNavigate={onNavigate}
                  className="doc-nav-item"
                  active={item === slug}
                >
                  {t.docs.navTitle[item]}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      </aside>

      <article className="doc-article">
        <header className="doc-header">
          <h1>{content.title}</h1>
          <p>{content.summary}</p>
        </header>

        {content.sections.map(section => (
          <section key={section.id} id={section.id} className="doc-section">
            <h2>{section.heading}</h2>
            {section.blocks.map((block, index) => {
              if (block.kind === "p") {
                return (
                  <p key={index}>
                    <InlineCodeText text={block.text} />
                  </p>
                );
              }
              if (block.kind === "ul") {
                return (
                  <ul key={index}>
                    {block.items.map((item, i) => (
                      <li key={i}>
                        <InlineCodeText text={item} />
                      </li>
                    ))}
                  </ul>
                );
              }
              if (block.kind === "code") {
                return (
                  <CodeBlock
                    key={index}
                    title={block.title}
                    code={block.code}
                    copyLabel={t.quick.copy}
                    copiedLabel={t.quick.copied}
                  />
                );
              }
              return (
                <div key={index} className="doc-table-wrap">
                  <table className="doc-table">
                    <thead>
                      <tr>
                        {block.headers.map(header => (
                          <th key={header}>{header}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {block.rows.map((row, rowIdx) => (
                        <tr key={rowIdx}>
                          {row.map((cell, cellIdx) => (
                            <td key={cellIdx}>
                              {cellIdx === 0 || cellIdx === 1 ? (
                                <code>{cell}</code>
                              ) : (
                                <InlineCodeText text={cell} />
                              )}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              );
            })}
          </section>
        ))}

        {(prevSlug || nextSlug) && (
          <nav className="doc-pager" aria-label="Pagination">
            {prevSlug ? (
              <NavLink
                to={href(lang, `docs/${prevSlug}/`)}
                onNavigate={onNavigate}
                className="doc-pager-link"
              >
                ← {t.docs.prev}: {t.docs.navTitle[prevSlug]}
              </NavLink>
            ) : (
              <span />
            )}
            {nextSlug && (
              <NavLink
                to={href(lang, `docs/${nextSlug}/`)}
                onNavigate={onNavigate}
                className="doc-pager-link"
              >
                {t.docs.next}: {t.docs.navTitle[nextSlug]} →
              </NavLink>
            )}
          </nav>
        )}

        <a
          href={REPO_URL}
          target="_blank"
          rel="noreferrer"
          className="doc-edit-link"
        >
          {t.docs.edit}
        </a>
      </article>
    </div>
  );
}

function NotFound({
  lang,
  onNavigate
}: {
  lang: Lang;
  onNavigate: (to: string) => void;
}) {
  const t = strings(lang);
  return (
    <main className="home">
      <header className="hero">
        <h1 className="hero-title">{t.notFound.title}</h1>
        <p className="hero-body">{t.notFound.body}</p>
        <div className="hero-actions">
          <Button asChild>
            <a
              href={href(lang)}
              onClick={event => {
                event.preventDefault();
                onNavigate(href(lang));
              }}
            >
              {t.notFound.home}
            </a>
          </Button>
        </div>
      </header>
    </main>
  );
}

export default function App() {
  const [route, setRoute] = React.useState<Route>(() =>
    parseRoute(window.location.pathname)
  );
  const [scheme, setScheme] = React.useState<Scheme>(() => {
    try {
      const saved = window.localStorage.getItem("dtp-scheme");
      if (saved === "light" || saved === "dark" || saved === "system") {
        return saved;
      }
    } catch {
      // ignore storage errors
    }
    return "system";
  });

  React.useEffect(() => {
    const onPopState = () => setRoute(parseRoute(window.location.pathname));
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  React.useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const isDark =
        scheme === "dark" || (scheme === "system" && media.matches);
      document.documentElement.classList.toggle("dark", isDark);
      document.documentElement.style.colorScheme = isDark ? "dark" : "light";
    };
    apply();
    try {
      window.localStorage.setItem("dtp-scheme", scheme);
    } catch {
      // ignore storage errors
    }
    if (scheme === "system") {
      media.addEventListener("change", apply);
      return () => media.removeEventListener("change", apply);
    }
  }, [scheme]);

  const t = strings(route.lang);

  React.useEffect(() => {
    document.documentElement.lang = route.lang;
    if (route.page === "doc") {
      document.title = `${t.docs.navTitle[route.slug]} · date-time-picker`;
    } else {
      document.title = "date-time-picker";
    }
  }, [route, t]);

  const handleNavigate = (to: string) => {
    window.history.pushState({}, "", to);
    setRoute(parseRoute(window.location.pathname));
    window.scrollTo({ top: 0 });
  };

  const sbHref =
    route.lang === "ko" ? `${STORYBOOK_URL}?globals=locale:ko` : STORYBOOK_URL;

  return (
    <div className="site-shell" lang={route.lang}>
      <header className="site-topnav">
        <div className="site-topnav-inner">
          <nav className="site-nav-left" aria-label="Primary">
            <NavLink
              to={href(route.lang)}
              onNavigate={handleNavigate}
              className="site-brand"
            >
              date-time-picker
            </NavLink>
            <NavLink
              to={href(route.lang, "docs/api/")}
              onNavigate={handleNavigate}
              className="site-nav-link"
              active={route.page === "doc" && route.slug === "api"}
            >
              {t.nav.docs}
            </NavLink>
            <NavLink
              to={href(route.lang, "docs/theming/")}
              onNavigate={handleNavigate}
              className="site-nav-link"
              active={
                route.page === "doc" &&
                (route.slug === "theming" || route.slug === "customizing")
              }
            >
              {t.nav.theming}
            </NavLink>
            <a href={sbHref} className="site-nav-link">
              {t.nav.storybook}
            </a>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="site-nav-link"
            >
              {t.nav.github}
            </a>
            <a
              href={NPM_URL}
              target="_blank"
              rel="noreferrer"
              className="site-nav-link"
            >
              {t.nav.npm}
            </a>
          </nav>

          <div className="site-nav-right">
            <div
              className="site-scheme-group"
              role="group"
              aria-label={t.scheme.label}
            >
              {(["light", "system", "dark"] as const).map(item => (
                <button
                  key={item}
                  type="button"
                  className="site-scheme-btn"
                  aria-pressed={scheme === item}
                  onClick={() => setScheme(item)}
                >
                  {t.scheme[item]}
                </button>
              ))}
            </div>
            <div
              className="site-scheme-group"
              role="group"
              aria-label={t.nav.langLabel}
            >
              <button
                type="button"
                className="site-scheme-btn"
                aria-pressed={route.lang === "en"}
                onClick={() => handleNavigate(href("en", routePath(route)))}
              >
                EN
              </button>
              <button
                type="button"
                className="site-scheme-btn"
                aria-pressed={route.lang === "ko"}
                onClick={() => handleNavigate(href("ko", routePath(route)))}
              >
                한국어
              </button>
            </div>
          </div>
        </div>
      </header>

      {route.page === "home" && (
        <HomePage lang={route.lang} onNavigate={handleNavigate} />
      )}
      {route.page === "doc" && (
        <DocPage
          lang={route.lang}
          slug={route.slug}
          onNavigate={handleNavigate}
        />
      )}
      {route.page === "not-found" && (
        <NotFound lang={route.lang} onNavigate={handleNavigate} />
      )}

      <footer className="site-footer">
        <div className="site-footer-inner">
          <span>{t.footer}</span>
          <div className="site-footer-links">
            <a href={sbHref}>Storybook</a>
            <a href={REPO_URL} target="_blank" rel="noreferrer">
              GitHub
            </a>
            <a href={NPM_URL} target="_blank" rel="noreferrer">
              npm
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
