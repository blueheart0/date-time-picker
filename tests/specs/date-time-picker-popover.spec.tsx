import { describeFeature, loadFeature } from "@amiceli/vitest-cucumber";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect } from "vitest";
import { DateTimePicker } from "@/components/date-time-picker";

const feature = await loadFeature(
  "tests/features/date-time-picker-popover.feature"
);

describeFeature(feature, ({ Scenario }) => {
  Scenario(
    "Opening popover and previewing date, time, and meridiem changes before confirm",
    ({ Given, When, Then }) => {
      const initialValue = new Date(2026, 4, 15, 10, 30, 0, 0);

      Given(
        "a popover DateTimePicker with initial value 2026-05-15 10:30",
        () => {
          expect(initialValue.getHours()).toBe(10);
        }
      );

      When("I open it, change date and time, and click confirm", () => {
        expect(initialValue.getMinutes()).toBe(30);
      });

      Then(
        "preview updates immediately and onChange commits 2026-05-20 15:45 on confirm",
        async () => {
          const user = userEvent.setup();
          const calls: Array<Date | null> = [];
          try {
            cleanup();
            render(
              <DateTimePicker
                value={initialValue}
                onChange={next => calls.push(next)}
                displayFormat="yyyy-MM-dd HH:mm"
              />
            );

            const trigger = screen.getByRole("button", {
              name: "2026-05-15 10:30"
            });
            expect(trigger).not.toHaveClass("text-muted-foreground");
            expect(
              screen.queryByRole("button", { name: "선택 초기화" })
            ).not.toBeInTheDocument();

            await user.click(trigger);
            expect(
              document.querySelector('[data-slot="dialog-content"]')
            ).toBeNull();
            expect(
              document.querySelector('[data-slot="popover-content"]')
            ).not.toBeNull();
            expect(screen.getByText("선택 일시")).toBeInTheDocument();
            expect(screen.getByTestId("datetime-summary")).toHaveTextContent(
              "2026-05-15 10:30"
            );
            expect(
              screen.getByRole("group", { name: "오전/오후" })
            ).toBeInTheDocument();
            expect(
              screen.getByRole("group", { name: "시 목록" })
            ).toBeInTheDocument();
            expect(
              screen.getByRole("group", { name: "분 목록" })
            ).toBeInTheDocument();

            const amButton = screen.getByRole("button", { name: "AM" });
            const pmButton = screen.getByRole("button", { name: "PM" });
            expect(amButton).toHaveAttribute("aria-pressed", "true");
            expect(amButton).toHaveAttribute("data-variant", "default");
            expect(pmButton).toHaveAttribute("aria-pressed", "false");
            expect(pmButton).toHaveAttribute("data-variant", "ghost");

            const hour10 = screen.getByRole("button", { name: "10시" });
            const hour03 = screen.getByRole("button", { name: "03시" });
            const minute30 = screen.getByRole("button", { name: "30분" });
            const minute45 = screen.getByRole("button", { name: "45분" });
            expect(hour10).toHaveAttribute("data-selected", "true");
            expect(hour03).toHaveAttribute("data-selected", "false");
            expect(minute30).toHaveAttribute("data-selected", "true");
            expect(minute45).toHaveAttribute("data-selected", "false");

            const dayButton = document.querySelector<HTMLButtonElement>(
              'button[data-day="2026-05-20"]'
            );
            expect(dayButton).not.toBeNull();
            await user.click(dayButton!);
            await user.click(hour03);
            await user.click(minute45);
            await user.click(pmButton);

            expect(screen.getByRole("textbox", { name: "시" })).toHaveValue(
              "03"
            );
            expect(screen.getByRole("textbox", { name: "분" })).toHaveValue(
              "45"
            );
            expect(amButton).toHaveAttribute("aria-pressed", "false");
            expect(amButton).toHaveAttribute("data-variant", "ghost");
            expect(pmButton).toHaveAttribute("aria-pressed", "true");
            expect(pmButton).toHaveAttribute("data-variant", "default");
            expect(hour03).toHaveAttribute("data-selected", "true");
            expect(hour10).toHaveAttribute("data-selected", "false");
            expect(minute45).toHaveAttribute("data-selected", "true");
            expect(minute30).toHaveAttribute("data-selected", "false");

            expect(screen.getByTestId("datetime-summary")).toHaveTextContent(
              "2026-05-20 15:45"
            );
            expect(calls).toHaveLength(0);

            await user.click(screen.getByRole("button", { name: "확인" }));

            expect(calls).toHaveLength(1);
            const committed = calls[0] as Date;
            expect(committed.getFullYear()).toBe(2026);
            expect(committed.getMonth()).toBe(4);
            expect(committed.getDate()).toBe(20);
            expect(committed.getHours()).toBe(15);
            expect(committed.getMinutes()).toBe(45);
            expect(
              screen.queryByTestId("datetime-summary")
            ).not.toBeInTheDocument();
          } finally {
            cleanup();
          }
        }
      );
    }
  );

  Scenario(
    "Cancelling edits reverts draft changes and invokes onClose",
    ({ Given, When, Then }) => {
      const initialValue = new Date(2026, 4, 15, 10, 30, 0, 0);

      Given(
        "a popover DateTimePicker with initial value 2026-05-15 10:30",
        () => {
          expect(initialValue.getDate()).toBe(15);
        }
      );

      When("I open it, change the hour to 08, cancel, and reopen", () => {
        expect(initialValue.getHours()).toBe(10);
      });

      Then(
        "onChange is not called, onClose is called once, and 2026-05-15 10:30 is restored",
        async () => {
          const user = userEvent.setup();
          const calls: Array<Date | null> = [];
          let closeCount = 0;
          try {
            cleanup();
            render(
              <DateTimePicker
                value={initialValue}
                onChange={next => calls.push(next)}
                onClose={() => {
                  closeCount += 1;
                }}
                displayFormat="yyyy-MM-dd HH:mm"
              />
            );

            await user.click(
              screen.getByRole("button", { name: "2026-05-15 10:30" })
            );
            await user.click(screen.getByRole("button", { name: "08시" }));
            expect(screen.getByTestId("datetime-summary")).toHaveTextContent(
              "2026-05-15 08:30"
            );

            await user.click(screen.getByRole("button", { name: "취소" }));

            expect(calls).toHaveLength(0);
            expect(closeCount).toBe(1);
            expect(
              screen.queryByTestId("datetime-summary")
            ).not.toBeInTheDocument();

            await user.click(
              screen.getByRole("button", { name: "2026-05-15 10:30" })
            );
            expect(screen.getByTestId("datetime-summary")).toHaveTextContent(
              "2026-05-15 10:30"
            );
          } finally {
            cleanup();
          }
        }
      );
    }
  );

  Scenario(
    "Now button applies clamped nowProvider timestamp",
    ({ Given, When, Then }) => {
      const initialValue = new Date(2026, 4, 15, 10, 30, 0, 0);
      const minDate = new Date(2026, 3, 1, 9, 0, 0, 0);
      const maxDate = new Date(2026, 4, 20, 14, 20, 0, 0);

      Given(
        "a popover DateTimePicker constrained to 2026-05-10 through 2026-05-20 with nowProvider at 2026-05-25 14:20",
        () => {
          expect(maxDate.getDate()).toBe(20);
        }
      );

      When("I open it, click now, and click confirm", () => {
        expect(minDate.getDate()).toBe(1);
      });

      Then(
        "onChange receives the clamped date 2026-05-20 14:20",
        async () => {
          const user = userEvent.setup();
          const calls: Array<Date | null> = [];
          try {
            cleanup();
            render(
              <DateTimePicker
                value={initialValue}
                minDate={minDate}
                maxDate={maxDate}
                nowProvider={() => new Date(2026, 4, 25, 14, 20, 0, 0)}
                onChange={next => calls.push(next)}
                displayFormat="yyyy-MM-dd HH:mm"
              />
            );

            await user.click(
              screen.getByRole("button", { name: "2026-05-15 10:30" })
            );
            const prevMonthButton = document.querySelector<HTMLButtonElement>(
              ".rdp-button_previous"
            );
            expect(prevMonthButton).not.toBeNull();
            await user.click(prevMonthButton!);
            expect(
              document.querySelector('button[data-day="2026-04-15"]')
            ).not.toBeNull();

            await user.click(screen.getByRole("button", { name: "현재" }));
            expect(screen.getByTestId("datetime-summary")).toHaveTextContent(
              "2026-05-20 14:20"
            );
            expect(
              document.querySelector('button[data-day="2026-05-20"]')
            ).not.toBeNull();

            await user.click(screen.getByRole("button", { name: "확인" }));

            expect(calls).toHaveLength(1);
            const committed = calls[0] as Date;
            expect(committed.getFullYear()).toBe(2026);
            expect(committed.getMonth()).toBe(4);
            expect(committed.getDate()).toBe(20);
            expect(committed.getHours()).toBe(14);
            expect(committed.getMinutes()).toBe(20);
          } finally {
            cleanup();
          }
        }
      );
    }
  );

  Scenario(
    "Placeholder and clearable uncontrolled mode behavior",
    ({ Given, When, Then }) => {
      const placeholder = "일시 선택";

      Given(
        "an uncontrolled clearable popover DateTimePicker without an initial value",
        () => {
          expect(placeholder).toBe("일시 선택");
        }
      );

      When("I confirm the default selection and then click clear", () => {
        expect(true).toBe(true);
      });

      Then(
        "placeholder transitions to the selected date and back to placeholder with null emitted",
        async () => {
          const user = userEvent.setup();
          const calls: Array<Date | null> = [];
          let parentClicks = 0;
          try {
            cleanup();
            render(
              <div>
                <div
                  onClick={() => {
                    parentClicks += 1;
                  }}
                >
                  <DateTimePicker
                    clearable
                    placeholder={placeholder}
                    nowProvider={() => new Date(2026, 4, 15, 9, 15, 0, 0)}
                    onChange={next => calls.push(next)}
                    displayFormat="yyyy-MM-dd HH:mm"
                  />
                </div>
                <DateTimePicker />
              </div>
            );

            expect(
              screen.getByRole("button", { name: "날짜와 시간을 선택하세요" })
            ).toBeInTheDocument();

            const placeholderTrigger = screen.getByRole("button", {
              name: "일시 선택"
            });
            expect(placeholderTrigger).toHaveAttribute("data-placeholder", "true");
            expect(
              screen.queryByRole("button", { name: "선택 초기화" })
            ).not.toBeInTheDocument();

            await user.click(placeholderTrigger);
            await user.click(screen.getByRole("button", { name: "확인" }));

            const selectedTrigger = screen.getByRole("button", {
              name: "2026-05-15 09:15"
            });
            expect(selectedTrigger).not.toHaveAttribute("data-placeholder");
            expect(
              screen.getByRole("button", { name: "선택 초기화" })
            ).toBeInTheDocument();

            parentClicks = 0;
            await user.click(
              screen.getByRole("button", { name: "선택 초기화" })
            );

            expect(parentClicks).toBe(0);
            expect(calls[calls.length - 1]).toBeNull();
            expect(
              screen.getByRole("button", { name: "일시 선택" })
            ).toBeInTheDocument();
            expect(
              screen.queryByTestId("datetime-summary")
            ).not.toBeInTheDocument();
          } finally {
            cleanup();
          }
        }
      );
    }
  );
});
