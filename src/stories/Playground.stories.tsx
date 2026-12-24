import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { format } from "date-fns";
import { DateTimePicker, type DateTimePickerProps } from "@/components/date-time-picker";
import { dateTimePickerArgTypes } from "./argTypes";
import { Bi, useStoryDateFnsLocale } from "./i18n";

function PlaygroundDemo(props: DateTimePickerProps) {
  const activeLocale = useStoryDateFnsLocale();
  const [value, setValue] = React.useState<Date | null>(
    () => new Date(2026, 4, 15, 14, 30, 0, 0)
  );

  return (
    <div className="flex max-w-md flex-col gap-3">
      <p className="sb-note">
        <Bi
          en="Adjust mode, theme, motion, density, hourCycle, minuteStep, clearable, disabled, dir, calendar, numerals, and week numbers in the Controls panel below."
          ko="아래 Controls 패널에서 mode, theme, motion, density, hourCycle, minuteStep, clearable, disabled, dir, calendar, numerals, 주차 번호 옵션을 조합해 실험해 보세요."
        />
      </p>
      <DateTimePicker
        {...props}
        value={value}
        onChange={setValue}
        locale={activeLocale}
      />
      <p className="sb-result">
        {value
          ? format(value, "yyyy-MM-dd HH:mm", { locale: activeLocale })
          : "null"}
      </p>
    </div>
  );
}

const meta = {
  title: "Playground",
  component: DateTimePicker,
  parameters: {
    controls: { expanded: true }
  },
  argTypes: dateTimePickerArgTypes
} satisfies Meta<typeof DateTimePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: {
    mode: "popover",
    theme: "ocean",
    motion: "default",
    density: "default",
    hourCycle: 12,
    minuteStep: 5,
    clearable: true,
    disabled: false
  },
  render: args => <PlaygroundDemo {...args} />
};
