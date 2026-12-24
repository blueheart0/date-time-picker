import type { DateTimePickerMotion } from "@/index";
import type { DemoPresetId } from "./intl";
import type { DocSlug, Lang } from "./router";

export interface SiteStrings {
  nav: {
    docs: string;
    theming: string;
    storybook: string;
    github: string;
    npm: string;
    langLabel: string;
  };
  scheme: {
    label: string;
    light: string;
    system: string;
    dark: string;
  };
  hero: {
    title: string;
    body: string;
    start: string;
    storybook: string;
    github: string;
  };
  demo: {
    label: string;
    modePopover: string;
    modeDialog: string;
    modeExternal: string;
    modeInline: string;
    hour12: string;
    hour24: string;
    stepUnit: (step: number) => string;
    themeLabel: string;
    compact: string;
    clearable: string;
    constraints: string;
    customDay: string;
    openExternal: string;
    selectedLabel: string;
    hintPopover: string;
    hintDialog: string;
    hintExternal: string;
    hintInline: string;
    motionLabel: string;
    motionOptions: Record<DateTimePickerMotion, string>;
  };
  intl: {
    title: string;
    lead: string;
    presetsLabel: string;
    presets: Record<DemoPresetId, string>;
    locale: string;
    calendar: string;
    direction: string;
    numerals: string;
    weekNumbers: string;
  };
  themeSection: {
    title: string;
    lead: string;
    themingLink: string;
    customizingLink: string;
    storybookLink: string;
  };
  quick: {
    title: string;
    lead: string;
    tabLabel: string;
    tabPopover: string;
    tabDialog: string;
    tabInline: string;
    docsLink: string;
    storybookLink: string;
    copy: string;
    copied: string;
  };
  cases: {
    title: string;
    intro: string;
    items: readonly [string, string][];
    more: string;
  };
  docs: {
    title: string;
    guide: string;
    menuOpen: string;
    menuClose: string;
    prev: string;
    next: string;
    edit: string;
    navTitle: Record<DocSlug, string>;
    desc: Record<DocSlug, string>;
  };
  notFound: {
    title: string;
    body: string;
    home: string;
  };
  footer: string;
}

const en: SiteStrings = {
  nav: {
    docs: "Docs",
    theming: "Theming",
    storybook: "Storybook",
    github: "GitHub",
    npm: "npm",
    langLabel: "Language"
  },
  scheme: {
    label: "Color scheme",
    light: "Light",
    system: "Auto",
    dark: "Dark"
  },
  hero: {
    title: "A date and time picker built on shadcn/ui and Radix",
    body: "Accessible React 18 / 19 components styled with Tailwind CSS v4 and --dtp-* OKLCH tokens. Switch cleanly between floating Popover, Dialog modal, externally controlled hideTrigger modal, and embeddable inline panels.",
    start: "Read the docs",
    storybook: "Open Storybook",
    github: "GitHub"
  },
  demo: {
    label: "Live playground",
    modePopover: "Popover",
    modeDialog: "Dialog",
    modeExternal: "External Modal",
    modeInline: "Inline Panel",
    hour12: "12h",
    hour24: "24h",
    stepUnit: step => `${step}m`,
    themeLabel: "Theme preset",
    compact: "Compact",
    clearable: "Clearable",
    constraints: "Range & no weekends",
    customDay: "Event dots",
    openExternal: "Open controlled dialog",
    selectedLabel: "Selected value",
    hintPopover:
      "Click the trigger to preview edits in a floating Popover before confirming.",
    hintDialog:
      "Opens a centered Radix Dialog modal with accessible title and description.",
    hintExternal:
      "Trigger-less mode (hideTrigger) controlled by external open state.",
    hintInline:
      "Standalone DateTimePickerPanel embedded directly without an overlay.",
    motionLabel: "Motion",
    motionOptions: {
      default: "Default",
      spring: "Spring",
      subtle: "Subtle",
      none: "None"
    }
  },
  intl: {
    title: "Internationalization",
    lead: "Combine 18 built-in label languages, 15 calendar systems, numerals, and LTR/RTL layout. Presets apply to the pickers below.",
    presetsLabel: "Internationalization presets",
    presets: {
      default: "Default",
      arabic: "Arabic Hijri RTL",
      persian: "Persian Jalali RTL",
      japanese: "Japanese Reiwa",
      thai: "Thai Buddhist",
      dangi: "Korean Dangi",
      german: "German ISO Weeks"
    },
    locale: "Locale",
    calendar: "Calendar",
    direction: "Text direction",
    numerals: "Numerals",
    weekNumbers: "ISO week numbers"
  },
  themeSection: {
    title: "Theming & customizing",
    lead: "Restyle every picker with 10 built-in OKLCH theme presets, 5 appearance variants, layout axes, public --dtp-* custom properties, slot classNames, or [data-slot] CSS selectors—all automatically forwarded into Radix portals.",
    themingLink: "Variables & presets →",
    customizingLink: "Selectors & recipes →",
    storybookLink: "Try live Variable controls →"
  },
  quick: {
    title: "Quick start",
    lead: "Ships dual ESM/CJS builds, bundled TypeScript types, and a standalone stylesheet (@blueheart0/date-time-picker/styles.css). Requires React 18 or 19 as peer dependencies.",
    tabLabel: "Usage pattern",
    tabPopover: "Popover",
    tabDialog: "Controlled Dialog",
    tabInline: "Inline Panel",
    docsLink: "Full Component API →",
    storybookLink: "Browse Storybook →",
    copy: "Copy",
    copied: "Copied"
  },
  cases: {
    title: "What it handles",
    intro:
      "Built to replace legacy Material-UI + Moment pickers with predictable pure functions and accessible Radix primitives.",
    items: [
      [
        "Popover, Dialog & hideTrigger",
        "One component covers floating triggers (`mode=\"popover\"`), centered modals (`mode=\"dialog\"`), and trigger-less controlled modals (`hideTrigger`)."
      ],
      [
        "Three-tier theming & portals",
        "Built-in `theme` presets, `density=\"compact\"`, `--dtp-*` CSS variables, and `classNames` forward directly into Radix Popover and Dialog portals."
      ],
      [
        "Locale-aware defaults",
        "Passing `locale={enUS}` switches date formatting, calendar month dropdowns, placeholder, and built-in labels automatically, with dictionaries for 18 languages."
      ],
      [
        "15 calendars & RTL",
        "`calendar` switches to Persian, Islamic, Coptic, Hebrew, Japanese era and more via `Intl`; Arabic, Hebrew, and Persian locales lay out right-to-left automatically, and Arabic or Persian keyboard digits work in time inputs."
      ],
      [
        "Scroll, type, or arrow-step time",
        "Pick hours and minutes from `ScrollArea` columns, type digits directly (`HH`/`mm`), or cycle with `ArrowUp` / `ArrowDown` wrap-around."
      ],
      [
        "Draft edits with cancel restore",
        "Inside overlays, edits stay in draft state until Confirm. Clicking Cancel or dismissing restores the previous value without calling `onChange`."
      ],
      [
        "BDD & mutation verified",
        "Backed by `@amiceli/vitest-cucumber` Gherkin specs and StrykerJS mutation testing across domain helpers and UI components."
      ]
    ],
    more: "Read Component API →"
  },
  docs: {
    title: "Documentation",
    guide: "Guide",
    menuOpen: "Open docs menu",
    menuClose: "Close docs menu",
    prev: "Previous",
    next: "Next",
    edit: "Edit this repository on GitHub",
    navTitle: {
      api: "Component API",
      theming: "Theming & dark mode",
      customizing: "Customizing styles",
      testing: "Testing & architecture"
    },
    desc: {
      api: "Props for DateTimePicker and panels, keyboard UX, and pure date helpers.",
      theming: "All --dtp-* CSS variables, 10 built-in presets, 5 variants, and dark mode.",
      customizing: "classNames prop, public [data-slot] selectors, and DayButton recipes.",
      testing: "Gherkin BDD specs, StrykerJS mutation results, and release pipeline."
    }
  },
  notFound: {
    title: "Page not found",
    body: "The requested documentation route does not exist.",
    home: "Back to home"
  },
  footer: "MIT License · @blueheart0/date-time-picker"
};

const ko: SiteStrings = {
  nav: {
    docs: "문서",
    theming: "테마",
    storybook: "Storybook",
    github: "GitHub",
    npm: "npm",
    langLabel: "언어"
  },
  scheme: {
    label: "테마",
    light: "라이트",
    system: "자동",
    dark: "다크"
  },
  hero: {
    title: "shadcn/ui와 Radix 기반의 날짜·시간 선택 컴포넌트",
    body: "Tailwind CSS v4와 --dtp-* OKLCH 토큰으로 구성된 접근성 높은 React 18 / 19 라이브러리입니다. Popover, Dialog 모달, 외부 제어 모달(hideTrigger), 인라인 패널을 일관된 API로 제공합니다.",
    start: "문서 보기",
    storybook: "Storybook 열기",
    github: "GitHub"
  },
  demo: {
    label: "라이브 체험",
    modePopover: "Popover",
    modeDialog: "Dialog 모달",
    modeExternal: "외부 제어 모달",
    modeInline: "인라인 패널",
    hour12: "12시간제",
    hour24: "24시간제",
    stepUnit: step => `${step}분`,
    themeLabel: "테마 프리셋",
    compact: "컴팩트",
    clearable: "초기화 버튼",
    constraints: "날짜 범위·주말 제한",
    customDay: "이벤트 점 표시",
    openExternal: "외부 버튼으로 모달 열기",
    selectedLabel: "선택된 값",
    hintPopover:
      "트리거 클릭 시 Popover가 열리며, 확인 전까지 변경 사항을 임시 미리보기로 유지합니다.",
    hintDialog:
      "접근성 제목·설명이 포함된 중앙 Radix Dialog 모달로 날짜/시간을 선택합니다.",
    hintExternal:
      "트리거를 숨긴 상태(hideTrigger)에서 외부 open 상태로 모달을 제어합니다.",
    hintInline:
      "오버레이 없이 화면에 직접 임베딩하는 단독 DateTimePickerPanel입니다.",
    motionLabel: "모션",
    motionOptions: {
      default: "기본",
      spring: "스프링",
      subtle: "은은하게",
      none: "끄기"
    }
  },
  intl: {
    title: "국제화",
    lead: "18개 기본 라벨 언어, 15종 달력 체계, 숫자 표기, LTR/RTL 배치를 조합해 보세요. 프리셋은 아래 피커에 적용됩니다.",
    presetsLabel: "국제화 프리셋",
    presets: {
      default: "기본값",
      arabic: "아랍 히즈라력 RTL",
      persian: "페르시아력 RTL",
      japanese: "일본 레이와",
      thai: "태국 불기",
      dangi: "단기 음력",
      german: "독일 ISO 주차"
    },
    locale: "로케일",
    calendar: "달력 체계",
    direction: "글자 방향",
    numerals: "숫자 표기",
    weekNumbers: "ISO 주차 표시"
  },
  themeSection: {
    title: "테마와 커스터마이징",
    lead: "10종 내장 OKLCH 테마 프리셋, 5종 외형 variant, 레이아웃 축, 공개 --dtp-* CSS 변수, 세부 classNames, [data-slot] 선택자를 지원하며 모든 테마 속성이 Radix 포털까지 자동으로 전달됩니다.",
    themingLink: "변수·프리셋 가이드 →",
    customizingLink: "선택자·레시피 →",
    storybookLink: "실시간 Variable controls →"
  },
  quick: {
    title: "빠른 시작",
    lead: "ESM/CJS 듀얼 빌드, 번들된 TypeScript 타입, 독립 스타일시트(@blueheart0/date-time-picker/styles.css)를 포함합니다. React 18 또는 19가 peerDependencies로 필요합니다.",
    tabLabel: "사용 패턴",
    tabPopover: "Popover",
    tabDialog: "외부 제어 모달",
    tabInline: "인라인 패널",
    docsLink: "전체 컴포넌트 API →",
    storybookLink: "Storybook 보기 →",
    copy: "복사",
    copied: "복사됨"
  },
  cases: {
    title: "다루는 동작과 규칙",
    intro:
      "기존 Material-UI + Moment 기반 피커의 버그를 해결하고 예측 가능한 순수 함수와 Radix 프리미티브로 재설계했습니다.",
    items: [
      [
        "Popover · Dialog · hideTrigger",
        "하나의 컴포넌트로 플로팅 트리거(`mode=\"popover\"`), 모달(`mode=\"dialog\"`), 트리거 없는 외부 제어 모달(`hideTrigger`)을 모두 지원합니다."
      ],
      [
        "3단계 테마잉 & 포털 자동 전달",
        "내장 `theme` 프리셋, `density=\"compact\"`, `--dtp-*` 변수, `classNames`가 Radix Popover·Dialog 포털까지 그대로 전달됩니다."
      ],
      [
        "로케일 자동 전환",
        "`locale={enUS}` 전달 시 날짜 포맷, 달력 월 드롭다운, placeholder, 기본 라벨이 자동으로 바뀌며 18개 언어 사전을 내장합니다."
      ],
      [
        "15종 달력 & RTL",
        "`calendar`로 페르시아력, 이슬람력, 콥트력, 히브리력, 일본 연호 등을 `Intl` 기반으로 전환하고, 아랍어·히브리어·페르시아어 로케일은 자동으로 오른쪽→왼쪽 배치가 됩니다. 시간 입력란은 아랍·페르시아 숫자도 받습니다."
      ],
      [
        "스크롤 · 직접 입력 · 방향키 시간 조작",
        "`ScrollArea` 컬럼 클릭, 숫자 직접 입력(`HH`/`mm`), `ArrowUp` / `ArrowDown` 순환 증감을 동시에 제공합니다."
      ],
      [
        "확인 전 임시 Draft 및 취소 복원",
        "오버레이 내부 변경은 확인 클릭 시에만 확정됩니다. 취소하거나 닫으면 `onChange` 호출 없이 이전 값으로 되돌립니다."
      ],
      [
        "BDD 및 뮤테이션 테스트 검증",
        "`@amiceli/vitest-cucumber` Gherkin 명세와 StrykerJS 뮤테이션 테스트로 도메인·UI 동작 신뢰성을 검증합니다."
      ]
    ],
    more: "컴포넌트 API 자세히 보기 →"
  },
  docs: {
    title: "문서",
    guide: "가이드",
    menuOpen: "문서 메뉴 열기",
    menuClose: "문서 메뉴 닫기",
    prev: "이전",
    next: "다음",
    edit: "GitHub에서 저장소 보기",
    navTitle: {
      api: "컴포넌트 API",
      theming: "테마와 다크 모드",
      customizing: "스타일 커스터마이징",
      testing: "테스트와 품질 검증"
    },
    desc: {
      api: "DateTimePicker 및 패널 Props, 키보드 동작, 순수 도메인 함수 명세.",
      theming: "전체 --dtp-* CSS 변수, 10종 내장 프리셋, 5종 variant, 다크 모드.",
      customizing: "classNames prop, 공개 [data-slot] 선택자, DayButton 레시피.",
      testing: "Gherkin BDD 명세, StrykerJS 뮤테이션 결과, 릴리스 파이프라인."
    }
  },
  notFound: {
    title: "페이지를 찾을 수 없습니다",
    body: "요청하신 문서 경로가 존재하지 않습니다.",
    home: "홈으로 돌아가기"
  },
  footer: "MIT 라이선스 · @blueheart0/date-time-picker"
};

export function strings(lang: Lang): SiteStrings {
  return lang === "ko" ? ko : en;
}
