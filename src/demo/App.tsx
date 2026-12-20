import * as React from "react";
import { addDays, format, isWeekend, subDays } from "date-fns";
import { enUS, ko } from "date-fns/locale";
import { CheckIcon, CopyIcon, ExternalLinkIcon } from "lucide-react";
import {
  CalendarDayButton,
  DateTimePicker,
  DateTimePickerPanel,
  type HourCycle
} from "@/index";
import { Button } from "@/components/ui/button";
import { getDoc } from "./docs";
import { strings } from "./i18n";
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
type DemoMode = "popover" | "dialog" | "external" | "inline";
type SnippetTab = "popover" | "dialog" | "inline";

const SNIPPETS: Record<
  SnippetTab,
  { title: string; code: string }
> = {
  popover: {
    title: "AppointmentField.tsx",
    code: `import { useState } from "react";
import { DateTimePicker } from "@blueheart0/date-time-picker";
import "@blueheart0/date-time-picker/styles.css";

export function AppointmentField() {
  const [value, setValue] = useState<Date | null>(new Date(2026, 4, 15, 14, 30));

  return (
    <DateTimePicker
      value={value}
      onChange={setValue}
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
      hourCycle={24}
      minuteStep={10}
      showFooter={false}
    />
  );
}`
  }
};

const INSTALL_CMD = "npm install @blueheart0/date-time-picker";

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
          className="pointer-events-none absolute bottom-1 size-1 rounded-full bg-primary"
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
          <button
            type="button"
            className="code-copy-btn"
            onClick={handleCopy}
          >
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

function HomePage({
  lang,
  onNavigate
}: {
  lang: Lang;
  onNavigate: (to: string) => void;
}) {
  const t = strings(lang);
  const activeLocale = lang === "ko" ? ko : enUS;
  const englishLabels = React.useMemo(
    () => ({
      selected: "Selected",
      hour: "Hour",
      minute: "Min",
      meridiem: "AM/PM",
      now: "Now",
      cancel: "Cancel",
      confirm: "Confirm",
      clear: "Clear selection",
      dialogTitle: "Select date and time",
      dialogDescription: "Pick a date and time, then confirm."
    }),
    []
  );

  const [demoMode, setDemoMode] = React.useState<DemoMode>("popover");
  const [hourCycle, setHourCycle] = React.useState<HourCycle>(12);
  const [minuteStep, setMinuteStep] = React.useState<number>(5);
  const [clearable, setClearable] = React.useState(true);
  const [useConstraints, setUseConstraints] = React.useState(false);
  const [useCustomDay, setUseCustomDay] = React.useState(false);
  const [snippetTab, setSnippetTab] = React.useState<SnippetTab>("popover");

  const [pickerValue, setPickerValue] = React.useState<Date | null>(
    () => new Date(2026, 4, 15, 14, 30, 0, 0)
  );
  const [inlineValue, setInlineValue] = React.useState<Date>(
    () => new Date(2026, 4, 15, 14, 30, 0, 0)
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
  const labels = lang === "ko" ? undefined : englishLabels;
  const placeholder =
    lang === "ko" ? "날짜와 시간을 선택하세요" : "Select date & time";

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
            <a href={STORYBOOK_URL}>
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
                ["inline", t.demo.modeInline]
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
        </div>

        <div className="hero-demo-stage">
          <div className="hero-demo-preview">
            {demoMode === "popover" && (
              <DateTimePicker
                value={pickerValue}
                onChange={setPickerValue}
                mode="popover"
                hourCycle={hourCycle}
                minuteStep={minuteStep}
                clearable={clearable}
                locale={activeLocale}
                placeholder={placeholder}
                labels={labels}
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
                hourCycle={hourCycle}
                minuteStep={minuteStep}
                clearable={clearable}
                locale={activeLocale}
                placeholder={placeholder}
                labels={labels}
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
                  open={externalOpen}
                  onOpenChange={setExternalOpen}
                  value={pickerValue}
                  onChange={setPickerValue}
                  hourCycle={hourCycle}
                  minuteStep={minuteStep}
                  locale={activeLocale}
                  placeholder={placeholder}
                  labels={labels}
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
                  hourCycle={hourCycle}
                  minuteStep={minuteStep}
                  locale={activeLocale}
                  labels={labels}
                  minDate={minDate}
                  maxDate={maxDate}
                  disabledDate={disabledDate}
                  components={customComponents}
                />
              </div>
            )}
          </div>

          <div className="hero-demo-meta">
            <span>
              {t.demo.selectedLabel}:{" "}
              <strong>
                {displayValue
                  ? format(displayValue, "yyyy-MM-dd HH:mm", {
                      locale: activeLocale
                    })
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
            <a href={STORYBOOK_URL} className="inline-link">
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
              active={route.page === "doc"}
            >
              {t.nav.docs}
            </NavLink>
            <a href={STORYBOOK_URL} className="site-nav-link">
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
            <NavLink
              to={href(t.nav.otherLang, routePath(route))}
              onNavigate={handleNavigate}
              className="site-nav-link"
            >
              <span lang={t.nav.otherLang}>{t.nav.other}</span>
            </NavLink>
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
            <a href={STORYBOOK_URL}>Storybook</a>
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
