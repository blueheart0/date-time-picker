import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { format } from "date-fns";
import { ko } from "date-fns/locale";
import {
  DateTimePickerPanel,
  type DateTimePickerPanelProps
} from "./date-time-picker-panel";

function ControlledPanel(props: DateTimePickerPanelProps) {
  const [value, setValue] = React.useState<Date>(() => props.value);
  const [lastAction, setLastAction] = React.useState<string>("변경 대기");

  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-lg border bg-card shadow-xs">
        <DateTimePickerPanel
          {...props}
          value={value}
          onChange={next => {
            setValue(next);
            setLastAction("onChange");
            props.onChange?.(next);
          }}
          onConfirm={confirmed => {
            setValue(confirmed);
            setLastAction("onConfirm");
            props.onConfirm?.(confirmed);
          }}
          onCancel={() => {
            setLastAction("onCancel");
            props.onCancel?.();
          }}
        />
      </div>
      <p className="rounded-md bg-muted px-3 py-2 font-mono text-xs text-muted-foreground">
        값: {format(value, "yyyy-MM-dd HH:mm", { locale: ko })} · 마지막 이벤트:{" "}
        {lastAction}
      </p>
    </div>
  );
}

const meta = {
  title: "Components/DateTimePickerPanel",
  component: DateTimePickerPanel,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "오버레이 없이 화면에 직접 임베딩하는 달력 + 시간 통합 패널 컴포넌트입니다. `showFooter` 옵션으로 확인/취소 푸터 노출 여부를 제어할 수 있습니다."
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
    },
    showFooter: { control: "boolean" }
  }
} satisfies Meta<typeof DateTimePickerPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const InlineDefault: Story = {
  args: {
    value: new Date(2026, 4, 15, 14, 30, 0, 0),
    hourCycle: 12,
    minuteStep: 1,
    showFooter: true
  },
  parameters: {
    docs: {
      description: {
        story:
          "하단 `현재` / `취소` / `확인` 푸터를 포함한 기본 12시간제 인라인 패널입니다."
      }
    }
  },
  render: args => <ControlledPanel {...args} />
};

export const Inline24HourWithoutFooter: Story = {
  args: {
    value: new Date(2026, 4, 10, 18, 20, 0, 0),
    hourCycle: 24,
    minuteStep: 10,
    showFooter: false
  },
  parameters: {
    docs: {
      description: {
        story:
          "`showFooter={false}`와 `hourCycle={24}`, `minuteStep={10}`을 적용해 변경 즉시 값을 반영하는 인라인 패널입니다."
      }
    }
  },
  render: args => <ControlledPanel {...args} />
};

export const ClampedNowProvider: Story = {
  args: {
    value: new Date(2026, 4, 12, 10, 0, 0, 0),
    minDate: new Date(2026, 4, 10, 9, 0, 0, 0),
    maxDate: new Date(2026, 4, 20, 18, 0, 0, 0),
    nowProvider: () => new Date(2026, 4, 25, 22, 0, 0, 0),
    hourCycle: 24,
    showFooter: true
  },
  parameters: {
    docs: {
      description: {
        story:
          "고정된 `nowProvider`(2026-05-25 22:00)가 `maxDate`(2026-05-20 18:00) 범위를 초과할 때, `현재` 버튼 클릭 시 자동으로 `maxDate`로 클램핑되는 동작을 보여줍니다."
      }
    }
  },
  render: args => <ControlledPanel {...args} />
};
