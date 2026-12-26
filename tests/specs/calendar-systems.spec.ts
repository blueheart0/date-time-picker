import { addDays } from "date-fns";
import { createLocalDate } from "../../src/lib/date-construction";
import { arSA, de, enUS, faIR, ja, ko, th } from "date-fns/locale";
import { describe, expect, it } from "vitest";
import {
  formatDateTimeDisplay,
  parseTimeSegmentInput
} from "../../src/lib/date-time";
import {
  buildCalendarLocaleTag,
  createCalendarDateLibOverrides,
  createCalendarFormatters,
  getCalendarDateParts,
  getCalendarDaysInMonth,
  getCalendarMonthNumber,
  getCalendarMonthsInYear,
  getLocaleDateSegmentOrder,
  getLocaleDefaultCalendar,
  getLocaleDefaultNumerals,
  getLocaleDirection,
  getLocaleWeekendDays,
  normalizeLocalizedDigits,
  setCalendarDatePart,
  stepCalendarDatePart,
  type CalendarSystem
} from "../../src/lib/calendar-systems";

describe("locale helpers", () => {
  it("resolves direction, weekend, calendar and segment order", () => {
    expect(getLocaleDirection("ar-EG")).toBe("rtl");
    expect(getLocaleDirection("ku-Arab")).toBe("rtl");
    expect(getLocaleDirection("ku")).toBe("ltr");
    expect(getLocaleDirection("ko")).toBe("ltr");
    expect(getLocaleWeekendDays("ar-SA")).toEqual([5, 6]);
    expect(getLocaleWeekendDays("ar-MA")).toEqual([0, 6]);
    expect(getLocaleWeekendDays("fa-IR")).toEqual([5]);
    expect(getLocaleDefaultCalendar("ar-SA")).toBe("islamic-umalqura");
    expect(getLocaleDefaultCalendar("th")).toBe("buddhist");
    expect(getLocaleDateSegmentOrder("ko")).toBe("ymd");
    expect(getLocaleDateSegmentOrder("en-US")).toBe("mdy");
    expect(getLocaleDateSegmentOrder("de")).toBe("dmy");
  });

  it("replaces existing unicode extensions", () => {
    expect(
      buildCalendarLocaleTag("th-TH-u-ca-buddhist", "gregory", "thai")
    ).toBe("th-TH-u-ca-gregory-nu-thai");
  });
});

describe("getLocaleDirection", () => {
  it.each([
    ["he", "rtl"],
    ["iw-IL", "rtl"],
    ["fa-IR", "rtl"],
    ["ur", "rtl"],
    ["az-Arab", "rtl"],
    ["fa-Latn", "ltr"],
    ["en-US", "ltr"],
    ["", "ltr"]
  ])("%s is %s", (tag, direction) => {
    expect(getLocaleDirection(tag)).toBe(direction);
  });

  it("accepts locale objects and missing input", () => {
    expect(getLocaleDirection(arSA)).toBe("rtl");
    expect(getLocaleDirection({ code: "he" })).toBe("rtl");
    expect(getLocaleDirection({})).toBe("ltr");
    expect(getLocaleDirection(undefined)).toBe("ltr");
  });
});

describe("getLocaleWeekendDays", () => {
  it.each([
    ["ar-SA", [5, 6]],
    ["ar-MA", [0, 6]],
    ["he", [5, 6]],
    ["fa", [5]],
    ["ko", [0, 6]],
    ["ar-AE", [0, 6]],
    ["ar-DZ", [5, 6]],
    ["ar-LB", [0, 6]],
    ["fa-IR", [5]],
    ["he-IL", [5, 6]]
  ])("%s", (tag, days) => {
    expect(getLocaleWeekendDays(tag)).toEqual(days);
  });

  it("falls back for missing and malformed codes", () => {
    expect(getLocaleWeekendDays(undefined)).toEqual([0, 6]);
    expect(getLocaleWeekendDays("!!!")).toEqual([0, 6]);
  });
});

describe("getLocaleDefaultNumerals", () => {
  it.each([
    ["ar-SA", "arab"],
    ["ar-EG", "arab"],
    ["ar-MA", "latn"],
    ["ar-AE", "latn"],
    ["ar-DZ", "latn"],
    ["fa-IR", "arabext"],
    ["ko", "latn"]
  ])("%s uses %s", (tag, numerals) => {
    expect(getLocaleDefaultNumerals(tag)).toBe(numerals);
  });

  it("falls back to Latin digits without a usable code", () => {
    expect(getLocaleDefaultNumerals(undefined)).toBe("latn");
    expect(getLocaleDefaultNumerals("!!!")).toBe("latn");
  });
});

describe("localized digit input", () => {
  it.each([
    ["١٢٣٤٥٦٧٨٩٠", "1234567890"],
    ["۱۴۰۵", "1405"],
    ["๒๕๖๙", "2569"],
    ["२०२६", "2026"],
    ["２０２６", "2026"],
    ["a١-۲ 3:๔", "a1-2 3:4"]
  ])("normalizes %s", (input, output) => {
    expect(normalizeLocalizedDigits(input)).toBe(output);
  });

  it("parses Arabic-Indic and Persian time segments", () => {
    expect(parseTimeSegmentInput("١٤", "hour", 24)).toBe(14);
    expect(parseTimeSegmentInput("٣٠", "minute", 24)).toBe(30);
    expect(parseTimeSegmentInput("۰۹", "hour", 12)).toBe(9);
  });
});

describe("getLocaleDefaultCalendar", () => {
  it.each([
    ["fa", "persian"],
    ["ar-SA", "islamic-umalqura"],
    ["ar-EG", "gregory"],
    ["he", "hebrew"],
    ["th", "buddhist"],
    ["ko", "gregory"]
  ])("%s defaults to %s", (tag, calendar) => {
    expect(getLocaleDefaultCalendar(tag)).toBe(calendar);
  });
});

describe("getLocaleDateSegmentOrder", () => {
  it.each([
    ["ko", "ymd"],
    ["en-US", "mdy"],
    ["de", "dmy"]
  ])("%s is %s", (tag, order) => {
    expect(getLocaleDateSegmentOrder(tag)).toBe(order);
  });

  it("falls back for missing, malformed and unsupported codes", () => {
    expect(getLocaleDateSegmentOrder(undefined)).toBe("ymd");
    expect(getLocaleDateSegmentOrder("")).toBe("ymd");
    // Malformed codes are read as en-US.
    expect(getLocaleDateSegmentOrder("!!!")).toBe("mdy");
    // Well-formed but unsupported codes use the static table.
    expect(getLocaleDateSegmentOrder("zz-ZZ")).toBe("dmy");
  });
});

describe("buildCalendarLocaleTag", () => {
  it("appends calendar and numeral extensions", () => {
    expect(buildCalendarLocaleTag("ko-KR")).toBe("ko-KR");
    expect(buildCalendarLocaleTag("en_US")).toBe("en-US");
    expect(buildCalendarLocaleTag("fa-IR", "persian", "arabext")).toBe(
      "fa-IR-u-ca-persian-nu-arabext"
    );
    expect(buildCalendarLocaleTag("en-US", undefined, "thai")).toBe(
      "en-US-u-nu-thai"
    );
  });

  it("strips duplicate extensions", () => {
    expect(
      buildCalendarLocaleTag(
        "ar-SA-u-ca-gregory-nu-latn",
        "islamic-umalqura"
      )
    ).toBe("ar-SA-u-ca-islamic-umalqura");
  });

  it("falls back to en-US for malformed codes", () => {
    expect(buildCalendarLocaleTag("!!!")).toBe("en-US");
    expect(buildCalendarLocaleTag("", "hebrew")).toBe("en-US-u-ca-hebrew");
  });
});

describe("createCalendarFormatters", () => {
  const sample = new Date(2026, 4, 15);

  it("keeps DayPicker defaults for plain Gregorian", () => {
    expect(createCalendarFormatters(undefined, "en-US")).toEqual({});
    expect(createCalendarFormatters("gregory", "en-US")).toEqual({});
  });

  it("formats Buddhist and ROC years", () => {
    const buddhist = createCalendarFormatters("buddhist", "en-US");
    expect(buddhist.formatCaption!(sample)).toContain("2569");
    expect(buddhist.formatYearDropdown!(sample)).toContain("2569");

    const roc = createCalendarFormatters("roc", "en-US");
    expect(roc.formatYearDropdown!(sample)).toContain("115");
  });

  it("shows both Japanese eras for the 2019 transition year", () => {
    const japanese = createCalendarFormatters("japanese", "en-US");
    const transition = japanese.formatYearDropdown!(new Date(2019, 0, 1));
    expect(transition).toContain("Heisei");
    expect(transition).toContain("Reiwa");
    expect(transition).toContain(" / ");

    const single = japanese.formatYearDropdown!(new Date(2026, 0, 1));
    expect(single).toContain("Reiwa");
    expect(single).not.toContain(" / ");
  });

  it.each([
    ["arab", "١٥"],
    ["thai", "๑๕"],
    ["hanidec", "一五"]
  ] as const)("renders %s numerals", (numerals, day) => {
    const formatters = createCalendarFormatters("gregory", "en-US", numerals);
    expect(formatters.formatDay!(sample)).toBe(day);
  });
});

describe.each([
  { calendar: "hebrew" as const, sample: new Date(2024, 4, 15), year: 5784 },
  { calendar: "chinese" as const, sample: new Date(2025, 4, 15), year: 2025 }
])("$calendar leap year $year", ({ calendar, sample, year }) => {
  const lib = createCalendarDateLibOverrides(calendar)!;
  const first = lib.startOfYear!(sample);
  const months = lib.eachMonthOfInterval!({
    start: first,
    end: lib.endOfYear!(sample)
  });

  it("lists 13 distinct contiguous months", () => {
    expect(lib.getYear!(sample)).toBe(year);
    expect(months).toHaveLength(13);
    const keys = months.map(
      month => getCalendarDateParts(month, calendar).monthKey
    );
    expect(new Set(keys).size).toBe(13);
    months.slice(1).forEach((month, index) => {
      const previous = months[index] ?? first;
      expect(addDays(lib.endOfMonth!(previous), 1).getDate()).toBe(
        month.getDate()
      );
    });
    expect(months.map(month => lib.getMonth!(month))).toEqual(
      Array.from({ length: 13 }, (_, index) => index)
    );
  });

  it("walks every month with addMonths without skipping", () => {
    months.forEach((month, index) => {
      expect(lib.addMonths!(first, index).getTime()).toBe(month.getTime());
      expect(lib.addMonths!(month, -index).getTime()).toBe(first.getTime());
    });
    expect(lib.getYear!(lib.addMonths!(first, 13))).toBe(year + 1);
  });
});

it("names both Adar months in a Hebrew leap year", () => {
  const lib = createCalendarDateLibOverrides("hebrew")!;
  const formatters = createCalendarFormatters("hebrew", "en-US");
  const sample = new Date(2024, 4, 15);
  const captions = lib.eachMonthOfInterval!({
    start: lib.startOfYear!(sample),
    end: lib.endOfYear!(sample)
  }).map(month => formatters.formatCaption!(month));
  expect(captions.some(caption => /Adar I\b/.test(caption))).toBe(true);
  expect(captions.some(caption => /Adar II\b/.test(caption))).toBe(true);
});

it("marks the leap sixth month of the Chinese year 2025", () => {
  const lib = createCalendarDateLibOverrides("chinese")!;
  const sample = new Date(2025, 4, 15);
  const sixthMonths = lib
    .eachMonthOfInterval!({
      start: lib.startOfYear!(sample),
      end: lib.endOfYear!(sample)
    })
    .filter(
      month => getCalendarDateParts(month, "chinese").monthNumber === 6
    );
  expect(sixthMonths).toHaveLength(2);
});

describe("formatDateTimeDisplay", () => {
  const sample = new Date(2026, 4, 15, 14, 30);

  it.each([
    ["buddhist", "2569"],
    ["japanese", "Reiwa"],
    ["persian", "1405"],
    ["islamic-umalqura", "1447"],
    ["hebrew", "5786"],
    ["roc", "115"],
    // ICU builds differ on how lunisolar years are written; check the day.
    ["chinese", "29"],
    ["dangi", "29"],
    ["indian", "1948"],
    ["ethiopic", "2018"],
    ["islamic-tbla", "1447"],
    ["islamic-rgsa", "1447"],
    ["coptic", "1742"]
  ] as const)("formats the %s calendar", (calendar, token) => {
    const text = formatDateTimeDisplay(sample, { locale: enUS, calendar });
    expect(text).toContain(token);
    expect(text).not.toBe(formatDateTimeDisplay(sample, { locale: enUS }));
  });

  it.each([
    ["arab", "٢٠٢٦"],
    ["thai", "๒๐๒๖"]
  ] as const)("formats %s numerals", (numerals, year) => {
    expect(
      formatDateTimeDisplay(sample, { locale: enUS, numerals })
    ).toContain(year);
  });

  it.each([
    ["ja", ja, /2026年5月15日/],
    ["de", de, /Mai.*2026/],
    ["ar", arSA, /مايو/],
    ["fa", faIR, /۲۰۲۶/],
    ["th", th, /2026/]
  ] as const)("localizes Gregorian output for %s", (_code, locale, pattern) => {
    expect(formatDateTimeDisplay(sample, { locale })).toMatch(pattern);
  });

  it("keeps the default Korean and English Gregorian output", () => {
    expect(formatDateTimeDisplay(sample)).toBe(
      "2026년 5월 15일 (금) 오후 02:30"
    );
    expect(formatDateTimeDisplay(sample, { locale: ko })).toBe(
      "2026년 5월 15일 (금) 오후 02:30"
    );
    expect(formatDateTimeDisplay(sample, { locale: enUS })).toBe(
      "May 15, 2026 (Fri) 02:30 PM"
    );
  });
});

const NON_GREGORIAN: CalendarSystem[] = [
  "persian",
  "islamic-umalqura",
  "islamic-civil",
  "hebrew",
  "chinese",
  "dangi",
  "indian",
  "ethiopic",
  "islamic-tbla",
  "islamic-rgsa",
  "coptic"
];

describe.each(NON_GREGORIAN)("%s DateLib overrides", calendar => {
  const lib = createCalendarDateLibOverrides(calendar)!;
  const sample = new Date(2026, 4, 15, 14, 30);

  it("walks contiguous months in both directions", () => {
    let cursor = lib.startOfMonth!(sample);
    for (let step = 0; step < 30; step += 1) {
      expect(getCalendarDateParts(cursor, calendar).day).toBe(1);
      const next = lib.startOfMonth!(addDays(lib.endOfMonth!(cursor), 1));
      expect(lib.addMonths!(cursor, 1).getTime()).toBe(next.getTime());
      expect(lib.addMonths!(next, -1).getTime()).toBe(cursor.getTime());
      expect(lib.differenceInCalendarMonths!(next, cursor)).toBe(1);
      cursor = next;
    }
  });

  it("round-trips month and year setters and keeps the time", () => {
    const month = lib.getMonth!(sample);
    const year = lib.getYear!(sample);
    expect(lib.setMonth!(sample, month).getTime()).toBe(sample.getTime());
    expect(lib.setYear!(sample, year).getTime()).toBe(sample.getTime());
    expect(lib.getYear!(lib.setYear!(sample, year + 7))).toBe(year + 7);
  });

  it("lists consecutive years for the dropdown", () => {
    const years = lib.eachYearOfInterval!({
      start: new Date(2000, 0, 1),
      end: new Date(2040, 0, 1)
    }).map(date => lib.getYear!(date));
    expect(years.length).toBeGreaterThan(38);
    years.slice(1).forEach((value, index) => {
      expect(value).toBe((years[index] ?? 0) + 1);
    });
  });
});

it("leaves Gregorian-aligned calendars to date-fns", () => {
  for (const calendar of [
    "gregory",
    "buddhist",
    "japanese",
    "roc"
  ] as const) {
    expect(createCalendarDateLibOverrides(calendar)).toBeUndefined();
  }
});

describe("calendar date segments", () => {
  // Use local dates with a nonzero value for every time component.
  const date = (year: number, month: number, day: number) =>
    new Date(year, month - 1, day, 14, 30, 45, 123);

  it.each([
    // Calendar, month name, Gregorian date, months in year, month number, days in month.
    ["persian", "Ordibehesht 1405", date(2026, 5, 15), 12, 2, 31],
    ["persian", "Esfand 1405", date(2027, 3, 20), 12, 12, 29],
    ["islamic-umalqura", "Dhu al-Qadah 1447", date(2026, 5, 15), 12, 11, 30],
    ["islamic-umalqura", "Dhu al-Hijjah 1447", date(2026, 6, 15), 12, 12, 29],
    ["buddhist", "February 2567", date(2024, 2, 29), 12, 2, 29],
    ["japanese", "February of Reiwa 6", date(2024, 2, 29), 12, 2, 29],
    ["roc", "February 113", date(2024, 2, 29), 12, 2, 29],
    ["hebrew", "Adar I 5784", date(2024, 3, 10), 13, 6, 30],
    ["hebrew", "Adar II 5784", date(2024, 3, 11), 13, 7, 29],
    ["hebrew", "Iyar 5785", date(2025, 5, 15), 12, 8, 29],
    ["ethiopic", "Pagume 2018", date(2026, 9, 10), 13, 13, 5],
    ["ethiopic", "Pagume 2019", date(2027, 9, 11), 13, 13, 6],
    ["gregory", "February 2025", date(2025, 2, 15), 12, 2, 28]
  ] as const)(
    "returns the %s month number and calendar bounds for %s",
    (calendar, _monthName, sample, monthsInYear, monthNumber, daysInMonth) => {
      expect(getCalendarMonthsInYear(sample, calendar), "months in year").toBe(monthsInYear);
      expect(getCalendarMonthNumber(sample, calendar), "month number").toBe(monthNumber);
      expect(getCalendarDaysInMonth(sample, calendar), "days in month").toBe(daysInMonth);
    }
  );

  it.each([
    ["persian", date(2025, 5, 15), 1405, date(2026, 5, 15)],
    ["islamic-umalqura", date(2026, 5, 15), 1448, date(2027, 5, 5)],
    ["buddhist", date(2024, 2, 29), 2568, date(2025, 2, 28)],
    ["japanese", date(2024, 2, 29), 7, date(2025, 2, 28)],
    ["roc", date(2024, 2, 29), 114, date(2025, 2, 28)],
    ["hebrew", date(2024, 5, 15), 5785, date(2025, 5, 5)],
    ["ethiopic", date(2027, 9, 11), 2018, date(2026, 9, 10)],
    ["gregory", date(2024, 2, 29), 2025, date(2025, 2, 28)]
  ] as const)(
    "sets and steps the %s year, clamping the day and preserving time",
    (calendar, sample, year, expected) => {
      const originalTime = sample.getTime();
      expect(setCalendarDatePart(sample, calendar, "year", year)).toEqual(expected);
      const delta = expected > sample ? 1 : -1;
      expect(stepCalendarDatePart(sample, calendar, "year", delta)).toEqual(expected);
      expect(sample.getTime()).toBe(originalTime);
    }
  );

  it.each([
    ["gregory", date(2024, 1, 31), 2, date(2024, 2, 29)],
    ["hebrew", date(2024, 3, 10), 7, date(2024, 4, 8)],
    ["ethiopic", date(2026, 9, 5), 13, date(2026, 9, 10)]
  ] as const)(
    "clamps the day when setting or stepping into a shorter %s month",
    (calendar, sample, month, expected) => {
      expect(setCalendarDatePart(sample, calendar, "month", month)).toEqual(expected);
      expect(stepCalendarDatePart(sample, calendar, "month", 1)).toEqual(expected);
    }
  );

  it.each([
    ["persian", date(2026, 5, 15), 26, date(2026, 5, 16)],
    ["islamic-umalqura", date(2026, 5, 15), 31, date(2026, 5, 17)],
    ["ethiopic", date(2026, 9, 10), 1, date(2026, 9, 6)],
    ["gregory", date(2025, 2, 15), 29, date(2025, 2, 28)]
  ] as const)(
    "sets the %s day within the current month and preserves time",
    (calendar, sample, day, expected) => {
      expect(setCalendarDatePart(sample, calendar, "day", day)).toEqual(expected);
    }
  );

  it.each([
    ["persian", date(2026, 4, 14), date(2027, 3, 16)],
    ["hebrew", date(2023, 9, 20), date(2024, 9, 8)],
    ["hebrew", date(2024, 10, 7), date(2025, 8, 29)],
    ["ethiopic", date(2025, 9, 15), date(2026, 9, 10)],
    ["gregory", date(2026, 1, 15), date(2026, 12, 15)]
  ] as const)(
    "wraps the %s month in both directions within the same year",
    (calendar, first, last) => {
      expect(stepCalendarDatePart(first, calendar, "month", -1)).toEqual(last);
      expect(stepCalendarDatePart(last, calendar, "month", 1)).toEqual(first);
    }
  );

  it.each([
    ["persian", date(2026, 3, 20), date(2026, 3, 21)],
    ["islamic-umalqura", date(2026, 5, 17), date(2026, 5, 18)],
    ["ethiopic", date(2026, 9, 10), date(2026, 9, 11)],
    ["gregory", date(2024, 2, 29), date(2024, 3, 1)]
  ] as const)(
    "steps the %s day across a month boundary and preserves time",
    (calendar, last, next) => {
      expect(stepCalendarDatePart(last, calendar, "day", 1)).toEqual(next);
      expect(stepCalendarDatePart(next, calendar, "day", -1)).toEqual(last);
    }
  );
});

describe("calendar boundary regressions", () => {
  it("computes Hebrew month differences across Gregorian years 0099 and 0100", () => {
    const lib = createCalendarDateLibOverrides("hebrew")!;
    const start = createLocalDate(99, 11, 15);
    const end = createLocalDate(100, 1, 15);
    const months = lib.eachMonthOfInterval!({ start, end });
    expect(months).toHaveLength(3);
    expect(lib.differenceInCalendarMonths!(end, start)).toBe(2);
    expect(lib.differenceInCalendarMonths!(start, end)).toBe(-2);
  });

  it("keeps Japanese year input and year steps within the active era", () => {
    const reiwa = new Date(2025, 0, 31, 14, 30);
    const heisei = new Date(2019, 3, 30, 14, 30);
    expect(setCalendarDatePart(reiwa, "japanese", "year", 0)).toEqual(reiwa);
    expect(setCalendarDatePart(reiwa, "japanese", "year", -1)).toEqual(reiwa);
    expect(setCalendarDatePart(reiwa, "japanese", "year", 1)).toEqual(new Date(2019, 4, 1, 14, 30));
    expect(setCalendarDatePart(heisei, "japanese", "year", 99)).toEqual(heisei);
    expect(stepCalendarDatePart(heisei, "japanese", "year", 1)).toEqual(heisei);
    const firstReiwa = new Date(2019, 4, 1, 14, 30);
    expect(stepCalendarDatePart(firstReiwa, "japanese", "year", -1)).toEqual(firstReiwa);
  });

  it.each([
    [new Date(2024, 1, 15, 14, 30), "Adar I"],
    [new Date(2024, 2, 15, 14, 30), "Adar II"]
  ])("maps %s (%s) to ordinary Adar when switching years", (sample, monthKey) => {
    const parts = getCalendarDateParts(sample, "hebrew");
    expect(parts).toMatchObject({ monthKey, monthNumber: 6 });
    for (const target of [
      setCalendarDatePart(sample, "hebrew", "year", 5785),
      stepCalendarDatePart(sample, "hebrew", "year", 1)
    ]) {
      expect(getCalendarDateParts(target, "hebrew")).toMatchObject({
        year: 5785, monthKey: "Adar", day: parts.day
      });
      expect(target.getHours()).toBe(14);
      expect(target.getMinutes()).toBe(30);
    }
  });

  it("keeps ROC year input and year steps positive in the active era", () => {
    const sample = new Date(1911, 9, 10);
    const earlier = new Date(1910, 9, 10);
    expect(getCalendarDateParts(sample, "roc")).toMatchObject({ era: "B.R.O.C.", year: 1 });
    expect(setCalendarDatePart(sample, "roc", "year", 2)).toEqual(earlier);
    expect(stepCalendarDatePart(sample, "roc", "year", 1)).toEqual(earlier);
    expect(stepCalendarDatePart(earlier, "roc", "year", -1)).toEqual(sample);
    expect(stepCalendarDatePart(sample, "roc", "year", -1)).toEqual(sample);
    expect(getCalendarDateParts(new Date(1912, 9, 10), "roc")).toMatchObject({ era: "Minguo", year: 1 });
  });

  it.each(["chinese", "dangi"] as const)("distinguishes leap month six in %s", calendar => {
    const regular = getCalendarDateParts(new Date(2025, 6, 1), calendar);
    const leap = getCalendarDateParts(new Date(2025, 6, 28), calendar);
    expect(regular).toMatchObject({ monthNumber: 6, isLeapMonth: false });
    expect(leap).toMatchObject({ monthNumber: 6, monthLabel: "Mo6bis", isLeapMonth: true });
    expect(leap.monthKey).not.toBe(regular.monthKey);
  });

  it("wraps Coptic segments within the year and navigates chronologically with addMonths", () => {
    const calendar = "coptic";
    const lib = createCalendarDateLibOverrides(calendar)!;
    const last = new Date(2026, 8, 10, 14, 30);
    const first = new Date(2025, 8, 15, 14, 30);
    expect(getCalendarMonthNumber(last, calendar)).toBe(13);
    expect(stepCalendarDatePart(last, calendar, "month", 1)).toEqual(first);
    expect(stepCalendarDatePart(first, calendar, "month", -1)).toEqual(last);
    expect(lib.addMonths!(last, 1)).toEqual(new Date(2026, 8, 15, 14, 30));
  });

  it("enumerates centuries of Chinese months and completes year intervals beyond 500 years", () => {
    const chinese = createCalendarDateLibOverrides("chinese")!;
    const start = new Date(1900, 0, 1);
    const end = new Date(2200, 11, 31);
    const months = chinese.eachMonthOfInterval!({ start, end });
    const last = chinese.startOfMonth!(end);
    expect(months.length).toBeGreaterThan(3700);
    expect(months.at(-1)).toEqual(last);
    expect(chinese.eachMonthOfInterval!({ start: end, end: start })).toEqual([...months].reverse());
    expect(chinese.addMonths!(chinese.startOfMonth!(start), months.length - 1)).toEqual(last);

    const persian = createCalendarDateLibOverrides("persian")!;
    const yearEnd = new Date(2450, 0, 1);
    const years = persian.eachYearOfInterval!({ start, end: yearEnd });
    expect(years).toHaveLength(551);
    expect(years.at(-1)).toEqual(persian.startOfYear!(yearEnd));
  });

  it("protects cached date parts and evicts old entries without dropping recent ones", () => {
    const oldestDate = new Date(1950, 0, 1);
    const recentDate = new Date(1950, 0, 2);
    const oldest = getCalendarDateParts(oldestDate, "gregory");
    const recent = getCalendarDateParts(recentDate, "gregory");
    expect(Reflect.set(recent, "day", 999)).toBe(false);
    expect(getCalendarDateParts(recentDate, "gregory").day).toBe(2);

    for (let day = 0; day < 20001; day += 1) {
      getCalendarDateParts(new Date(2000, 0, day + 1), "gregory");
      getCalendarDateParts(recentDate, "gregory");
    }
    expect(getCalendarDateParts(recentDate, "gregory")).toBe(recent);
    expect(getCalendarDateParts(oldestDate, "gregory")).not.toBe(oldest);
  });
});
