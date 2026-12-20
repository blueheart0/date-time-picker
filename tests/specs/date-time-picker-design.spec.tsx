import * as React from "react";
import { describeFeature, loadFeature } from "@amiceli/vitest-cucumber";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { enUS } from "date-fns/locale";
import { expect } from "vitest";
import {
  DateTimePicker,
  DateTimePickerPanel,
  DateTimeRangePickerPanel
} from "@/components/date-time-picker";

const feature = await loadFeature(
  "tests/features/date-time-picker-design.feature"
);

describeFeature(feature, ({ Scenario }) => {
  Scenario(
    "Composable design props forward to trigger and Radix portal",
    ({ Given, When, Then }) => {
      Given(
        "a DateTimePicker with violet theme, glass variant, subtle header, circle dayShape, lg size, xl radius, and vertical orientation",
        () => {
          expect(true).toBe(true);
        }
      );
      When("I open the popover overlay", () => {
        expect(true).toBe(true);
      });
      Then(
        "design classes and data attributes apply to both trigger root and portal content",
        async () => {
          const user = userEvent.setup();
          try {
            cleanup();
            render(
              <DateTimePicker
                locale={enUS}
                theme="violet"
                variant="glass"
                headerVariant="subtle"
                dayShape="circle"
                size="lg"
                radius="xl"
                orientation="vertical"
                value={new Date(2026, 4, 15, 14, 30)}
                displayFormat="yyyy-MM-dd HH:mm"
              />
            );
            const root = document.querySelector('[data-slot="date-time-picker"]');
            expect(root).toHaveClass(
              "dtp-theme-violet",
              "dtp-variant-glass",
              "dtp-header-subtle",
              "dtp-day-shape-circle",
              "dtp-size-lg",
              "dtp-radius-xl"
            );
            expect(root).toHaveAttribute("data-orientation", "vertical");

            await user.click(
              screen.getByRole("button", { name: "2026-05-15 14:30" })
            );
            const portal = document.querySelector('[data-slot="popover-content"]');
            expect(portal).toHaveClass(
              "dtp-theme-violet",
              "dtp-variant-glass",
              "dtp-day-shape-circle",
              "dtp-size-lg",
              "dtp-radius-xl"
            );
            expect(portal).toHaveAttribute("data-variant", "glass");
            expect(portal).toHaveAttribute("data-orientation", "vertical");
          } finally {
            cleanup();
          }
        }
      );
    }
  );

  Scenario(
    "Header variant none hides header and custom slots replace Header, Footer, TriggerIcon, and ClearIcon",
    ({ Given, When, Then }) => {
      Given(
        "a clearable DateTimePicker with custom Header, Footer, TriggerIcon, ClearIcon slots and fine-grained classNames",
        () => {
          expect(true).toBe(true);
        }
      );
      When("I open the popover", () => {
        expect(true).toBe(true);
      });
      Then("custom slots and classNames are rendered accurately", async () => {
        const user = userEvent.setup();
        try {
          cleanup();
          const { unmount } = render(
            <DateTimePickerPanel
              headerVariant="none"
              value={new Date(2026, 4, 15, 14, 30)}
              classNames={{
                timeInput: "custom-time-input",
                confirmButton: "custom-confirm-btn"
              }}
            />
          );
          expect(
            document.querySelector('[data-slot="date-time-picker-header"]')
          ).toBeNull();
          expect(
            document.querySelector(".custom-time-input")
          ).not.toBeNull();
          expect(
            document.querySelector(".custom-confirm-btn")
          ).not.toBeNull();
          unmount();

          render(
            <DateTimePicker
              locale={enUS}
              clearable
              value={new Date(2026, 4, 15, 14, 30)}
              displayFormat="yyyy-MM-dd HH:mm"
              components={{
                TriggerIcon: () => <span data-testid="custom-trigger-icon" />,
                ClearIcon: () => <span data-testid="custom-clear-icon" />,
                Header: ({ summary }) => (
                  <div data-testid="custom-header">{summary}</div>
                ),
                Footer: ({ onConfirm }) => (
                  <button
                    type="button"
                    data-testid="custom-footer-btn"
                    onClick={onConfirm}
                  >
                    Done
                  </button>
                )
              }}
            />
          );

          expect(screen.getByTestId("custom-trigger-icon")).toBeInTheDocument();
          expect(screen.getByTestId("custom-clear-icon")).toBeInTheDocument();

          await user.click(
            screen.getByRole("button", { name: "2026-05-15 14:30" })
          );
          expect(screen.getByTestId("custom-header")).toHaveTextContent(
            "2026-05-15 14:30"
          );
          expect(screen.getByTestId("custom-footer-btn")).toBeInTheDocument();
        } finally {
          cleanup();
        }
      });
    }
  );

  Scenario(
    "DateTimeRangePicker exposes range boundary and weekend data attributes",
    ({ Given, When, Then }) => {
      Given("a DateTimeRangePickerPanel with a multi-day range selected", () => {
        expect(true).toBe(true);
      });
      When("I inspect the calendar cells", () => {
        expect(true).toBe(true);
      });
      Then("start, middle, end, and weekend data attributes are present", () => {
        try {
          cleanup();
          render(
            <DateTimeRangePickerPanel
              locale={enUS}
              numberOfMonths={1}
              value={{
                from: new Date(2026, 4, 15, 9, 0),
                to: new Date(2026, 4, 18, 18, 0)
              }}
            />
          );
          expect(
            document.querySelector('button[data-day="2026-05-15"]')
          ).toHaveAttribute("data-range-start", "true");
          expect(
            document.querySelector('button[data-day="2026-05-16"]')
          ).toHaveAttribute("data-range-middle", "true");
          expect(
            document.querySelector('button[data-day="2026-05-16"]')
          ).toHaveAttribute("data-weekend", "true");
          expect(
            document.querySelector('button[data-day="2026-05-18"]')
          ).toHaveAttribute("data-range-end", "true");
        } finally {
          cleanup();
        }
      });
    }
  );
});
