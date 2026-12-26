import { describeFeature, loadFeature } from "@amiceli/vitest-cucumber";
import { enUS, ko } from "date-fns/locale";
import { expect, it } from "vitest";
import { createLocalDate, createUtcDate } from "@/lib/date-construction";
import {
  clampDateTime,
  formatDateTimeDisplay,
  fromZonedWallDate,
  generateHourOptions,
  generateMinuteOptions,
  generateSecondOptions,
  getDisplayHour,
  getMeridiem,
  getTimeZoneShortName,
  isDateDisabled,
  isDateTimeDisabled,
  isHourDisabled,
  isKoreanLocale,
  isMeridiemDisabled,
  isMinuteDisabled,
  isTimeDisabled,
  isValidDate,
  mergeDatePreserveTime,
  normalizeDateTimeRange,
  normalizeMinuteStep,
  normalizeToGranularity,
  normalizeToMinute,
  padTwoDigits,
  parseTimeSegmentInput,
  setHourInCycle,
  setMinutesValue,
  setSecondsValue,
  stepTimeSegment,
  toggleMeridiem,
  toZonedWallDate
} from "@/lib/date-time";

const feature = await loadFeature("tests/features/date-time-domain.feature");

describeFeature(feature, ({ Scenario }) => {
  Scenario("Meridiem and display hour boundary mapping", ({ Given, Then }) => {
    const cases = [
      { date: new Date(2026, 4, 15, 0, 0), meridiem: "AM" as const, hour12: 12, hour24: 0 },
      { date: new Date(2026, 4, 15, 1, 10), meridiem: "AM" as const, hour12: 1, hour24: 1 },
      { date: new Date(2026, 4, 15, 11, 59), meridiem: "AM" as const, hour12: 11, hour24: 11 },
      { date: new Date(2026, 4, 15, 12, 0), meridiem: "PM" as const, hour12: 12, hour24: 12 },
      { date: new Date(2026, 4, 15, 12, 1), meridiem: "PM" as const, hour12: 12, hour24: 12 },
      { date: new Date(2026, 4, 15, 13, 30), meridiem: "PM" as const, hour12: 1, hour24: 13 },
      { date: new Date(2026, 4, 15, 23, 59), meridiem: "PM" as const, hour12: 11, hour24: 23 }
    ];

    Given("boundary timestamps from midnight to late night", () => {
      expect(cases.length).toBe(7);
    });

    Then("each timestamp reports the expected meridiem and 12h/24h display hour", () => {
      for (const item of cases) {
        expect(getMeridiem(item.date)).toBe(item.meridiem);
        expect(getDisplayHour(item.date, 12)).toBe(item.hour12);
        expect(getDisplayHour(item.date, 24)).toBe(item.hour24);
      }
      expect(padTwoDigits(0)).toBe("00");
      expect(padTwoDigits(7)).toBe("07");
      expect(padTwoDigits(12)).toBe("12");
    });
  });

  Scenario("Setting hours in 12-hour and 24-hour cycles with clamping", ({ Given, When, Then }) => {
    const base = new Date(2026, 4, 15, 10, 25, 47, 500);

    Given("a base timestamp of 2026-05-15 10:25:47", () => {
      expect(base.getHours()).toBe(10);
    });

    When("I set hour values across 12-hour and 24-hour cycles including out-of-range inputs", () => {
      expect(base.getMinutes()).toBe(25);
    });

    Then("the resulting hours and normalized seconds match expectations", () => {
      const results = {
        am12: setHourInCycle(base, 12, 12, "AM"),
        am5: setHourInCycle(base, 5, 12, "AM"),
        pm12: setHourInCycle(base, 12, 12, "PM"),
        pm3: setHourInCycle(base, 3, 12, "PM"),
        defaultMeridiem: setHourInCycle(new Date(2026, 4, 15, 15, 25), 4, 12),
        clampLow12: setHourInCycle(base, 0, 12, "AM"),
        clampHigh12: setHourInCycle(base, 15, 12, "PM"),
        h24Zero: setHourInCycle(base, 0, 24),
        h24Max: setHourInCycle(base, 23, 24),
        clampLow24: setHourInCycle(base, -5, 24),
        clampHigh24: setHourInCycle(base, 30, 24),
        minLow: setMinutesValue(base, -10),
        minHigh: setMinutesValue(base, 75),
        minTrunc: setMinutesValue(base, 42.9)
      };

      expect(results.am12.getHours()).toBe(0);
      expect(results.am5.getHours()).toBe(5);
      expect(results.pm12.getHours()).toBe(12);
      expect(results.pm3.getHours()).toBe(15);
      expect(results.pm3.getDate()).toBe(15);
      expect(results.defaultMeridiem.getHours()).toBe(16);
      expect(results.clampLow12.getHours()).toBe(1);
      expect(results.clampHigh12.getHours()).toBe(12);
      expect(results.h24Zero.getHours()).toBe(0);
      expect(results.h24Max.getHours()).toBe(23);
      expect(results.clampLow24.getHours()).toBe(0);
      expect(results.clampHigh24.getHours()).toBe(23);
      expect(results.minLow.getMinutes()).toBe(0);
      expect(results.minHigh.getMinutes()).toBe(59);
      expect(results.minTrunc.getMinutes()).toBe(42);
      for (const value of Object.values(results)) {
        expect(value.getSeconds()).toBe(0);
        expect(value.getMilliseconds()).toBe(0);
      }
      const normalized = normalizeToMinute(base);
      expect(normalized.getSeconds()).toBe(0);
      expect(normalized.getMilliseconds()).toBe(0);
    });
  });

  Scenario("Toggling meridiem preserves the date and flips 12-hour blocks", ({ Given, When, Then }) => {
    const amDate = new Date(2026, 4, 15, 0, 15, 30);
    const pmDate = new Date(2026, 4, 15, 12, 45, 20);

    Given("AM and PM timestamps on 2026-05-15", () => {
      expect(amDate.getDate()).toBe(15);
    });

    When("I toggle between AM and PM including idempotent toggles", () => {
      expect(pmDate.getDate()).toBe(15);
    });

    Then("the hour shifts by 12 only when switching meridiem", () => {
      const switchedToPm = toggleMeridiem(amDate, "PM");
      const switchedToAm = toggleMeridiem(pmDate, "AM");
      const keptAm = toggleMeridiem(amDate, "AM");
      const keptPm = toggleMeridiem(pmDate, "PM");

      expect(switchedToPm.getHours()).toBe(12);
      expect(switchedToPm.getDate()).toBe(15);
      expect(switchedToPm.getSeconds()).toBe(0);
      expect(switchedToAm.getHours()).toBe(0);
      expect(switchedToAm.getDate()).toBe(15);
      expect(keptAm.getHours()).toBe(0);
      expect(keptPm.getHours()).toBe(12);
    });
  });

  Scenario("Merging selected calendar date preserves time across leap years", ({ Given, When, Then }) => {
    const source = new Date(2024, 1, 29, 14, 35, 59, 999);
    const targetDay = new Date(2025, 2, 15, 0, 0);

    Given("a leap day time source 2024-02-29 14:35:59", () => {
      expect(source.getDate()).toBe(29);
    });

    When("I merge it with target day 2025-03-15", () => {
      expect(targetDay.getDate()).toBe(15);
    });

    Then("the result is 2025-03-15 14:35:00", () => {
      const merged = mergeDatePreserveTime(targetDay, source);
      expect(merged.getFullYear()).toBe(2025);
      expect(merged.getMonth()).toBe(2);
      expect(merged.getDate()).toBe(15);
      expect(merged.getHours()).toBe(14);
      expect(merged.getMinutes()).toBe(35);
      expect(merged.getSeconds()).toBe(0);
      expect(merged.getMilliseconds()).toBe(0);
    });
  });

  Scenario("Parsing numeric keyboard input validates cycle ranges", ({ Given, When, Then }) => {
    const inputs: Array<{
      raw: string;
      segment: "hour" | "minute";
      cycle: 12 | 24;
      expected: number | null;
    }> = [
      { raw: " 1 ", segment: "hour", cycle: 12, expected: 1 },
      { raw: "12", segment: "hour", cycle: 12, expected: 12 },
      { raw: "0", segment: "hour", cycle: 12, expected: null },
      { raw: "13", segment: "hour", cycle: 12, expected: null },
      { raw: "0", segment: "hour", cycle: 24, expected: 0 },
      { raw: "23", segment: "hour", cycle: 24, expected: 23 },
      { raw: "-1", segment: "hour", cycle: 24, expected: null },
      { raw: "24", segment: "hour", cycle: 24, expected: null },
      { raw: "0", segment: "minute", cycle: 12, expected: 0 },
      { raw: "59", segment: "minute", cycle: 12, expected: 59 },
      { raw: "60", segment: "minute", cycle: 12, expected: null },
      { raw: "", segment: "minute", cycle: 12, expected: null },
      { raw: "1a", segment: "hour", cycle: 24, expected: null },
      { raw: "a1", segment: "hour", cycle: 24, expected: null },
      { raw: "1a2", segment: "hour", cycle: 24, expected: null }
    ];

    Given("raw text inputs for hour and minute segments", () => {
      expect(inputs.length).toBe(15);
    });

    When("I parse them with 12-hour and 24-hour rules", () => {
      expect(inputs[0]?.raw.trim()).toBe("1");
    });

    Then("valid boundaries return numbers and invalid inputs return null", () => {
      for (const item of inputs) {
        expect(parseTimeSegmentInput(item.raw, item.segment, item.cycle)).toBe(
          item.expected
        );
      }
    });
  });

  Scenario("Stepping hour and minute segments wraps within valid bounds", ({ Given, When, Then }) => {
    const lateHour = new Date(2026, 4, 15, 23, 10, 40);
    const zeroHour = new Date(2026, 4, 15, 0, 10, 40);
    const highMinute = new Date(2026, 4, 15, 10, 55, 40);
    const zeroMinute = new Date(2026, 4, 15, 10, 0, 40);

    Given("edge timestamps for hours and minutes", () => {
      expect(lateHour.getHours()).toBe(23);
    });

    When("I step them up and down with a minute step of 5", () => {
      expect(zeroHour.getHours()).toBe(0);
    });

    Then("hours wrap around 24 and minutes wrap around 60", () => {
      const hourUpWrap = stepTimeSegment(lateHour, "hour", 1);
      const hourDownWrap = stepTimeSegment(zeroHour, "hour", -1);
      const minUpWrap = stepTimeSegment(highMinute, "minute", 1, 5);
      const minDownWrap = stepTimeSegment(zeroMinute, "minute", -1, 5);
      const minDefaultStep = stepTimeSegment(zeroMinute, "minute", 1);

      expect(hourUpWrap.getHours()).toBe(0);
      expect(hourUpWrap.getDate()).toBe(15);
      expect(hourDownWrap.getHours()).toBe(23);
      expect(hourDownWrap.getDate()).toBe(15);
      expect(minUpWrap.getMinutes()).toBe(0);
      expect(minUpWrap.getHours()).toBe(10);
      expect(minDownWrap.getMinutes()).toBe(55);
      expect(minDownWrap.getHours()).toBe(10);
      expect(minDefaultStep.getMinutes()).toBe(1);
    });
  });

  Scenario("Generating hour and minute options normalizes invalid steps", ({ When, Then }) => {
    When("I generate hour options and minute options with various steps", () => {
      expect(true).toBe(true);
    });

    Then("the option lists match expected ranges and step fallbacks", () => {
      const hours12 = generateHourOptions(12);
      const hours24 = generateHourOptions(24);
      const minsDefault = generateMinuteOptions();
      const mins5 = generateMinuteOptions(5);
      const mins30 = generateMinuteOptions(30);
      const minsInvalidZero = generateMinuteOptions(0);
      const minsInvalidHigh = generateMinuteOptions(31);
      const minsInvalidFloat = generateMinuteOptions(1.5);

      expect(hours12).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
      expect(hours24).toHaveLength(24);
      expect(hours24[0]).toBe(0);
      expect(hours24[23]).toBe(23);
      expect(minsDefault).toHaveLength(60);
      expect(mins5).toEqual([0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]);
      expect(mins30).toEqual([0, 30]);
      expect(minsInvalidZero).toHaveLength(60);
      expect(minsInvalidHigh).toHaveLength(60);
      expect(minsInvalidFloat).toHaveLength(60);
      expect(normalizeMinuteStep(1)).toBe(1);
      expect(normalizeMinuteStep(30)).toBe(30);
      expect(normalizeMinuteStep(0)).toBe(1);
      expect(normalizeMinuteStep(31)).toBe(1);
    });
  });

  Scenario("Clamping date-times and checking disabled dates respect boundaries", ({ Given, When, Then }) => {
    const minDate = new Date(2026, 4, 10, 9, 0, 45);
    const maxDate = new Date(2026, 4, 20, 18, 0, 30);
    const disabledFn = (d: Date) => d.getDate() === 15;

    Given("min and max boundaries and a custom disabledDate callback", () => {
      expect(minDate.getDate()).toBe(10);
    });

    When("I clamp timestamps and evaluate disabled days", () => {
      expect(maxDate.getDate()).toBe(20);
    });

    Then("dates outside the range are clamped or disabled accurately", () => {
      const below = clampDateTime(new Date(2026, 4, 10, 8, 59), minDate, maxDate);
      const exactMin = clampDateTime(new Date(2026, 4, 10, 9, 0, 50), minDate, maxDate);
      const middle = clampDateTime(new Date(2026, 4, 15, 12, 30, 20), minDate, maxDate);
      const exactMax = clampDateTime(new Date(2026, 4, 20, 18, 0, 10), minDate, maxDate);
      const above = clampDateTime(new Date(2026, 4, 20, 18, 1), minDate, maxDate);
      const unbounded = clampDateTime(new Date(2026, 0, 1, 0, 0, 15));

      expect(below.getTime()).toBe(new Date(2026, 4, 10, 9, 0, 0, 0).getTime());
      expect(exactMin.getTime()).toBe(new Date(2026, 4, 10, 9, 0, 0, 0).getTime());
      expect(middle.getTime()).toBe(new Date(2026, 4, 15, 12, 30, 0, 0).getTime());
      expect(exactMax.getTime()).toBe(new Date(2026, 4, 20, 18, 0, 0, 0).getTime());
      expect(above.getTime()).toBe(new Date(2026, 4, 20, 18, 0, 0, 0).getTime());
      expect(unbounded.getSeconds()).toBe(0);

      expect(isDateDisabled(new Date(2026, 4, 9, 23, 59), minDate, maxDate, disabledFn)).toBe(true);
      expect(isDateDisabled(new Date(2026, 4, 10, 0, 0), minDate, maxDate, disabledFn)).toBe(false);
      expect(isDateDisabled(new Date(2026, 4, 15, 10, 0), minDate, maxDate, disabledFn)).toBe(true);
      expect(isDateDisabled(new Date(2026, 4, 16, 10, 0), minDate, maxDate, disabledFn)).toBe(false);
      expect(isDateDisabled(new Date(2026, 4, 20, 23, 59), minDate, maxDate, disabledFn)).toBe(false);
      expect(isDateDisabled(new Date(2026, 4, 21, 0, 0), minDate, maxDate, disabledFn)).toBe(true);
      expect(isDateDisabled(new Date(2026, 4, 15, 10, 0), minDate, maxDate)).toBe(false);
    });
  });

  Scenario("Formatting display text supports 12h, 24h, and custom formats", ({ Given, When, Then }) => {
    const target = new Date(2026, 4, 15, 14, 5, 30);

    Given("a timestamp 2026-05-15 14:05:30", () => {
      expect(target.getHours()).toBe(14);
    });

    When("I format it with default 12h, 24h, and custom format strings", () => {
      expect(target.getMinutes()).toBe(5);
    });

    Then("the formatted outputs match the expected locale strings", () => {
      const formatted12 = formatDateTimeDisplay(target);
      const formatted24 = formatDateTimeDisplay(target, { hourCycle: 24 });
      const formattedEn12 = formatDateTimeDisplay(target, { locale: enUS });
      const formattedEn24 = formatDateTimeDisplay(target, {
        locale: enUS,
        hourCycle: 24
      });
      const formattedCustom = formatDateTimeDisplay(target, {
        locale: enUS,
        formatStr: "yyyy-MM-dd HH:mm"
      });

      expect(formatted12).toContain("2026년 5월 15일");
      expect(formatted12).toContain("오후 02:05");
      expect(formatted24).toContain("2026년 5월 15일");
      expect(formatted24).toContain("14:05");
      expect(formattedEn12).toBe("May 15, 2026 (Fri) 02:05 PM");
      expect(formattedEn24).toBe("May 15, 2026 (Fri) 14:05");
      expect(formattedCustom).toBe("2026-05-15 14:05");
    });
  });

  Scenario("Time constraint helpers disable invalid minutes, hours, and meridiem", ({ Given, When, Then }) => {
    const baseDate = new Date(2026, 4, 15, 14, 0, 0, 0);
    const minDate = new Date(2026, 4, 15, 12, 30, 45);
    const maxDate = new Date(2026, 4, 15, 14, 45, 20);
    const disabledLunch = (d: Date) => d.getHours() === 13;

    Given("boundary times and a custom disabledTime callback on 2026-05-15", () => {
      expect(baseDate.getHours()).toBe(14);
    });

    When("I evaluate minute, hour, and meridiem availability with a 15-minute step", () => {
      expect(minDate.getMinutes()).toBe(30);
    });

    Then("times outside bounds or blocked by disabledTime are reported as disabled", () => {
      const opts = { minDate, maxDate, disabledTime: disabledLunch };

      expect(isTimeDisabled(new Date(2026, 4, 15, 12, 29, 59), opts)).toBe(true);
      expect(isTimeDisabled(new Date(2026, 4, 15, 12, 30, 0), opts)).toBe(false);
      expect(isTimeDisabled(new Date(2026, 4, 15, 13, 0, 0), opts)).toBe(true);
      expect(isTimeDisabled(new Date(2026, 4, 15, 14, 45, 59), opts)).toBe(false);
      expect(isTimeDisabled(new Date(2026, 4, 15, 14, 46, 0), opts)).toBe(true);
      expect(isTimeDisabled(new Date(2026, 4, 15, 9, 0, 0))).toBe(false);

      expect(isMinuteDisabled(new Date(2026, 4, 15, 12, 0), 29, opts)).toBe(true);
      expect(isMinuteDisabled(new Date(2026, 4, 15, 12, 0), 30, opts)).toBe(false);
      expect(isMinuteDisabled(new Date(2026, 4, 15, 14, 0), 45, opts)).toBe(false);
      expect(isMinuteDisabled(new Date(2026, 4, 15, 14, 0), 46, opts)).toBe(true);

      const stepOpts = { ...opts, minuteStep: 15 };
      expect(isHourDisabled(baseDate, 11, 12, "AM", stepOpts)).toBe(true);
      expect(isHourDisabled(baseDate, 12, 12, "PM", stepOpts)).toBe(false);
      expect(isHourDisabled(baseDate, 1, 12, "PM", stepOpts)).toBe(true);
      expect(isHourDisabled(baseDate, 2, 12, "PM", stepOpts)).toBe(false);
      expect(isHourDisabled(baseDate, 3, 12, "PM", stepOpts)).toBe(true);
      expect(isHourDisabled(baseDate, 14, 24, "PM", stepOpts)).toBe(false);
      expect(isHourDisabled(baseDate, 15, 24, "PM", stepOpts)).toBe(true);

      expect(isMeridiemDisabled(baseDate, "AM", stepOpts)).toBe(true);
      expect(isMeridiemDisabled(baseDate, "PM", stepOpts)).toBe(false);
      expect(
        isMeridiemDisabled(baseDate, "PM", {
          maxDate: new Date(2026, 4, 15, 11, 59)
        })
      ).toBe(true);
      expect(
        isMeridiemDisabled(baseDate, "AM", {
          maxDate: new Date(2026, 4, 15, 11, 59)
        })
      ).toBe(false);
    });
  });

  Scenario("Granularity normalization, seconds stepping, validity guard, range swap, and timezone conversion", ({ Given, When, Then }) => {
    const utcDate = new Date("2026-05-15T05:30:45Z");
    const invalidDate = new Date("invalid");

    Given("UTC timestamp 2026-05-15T05:30:45Z and invalid Date values", () => {
      expect(isValidDate(utcDate)).toBe(true);
      expect(isValidDate(invalidDate)).toBe(false);
      expect(isValidDate(null)).toBe(false);
    });

    When("I normalize by granularity, step seconds, normalize ranges, and convert to Asia/Seoul timezone", () => {
      expect(generateSecondOptions(15)).toEqual([0, 15, 30, 45]);
    });

    Then("all outputs match expected wall-clock times, ranges, and formatted strings", () => {
      const sample = new Date(2026, 4, 15, 14, 30, 45, 500);
      expect(normalizeToGranularity(sample, "day").getHours()).toBe(0);
      expect(normalizeToGranularity(sample, "hour").getMinutes()).toBe(0);
      expect(normalizeToGranularity(sample, "minute").getSeconds()).toBe(0);
      expect(normalizeToGranularity(sample, "second").getSeconds()).toBe(45);

      expect(setSecondsValue(sample, 75).getSeconds()).toBe(59);
      expect(setSecondsValue(sample, -5).getSeconds()).toBe(0);
      expect(parseTimeSegmentInput("45", "second", 24)).toBe(45);
      expect(parseTimeSegmentInput("60", "second", 24)).toBeNull();
      expect(stepTimeSegment(sample, "second", 1, 20).getSeconds()).toBe(5);
      expect(stepTimeSegment(sample, "second", -1, 20).getSeconds()).toBe(25);
      expect(stepTimeSegment(sample, "second", -1, 50).getSeconds()).toBe(44);
      expect(mergeDatePreserveTime(new Date(2026, 4, 20), sample, true).getSeconds()).toBe(45);
      expect(setHourInCycle(sample, 10, 24, undefined, true).getSeconds()).toBe(45);
      expect(setMinutesValue(sample, 12, true).getSeconds()).toBe(45);
      expect(toggleMeridiem(sample, "AM", true).getSeconds()).toBe(45);

      const start = new Date(2026, 4, 18, 10, 0);
      const end = new Date(2026, 4, 15, 9, 0);
      const swapped = normalizeDateTimeRange({ from: start, to: end });
      expect(swapped.from?.getTime()).toBe(end.getTime());
      expect(swapped.to?.getTime()).toBe(start.getTime());
      expect(normalizeDateTimeRange({ from: invalidDate, to: end })).toEqual({
        from: null,
        to: end
      });

      const seoulWall = toZonedWallDate(utcDate, "Asia/Seoul");
      expect(seoulWall.getFullYear()).toBe(2026);
      expect(seoulWall.getMonth()).toBe(4);
      expect(seoulWall.getDate()).toBe(15);
      expect(seoulWall.getHours()).toBe(14);
      expect(seoulWall.getMinutes()).toBe(30);
      expect(seoulWall.getSeconds()).toBe(45);
      expect(fromZonedWallDate(seoulWall, "Asia/Seoul").getTime()).toBe(utcDate.getTime());
      expect(getTimeZoneShortName(utcDate, "Asia/Seoul", enUS).length).toBeGreaterThan(0);
      expect(getTimeZoneShortName(utcDate, "Invalid/Zone", enUS)).toBe("");
      expect(toZonedWallDate(utcDate, "Invalid/Zone").getTime()).toBe(utcDate.getTime());
      expect(fromZonedWallDate(seoulWall, "Invalid/Zone").getTime()).toBe(seoulWall.getTime());

      expect(formatDateTimeDisplay(invalidDate)).toBe("");
      expect(formatDateTimeDisplay(sample, { locale: enUS, granularity: "day" })).toBe("May 15, 2026 (Fri)");
      expect(formatDateTimeDisplay(sample, { locale: enUS, granularity: "hour", hourCycle: 24 })).toBe("May 15, 2026 (Fri) 14h");
      expect(formatDateTimeDisplay(sample, { locale: enUS, granularity: "second", hourCycle: 24 })).toBe("May 15, 2026 (Fri) 14:30:45");
      expect(
        formatDateTimeDisplay(utcDate, {
          locale: enUS,
          hourCycle: 24,
          granularity: "minute",
          timeZone: "Asia/Seoul",
          showTimeZone: true
        })
      ).toContain("14:30 (");
    });
  });

  Scenario(
    "Locale detection, full granularity formatting matrix, DST conversion, and range preservation",
    ({ Given, When, Then }) => {
      const sample = new Date(2026, 4, 15, 14, 5, 45, 500);
      const utcWinter = new Date("2026-01-15T15:30:00Z");
      const utcSummer = new Date("2026-07-15T15:30:00Z");
      const utcMidnight = new Date("2026-05-15T00:00:00Z");

      Given("Korean and English locales with timestamps across standard and DST transitions", () => {
        expect(isKoreanLocale()).toBe(true);
        expect(isKoreanLocale(ko)).toBe(true);
        expect(isKoreanLocale({ ...ko, code: "ko-KR" })).toBe(true);
        expect(isKoreanLocale(enUS)).toBe(false);
        expect(isKoreanLocale({ ...enUS, code: "en-ko" })).toBe(false);
      });

      When("I format every granularity in 12-hour and 24-hour cycles and test edge timezone and range cases", () => {
        expect(sample.getSeconds()).toBe(45);
      });

      Then("all locale, formatting, stepping, timezone, and range edge cases behave accurately", () => {
        // Korean formatting across all granularities & hour cycles
        expect(formatDateTimeDisplay(sample, { locale: ko, granularity: "day" })).toBe(
          "2026년 5월 15일 (금)"
        );
        expect(
          formatDateTimeDisplay(sample, { locale: ko, granularity: "hour", hourCycle: 24 })
        ).toBe("2026년 5월 15일 (금) 14시");
        expect(
          formatDateTimeDisplay(sample, { locale: ko, granularity: "hour", hourCycle: 12 })
        ).toBe("2026년 5월 15일 (금) 오후 02시");
        expect(
          formatDateTimeDisplay(sample, { locale: ko, granularity: "second", hourCycle: 24 })
        ).toBe("2026년 5월 15일 (금) 14:05:45");
        expect(
          formatDateTimeDisplay(sample, { locale: ko, granularity: "second", hourCycle: 12 })
        ).toBe("2026년 5월 15일 (금) 오후 02:05:45");

        // English formatting for 12h hour & second granularities
        expect(
          formatDateTimeDisplay(sample, { locale: enUS, granularity: "hour", hourCycle: 12 })
        ).toBe("May 15, 2026 (Fri) 02 PM");
        expect(
          formatDateTimeDisplay(sample, { locale: enUS, granularity: "second", hourCycle: 12 })
        ).toBe("May 15, 2026 (Fri) 02:05:45 PM");

        // Timezone short name exact assertions (with & without locale)
        expect(getTimeZoneShortName(utcWinter, "UTC")).toBe("UTC");
        expect(getTimeZoneShortName(utcWinter, "UTC", enUS)).toBe("UTC");
        expect(getTimeZoneShortName(utcWinter, "Asia/Seoul", ko)).toMatch(/GMT\+9|KST/);
        expect(
          formatDateTimeDisplay(utcWinter, {
            locale: enUS,
            hourCycle: 24,
            timeZone: "UTC",
            showTimeZone: true
          })
        ).toBe("Jan 15, 2026 (Thu) 15:30 (UTC)");
        expect(
          formatDateTimeDisplay(utcWinter, {
            locale: enUS,
            formatStr: "yyyy-MM-dd HH:mm",
            timeZone: "Invalid/Zone",
            showTimeZone: true
          })
        ).not.toContain("(");

        // Midnight wall-clock in UTC and DST transitions in America/New_York
        const utcWallMidnight = toZonedWallDate(utcMidnight, "UTC");
        expect(utcWallMidnight.getHours()).toBe(0);
        expect(fromZonedWallDate(utcWallMidnight, "UTC").getTime()).toBe(utcMidnight.getTime());

        const nyWinterWall = toZonedWallDate(utcWinter, "America/New_York");
        expect(nyWinterWall.getHours()).toBe(10);
        expect(fromZonedWallDate(nyWinterWall, "America/New_York").getTime()).toBe(
          utcWinter.getTime()
        );

        const nySummerWall = toZonedWallDate(utcSummer, "America/New_York");
        expect(nySummerWall.getHours()).toBe(11);
        expect(fromZonedWallDate(nySummerWall, "America/New_York").getTime()).toBe(
          utcSummer.getTime()
        );

        // DST boundary wall date (2026-03-08 03:30 EDT = 2026-03-08T07:30:00Z, requires 2nd pass)
        const nySpringDstWall = new Date(2026, 2, 8, 3, 30, 0, 0);
        expect(fromZonedWallDate(nySpringDstWall, "America/New_York").toISOString()).toBe(
          "2026-03-08T07:30:00.000Z"
        );

        // stepTimeSegment preserveSeconds default vs explicit & second wrap without altering minutes
        const stepHourDefault = stepTimeSegment(sample, "hour", 1);
        expect(stepHourDefault.getHours()).toBe(15);
        expect(stepHourDefault.getSeconds()).toBe(0);

        const stepHourKeepSec = stepTimeSegment(sample, "hour", 1, 1, true);
        expect(stepHourKeepSec.getHours()).toBe(15);
        expect(stepHourKeepSec.getSeconds()).toBe(45);

        const stepMinuteDefault = stepTimeSegment(sample, "minute", 1, 5);
        expect(stepMinuteDefault.getMinutes()).toBe(10);
        expect(stepMinuteDefault.getSeconds()).toBe(0);

        const stepMinuteKeepSec = stepTimeSegment(sample, "minute", 1, 5, true);
        expect(stepMinuteKeepSec.getMinutes()).toBe(10);
        expect(stepMinuteKeepSec.getSeconds()).toBe(45);

        const lowSecond = new Date(2026, 4, 15, 14, 30, 5, 0);
        const wrappedBackSecond = stepTimeSegment(lowSecond, "second", -1, 20);
        expect(wrappedBackSecond.getHours()).toBe(14);
        expect(wrappedBackSecond.getMinutes()).toBe(30);
        expect(wrappedBackSecond.getSeconds()).toBe(45);

        // normalizeDateTimeRange already-ordered & equal timestamp identity preservation
        const earlier = new Date(2026, 4, 10, 9, 0);
        const later = new Date(2026, 4, 12, 18, 0);
        const ordered = normalizeDateTimeRange({ from: earlier, to: later });
        expect(ordered.from).toBe(earlier);
        expect(ordered.to).toBe(later);

        const sameA = new Date(2026, 4, 10, 9, 0);
        const sameB = new Date(2026, 4, 10, 9, 0);
        const equalRange = normalizeDateTimeRange({ from: sameA, to: sameB });
        expect(equalRange.from).toBe(sameA);
        expect(equalRange.to).toBe(sameB);
      });
    }
  );
});

it("preserves years 0–99 through construction, merging, normalization and UTC conversion", () => {
  const leapDay = createLocalDate(96, 1, 29);
  const merged = mergeDatePreserveTime(leapDay, new Date(2026, 0, 1, 13, 14, 15), true);
  expect([merged.getFullYear(), merged.getMonth(), merged.getDate(), merged.getHours(), merged.getSeconds()])
    .toEqual([96, 1, 29, 13, 15]);
  expect(normalizeToMinute(merged).getFullYear()).toBe(96);
  for (const year of [0, 96, 99]) {
    const instant = createUtcDate(year, 1, 28, 12);
    expect(toZonedWallDate(instant, "UTC").getFullYear()).toBe(year);
    expect(fromZonedWallDate(toZonedWallDate(instant, "UTC"), "UTC")).toEqual(instant);
  }
});

it("round-trips UTC even inside the Los Angeles spring gap", () => {
  // This test also runs with TZ=America/Los_Angeles.
  const instant = new Date("2026-03-08T02:30:00.123Z");
  const wall = toZonedWallDate(instant, "UTC");
  expect(wall.getHours()).toBe(2);
  expect(fromZonedWallDate(wall, "UTC")).toEqual(instant);
  expect(fromZonedWallDate(setMinutesValue(wall, 45), "UTC").toISOString())
    .toBe("2026-03-08T02:45:00.000Z");
});

it("moves nonexistent wall times forward by the offset change", () => {
  const newYork = "America/New_York";
  const wall = (iso: string) => toZonedWallDate(new Date(iso), "UTC");
  expect(fromZonedWallDate(wall("2026-03-08T02:30:00Z"), newYork).toISOString())
    .toBe("2026-03-08T07:30:00.000Z");
  const start = fromZonedWallDate(wall("2026-03-08T01:45:00Z"), newYork);
  const end = fromZonedWallDate(wall("2026-03-08T02:15:00Z"), newYork);
  expect(start.toISOString()).toBe("2026-03-08T06:45:00.000Z");
  expect(end.toISOString()).toBe("2026-03-08T07:15:00.000Z");
  expect(fromZonedWallDate(wall("2026-10-04T02:15:00Z"), "Australia/Lord_Howe").toISOString())
    .toBe("2026-10-03T15:45:00.000Z");
});

it("selects the earlier fold instant by default and respects a reference offset", () => {
  const zone = "America/New_York";
  const late = new Date("2026-11-01T06:30:00Z");
  const early = new Date("2026-11-01T05:30:00Z");
  const wall = toZonedWallDate(late, zone);
  expect(fromZonedWallDate(wall, zone)).toEqual(early);
  expect(fromZonedWallDate(wall, zone, late)).toEqual(late);
  expect(fromZonedWallDate(wall, zone, early)).toEqual(early);
});


it("compares time constraints by instant across a fall-back fold", () => {
  const timeZone = "America/New_York";
  const minDate = new Date("2026-11-01T05:45:00Z");
  const maxDate = new Date("2026-11-01T06:15:00Z");
  const options = { timeZone, minDate, maxDate };
  expect(isDateTimeDisabled(new Date("2026-11-01T06:10:00Z"), options)).toBe(false);
  expect(isDateTimeDisabled(new Date("2026-11-01T05:50:00Z"), options)).toBe(false);
  expect(isDateTimeDisabled(new Date("2026-11-01T05:30:00Z"), options)).toBe(true);
  expect(isDateTimeDisabled(new Date("2026-11-01T06:20:00Z"), options)).toBe(true);
});
