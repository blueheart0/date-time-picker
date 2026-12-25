import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { format } from "date-fns";
import { arSA } from "date-fns/locale";
import {
  DateTimePicker,
  DateTimePickerPanel,
  DateTimeRangePicker,
  TimePickerPanel,
  type DateTimePickerMotion,
  type DateTimePickerProps
} from "@/components/date-time-picker";
import type { DateTimeRange } from "@/lib/date-time";
import { dateTimePickerArgTypes } from "./argTypes";
import { Bi, bi, useStoryDateFnsLocale } from "./i18n";

const SAMPLE_DATE = new Date(2026, 4, 15, 14, 30, 0, 0);

const MOTION_CARDS: readonly {
  motion: DateTimePickerMotion;
  en: string;
  ko: string;
}[] = [
  { motion: "default", en: "180ms ease-out", ko: "180ms ease-out" },
  { motion: "spring", en: "260ms spring", ko: "260ms 스프링" },
  { motion: "subtle", en: "130ms, less movement", ko: "130ms, 움직임 최소화" },
  { motion: "none", en: "No motion", ko: "모션 없음" }
];

/** A trigger plus an inline panel, so days and months respond immediately. */
function MotionDemo({
  locale,
  style,
  ...props
}: DateTimePickerProps) {
  const storyLocale = useStoryDateFnsLocale();
  const activeLocale = locale ?? storyLocale;
  const [value, setValue] = React.useState<Date>(SAMPLE_DATE);

  return (
    <div className="flex w-fit max-w-full flex-col gap-3">
      <DateTimePicker
        {...props}
        locale={activeLocale}
        style={style}
        value={value}
        onChange={next => setValue(next ?? SAMPLE_DATE)}
      />
      <div className="w-fit overflow-hidden rounded-lg border">
        <DateTimePickerPanel
          value={value}
          onChange={setValue}
          locale={activeLocale}
          dir={props.dir}
          calendar={props.calendar}
          numerals={props.numerals}
          theme={props.theme}
          motion={props.motion}
          style={style}
          orientation="vertical"
          showFooter={false}
        />
      </div>
      <p className="sb-result">{format(value, "yyyy-MM-dd HH:mm")}</p>
    </div>
  );
}

function ComparisonDemo(props: DateTimePickerProps) {
  return (
    <div className="flex flex-col gap-3">
      <p className="sb-note">
        <Bi
          en="Click days, change months, and open each trigger to compare the presets."
          ko="날짜를 클릭하고 월을 이동하거나 트리거를 열어 프리셋을 비교해 보세요."
        />
      </p>
      <div className="flex flex-wrap items-start gap-4">
        {MOTION_CARDS.map(card => (
          <section
            key={card.motion}
            className="flex flex-col gap-2 rounded-xl border p-3"
          >
            <h3 className="m-0 text-sm font-semibold">
              <code>{`motion="${card.motion}"`}</code>
            </h3>
            <p className="m-0 text-xs text-muted-foreground">
              <Bi en={card.en} ko={card.ko} />
            </p>
            <MotionDemo {...props} motion={card.motion} />
          </section>
        ))}
      </div>
    </div>
  );
}

function SpringDemo(props: DateTimePickerProps) {
  const activeLocale = useStoryDateFnsLocale();
  const [value, setValue] = React.useState<Date | null>(SAMPLE_DATE);
  const [range, setRange] = React.useState<DateTimeRange>(() => ({
    from: new Date(2026, 4, 10, 9, 0),
    to: new Date(2026, 4, 15, 18, 0)
  }));

  return (
    <div className="flex max-w-xl flex-col items-start gap-3">
      {(["dialog", "popover"] as const).map(mode => (
        <div key={mode} className="flex w-full items-center gap-3">
          <code className="w-16 text-xs">{mode}</code>
          <DateTimePicker
            {...props}
            mode={mode}
            locale={activeLocale}
            value={value}
            onChange={setValue}
          />
        </div>
      ))}
      <div className="flex w-full items-center gap-3">
        <code className="w-16 text-xs">range</code>
        <DateTimeRangePicker
          value={range}
          onChange={setRange}
          locale={activeLocale}
          motion={props.motion}
        />
      </div>
    </div>
  );
}

function docsStory(en: string, koText: string) {
  return { docs: { description: { story: bi(en, koText) } } };
}

const meta = {
  title: "Motion",
  component: DateTimePicker,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: bi(
          "Four `motion` presets built from CSS `opacity` and `transform` animations, with directional month transitions and `prefers-reduced-motion` support. Tune timing with `--dtp-motion-duration` and `--dtp-motion-ease`.",
          "CSS `opacity`·`transform` 애니메이션 기반의 `motion` 프리셋 4종입니다. 방향성 월 전환과 `prefers-reduced-motion`을 지원하며 `--dtp-motion-duration`, `--dtp-motion-ease`로 타이밍을 조정합니다."
        )
      }
    }
  },
  argTypes: dateTimePickerArgTypes
} satisfies Meta<typeof DateTimePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const MotionComparison: Story = {
  parameters: docsStory(
    "`default`, `spring`, `subtle`, and `none` side by side.",
    "`default`, `spring`, `subtle`, `none`을 나란히 비교합니다."
  ),
  render: args => <ComparisonDemo {...args} />
};

export const SpringOverlayAndRange: Story = {
  args: { motion: "spring" },
  parameters: docsStory(
    "Spring open and close for Dialog and Popover, day pop, range fill, and smooth time scrolling.",
    "Dialog·Popover의 스프링 열기와 닫기, 날짜 선택 팝, 범위 채우기, 부드러운 시간 스크롤입니다."
  ),
  render: args => <SpringDemo {...args} />
};

export const RtlDirectionalMonthSlide: Story = {
  args: {
    motion: "spring",
    locale: arSA,
    dir: "rtl",
    calendar: "islamic-umalqura"
  },
  parameters: docsStory(
    "Month transitions are mirrored in right-to-left layouts.",
    "오른쪽→왼쪽 배치에서는 월 전환 방향이 좌우 반전됩니다."
  ),
  render: args => <MotionDemo {...args} />
};

export const CustomMotionTokens: Story = {
  args: {
    motion: "spring",
    style: { "--dtp-motion-duration": "360ms" } as React.CSSProperties
  },
  parameters: docsStory(
    "`motion=\"spring\"` with an inline `--dtp-motion-duration: 360ms`, applied to both the overlay and the inline panel. The inline value replaces the preset's 260ms while the spring curve is kept.",
    "`motion=\"spring\"`에 인라인 `--dtp-motion-duration: 360ms`를 오버레이와 인라인 패널에 함께 적용합니다. 스프링 곡선은 유지한 채 프리셋의 260ms만 인라인 값으로 바뀝니다."
  ),
  render: args => <MotionDemo {...args} />
};

function FlagshipDemo(props: DateTimePickerProps) {
  const activeLocale = useStoryDateFnsLocale();
  const [range, setRange] = React.useState<DateTimeRange>(() => ({
    from: new Date(2026, 4, 11, 9, 0),
    // A single-day range previews the band while hovering other days.
    to: new Date(2026, 4, 11, 18, 0)
  }));
  const [time, setTime] = React.useState<Date>(SAMPLE_DATE);

  return (
    <div className="flex max-w-xl flex-col items-start gap-4">
      <p className="sb-note">
        <Bi
          en="Range: open the picker, hover days before or after the start, then switch the Start/End tabs and AM/PM."
          ko="범위: 피커를 열고 시작일 앞뒤의 날짜에 마우스를 올린 뒤 시작/종료 탭과 오전/오후를 전환해 보세요."
        />
      </p>
      <DateTimeRangePicker
        value={range}
        onChange={setRange}
        locale={activeLocale}
        motion={props.motion}
      />
      <p className="sb-note">
        <Bi
          en="Time: the allowed window is 09:30–17:45. Type an hour outside it to see the rejection shake, and scroll the columns to see the edge fade and snap."
          ko="시간: 허용 범위는 09:30–17:45입니다. 범위를 벗어난 시를 입력하면 흔들림이, 컬럼을 스크롤하면 가장자리 페이드와 스냅이 나타납니다."
        />
      </p>
      <div className="w-fit overflow-hidden rounded-lg border">
        <TimePickerPanel
          value={time}
          onChange={setTime}
          locale={activeLocale}
          motion={props.motion}
          minDate={new Date(2026, 4, 15, 9, 30)}
          maxDate={new Date(2026, 4, 15, 17, 45)}
        />
      </div>
      <p className="sb-result">{format(time, "yyyy-MM-dd HH:mm")}</p>
    </div>
  );
}

export const FlagshipInteractions: Story = {
  args: { motion: "spring" },
  parameters: docsStory(
    "Sliding Start/End and AM/PM pills, live range hover preview, time column fade and snap, and the boundary rejection shake.",
    "시작/종료·오전/오후 슬라이딩 알약 표시, 범위 호버 미리보기, 시간 컬럼 페이드와 스냅, 경계 거부 흔들림입니다."
  ),
  render: args => <FlagshipDemo {...args} />
};

export const ReducedMotionDisabled: Story = {
  args: { motion: "none" },
  parameters: docsStory(
    "`motion=\"none\"` for environments that need zero motion. The OS `prefers-reduced-motion` setting is honored by every preset without this prop.",
    "움직임이 전혀 없어야 하는 환경에는 `motion=\"none\"`을 사용합니다. OS의 `prefers-reduced-motion` 설정은 이 prop 없이도 모든 프리셋에 적용됩니다."
  ),
  render: args => <MotionDemo {...args} />
};
