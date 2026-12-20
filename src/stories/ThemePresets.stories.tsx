import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  DateTimePickerPanel,
  type DateTimePickerTheme,
  type DateTimePickerVariant
} from "@/components/date-time-picker";
import { Bi, bi, useStoryDateFnsLocale } from "./i18n";

const ALL_THEMES: readonly DateTimePickerTheme[] = [
  "neutral",
  "ocean",
  "emerald",
  "amber",
  "rose",
  "violet",
  "teal",
  "slate",
  "sunset",
  "midnight"
];

const ALL_VARIANTS: readonly DateTimePickerVariant[] = [
  "default",
  "minimal",
  "soft",
  "outline",
  "glass"
];

function ThemePair({
  theme,
  variant = "default"
}: {
  theme: DateTimePickerTheme;
  variant?: DateTimePickerVariant;
}) {
  const locale = useStoryDateFnsLocale();
  const [lightVal, setLightVal] = React.useState(
    () => new Date(2026, 4, 15, 14, 30, 0, 0)
  );
  const [darkVal, setDarkVal] = React.useState(
    () => new Date(2026, 4, 15, 14, 30, 0, 0)
  );

  return (
    <div className="flex flex-col gap-3">
      <p className="sb-note">
        <Bi
          en={`Built-in "${theme}" preset (${variant} variant) rendered side by side in Light and Dark mode.`}
          ko={`내장 "${theme}" 프리셋(${variant} variant)의 라이트·다크 모드 비교입니다.`}
        />
      </p>
      <div className="sb-pair-grid">
        <div className="sb-scheme-card" style={{ colorScheme: "light" }}>
          <div className="sb-scheme-card-label">
            Light · {theme} · {variant}
          </div>
          <div className="inline-block max-w-full overflow-x-auto rounded-lg border border-border">
            <DateTimePickerPanel
              theme={theme}
              variant={variant}
              locale={locale}
              value={lightVal}
              onChange={setLightVal}
              onConfirm={setLightVal}
            />
          </div>
        </div>
        <div className="dark sb-scheme-card" style={{ colorScheme: "dark" }}>
          <div className="sb-scheme-card-label">
            Dark · {theme} · {variant}
          </div>
          <div className="inline-block max-w-full overflow-x-auto rounded-lg border border-border">
            <DateTimePickerPanel
              theme={theme}
              variant={variant}
              locale={locale}
              value={darkVal}
              onChange={setDarkVal}
              onConfirm={setDarkVal}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

const meta: Meta<typeof ThemePair> = {
  title: "Theming/Theme presets",
  component: ThemePair,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: bi(
          "Ten built-in OKLCH theme presets and five appearance variants ship inside `@blueheart0/date-time-picker/styles.css`.",
          "`@blueheart0/date-time-picker/styles.css`에 포함된 10종의 OKLCH 테마 프리셋과 5종의 외형 variant입니다."
        )
      }
    }
  },
  argTypes: {
    theme: {
      control: "select",
      options: ALL_THEMES
    },
    variant: {
      control: "inline-radio",
      options: ALL_VARIANTS
    }
  }
};

export default meta;
type Story = StoryObj<typeof ThemePair>;

export const Neutral: Story = { args: { theme: "neutral" } };
export const Ocean: Story = { args: { theme: "ocean" } };
export const Emerald: Story = { args: { theme: "emerald" } };
export const Amber: Story = { args: { theme: "amber" } };
export const Rose: Story = { args: { theme: "rose" } };
export const Violet: Story = { args: { theme: "violet" } };
export const Teal: Story = { args: { theme: "teal" } };
export const Slate: Story = { args: { theme: "slate" } };
export const Sunset: Story = { args: { theme: "sunset" } };
export const Midnight: Story = { args: { theme: "midnight" } };
export const SoftVioletVariant: Story = {
  args: { theme: "violet", variant: "soft" }
};
export const MinimalSlateVariant: Story = {
  args: { theme: "slate", variant: "minimal" }
};
export const GlassOceanVariant: Story = {
  args: { theme: "ocean", variant: "glass" }
};
