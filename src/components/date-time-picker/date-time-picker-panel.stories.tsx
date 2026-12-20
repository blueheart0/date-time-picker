import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { format } from "date-fns";
import { dateTimePickerPanelArgTypes } from "@/stories/argTypes";
import { Bi, bi, useStoryDateFnsLocale } from "@/stories/i18n";
import {
  DateTimePickerPanel,
  type DateTimePickerPanelProps
} from "./date-time-picker-panel";

function ControlledPanel(
  props: DateTimePickerPanelProps & { noteEn?: string; noteKo?: string }
) {
  const { noteEn, noteKo, ...rest } = props;
  const storyLocale = useStoryDateFnsLocale();
  const activeLocale = rest.locale ?? storyLocale;

  const [value, setValue] = React.useState<Date>(() => rest.value);
  const [lastAction, setLastAction] = React.useState<string>("idle");

  return (
    <div className="flex flex-col gap-3">
      {noteEn && noteKo && (
        <p className="sb-note">
          <Bi en={noteEn} ko={noteKo} />
        </p>
      )}
      <div className="inline-block max-w-full overflow-x-auto rounded-lg border bg-card shadow-xs">
        <DateTimePickerPanel
          {...rest}
          locale={activeLocale}
          value={value}
          onChange={next => {
            setValue(next);
            setLastAction("onChange");
            rest.onChange?.(next);
          }}
          onConfirm={confirmed => {
            setValue(confirmed);
            setLastAction("onConfirm");
            rest.onConfirm?.(confirmed);
          }}
          onCancel={() => {
            setLastAction("onCancel");
            rest.onCancel?.();
          }}
        />
      </div>
      <p className="sb-result">
        {format(value, "yyyy-MM-dd HH:mm", { locale: activeLocale })} · event:{" "}
        {lastAction}
      </p>
    </div>
  );
}

const meta = {
  title: "DateTimePickerPanel",
  component: DateTimePickerPanel,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: bi(
          "Embeddable calendar + time panel rendered directly without an overlay. Supports built-in themes, density, classNames, and footer toggling.",
          "오버레이 없이 화면에 직접 임베딩하는 달력 + 시간 통합 패널 컴포넌트입니다. 내장 테마, 밀도, classNames, 푸터 제어 옵션을 지원합니다."
        )
      }
    }
  },
  argTypes: dateTimePickerPanelArgTypes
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
        story: bi(
          "Default 12-hour inline panel including Now, Cancel, and Confirm footer buttons.",
          "하단 현재 / 취소 / 확인 푸터를 포함한 기본 12시간제 인라인 패널입니다."
        )
      }
    }
  },
  render: args => (
    <ControlledPanel
      {...args}
      noteEn="Changes emit onChange immediately; footer Confirm/Cancel trigger onConfirm and onCancel."
      noteKo="변경 사항이 즉시 onChange로 전달되며 하단 버튼이 onConfirm/onCancel 이벤트를 발생시킵니다."
    />
  )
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
        story: bi(
          "24-hour panel with 10-minute intervals and no footer for instant-apply layouts.",
          "showFooter={false}와 hourCycle={24}, minuteStep={10}을 적용해 변경 즉시 값을 반영하는 인라인 패널입니다."
        )
      }
    }
  },
  render: args => (
    <ControlledPanel
      {...args}
      noteEn="Footer is hidden; useful when embedding directly inside forms or inspector sidebars."
      noteKo="푸터를 숨겨 폼 화면이나 사이드 인스펙터 안에 바로 임베딩하기 좋은 형태입니다."
    />
  )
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
        story: bi(
          "Fixed nowProvider (2026-05-25 22:00) clamps down to maxDate (2026-05-20 18:00) when clicking Now.",
          "고정된 nowProvider(2026-05-25 22:00)가 maxDate(2026-05-20 18:00)를 초과할 때 현재 버튼 클릭 시 자동으로 maxDate로 클램핑됩니다."
        )
      }
    }
  },
  render: args => (
    <ControlledPanel
      {...args}
      noteEn="Click Now to observe automatic clamping from 2026-05-25 22:00 to maxDate 2026-05-20 18:00."
      noteKo="현재 버튼을 눌러 2026-05-25 22:00이 maxDate(2026-05-20 18:00)로 클램핑되는 동작을 확인해 보세요."
    />
  )
};
