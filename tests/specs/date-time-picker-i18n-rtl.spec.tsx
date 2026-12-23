import { describeFeature, loadFeature } from "@amiceli/vitest-cucumber";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { arSA, de, enUS, faIR, ja, ko } from "date-fns/locale";
import { expect, vi } from "vitest";
import {
  DateTimeField,
  DateTimePicker,
  DateTimePickerPanel,
  DateTimeRangePicker
} from "@/components/date-time-picker";
import { buildCalendarLocaleTag } from "@/lib/calendar-systems";
import { formatDateTimeDisplay } from "@/lib/date-time";

// Some scenarios render several full calendars with Intl-backed month math.
vi.setConfig({ testTimeout: 30_000 });

const feature = await loadFeature(
  "tests/features/date-time-picker-i18n-rtl.feature"
);

const MIN_DATE = new Date(2025, 0, 1);
const MAX_DATE = new Date(2027, 11, 31, 23, 59);

function query(selector: string): HTMLElement {
  const element = document.querySelector<HTMLElement>(selector);
  expect(element, selector).not.toBeNull();
  return element!;
}

async function openPicker(user: ReturnType<typeof userEvent.setup>) {
  await user.click(query('[data-slot="date-time-picker-trigger"]'));
}

function expectLayerDirection(dir: "ltr" | "rtl") {
  for (const selector of [
    '[data-slot="date-time-picker"]',
    '[data-slot="popover-content"]',
    '[data-slot="date-time-picker-panel"]',
    '[data-slot="date-time-picker-calendar"] .rdp-root',
    '[data-slot="time-picker-panel"]'
  ]) {
    expect(query(selector), selector).toHaveAttribute("dir", dir);
  }
  // Time inputs always read hour:minute from left to right.
  expect(
    query('[data-slot="time-picker-inputs"] > div:first-child')
  ).toHaveAttribute("dir", "ltr");
}

function dayButtons(): HTMLButtonElement[] {
  return Array.from(
    document.querySelectorAll<HTMLButtonElement>("button[data-day]")
  );
}

function expectWeekend(days: readonly number[]) {
  const buttons = dayButtons();
  expect(buttons.length).toBeGreaterThanOrEqual(28);
  for (const button of buttons) {
    const [year = 0, month = 1, day = 1] = (button.dataset.day ?? "")
      .split("-")
      .map(Number);
    const weekday = new Date(year, month - 1, day).getDay();
    expect(button.getAttribute("data-weekend"), button.dataset.day).toBe(
      days.includes(weekday) ? "true" : null
    );
  }
}

function segmentLabels(container: HTMLElement): Array<string | null> {
  return Array.from(
    container.querySelectorAll(
      '[data-slot="date-time-field-segments"] input'
    )
  ).map(input => input.getAttribute("aria-label"));
}

describeFeature(feature, ({ Scenario }) => {
  Scenario(
    "Arabic and Persian locales switch to RTL automatically",
    ({ Given, When, Then }) => {
      const value = new Date(2026, 4, 15, 14, 30);
      const cases = [
        {
          locale: arSA,
          title: "اختيار التاريخ والوقت",
          confirm: "تأكيد",
          cancel: "إلغاء",
          hour: "ساعة"
        },
        {
          locale: faIR,
          title: "انتخاب تاریخ و زمان",
          confirm: "تأیید",
          cancel: "لغو",
          hour: "ساعت"
        }
      ];

      Given("popover DateTimePickers using the arSA and faIR locales", () => {
        expect(cases.map(item => item.locale.code)).toEqual([
          "ar-SA",
          "fa-IR"
        ]);
      });

      When("I open each picker", () => {
        expect(value.getHours()).toBe(14);
      });

      Then(
        "every layer is RTL with localized labels and LTR time inputs",
        async () => {
          const user = userEvent.setup();
          try {
            for (const item of cases) {
              cleanup();
              render(<DateTimePicker locale={item.locale} value={value} />);
              await openPicker(user);

              expectLayerDirection("rtl");
              expect(
                screen.getByRole("dialog", { name: item.title })
              ).toBeInTheDocument();
              expect(
                screen.getByRole("button", { name: item.confirm })
              ).toBeInTheDocument();
              expect(
                screen.getByRole("button", { name: item.cancel })
              ).toBeInTheDocument();
              expect(
                screen.getByRole("textbox", { name: item.hour })
              ).toBeInTheDocument();
            }
          } finally {
            cleanup();
          }
        }
      );
    }
  );

  Scenario(
    "An explicit dir prop overrides the locale direction",
    ({ Given, When, Then }) => {
      const value = new Date(2026, 4, 15, 14, 30);
      const cases = [
        { locale: enUS, dir: "rtl" as const, confirm: "Confirm" },
        { locale: arSA, dir: "ltr" as const, confirm: "تأكيد" }
      ];

      Given(
        "an enUS picker forced to RTL and an arSA picker forced to LTR",
        () => {
          expect(cases.map(item => item.dir)).toEqual(["rtl", "ltr"]);
        }
      );

      When("I open each overridden picker", () => {
        expect(value.getMinutes()).toBe(30);
      });

      Then(
        "every layer follows the dir prop while labels follow the locale",
        async () => {
          const user = userEvent.setup();
          try {
            for (const item of cases) {
              cleanup();
              render(
                <DateTimePicker
                  locale={item.locale}
                  dir={item.dir}
                  value={value}
                />
              );
              await openPicker(user);

              expectLayerDirection(item.dir);
              expect(
                screen.getByRole("button", { name: item.confirm })
              ).toBeInTheDocument();
            }
          } finally {
            cleanup();
          }
        }
      );
    }
  );

  Scenario(
    "Selecting a day in non-Gregorian calendars emits a JavaScript Date",
    ({ Given, When, Then }) => {
      const initialValue = new Date(2026, 4, 19, 14, 30);
      const expected = new Date(2026, 4, 20, 14, 30);
      const cases = [
        { calendar: "persian" as const, day: "30", year: "1405" },
        { calendar: "islamic-umalqura" as const, day: "3", year: "1447" },
        { calendar: "buddhist" as const, day: "20", year: "2569" },
        { calendar: "japanese" as const, day: "20", year: "Reiwa" },
        { calendar: "hebrew" as const, day: "4", year: "5786" },
        // ICU builds differ on how lunisolar years are written.
        { calendar: "dangi" as const, day: "4", year: "" }
      ];

      Given("inline panels for six non-Gregorian calendars", () => {
        expect(cases).toHaveLength(6);
      });

      When("I click 2026-05-20 in each panel", () => {
        expect(expected.getDate()).toBe(20);
      });

      Then(
        "onChange receives that date and the preview uses the active calendar",
        async () => {
          const user = userEvent.setup();
          try {
            for (const item of cases) {
              cleanup();
              const calls: Date[] = [];
              render(
                <DateTimePickerPanel
                  locale={enUS}
                  calendar={item.calendar}
                  value={initialValue}
                  minuteStep={30}
                  minDate={MIN_DATE}
                  maxDate={MAX_DATE}
                  onChange={next => calls.push(next)}
                />
              );

              const button = query('button[data-day="2026-05-20"]');
              expect(button.textContent, item.calendar).toBe(item.day);
              const fullDate = new Intl.DateTimeFormat(
                buildCalendarLocaleTag("en-US", item.calendar),
                { dateStyle: "full" }
              ).format(expected);
              expect(button.getAttribute("aria-label")).toContain(fullDate);

              await user.click(button);

              expect(calls, item.calendar).toHaveLength(1);
              expect(calls[0]).toBeInstanceOf(Date);
              expect(calls[0]?.getTime()).toBe(expected.getTime());
              expect(query('button[data-day="2026-05-20"]')).toHaveAttribute(
                "data-selected",
                "true"
              );

              const summary = screen.getByTestId("datetime-summary");
              expect(summary.textContent).toBe(
                formatDateTimeDisplay(expected, {
                  locale: enUS,
                  calendar: item.calendar
                })
              );
              expect(summary.textContent).toContain(item.year);
            }
          } finally {
            cleanup();
          }
        }
      );
    }
  );

  Scenario(
    "Weekend highlighting follows the locale and the weekendDays prop",
    ({ Given, When, Then }) => {
      const value = new Date(2026, 4, 15, 14, 30);
      const cases = [
        { locale: arSA, weekendDays: undefined, expected: [5, 6] },
        { locale: faIR, weekendDays: undefined, expected: [5] },
        { locale: enUS, weekendDays: [3], expected: [3] }
      ];

      Given("panels for arSA, faIR, and a custom Wednesday weekend", () => {
        expect(cases).toHaveLength(3);
      });

      When("the calendar renders", () => {
        expect(value.getDay()).toBe(5);
      });

      Then("only the expected weekdays are marked as weekend", () => {
        try {
          for (const item of cases) {
            cleanup();
            render(
              <DateTimePickerPanel
                locale={item.locale}
                weekendDays={item.weekendDays}
                value={value}
                granularity="day"
                minDate={MIN_DATE}
                maxDate={MAX_DATE}
              />
            );
            expectWeekend(item.expected);
          }
        } finally {
          cleanup();
        }
      });
    }
  );

  Scenario(
    "ISO week numbers are rendered in the panel calendar",
    ({ Given, When, Then }) => {
      const value = new Date(2026, 4, 15, 14, 30);

      Given("a panel with showWeekNumber and ISOWeek enabled", () => {
        expect(value.getFullYear()).toBe(2026);
      });

      When("the May 2026 grid renders", () => {
        expect(value.getMonth()).toBe(4);
      });

      Then(
        "ISO week numbers 18 through 22 are shown and weeks start on Monday",
        () => {
          try {
            cleanup();
            render(
              <DateTimePickerPanel
                locale={enUS}
                value={value}
                granularity="day"
                minDate={MIN_DATE}
                maxDate={MAX_DATE}
                showWeekNumber
                ISOWeek
              />
            );

            expect(
              Array.from(
                document.querySelectorAll(".rdp-week_number"),
                cell => cell.textContent
              )
            ).toEqual(["18", "19", "20", "21", "22"]);
            expect(query(".rdp-weekday")).toHaveAttribute(
              "aria-label",
              "Monday"
            );
          } finally {
            cleanup();
          }
        }
      );
    }
  );

  Scenario(
    "DateTimeField orders and labels segments by locale",
    ({ Given, When, Then }) => {
      const value = new Date(2026, 4, 15, 14, 30);
      const cases = [
        { locale: enUS, labels: ["Month", "Day", "Year", "Hour", "Min"] },
        { locale: de, labels: ["Tag", "Monat", "Jahr", "Stunde", "Min"] },
        { locale: ko, labels: ["년", "월", "일", "시", "분"] },
        { locale: ja, labels: ["年", "月", "日", "時", "分"] },
        { locale: arSA, labels: ["اليوم", "الشهر", "السنة", "ساعة", "دقيقة"] }
      ];

      Given(
        "DateTimeFields with automatic date order for several locales",
        () => {
          expect(cases).toHaveLength(5);
        }
      );

      When(
        "I inspect the segments and use the arrow keys in an RTL field",
        () => {
          expect(value.getDate()).toBe(15);
        }
      );

      Then(
        "segment order, labels, and visual arrow navigation match the locale",
        async () => {
          const user = userEvent.setup();
          try {
            for (const item of cases) {
              cleanup();
              const { container } = render(
                <DateTimeField
                  locale={item.locale}
                  dateOrder="auto"
                  value={value}
                  onChange={() => {}}
                />
              );
              expect(segmentLabels(container), item.locale.code).toEqual(
                item.labels
              );
            }

            // The arSA field rendered last is still mounted.
            expect(query('[data-slot="date-time-field"]')).toHaveAttribute(
              "dir",
              "rtl"
            );
            expect(
              query('[data-slot="date-time-field-segments"]')
            ).toHaveAttribute("dir", "ltr");

            const day = screen.getByRole("textbox", { name: "اليوم" });
            const month = screen.getByRole("textbox", { name: "الشهر" });
            await user.click(day);
            await user.keyboard("{ArrowRight}");
            expect(month).toHaveFocus();
            await user.keyboard("{ArrowLeft}");
            expect(day).toHaveFocus();
          } finally {
            cleanup();
          }
        }
      );
    }
  );

  Scenario(
    "Arabic range picker uses a mirrored separator and RTL overlays",
    ({ Given, When, Then }) => {
      const range = {
        from: new Date(2026, 4, 19, 9, 0),
        to: new Date(2026, 4, 25, 18, 0)
      };

      Given(
        "an RTL arSA range picker with the islamic-umalqura calendar",
        () => {
          expect(range.from.getTime()).toBeLessThan(range.to.getTime());
        }
      );

      When("I open it as a popover and as a dialog", () => {
        expect(range.to.getDate()).toBe(25);
      });

      Then(
        "the separator points left and both overlays are RTL",
        async () => {
          const user = userEvent.setup();
          const options = {
            locale: arSA,
            calendar: "islamic-umalqura" as const
          };
          const expectedText = `${formatDateTimeDisplay(range.from, options)} ← ${formatDateTimeDisplay(range.to, options)}`;
          try {
            for (const mode of ["popover", "dialog"] as const) {
              cleanup();
              render(
                <DateTimeRangePicker
                  mode={mode}
                  dir="rtl"
                  locale={arSA}
                  calendar="islamic-umalqura"
                  numberOfMonths={1}
                  minDate={MIN_DATE}
                  maxDate={MAX_DATE}
                  value={range}
                />
              );

              const trigger = query(
                '[data-slot="date-time-range-picker-trigger"]'
              );
              expect(trigger.querySelector("span")?.textContent).toBe(
                expectedText
              );
              await user.click(trigger);

              for (const selector of [
                `[data-slot="${mode}-content"]`,
                '[data-slot="date-time-range-picker-panel"]',
                '[data-slot="date-time-picker-calendar"] .rdp-root'
              ]) {
                expect(query(selector), selector).toHaveAttribute(
                  "dir",
                  "rtl"
                );
              }
              const summary = screen.getByTestId("datetime-range-summary");
              expect(summary.textContent).toBe(expectedText);
              expect(summary.textContent).not.toContain("→");
            }
          } finally {
            cleanup();
          }
        }
      );
    }
  );
});
