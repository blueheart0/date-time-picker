import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { DateTimePickerPanel } from "@/components/date-time-picker";
import { Bi, bi, useStoryDateFnsLocale } from "./i18n";

const SIZE_VARS = {
  "--dtp-radius": ["0.625rem", { en: "Shared corner radius.", ko: "공통 모서리 반경." }],
  "--dtp-cell-size": ["2rem", { en: "Calendar day cell size.", ko: "달력 날짜 셀 크기." }],
  "--dtp-time-height": ["13.5rem", { en: "Time scroll column height.", ko: "시간 스크롤 목록 높이." }],
  "--dtp-trigger-height": ["2.25rem", { en: "Trigger button height.", ko: "트리거 버튼 높이." }],
  "--dtp-trigger-width": ["280px", { en: "Maximum trigger width.", ko: "트리거 최대 너비." }]
} as const;

const COLOR_VARS = {
  "--dtp-accent": ["oklch(0.205 0 0)", { en: "Header, selected day, active slot, and Confirm button.", ko: "헤더, 선택 날짜, 활성 시간, 확인 버튼 색상." }],
  "--dtp-accent-fg": ["oklch(0.985 0 0)", { en: "Text on `--dtp-accent`.", ko: "`--dtp-accent` 위의 텍스트 색상." }],
  "--dtp-surface": ["oklch(1 0 0)", { en: "Panel and overlay surface color.", ko: "패널 및 오버레이 표면 배경색." }],
  "--dtp-fg": ["oklch(0.145 0 0)", { en: "Primary text color.", ko: "기본 텍스트 색상." }],
  "--dtp-muted": ["oklch(0.97 0 0)", { en: "Subtle control and footer tint.", ko: "보조 컨트롤 및 푸터 배경색." }],
  "--dtp-muted-fg": ["oklch(0.556 0 0)", { en: "Secondary labels and placeholders.", ko: "보조 라벨 및 placeholder 색상." }],
  "--dtp-border": ["oklch(0.922 0 0)", { en: "Border and divider color.", ko: "테두리 및 구분선 색상." }],
  "--dtp-hover-bg": ["oklch(0.97 0 0)", { en: "Hover highlight surface.", ko: "호버 강조 배경색." }],
  "--dtp-hover-fg": ["oklch(0.205 0 0)", { en: "Hover highlight text.", ko: "호버 강조 텍스트 색상." }],
  "--dtp-ring": ["oklch(0.708 0 0)", { en: "Keyboard focus ring color.", ko: "키보드 포커스 링 색상." }]
} as const;

type VarKey = keyof typeof SIZE_VARS | keyof typeof COLOR_VARS;
type Args = { [K in VarKey]?: string } & {
  density: "default" | "compact";
};

function VariableDemo({ density, ...vars }: Args) {
  const locale = useStoryDateFnsLocale();
  const [value, setValue] = React.useState(
    () => new Date(2026, 4, 15, 14, 30, 0, 0)
  );
  const inlineStyle = Object.fromEntries(
    Object.entries(vars).filter(([, v]) => Boolean(v))
  ) as React.CSSProperties;

  return (
    <div className="flex flex-col gap-3">
      <p className="sb-note">
        <Bi
          en="Adjust --dtp-* colors and sizes in the Controls panel below to restyle the picker live."
          ko="아래 Controls 패널에서 --dtp-* 색상·크기 변수를 조절해 실시간으로 테마 변경을 확인해 보세요."
        />
      </p>
      <div className="inline-block max-w-full overflow-x-auto rounded-xl border bg-card">
        <DateTimePickerPanel
          value={value}
          onChange={setValue}
          onConfirm={setValue}
          locale={locale}
          density={density}
          style={inlineStyle}
        />
      </div>
    </div>
  );
}

const sizeArgTypes = Object.fromEntries(
  Object.entries(SIZE_VARS).map(([name, [fallback, desc]]) => [
    name,
    {
      control: "text" as const,
      description: bi(desc.en, desc.ko),
      table: { category: "Sizes", defaultValue: { summary: fallback } }
    }
  ])
);

const colorArgTypes = Object.fromEntries(
  Object.entries(COLOR_VARS).map(([name, [fallback, desc]]) => [
    name,
    {
      control: "color" as const,
      description: bi(desc.en, desc.ko),
      table: { category: "Colors", defaultValue: { summary: fallback } }
    }
  ])
);

const meta: Meta<Args> = {
  title: "Theming/Variable controls",
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: bi(
          "Override any public `--dtp-*` CSS custom property on `:root`, a wrapper element, or via the `style` prop. Inline variables on `<DateTimePicker>` automatically forward into Radix Popover and Dialog portals.",
          "공개 `--dtp-*` CSS 변수를 `:root`, 래퍼 요소, 또는 `style` prop으로 덮어쓸 수 있습니다. `<DateTimePicker>`에 전달한 인라인 변수는 Radix Popover·Dialog 포털까지 자동 전달됩니다."
        )
      }
    }
  },
  args: { density: "default" },
  argTypes: {
    density: {
      control: "inline-radio",
      options: ["default", "compact"],
      description: bi("Sizing density preset.", "크기 밀도 프리셋입니다."),
      table: { category: "Density", defaultValue: { summary: "default" } }
    },
    ...sizeArgTypes,
    ...colorArgTypes
  },
  render: args => <VariableDemo {...args} />
};

export default meta;
type Story = StoryObj<Args>;

export const CustomProperties: Story = {
  name: "Custom properties"
};

export const Compact: Story = {
  args: {
    density: "compact",
    "--dtp-cell-size": "1.75rem",
    "--dtp-time-height": "11rem",
    "--dtp-radius": "0.375rem"
  }
};

export const WarmAmber: Story = {
  name: "Warm custom palette",
  args: {
    "--dtp-accent": "#d97706",
    "--dtp-accent-fg": "#ffffff",
    "--dtp-hover-bg": "#fef3c7",
    "--dtp-hover-fg": "#78350f",
    "--dtp-ring": "#f59e0b",
    "--dtp-border": "#fde68a",
    "--dtp-radius": "1rem"
  }
};

function SideBySideDemo() {
  const locale = useStoryDateFnsLocale();
  const [lightVal, setLightVal] = React.useState(
    () => new Date(2026, 4, 15, 9, 30, 0, 0)
  );
  const [darkVal, setDarkVal] = React.useState(
    () => new Date(2026, 4, 15, 21, 15, 0, 0)
  );

  return (
    <div className="sb-pair-grid">
      <div className="sb-scheme-card" style={{ colorScheme: "light" }}>
        <div className="sb-scheme-card-label">Light</div>
        <div className="inline-block max-w-full overflow-x-auto rounded-lg border border-border">
          <DateTimePickerPanel
            value={lightVal}
            onChange={setLightVal}
            onConfirm={setLightVal}
            locale={locale}
            theme="ocean"
          />
        </div>
      </div>
      <div className="dark sb-scheme-card" style={{ colorScheme: "dark" }}>
        <div className="sb-scheme-card-label">Dark</div>
        <div className="inline-block max-w-full overflow-x-auto rounded-lg border border-border">
          <DateTimePickerPanel
            value={darkVal}
            onChange={setDarkVal}
            onConfirm={setDarkVal}
            locale={locale}
            theme="ocean"
          />
        </div>
      </div>
    </div>
  );
}

export const SideBySide: Story = {
  name: "Light & Dark side by side",
  render: () => <SideBySideDemo />
};
