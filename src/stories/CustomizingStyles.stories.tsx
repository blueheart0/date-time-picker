import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { CalendarDayButton } from "@/components/ui/calendar";
import {
  DateTimePicker,
  DateTimePickerPanel
} from "@/components/date-time-picker";
import { Bi, bi, useStoryDateFnsLocale } from "./i18n";

function PriceDayButton(
  props: React.ComponentProps<typeof CalendarDayButton>
) {
  const dayNum = props.day.date.getDate();
  const isPromo = dayNum % 4 === 0 && !props.modifiers.outside;

  return (
    <div className="relative flex size-full items-center justify-center">
      <CalendarDayButton {...props} className="pb-2.5" />
      {!props.modifiers.outside && (
        <span
          aria-hidden="true"
          className={
            isPromo
              ? "pointer-events-none absolute bottom-0.5 text-[9px] font-semibold text-emerald-600 dark:text-emerald-400"
              : "pointer-events-none absolute bottom-0.5 text-[9px] text-muted-foreground"
          }
        >
          {isPromo ? "₩45k" : "₩60k"}
        </span>
      )}
    </div>
  );
}

function PillTriggerRecipe() {
  const locale = useStoryDateFnsLocale();
  const [value, setValue] = React.useState<Date | null>(
    () => new Date(2026, 4, 15, 14, 30, 0, 0)
  );
  return (
    <div className="recipe-pill flex flex-col gap-3">
      <p className="sb-note">
        <Bi
          en='Targets [data-slot="date-time-picker-trigger"] with pill radius and accent glow shadow.'
          ko='[data-slot="date-time-picker-trigger"] 공개 선택자에 필(pill) 모서리와 강조 그림자를 적용한 레시피입니다.'
        />
      </p>
      <DateTimePicker
        theme="ocean"
        locale={locale}
        value={value}
        onChange={setValue}
        clearable
      />
    </div>
  );
}

function CompactSidebarRecipe() {
  const locale = useStoryDateFnsLocale();
  const [value, setValue] = React.useState<Date | null>(
    () => new Date(2026, 4, 18, 9, 0, 0, 0)
  );
  return (
    <div className="flex flex-col gap-3">
      <p className="sb-note">
        <Bi
          en='density="compact" shrinks cell sizes, trigger height, and scroll height for narrow back-office sidebars.'
          ko='density="compact"로 셀 크기·트리거 높이·스크롤 높이를 줄여 좁은 백오피스 사이드바에 맞춘 레시피입니다.'
        />
      </p>
      <div className="recipe-sidebar">
        <p className="mb-2 text-xs font-semibold text-muted-foreground">
          <Bi en="Schedule filter" ko="예약 시각 필터" />
        </p>
        <DateTimePicker
          theme="emerald"
          density="compact"
          locale={locale}
          value={value}
          onChange={setValue}
          style={{ "--dtp-trigger-width": "100%" } as React.CSSProperties}
          clearable
        />
      </div>
    </div>
  );
}

function PriceCellsRecipe() {
  const locale = useStoryDateFnsLocale();
  const [value, setValue] = React.useState<Date>(
    () => new Date(2026, 4, 12, 13, 0, 0, 0)
  );
  return (
    <div className="flex flex-col gap-3">
      <p className="sb-note">
        <Bi
          en="Wraps CalendarDayButton to display booking rates inside each date cell while preserving selection and keyboard focus."
          ko="CalendarDayButton을 래핑해 선택·키보드 포커스를 유지하면서 날짜 셀 하단에 요금을 표시한 레시피입니다."
        />
      </p>
      <div className="inline-block max-w-full overflow-x-auto rounded-lg border">
        <DateTimePickerPanel
          theme="amber"
          locale={locale}
          value={value}
          onChange={setValue}
          onConfirm={setValue}
          style={{ "--dtp-cell-size": "2.625rem" } as React.CSSProperties}
          components={{ DayButton: PriceDayButton }}
        />
      </div>
    </div>
  );
}

function SlotClassNamesRecipe() {
  const locale = useStoryDateFnsLocale();
  const [value, setValue] = React.useState<Date>(
    () => new Date(2026, 4, 20, 16, 45, 0, 0)
  );
  return (
    <div className="flex flex-col gap-3">
      <p className="sb-note">
        <Bi
          en="Applies custom CSS classes directly to panel, header, and footer slots via the classNames prop."
          ko="classNames prop으로 panel, header, footer 슬롯에 각각 커스텀 클래스를 적용한 레시피입니다."
        />
      </p>
      <div className="inline-block max-w-full overflow-x-auto">
        <DateTimePickerPanel
          locale={locale}
          value={value}
          onChange={setValue}
          onConfirm={setValue}
          classNames={{
            panel: "recipe-slot-panel",
            header: "recipe-slot-header",
            footer: "recipe-slot-footer"
          }}
        />
      </div>
    </div>
  );
}

const meta: Meta = {
  title: "Theming/Style recipes",
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: bi(
          "Practical customization recipes combining `--dtp-*` variables, `density`, `classNames`, public `[data-slot]` selectors, and `components={{ DayButton }}`.",
          "`--dtp-*` 변수, `density`, `classNames`, 공개 `[data-slot]` 선택자, `components={{ DayButton }}`을 조합한 실전 커스터마이징 레시피입니다."
        )
      }
    }
  }
};

export default meta;
type Story = StoryObj;

export const PillTrigger: Story = {
  name: "Pill trigger & accent shadow",
  render: () => <PillTriggerRecipe />
};

export const CompactSidebar: Story = {
  name: "Compact back-office sidebar",
  render: () => <CompactSidebarRecipe />
};

export const PriceDayCells: Story = {
  name: "Rates inside DayButton",
  render: () => <PriceCellsRecipe />
};

export const SlotClassNamesOverride: Story = {
  name: "Slot classNames override",
  render: () => <SlotClassNamesRecipe />
};
