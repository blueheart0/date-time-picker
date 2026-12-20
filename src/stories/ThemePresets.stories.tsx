import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  DateTimePickerPanel,
  type DateTimePickerTheme
} from "@/components/date-time-picker";
import { Bi, bi, useStoryDateFnsLocale } from "./i18n";

function ThemePair({ theme }: { theme: DateTimePickerTheme }) {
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
          en={`Built-in "${theme}" preset rendered side by side in Light and Dark mode using .dtp-theme-${theme}.`}
          ko={`내장 "${theme}" 프리셋(.dtp-theme-${theme})의 라이트·다크 모드 비교입니다.`}
        />
      </p>
      <div className="sb-pair-grid">
        <div className="sb-scheme-card" style={{ colorScheme: "light" }}>
          <div className="sb-scheme-card-label">Light · {theme}</div>
          <div className="inline-block max-w-full overflow-x-auto rounded-lg border border-border">
            <DateTimePickerPanel
              theme={theme}
              locale={locale}
              value={lightVal}
              onChange={setLightVal}
              onConfirm={setLightVal}
            />
          </div>
        </div>
        <div className="dark sb-scheme-card" style={{ colorScheme: "dark" }}>
          <div className="sb-scheme-card-label">Dark · {theme}</div>
          <div className="inline-block max-w-full overflow-x-auto rounded-lg border border-border">
            <DateTimePickerPanel
              theme={theme}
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
          "Five built-in OKLCH theme presets ship inside `@blueheart0/date-time-picker/styles.css`. Pass `theme=\"neutral\" | \"ocean\" | \"emerald\" | \"amber\" | \"rose\"` or apply the matching `.dtp-theme-*` class.",
          "`@blueheart0/date-time-picker/styles.css`에 포함된 5종의 OKLCH 테마 프리셋입니다. `theme` prop 또는 `.dtp-theme-*` 클래스로 바로 적용할 수 있습니다."
        )
      }
    }
  },
  argTypes: {
    theme: {
      control: "inline-radio",
      options: ["neutral", "ocean", "emerald", "amber", "rose"]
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
