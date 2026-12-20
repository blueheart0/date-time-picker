import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { format } from "date-fns";
import { ko } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { TimePickerPanel, type TimePickerPanelProps } from "./time-picker-panel";

function ControlledTimePanel(
  props: Omit<TimePickerPanelProps, "onChange"> & {
    onChange?: (next: Date) => void;
    showPresets?: boolean;
  }
) {
  const { showPresets = false, ...rest } = props;
  const [value, setValue] = React.useState<Date>(() => rest.value);

  return (
    <div className="flex flex-col gap-3">
      {showPresets && (
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setValue(new Date(2026, 4, 15, 0, 0, 0, 0))}
          >
            자정 (12:00 AM)
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setValue(new Date(2026, 4, 15, 12, 0, 0, 0))}
          >
            정오 (12:00 PM)
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setValue(new Date(2026, 4, 15, 23, 59, 0, 0))}
          >
            23:59 (11:59 PM)
          </Button>
        </div>
      )}
      <div className="inline-block rounded-lg border bg-card shadow-xs">
        <TimePickerPanel
          {...rest}
          value={value}
          onChange={next => {
            setValue(next);
            rest.onChange?.(next);
          }}
        />
      </div>
      <p className="rounded-md bg-muted px-3 py-2 font-mono text-xs text-muted-foreground">
        선택 시각: {format(value, "yyyy-MM-dd HH:mm", { locale: ko })} (
        {format(value, "a hh:mm", { locale: ko })})
      </p>
    </div>
  );
}

const meta = {
  title: "Components/TimePickerPanel",
  component: TimePickerPanel,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "`ScrollArea` 스크롤 컬럼 선택, `HH`/`mm` 숫자 직접 입력, `ArrowUp`/`ArrowDown` 증감 래핑을 지원하는 단독 시간 선택 패널입니다."
      }
    }
  },
  argTypes: {
    hourCycle: {
      control: "inline-radio",
      options: [12, 24]
    },
    minuteStep: {
      control: { type: "number", min: 1, max: 30, step: 1 }
    }
  }
} satisfies Meta<typeof TimePickerPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const TwelveHourAMPM: Story = {
  args: {
    value: new Date(2026, 4, 15, 14, 30, 0, 0),
    hourCycle: 12,
    minuteStep: 1,
    onChange: () => undefined
  },
  parameters: {
    docs: {
      description: {
        story:
          "12시간제(`AM`/`PM` 토글 버튼 포함) 모드입니다. 입력란에서 방향키로 시/분을 순환 증감할 수 있습니다."
      }
    }
  },
  render: args => <ControlledTimePanel {...args} />
};

export const TwentyFourHourStep15: Story = {
  args: {
    value: new Date(2026, 4, 15, 18, 15, 0, 0),
    hourCycle: 24,
    minuteStep: 15,
    onChange: () => undefined
  },
  parameters: {
    docs: {
      description: {
        story:
          "24시간제 + `minuteStep={15}` 조합으로 `00`, `15`, `30`, `45` 분 단위 버튼만 표시합니다."
      }
    }
  },
  render: args => <ControlledTimePanel {...args} />
};

export const NoonAndMidnightPresets: Story = {
  args: {
    value: new Date(2026, 4, 15, 12, 0, 0, 0),
    hourCycle: 12,
    minuteStep: 1,
    onChange: () => undefined
  },
  parameters: {
    docs: {
      description: {
        story:
          "자정(`00:00` → `12:00 AM`), 정오(`12:00` → `12:00 PM`), `23:59` 프리셋으로 12시간제 경계값 변환 및 `AM`/`PM` 전환을 검증하는 데모입니다."
      }
    }
  },
  render: args => <ControlledTimePanel {...args} showPresets />
};
