import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { addDays, format } from "date-fns";
import type { DateTimeRange } from "@/lib/date-time";
import { bi, useStoryDateFnsLocale } from "@/stories/i18n";
import {
  DateTimeRangePicker,
  type DateTimeRangePickerProps
} from "./date-time-range-picker";

function ControlledRangePicker(
  props: Omit<DateTimeRangePickerProps, "value" | "onChange"> & {
    initialRange?: DateTimeRange;
  }
) {
  const {
    initialRange = {
      from: new Date(2026, 4, 15, 9, 0, 0),
      to: new Date(2026, 4, 18, 18, 30, 0)
    },
    ...rest
  } = props;
  const storyLocale = useStoryDateFnsLocale();
  const [range, setRange] = React.useState<DateTimeRange>(initialRange);

  return (
    <div className="flex flex-col items-start gap-3">
      <DateTimeRangePicker
        {...rest}
        locale={rest.locale ?? storyLocale}
        value={range}
        onChange={setRange}
      />
      <p className="sb-result">
        {range.from ? format(range.from, "yyyy-MM-dd HH:mm") : "..."} →{" "}
        {range.to ? format(range.to, "yyyy-MM-dd HH:mm") : "..."}
      </p>
    </div>
  );
}

const meta = {
  title: "DateTimeRangePicker",
  component: DateTimeRangePicker,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: bi(
          "Dual-calendar range picker with start/end time tabs, automatic range normalization, presets, granularity/seconds, and responsive auto mode.",
          "시작/종료 시간 탭, 역순 자동 정규화, 범위 프리셋, 단위/초 제어, 반응형 자동 모드를 지원하는 날짜·시간 범위 선택 컴포넌트입니다."
        )
      }
    }
  }
} satisfies Meta<typeof DateTimeRangePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const DefaultRange: Story = {
  render: () => {
    const base = new Date(2026, 4, 15, 9, 0, 0);
    return (
      <ControlledRangePicker
        clearable
        hourCycle={24}
        minuteStep={15}
        presets={[
          {
            label: "Today",
            value: {
              from: new Date(2026, 4, 15, 0, 0),
              to: new Date(2026, 4, 15, 23, 59)
            }
          },
          {
            label: "Next 7 days",
            value: now => ({ from: now, to: addDays(now, 7) })
          }
        ]}
        nowProvider={() => base}
      />
    );
  }
};

export const ExcludeDisabled: Story = {
  parameters: {
    docs: {
      description: {
        story: bi(
          "Weekends are disabled, and `excludeDisabled` also rejects ranges that span one.",
          "주말을 비활성화하고, `excludeDisabled`로 주말을 포함하는 범위도 거부합니다."
        )
      }
    }
  },
  render: () => (
    <ControlledRangePicker
      initialRange={{
        from: new Date(2026, 4, 11, 9, 0),
        to: new Date(2026, 4, 15, 18, 0)
      }}
      disabledDate={date => date.getDay() === 0 || date.getDay() === 6}
      excludeDisabled
    />
  )
};

export const InstantApplyWithSeconds: Story = {
  render: () => (
    <ControlledRangePicker
      hourCycle={24}
      showSeconds
      needConfirm={false}
      numberOfMonths={1}
      theme="ocean"
    />
  )
};
