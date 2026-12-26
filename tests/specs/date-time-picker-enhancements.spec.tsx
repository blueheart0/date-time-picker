import * as React from "react";
import { describeFeature, loadFeature } from "@amiceli/vitest-cucumber";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, vi } from "vitest";
import {
  DateTimePicker,
  DateTimePickerPanel,
  TimePickerPanel
} from "@/components/date-time-picker";

const feature = await loadFeature(
  "tests/features/date-time-picker-enhancements.feature"
);

describeFeature(feature, ({ Scenario }) => {
  Scenario(
    "Time constraints disable invalid hours, minutes, and meridiem and clamp on day change",
    ({ Given, When, Then }) => {
      const minDate = new Date(2026, 4, 15, 14, 30, 0, 0);
      const maxDate = new Date(2026, 4, 20, 16, 0, 0, 0);

      Given(
        "a DateTimePickerPanel with minDate 2026-05-15 14:30 and maxDate 2026-05-20 16:00",
        () => {
          expect(minDate.getHours()).toBe(14);
        }
      );

      When(
        "I inspect meridiem, hour, and minute options and change to the boundary day",
        () => {
          expect(maxDate.getDate()).toBe(20);
        }
      );

      Then(
        "invalid time controls are disabled and boundary day selection clamps the time",
        async () => {
          const user = userEvent.setup();
          const changes: Date[] = [];
          try {
            cleanup();
            render(
              <DateTimePickerPanel
                value={new Date(2026, 4, 15, 14, 30, 0, 0)}
                minDate={minDate}
                maxDate={maxDate}
                minuteStep={15}
                onChange={next => changes.push(next)}
              />
            );

            expect(screen.getByRole("button", { name: "AM" })).toBeDisabled();
            expect(
              screen.getByRole("button", { name: "PM" })
            ).not.toBeDisabled();
            expect(
              screen.getByRole("button", { name: "01시" })
            ).toBeDisabled();
            expect(
              screen.getByRole("button", { name: "02시" })
            ).not.toBeDisabled();
            expect(
              screen.getByRole("button", { name: "15분" })
            ).toBeDisabled();
            expect(
              screen.getByRole("button", { name: "30분" })
            ).not.toBeDisabled();

            // Select day 16 at 18:00 then move to max boundary day 20 (max 16:00)
            const day16 = document.querySelector<HTMLButtonElement>(
              'button[data-day="2026-05-16"]'
            );
            expect(day16).not.toBeNull();
            await user.click(day16!);
            await user.click(screen.getByRole("button", { name: "06시" }));
            const day20 = document.querySelector<HTMLButtonElement>(
              'button[data-day="2026-05-20"]'
            );
            expect(day20).not.toBeNull();
            await user.click(day20!);

            const last = changes[changes.length - 1];
            expect(last).toBeDefined();
            expect(last!.getDate()).toBe(20);
            expect(last!.getHours()).toBe(16);
            expect(last!.getMinutes()).toBe(0);
          } finally {
            cleanup();
          }
        }
      );
    }
  );

  Scenario(
    "Continuous 24-hour typing, segment focus navigation, meridiem shortcuts, scroll, and custom AM/PM labels",
    ({ Given, When, Then }) => {
      Given(
        "a TimePickerPanel with scrollIntoView mocked and custom AM/PM labels",
        () => {
          expect(true).toBe(true);
        }
      );

      When(
        "I type 14 in 24-hour mode, navigate segments with arrow keys, and press a/p keys in 12-hour mode",
        () => {
          expect(true).toBe(true);
        }
      );

      Then(
        "typing is not overwritten, focus moves between segments, shortcuts switch meridiem, and selected options scroll into view",
        async () => {
          const user = userEvent.setup();
          const originalScrollIntoView = HTMLElement.prototype.scrollIntoView;
          const scrollSpy = vi.fn();
          HTMLElement.prototype.scrollIntoView = scrollSpy;

          function Controlled24() {
            const [val, setVal] = React.useState(
              new Date(2026, 4, 15, 9, 30, 0, 0)
            );
            return (
              <TimePickerPanel value={val} onChange={setVal} hourCycle={24} />
            );
          }

          function Controlled12() {
            const [val, setVal] = React.useState(
              new Date(2026, 4, 15, 9, 30, 0, 0)
            );
            return (
              <TimePickerPanel
                value={val}
                onChange={setVal}
                hourCycle={12}
                labels={{ am: "오전", pm: "오후" }}
              />
            );
          }

          try {
            cleanup();
            const { unmount } = render(<Controlled24 />);
            expect(scrollSpy).toHaveBeenCalled();

            const hourInput = screen.getByRole("textbox", { name: "시" });
            const minuteInput = screen.getByRole("textbox", { name: "분" });

            await user.clear(hourInput);
            await user.type(hourInput, "14");
            expect(hourInput).toHaveValue("14");
            expect(minuteInput).toHaveFocus();

            await user.keyboard("{ArrowLeft}");
            expect(hourInput).toHaveFocus();

            await user.keyboard("{ArrowRight}");
            expect(minuteInput).toHaveFocus();

            unmount();

            render(<Controlled12 />);
            expect(
              screen.getByRole("button", { name: "오전" })
            ).toHaveAttribute("aria-pressed", "true");
            expect(
              screen.getByRole("button", { name: "오후" })
            ).toHaveAttribute("aria-pressed", "false");

            const hour12Input = screen.getByRole("textbox", { name: "시" });
            hour12Input.focus();
            await user.keyboard("p");
            expect(
              screen.getByRole("button", { name: "오후" })
            ).toHaveAttribute("aria-pressed", "true");

            await user.keyboard("a");
            expect(
              screen.getByRole("button", { name: "오전" })
            ).toHaveAttribute("aria-pressed", "true");
          } finally {
            HTMLElement.prototype.scrollIntoView = originalScrollIntoView;
            cleanup();
          }
        }
      );
    }
  );

  Scenario(
    "Quick presets and instant apply mode without confirm actions",
    ({ Given, When, Then }) => {
      Given(
        "a DateTimePicker with presets and needConfirm set to false",
        () => {
          expect(true).toBe(true);
        }
      );

      When("I open the popover and click a preset button", () => {
        expect(true).toBe(true);
      });

      Then(
        "confirm and cancel buttons are hidden and onChange emits immediately",
        async () => {
          const user = userEvent.setup();
          const calls: Array<Date | null> = [];
          const presetDate = new Date(2026, 4, 22, 11, 0, 0, 0);

          try {
            cleanup();
            render(
              <DateTimePicker
                value={new Date(2026, 4, 15, 10, 0, 0, 0)}
                onChange={next => calls.push(next)}
                needConfirm={false}
                displayFormat="yyyy-MM-dd HH:mm"
                presets={[
                  { label: "오전 11시", value: presetDate },
                  {
                    label: "1시간 뒤",
                    value: now => new Date(now.getTime() + 60 * 60 * 1000)
                  }
                ]}
                nowProvider={() => new Date(2026, 4, 15, 10, 0, 0, 0)}
              />
            );

            await user.click(
              screen.getByRole("button", { name: "2026-05-15 10:00" })
            );
            expect(
              screen.queryByRole("button", { name: "확인" })
            ).not.toBeInTheDocument();
            expect(
              screen.queryByRole("button", { name: "취소" })
            ).not.toBeInTheDocument();
            expect(
              screen.getByRole("button", { name: "현재" })
            ).toBeInTheDocument();

            await user.click(
              screen.getByRole("button", { name: "오전 11시" })
            );
            expect(calls).toHaveLength(1);
            expect(calls[0]?.getDate()).toBe(22);
            expect(calls[0]?.getHours()).toBe(11);
            expect(calls[0]?.getMinutes()).toBe(0);
          } finally {
            cleanup();
          }
        }
      );
    }
  );

  Scenario(
    "Form integration attributes, readOnly, and keyboard clear",
    ({ Given, When, Then }) => {
      Given(
        "a clearable DateTimePicker with id, name, required, aria-invalid, and aria-describedby",
        () => {
          expect(true).toBe(true);
        }
      );

      When(
        "I check the form input, press Backspace on the trigger, and test readOnly mode",
        () => {
          expect(true).toBe(true);
        }
      );

      Then(
        "form attributes are applied, Backspace clears the value, and readOnly blocks opening and clearing",
        async () => {
          const user = userEvent.setup();
          const initial = new Date(2026, 4, 15, 10, 30, 0, 0);
          const calls: Array<Date | null> = [];

          try {
            cleanup();
            const { rerender } = render(
              <DateTimePicker
                id="appointment-input"
                name="appointment"
                required
                aria-invalid={true}
                aria-describedby="appointment-error"
                clearable
                value={initial}
                onChange={next => calls.push(next)}
                displayFormat="yyyy-MM-dd HH:mm"
              />
            );

            const trigger = screen.getByRole("button", {
              name: "2026-05-15 10:30"
            });
            expect(trigger).toHaveAttribute("id", "appointment-input");
            expect(trigger).toHaveAttribute("aria-invalid", "true");
            expect(trigger).toHaveAttribute(
              "aria-describedby",
              "appointment-error"
            );

            const formInput = document.querySelector<HTMLInputElement>(
              'input[type="text"][name="appointment"]'
            );
            expect(formInput).not.toBeNull();
            expect(formInput?.required).toBe(true);
            expect(formInput?.value).toBe(initial.toISOString());

            trigger.focus();
            await user.keyboard("{Backspace}");
            expect(calls).toEqual([null]);

            rerender(
              <DateTimePicker
                id="appointment-input"
                name="appointment"
                readOnly
                clearable
                value={initial}
                onChange={next => calls.push(next)}
                displayFormat="yyyy-MM-dd HH:mm"
              />
            );

            const readOnlyTrigger = screen.getByRole("button", {
              name: "2026-05-15 10:30"
            });
            expect(readOnlyTrigger).toHaveAttribute("aria-readonly", "true");
            expect(
              screen.queryByRole("button", { name: "선택 초기화" })
            ).not.toBeInTheDocument();

            await user.click(readOnlyTrigger);
            expect(
              document.querySelector('[data-slot="popover-content"]')
            ).toBeNull();
          } finally {
            cleanup();
          }
        }
      );
    }
  );
});
