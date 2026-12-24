import * as React from "react";
import type { Decorator, Preview } from "@storybook/react-vite";
import { addons } from "storybook/preview-api";
import "../src/styles/globals.css";
import "./preview.css";

const THEME_CLASSES = [
  "dtp-theme-neutral",
  "dtp-theme-ocean",
  "dtp-theme-emerald",
  "dtp-theme-amber",
  "dtp-theme-rose",
  "dtp-theme-violet",
  "dtp-theme-teal",
  "dtp-theme-slate",
  "dtp-theme-sunset",
  "dtp-theme-midnight"
];

function readInitialLocaleFromUrl(): "en" | "ko" {
  if (typeof window === "undefined") {
    return "en";
  }
  const params = new URLSearchParams(window.location.search);
  const globalsParam = params.get("globals") ?? "";
  return /(?:^|;)locale:ko(?:;|$)/.test(globalsParam) ? "ko" : "en";
}

const applyLocale = (localeValue: unknown) => {
  const locale = localeValue === "ko" ? "ko" : "en";
  document.documentElement.dataset.locale = locale;
  document.documentElement.lang = locale;
};

if (typeof document !== "undefined") {
  applyLocale(readInitialLocaleFromUrl());
}

const channel = addons.getChannel();
const onGlobals = (payload: unknown) => {
  if (typeof payload !== "object" || payload === null) {
    return;
  }
  const record = payload as Record<string, unknown>;
  const globals =
    typeof record.globals === "object" && record.globals !== null
      ? (record.globals as Record<string, unknown>)
      : record;
  if ("locale" in globals) {
    applyLocale(globals.locale);
  }
  if ("scheme" in globals) {
    applyScheme(globals.scheme);
  }
  if ("theme" in globals) {
    applyTheme(globals.theme);
  }
};

type Scheme = "system" | "light" | "dark";

const applyScheme = (schemeValue: unknown) => {
  if (typeof document === "undefined") {
    return;
  }
  const scheme = (schemeValue ?? "system") as Scheme;
  const prefersDark =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;
  const isDark = scheme === "dark" || (scheme === "system" && prefersDark);
  const root = document.documentElement;
  root.classList.toggle("dark", isDark);
  root.style.colorScheme = isDark ? "dark" : "light";
};

const applyTheme = (themeValue: unknown) => {
  if (typeof document === "undefined") {
    return;
  }
  const root = document.documentElement;
  root.classList.remove(...THEME_CLASSES);
  const candidate = String(themeValue ?? "dtp-theme-neutral");
  if (THEME_CLASSES.includes(candidate)) {
    root.classList.add(candidate);
  }
};

channel.on("setGlobals", onGlobals);
channel.on("updateGlobals", onGlobals);
channel.on("globalsUpdated", onGlobals);

const withGlobalControls: Decorator = (Story, context) => {
  applyLocale(context.globals.locale);
  applyScheme(context.globals.scheme);
  applyTheme(context.globals.theme);
  return <Story />;
};

const preview: Preview = {
  decorators: [withGlobalControls],
  globalTypes: {
    locale: {
      description: "Language of guides, notes, prop descriptions, and picker labels",
      toolbar: {
        title: "Language",
        icon: "globe",
        items: [
          { value: "en", title: "English" },
          { value: "ko", title: "한국어" }
        ],
        dynamicTitle: true
      }
    },
    scheme: {
      description: "Color scheme (sets .dark on <html> including Radix portals)",
      toolbar: {
        title: "Color scheme",
        icon: "contrast",
        items: [
          { value: "system", title: "System (OS)" },
          { value: "light", title: "Light" },
          { value: "dark", title: "Dark" }
        ],
        dynamicTitle: true
      }
    },
    theme: {
      description: "Built-in DateTimePicker theme preset (--dtp-* variables)",
      toolbar: {
        title: "Theme",
        icon: "paintbrush",
        items: [
          { value: "dtp-theme-neutral", title: "Neutral" },
          { value: "dtp-theme-ocean", title: "Ocean" },
          { value: "dtp-theme-emerald", title: "Emerald" },
          { value: "dtp-theme-amber", title: "Amber" },
          { value: "dtp-theme-rose", title: "Rose" },
          { value: "dtp-theme-violet", title: "Violet" },
          { value: "dtp-theme-teal", title: "Teal" },
          { value: "dtp-theme-slate", title: "Slate" },
          { value: "dtp-theme-sunset", title: "Sunset" },
          { value: "dtp-theme-midnight", title: "Midnight" }
        ],
        dynamicTitle: true
      }
    }
  },
  initialGlobals: {
    locale: "en",
    scheme: "system",
    theme: "dtp-theme-neutral"
  },
  parameters: {
    layout: "padded",
    options: {
      storySort: {
        order: [
          "Introduction",
          "Getting started",
          "DateTimePicker",
          "DateTimeRangePicker",
          "DateTimeField",
          "DateTimePickerPanel",
          "TimePickerPanel",
          "Internationalization",
          "Motion",
          "Theming",
          [
            "Overview",
            "Variables",
            "Dark mode",
            "Customizing styles",
            "Variable controls",
            "Theme presets",
            "Style recipes"
          ],
          "Playground"
        ]
      }
    },
    backgrounds: {
      disable: true
    },
    controls: {
      expanded: true,
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i
      }
    }
  }
};

export default preview;
