import * as React from "react";
import { cleanup, render } from "@testing-library/react";
import axe from "axe-core";
import { enUS } from "date-fns/locale";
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

  it("TimePickerPanel has no axe violations", async () => {
    const { container } = render(
      <TimePickerPanel locale={enUS} value={baseDate} onChange={() => {}} />
    );
    await expectNoA11yViolations(container);
  });
});
