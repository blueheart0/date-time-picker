import { cleanup, fireEvent, render } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Calendar } from "@/components/ui/calendar";
import {
  DateTimePicker,
  DateTimePickerPanel,
  DateTimeRangePicker,
  TimePickerPanel,
  dtpMotionClassMap,
  type DateTimePickerMotion
} from "@/components/date-time-picker";

const VALUE = new Date(2026, 4, 15, 9, 30);
const MOTIONS: DateTimePickerMotion[] = ["default", "spring", "subtle", "none"];

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function query(selector: string): HTMLElement {
  const element = document.querySelector<HTMLElement>(selector);
  if (!element) {
    throw new Error(`Missing element: ${selector}`);
  }
  return element;
}

function expectMotion(selector: string, motion: DateTimePickerMotion) {
  const element = query(selector);
  expect(element).toHaveAttribute("data-motion", motion);
  for (const [name, className] of Object.entries(dtpMotionClassMap)) {
    if (!className) continue;
    expect(element.classList.contains(className)).toBe(name === motion);
  }
}

describe("motion prop", () => {
  it.each(MOTIONS)("applies %s to the popover picker", motion => {
    render(<DateTimePicker motion={motion} value={VALUE} defaultOpen />);

    expectMotion('[data-slot="date-time-picker"]', motion);
    expectMotion('[data-slot="popover-content"]', motion);
    expectMotion('[data-slot="date-time-picker-panel"]', motion);
    expectMotion('[data-slot="time-picker-panel"]', motion);
  });

  it.each(MOTIONS)("applies %s to the dialog picker", motion => {
    render(
      <DateTimePicker motion={motion} mode="dialog" value={VALUE} defaultOpen />
    );

    expectMotion('[data-slot="dialog-content"]', motion);
    expect(query('[data-slot="dialog-overlay"]')).toHaveAttribute(
      "data-motion",
      motion
    );
  });

  it.each(MOTIONS)("applies %s to the range picker", motion => {
    render(
      <DateTimeRangePicker
        motion={motion}
        value={{ from: VALUE, to: VALUE }}
        defaultOpen
      />
    );

    expectMotion('[data-slot="date-time-range-picker"]', motion);
    expectMotion('[data-slot="popover-content"]', motion);
    expectMotion('[data-slot="date-time-range-picker-panel"]', motion);
  });
});

describe("Calendar month transition", () => {
  const next = () => fireEvent.click(query(".rdp-button_next"));
  const previous = () => fireEvent.click(query(".rdp-button_previous"));

  it("marks direction and alternates parity without remounting", () => {
    render(<Calendar mode="single" defaultMonth={VALUE} />);
    const grid = query('[data-slot="calendar-month-grid"]');
    expect(grid).not.toHaveAttribute("data-month-transition");

    next();
    expect(grid).toHaveAttribute("data-month-transition", "forward-0");
    next();
    expect(grid).toHaveAttribute("data-month-transition", "forward-1");
    previous();
    expect(grid).toHaveAttribute("data-month-transition", "backward-0");
    previous();
    expect(grid).toHaveAttribute("data-month-transition", "backward-1");
    expect(query('[data-slot="calendar-month-grid"]')).toBe(grid);
  });

  it("follows a controlled month prop", () => {
    const { rerender } = render(
      <Calendar mode="single" month={new Date(2026, 4, 1)} />
    );
    const grid = query('[data-slot="calendar-month-grid"]');

    rerender(<Calendar mode="single" month={new Date(2026, 5, 1)} />);
    expect(grid).toHaveAttribute("data-month-transition", "forward-0");

    rerender(<Calendar mode="single" month={new Date(2026, 5, 20)} />);
    expect(grid).toHaveAttribute("data-month-transition", "forward-0");

    rerender(<Calendar mode="single" month={new Date(2026, 3, 1)} />);
    expect(grid).toHaveAttribute("data-month-transition", "backward-1");
    expect(query('[data-slot="calendar-month-grid"]')).toBe(grid);
  });
});

describe("header summary tick", () => {
  it("toggles only after the selection changes", () => {
    const { rerender } = render(<DateTimePickerPanel value={VALUE} />);
    const summary = query('[data-testid="datetime-summary"]');
    expect(summary).not.toHaveAttribute("data-summary-tick");

    rerender(<DateTimePickerPanel value={new Date(2026, 4, 16, 9, 30)} />);
    expect(summary).toHaveAttribute("data-summary-tick", "0");

    rerender(<DateTimePickerPanel value={new Date(2026, 4, 16, 10, 30)} />);
    expect(summary).toHaveAttribute("data-summary-tick", "1");
  });
});

describe("TimePickerPanel scroll behavior", () => {
  function renderAndChange(motion?: DateTimePickerMotion) {
    const scroll = vi
      .spyOn(Element.prototype, "scrollIntoView")
      .mockImplementation(() => {});
    const onChange = () => {};
    const { rerender } = render(
      <TimePickerPanel value={VALUE} onChange={onChange} motion={motion} />
    );

    expect(scroll).toHaveBeenCalled();
    for (const [options] of scroll.mock.calls) {
      expect(options).toEqual({ block: "nearest" });
    }
    scroll.mockClear();

    rerender(
      <TimePickerPanel
        value={new Date(2026, 4, 15, 10, 45)}
        onChange={onChange}
        motion={motion}
      />
    );
    expect(scroll).toHaveBeenCalled();
    return scroll;
  }

  it("scrolls smoothly on later changes", () => {
    const scroll = renderAndChange();
    expect(scroll).toHaveBeenLastCalledWith({
      block: "nearest",
      behavior: "smooth"
    });
  });

  it('jumps when motion="none"', () => {
    const scroll = renderAndChange("none");
    expect(scroll).toHaveBeenLastCalledWith({
      block: "nearest",
      behavior: "auto"
    });
  });

  it("jumps when the user prefers reduced motion", () => {
    const original = window.matchMedia;
    vi.spyOn(window, "matchMedia").mockImplementation(query => ({
      ...original(query),
      matches: query === "(prefers-reduced-motion: reduce)"
    }));

    const scroll = renderAndChange();
    expect(scroll).toHaveBeenLastCalledWith({
      block: "nearest",
      behavior: "auto"
    });
  });
});

describe("motion accessibility", () => {
  it.each(["spring", "none"] as const)(
    "has no axe violations with motion=%s",
    async motion => {
      render(<DateTimePicker motion={motion} value={VALUE} defaultOpen />);

      const results = await axe.run(query('[data-slot="popover-content"]'), {
        // jsdom has no layout or canvas, so contrast cannot be computed.
        rules: { "color-contrast": { enabled: false } }
      });

      expect(results.violations).toEqual([]);
    }
  );
});
