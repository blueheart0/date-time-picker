import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { enUS } from "date-fns/locale";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  DateTimePicker,
  DateTimePickerPanel,
  DateTimeRangePicker,
  DateTimeRangePickerPanel,
  TimePickerPanel,
  type DateTimePickerProps
} from "@/components/date-time-picker";
import { isDateTimeDisabled } from "@/lib/date-time";

const date = (day = 15, hour = 10, minute = 30, second = 0) =>
  new Date(2026, 4, day, hour, minute, second);
const display = { locale: enUS, hourCycle: 24, displayFormat: "yyyy-MM-dd HH:mm:ss" } as const;
const validRange = { from: date(), to: date(18) };

function button(name: string) {
  return screen.getByRole("button", { name });
}

function day(dayOfMonth: number) {
  return document.querySelector<HTMLButtonElement>(
    `button[data-day="2026-05-${dayOfMonth}"]`
  )!;
}

function segment(name: string) {
  return screen.getByRole<HTMLInputElement>("textbox", { name });
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("inline picker constraints", () => {
  const cases: Array<[string, Partial<DateTimePickerProps>, string, string, string]> = [
    ["minDate", { minDate: date() }, "Day", "ArrowDown", "14"],
    ["maxDate", { maxDate: date() }, "Day", "ArrowUp", "16"],
    ["disablePast", { disablePast: true }, "Day", "ArrowDown", "14"],
    ["disableFuture", { disableFuture: true }, "Day", "ArrowUp", "16"],
    ["disabledDate", { disabledDate: day => day.getDate() === 16 }, "Day", "ArrowUp", "16"],
    ["disabledTime", { disabledTime: time => time.getMinutes() === 31 }, "Min", "ArrowUp", "31"],
    ["seconds", { showSeconds: true, disabledTime: time => time.getSeconds() === 1 }, "Sec", "ArrowUp", "01"]
  ];

  it.each(cases)("blocks stepping and typing that violate %s", async (_, constraints, name, key, typed) => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <DateTimePicker
        {...display}
        editableTrigger
        defaultValue={date()}
        nowProvider={() => date()}
        onChange={onChange}
        {...constraints}
      />
    );
    const input = segment(name);
    fireEvent.keyDown(input, { key });
    await user.click(input);
    await user.keyboard(typed);
    expect(onChange).not.toHaveBeenCalled();
    expect(input).not.toHaveValue(typed);
  });

  it("requires panel confirmation when needConfirm is explicitly true", () => {
    const onChange = vi.fn();
    render(<DateTimePicker {...display} open editableTrigger needConfirm value={date()} onChange={onChange} />);
    fireEvent.keyDown(segment("Day"), { key: "ArrowUp" });
    fireEvent.change(segment("Day"), { target: { value: "16" } });
    expect(segment("Day")).toHaveAttribute("readonly");
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.click(day(16));
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.click(button("Confirm"));
    expect(onChange).toHaveBeenCalledExactlyOnceWith(date(16));
  });

  it("keeps the default inline commit behavior", () => {
    const onChange = vi.fn();
    render(<DateTimePicker {...display} editableTrigger defaultValue={date()} onChange={onChange} />);
    fireEvent.keyDown(segment("Day"), { key: "ArrowUp" });
    expect(onChange).toHaveBeenCalledExactlyOnceWith(date(16));
  });
});

describe("time and single-panel constraints", () => {
  it("evaluates each visible 24-hour time candidate only once per render", () => {
    const disabledTime = vi.fn((candidate: Date) => candidate.getHours() === 11);
    render(
      <TimePickerPanel locale={enUS} value={date()} hourCycle={24} onChange={vi.fn()} disabledTime={disabledTime} />
    );

    // The hour and minute columns share the selected time.
    expect(disabledTime).toHaveBeenCalledTimes(24 + 60 - 1);
    expect(button("11Hour")).toBeDisabled();
    expect(button("10Hour")).toBeEnabled();
  });

  it("uses the configured zone for the calendar day, bounds, and seconds callback", () => {
    const candidate = new Date("2026-05-15T16:30:12Z");
    const options = { timeZone: "Asia/Seoul", granularity: "second" } as const;
    expect(isDateTimeDisabled(candidate, options)).toBe(false);
    expect(isDateTimeDisabled(candidate, {
      ...options,
      disabledDate: wall => wall.getDate() === 16 && wall.getHours() === 0
    })).toBe(true);
    expect(isDateTimeDisabled(candidate, {
      ...options, disabledTime: wall => wall.getHours() === 1 && wall.getSeconds() === 12
    })).toBe(true);
    expect(isDateTimeDisabled(candidate, {
      ...options, maxDate: new Date("2026-05-15T16:30:11Z")
    })).toBe(true);
  });

  it("checks exactly the time each hour, minute, second, and meridiem button would select", () => {
    const onChange = vi.fn();
    render(
      <TimePickerPanel
        locale={enUS}
        value={date(15, 10, 30, 12)}
        showSeconds
        disabledTime={time =>
          (time.getHours() !== 10 && time.getMinutes() === 30 && time.getSeconds() === 12) ||
          (time.getMinutes() === 31 && time.getSeconds() === 12) ||
          time.getSeconds() === 13
        }
        onChange={onChange}
      />
    );
    for (const label of ["09Hour", "31Min", "13Sec", "PM"]) {
      expect(button(label)).toBeDisabled();
      fireEvent.click(button(label));
    }
    expect(onChange).not.toHaveBeenCalled();
    expect(button("14Sec")).toBeEnabled();
    fireEvent.click(button("14Sec"));
    expect(onChange).toHaveBeenCalledExactlyOnceWith(date(15, 10, 30, 14));
  });

  it.each([true, false])("handles a date click with an unavailable time (needConfirm=%s)", needConfirm => {
    const onChange = vi.fn();
    const onConfirm = vi.fn();
    render(
      <DateTimePickerPanel
        {...display}
        needConfirm={needConfirm}
        value={date()}
        nowProvider={() => date(17)}
        disabledTime={time => time.getDate() === 17 || (time.getDate() === 16 && time.getMinutes() !== 7)}
        minuteStep={15}
        onChange={onChange}
        onConfirm={onConfirm}
      />
    );

    fireEvent.click(day(17));
    expect(onChange).not.toHaveBeenCalled();
    expect(button("Now")).toBeDisabled();
    if (needConfirm) {
      expect(button("Confirm")).toBeDisabled();
      fireEvent.click(button("Confirm"));
      expect(onConfirm).not.toHaveBeenCalled();
    }

    fireEvent.click(day(16));
    expect(onChange).toHaveBeenCalledExactlyOnceWith(date(16, 0, 7));
    if (needConfirm) {
      fireEvent.click(button("Confirm"));
      expect(onConfirm).toHaveBeenCalledExactlyOnceWith(date(16, 0, 7));
    }
  });

  it("guards custom footer callbacks for a disabled draft and Now", () => {
    const onChange = vi.fn();
    const onConfirm = vi.fn();
    render(
      <DateTimePickerPanel
        {...display}
        value={date(15, 10, 30, 12)}
        granularity="second"
        nowProvider={() => date(16, 10, 30, 12)}
        disabledTime={time => time.getSeconds() === 12}
        onChange={onChange}
        onConfirm={onConfirm}
        components={{ Footer: ({ onNow, onConfirm }) => (
          <><button onClick={onNow}>Custom Now</button><button onClick={onConfirm}>Custom Confirm</button></>
        ) }}
      />
    );
    fireEvent.click(button("Custom Now"));
    fireEvent.click(button("Custom Confirm"));
    expect(onChange).not.toHaveBeenCalled();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("rechecks the clock when confirming and when selecting Now", () => {
    const onChange = vi.fn();
    const onConfirm = vi.fn();
    let now = date();
    render(
      <DateTimePickerPanel
        {...display}
        disablePast
        value={date()}
        nowProvider={() => now}
        onChange={onChange}
        onConfirm={onConfirm}
      />
    );
    expect(button("Confirm")).toBeEnabled();
    now = date(15, 10, 31);
    fireEvent.click(button("Confirm"));
    expect(onConfirm).not.toHaveBeenCalled();
    fireEvent.click(button("Now"));
    expect(onChange).toHaveBeenCalledExactlyOnceWith(now);
    fireEvent.click(button("Confirm"));
    expect(onConfirm).toHaveBeenCalledExactlyOnceWith(now);
  });

  it("keeps a controlled immediate panel on the value the parent accepted", () => {
    const onChange = vi.fn();
    render(<DateTimePicker {...display} open needConfirm={false} value={date()} onChange={onChange} />);
    fireEvent.click(day(16));
    expect(onChange).toHaveBeenCalledExactlyOnceWith(date(16));
    expect(day(15)).toHaveAttribute("data-selected", "true");
    expect(screen.getByTestId("datetime-summary")).toHaveTextContent("2026-05-15 10:30:00");
    expect(button("2026-05-15 10:30:00")).toBeInTheDocument();
    const hour = segment("Hour");
    fireEvent.keyDown(hour, { key: "ArrowUp" });
    expect(onChange).toHaveBeenLastCalledWith(date(15, 11));
    expect(hour).toHaveValue("10");
  });
});

describe("range constraints", () => {
  const legalRange = { from: date(18), to: date(19) };
  const presets = [
    { label: "Before min", value: { from: date(13), to: date(15) } },
    { label: "After max", value: { from: date(19), to: date(24) } },
    { label: "Disabled day", value: { from: date(16), to: date(18) } },
    { label: "Disabled time", value: { from: date(18), to: date(19, 10, 30, 12) } },
    { label: "Spans disabled day", value: validRange },
    { label: "Valid", value: legalRange }
  ];

  it("rejects invalid presets and Confirm while permitting a valid replacement", () => {
    const onChange = vi.fn();
    const onConfirm = vi.fn();
    render(
      <DateTimeRangePickerPanel
        {...display}
        value={validRange}
        showSeconds
        minDate={date(14)}
        maxDate={date(22)}
        disabledDate={wall => wall.getDate() === 16}
        disabledTime={wall => wall.getSeconds() === 12}
        excludeDisabled
        presets={presets}
        onChange={onChange}
        onConfirm={onConfirm}
      />
    );
    for (const { label } of presets.slice(0, -1)) {
      expect(button(label)).toBeDisabled();
      fireEvent.click(button(label));
    }
    expect(button("Confirm")).toBeDisabled();
    fireEvent.click(button("Confirm"));
    expect(onChange).not.toHaveBeenCalled();
    expect(onConfirm).not.toHaveBeenCalled();
    fireEvent.click(button("Valid"));
    expect(onChange).toHaveBeenCalledExactlyOnceWith(legalRange);
    fireEvent.click(button("Confirm"));
    expect(onConfirm).toHaveBeenCalledExactlyOnceWith(legalRange);
  });

  it.each(["disablePast", "disableFuture"] as const)("applies %s to both range endpoints", constraint => {
    const blockedRange = constraint === "disablePast"
      ? { from: date(14), to: date() }
      : { from: date(), to: date(16) };
    render(
      <DateTimeRangePickerPanel
        {...display}
        {...{ [constraint]: true }}
        value={blockedRange}
        nowProvider={() => date()}
        presets={[{ label: "Blocked", value: () => blockedRange }]}
      />
    );
    expect(button("Blocked")).toBeDisabled();
    expect(button("Confirm")).toBeDisabled();
    expect(button("Now")).toBeEnabled();
  });

  it.each([true, false])("handles a click across a disabled day (excludeDisabled=%s)", excludeDisabled => {
    const onChange = vi.fn();
    render(
      <DateTimeRangePicker
        {...display}
        open
        needConfirm={false}
        numberOfMonths={1}
        nowProvider={() => date()}
        disabledDate={wall => wall.getDate() === 16}
        excludeDisabled={excludeDisabled}
        onChange={onChange}
      />
    );
    fireEvent.click(day(15));
    expect(onChange).toHaveBeenCalledTimes(1);
    fireEvent.click(day(17));
    expect(onChange).toHaveBeenCalledTimes(excludeDisabled ? 1 : 2);
    if (!excludeDisabled) {
      expect(onChange).toHaveBeenLastCalledWith({ from: date(), to: date(17) });
    }
  });

  it("updates the displayed month when the controlled range changes", () => {
    const { rerender } = render(<DateTimeRangePicker {...display} open value={validRange} numberOfMonths={1} />);
    expect(day(15)).toBeInTheDocument();
    rerender(
      <DateTimeRangePicker
        {...display}
        open
        value={{ from: new Date(2040, 6, 10), to: new Date(2040, 6, 11) }}
        numberOfMonths={1}
      />
    );
    expect(document.querySelector('button[data-day="2040-07-10"]')).toBeInTheDocument();
    expect(day(15)).toBeNull();
  });
});

describe("native forms and controlled overlays", () => {
  it("validates both fields and omits disabled values from FormData", () => {
    const renderForm = (empty: boolean, disabled = false) => (
      <form data-testid="form">
        <DateTimePicker name="date" required value={empty ? null : date()} disabled={disabled} />
        <DateTimeRangePicker name="range" required value={{ from: date(), to: empty ? null : date(18) }} disabled={disabled} />
      </form>
    );
    const { rerender } = render(renderForm(true));
    const form = screen.getByTestId<HTMLFormElement>("form");
    expect(Array.from(form.querySelectorAll("input"), input => input.willValidate)).toEqual([true, true, true]);
    expect(Array.from(form.querySelectorAll(":invalid"), el => el.getAttribute("name"))).toEqual(["date", "rangeTo"]);
    expect(form.checkValidity()).toBe(false);

    rerender(renderForm(false));
    expect(form.checkValidity()).toBe(true);
    expect(Object.fromEntries(new FormData(form))).toEqual({
      date: date().toISOString(), rangeFrom: date().toISOString(), rangeTo: date(18).toISOString()
    });

    rerender(renderForm(true, true));
    expect(form.checkValidity()).toBe(true);
    expect(Array.from(new FormData(form))).toEqual([]);
    expect(Array.from(form.querySelectorAll("input"), input => input.willValidate)).toEqual([false, false, false]);
  });

  it.each(["disabled", "readOnly"] as const)("locks every commit action in a controlled open picker with %s", locked => {
    const onChange = vi.fn();
    const onOpenChange = vi.fn();
    const props = {
      ...display, [locked]: true, open: true, clearable: true, onChange, onOpenChange,
      nowProvider: () => date()
    };
    const { rerender } = render(
      <DateTimePicker {...props} value={date()} presets={[{ label: "Preset", value: date(18) }]} />
    );
    const expectLocked = () => {
      for (const control of [button("Now"), button("Preset"), button("Confirm"), button("11Hour"), day(16)]) {
        expect(control).toBeDisabled();
        fireEvent.click(control);
      }
      expect(segment("Hour")).toBeDisabled();
      fireEvent.change(segment("Hour"), { target: { value: "11" } });
      expect(document.querySelector('[data-slot="date-time-picker-clear"]')).toBeNull();
      expect(onChange).not.toHaveBeenCalled();
      expect(onOpenChange).not.toHaveBeenCalled();
    };
    expectLocked();
    rerender(
      <DateTimeRangePicker
        {...props}
        value={validRange}
        numberOfMonths={1}
        presets={[{ label: "Preset", value: validRange }]}
      />
    );
    expectLocked();
  });

  it.each([DateTimePicker, DateTimeRangePicker])("reports only an actual close transition", async Picker => {
    const onClose = vi.fn();
    const onOpenChange = vi.fn();
    const props = { ...display, onClose, onOpenChange, mode: "dialog" } as const;
    const { rerender } = render(<Picker {...props} open />);
    await userEvent.setup().keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
    rerender(<Picker {...props} open={false} />);
    expect(onClose).toHaveBeenCalledTimes(1);
    rerender(<Picker {...props} open={false} />);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("hydrates auto mode deterministically and preserves the open draft on media changes", async () => {
    const listeners = new Set<() => void>();
    const media = {
      matches: true,
      addEventListener: (_: string, fn: () => void) => listeners.add(fn),
      removeEventListener: (_: string, fn: () => void) => listeners.delete(fn)
    };
    const matchMedia = vi.fn(() => media);
    vi.stubGlobal("matchMedia", matchMedia);
    const onChange = vi.fn();
    const picker = <DateTimePicker {...display} mode="auto" defaultValue={date()} onChange={onChange} />;
    const container = document.createElement("div");
    document.body.append(container);
    container.innerHTML = renderToString(picker);
    expect(matchMedia).not.toHaveBeenCalled();
    const onRecoverableError = vi.fn();
    const root = hydrateRoot(container, picker, { onRecoverableError });
    try {
      await act(async () => {});
      expect(onRecoverableError).not.toHaveBeenCalled();
      const user = userEvent.setup();
      await user.click(button("2026-05-15 10:30:00"));
      await user.click(day(16));
      act(() => {
        media.matches = false;
        listeners.forEach(notify => notify());
      });
      expect(document.querySelector('[data-slot="popover-content"]')).toBeInTheDocument();
      expect(screen.getByTestId("datetime-summary")).toHaveTextContent("2026-05-16 10:30:00");
      await user.click(button("Confirm"));
      expect(onChange).toHaveBeenCalledExactlyOnceWith(date(16));
      await user.click(button("2026-05-16 10:30:00"));
      expect(document.querySelector('[data-slot="dialog-content"]')).toBeInTheDocument();
    } finally {
      act(() => root.unmount());
      container.remove();
    }
  });
});
