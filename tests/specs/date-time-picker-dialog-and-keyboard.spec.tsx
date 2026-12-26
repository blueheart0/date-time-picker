import * as React from "react";
import { describeFeature, loadFeature } from "@amiceli/vitest-cucumber";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { enUS } from "date-fns/locale";
import { expect } from "vitest";
import { CalendarDayButton } from "@/components/ui/calendar";
import {
  DateTimePicker,
  DateTimePickerPanel
} from "@/components/date-time-picker";

const feature = await loadFeature(
  "tests/features/date-time-picker-dialog-and-keyboard.feature"
);

function CustomMarkerDayButton(
  props: React.ComponentProps<typeof CalendarDayButton>
) {
  return (
    <CalendarDayButton
      {...props}
      data-custom-day={props.day.date.getDate() === 12 ? "marker" : undefined}
    />
  );
}

describeFeature(feature, ({ Scenario }) => {
  Scenario(
    "Dialog mode opens via trigger and supports clearable state",
    ({ Given, When, Then }) => {
      const initialValue = new Date(2026, 4, 15, 10, 30, 0, 0);

      Given(
        "a clearable dialog DateTimePicker with initial value 2026-05-15 10:30",
        () => {
          expect(initialValue.getHours()).toBe(10);
        }
      );

      When("I open the dialog, select day 18, confirm, and clear", () => {
        expect(initialValue.getDate()).toBe(15);
      });

      Then(
        "dialog commits 2026-05-18 10:30, closes, and emits null on clear",
        async () => {
          const user = userEvent.setup();
          const calls: Array<Date | null> = [];
          try {
            cleanup();
            const { rerender } = render(
              <DateTimePicker
                mode="dialog"
                clearable
                value={initialValue}
                onChange={next => calls.push(next)}
                displayFormat="yyyy-MM-dd HH:mm"
              />
            );

            await user.click(
              screen.getByRole("button", { name: "2026-05-15 10:30" })
            );

            expect(screen.getByRole("dialog")).toBeInTheDocument();
            expect(
              document.querySelector('[data-slot="popover-content"]')
            ).toBeNull();
            expect(
              document.querySelector('[data-slot="dialog-close"]')
            ).toBeNull();
            expect(screen.getByText("날짜 및 시간 선택")).toBeInTheDocument();
            expect(
              screen.getByText(
                "달력에서 날짜를 고르고 시간과 분을 선택한 뒤 확인 버튼을 누르세요."
              )
            ).toBeInTheDocument();
            expect(screen.getByTestId("datetime-summary")).toHaveTextContent(
              "2026-05-15 10:30"
            );

            const dayButton = document.querySelector<HTMLButtonElement>(
              'button[data-day="2026-05-18"]'
            );
            expect(dayButton).not.toBeNull();
            await user.click(dayButton!);
            await user.click(screen.getByRole("button", { name: "확인" }));

            expect(calls).toHaveLength(1);
            const committed = calls[0] as Date;
            expect(committed.getDate()).toBe(18);
            expect(committed.getHours()).toBe(10);
            expect(committed.getMinutes()).toBe(30);
            expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

            rerender(
              <DateTimePicker
                mode="dialog"
                clearable
                value={new Date(2026, 5, 20, 14, 10, 0, 0)}
                onChange={next => calls.push(next)}
                displayFormat="yyyy-MM-dd HH:mm"
              />
            );
            await user.click(
              screen.getByRole("button", { name: "2026-06-20 14:10" })
            );
            expect(screen.getByTestId("datetime-summary")).toHaveTextContent(
              "2026-06-20 14:10"
            );
            await user.click(screen.getByRole("button", { name: "취소" }));

            await user.click(
              screen.getByRole("button", { name: "선택 초기화" })
            );
            expect(calls[calls.length - 1]).toBeNull();
          } finally {
            cleanup();
          }
        }
      );
    }
  );

  Scenario(
    "Externally controlled dialog with hideTrigger",
    ({ Given, When, Then }) => {
      const initialValue = new Date(2026, 4, 15, 10, 30, 0, 0);

      Given(
        "a dialog DateTimePicker with hideTrigger and open set to true",
        () => {
          expect(initialValue.getFullYear()).toBe(2026);
        }
      );

      When("I click cancel inside the modal", () => {
        expect(true).toBe(true);
      });

      Then(
        "no trigger is rendered, onOpenChange receives false, and onClose waits for the parent",
        async () => {
          const user = userEvent.setup();
          const openChangeCalls: boolean[] = [];
          let closeCount = 0;
          try {
            cleanup();
            render(
              <DateTimePicker
                mode="dialog"
                hideTrigger
                open={true}
                onOpenChange={next => openChangeCalls.push(next)}
                onClose={() => {
                  closeCount += 1;
                }}
                value={initialValue}
                displayFormat="yyyy-MM-dd HH:mm"
              />
            );

            expect(
              document.querySelector('[data-slot="date-time-picker-trigger"]')
            ).toBeNull();
            expect(screen.getByRole("dialog")).toBeInTheDocument();

            await user.click(screen.getByRole("button", { name: "취소" }));

            expect(openChangeCalls).toEqual([false]);
            expect(closeCount).toBe(0);
            expect(screen.getByRole("dialog")).toBeInTheDocument();
          } finally {
            cleanup();
          }
        }
      );
    }
  );

  Scenario(
    "24-hour cycle keyboard direct input, arrow stepping, and invalid blur restore",
    ({ Given, When, Then }) => {
      const initialValue = new Date(2026, 4, 15, 23, 55, 0, 0);

      Given(
        "an inline DateTimePickerPanel in 24-hour mode with value 2026-05-15 23:55 and minuteStep 5",
        () => {
          expect(initialValue.getHours()).toBe(23);
        }
      );

      When(
        "I type valid times, press arrow keys, and blur invalid values",
        () => {
          expect(initialValue.getMinutes()).toBe(55);
        }
      );

      Then(
        "AM/PM toggle stays hidden and inputs update, step, and restore accurately",
        async () => {
          const user = userEvent.setup();
          try {
            cleanup();
            const { rerender } = render(
              <DateTimePickerPanel
                value={initialValue}
                hourCycle={24}
                minuteStep={5}
                displayFormat="yyyy-MM-dd HH:mm"
              />
            );

            expect(
              screen.queryByRole("group", { name: "오전/오후" })
            ).not.toBeInTheDocument();
            expect(
              screen.getByRole("button", { name: "00시" })
            ).toBeInTheDocument();
            expect(
              screen.getByRole("button", { name: "23시" })
            ).toBeInTheDocument();

            const hourInput = screen.getByRole("textbox", { name: "시" });
            const minuteInput = screen.getByRole("textbox", { name: "분" });
            fireEvent.change(hourInput, { target: { value: "18" } });
            fireEvent.change(minuteInput, { target: { value: "45" } });

            expect(screen.getByTestId("datetime-summary")).toHaveTextContent(
              "2026-05-15 18:45"
            );

            const arrowUpNotCanceled = fireEvent.keyDown(hourInput, {
              key: "ArrowUp"
            });
            expect(arrowUpNotCanceled).toBe(false);
            expect(hourInput).toHaveValue("19");

            const arrowDownNotCanceled = fireEvent.keyDown(minuteInput, {
              key: "ArrowDown"
            });
            expect(arrowDownNotCanceled).toBe(false);
            expect(minuteInput).toHaveValue("40");

            const enterNotCanceled = fireEvent.keyDown(minuteInput, {
              key: "Enter"
            });
            expect(enterNotCanceled).toBe(true);
            expect(screen.getByTestId("datetime-summary")).toHaveTextContent(
              "2026-05-15 19:40"
            );

            await user.click(hourInput);
            fireEvent.change(hourInput, { target: { value: "99" } });
            expect(hourInput).toHaveValue("99");
            fireEvent.blur(hourInput);
            fireEvent.change(minuteInput, { target: { value: "99" } });
            expect(minuteInput).toHaveValue("99");
            fireEvent.blur(minuteInput);

            expect(screen.getByTestId("datetime-summary")).toHaveTextContent(
              "2026-05-15 19:40"
            );
            expect(screen.getByRole("textbox", { name: "시" })).toHaveValue(
              "19"
            );
            expect(screen.getByRole("textbox", { name: "분" })).toHaveValue(
              "40"
            );

            rerender(
              <DateTimePickerPanel
                value={initialValue}
                hourCycle={12}
                minuteStep={15}
                displayFormat="yyyy-MM-dd HH:mm"
              />
            );
            expect(
              screen.queryByRole("button", { name: "23시" })
            ).not.toBeInTheDocument();
            expect(
              screen.queryByRole("button", { name: "05분" })
            ).not.toBeInTheDocument();
            expect(
              screen.getByRole("button", { name: "15분" })
            ).toBeInTheDocument();
          } finally {
            cleanup();
          }
        }
      );
    }
  );

  Scenario(
    "Custom DayButton slot and disabled picker state",
    ({ Given, When, Then }) => {
      const initialValue = new Date(2026, 4, 15, 10, 0, 0, 0);

      Given(
        "a DateTimePicker with a custom DayButton slot and disabled trigger variant",
        () => {
          expect(initialValue.getDate()).toBe(15);
        }
      );

      When("I check the disabled trigger and click custom day 12", () => {
        expect(initialValue.getHours()).toBe(10);
      });

      Then(
        "the disabled trigger blocks clicks and custom DayButton updates the date",
        async () => {
          const user = userEvent.setup();
          const changeCalls: Date[] = [];
          try {
            cleanup();
            render(
              <div>
                <DateTimePicker
                  disabled
                  clearable
                  value={initialValue}
                  placeholder="비활성 피커"
                />
                <DateTimePickerPanel
                  value={initialValue}
                  onChange={next => changeCalls.push(next)}
                  components={{ DayButton: CustomMarkerDayButton }}
                  displayFormat="yyyy-MM-dd HH:mm"
                />
              </div>
            );

            const disabledTrigger = document.querySelector<HTMLButtonElement>(
              '[data-slot="date-time-picker-trigger"]'
            );
            expect(disabledTrigger).toBeDisabled();
            expect(
              screen.queryByRole("button", { name: "선택 초기화" })
            ).not.toBeInTheDocument();

            const customDay = document.querySelector<HTMLButtonElement>(
              '[data-custom-day="marker"]'
            );
            expect(customDay).not.toBeNull();
            await user.click(customDay!);

            expect(screen.getByTestId("datetime-summary")).toHaveTextContent(
              "2026-05-12 10:00"
            );
            expect(changeCalls).toHaveLength(1);
          } finally {
            cleanup();
          }
        }
      );
    }
  );

  Scenario(
    "PM to AM switch, prop sync, hidden footer, and custom labels",
    ({ Given, When, Then }) => {
      const pmInitial = new Date(2026, 4, 15, 15, 30, 0, 0);
      const syncedValue = new Date(2026, 6, 4, 8, 5, 0, 0);

      Given(
        "a DateTimePickerPanel with PM value 2026-05-15 15:30 and custom labels",
        () => {
          expect(pmInitial.getHours()).toBe(15);
        }
      );

      When(
        "I switch to AM, rerender with a new value, and toggle showFooter off",
        () => {
          expect(syncedValue.getMonth()).toBe(6);
        }
      );

      Then(
        "AM switches to 03:30, external value syncs, footer hides, and labels apply",
        async () => {
          const user = userEvent.setup();
          try {
            cleanup();
            const customLabels = {
              selected: "Chosen",
              now: "Today",
              cancel: "Dismiss",
              confirm: "Apply",
              hour: "HR",
              minute: "MIN",
              meridiem: "AM/PM"
            };

            const { rerender } = render(
              <DateTimePickerPanel
                value={pmInitial}
                displayFormat="yyyy-MM-dd HH:mm"
                labels={customLabels}
              />
            );

            expect(screen.getByText("Chosen")).toBeInTheDocument();
            expect(
              screen.getByRole("button", { name: "Today" })
            ).toBeInTheDocument();
            expect(
              screen.getByRole("button", { name: "Dismiss" })
            ).toBeInTheDocument();
            expect(
              screen.getByRole("button", { name: "Apply" })
            ).toBeInTheDocument();
            expect(screen.getByRole("textbox", { name: "HR" })).toHaveValue(
              "03"
            );
            expect(screen.getByRole("textbox", { name: "MIN" })).toHaveValue(
              "30"
            );
            expect(
              screen.getByRole("group", { name: "AM/PM" })
            ).toBeInTheDocument();

            await user.click(screen.getByRole("button", { name: "AM" }));
            expect(screen.getByTestId("datetime-summary")).toHaveTextContent(
              "2026-05-15 03:30"
            );
            expect(
              screen.getByRole("button", { name: "AM" })
            ).toHaveAttribute("aria-pressed", "true");

            const nextMonthButton = document.querySelector<HTMLButtonElement>(
              ".rdp-button_next"
            );
            expect(nextMonthButton).not.toBeNull();
            await user.click(nextMonthButton!);
            expect(
              document.querySelector('button[data-day="2026-06-15"]')
            ).not.toBeNull();

            await user.click(screen.getByRole("button", { name: "Dismiss" }));
            expect(screen.getByTestId("datetime-summary")).toHaveTextContent(
              "2026-05-15 15:30"
            );
            expect(
              document.querySelector('button[data-day="2026-05-15"]')
            ).not.toBeNull();

            rerender(
              <DateTimePickerPanel
                value={syncedValue}
                showFooter={false}
                displayFormat="yyyy-MM-dd HH:mm"
                labels={customLabels}
              />
            );

            expect(screen.getByTestId("datetime-summary")).toHaveTextContent(
              "2026-07-04 08:05"
            );
            expect(
              document.querySelector('button[data-day="2026-07-04"]')
            ).not.toBeNull();
            expect(screen.getByRole("textbox", { name: "HR" })).toHaveValue(
              "08"
            );
            expect(screen.getByRole("textbox", { name: "MIN" })).toHaveValue(
              "05"
            );
            expect(
              screen.queryByRole("button", { name: "Today" })
            ).not.toBeInTheDocument();
            expect(
              screen.queryByRole("button", { name: "Dismiss" })
            ).not.toBeInTheDocument();
            expect(
              screen.queryByRole("button", { name: "Apply" })
            ).not.toBeInTheDocument();
          } finally {
            cleanup();
          }
        }
      );
    }
  );

  Scenario(
    "Theme, density, style, classNames forwarding and automatic English defaults",
    ({ Given, When, Then }) => {
      const sampleValue = new Date(2026, 4, 15, 14, 30, 0, 0);

      Given(
        "a DateTimePicker configured with emerald theme, compact density, inline variables, classNames, and enUS locale",
        () => {
          expect(sampleValue.getHours()).toBe(14);
        }
      );

      When("I open the popover overlay", () => {
        expect(sampleValue.getMinutes()).toBe(30);
      });

      Then(
        "theme classes, styles, slot classNames apply to both trigger and portal with pure English labels",
        async () => {
          const user = userEvent.setup();
          try {
            cleanup();
            const customStyle = {
              "--dtp-radius": "18px"
            } as React.CSSProperties;
            const slotClassNames = {
              root: "custom-root",
              trigger: "custom-trigger",
              clearButton: "custom-clear",
              content: "custom-content",
              panel: "custom-panel",
              header: "custom-header",
              calendar: "custom-calendar",
              timePanel: "custom-time",
              footer: "custom-footer"
            };

            const { unmount } = render(
              <DateTimePicker
                value={sampleValue}
                locale={enUS}
                clearable
                theme="emerald"
                density="compact"
                style={customStyle}
                classNames={slotClassNames}
              />
            );

            const root = document.querySelector<HTMLElement>(
              '[data-slot="date-time-picker"]'
            );
            expect(root).toHaveClass(
              "dtp-theme-emerald",
              "dtp-density-compact",
              "custom-root"
            );
            expect(root?.getAttribute("data-theme")).toBe("emerald");
            expect(root?.getAttribute("data-density")).toBe("compact");
            expect(root?.style.getPropertyValue("--dtp-radius")).toBe("18px");

            const trigger = document.querySelector<HTMLButtonElement>(
              '[data-slot="date-time-picker-trigger"]'
            );
            expect(trigger).toHaveClass("custom-trigger");
            expect(trigger).toHaveTextContent("May 15, 2026 (Fri) 02:30 PM");
            expect(trigger?.textContent).not.toMatch(/[가-힣]/);

            const clearBtn = document.querySelector<HTMLButtonElement>(
              '[data-slot="date-time-picker-clear"]'
            );
            expect(clearBtn).toHaveClass("custom-clear");
            expect(clearBtn).toHaveAttribute("aria-label", "Clear selection");

            await user.click(trigger!);

            const popover = document.querySelector<HTMLElement>(
              '[data-slot="popover-content"]'
            );
            expect(popover).toHaveClass(
              "dtp-theme-emerald",
              "dtp-density-compact",
              "custom-content"
            );
            expect(popover?.style.getPropertyValue("--dtp-radius")).toBe(
              "18px"
            );
            expect(
              document.querySelector('[data-slot="date-time-picker-panel"]')
            ).toHaveClass("custom-panel");
            expect(
              document.querySelector('[data-slot="date-time-picker-header"]')
            ).toHaveClass("custom-header");
            expect(
              document.querySelector('[data-slot="date-time-picker-calendar"]')
            ).toHaveClass("custom-calendar");
            expect(
              document.querySelector('[data-slot="time-picker-panel"]')
            ).toHaveClass("custom-time");
            expect(
              document.querySelector('[data-slot="date-time-picker-footer"]')
            ).toHaveClass("custom-footer");
            expect(screen.getByText("Selected")).toBeInTheDocument();
            expect(
              screen.getByRole("button", { name: "Now" })
            ).toBeInTheDocument();
            expect(
              screen.getByRole("button", { name: "Cancel" })
            ).toBeInTheDocument();
            expect(
              screen.getByRole("button", { name: "Confirm" })
            ).toBeInTheDocument();
            expect(screen.getByRole("textbox", { name: "Hour" })).toBeVisible();
            expect(screen.getByRole("textbox", { name: "Min" })).toBeVisible();
            expect(popover?.textContent).not.toMatch(/[가-힣]/);

            unmount();

            render(
              <DateTimePicker
                mode="dialog"
                open
                value={sampleValue}
                locale={enUS}
                clearable
                theme="ocean"
                density="compact"
                style={customStyle}
                classNames={slotClassNames}
              />
            );
            const dialog = document.querySelector<HTMLElement>(
              '[data-slot="dialog-content"]'
            );
            expect(dialog).toHaveClass(
              "dtp-theme-ocean",
              "dtp-density-compact",
              "custom-content"
            );
            expect(dialog?.style.getPropertyValue("--dtp-radius")).toBe("18px");
            expect(dialog?.textContent).not.toMatch(/[가-힣]/);
          } finally {
            cleanup();
          }
        }
      );
    }
  );
});
