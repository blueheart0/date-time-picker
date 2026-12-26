import { bi } from "./i18n";

export const timePickerPanelArgTypes = {
  value: {
    description: bi("Current selected `Date` value.", "현재 선택된 `Date` 값입니다."),
    table: { category: "Value", type: { summary: "Date" } },
    control: false as const
  },
  onChange: {
    description: bi(
      "Called whenever hour, minute, or meridiem changes.",
      "시, 분 또는 오전/오후가 바뀔 때마다 호출됩니다."
    ),
    table: { category: "Value", type: { summary: "(next: Date) => void" } },
    control: false as const
  },
  hourCycle: {
    description: bi(
      "12-hour cycle with AM/PM toggle or 24-hour cycle.",
      "12시간제(AM/PM 토글) 또는 24시간제를 선택합니다."
    ),
    control: "inline-radio" as const,
    options: [12, 24],
    table: {
      category: "Time",
      type: { summary: "12 | 24" },
      defaultValue: { summary: "12" }
    }
  },
  minuteStep: {
    description: bi(
      "Minute interval (clamped integer between 1 and 30).",
      "분 선택 간격입니다(1~30 정수로 보정)."
    ),
    control: { type: "number" as const, min: 1, max: 30, step: 1 },
    table: {
      category: "Time",
      type: { summary: "number" },
      defaultValue: { summary: "1" }
    }
  },
  locale: {
    description: bi(
      "`date-fns` locale used to resolve default labels.",
      "기본 라벨 언어를 결정하는 `date-fns` 로케일입니다."
    ),
    control: false as const,
    table: {
      category: "Localization",
      type: { summary: "Locale" },
      defaultValue: { summary: "ko" }
    }
  },
  dir: {
    description: bi(
      "Text direction. Unset auto-detects from `locale`.",
      "글자 방향입니다. 지정하지 않으면 `locale`에서 자동 감지합니다."
    ),
    control: "inline-radio" as const,
    options: ["ltr", "rtl"],
    table: {
      category: "Localization",
      type: { summary: '"ltr" | "rtl"' },
      defaultValue: { summary: "from locale" }
    }
  },
  labels: {
    description: bi(
      "Override Hour, Min, and AM/PM accessibility/visible labels.",
      "시, 분, 오전/오후 표시 및 접근성 문구를 재정의합니다."
    ),
    control: "object" as const,
    table: { category: "Localization", type: { summary: "TimePickerPanelLabels" } }
  },
  motion: {
    description: bi(
      "Motion preset (`default`, `spring`, `subtle`, `none`). Spatial motion is disabled under `prefers-reduced-motion`.",
      "모션 프리셋(`default`, `spring`, `subtle`, `none`)입니다. `prefers-reduced-motion`에서는 공간 이동 효과를 끕니다."
    ),
    control: "select" as const,
    options: ["default", "spring", "subtle", "none"],
    table: {
      category: "Theming & Slots",
      type: { summary: "DateTimePickerMotion" },
      defaultValue: { summary: '"default"' }
    }
  },
  className: {
    description: bi(
      "Additional class name merged onto `[data-slot=\"time-picker-panel\"]`.",
      "`[data-slot=\"time-picker-panel\"]`에 병합되는 클래스 이름입니다."
    ),
    control: "text" as const,
    table: { category: "Theming & Slots", type: { summary: "string" } }
  },
  style: {
    description: bi(
      "Inline style object (accepts `--dtp-*` custom properties).",
      "인라인 스타일 객체입니다(`--dtp-*` 변수 전달 가능)."
    ),
    control: "object" as const,
    table: { category: "Theming & Slots", type: { summary: "CSSProperties" } }
  }
};

const sharedPickerArgTypes = {
  ...timePickerPanelArgTypes,
  calendar: {
    description: bi(
      "Calendar system rendered through `Intl.DateTimeFormat` (15 options).",
      "`Intl.DateTimeFormat`으로 표시하는 달력 체계(15종)입니다."
    ),
    control: "select" as const,
    options: [
      "gregory",
      "buddhist",
      "japanese",
      "roc",
      "persian",
      "islamic-umalqura",
      "islamic-civil",
      "islamic-tbla",
      "islamic-rgsa",
      "hebrew",
      "chinese",
      "dangi",
      "indian",
      "ethiopic",
      "coptic"
    ],
    table: {
      category: "Localization",
      type: { summary: "CalendarSystem" },
      defaultValue: { summary: '"gregory"' }
    }
  },
  numerals: {
    description: bi(
      "Digit system for the calendar and formatted date text.",
      "달력과 날짜 문자열에 사용할 숫자 표기입니다."
    ),
    control: "select" as const,
    options: ["latn", "arab", "arabext", "thai", "deva", "hanidec"],
    table: { category: "Localization", type: { summary: "CalendarNumerals" } }
  },
  showWeekNumber: {
    description: bi("Shows a week number column.", "주차 번호 열을 표시합니다."),
    control: "boolean" as const,
    table: {
      category: "Localization",
      type: { summary: "boolean" },
      defaultValue: { summary: "false" }
    }
  },
  ISOWeek: {
    description: bi(
      "Uses ISO 8601 weeks (Monday start).",
      "ISO 8601 주차(월요일 시작)를 사용합니다."
    ),
    control: "boolean" as const,
    table: {
      category: "Localization",
      type: { summary: "boolean" },
      defaultValue: { summary: "false" }
    }
  },
  weekendDays: {
    description: bi(
      "Weekdays (`0` = Sunday) marked with `data-weekend`.",
      "`data-weekend`를 붙일 요일(`0` = 일요일)입니다."
    ),
    control: "object" as const,
    table: {
      category: "Localization",
      type: { summary: "readonly number[]" },
      defaultValue: { summary: "from locale" }
    }
  },
  displayFormat: {
    description: bi(
      "Custom `date-fns` format string for the header summary.",
      "상단 요약 영역에 적용할 커스텀 `date-fns` 포맷입니다."
    ),
    control: "text" as const,
    table: { category: "Localization", type: { summary: "string" } }
  },
  minDate: {
    description: bi(
      "Minimum selectable date/time bound (inclusive).",
      "선택 가능한 최소 일시 제한(포함)입니다."
    ),
    control: false as const,
    table: { category: "Constraints", type: { summary: "Date" } }
  },
  maxDate: {
    description: bi(
      "Maximum selectable date/time bound (inclusive).",
      "선택 가능한 최대 일시 제한(포함)입니다."
    ),
    control: false as const,
    table: { category: "Constraints", type: { summary: "Date" } }
  },
  disabledDate: {
    description: bi(
      "Predicate returning `true` for calendar days that should be disabled.",
      "비활성화할 날짜에 `true`를 반환하는 판별 함수입니다."
    ),
    control: false as const,
    table: {
      category: "Constraints",
      type: { summary: "(date: Date) => boolean" }
    }
  },
  nowProvider: {
    description: bi(
      "Injectable clock function used when pressing Now.",
      "`현재` 버튼 클릭 시 사용할 시계 주입 함수입니다."
    ),
    control: false as const,
    table: {
      category: "Constraints",
      type: { summary: "() => Date" },
      defaultValue: { summary: "() => new Date()" }
    }
  },
  components: {
    description: bi(
      "Custom slot overrides (`DayButton`, `Header`, `Footer`, `TriggerIcon`, `ClearIcon`).",
      "커스텀 슬롯(`DayButton`, `Header`, `Footer`, `TriggerIcon`, `ClearIcon`) 재정의 객체입니다."
    ),
    control: false as const,
    table: {
      category: "Theming & Slots",
      type: { summary: "DateTimePickerComponents" }
    }
  },
  theme: {
    description: bi(
      "Built-in color preset applied via `.dtp-theme-*` class (10 presets).",
      "`.dtp-theme-*` 클래스를 적용하는 내장 색상 프리셋(10종)입니다."
    ),
    control: "select" as const,
    options: [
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
    ],
    table: {
      category: "Theming & Slots",
      type: { summary: "DateTimePickerTheme" },
      defaultValue: { summary: '"neutral"' }
    }
  },
  variant: {
    description: bi(
      "Appearance variant (`default`, `minimal`, `soft`, `outline`, `glass`).",
      "외형 스타일 variant(`default`, `minimal`, `soft`, `outline`, `glass`)."
    ),
    control: "inline-radio" as const,
    options: ["default", "minimal", "soft", "outline", "glass"],
    table: {
      category: "Theming & Slots",
      type: { summary: "DateTimePickerVariant" },
      defaultValue: { summary: '"default"' }
    }
  },
  headerVariant: {
    description: bi(
      "Header banner style (`solid`, `subtle`, `none`).",
      "상단 헤더 스타일(`solid`, `subtle`, `none`)."
    ),
    control: "inline-radio" as const,
    options: ["solid", "subtle", "none"],
    table: {
      category: "Theming & Slots",
      type: { summary: "DateTimePickerHeaderVariant" },
      defaultValue: { summary: '"solid"' }
    }
  },
  dayShape: {
    description: bi(
      "Calendar day cell shape (`rounded`, `circle`, `square`).",
      "달력 날짜 셀 형태(`rounded`, `circle`, `square`)."
    ),
    control: "inline-radio" as const,
    options: ["rounded", "circle", "square"],
    table: {
      category: "Theming & Slots",
      type: { summary: "DateTimePickerDayShape" },
      defaultValue: { summary: '"rounded"' }
    }
  },
  size: {
    description: bi(
      "Component sizing scale (`sm`, `md`, `lg`).",
      "컴포넌트 크기 스케일(`sm`, `md`, `lg`)."
    ),
    control: "inline-radio" as const,
    options: ["sm", "md", "lg"],
    table: {
      category: "Theming & Slots",
      type: { summary: "DateTimePickerSize" },
      defaultValue: { summary: '"md"' }
    }
  },
  radius: {
    description: bi(
      "Border radius preset (`none`, `sm`, `md`, `lg`, `xl`).",
      "모서리 반경 프리셋(`none`, `sm`, `md`, `lg`, `xl`)."
    ),
    control: "inline-radio" as const,
    options: ["none", "sm", "md", "lg", "xl"],
    table: {
      category: "Theming & Slots",
      type: { summary: "DateTimePickerRadius" },
      defaultValue: { summary: '"md"' }
    }
  },
  orientation: {
    description: bi(
      "Layout direction of calendar and time panel (`horizontal`, `vertical`).",
      "달력과 시간 패널 배치 방향(`horizontal`, `vertical`)."
    ),
    control: "inline-radio" as const,
    options: ["horizontal", "vertical"],
    table: {
      category: "Theming & Slots",
      type: { summary: "DateTimePickerOrientation" },
      defaultValue: { summary: '"horizontal"' }
    }
  },
  granularity: {
    description: bi(
      "Smallest selectable unit (`day`, `hour`, `minute`, `second`).",
      "최소 선택 단위(`day`, `hour`, `minute`, `second`)."
    ),
    control: "inline-radio" as const,
    options: ["day", "hour", "minute", "second"],
    table: {
      category: "Time",
      type: { summary: "DateTimeGranularity" },
      defaultValue: { summary: '"minute"' }
    }
  },
  showSeconds: {
    description: bi(
      "Shows a 3rd seconds column and input segment.",
      "초(second) 입력란과 3번째 스크롤 컬럼을 표시합니다."
    ),
    control: "boolean" as const,
    table: {
      category: "Time",
      type: { summary: "boolean" },
      defaultValue: { summary: "false" }
    }
  },
  secondStep: {
    description: bi(
      "Second interval (clamped integer between 1 and 30).",
      "초 선택 간격입니다(1~30 정수로 보정)."
    ),
    control: { type: "number" as const, min: 1, max: 30, step: 1 },
    table: {
      category: "Time",
      type: { summary: "number" },
      defaultValue: { summary: "1" }
    }
  },
  timeZone: {
    description: bi(
      "IANA timezone string (zero-dependency `Intl.DateTimeFormat`).",
      "IANA 타임존 문자열(외부 패키지 없는 `Intl.DateTimeFormat` 기반)."
    ),
    control: "text" as const,
    table: { category: "Localization", type: { summary: "string" } }
  },
  showTimeZone: {
    description: bi(
      "Displays short timezone label beside formatted time.",
      "포맷된 시간 옆에 타임존 약어를 표시합니다."
    ),
    control: "boolean" as const,
    table: {
      category: "Localization",
      type: { summary: "boolean" },
      defaultValue: { summary: "false" }
    }
  },
  disablePast: {
    description: bi(
      "Disables dates/times earlier than `nowProvider()`.",
      "`nowProvider()` 이전 날짜/시간을 비활성화합니다."
    ),
    control: "boolean" as const,
    table: {
      category: "Constraints",
      type: { summary: "boolean" },
      defaultValue: { summary: "false" }
    }
  },
  disableFuture: {
    description: bi(
      "Disables dates/times later than `nowProvider()`.",
      "`nowProvider()` 이후 날짜/시간을 비활성화합니다."
    ),
    control: "boolean" as const,
    table: {
      category: "Constraints",
      type: { summary: "boolean" },
      defaultValue: { summary: "false" }
    }
  },
  density: {
    description: bi(
      "Compact sizing preset for dense sidebars and forms.",
      "좁은 사이드바·백오피스용 크기 밀도 프리셋입니다."
    ),
    control: "inline-radio" as const,
    options: ["default", "compact"],
    table: {
      category: "Theming & Slots",
      type: { summary: '"default" | "compact"' },
      defaultValue: { summary: '"default"' }
    }
  },
  classNames: {
    description: bi(
      "Per-slot class overrides (`panel`, `header`, `calendar`, `timePanel`, `footer`).",
      "파트별 클래스 오버라이드(`panel`, `header`, `calendar`, `timePanel`, `footer`)."
    ),
    control: false as const,
    table: {
      category: "Theming & Slots",
      type: { summary: "DateTimePickerClassNames" }
    }
  }
};

export const dateTimePickerPanelArgTypes = {
  ...sharedPickerArgTypes,
  onChange: {
    description: bi(
      "Called immediately when draft date or time changes.",
      "날짜 또는 시간 draft가 변경될 때마다 즉시 호출됩니다."
    ),
    table: { category: "Value", type: { summary: "(next: Date) => void" } },
    control: false as const
  },
  needConfirm: {
    description: bi(
      "When `true`, edits stay in a panel draft until Confirm. When `false`, the panel follows `value`.",
      "`true`이면 확인 전까지 패널 draft를 유지하고, `false`이면 패널이 `value`를 그대로 따릅니다."
    ),
    control: "boolean" as const,
    table: {
      category: "Overlay & Layout",
      type: { summary: "boolean" },
      defaultValue: { summary: "true" }
    }
  },
  disabled: {
    description: bi(
      "Disables calendar, time selection, and actions.",
      "달력, 시간 선택, 동작 버튼을 비활성화합니다."
    ),
    control: "boolean" as const,
    table: {
      category: "Constraints",
      type: { summary: "boolean" },
      defaultValue: { summary: "false" }
    }
  },
  onConfirm: {
    description: bi(
      "Called when Confirm is clicked with a draft that satisfies the constraints.",
      "제약을 만족하는 draft에서 `확인`을 클릭하면 호출됩니다."
    ),
    table: { category: "Value", type: { summary: "(confirmed: Date) => void" } },
    control: false as const
  },
  onCancel: {
    description: bi(
      "Called when Cancel resets the draft back to `value`.",
      "`취소` 클릭 시 draft를 원래 `value`로 되돌리며 호출됩니다."
    ),
    table: { category: "Value", type: { summary: "() => void" } },
    control: false as const
  },
  showFooter: {
    description: bi(
      "Show or hide the Now / Cancel / Confirm footer bar.",
      "하단 현재 / 취소 / 확인 푸터 표시 여부를 제어합니다."
    ),
    control: "boolean" as const,
    table: {
      category: "Overlay & Layout",
      type: { summary: "boolean" },
      defaultValue: { summary: "true" }
    }
  }
};

export const dateTimePickerArgTypes = {
  ...sharedPickerArgTypes,
  dateOrder: {
    description: bi(
      "Year/month/day order of the `editableTrigger` input; `auto` follows `locale`.",
      "`editableTrigger` 입력의 연·월·일 순서입니다. `auto`는 `locale`을 따릅니다."
    ),
    control: "inline-radio" as const,
    options: ["auto", "ymd", "mdy", "dmy"],
    table: {
      category: "Localization",
      type: { summary: 'DateSegmentOrder | "auto"' },
      defaultValue: { summary: '"ymd"' }
    }
  },
  value: {
    description: bi(
      "Controlled selected `Date` value (or `null` when empty).",
      "제어 모드의 선택 일시(`Date` 또는 빈 값 `null`)입니다."
    ),
    table: { category: "Value", type: { summary: "Date | null" } },
    control: false as const
  },
  defaultValue: {
    description: bi(
      "Initial value for uncontrolled usage.",
      "비제어 모드의 초기 선택 값입니다."
    ),
    table: {
      category: "Value",
      type: { summary: "Date | null" },
      defaultValue: { summary: "null" }
    },
    control: false as const
  },
  onChange: {
    description: bi(
      "Called on Confirm or when the clear button resets to `null`.",
      "`확인` 클릭 또는 초기화(`X`) 시 호출됩니다."
    ),
    table: {
      category: "Value",
      type: { summary: "(date: Date | null) => void" }
    },
    control: false as const
  },
  mode: {
    description: bi(
      "`popover`: floating overlay. `dialog`: centered modal. `auto`: switches via `desktopModeMediaQuery`.",
      "`popover`: 플로팅 오버레이. `dialog`: 중앙 모달. `auto`: `desktopModeMediaQuery` 기준 자동 전환."
    ),
    control: "inline-radio" as const,
    options: ["popover", "dialog", "auto"],
    table: {
      category: "Overlay & Layout",
      type: { summary: '"popover" | "dialog" | "auto"' },
      defaultValue: { summary: '"popover"' }
    }
  },
  needConfirm: {
    description: bi(
      "When `false`, emits `onChange` immediately and hides Cancel/Confirm.",
      "`false`이면 확인/취소 버튼을 숨기고 변경 즉시 `onChange`를 호출합니다."
    ),
    control: "boolean" as const,
    table: {
      category: "Overlay & Layout",
      type: { summary: "boolean" },
      defaultValue: { summary: "true" }
    }
  },
  editableTrigger: {
    description: bi(
      "Uses an inline segmented `DateTimeField` that follows the picker's `calendar` across all 15 calendar systems.",
      "트리거를 인라인 세그먼트 `DateTimeField`로 렌더링하며 피커의 `calendar`에 지정된 15종 달력 체계를 지원합니다."
    ),
    control: "boolean" as const,
    table: {
      category: "Overlay & Layout",
      type: { summary: "boolean" },
      defaultValue: { summary: "false" }
    }
  },
  readOnly: {
    description: bi(
      "Prevents opening overlay or clearing while keeping focusability.",
      "포커스는 허용하되 오버레이 열기와 초기화를 막습니다."
    ),
    control: "boolean" as const,
    table: {
      category: "Overlay & Layout",
      type: { summary: "boolean" },
      defaultValue: { summary: "false" }
    }
  },
  open: {
    description: bi(
      "Controlled overlay open state.",
      "제어 모드의 오버레이 열림 상태입니다."
    ),
    control: "boolean" as const,
    table: { category: "Overlay & Layout", type: { summary: "boolean" } }
  },
  defaultOpen: {
    description: bi(
      "Initial open state for uncontrolled usage.",
      "비제어 모드의 초기 열림 상태입니다."
    ),
    control: "boolean" as const,
    table: {
      category: "Overlay & Layout",
      type: { summary: "boolean" },
      defaultValue: { summary: "false" }
    }
  },
  onOpenChange: {
    description: bi(
      "Called whenever the overlay opens or closes.",
      "오버레이가 열리거나 닫힐 때 호출됩니다."
    ),
    control: false as const,
    table: {
      category: "Overlay & Layout",
      type: { summary: "(open: boolean) => void" }
    }
  },
  onClose: {
    description: bi(
      "Convenience callback invoked only when closing.",
      "오버레이가 닫힐 때만 호출되는 콜백입니다."
    ),
    control: false as const,
    table: { category: "Overlay & Layout", type: { summary: "() => void" } }
  },
  hideTrigger: {
    description: bi(
      "Hides the built-in trigger button for externally controlled modals.",
      "외부 상태로 모달을 제어할 때 기본 트리거 버튼을 숨깁니다."
    ),
    control: "boolean" as const,
    table: {
      category: "Overlay & Layout",
      type: { summary: "boolean" },
      defaultValue: { summary: "false" }
    }
  },
  clearable: {
    description: bi(
      "Shows a clear (`X`) button when a value is selected.",
      "값이 선택된 경우 초기화(`X`) 버튼을 표시합니다."
    ),
    control: "boolean" as const,
    table: {
      category: "Overlay & Layout",
      type: { summary: "boolean" },
      defaultValue: { summary: "false" }
    }
  },
  disabled: {
    description: bi(
      "Disables trigger and clear button interactions.",
      "트리거와 초기화 버튼 상호작용을 비활성화합니다."
    ),
    control: "boolean" as const,
    table: {
      category: "Overlay & Layout",
      type: { summary: "boolean" },
      defaultValue: { summary: "false" }
    }
  },
  placeholder: {
    description: bi(
      "Trigger text shown when value is `null` (auto-localized by `locale`).",
      "값이 `null`일 때 표시할 문구입니다(`locale`에 따라 자동 기본값)."
    ),
    control: "text" as const,
    table: { category: "Localization", type: { summary: "string" } }
  },
  labels: {
    description: bi(
      "Override all panel, clear, and accessible dialog labels.",
      "패널·초기화·다이얼로그 접근성 문구를 일괄 재정의합니다."
    ),
    control: "object" as const,
    table: { category: "Localization", type: { summary: "DateTimePickerLabels" } }
  },
  classNames: {
    description: bi(
      "Per-slot classes forwarded to trigger and Radix portal (`root`, `trigger`, `triggerIcon`, `clearButton`, `content`, `panel`, `header`, `headerLabel`, `headerValue`, `calendar`, `timePanel`, `timeInput`, `meridiemGroup`, `meridiemButton`, `timeOption`, `presets`, `presetButton`, `footer`, `nowButton`, `cancelButton`, `confirmButton`).",
      "트리거와 Radix 포털에 전달되는 세부 슬롯 클래스(`root`, `trigger`, `triggerIcon`, `clearButton`, `content`, `panel`, `header`, `headerLabel`, `headerValue`, `calendar`, `timePanel`, `timeInput`, `meridiemGroup`, `meridiemButton`, `timeOption`, `presets`, `presetButton`, `footer`, `nowButton`, `cancelButton`, `confirmButton`)."
    ),
    control: false as const,
    table: {
      category: "Theming & Slots",
      type: { summary: "DateTimePickerClassNames" }
    }
  }
};
