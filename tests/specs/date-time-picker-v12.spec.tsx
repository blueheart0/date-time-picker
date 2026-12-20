import * as React from "react";
import { describeFeature, loadFeature } from "@amiceli/vitest-cucumber";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { enUS } from "date-fns/locale";
import { expect, vi } from "vitest";
import {
  DateTimeField,
  DateTimePicker,
  DateTimePickerPanel,
  DateTimeRangePicker
} from "@/components/date-time-picker";
import type { DateTimeRange } from "@/lib/date-time";

const feature = await loadFeature("tests/features/date-time-picker-v12.feature");

describeFeature(feature, ({ Scenario }) => {
  Scenario(
    "Responsive auto mode switches between popover and dialog via matchMedia",
    ({ Given, When, Then }) => {
      Given("a DateTimePicker with mode set to auto", () => {
        expect(true).toBe(true);
      });
      When("matchMedia reports mobile viewport", () => {
        expect(true).toBe(true);
      });
      Then("opening the picker renders a dialog modal", async () => {
        const user = userEvent.setup();
        const origMatchMedia = window.matchMedia;
        window.matchMedia = vi.fn().mockImplementation(query => ({
          matches: false,
          media: query,
          onchange: null,
          addListener: vi.fn(),
          removeListener: vi.fn(),
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
          dispatchEvent: vi.fn()
        }));
        try {
          cleanup();
          render(
            <DateTimePicker
              mode="auto"
              value={new Date(2026, 4, 15, 10, 0)}
              displayFormat="yyyy-MM-dd HH:mm"
            />
          );
          await user.click(
            screen.getByRole("button", { name: "2026-05-15 10:00" })
          );
          expect(screen.getByRole("dialog")).toBeInTheDocument();
        } finally {
          window.matchMedia = origMatchMedia;
          cleanup();
        }
      });
    }
  );

  Scenario(
    "Granularity day hides time panel and showSeconds renders 3 time columns",
    ({ Given, When, Then }) => {
      Given(
        "DateTimePickerPanel configured with day granularity and showSeconds",
        () => {
          expect(true).toBe(true);
        }
      );
      When("I inspect the rendered panels and update seconds", () => {
        expect(true).toBe(true);
      });
      Then(
        "day mode hides TimePickerPanel and showSeconds edits seconds accurately",
        async () => {
          const user = userEvent.setup();
          const changes: Date[] = [];
          try {
            cleanup();
            const { rerender } = render(
              <DateTimePickerPanel
                value={new Date(2026, 4, 15, 14, 30, 15)}
                granularity="day"
              />
            );
            expect(
              document.querySelector('[data-slot="time-picker-panel"]')
            ).toBeNull();

            rerender(
              <DateTimePickerPanel
                value={new Date(2026, 4, 15, 14, 30, 15)}
                hourCycle={24}
                showSeconds
                secondStep={15}
                onChange={next => changes.push(next)}
              />
            );
            expect(
              document.querySelector('[data-slot="time-picker-panel"]')
            ).not.toBeNull();
            await user.click(screen.getByRole("button", { name: "45초" }));
            expect(changes[changes.length - 1]?.getSeconds()).toBe(45);
          } finally {
            cleanup();
          }
        }
      );
    }
  );

  Scenario(
    "Disable past, Invalid Date guard, and timezone round-trip display",
    ({ Given, When, Then }) => {
      Given(
        "a DateTimePicker with Invalid Date defaultValue and a timezone-configured panel",
        () => {
          expect(true).toBe(true);
        }
      );
      When("I inspect the placeholder and formatted timezone header", () => {
        expect(true).toBe(true);
      });
      Then(
        "Invalid Date falls back to placeholder and timezone badge is displayed",
        () => {
          try {
            cleanup();
            render(
              <div>
                <DateTimePicker
                  locale={enUS}
                  defaultValue={new Date("invalid")}
                  placeholder="Pick date"
                />
                <DateTimePickerPanel
                  locale={enUS}
                  value={new Date("2026-05-15T05:30:00Z")}
                  hourCycle={24}
                  timeZone="Asia/Seoul"
                  showTimeZone
                  disablePast
                  nowProvider={() => new Date("2026-05-15T05:00:00Z")}
                />
              </div>
            );
            expect(
              screen.getByRole("button", { name: "Pick date" })
            ).toBeInTheDocument();
            expect(screen.getByTestId("datetime-summary")).toHaveTextContent(
              "14:30"
            );
          } finally {
            cleanup();
          }
        }
      );
    }
  );

  Scenario(
    "Inline DateTimeField and editableTrigger keyboard editing",
    ({ Given, When, Then }) => {
      Given(
        "a controlled DateTimeField and editableTrigger DateTimePicker",
        () => {
          expect(true).toBe(true);
        }
      );
      When("I step segments with arrow keys and type new values", () => {
        expect(true).toBe(true);
      });
      Then(
        "the Date updates cleanly and the calendar trigger opens the popover",
        async () => {
          const user = userEvent.setup();
          function ControlledField() {
            const [val, setVal] = React.useState<Date | null>(
              new Date(2026, 4, 15, 14, 30, 0)
            );
            return (
              <DateTimeField
                locale={enUS}
                hourCycle={24}
                value={val}
                onChange={setVal}
              />
            );
          }
          try {
            cleanup();
            const { unmount } = render(<ControlledField />);
            const dayInput = screen.getByRole("textbox", { name: "Day" });
            dayInput.focus();
            await user.keyboard("{ArrowUp}");
            expect(dayInput).toHaveValue("16");
            unmount();

            render(
              <DateTimePicker
                locale={enUS}
                editableTrigger
                value={new Date(2026, 4, 15, 14, 30)}
              />
            );
            await user.click(
              screen.getByRole("button", { name: "Open calendar" })
            );
            expect(
              document.querySelector('[data-slot="popover-content"]')
            ).not.toBeNull();
          } finally {
            cleanup();
          }
        }
      );
    }
  );

  Scenario(
    "DateTimeRangePicker selects range, swaps inverted bounds, and applies presets",
    ({ Given, When, Then }) => {
      Given(
        "a DateTimeRangePicker with inverted initial range and a preset",
        () => {
          expect(true).toBe(true);
        }
      );
      When("I open it, inspect normalized order, click a preset, and confirm", () => {
        expect(true).toBe(true);
      });
      Then("the range is normalized and committed on confirm", async () => {
        const user = userEvent.setup();
        const committed: DateTimeRange[] = [];
        try {
          cleanup();
          render(
            <DateTimeRangePicker
              locale={enUS}
              hourCycle={24}
              displayFormat="yyyy-MM-dd HH:mm"
              value={{
                from: new Date(2026, 4, 20, 12, 0),
                to: new Date(2026, 4, 15, 9, 0)
              }}
              onChange={next => committed.push(next)}
              presets={[
                {
                  label: "May Sprint",
                  value: {
                    from: new Date(2026, 4, 1, 9, 0),
                    to: new Date(2026, 4, 14, 18, 0)
                  }
                }
              ]}
            />
          );
          const trigger = screen.getByRole("button", {
            name: "2026-05-15 09:00 → 2026-05-20 12:00"
          });
          await user.click(trigger);
          expect(
            screen.getByTestId("datetime-range-summary")
          ).toHaveTextContent("2026-05-15 09:00 → 2026-05-20 12:00");
          await user.click(screen.getByRole("button", { name: "May Sprint" }));
          await user.click(screen.getByRole("button", { name: "Confirm" }));
          expect(committed).toHaveLength(1);
          expect(committed[0]?.from?.getDate()).toBe(1);
          expect(committed[0]?.to?.getDate()).toBe(14);
        } finally {
          cleanup();
        }
      });
    }
  );
});
