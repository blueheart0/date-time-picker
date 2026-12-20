import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { timePickerPanelArgTypes } from "@/stories/argTypes";
import {
  Bi,
  bi,
  useStoryDateFnsLocale,
  useStoryLocale
} from "@/stories/i18n";
import { TimePickerPanel, type TimePickerPanelProps } from "./time-picker-panel";

function ControlledTimePanel(
  props: Omit<TimePickerPanelProps, "onChange"> & {
    onChange?: (next: Date) => void;
    showPresets?: boolean;
    noteEn?: string;
    noteKo?: string;
  }
) {
  const { showPresets = false, noteEn, noteKo, ...rest } = props;
  const localeKey = useStoryLocale();
  const storyLocale = useStoryDateFnsLocale();
  const activeLocale = rest.locale ?? storyLocale;

  const [value, setValue] = React.useState<Date>(() => rest.value);

  return (
    <div className="flex flex-col gap-3">
      {noteEn && noteKo && (
        <p className="sb-note">
          <Bi en={noteEn} ko={noteKo} />
        </p>
      )}
      {showPresets && (
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setValue(new Date(2026, 4, 15, 0, 0, 0, 0))}
          >
            {localeKey === "ko" ? "자정 (12:00 AM)" : "Midnight (12:00 AM)"}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setValue(new Date(2026, 4, 15, 12, 0, 0, 0))}
          >
            {localeKey === "ko" ? "정오 (12:00 PM)" : "Noon (12:00 PM)"}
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
          locale={activeLocale}
          value={value}
          onChange={next => {
            setValue(next);
            rest.onChange?.(next);
          }}
        />
      </div>
      <p className="sb-result">
        {format(value, "yyyy-MM-dd HH:mm", { locale: activeLocale })} (
        {format(value, "hh:mm a", { locale: activeLocale })})
      </p>
    </div>
  );
}

const meta = {
  title: "TimePickerPanel",
  component: TimePickerPanel,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: bi(
          "Standalone time selector featuring ScrollArea columns, direct HH/mm numeric input, and ArrowUp/ArrowDown wrap-around stepping.",
          "ScrollArea 스크롤 컬럼 선택, HH/mm 숫자 직접 입력, ArrowUp/ArrowDown 증감 래핑을 지원하는 단독 시간 선택 패널입니다."
        )
      }
    }
  },
  argTypes: timePickerPanelArgTypes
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
        story: bi(
          "12-hour cycle with AM/PM toggle buttons and keyboard stepping.",
          "12시간제(AM/PM 토글 버튼 포함) 모드입니다. 입력란에서 방향키로 시/분을 순환 증감할 수 있습니다."
        )
      }
    }
  },
  render: args => (
    <ControlledTimePanel
      {...args}
      noteEn="Use AM/PM toggle, scroll columns, or focus an input and press ArrowUp / ArrowDown."
      noteKo="AM/PM 토글, 스크롤 컬럼 클릭, 또는 입력란에서 ArrowUp/ArrowDown 키로 조작해 보세요."
    />
  )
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
        story: bi(
          "24-hour cycle with 15-minute intervals (00, 15, 30, 45).",
          "24시간제 + minuteStep={15} 조합으로 00, 15, 30, 45 분 단위 버튼만 표시합니다."
        )
      }
    }
  },
  render: args => (
    <ControlledTimePanel
      {...args}
      noteEn="Only 00, 15, 30, and 45 minute options appear and ArrowUp/ArrowDown steps by 15 minutes."
      noteKo="00, 15, 30, 45 분 옵션만 노출되며 방향키도 15분 단위로 순환합니다."
    />
  )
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
        story: bi(
          "Preset buttons verifying midnight (00:00 -> 12:00 AM), noon (12:00 -> 12:00 PM), and 23:59.",
          "자정(00:00 → 12:00 AM), 정오(12:00 → 12:00 PM), 23:59 프리셋으로 12시간제 경계값 변환을 검증합니다."
        )
      }
    }
  },
  render: args => (
    <ControlledTimePanel
      {...args}
      showPresets
      noteEn="Switch between midnight and noon presets to confirm zero AM/PM inversion."
      noteKo="자정과 정오 프리셋을 번갈아 눌러 AM/PM 반전 오류가 없음을 확인해 보세요."
    />
  )
};
