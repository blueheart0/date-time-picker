import { describeFeature, loadFeature } from "@amiceli/vitest-cucumber";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { arEG, arSA, de, enUS, faIR, ja, ko } from "date-fns/locale";
import * as React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  DateTimeField,
  DateTimePicker,
  DateTimePickerPanel,
  DateTimeRangePicker,
  resolveDefaultLabels,
  TimePickerPanel
} from "@/components/date-time-picker";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle
} from "@/components/ui/dialog";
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

function ControlledTime({
  as: Component,
  onValue
}: {
  as: "panel" | "field";
  onValue: (next: Date) => void;
}) {
  const [value, setValue] = React.useState(() => new Date(2026, 4, 15, 9, 0));
  const handleChange = (next: Date | null) => {
    if (!next) return;
    setValue(next);
    onValue(next);
  };
  return Component === "panel" ? (
    <TimePickerPanel
      locale={arSA}
      hourCycle={24}
      value={value}
      onChange={handleChange}
    />
  ) : (
    <DateTimeField
      locale={arSA}
      hourCycle={24}
      value={value}
      onChange={handleChange}
    />
  );
}

function renderCalendarField(
  props: Pick<React.ComponentProps<typeof DateTimeField>, "calendar" | "locale">,
  initialValue: Date
) {
  const onChange = vi.fn<(next: Date | null) => void>();

  function ControlledField() {
    const [value, setValue] = React.useState<Date | null>(initialValue);
    return (
      <DateTimeField
        locale={enUS}
        {...props}
        value={value}
        onChange={next => {
          onChange(next);
          setValue(next);
        }}
      />
    );
  }

  render(<ControlledField />);
  return onChange;
}

describe("calendar-aware DateTimeField", () => {
  afterEach(cleanup);

  it("displays Persian segments, accepts Persian numerals and wraps months with the arrow keys", async () => {
    const user = userEvent.setup();
    const onChange = renderCalendarField(
      { calendar: "persian", locale: faIR },
      new Date(2025, 4, 15, 14, 30)
    );
    const year = screen.getByRole("textbox", { name: "سال" });
    const month = screen.getByRole("textbox", { name: "ماه" });
    const day = screen.getByRole("textbox", { name: "روز" });
    expect(year).toHaveValue("1404");
    expect(month).toHaveValue("02");
    expect(day).toHaveValue("25");

    fireEvent.change(year, { target: { value: "۱۴۰۵" } });
    expect(onChange).toHaveBeenLastCalledWith(new Date(2026, 4, 15, 14, 30));
    expect(year).toHaveValue("1405");

    fireEvent.change(month, { target: { value: "01" } });
    expect(onChange).toHaveBeenLastCalledWith(new Date(2026, 3, 14, 14, 30));
    expect(month).toHaveValue("01");

    await user.click(month);
    await user.keyboard("{ArrowDown}");
    expect(onChange).toHaveBeenLastCalledWith(new Date(2027, 2, 16, 14, 30));
    expect(month).toHaveValue("12");
    expect(year).toHaveValue("1405");
    await user.keyboard("{ArrowUp}");
    expect(onChange).toHaveBeenLastCalledWith(new Date(2026, 3, 14, 14, 30));
    expect(month).toHaveValue("01");
    expect(day).toHaveValue("25");
  });

  it("accepts Arabic-Indic digits in an Umm al-Qura day segment", () => {
    const onChange = renderCalendarField(
      { calendar: "islamic-umalqura", locale: arSA },
      new Date(2026, 4, 15, 14, 30)
    );
    const day = screen.getByRole("textbox", { name: "اليوم" });
    expect(screen.getByRole("textbox", { name: "السنة" })).toHaveValue("1447");
    expect(screen.getByRole("textbox", { name: "الشهر" })).toHaveValue("11");
    expect(day).toHaveValue("28");

    fireEvent.change(day, { target: { value: "٣٠" } });
    expect(onChange).toHaveBeenCalledExactlyOnceWith(
      new Date(2026, 4, 17, 14, 30)
    );
    expect(day).toHaveValue("30");
  });

  it.each([
    ["buddhist", "2569", "2570"],
    ["roc", "115", "116"]
  ] as const)(
    "displays and edits the %s year",
    (calendar, initialYear, nextYear) => {
      const onChange = renderCalendarField(
        { calendar },
        new Date(2026, 4, 15, 14, 30)
      );
      const year = screen.getByRole("textbox", { name: "Year" });
      expect(year).toHaveValue(initialYear);

      fireEvent.change(year, { target: { value: nextYear } });
      expect(onChange).toHaveBeenCalledExactlyOnceWith(
        new Date(2027, 4, 15, 14, 30)
      );
      expect(year).toHaveValue(nextYear);
    }
  );

  it("shows the Japanese era badge and edits the year within Reiwa", () => {
    const onChange = renderCalendarField(
      { calendar: "japanese" },
      new Date(2026, 4, 15, 14, 30)
    );
    const era = query('[data-slot="date-time-field-era"]');
    const year = screen.getByRole("textbox", { name: "Year" });
    expect(era).toHaveTextContent(/^Reiwa$/);
    expect(year).toHaveValue("08");

    fireEvent.change(year, { target: { value: "9" } });
    fireEvent.keyDown(year, { key: "Enter" });
    expect(onChange).toHaveBeenCalledExactlyOnceWith(
      new Date(2027, 4, 15, 14, 30)
    );
    expect(year).toHaveValue("09");
    expect(era).toHaveTextContent(/^Reiwa$/);
  });

  it("clamps to the fifth day of Ethiopic month 13 and signals an out-of-range day", () => {
    const onChange = renderCalendarField(
      { calendar: "ethiopic" },
      new Date(2026, 8, 5, 14, 30)
    );
    const field = query('[data-slot="date-time-field"]');
    const month = screen.getByRole("textbox", { name: "Month" });
    const day = screen.getByRole("textbox", { name: "Day" });
    expect(screen.getByRole("textbox", { name: "Year" })).toHaveValue("2018");
    expect(month).toHaveValue("12");
    expect(day).toHaveValue("30");

    fireEvent.change(month, { target: { value: "13" } });
    const lastDay = new Date(2026, 8, 10, 14, 30);
    expect(onChange).toHaveBeenNthCalledWith(1, lastDay);
    expect(month).toHaveValue("13");
    expect(day).toHaveValue("05");
    expect(field).not.toHaveAttribute("data-invalid-shake");

    fireEvent.change(day, { target: { value: "06" } });
    expect(field).toHaveAttribute("data-invalid-shake", "0");
    expect(onChange).toHaveBeenNthCalledWith(2, lastDay);
    expect(day).toHaveValue("05");
  });

  it("passes the Persian calendar to the DateTimePicker inline field", () => {
    const onChange = vi.fn();
    render(
      <DateTimePicker
        editableTrigger
        calendar="persian"
        locale={enUS}
        defaultValue={new Date(2026, 4, 15, 14, 30)}
        onChange={onChange}
      />
    );
    const day = screen.getByRole("textbox", { name: "Day" });
    expect(screen.getByRole("textbox", { name: "Year" })).toHaveValue("1405");
    expect(screen.getByRole("textbox", { name: "Month" })).toHaveValue("02");
    expect(day).toHaveValue("25");

    fireEvent.change(day, { target: { value: "26" } });
    expect(onChange).toHaveBeenCalledExactlyOnceWith(
      new Date(2026, 4, 16, 14, 30)
    );
    expect(day).toHaveValue("26");
  });
});

describeFeature(feature, ({ Scenario }) => {
  Scenario(
    "Arabic-Indic digits can be typed into time inputs",
    ({ Given, When, Then }) => {
      const digits = { hour: "١٤", minute: "٣٠" };

      Given(
        "an arSA TimePickerPanel and DateTimeField starting at 09:00",
        () => {
          expect(arSA.code).toBe("ar-SA");
        }
      );

      When("I enter the Arabic-Indic digits for 14 and 30", () => {
        expect(digits.hour).toHaveLength(2);
      });

      Then("both controls commit 14:30", async () => {
        const user = userEvent.setup();
        const expected = new Date(2026, 4, 15, 14, 30).getTime();
        try {
          const panelCalls: Date[] = [];
          render(
            <ControlledTime
              as="panel"
              onValue={next => panelCalls.push(next)}
            />
          );
          const hour = screen.getByRole("textbox", { name: "ساعة" });
          await user.clear(hour);
          await user.type(hour, digits.hour);
          const minute = screen.getByRole("textbox", { name: "دقيقة" });
          await user.clear(minute);
          await user.type(minute, digits.minute);
          expect(panelCalls.at(-1)?.getTime()).toBe(expected);

          cleanup();
          const fieldCalls: Date[] = [];
          render(
            <ControlledTime
              as="field"
              onValue={next => fieldCalls.push(next)}
            />
          );
          // Segments hold two characters, so replace the value in one step.
          fireEvent.change(screen.getByRole("textbox", { name: "ساعة" }), {
            target: { value: digits.hour }
          });
          fireEvent.change(screen.getByRole("textbox", { name: "دقيقة" }), {
            target: { value: digits.minute }
          });
          expect(fieldCalls.at(-1)?.getTime()).toBe(expected);
        } finally {
          cleanup();
        }
      });
    }
  );

  Scenario(
    "Arabic dialogs use a localized close label",
    ({ Given, When, Then }) => {
      const labels = resolveDefaultLabels(arSA);

      Given(
        "an arSA dialog picker and an arSA dialog content with a close button",
        () => {
          expect(labels.close).toBe("إغلاق");
        }
      );

      When("I open each dialog", () => {
        expect(labels.dialogTitle).toBeTruthy();
      });

      Then(
        "the close button is named in Arabic and never in Korean",
        async () => {
          const user = userEvent.setup();
          try {
            render(
              <DateTimePicker
                mode="dialog"
                locale={arSA}
                value={new Date(2026, 4, 15, 14, 30)}
              />
            );
            await openPicker(user);
            expect(
              screen.getByRole("dialog", { name: labels.dialogTitle })
            ).toBeInTheDocument();
            expect(screen.queryByRole("button", { name: "닫기" })).toBeNull();

            // The pickers hide the close button; check DialogContent itself.
            cleanup();
            render(
              <Dialog open>
                <DialogContent closeLabel={labels.close}>
                  <DialogTitle>{labels.dialogTitle}</DialogTitle>
                  <DialogDescription>
                    {labels.dialogDescription}
                  </DialogDescription>
                </DialogContent>
              </Dialog>
            );
            expect(
              screen.getByRole("button", { name: "إغلاق" })
            ).toBeInTheDocument();
            expect(screen.queryByRole("button", { name: "닫기" })).toBeNull();
          } finally {
            cleanup();
          }
        }
      );
    }
  );

  Scenario(
    "Gregorian Arabic weekday headers are compact",
    ({ Given, When, Then }) => {
      const value = new Date(2026, 4, 15, 14, 30);

      Given("an arEG Gregorian panel", () => {
        expect(arEG.code).toBe("ar-EG");
      });

      When("the calendar header renders", () => {
        expect(value.getFullYear()).toBe(2026);
      });

      Then("every weekday header uses the narrow Arabic name", () => {
        try {
          render(
            <DateTimePickerPanel
              locale={arEG}
              value={value}
              granularity="day"
              minDate={MIN_DATE}
              maxDate={MAX_DATE}
            />
          );
          const names = Array.from(
            document.querySelectorAll(".rdp-weekday"),
            cell => cell.textContent ?? ""
          );
          expect(names).toHaveLength(7);
          for (const name of names) {
            expect(name.length, name).toBeLessThanOrEqual(2);
          }
          expect(names).toEqual(expect.arrayContaining(["ح", "ن", "ج"]));
        } finally {
          cleanup();
        }
      });
    }
  );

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
