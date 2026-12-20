import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { addDays, format, isWeekend, subDays } from "date-fns";
import { enUS } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { CalendarDayButton } from "@/components/ui/calendar";
import { dateTimePickerArgTypes } from "@/stories/argTypes";
import {
  Bi,
  bi,
  useStoryDateFnsLocale,
  useStoryLocale
} from "@/stories/i18n";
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
          className="pointer-events-none absolute bottom-1 size-1 rounded-full bg-[var(--dtp-accent,var(--primary))]"
        />
      )}
    </div>
  );
}

function StoryNote({ en, ko: koText }: { en: string; ko: string }) {
  return (
    <p className="sb-note">
      <Bi en={en} ko={koText} />
    </p>
  );
}

function ControlledDateTimePicker(
  props: DateTimePickerProps & {
    initialValue?: Date | null;
    noteEn?: string;
    noteKo?: string;
  }
) {
  const { initialValue = null, noteEn, noteKo, ...rest } = props;
  const storyLocale = useStoryDateFnsLocale();
  const activeLocale = rest.locale ?? storyLocale;

  const [value, setValue] = React.useState<Date | null>(
    rest.value !== undefined ? rest.value : initialValue
  );

  React.useEffect(() => {
    if (rest.value !== undefined) {
      setValue(rest.value);
    }
  }, [rest.value]);

  return (
    <div className="flex min-w-[280px] flex-col gap-3">
      {noteEn && noteKo && <StoryNote en={noteEn} ko={noteKo} />}
      <div>
        <DateTimePicker
          {...rest}
          locale={activeLocale}
          value={value}
          onChange={next => {
            setValue(next);
            rest.onChange?.(next);
          }}
        />
      </div>
      <p className="sb-result">
        {value
          ? format(value, "yyyy-MM-dd HH:mm", { locale: activeLocale })
          : "null"}
      </p>
    </div>
  );
}

const meta = {
  title: "DateTimePicker",
  component: DateTimePicker,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: bi(
          "Overlay date & time picker supporting floating Popover (default), Dialog modal, externally controlled hideTrigger modal, built-in theme presets, density, classNames forwarding, date limits, locale, and custom DayButton slots.",
          "Popover(기본), Dialog 모달, 외부 제어 hideTrigger 모달, 내장 테마 프리셋, 밀도, classNames 포털 전달, 날짜 범위 제한, 다국어, 커스텀 DayButton 슬롯을 지원하는 날짜·시간 선택 컴포넌트입니다."
        )
      }
    }
  },
  argTypes: dateTimePickerArgTypes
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
        story: bi(
          "Default Popover trigger mode with 12-hour AM/PM toggle and clear button. Follows the toolbar Language switch automatically.",
          "기본 Popover 트리거 모드입니다. 12시간제(AM/PM 토글)와 선택 초기화(clearable) 버튼을 제공하며 상단 Language 툴바를 자동으로 따릅니다."
        )
      }
    }
  },
  render: args => (
    <ControlledDateTimePicker
      {...args}
      noteEn="Click the trigger to preview date/time edits. Cancel reverts without calling onChange."
      noteKo="트리거를 눌러 날짜·시간 변경을 미리 보세요. 취소하면 onChange 없이 이전 값으로 복원됩니다."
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
        story: bi(
          "24-hour cycle (AM/PM hidden) combined with 5-minute step intervals.",
          "24시간제(AM/PM 숨김)와 5분 단위(minuteStep={5}) 옵션 조합입니다."
        )
      }
    }
  },
  render: args => (
    <ControlledDateTimePicker
      {...args}
      noteEn="Type 00-23 into the hour input or press ArrowUp/ArrowDown to wrap around."
      noteKo="시간 입력란에 00~23을 직접 입력하거나 방향키(ArrowUp/ArrowDown)로 순환 증감해 보세요."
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
        story: bi(
          "Opens the picker inside a centered Radix Dialog modal.",
          "트리거 버튼 클릭 시 중앙 Radix Dialog 모달로 날짜/시간 선택 패널을 표시합니다."
        )
      }
    }
  },
  render: args => (
    <ControlledDateTimePicker
      {...args}
      noteEn="Centered modal with sr-only DialogTitle and DialogDescription for screen readers."
      noteKo="스크린 리더용 DialogTitle/DialogDescription이 포함된 중앙 모달 모드입니다."
      initialValue={new Date(2026, 4, 20, 9, 0, 0, 0)}
    />
  )
};

function ExternalControlledDialogExample(args: DateTimePickerProps) {
  const localeKey = useStoryLocale();
  const storyLocale = useStoryDateFnsLocale();
  const [open, setOpen] = React.useState(false);
  const [value, setValue] = React.useState<Date | null>(
    () => new Date(2026, 4, 20, 11, 30, 0, 0)
  );

  return (
    <div className="flex min-w-[280px] flex-col items-start gap-3">
      <StoryNote
        en="Uses hideTrigger so your own button or workflow opens the dialog via open/onOpenChange."
        ko="hideTrigger를 활성화해 외부 버튼이나 액션에서 open/onOpenChange 상태로 모달을 직접 엽니다."
      />
      <Button type="button" onClick={() => setOpen(true)}>
        {localeKey === "ko" ? "외부 버튼으로 모달 열기" : "Open controlled dialog"}
      </Button>
      <DateTimePicker
        {...args}
        mode="dialog"
        hideTrigger
        locale={storyLocale}
        open={open}
        onOpenChange={setOpen}
        value={value}
        onChange={setValue}
      />
      <p className="sb-result w-full">
        {value
          ? format(value, "yyyy-MM-dd HH:mm", { locale: storyLocale })
          : "null"}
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
        story: bi(
          "Trigger-less modal controlled via external open / onOpenChange state.",
          "hideTrigger와 외부 open/onOpenChange 상태를 연결해 제어하는 모달 패턴입니다."
        )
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
        story: bi(
          "Restricts selection to -3 days through +30 days with weekends disabled.",
          "minDate(오늘 -3일), maxDate(오늘 +30일), disabledDate={isWeekend}를 함께 적용해 선택 가능 날짜를 제한합니다."
        )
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
        noteEn="Dates outside [-3d, +30d] and all weekends are disabled."
        noteKo="오늘 기준 -3일 ~ +30일 범위 밖 날짜와 주말은 비활성화됩니다."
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
        story: bi(
          "Wraps CalendarDayButton via components={{ DayButton }} to render dots every 5th day.",
          "components={{ DayButton }} 슬롯으로 기본 CalendarDayButton을 감싸 매월 5일 단위에 이벤트 점 마커를 표시합니다."
        )
      }
    }
  },
  render: args => (
    <ControlledDateTimePicker
      {...args}
      noteEn="Open the calendar to inspect indicator dots on days 5, 10, 15, 20, 25, and 30."
      noteKo="달력을 열어 5일, 10일, 15일, 20일, 25일, 30일 하단의 이벤트 점 마커를 확인해 보세요."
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
    locale: enUS,
    labels: {
      confirm: "Apply"
    }
  },
  parameters: {
    docs: {
      description: {
        story: bi(
          "Demonstrates automatic English defaults from locale={enUS} with a single confirm label override.",
          "locale={enUS}만으로 모든 기본 문구가 영문으로 전환되며 labels로 필요한 문구만 부분 재정의하는 예시입니다."
        )
      }
    }
  },
  render: args => (
    <ControlledDateTimePicker
      {...args}
      noteEn="Only labels.confirm is overridden to 'Apply'; all other strings and formatting come automatically from locale={enUS}."
      noteKo="labels.confirm만 'Apply'로 재정의했으며 나머지 문구·포맷은 locale={enUS}에서 자동으로 전환됩니다."
      initialValue={new Date(2026, 4, 15, 9, 45, 0, 0)}
    />
  )
};

export const PresetsAndInstantApply: Story = {
  args: {
    mode: "popover",
    hourCycle: 12,
    minuteStep: 15,
    needConfirm: false,
    clearable: true
  },
  parameters: {
    docs: {
      description: {
        story: bi(
          "Combines quick presets, instant updates (needConfirm={false}), and time constraints.",
          "빠른 프리셋(presets), 즉시 반영(needConfirm={false}), 시간 제약(minDate/maxDate)을 함께 적용한 예시입니다."
        )
      }
    }
  },
  render: args => {
    const base = new Date(2026, 4, 15, 14, 0, 0, 0);
    return (
      <ControlledDateTimePicker
        {...args}
        noteEn="Click a preset or any time slot to apply immediately without Confirm/Cancel buttons."
        noteKo="프리셋 또는 시간 항목을 클릭하면 확인/취소 버튼 없이 즉시 값이 반영됩니다."
        minDate={new Date(2026, 4, 15, 9, 0, 0, 0)}
        maxDate={new Date(2026, 4, 22, 18, 0, 0, 0)}
        presets={[
          { label: "Today 09:00", value: new Date(2026, 4, 15, 9, 0, 0, 0) },
          { label: "+1h", value: now => new Date(now.getTime() + 60 * 60 * 1000) },
          { label: "Tomorrow 10:00", value: new Date(2026, 4, 16, 10, 0, 0, 0) }
        ]}
        nowProvider={() => base}
        initialValue={base}
      />
    );
  }
};

export const ResponsiveAutoAndSeconds: Story = {
  args: {
    mode: "auto",
    hourCycle: 24,
    showSeconds: true,
    secondStep: 5,
    clearable: true
  },
  parameters: {
    docs: {
      description: {
        story: bi(
          "Switches automatically between Popover (desktop) and Dialog (mobile/touch) using mode=\"auto\", with 3-column hour/minute/second selection.",
          "mode=\"auto\"로 데스크톱(Popover)/모바일(Dialog)을 자동 전환하며 시/분/초 3컬럼 선택을 제공합니다."
        )
      }
    }
  },
  render: args => (
    <ControlledDateTimePicker
      {...args}
      noteEn="Uses @media (pointer: fine) and (min-width: 640px) by default to pick Popover vs Dialog."
      noteKo="기본적으로 (pointer: fine) and (min-width: 640px) 기준으로 Popover/Dialog를 자동 선택합니다."
      initialValue={new Date(2026, 4, 15, 14, 30, 25)}
    />
  )
};

export const TimeZoneAndEditableTrigger: Story = {
  args: {
    mode: "popover",
    hourCycle: 24,
    editableTrigger: true,
    timeZone: "Asia/Seoul",
    showTimeZone: true,
    clearable: true
  },
  parameters: {
    docs: {
      description: {
        story: bi(
          "Combines an inline segmented DateTimeField trigger with IANA timezone formatting and badge display.",
          "인라인 세그먼트 DateTimeField 트리거와 IANA 타임존 변환·배지 표시를 결합한 예시입니다."
        )
      }
    }
  },
  render: args => (
    <ControlledDateTimePicker
      {...args}
      noteEn="Type directly into any segment or click the calendar icon to open the popover."
      noteKo="각 세그먼트를 직접 타이핑하거나 우측 달력 아이콘을 눌러 팝오버를 열 수 있습니다."
      initialValue={new Date("2026-05-15T05:30:00Z")}
    />
  )
};

export const CustomSlotsAndGlassVariant: Story = {
  args: {
    mode: "popover",
    theme: "sunset",
    variant: "glass",
    headerVariant: "subtle",
    dayShape: "circle",
    size: "lg",
    radius: "xl",
    clearable: true
  },
  parameters: {
    docs: {
      description: {
        story: bi(
          "Demonstrates composable design props (sunset theme, glass variant, circular days, xl radius, lg size) plus custom Header/TriggerIcon/ClearIcon slots.",
          "조합형 디자인 축(sunset 테마, glass 외형, 원형 셀, xl radius, lg size)과 커스텀 Header/TriggerIcon/ClearIcon 슬롯 예시입니다."
        )
      }
    }
  },
  render: args => (
    <ControlledDateTimePicker
      {...args}
      noteEn="Customize every visual axis and replace Header, Footer, TriggerIcon, or ClearIcon slots."
      noteKo="모든 시각 축을 조합하고 Header, Footer, TriggerIcon, ClearIcon 슬롯을 자유롭게 교체할 수 있습니다."
      initialValue={new Date(2026, 4, 15, 14, 30)}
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
        story: bi(
          "Disabled state blocks both the trigger button and clear button.",
          "disabled={true} 상태에서는 트리거 버튼과 초기화 버튼이 모두 차단됩니다."
        )
      }
    }
  },
  render: args => (
    <ControlledDateTimePicker
      {...args}
      noteEn="Even when clearable is true, the clear button is hidden while disabled."
      noteKo="clearable이 true여도 disabled 상태에서는 초기화 버튼이 숨겨집니다."
      initialValue={new Date(2026, 4, 15, 14, 30, 0, 0)}
    />
  )
};
