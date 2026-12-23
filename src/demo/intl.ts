import type { Locale } from "date-fns";
import {
  arEG,
  arMA,
  arSA,
  de,
  enUS,
  faIR,
  fr,
  he,
  ja,
  ko,
  th,
  zhCN
} from "date-fns/locale";
import type { CalendarNumerals, CalendarSystem, TextDirection } from "@/index";

export const DEMO_LOCALES = {
  ko,
  enUS,
  ja,
  zhCN,
  de,
  fr,
  arSA,
  arEG,
  arMA,
  faIR,
  he,
  th
} satisfies Record<string, Locale>;

export type DemoLocaleKey = "auto" | keyof typeof DEMO_LOCALES;
export type DemoDirection = "auto" | TextDirection;
export type DemoNumerals = "default" | CalendarNumerals;

export const LOCALE_KEYS: readonly DemoLocaleKey[] = [
  "auto",
  "ko",
  "enUS",
  "ja",
  "zhCN",
  "de",
  "fr",
  "arSA",
  "arEG",
  "arMA",
  "faIR",
  "he",
  "th"
];

export const CALENDAR_KEYS: readonly CalendarSystem[] = [
  "gregory",
  "buddhist",
  "japanese",
  "roc",
  "persian",
  "islamic-umalqura",
  "islamic-civil",
  "islamic-tbla",
  "islamic-rgsa",
  "hebrew",
  "chinese",
  "dangi",
  "indian",
  "ethiopic",
  "coptic"
];

export const DIRECTION_KEYS: readonly DemoDirection[] = ["auto", "ltr", "rtl"];

export const NUMERAL_KEYS: readonly DemoNumerals[] = [
  "default",
  "latn",
  "arab",
  "arabext",
  "thai",
  "deva",
  "hanidec"
];

export interface DemoIntlSettings {
  locale: DemoLocaleKey;
  calendar: CalendarSystem;
  dir: DemoDirection;
  numerals: DemoNumerals;
  weekNumbers: boolean;
}

export const DEFAULT_INTL_SETTINGS: DemoIntlSettings = {
  locale: "auto",
  calendar: "gregory",
  dir: "auto",
  numerals: "default",
  weekNumbers: false
};

export type DemoPresetId =
  | "default"
  | "arabic"
  | "persian"
  | "japanese"
  | "thai"
  | "dangi"
  | "german";

export const INTL_PRESETS: readonly {
  id: DemoPresetId;
  settings: DemoIntlSettings;
}[] = [
  { id: "default", settings: DEFAULT_INTL_SETTINGS },
  {
    id: "arabic",
    settings: {
      ...DEFAULT_INTL_SETTINGS,
      locale: "arSA",
      calendar: "islamic-umalqura",
      numerals: "arab"
    }
  },
  {
    id: "persian",
    settings: {
      ...DEFAULT_INTL_SETTINGS,
      locale: "faIR",
      calendar: "persian",
      numerals: "arabext"
    }
  },
  {
    id: "japanese",
    settings: {
      ...DEFAULT_INTL_SETTINGS,
      locale: "ja",
      calendar: "japanese"
    }
  },
  {
    id: "thai",
    settings: {
      ...DEFAULT_INTL_SETTINGS,
      locale: "th",
      calendar: "buddhist",
      numerals: "thai"
    }
  },
  {
    id: "dangi",
    settings: { ...DEFAULT_INTL_SETTINGS, locale: "ko", calendar: "dangi" }
  },
  {
    id: "german",
    settings: { ...DEFAULT_INTL_SETTINGS, locale: "de", weekNumbers: true }
  }
];

export function isSameIntlSettings(
  left: DemoIntlSettings,
  right: DemoIntlSettings
): boolean {
  return (
    left.locale === right.locale &&
    left.calendar === right.calendar &&
    left.dir === right.dir &&
    left.numerals === right.numerals &&
    left.weekNumbers === right.weekNumbers
  );
}
