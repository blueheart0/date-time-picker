import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { arSA, de, enUS, faIR, ko } from "date-fns/locale";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  DateTimeField,
  type DateTimeFieldProps
} from "@/components/date-time-picker/date-time-field";

import { DateTimePickerPanel } from "@/components/date-time-picker/date-time-picker-panel";
import { DateTimeRangePickerPanel } from "@/components/date-time-picker/date-time-range-picker";

const VALUE = new Date(2026, 4, 15, 14, 34, 46, 789);
const DATE_LABELS = ["Year", "Month", "Day"];

function renderField(props: Partial<DateTimeFieldProps> = {}) {
  const onChange = vi.fn<DateTimeFieldProps["onChange"]>();

  function ControlledField() {
    const [value, setValue] = useState<Date | null>(
      props.value === undefined ? VALUE : props.value
    );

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

function segment(name: string) {
  return screen.getByRole<HTMLInputElement>("textbox", { name });
}

function enter(input: HTMLInputElement, value: string) {
  fireEvent.change(input, { target: { value } });
}

function press(input: HTMLInputElement, key: string) {
  return fireEvent.keyDown(input, { key });
}

function expectSegments(labels: readonly string[], values?: readonly string[]) {
  const inputs = screen.getAllByRole("textbox");
  expect(inputs.map(input => input.getAttribute("aria-label") ?? input.getAttribute("title"))).toEqual(labels);
  if (values) {
    expect(inputs.map(input => (input as HTMLInputElement).value)).toEqual(values);
  }
}

afterEach(cleanup);

describe("DateTimeField granularity", () => {
  it.each([
    { granularity: "day", showSeconds: false, time: [], normalized: [0, 0, 0], separators: ["-", "-"] },
    { granularity: "hour", showSeconds: false, time: ["Hour"], normalized: [14, 0, 0], separators: ["-", "-", ""] },
    { granularity: "minute", showSeconds: false, time: ["Hour", "Min"], normalized: [14, 34, 0], separators: ["-", "-", "", ":"] },
    { granularity: "second", showSeconds: false, time: ["Hour", "Min", "Sec"], normalized: [14, 34, 46], separators: ["-", "-", "", ":", ":"] },
    { granularity: "day", showSeconds: true, time: ["Hour", "Min", "Sec"], normalized: [14, 34, 46], separators: ["-", "-", "", ":", ":"] }
  ] as const)(
    "renders and normalizes $granularity granularity with showSeconds=$showSeconds",
    ({ granularity, showSeconds, time, normalized, separators }) => {
      const onChange = renderField({ granularity, showSeconds, hourCycle: 24 });
      expectSegments(
        [...DATE_LABELS, ...time],
        ["2026", "05", "15", ...normalized.slice(0, time.length).map(
          part => String(part).padStart(2, "0")
        )]
      );
      const group = screen.getByRole("group");
      expect(Array.from(group.querySelectorAll('[aria-hidden="true"]'), node =>
        node.textContent
      )).toEqual(separators);

      const last = segment(time.at(-1) ?? "Day");
      last.focus();
      expect(press(last, "ArrowRight")).toBe(false);
      expect(last).toHaveFocus();
      expect(onChange).not.toHaveBeenCalled();

      enter(segment("Day"), "16");
      expect(onChange).toHaveBeenCalledExactlyOnceWith(
        new Date(2026, 4, 16, ...normalized)
      );
    }
  );

  it("defaults to minute precision and a 12-hour display", () => {
    const onChange = renderField();
    expectSegments([...DATE_LABELS, "Hour", "Min"], ["2026", "05", "15", "02", "34"]);
    expect(screen.getByRole("button", { name: "AM/PM" })).toHaveTextContent(/^PM$/);

    press(segment("Min"), "ArrowUp");
    expect(onChange).toHaveBeenCalledExactlyOnceWith(new Date(2026, 4, 15, 14, 35));
  });
});

describe("DateTimeField meridiem", () => {
  it("toggles from AM to PM and back without dropping seconds or submitting the form", () => {
    const onChange = vi.fn<DateTimeFieldProps["onChange"]>();
    const onSubmit = vi.fn(event => event.preventDefault());

    function Form() {
      const [value, setValue] = useState<Date | null>(new Date(2026, 4, 15, 0, 34, 46));
      return (
        <form onSubmit={onSubmit}>
          <DateTimeField
            locale={enUS}
            granularity="second"
            value={value}
            onChange={next => {
              onChange(next);
              setValue(next);
            }}
          />
        </form>
      );
    }

    render(<Form />);
    const button = screen.getByRole("button", { name: "AM/PM" });
    expect(button).toHaveTextContent(/^AM$/);
    expect(segment("Hour")).toHaveValue("12");

    fireEvent.click(button);
    expect(button).toHaveTextContent(/^PM$/);
    expect(segment("Hour")).toHaveValue("12");
    fireEvent.click(button);
    expect(button).toHaveTextContent(/^AM$/);
    expect(onChange.mock.calls).toEqual([
      [new Date(2026, 4, 15, 12, 34, 46)],
      [new Date(2026, 4, 15, 0, 34, 46)]
    ]);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it.each([
    ["a", 14, "AM", 2],
    ["A", 14, "AM", 2],
    ["p", 2, "PM", 14],
    ["P", 2, "PM", 14]
  ] as const)("handles the %s shortcut in 12-hour mode", (key, hour, label, nextHour) => {
    const onChange = renderField({
      value: new Date(2026, 4, 15, hour, 34, 46),
      granularity: "second"
    });
    const input = segment("Hour");
    expect(press(input, "x")).toBe(true);
    expect(onChange).not.toHaveBeenCalled();

    expect(press(input, key)).toBe(false);
    expect(onChange).toHaveBeenCalledExactlyOnceWith(new Date(2026, 4, 15, nextHour, 34, 46));
    expect(screen.getByRole("button", { name: "AM/PM" })).toHaveTextContent(label);
  });

  it.each([
    { hourCycle: 24, granularity: "second", name: "Hour" },
    { hourCycle: 12, granularity: "day", name: "Day" }
  ] as const)(
    "omits the meridiem control at $granularity granularity with hourCycle=$hourCycle",
    ({ hourCycle, granularity, name }) => {
      const onChange = renderField({ hourCycle, granularity });
      expect(screen.queryByRole("button")).not.toBeInTheDocument();

      for (const key of ["a", "A", "p", "P"]) {
        expect(press(segment(name), key)).toBe(true);
      }
      expect(onChange).not.toHaveBeenCalled();
    }
  );
});

describe("DateTimeField keyboard editing", () => {
  it.each([
    ["Year", new Date(2027, 4, 15, 14, 34, 46), "2027"],
    ["Month", new Date(2026, 5, 15, 14, 34, 46), "06"],
    ["Day", new Date(2026, 4, 16, 14, 34, 46), "16"],
    ["Hour", new Date(2026, 4, 15, 15, 34, 46), "15"],
    ["Min", new Date(2026, 4, 15, 14, 49, 46), "49"],
    ["Sec", new Date(2026, 4, 15, 14, 34, 6), "06"]
  ] as const)("steps the %s segment up and down", (name, next, display) => {
    const value = new Date(2026, 4, 15, 14, 34, 46);
    const onChange = renderField({
      value, hourCycle: 24, granularity: "second", minuteStep: 15, secondStep: 20
    });
    const input = segment(name);

    expect(press(input, "ArrowUp")).toBe(false);
    expect(onChange).toHaveBeenNthCalledWith(1, next);
    expect(input).toHaveValue(display);
    expect(press(input, "ArrowDown")).toBe(false);
    expect(onChange.mock.calls).toEqual([[next], [value]]);
  });

  it("defaults to a one-second step", () => {
    const onChange = renderField({ granularity: "second" });
    press(segment("Sec"), "ArrowDown");
    expect(onChange).toHaveBeenCalledExactlyOnceWith(new Date(2026, 4, 15, 14, 34, 45));
  });

  it("moves in the rendered order and stops at both ends", () => {
    const onChange = renderField({ dateOrder: "dmy", granularity: "second" });
    const ordered = ["Day", "Month", "Year", "Hour", "Min", "Sec"].map(segment);
    const first = segment("Day");
    const last = segment("Sec");

    first.focus();
    expect(press(first, "ArrowLeft")).toBe(false);
    expect(first).toHaveFocus();

    let from = first;
    for (const to of ordered.slice(1)) {
      expect(press(from, "ArrowRight")).toBe(false);
      expect(to).toHaveFocus();
      expect(to.selectionStart).toBe(0);
      expect(to.selectionEnd).toBe(to.value.length);
      from = to;
    }
    expect(press(last, "ArrowRight")).toBe(false);
    expect(last).toHaveFocus();

    for (const to of ordered.slice(0, -1).reverse()) {
      expect(press(from, "ArrowLeft")).toBe(false);
      expect(to).toHaveFocus();
      from = to;
    }
    expect(onChange).not.toHaveBeenCalled();
  });

  it.each([
    ["Year", "202", "2027", "Month", new Date(2027, 4, 15, 14, 34, 46)],
    ["Month", "7", "06", "Day", new Date(2026, 5, 15, 14, 34, 46)],
    ["Day", "7", "06", "Hour", new Date(2026, 4, 6, 14, 34, 46)],
    ["Hour", "6", "07", "Min", new Date(2026, 4, 15, 7, 34, 46)],
    ["Min", "7", "06", "Sec", new Date(2026, 4, 15, 14, 6, 46)],
    ["Sec", "6", "09", "Sec", new Date(2026, 4, 15, 14, 34, 9)]
  ] as const)("edits %s and keeps focus until the input is full", (name, partial, full, next, date) => {
    const onChange = renderField({ hourCycle: 24, granularity: "second" });
    const input = segment(name);
    expect(input).toHaveAttribute("inputmode", "numeric");
    expect(input.maxLength).toBe(full.length);
    input.focus();
    expect(input.selectionStart).toBe(0);
    expect(input.selectionEnd).toBe(input.value.length);

    enter(input, partial);
    expect(input).toHaveFocus();
    expect(input).toHaveValue(partial);
    expect(onChange).not.toHaveBeenCalled();

    enter(input, full);
    expect(onChange).toHaveBeenCalledExactlyOnceWith(date);
    expect(input).toHaveValue(full);
    expect(segment(next)).toHaveFocus();
  });
});

describe("DateTimeField single-keystroke editing", () => {
  it.each([
    { name: "Year", keys: "2026", value: new Date(2025, 4, 15), expected: new Date(2026, 4, 15) },
    { name: "سال", keys: "۱۴۰۵", calendar: "persian", locale: faIR, value: new Date(2025, 4, 15), expected: new Date(2026, 4, 15) },
    { name: "Month", keys: "12", expected: new Date(2026, 11, 15, 14, 34, 46) },
    { name: "Min", keys: "45", expected: new Date(2026, 4, 15, 14, 45, 46) },
    { name: "Year", keys: "12", calendar: "japanese", expected: new Date(2030, 4, 15, 14, 34, 46) }
  ] as const)("commits $name after typing $keys one key at a time", async ({
    name, keys, expected, ...props
  }) => {
    const user = userEvent.setup();
    const onChange = renderField({ granularity: "second", ...props });
    const input = segment(name);
    await user.click(input);
    expect(input.selectionStart).toBe(0);
    expect(input.selectionEnd).toBe(input.value.length);

    const digits = keys === "۱۴۰۵" ? "1405" : keys;
    for (let index = 0; index < keys.length - 1; index++) {
      await user.keyboard(keys.charAt(index));
      expect(input).toHaveFocus();
      expect(input).toHaveValue(digits.slice(0, index + 1));
      expect(onChange).not.toHaveBeenCalled();
    }
    await user.keyboard(keys.slice(-1));
    expect(input).toHaveValue(digits);
    expect(onChange).toHaveBeenCalledExactlyOnceWith(expected);
  });

  it("cancels a draft on Escape and leaves nothing to commit on blur", async () => {
    const user = userEvent.setup();
    const onChange = renderField();
    const month = segment("Month");
    await user.click(month);
    await user.keyboard("1");
    expect(month).toHaveValue("1");

    await user.keyboard("{Escape}");
    expect(month).toHaveValue("05");
    expect(month).toHaveFocus();
    await user.tab();
    expect(onChange).not.toHaveBeenCalled();
  });

  it.each([
    ["blur", "Day"],
    ["Enter", "Month"],
    ["ArrowLeft", "Year"],
    ["ArrowRight", "Day"]
  ] as const)("commits a partial draft once on %s", async (action, focused) => {
    const user = userEvent.setup();
    const onChange = renderField({ granularity: "second" });
    const month = segment("Month");
    await user.click(month);
    await user.keyboard("7");
    expect(month).toHaveValue("7");
    expect(onChange).not.toHaveBeenCalled();

    if (action === "blur") {
      await user.tab();
    } else {
      await user.keyboard(`{${action}}`);
    }
    expect(segment(focused)).toHaveFocus();
    expect(month).toHaveValue("07");
    expect(onChange).toHaveBeenCalledExactlyOnceWith(new Date(2026, 6, 15, 14, 34, 46));
  });

  it("displays external updates when the focused segment has no draft", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn<DateTimeFieldProps["onChange"]>();
    const { rerender } = render(<DateTimeField locale={enUS} value={VALUE} onChange={onChange} />);
    const month = segment("Month");
    await user.click(month);
    await user.keyboard("1{Escape}");

    rerender(<DateTimeField locale={enUS} value={new Date(2026, 7, 15)} onChange={onChange} />);
    expect(month).toHaveValue("08");
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe("DateTimeField input rejection and editability", () => {
  it("treats empty input as a no-op and restarts the shake for each nonnumeric input", () => {
    const onChange = renderField();
    const input = segment("Month");
    const group = screen.getByRole("group");

    input.focus();
    enter(input, "");
    fireEvent.blur(input);
    expect(input).toHaveValue("05");
    expect(group).not.toHaveAttribute("data-invalid-shake");

    for (const [value, tick] of [["5x", "0"], ["x5", "1"], ["-5", "0"]] as const) {
      enter(input, value);
      expect(input).toHaveValue("05");
      expect(group).toHaveAttribute("data-invalid-shake", tick);
    }
    expect(onChange).not.toHaveBeenCalled();
  });

  it.each([
    [12, "12", "13", new Date(2026, 4, 15, 12, 34, 46)],
    [24, "23", "24", new Date(2026, 4, 15, 23, 34, 46)]
  ] as const)("accepts the hour maximum and clamps above it in %i-hour mode", (hourCycle, max, over, date) => {
    const onChange = renderField({ hourCycle, granularity: "second" });
    const input = segment("Hour");
    const group = screen.getByRole("group");

    enter(input, max);
    expect(group).not.toHaveAttribute("data-invalid-shake");
    expect(onChange).toHaveBeenCalledExactlyOnceWith(date);
    enter(input, over);
    expect(group).toHaveAttribute("data-invalid-shake", "0");
    expect(input).toHaveValue(max);
    expect(onChange.mock.calls).toEqual([[date], [date]]);
  });

  it.each([
    ["Month", "13", "12", new Date(2026, 11, 15, 14, 34, 46)],
    ["Day", "32", "31", new Date(2026, 4, 31, 14, 34, 46)],
    ["Min", "60", "59", new Date(2026, 4, 15, 14, 59, 46)],
    ["Sec", "60", "59", new Date(2026, 4, 15, 14, 34, 59)]
  ] as const)("shakes and clamps an out-of-range %s", (name, over, max, date) => {
    const onChange = renderField({ granularity: "second" });
    const input = segment(name);
    enter(input, over);

    expect(screen.getByRole("group")).toHaveAttribute("data-invalid-shake", "0");
    expect(input).toHaveValue(max);
    expect(onChange).toHaveBeenCalledExactlyOnceWith(date);
  });

  it.each(["disabled", "readOnly"] as const)("blocks edits when %s", mode => {
    const onChange = renderField({ [mode]: true, granularity: "second" });
    const group = screen.getByRole("group");
    const button = screen.getByRole("button", { name: "AM/PM" });
    expect(button).toBeDisabled();

    if (mode === "readOnly") {
      expect(group).toHaveAttribute("aria-readonly", "true");
    } else {
      expect(group).not.toHaveAttribute("aria-readonly");
    }

    for (const label of [...DATE_LABELS, "Hour", "Min", "Sec"]) {
      const input = segment(label);
      const previous = input.value;
      if (mode === "readOnly") {
        expect(input).toBeEnabled();
        expect(input).toHaveAttribute("readonly");
      } else {
        expect(input).toBeDisabled();
      }
      enter(input, label === "Year" ? "2027" : "11");
      expect(input).toHaveValue(previous);
      if (mode === "readOnly") input.focus();
      expect(press(input, "ArrowUp")).toBe(true);
      expect(press(input, "ArrowRight")).toBe(true);
      expect(press(input, "a")).toBe(true);
      if (mode === "readOnly") expect(input).toHaveFocus();
    }

    fireEvent.click(button);
    expect(button).toHaveTextContent(/^PM$/);
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe("DateTimeField time zone and empty values", () => {
  it.each([true, false])("edits in the configured time zone with showTimeZone=%s", showTimeZone => {
    const onChange = renderField({
      value: new Date("2026-05-16T02:34:46.789Z"),
      timeZone: "America/New_York",
      showTimeZone,
      hourCycle: 24,
      granularity: "second"
    });
    expectSegments([...DATE_LABELS, "Hour", "Min", "Sec"], ["2026", "05", "15", "22", "34", "46"]);
    if (showTimeZone) {
      expect(screen.getByText("EDT")).toBeVisible();
    } else {
      expect(screen.queryByText("EDT")).not.toBeInTheDocument();
    }
    enter(segment("Hour"), "23");
    expect(onChange).toHaveBeenCalledExactlyOnceWith(new Date("2026-05-16T03:34:46Z"));
  });

  it("omits the badge when no time zone is configured", () => {
    renderField({ showTimeZone: true, hourCycle: 24 });
    expect(screen.getByRole("group")).toHaveTextContent(/^--:$/);
  });

  it.each([
    { value: null, description: "null" },
    { value: new Date(NaN), description: "an invalid Date" }
  ])("uses nowProvider for $description and edits that wall date", ({ value }) => {
    const nowProvider = vi.fn(() => new Date("2026-01-03T02:34:46Z"));
    const onChange = renderField({
      value,
      nowProvider,
      timeZone: "America/New_York",
      showTimeZone: true,
      hourCycle: 24
    });

    expectSegments([...DATE_LABELS, "Hour", "Min"], ["2026", "01", "02", "21", "34"]);
    expect(screen.getByText("EST")).toBeVisible();
    expect(nowProvider).toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();
    press(segment("Min"), "ArrowUp");
    expect(onChange).toHaveBeenCalledExactlyOnceWith(new Date("2026-01-03T02:35:00Z"));
  });
});

describe("DateTimeField labels, direction, and calendars", () => {
  it("uses localized defaults and forwards the field's accessibility props", () => {
    const onChange = vi.fn<DateTimeFieldProps["onChange"]>();
    render(
      <>
        <p id="hint">Choose an appointment time</p>
        <DateTimeField
          id="appointment"
          aria-invalid="true"
          aria-describedby="hint"
          value={VALUE}
          onChange={onChange}
          granularity="second"
        />
      </>
    );

    const group = screen.getByRole("group");
    expect(screen.getByRole("textbox", { name: "년" })).toHaveAttribute("id", "appointment");
    expect(group).toHaveAttribute("aria-invalid", "true");
    expect(group).toHaveAccessibleDescription("Choose an appointment time");
    expectSegments(["년", "월", "일", "시", "분", "초"]);
    expect(screen.getByRole("button", { name: "오전/오후" })).toHaveTextContent(/^PM$/);
  });

  it("uses custom segment names and both custom meridiem labels", () => {
    renderField({
      granularity: "second",
      labels: {
        year: "Appointment year",
        month: "Appointment month",
        day: "Appointment day",
        hour: "Appointment hour",
        minute: "Appointment minute",
        second: "Appointment second",
        meridiem: "Time of day",
        am: "Morning",
        pm: "Afternoon"
      }
    });

    expectSegments([
      "Appointment year", "Appointment month", "Appointment day",
      "Appointment hour", "Appointment minute", "Appointment second"
    ]);
    const button = screen.getByRole("button", { name: "Time of day" });
    expect(button).toHaveTextContent(/^Afternoon$/);
    fireEvent.click(button);
    expect(button).toHaveTextContent(/^Morning$/);
  });

  it.each([
    { dateOrder: "ymd", locale: enUS, names: DATE_LABELS },
    { dateOrder: "mdy", locale: enUS, names: ["Month", "Day", "Year"] },
    { dateOrder: "dmy", locale: enUS, names: ["Day", "Month", "Year"] },
    { dateOrder: "auto", locale: enUS, names: ["Month", "Day", "Year"] },
    { dateOrder: "auto", locale: de, names: ["Tag", "Monat", "Jahr"] }
  ] as const)("uses $dateOrder segment order for $locale.code", ({ dateOrder, locale, names }) => {
    renderField({ dateOrder, locale, granularity: "day" });
    expectSegments(names);
    expect(screen.getByRole("group")).toHaveAttribute("dir", "ltr");
  });

  it("derives RTL from the locale and lets dir override it", () => {
    const onChange = vi.fn<DateTimeFieldProps["onChange"]>();
    const props = { locale: arSA, value: VALUE, onChange };
    const { rerender } = render(<DateTimeField {...props} />);
    const group = screen.getByRole("group");
    const segments = group.querySelector('[data-slot="date-time-field-segments"]');
    expect(group).toHaveAttribute("dir", "rtl");
    expect(segments).toHaveAttribute("dir", "ltr");

    rerender(<DateTimeField {...props} dir="ltr" />);
    expect(group).toHaveAttribute("dir", "ltr");
    rerender(<DateTimeField {...props} locale={enUS} dir="rtl" />);
    expect(group).toHaveAttribute("dir", "rtl");
    expect(segments).toHaveAttribute("dir", "ltr");
  });

  it.each([
    ["gregory", "2026", "202", "2027"],
    ["buddhist", "2569", "257", "2570"],
    ["roc", "115", "11", "116"]
  ] as const)("displays and commits a complete %s year", (calendar, initial, partial, full) => {
    const onChange = renderField({ calendar, granularity: "day" });
    const year = segment("Year");
    expect(screen.queryByText("Reiwa")).not.toBeInTheDocument();
    expectSegments(DATE_LABELS, [initial, "05", "15"]);
    expect(year.maxLength).toBe(full.length);
    year.focus();

    enter(year, partial);
    expect(onChange).not.toHaveBeenCalled();
    expect(year).toHaveFocus();
    enter(year, full);
    expect(onChange).toHaveBeenCalledExactlyOnceWith(new Date(2027, 4, 15));
    expect(year).toHaveValue(full);
    expect(segment("Month")).toHaveFocus();
  });

  it("shows the Japanese era, commits one digit on Enter, and advances on two digits", () => {
    const onChange = renderField({ calendar: "japanese", granularity: "day" });
    const year = segment("Year");
    expect(screen.getByText("Reiwa")).toBeVisible();
    expectSegments(DATE_LABELS, ["08", "05", "15"]);
    expect(year.maxLength).toBe(2);
    year.focus();

    enter(year, "9");
    expect(onChange).not.toHaveBeenCalled();
    press(year, "Enter");
    expect(onChange).toHaveBeenCalledExactlyOnceWith(new Date(2027, 4, 15));
    expect(year).toHaveValue("09");
    expect(year).toHaveFocus();

    enter(year, "10");
    expect(onChange).toHaveBeenNthCalledWith(2, new Date(2028, 4, 15));
    expect(year).toHaveValue("10");
    expect(segment("Month")).toHaveFocus();
  });

  it("displays Persian date parts and accepts Persian digits", () => {
    const onChange = renderField({
      calendar: "persian",
      locale: faIR,
      granularity: "day",
      value: new Date(2025, 4, 15)
    });
    expectSegments(["سال", "ماه", "روز"], ["1404", "02", "25"]);
    expect(screen.queryByText("Reiwa")).not.toBeInTheDocument();

    enter(segment("روز"), "۲۶");
    expect(onChange).toHaveBeenCalledExactlyOnceWith(new Date(2025, 4, 16));
    expect(segment("روز")).toHaveValue("26");
  });
});

describe("calendar and timezone boundaries in picker inputs", () => {
  it("shows a positive B.R.O.C. year and accepts both typing and stepping", () => {
    const onChange = renderField({
      calendar: "roc",
      granularity: "day",
      value: new Date(1911, 9, 10)
    });
    const year = segment("Year");
    expect(year).toHaveValue("001");
    expect(screen.getByText("B.R.O.C.")).toBeVisible();
    enter(year, "2");
    press(year, "Enter");
    expect(onChange).toHaveBeenLastCalledWith(new Date(1910, 9, 10));
    expect(year).toHaveValue("002");
    press(year, "ArrowUp");
    expect(onChange).toHaveBeenLastCalledWith(new Date(1909, 9, 10));
    expect(year).toHaveValue("003");
    press(year, "ArrowDown");
    expect(year).toHaveValue("002");
  });

  it.each([
    ["chinese", enUS, "Month", "Mo6bis"],
    ["dangi", ko, "월", "윤6월"]
  ] as const)("exposes the %s leap month in the field", (calendar, locale, name, label) => {
    const onChange = vi.fn();
    const props = { calendar, locale, onChange, granularity: "day" } as const;
    const { rerender } = render(<DateTimeField {...props} value={new Date(2025, 6, 28)} />);
    expect(screen.getByRole("spinbutton", { name })).toHaveAttribute("aria-valuetext", label);
    expect(screen.getByText(label)).toBeVisible();
    rerender(<DateTimeField {...props} value={new Date(2025, 6, 1)} />);
    expect(screen.getByRole("spinbutton", { name })).not.toHaveAttribute("aria-valuetext", label);
    expect(screen.queryByText(label)).not.toBeInTheDocument();
  });

  it("edits a UTC wall time inside the Los Angeles DST gap", () => {
    const onChange = renderField({
      value: new Date("2026-03-08T02:30:00Z"),
      timeZone: "UTC",
      hourCycle: 24
    });
    expect(segment("Hour")).toHaveValue("02");
    press(segment("Min"), "ArrowUp");
    expect(onChange).toHaveBeenCalledExactlyOnceWith(new Date("2026-03-08T02:31:00Z"));
  });

  const timeZone = "America/New_York";
  const late = new Date("2026-11-01T06:30:00Z");

  it("keeps the late fall-back instant when confirming an unedited single value", () => {
    const onConfirm = vi.fn();
    render(<DateTimePickerPanel locale={enUS} timeZone={timeZone} value={late} onConfirm={onConfirm} needConfirm />);
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
    expect(onConfirm).toHaveBeenCalledExactlyOnceWith(late);
  });

  it("keeps fold offsets and instant ordering even when the wall times appear reversed", () => {
    const onConfirm = vi.fn();
    const value = { from: new Date("2026-11-01T05:45:00Z"), to: late };
    render(<DateTimeRangePickerPanel locale={enUS} timeZone={timeZone} value={value} onConfirm={onConfirm} />);
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
    expect(onConfirm).toHaveBeenCalledExactlyOnceWith(value);
  });

  it("moves a spring-gap range endpoint forward and confirms both UTC instants in order", () => {
    const onChange = vi.fn();
    const onConfirm = vi.fn();
    const value = {
      from: new Date("2026-03-08T06:45:00Z"), // 01:45 EST
      to: new Date("2026-03-08T07:15:00Z") // 03:15 EDT
    };
    render(
      <DateTimeRangePickerPanel
        locale={enUS} timeZone={timeZone} hourCycle={24}
        value={value} onChange={onChange} onConfirm={onConfirm}
      />
    );
    fireEvent.click(screen.getByRole("tab", { name: "End" }));
    press(segment("Hour"), "ArrowDown"); // Input 02:15 in the gap.
    expect(onChange).toHaveBeenCalledExactlyOnceWith(value);
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
    expect(onConfirm).toHaveBeenCalledExactlyOnceWith(value);
  });
});
