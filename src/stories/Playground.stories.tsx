import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { format } from "date-fns";
import { enUS, ko } from "date-fns/locale";
import {
  DateTimePicker,
  type DateTimePickerProps
} from "@/components/date-time-picker/date-time-picker";
import { Bi } from "./i18n";

function PlaygroundDemo(props: DateTimePickerProps) {
  const [value, setValue] = React.useState<Date | null>(
    () => new Date(2026, 4, 15, 14, 30, 0, 0)
  );
  const [localeKey, setLocaleKey] = React.useState<"ko" | "en">("en");

  React.useEffect(() => {
    const sync = () => {
      setLocaleKey(
        document.documentElement.dataset.locale === "ko" ? "ko" : "en"
      );
    };
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-locale"]
    });
    return () => observer.disconnect();
  }, []);

  const isKo = localeKey === "ko";
  const activeLocale = isKo ? ko : enUS;

  return (
    <div className="flex max-w-md flex-col gap-3">
      <p className="sb-note">
        <Bi
          en="Adjust mode, hourCycle, minuteStep, clearable, and disabled in the Controls panel below."
          ko="아래 Controls 패널에서 mode, hourCycle, minuteStep, clearable, disabled 옵션을 조합해 바로 실험해 보세요."
        />
      </p>
      <DateTimePicker
        {...props}
        value={value}
        onChange={setValue}
        locale={activeLocale}
        placeholder={isKo ? "날짜와 시간을 선택하세요" : "Select date & time"}
        labels={
          isKo
            ? undefined
            : {
                selected: "Selected",
                hour: "Hour",
                minute: "Min",
                meridiem: "AM/PM",
                now: "Now",
                cancel: "Cancel",
                confirm: "Confirm",
                clear: "Clear selection",
                dialogTitle: "Select date and time",
                dialogDescription: "Pick a date and time, then confirm."
              }
        }
      />
      <p className="sb-result">
        {value
          ? format(value, "yyyy-MM-dd HH:mm", { locale: activeLocale })
          : "null"}
      </p>
    </div>
  );
}

const meta = {
  title: "Playground",
  component: DateTimePicker,
  parameters: {
    controls: { expanded: true }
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
    disabled: { control: "boolean" }
  }
} satisfies Meta<typeof DateTimePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: {
    mode: "popover",
    hourCycle: 12,
    minuteStep: 5,
    clearable: true,
    disabled: false
  },
  render: args => <PlaygroundDemo {...args} />
};
