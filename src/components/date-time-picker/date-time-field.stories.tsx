import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { format } from "date-fns";
import { faIR } from "date-fns/locale";
import {
  CalendarFieldComparison,
  GregorianIsoResult
} from "@/stories/CalendarFieldComparison";
import { Bi, bi, useStoryDateFnsLocale } from "@/stories/i18n";
import { DateTimeField, type DateTimeFieldProps } from "./date-time-field";
import { DateTimePicker } from "./date-time-picker";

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
          "Inline keyboard-first date and time input with 15 calendar systems via `calendar`, localized digit input, arrow-key navigation and stepping, seconds granularity, and IANA timezone support.",
          "`calendar`로 15종 달력을 설정할 수 있는 인라인 날짜·시간 입력입니다. 현지 숫자 입력, 방향키 이동 및 증감, 초 단위 입력, IANA 타임존을 지원합니다."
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

export const FormWithLabel: Story = {
  parameters: {
    docs: {
      description: {
        story: bi(
          "A `<label htmlFor>` focuses the first segment, and submitting an empty required picker triggers native validation.",
          "`<label htmlFor>`를 누르면 첫 입력 칸에 포커스가 가고, 빈 필수 피커를 제출하면 기본 폼 검증이 동작합니다."
        )
      }
    }
  },
  render: () => (
    <form
      className="flex flex-col items-start gap-3"
      onSubmit={event => event.preventDefault()}
    >
      <label htmlFor="story-appointment">
        <Bi en="Appointment" ko="예약 일시" />
      </label>
      <DateTimePicker
        id="story-appointment"
        name="appointment"
        required
        editableTrigger
      />
      <button type="submit">
        <Bi en="Submit" ko="제출" />
      </button>
    </form>
  )
};

export const NonGregorianCalendars: Story = {
  parameters: {
    docs: {
      description: {
        story: bi(
          "Edit the same date and time through six calendars, including a Japanese Reiwa era badge and Ethiopic month 13.",
          "레이와 연호 배지와 에티오피아력 13월을 포함한 여섯 달력에서 같은 날짜와 시간을 편집합니다."
        )
      }
    }
  },
  render: () => (
    <div className="flex flex-col gap-3">
      <p className="sb-note">
        <Bi
          en="Use ← and → to move between segments and ↑ and ↓ to change a value. Press ↑ on the Ethiopic day until month 13 ends and watch the other fields update as the year changes."
          ko="←·→로 입력 칸을 이동하고 ↑·↓로 값을 바꿉니다. 에티오피아력의 일 입력 칸에서 13월이 끝날 때까지 ↑를 누르면 새해로 넘어가며 다른 입력값도 바뀝니다."
        />
      </p>
      <CalendarFieldComparison includeRoc />
    </div>
  )
};

function EditablePersianPickerDemo() {
  const [value, setValue] = React.useState<Date | null>(
    () => new Date(2026, 4, 15, 14, 30)
  );

  return (
    <div className="flex flex-col items-start gap-3">
      <p className="sb-note">
        <Bi
          en="Change a segment with ↑ or ↓, or paste 99 into the month to see it clamp and shake. Use the calendar icon to open the popover and browse months to see the spring transition. Pick a day to update the inline field."
          ko="↑·↓로 값을 바꾸거나 월 입력 칸에 99를 붙여넣어 최댓값으로 보정되면서 흔들리는 모습을 확인하세요. 달력 아이콘을 눌러 팝오버를 열고 월을 이동하면 스프링 전환이 보입니다. 날짜를 선택하면 인라인 입력값이 바뀝니다."
        />
      </p>
      <DateTimePicker
        calendar="persian"
        locale={faIR}
        dateOrder="auto"
        hourCycle={24}
        editableTrigger
        needConfirm={false}
        mode="popover"
        motion="spring"
        value={value}
        onChange={setValue}
      />
      <GregorianIsoResult value={value} />
    </div>
  );
}

export const EditableTriggerNonGregorian: Story = {
  parameters: {
    docs: {
      description: {
        story: bi(
          "The editable Persian trigger and calendar popover share one value, with spring motion on the picker.",
          "편집 가능한 페르시아력 트리거와 달력 팝오버가 값을 공유하며, 피커에는 스프링 모션이 적용됩니다."
        )
      }
    }
  },
  render: () => <EditablePersianPickerDemo />
};
