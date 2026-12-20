import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { addDays, format, isWeekend, subDays } from "date-fns";
import { enUS, ko } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { CalendarDayButton } from "@/components/ui/calendar";
import { DateTimePicker, type DateTimePickerProps } from "./date-time-picker";

function CustomEventDayButton(
  props: React.ComponentProps<typeof CalendarDayButton>
) {
  const hasEvent =
    props.day.date.getDate() % 5 === 0 && !props.modifiers.outside;

  return (
    <div className="relative flex size-full items-center justify-center">
      <CalendarDayButton {...props} />
      {hasEvent && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-1 size-1 rounded-full bg-primary"
        />
      )}
    </div>
  );
}

function ControlledDateTimePicker(
  props: DateTimePickerProps & { initialValue?: Date | null }
) {
  const { initialValue = null, ...rest } = props;
  const [value, setValue] = React.useState<Date | null>(
    rest.value !== undefined ? rest.value : initialValue
  );

  React.useEffect(() => {
    if (rest.value !== undefined) {
      setValue(rest.value);
    }
  }, [rest.value]);

  const activeLocale = rest.locale ?? ko;

  return (
    <div className="flex min-w-[280px] flex-col gap-3">
      <DateTimePicker
        {...rest}
        value={value}
        onChange={next => {
          setValue(next);
          rest.onChange?.(next);
        }}
      />
      <p className="rounded-md bg-muted px-3 py-2 font-mono text-xs text-muted-foreground">
        선택 값:{" "}
        {value
          ? format(value, "yyyy-MM-dd HH:mm", { locale: activeLocale })
          : "null"}
      </p>
    </div>
  );
}

const meta = {
  title: "Components/DateTimePicker",
  component: DateTimePicker,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "`Popover`(기본) 및 `Dialog` 모달 오버레이를 지원하는 날짜/시간 선택 컴포넌트입니다. 12/24시간제, 분 간격, 날짜 범위 제한, 커스텀 `DayButton` 슬롯, 외부 모달 제어(`hideTrigger`)를 제공합니다."
      }
    }
  },
  argTypes: {
    mode: {
      control: "inline-radio",
      options: ["popover", "dialog"]
    },
    hourCycle: {
      control: "inline-radio",
      options: [12, 24]
    },
    minuteStep: {
      control: { type: "number", min: 1, max: 30, step: 1 }
    },
    clearable: { control: "boolean" },
    disabled: { control: "boolean" },
    hideTrigger: { control: "boolean" }
  }
} satisfies Meta<typeof DateTimePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const DefaultPopover: Story = {
  args: {
    mode: "popover",
    hourCycle: 12,
    minuteStep: 1,
    clearable: true
  },
  parameters: {
    docs: {
      description: {
        story:
          "기본 `Popover` 트리거 모드입니다. 12시간제(AM/PM 토글)와 선택 초기화(`clearable`) 버튼을 제공합니다."
      }
    }
  },
  render: args => (
    <ControlledDateTimePicker
      {...args}
      initialValue={new Date(2026, 4, 15, 14, 30, 0, 0)}
    />
  )
};

export const Hour24AndMinuteStep: Story = {
  args: {
    mode: "popover",
    hourCycle: 24,
    minuteStep: 5,
    clearable: true
  },
  parameters: {
    docs: {
      description: {
        story:
          "24시간제(`hourCycle={24}`)와 5분 단위(`minuteStep={5}`) 옵션 조합입니다."
      }
    }
  },
  render: args => (
    <ControlledDateTimePicker
      {...args}
      initialValue={new Date(2026, 4, 15, 18, 25, 0, 0)}
    />
  )
};

export const DialogModal: Story = {
  args: {
    mode: "dialog",
    hourCycle: 12,
    clearable: true
  },
  parameters: {
    docs: {
      description: {
        story:
          "트리거 버튼 클릭 시 중앙 모달(`Dialog`)로 날짜/시간 선택 패널을 표시합니다."
      }
    }
  },
  render: args => (
    <ControlledDateTimePicker
      {...args}
      initialValue={new Date(2026, 4, 20, 9, 0, 0, 0)}
    />
  )
};

function ExternalControlledDialogExample(args: DateTimePickerProps) {
  const [open, setOpen] = React.useState(false);
  const [value, setValue] = React.useState<Date | null>(
    () => new Date(2026, 4, 20, 11, 30, 0, 0)
  );

  return (
    <div className="flex min-w-[280px] flex-col items-start gap-3">
      <Button type="button" onClick={() => setOpen(true)}>
        외부 버튼으로 모달 열기
      </Button>
      <DateTimePicker
        {...args}
        mode="dialog"
        hideTrigger
        open={open}
        onOpenChange={setOpen}
        value={value}
        onChange={setValue}
      />
      <p className="w-full rounded-md bg-muted px-3 py-2 font-mono text-xs text-muted-foreground">
        모달 값:{" "}
        {value ? format(value, "yyyy-MM-dd HH:mm", { locale: ko }) : "null"}
      </p>
    </div>
  );
}

export const ExternalControlledDialog: Story = {
  args: {
    mode: "dialog",
    hideTrigger: true,
    hourCycle: 12
  },
  parameters: {
    docs: {
      description: {
        story:
          "`hideTrigger={true}`와 외부 `open`/`onOpenChange` 상태를 연결해 커스텀 버튼이나 액션에서 모달을 직접 여는 패턴입니다."
      }
    }
  },
  render: args => <ExternalControlledDialogExample {...args} />
};

export const MinMaxAndWeekendDisabled: Story = {
  args: {
    mode: "popover",
    hourCycle: 12,
    minuteStep: 10,
    clearable: true
  },
  parameters: {
    docs: {
      description: {
        story:
          "`minDate`(오늘 -3일), `maxDate`(오늘 +30일), `disabledDate={isWeekend}`를 함께 적용해 선택 가능 날짜를 제한합니다."
      }
    }
  },
  render: args => {
    const today = new Date();
    const minDate = subDays(today, 3);
    const maxDate = addDays(today, 30);
    return (
      <ControlledDateTimePicker
        {...args}
        minDate={minDate}
        maxDate={maxDate}
        disabledDate={date => isWeekend(date)}
        initialValue={today}
      />
    );
  }
};

export const CustomDayButtonSlot: Story = {
  args: {
    mode: "popover",
    hourCycle: 12,
    clearable: true
  },
  parameters: {
    docs: {
      description: {
        story:
          "`components={{ DayButton }}` 슬롯으로 기본 `CalendarDayButton`을 감싸 매월 5일 단위에 이벤트 점 마커를 표시합니다."
      }
    }
  },
  render: args => (
    <ControlledDateTimePicker
      {...args}
      components={{ DayButton: CustomEventDayButton }}
      initialValue={new Date(2026, 4, 10, 15, 0, 0, 0)}
    />
  )
};

export const EnglishLocaleAndCustomLabels: Story = {
  args: {
    mode: "popover",
    hourCycle: 12,
    clearable: true,
    placeholder: "Select date & time",
    locale: enUS,
    labels: {
      selected: "Selected",
      hour: "Hour",
      minute: "Min",
      meridiem: "AM/PM",
      now: "Now",
      cancel: "Cancel",
      confirm: "Apply",
      clear: "Clear selection",
      dialogTitle: "Select date and time",
      dialogDescription: "Pick a date and time, then click Apply."
    }
  },
  parameters: {
    docs: {
      description: {
        story:
          "`date-fns/locale`의 `enUS` 로케일과 `labels`·`placeholder` 옵션을 커스터마이즈해 다국어 UI로 구성한 예시입니다."
      }
    }
  },
  render: args => (
    <ControlledDateTimePicker
      {...args}
      initialValue={new Date(2026, 4, 15, 9, 45, 0, 0)}
    />
  )
};

export const Disabled: Story = {
  args: {
    mode: "popover",
    disabled: true,
    clearable: true
  },
  parameters: {
    docs: {
      description: {
        story:
          "`disabled={true}` 비활성화 상태입니다. 트리거 버튼과 초기화 버튼이 모두 차단됩니다."
      }
    }
  },
  render: args => (
    <ControlledDateTimePicker
      {...args}
      initialValue={new Date(2026, 4, 15, 14, 30, 0, 0)}
    />
  )
};
