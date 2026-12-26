import * as React from "react";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { arSA, enUS, faIR } from "date-fns/locale";
import { afterEach, describe, expect, it } from "vitest";
import {
  DateTimeField,
  DateTimePicker,
  DateTimePickerPanel,
  DateTimeRangePickerPanel,
  TimePickerPanel
} from "@/components/date-time-picker";

afterEach(() => {
  cleanup();
});

async function expectNoA11yViolations(container: HTMLElement) {
  const results = await axe.run(container, {
    rules: {
      // jsdom does not compute color contrast reliably
      "color-contrast": { enabled: false },
      region: { enabled: false }
    }
  });
  expect(results.violations).toEqual([]);
}

describe("Accessibility (axe-core)", () => {
  const baseDate = new Date(2026, 4, 15, 14, 30, 0, 0);

  it("DateTimePicker trigger has no axe violations", async () => {
    const { container } = render(
      <DateTimePicker locale={enUS} value={baseDate} clearable />
    );
    await expectNoA11yViolations(container);
  });

  it("DateTimePickerPanel has no axe violations", async () => {
    const { container } = render(
      <DateTimePickerPanel locale={enUS} value={baseDate} showSeconds />
    );
    await expectNoA11yViolations(container);
  });

  it("DateTimeRangePickerPanel has no axe violations", async () => {
    const { container } = render(
      <DateTimeRangePickerPanel
        locale={enUS}
        numberOfMonths={1}
        value={{
          from: new Date(2026, 4, 15, 9, 0, 0),
          to: new Date(2026, 4, 18, 18, 0, 0)
        }}
      />
    );
    await expectNoA11yViolations(container);
  });

  it("DateTimeField has no axe violations", async () => {
    const { container } = render(
      <DateTimeField
        locale={enUS}
        value={baseDate}
        onChange={() => {}}
        showSeconds
        timeZone="Asia/Seoul"
        showTimeZone
      />
    );
    await expectNoA11yViolations(container);
  });

  it.each([
    ["DateTimeField", <DateTimeField id="appointment" locale={enUS} dateOrder="dmy" value={baseDate} onChange={() => {}} />],
    ["editable DateTimePicker", <DateTimePicker id="appointment" locale={enUS} dateOrder="dmy" value={baseDate} editableTrigger />]
  ])("connects an external label to the first segment of %s", async (_, field) => {
    const user = userEvent.setup();
    const { container } = render(
      <>
        <label htmlFor="appointment">Appointment</label>
        {field}
      </>
    );
    const label = screen.getByText<HTMLLabelElement>("Appointment");
    const group = screen.getByRole("group");
    const [firstSegment] = within(group).getAllByRole("textbox");
    expect(firstSegment).toHaveValue("15");
    expect(label.control).toBe(firstSegment);
    expect(screen.getByLabelText("Appointment")).toBe(firstSegment);
    expect(firstSegment).toHaveAccessibleName("Appointment");
    await user.click(label);
    expect(firstSegment).toHaveFocus();
    await expectNoA11yViolations(container);
  });

  it("passes ARIA names through the editable picker to its group and first segment", () => {
    const { rerender } = render(
      <DateTimePicker locale={enUS} value={baseDate} editableTrigger aria-label="Appointment" />
    );
    expect(screen.getByRole("group", { name: "Appointment" })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Appointment" })).toBeInTheDocument();
    rerender(
      <>
        <span id="appointment-name">Departure</span>
        <DateTimePicker locale={enUS} value={baseDate} editableTrigger aria-labelledby="appointment-name" />
      </>
    );
    expect(screen.getByRole("group", { name: "Departure" })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Departure" })).toBeInTheDocument();
  });

  it("moves between linked range tabs and announces the updated draft with a hidden header", async () => {
    const user = userEvent.setup();
    render(
      <DateTimeRangePickerPanel
        locale={enUS}
        hourCycle={24}
        headerVariant="none"
        displayFormat="yyyy-MM-dd HH:mm"
        value={{ from: baseDate, to: new Date(2026, 4, 18, 18) }}
      />
    );
    const [start, end] = within(screen.getByRole("tablist")).getAllByRole("tab");
    if (!start || !end) throw new Error("Expected Start and End tabs");
    const summary = screen.getByTestId("datetime-range-summary");
    expect(summary).toHaveAttribute("aria-live", "polite");
    expect(summary).toHaveAttribute("aria-atomic", "true");
    expect(summary).toHaveTextContent("2026-05-15 14:30 → 2026-05-18 18:00");

    function expectActiveTab(active: HTMLElement, inactive: HTMLElement, name: string) {
      const panel = screen.getByRole("tabpanel", { name });
      expect(active).toHaveAttribute("aria-selected", "true");
      expect(active).toHaveAttribute("tabindex", "0");
      expect(active).toHaveAttribute("aria-controls", panel.id);
      expect(panel).toHaveAttribute("aria-labelledby", active.id);
      expect(inactive).toHaveAttribute("aria-selected", "false");
      expect(inactive).toHaveAttribute("tabindex", "-1");
      expect(document.getElementById(inactive.getAttribute("aria-controls")!)).toHaveAttribute("hidden");
    }

    await user.click(start);
    expectActiveTab(start, end, "Start");
    await user.keyboard("{ArrowRight}");
    await waitFor(() => expect(end).toHaveFocus());
    expectActiveTab(end, start, "End");
    await user.keyboard("{ArrowLeft}");
    await waitFor(() => expect(start).toHaveFocus());
    expectActiveTab(start, end, "Start");
    await user.keyboard("{End}");
    await waitFor(() => expect(end).toHaveFocus());
    await user.keyboard("{Home}");
    await waitFor(() => expect(start).toHaveFocus());
    await user.tab();
    expect(within(screen.getByRole("tabpanel", { name: "Start" })).getByRole("textbox", { name: "Hour" })).toHaveFocus();
    await user.keyboard("{ArrowUp}");
    expect(summary).toHaveTextContent("2026-05-15 15:30 → 2026-05-18 18:00");
  });

  it("open RTL Arabic islamic-umalqura DateTimePicker has no axe violations", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <DateTimePicker
        locale={arSA}
        calendar="islamic-umalqura"
        value={baseDate}
        minDate={new Date(2025, 0, 1)}
        maxDate={new Date(2027, 11, 31)}
        minuteStep={30}
      />
    );
    await user.click(
      container.querySelector<HTMLElement>(
        '[data-slot="date-time-picker-trigger"]'
      )!
    );

    // The overlay is portalled outside `container`.
    const content = document.querySelector<HTMLElement>(
      '[data-slot="popover-content"]'
    );
    expect(content).toHaveAttribute("dir", "rtl");
    await expectNoA11yViolations(container);
    await expectNoA11yViolations(content!);
  }, 30_000);

  it("faIR persian DateTimePickerPanel has no axe violations", async () => {
    const { container } = render(
      <DateTimePickerPanel
        locale={faIR}
        calendar="persian"
        value={baseDate}
        minDate={new Date(2025, 0, 1)}
        maxDate={new Date(2027, 11, 31)}
        minuteStep={30}
      />
    );
    await expectNoA11yViolations(container);
  }, 30_000);

  it("TimePickerPanel has no axe violations", async () => {
    const { container } = render(
      <TimePickerPanel locale={enUS} value={baseDate} onChange={() => {}} />
    );
    await expectNoA11yViolations(container);
  });
});
