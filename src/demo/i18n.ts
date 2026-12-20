import type { DocSlug, Lang } from "./router";

export interface SiteStrings {
  nav: {
    docs: string;
    storybook: string;
    github: string;
    npm: string;
    other: string;
    otherLang: Lang;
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
    clearable: string;
    constraints: string;
    customDay: string;
    openExternal: string;
    selectedLabel: string;
    hintPopover: string;
    hintDialog: string;
    hintExternal: string;
    hintInline: string;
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
    storybook: "Storybook",
    github: "GitHub",
    npm: "npm",
    other: "한국어",
    otherLang: "ko"
  },
  scheme: {
    label: "Color scheme",
    light: "Light",
    system: "Auto",
    dark: "Dark"
  },
  hero: {
    title: "A date and time picker built on shadcn/ui and Radix",
    body: "Accessible React 18 / 19 components styled with Tailwind CSS v4 and OKLCH tokens. Switch cleanly between floating Popover, Dialog modal, externally controlled hideTrigger modal, and embeddable inline panels.",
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
      "Standalone DateTimePickerPanel embedded directly without an overlay."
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
        "Scroll, type, or arrow-step time",
        "Pick hours and minutes from `ScrollArea` columns, type digits directly (`HH`/`mm`), or cycle with `ArrowUp` / `ArrowDown` wrap-around."
      ],
      [
        "Noon & midnight conversion",
        "Pure helpers map `00:00` to `12:00 AM` and `12:00` to `12:00 PM` with zero AM/PM inversion bugs and minute-level normalization."
      ],
      [
        "Draft edits with cancel restore",
        "Inside overlays, edits stay in draft state until Confirm. Clicking Cancel or dismissing restores the previous value without calling `onChange`."
      ],
      [
        "Date limits & custom DayButton",
        "Combine `minDate`, `maxDate`, `disabledDate`, and `nowProvider` clamping with `components={{ DayButton }}` to attach badges or markers."
      ],
      [
        "BDD & mutation verified",
        "Backed by 52 `@amiceli/vitest-cucumber` Gherkin tests and StrykerJS mutation testing (97.94% total score across domain and UI panels)."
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
      theming: "Theming & customizing",
      testing: "Testing & architecture"
    },
    desc: {
      api: "Props for DateTimePicker and panels, keyboard UX, and pure date helpers.",
      theming: "OKLCH tokens, .dark portal theming, Tailwind v4, and DayButton slot.",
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
    storybook: "Storybook",
    github: "GitHub",
    npm: "npm",
    other: "English",
    otherLang: "en"
  },
  scheme: {
    label: "테마",
    light: "라이트",
    system: "자동",
    dark: "다크"
  },
  hero: {
    title: "shadcn/ui와 Radix 기반의 날짜·시간 선택 컴포넌트",
    body: "Tailwind CSS v4와 OKLCH 토큰으로 구성된 접근성 높은 React 18 / 19 라이브러리입니다. Popover, Dialog 모달, 외부 제어 모달(hideTrigger), 인라인 패널을 하나의 일관된 API로 제공합니다.",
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
      "오버레이 없이 화면에 직접 임베딩하는 단독 DateTimePickerPanel입니다."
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
        "스크롤 · 직접 입력 · 방향키 시간 조작",
        "`ScrollArea` 컬럼 클릭, 숫자 직접 입력(`HH`/`mm`), `ArrowUp` / `ArrowDown` 순환 증감을 동시에 제공합니다."
      ],
      [
        "정오 · 자정 12시간제 변환",
        "순수 도메인 함수로 `00:00` → `12:00 AM`, `12:00` → `12:00 PM` 매핑과 분 단위 정규화를 정확히 처리해 AM/PM 반전 오류를 제거했습니다."
      ],
      [
        "확인 전 임시 Draft 및 취소 복원",
        "오버레이 내부 변경은 확인 클릭 시에만 확정됩니다. 취소하거나 닫으면 `onChange` 호출 없이 이전 값으로 되돌립니다."
      ],
      [
        "날짜 범위 제한 & 커스텀 DayButton",
        "`minDate`, `maxDate`, `disabledDate`, `nowProvider` 클램핑과 `components={{ DayButton }}` 슬롯으로 배지·점 마커를 자유롭게 확장할 수 있습니다."
      ],
      [
        "BDD 및 뮤테이션 테스트 검증",
        "`@amiceli/vitest-cucumber` Gherkin 테스트 52건과 StrykerJS 뮤테이션 테스트(전체 97.94%)로 동작 신뢰성을 검증합니다."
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
      theming: "테마와 스타일 커스터마이징",
      testing: "테스트와 품질 검증"
    },
    desc: {
      api: "DateTimePicker 및 패널 Props, 키보드 동작, 순수 도메인 함수 명세.",
      theming: "OKLCH 토큰, Radix 포털 .dark 다크 모드, Tailwind v4, DayButton 레시피.",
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
