import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { format } from "date-fns";
import { bi, useStoryDateFnsLocale } from "@/stories/i18n";
import { DateTimeField, type DateTimeFieldProps } from "./date-time-field";

function ControlledDateTimeField(
  props: Omit<DateTimeFieldProps, "value" | "onChange"> & {
    initialValue?: Date | null;
  }
) {
  const { initialValue = new Date(2026, 4, 15, 14, 30, 45), ...rest } = props;
  const storyLocale = useStoryDateFnsLocale();
  const [value, setValue] = React.useState<Date | null>(initialValue);

  return (
    <div className="flex flex-col items-start gap-3">
      <DateTimeField
        {...rest}
        locale={rest.locale ?? storyLocale}
        value={value}
        onChange={setValue}
      />
      <p className="sb-result">
        {value ? format(value, "yyyy-MM-dd HH:mm:ss") : "null"}
      </p>
    </div>
  );
}

const meta = {
  title: "DateTimeField",
  component: DateTimeField,
  tags: ["autodocs"],
  args: {
    value: new Date(2026, 4, 15, 14, 30, 45),
    onChange: () => {}
  },
  parameters: {
    docs: {
      description: {
        component: bi(
          "Inline keyboard-first segmented date & time input with ArrowLeft/ArrowRight navigation, ArrowUp/ArrowDown stepping, seconds granularity, and IANA timezone support.",
          "방향키 이동/증감, 초(second) 단위 제어, IANA 타임존을 지원하는 키보드 중심 인라인 세그먼트 입력 컴포넌트입니다."
        )
      }
    }
  }
} satisfies Meta<typeof DateTimeField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => <ControlledDateTimeField hourCycle={12} />
};

export const Hour24WithSecondsAndTimeZone: Story = {
  render: () => (
    <ControlledDateTimeField
      hourCycle={24}
      showSeconds
      timeZone="Asia/Seoul"
      showTimeZone
    />
  )
};

export const DayOnly: Story = {
  render: () => <ControlledDateTimeField granularity="day" />
};
