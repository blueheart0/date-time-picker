import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { format, type Locale } from "date-fns";
import { arSA, de, enUS, faIR, he, ja, ko, th } from "date-fns/locale";
import {
  DateTimeField,
  DateTimePicker,
  DateTimeRangePicker,
  type DateTimePickerProps
} from "@/components/date-time-picker";
import type { DateTimeRange } from "@/lib/date-time";
import { dateTimePickerArgTypes } from "./argTypes";
import { CalendarFieldComparison } from "./CalendarFieldComparison";
import { Bi, bi } from "./i18n";

const SAMPLE_DATE = new Date(2026, 4, 15, 14, 30, 0, 0);

const WIDE_TRIGGER = {
  "--dtp-trigger-width": "24rem",
  "--dtp-range-trigger-width": "40rem"
} as React.CSSProperties;

/** Stories pin their own locale, so the toolbar only switches the notes. */
function PickerDemo(props: DateTimePickerProps) {
  const [value, setValue] = React.useState<Date | null>(SAMPLE_DATE);

  return (
    <div className="flex max-w-xl flex-col gap-3">
      <DateTimePicker
        {...props}
        value={value}
        onChange={setValue}
        style={WIDE_TRIGGER}
      />
      <p className="sb-result">
        {value ? format(value, "yyyy-MM-dd HH:mm") : "null"}
      </p>
    </div>
  );
}

function RangeDemo({
  locale,
  dir,
  calendar,
  numerals,
  showWeekNumber,
  ISOWeek,
  weekendDays
}: DateTimePickerProps) {
  const [value, setValue] = React.useState<DateTimeRange>(() => ({
    from: new Date(2026, 4, 10, 9, 0),
    to: new Date(2026, 4, 15, 18, 0)
  }));

  return (
    <DateTimeRangePicker
      value={value}
      onChange={setValue}
      locale={locale}
      dir={dir}
      calendar={calendar}
      numerals={numerals}
      showWeekNumber={showWeekNumber}
      ISOWeek={ISOWeek}
      weekendDays={weekendDays}
      style={WIDE_TRIGGER}
      clearable
    />
  );
}

const SEGMENT_LOCALES: readonly { name: string; locale: Locale }[] = [
  { name: "enUS", locale: enUS },
  { name: "de", locale: de },
  { name: "ko", locale: ko },
  { name: "arSA", locale: arSA }
];

function SegmentOrderDemo({ dateOrder = "auto" }: DateTimePickerProps) {
  const [value, setValue] = React.useState<Date | null>(SAMPLE_DATE);

  return (
    <div className="flex flex-col gap-3">
      {SEGMENT_LOCALES.map(({ name, locale }) => (
        <div key={name} className="flex items-center gap-3">
          <code className="w-12 text-xs">{name}</code>
          <DateTimeField
            value={value}
            onChange={setValue}
            locale={locale}
            dateOrder={dateOrder}
          />
        </div>
      ))}
    </div>
  );
}

function docsStory(en: string, koText: string) {
  return { docs: { description: { story: bi(en, koText) } } };
}

const meta = {
  title: "Internationalization",
  component: DateTimePicker,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: bi(
          "18 built-in label languages, 15 calendar systems, numerals, week numbers, and LTR/RTL layout. Each story pins its own `locale`.",
          "18개 기본 라벨 언어, 15종 달력 체계, 숫자 표기, 주차 번호, LTR/RTL 배치를 보여 줍니다. 각 스토리는 자체 `locale`을 고정합니다."
        )
      }
    }
  },
  argTypes: dateTimePickerArgTypes,
  render: args => (
    <PickerDemo key={`${args.locale?.code}-${args.calendar}`} {...args} />
  )
} satisfies Meta<typeof DateTimePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ArabicRtlHijri: Story = {
  args: {
    locale: arSA,
    calendar: "islamic-umalqura",
    numerals: "arab",
    weekendDays: [5, 6],
    clearable: true
  },
  parameters: docsStory(
    "Umm al-Qura calendar with Arabic-Indic digits, automatic RTL, and a Friday/Saturday weekend.",
    "아랍-인도 숫자를 사용하는 움 알쿠라 달력, 자동 RTL, 금·토요일 주말입니다."
  )
};

export const PersianRtlJalali: Story = {
  args: {
    locale: faIR,
    calendar: "persian",
    numerals: "arabext",
    weekendDays: [5],
    clearable: true
  },
  parameters: docsStory(
    "Solar Hijri (Jalali) calendar with Persian digits, automatic RTL, and a Friday weekend.",
    "페르시아 숫자를 사용하는 태양 히즈라력, 자동 RTL, 금요일 주말입니다."
  )
};

export const JapaneseReiwaEra: Story = {
  args: { locale: ja, calendar: "japanese", clearable: true },
  parameters: docsStory(
    "Japanese era years (Reiwa) on Gregorian months.",
    "그레고리력 월에 일본 연호(레이와)를 표시합니다."
  )
};

export const ThaiBuddhistEra: Story = {
  args: {
    locale: th,
    calendar: "buddhist",
    numerals: "thai",
    clearable: true
  },
  parameters: docsStory(
    "Buddhist Era years with Thai digits.",
    "태국 숫자와 불기 연도를 표시합니다."
  )
};

export const HebrewRtlCalendar: Story = {
  args: { locale: he, calendar: "hebrew", clearable: true },
  parameters: docsStory(
    "Hebrew lunisolar months with automatic RTL.",
    "히브리 태음태양력 월과 자동 RTL입니다."
  )
};

export const KoreanDangiLunar: Story = {
  args: { locale: ko, calendar: "dangi", clearable: true },
  parameters: docsStory(
    "Korean lunisolar (Dangi) calendar.",
    "한국 단기 음력 달력입니다."
  )
};

export const GermanIsoWeekNumbers: Story = {
  args: { locale: de, showWeekNumber: true, ISOWeek: true, clearable: true },
  parameters: docsStory(
    "ISO 8601 week numbers with a German locale.",
    "독일어 로케일에서 ISO 8601 주차 번호를 표시합니다."
  )
};

export const RtlRangePicker: Story = {
  args: { locale: arSA, calendar: "islamic-umalqura", dir: "rtl" },
  parameters: docsStory(
    "Two-month range picker laid out right-to-left.",
    "오른쪽→왼쪽으로 배치한 2개월 범위 선택기입니다."
  ),
  render: args => <RangeDemo {...args} />
};

export const LocaleDateSegmentOrder: Story = {
  args: { dateOrder: "auto" },
  parameters: docsStory(
    "`dateOrder=\"auto\"` orders `DateTimeField` segments per locale.",
    "`dateOrder=\"auto\"`는 로케일에 맞춰 `DateTimeField`의 연·월·일 순서를 정합니다."
  ),
  render: args => (
    <div className="flex flex-col gap-3">
      <p className="sb-note">
        <Bi
          en="The same value rendered by four locales."
          ko="같은 값을 네 가지 로케일로 표시합니다."
        />
      </p>
      <SegmentOrderDemo {...args} />
    </div>
  )
};

export const NonGregorianDateTimeFields: Story = {
  parameters: docsStory(
    "Synchronized non-Gregorian fields use `dateOrder=\"auto\"` to follow each locale's date segment order.",
    "같은 날짜를 공유하는 비그레고리력 입력 필드에 `dateOrder=\"auto\"`를 적용해 로케일별 날짜 입력 순서를 따릅니다."
  ),
  render: () => (
    <div className="flex flex-col gap-3">
      <p className="sb-note">
        <Bi
          en="Compare where the year appears in each field. Focus a date segment, then press ↑ or ↓ to edit the shared date in that calendar."
          ko="각 필드에서 연도가 어느 위치에 표시되는지 비교해 보세요. 날짜 입력 칸에 포커스를 둔 뒤 ↑·↓를 누르면 해당 달력 기준으로 공통 날짜가 바뀝니다."
        />
      </p>
      <CalendarFieldComparison />
    </div>
  )
};
