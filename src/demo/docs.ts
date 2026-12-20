import type { DocSlug, Lang } from "./router";

export type DocBlock =
  | { kind: "p"; text: string }
  | { kind: "ul"; items: readonly string[] }
  | { kind: "code"; title?: string; code: string }
  | {
      kind: "table";
      headers: readonly string[];
      rows: readonly (readonly string[])[];
    };

export interface DocSection {
  id: string;
  heading: string;
  blocks: readonly DocBlock[];
}

export interface DocContent {
  title: string;
  summary: string;
  sections: readonly DocSection[];
}

const enDocs: Record<DocSlug, DocContent> = {
  api: {
    title: "Component API",
    summary:
      "Props, keyboard behavior, and pure date-time helper exports included in @blueheart0/date-time-picker.",
    sections: [
      {
        id: "date-time-picker-props",
        heading: "DateTimePicker",
        blocks: [
          {
            kind: "p",
            text: "Top-level overlay picker that supports floating `Popover` mode, centered `Dialog` mode, and trigger-less externally controlled modals (`hideTrigger`)."
          },
          {
            kind: "table",
            headers: ["Prop", "Type", "Default", "Description"],
            rows: [
              [
                "value / defaultValue",
                "Date | null",
                "null",
                "Controlled or uncontrolled selected timestamp."
              ],
              [
                "onChange",
                "(date: Date | null) => void",
                "-",
                "Called on Confirm or when the clear button resets the value."
              ],
              [
                "mode",
                '"popover" | "dialog"',
                '"popover"',
                "Overlay surface used to render the panel."
              ],
              [
                "open / defaultOpen",
                "boolean",
                "false",
                "Controlled or uncontrolled overlay open state."
              ],
              [
                "onOpenChange / onClose",
                "callbacks",
                "-",
                "Invoked when open state changes or the overlay closes."
              ],
              [
                "hourCycle",
                "12 | 24",
                "12",
                "12-hour cycle with AM/PM toggle or 24-hour cycle."
              ],
              [
                "minuteStep",
                "number",
                "1",
                "Minute interval (clamped integer between 1 and 30)."
              ],
              [
                "locale",
                "Locale",
                "ko",
                "`date-fns` locale object for calendar labels and display format."
              ],
              [
                "displayFormat",
                "string",
                "auto",
                "Custom `date-fns` format string for trigger and panel summary."
              ],
              [
                "placeholder",
                "string",
                "날짜와 시간을 선택하세요",
                "Trigger text shown when value is `null`."
              ],
              [
                "clearable",
                "boolean",
                "false",
                "Displays a clear (`X`) button when a value is selected."
              ],
              [
                "disabled",
                "boolean",
                "false",
                "Disables trigger and clear button interactions."
              ],
              [
                "hideTrigger",
                "boolean",
                "false",
                "Hides the built-in trigger button for external modal control."
              ],
              [
                "minDate / maxDate",
                "Date",
                "-",
                "Inclusive date/time bounds; also clamps Now and Confirm."
              ],
              [
                "disabledDate",
                "(date: Date) => boolean",
                "-",
                "Custom predicate to disable specific calendar dates."
              ],
              [
                "components",
                "{ DayButton }",
                "-",
                "Custom slot component overriding calendar day cells."
              ],
              [
                "labels",
                "DateTimePickerLabels",
                "Korean defaults",
                "Override all button, field, clear, and accessible dialog labels."
              ],
              [
                "nowProvider",
                "() => Date",
                "() => new Date()",
                "Injectable clock for deterministic Now behavior and tests."
              ]
            ]
          }
        ]
      },
      {
        id: "panels",
        heading: "DateTimePickerPanel & TimePickerPanel",
        blocks: [
          {
            kind: "p",
            text: "Use `DateTimePickerPanel` to embed the calendar and time selector inline without an overlay, or `TimePickerPanel` when you only need time selection."
          },
          {
            kind: "code",
            title: "InlinePanel.tsx",
            code: `import { DateTimePickerPanel, TimePickerPanel } from "@blueheart0/date-time-picker";

<DateTimePickerPanel
  value={value}
  onChange={setValue}
  hourCycle={24}
  minuteStep={10}
  showFooter={false}
/>

<TimePickerPanel value={value} onChange={setValue} hourCycle={12} minuteStep={15} />`
          }
        ]
      },
      {
        id: "keyboard",
        heading: "Keyboard & interaction",
        blocks: [
          {
            kind: "ul",
            items: [
              "Type directly into the `HH` and `mm` numeric inputs (`inputMode=\"numeric\"`). Out-of-range drafts restore cleanly on `blur`.",
              "Press `ArrowUp` or `ArrowDown` inside hour or minute inputs to wrap-around step values respecting `minuteStep`.",
              "Press `Escape` or click outside to close an open `Popover` or `Dialog` without firing `onChange`.",
              "Noon (`12:00 PM`) and midnight (`12:00 AM`) convert cleanly between 12-hour and 24-hour cycles with seconds/ms zeroed."
            ]
          }
        ]
      },
      {
        id: "domain-utils",
        heading: "Pure domain helpers",
        blocks: [
          {
            kind: "p",
            text: "The package root also exports pure helpers: `normalizeToMinute`, `getMeridiem`, `getDisplayHour`, `setHourInCycle`, `setMinutesValue`, `toggleMeridiem`, `mergeDatePreserveTime`, `normalizeMinuteStep`, `generateHourOptions`, `generateMinuteOptions`, `parseTimeSegmentInput`, `stepTimeSegment`, `clampDateTime`, `isDateDisabled`, `formatDateTimeDisplay`, and `padTwoDigits`."
          }
        ]
      }
    ]
  },
  theming: {
    title: "Theming & customizing",
    summary:
      "Style tokens, dark mode across Radix portals, Tailwind CSS v4 integration, and custom DayButton slots.",
    sections: [
      {
        id: "stylesheet",
        heading: "Loading the stylesheet",
        blocks: [
          {
            kind: "p",
            text: "Import the prebuilt stylesheet once in your app entry file. All colors are defined with OKLCH custom properties following the `shadcn/ui` (`new-york`) convention."
          },
          {
            kind: "code",
            title: "main.tsx",
            code: `import "@blueheart0/date-time-picker/styles.css";`
          }
        ]
      },
      {
        id: "css-tokens",
        heading: "CSS custom properties",
        blocks: [
          {
            kind: "table",
            headers: ["Variable", "Role"],
            rows: [
              ["--radius", "Base border radius shared across inputs, buttons, and overlays."],
              ["--background / --foreground", "Page and inline panel surface/text colors."],
              ["--popover / --popover-foreground", "Floating Popover surface and text colors."],
              ["--primary / --primary-foreground", "Selected calendar day, active time button, and Confirm action."],
              ["--secondary / --muted", "Subtle button backgrounds, summary bar, and disabled states."],
              ["--accent / --accent-foreground", "Hover highlights across calendar days and menu controls."],
              ["--border / --input / --ring", "Dividers, input borders, and keyboard focus rings."]
            ]
          }
        ]
      },
      {
        id: "dark-mode",
        heading: "Dark mode & Radix portals",
        blocks: [
          {
            kind: "p",
            text: "Because Radix `PopoverContent` and `DialogContent` render inside portals on `document.body`, toggle the `.dark` class on `<html>` (`document.documentElement`) rather than a nested wrapper div so overlays inherit dark tokens properly."
          },
          {
            kind: "code",
            title: "theme.ts",
            code: `document.documentElement.classList.toggle("dark", isDark);`
          }
        ]
      },
      {
        id: "day-button-slot",
        heading: "Custom DayButton slot",
        blocks: [
          {
            kind: "p",
            text: "Wrap `CalendarDayButton` via `components={{ DayButton }}` to render event dots, prices, or reservation indicators while keeping built-in keyboard navigation and selected styles."
          },
          {
            kind: "code",
            title: "CustomDayButton.tsx",
            code: `import { CalendarDayButton, DateTimePicker } from "@blueheart0/date-time-picker";

function EventDayButton(props: React.ComponentProps<typeof CalendarDayButton>) {
  const hasEvent = props.day.date.getDate() % 5 === 0 && !props.modifiers.outside;
  return (
    <div className="relative flex size-full items-center justify-center">
      <CalendarDayButton {...props} />
      {hasEvent && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-1 size-1 rounded-full bg-primary"
        />
      )}
    </div>
  );
}

<DateTimePicker components={{ DayButton: EventDayButton }} />`
          }
        ]
      }
    ]
  },
  testing: {
    title: "Testing & architecture",
    summary:
      "How domain logic and UI overlays are verified using Gherkin BDD scenarios, StrykerJS mutation testing, and GitHub Actions.",
    sections: [
      {
        id: "bdd-testing",
        heading: "Gherkin BDD tests",
        blocks: [
          {
            kind: "p",
            text: "All 52 automated tests are written with `@amiceli/vitest-cucumber` across three feature files under `tests/features/` and step specs under `tests/specs/`."
          },
          {
            kind: "ul",
            items: [
              "`date-time-domain.feature` (25 tests): runs in Node environment covering hour cycles, noon/midnight boundaries, leap years, clamping, and formatting.",
              "`date-time-picker-popover.feature` (12 tests): covers preview-before-confirm, cancel rollback, `nowProvider` clamping, placeholder, and `clearable`.",
              "`date-time-picker-dialog-and-keyboard.feature` (15 tests): covers `Dialog` mode, `hideTrigger` external control, 24h keyboard stepping, blur restore, custom `DayButton`, and labels."
            ]
          }
        ]
      },
      {
        id: "mutation-scores",
        heading: "StrykerJS mutation testing",
        blocks: [
          {
            kind: "p",
            text: "Mutation runs execute via `@stryker-mutator/vitest-runner` and `@stryker-mutator/typescript-checker` (`break: 80`). Pure CSS style maps live in `date-time-picker.styles.ts` and are excluded so scores reflect behavioral logic only."
          },
          {
            kind: "table",
            headers: ["Target", "Score", "Killed / Valid"],
            rows: [
              ["src/lib/date-time.ts", "96.84%", "147 killed, 6 timeout, 5 equivalent survived"],
              ["time-picker-panel.tsx", "100.00%", "77 killed, 0 survived"],
              ["date-time-picker-panel.tsx", "100.00%", "30 killed, 0 survived"],
              ["date-time-picker.tsx", "97.30%", "72 killed, 2 equivalent survived"],
              ["Total", "97.94%", "326 killed, 6 timeout, 7 survived (0 noCov)"]
            ]
          }
        ]
      },
      {
        id: "release-pipeline",
        heading: "CI, Pages & npm release workflows",
        blocks: [
          {
            kind: "ul",
            items: [
              "`ci.yml`: runs `typecheck`, `test:run`, `build`, and `pack:check` on pushes and pull requests.",
              "`deploy-pages.yml`: builds the bilingual demo/docs site (`/`, `/ko/`, `/docs/*`) and Storybook 11 (`/storybook/`) into `build-pages/` and deploys to GitHub Pages.",
              "`release.yml`: manual `workflow_dispatch` with dry-run default (`publish: false`); when enabled, publishes `@blueheart0/date-time-picker` with `--provenance`, pushes tag `v<version>`, and creates a GitHub Release."
            ]
          }
        ]
      }
    ]
  }
};

const koDocs: Record<DocSlug, DocContent> = {
  api: {
    title: "컴포넌트 API",
    summary:
      "@blueheart0/date-time-picker의 전체 Props, 키보드 조작 규칙, 순수 도메인 유틸 함수 명세입니다.",
    sections: [
      {
        id: "date-time-picker-props",
        heading: "DateTimePicker",
        blocks: [
          {
            kind: "p",
            text: "기본 플로팅 `Popover`, 중앙 `Dialog` 모달, 트리거 없는 외부 제어 모달(`hideTrigger`)을 모두 지원하는 최상위 컴포넌트입니다."
          },
          {
            kind: "table",
            headers: ["Prop", "타입", "기본값", "설명"],
            rows: [
              [
                "value / defaultValue",
                "Date | null",
                "null",
                "제어 / 비제어 선택 일시 값."
              ],
              [
                "onChange",
                "(date: Date | null) => void",
                "-",
                "`확인` 클릭 또는 초기화(`X`) 시 호출."
              ],
              [
                "mode",
                '"popover" | "dialog"',
                '"popover"',
                "패널을 렌더링할 오버레이 방식."
              ],
              [
                "open / defaultOpen",
                "boolean",
                "false",
                "제어 / 비제어 열림 상태."
              ],
              [
                "onOpenChange / onClose",
                "callbacks",
                "-",
                "열림 상태 변경 및 닫힘 이벤트 콜백."
              ],
              [
                "hourCycle",
                "12 | 24",
                "12",
                "12시간제(AM/PM 토글) 또는 24시간제."
              ],
              [
                "minuteStep",
                "number",
                "1",
                "분 선택 간격(1~30 정수 범위로 보정)."
              ],
              [
                "locale",
                "Locale",
                "ko",
                "달력 요일·월 표시 및 포맷에 사용할 `date-fns` 로케일."
              ],
              [
                "displayFormat",
                "string",
                "자동",
                "트리거 및 패널 요약 영역의 커스텀 포맷 문자열."
              ],
              [
                "placeholder",
                "string",
                "날짜와 시간을 선택하세요",
                "값이 `null`일 때 트리거 버튼에 표시할 문구."
              ],
              [
                "clearable",
                "boolean",
                "false",
                "값이 선택된 상태에서 초기화(`X`) 버튼 표시."
              ],
              [
                "disabled",
                "boolean",
                "false",
                "트리거 및 초기화 버튼 상호작용 비활성화."
              ],
              [
                "hideTrigger",
                "boolean",
                "false",
                "외부 제어 모달용 내장 트리거 버튼 숨김."
              ],
              [
                "minDate / maxDate",
                "Date",
                "-",
                "선택 가능한 최소/최대 일시(`현재`·`확인` 시 클램핑)."
              ],
              [
                "disabledDate",
                "(date: Date) => boolean",
                "-",
                "특정 날짜를 비활성화하는 커스텀 판별 함수."
              ],
              [
                "components",
                "{ DayButton }",
                "-",
                "달력 날짜 셀을 교체·래핑하는 커스텀 슬롯."
              ],
              [
                "labels",
                "DateTimePickerLabels",
                "한국어 기본값",
                "버튼, 입력 라벨, 초기화 및 다이얼로그 접근성 문구 재정의."
              ],
              [
                "nowProvider",
                "() => Date",
                "() => new Date()",
                "`현재` 버튼과 테스트 결정론적 실행을 위한 시계 주입 함수."
              ]
            ]
          }
        ]
      },
      {
        id: "panels",
        heading: "DateTimePickerPanel & TimePickerPanel",
        blocks: [
          {
            kind: "p",
            text: "오버레이 없이 달력과 시간 패널을 화면에 직접 임베딩하려면 `DateTimePickerPanel`, 시간 선택기만 단독으로 사용하려면 `TimePickerPanel`을 임포트하세요."
          },
          {
            kind: "code",
            title: "InlinePanel.tsx",
            code: `import { DateTimePickerPanel, TimePickerPanel } from "@blueheart0/date-time-picker";

<DateTimePickerPanel
  value={value}
  onChange={setValue}
  hourCycle={24}
  minuteStep={10}
  showFooter={false}
/>

<TimePickerPanel value={value} onChange={setValue} hourCycle={12} minuteStep={15} />`
          }
        ]
      },
      {
        id: "keyboard",
        heading: "키보드 및 경계값 동작",
        blocks: [
          {
            kind: "ul",
            items: [
              "`HH` / `mm` 숫자 입력란(`inputMode=\"numeric\"`)에 직접 입력할 수 있으며, 유효 범위를 벗어난 임시 입력은 `blur` 시 이전 유효값으로 복원됩니다.",
              "`ArrowUp` / `ArrowDown` 키로 시·분을 `minuteStep` 단위로 순환 증감합니다.",
              "`Escape` 또는 외부 영역 클릭 시 `onChange`를 호출하지 않고 오버레이를 닫습니다.",
              "정오(`12:00 PM`)와 자정(`12:00 AM`)이 12/24시간제 사이에서 오차 없이 변환되며 초·밀리초는 항상 `0`으로 정규화됩니다."
            ]
          }
        ]
      },
      {
        id: "domain-utils",
        heading: "순수 도메인 유틸리티",
        blocks: [
          {
            kind: "p",
            text: "패키지 루트에서 다음 순수 함수도 함께 제공합니다: `normalizeToMinute`, `getMeridiem`, `getDisplayHour`, `setHourInCycle`, `setMinutesValue`, `toggleMeridiem`, `mergeDatePreserveTime`, `normalizeMinuteStep`, `generateHourOptions`, `generateMinuteOptions`, `parseTimeSegmentInput`, `stepTimeSegment`, `clampDateTime`, `isDateDisabled`, `formatDateTimeDisplay`, `padTwoDigits`."
          }
        ]
      }
    ]
  },
  theming: {
    title: "테마와 스타일 커스터마이징",
    summary:
      "OKLCH CSS 변수 토큰, Radix 포털 다크 모드 처리, Tailwind CSS v4 연동, 커스텀 DayButton 슬롯 레시피입니다.",
    sections: [
      {
        id: "stylesheet",
        heading: "스타일시트 불러오기",
        blocks: [
          {
            kind: "p",
            text: "애플리케이션 엔트리 파일에서 배포된 스타일시트를 한 번 임포트하세요. 모든 색상은 `shadcn/ui` (`new-york`) 규칙의 OKLCH 변수로 정의되어 있습니다."
          },
          {
            kind: "code",
            title: "main.tsx",
            code: `import "@blueheart0/date-time-picker/styles.css";`
          }
        ]
      },
      {
        id: "css-tokens",
        heading: "CSS 커스텀 프로퍼티",
        blocks: [
          {
            kind: "table",
            headers: ["변수", "역할"],
            rows: [
              ["--radius", "입력란·버튼·오버레이 전반에 공유되는 기본 모서리 반경."],
              ["--background / --foreground", "페이지 및 인라인 패널 배경/텍스트 색상."],
              ["--popover / --popover-foreground", "플로팅 Popover 배경과 텍스트 색상."],
              ["--primary / --primary-foreground", "선택된 날짜, 활성 시간 버튼, 확인 액션 색상."],
              ["--secondary / --muted", "보조 버튼 배경, 요약 바, 비활성 표면 색상."],
              ["--accent / --accent-foreground", "날짜 셀과 메뉴 컨트롤의 호버 강조 색상."],
              ["--border / --input / --ring", "구분선, 입력란 테두리, 키보드 포커스 링."]
            ]
          }
        ]
      },
      {
        id: "dark-mode",
        heading: "다크 모드와 Radix 포털",
        blocks: [
          {
            kind: "p",
            text: "Radix `PopoverContent`와 `DialogContent`는 `document.body` 포털에 렌더링되므로, 내부 래퍼가 아닌 `<html>`(`document.documentElement`)에 `.dark` 클래스를 토글해야 오버레이 포털까지 다크 테마가 정상 적용됩니다."
          },
          {
            kind: "code",
            title: "theme.ts",
            code: `document.documentElement.classList.toggle("dark", isDark);`
          }
        ]
      },
      {
        id: "day-button-slot",
        heading: "커스텀 DayButton 슬롯",
        blocks: [
          {
            kind: "p",
            text: "`components={{ DayButton }}`로 기본 `CalendarDayButton`을 감싸면 키보드 포커스·선택 스타일을 유지하면서 이벤트 점, 가격, 예약 마감 배지 등을 자유롭게 표시할 수 있습니다."
          },
          {
            kind: "code",
            title: "CustomDayButton.tsx",
            code: `import { CalendarDayButton, DateTimePicker } from "@blueheart0/date-time-picker";

function EventDayButton(props: React.ComponentProps<typeof CalendarDayButton>) {
  const hasEvent = props.day.date.getDate() % 5 === 0 && !props.modifiers.outside;
  return (
    <div className="relative flex size-full items-center justify-center">
      <CalendarDayButton {...props} />
      {hasEvent && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-1 size-1 rounded-full bg-primary"
        />
      )}
    </div>
  );
}

<DateTimePicker components={{ DayButton: EventDayButton }} />`
          }
        ]
      }
    ]
  },
  testing: {
    title: "테스트와 품질 검증",
    summary:
      "Gherkin BDD 시나리오 테스트, StrykerJS 뮤테이션 테스트, GitHub Actions CI·Pages·Release 파이프라인 구성입니다.",
    sections: [
      {
        id: "bdd-testing",
        heading: "Gherkin BDD 테스트",
        blocks: [
          {
            kind: "p",
            text: "전체 52개 자동화 테스트는 `@amiceli/vitest-cucumber`로 작성되었으며 `tests/features/` 명세와 `tests/specs/` 스텝 정의로 관리합니다."
          },
          {
            kind: "ul",
            items: [
              "`date-time-domain.feature` (25건): Node 환경에서 12/24시간제, 정오/자정 경계값, 윤년, 클램핑, 포맷팅 검증.",
              "`date-time-picker-popover.feature` (12건): 확인 전 미리보기, 취소 복원, `nowProvider` 클램핑, placeholder·`clearable` 동작 검증.",
              "`date-time-picker-dialog-and-keyboard.feature` (15건): `Dialog` 모드, `hideTrigger` 외부 제어, 24시간제 키보드 입력·방향키 증감·blur 복원, 커스텀 `DayButton`, 라벨 커스터마이징 검증."
            ]
          }
        ]
      },
      {
        id: "mutation-scores",
        heading: "StrykerJS 뮤테이션 테스트",
        blocks: [
          {
            kind: "p",
            text: "`@stryker-mutator/vitest-runner`와 `@stryker-mutator/typescript-checker`(`break: 80`)로 검증합니다. 정적 Tailwind 클래스 맵은 `date-time-picker.styles.ts`로 분리해 제외함으로써 순수 동작 로직의 검증 강도를 측정합니다."
          },
          {
            kind: "table",
            headers: ["대상 파일", "점수", "상세"],
            rows: [
              ["src/lib/date-time.ts", "96.84%", "147 killed, 6 timeout, 5 equivalent survived"],
              ["time-picker-panel.tsx", "100.00%", "77 killed, 0 survived"],
              ["date-time-picker-panel.tsx", "100.00%", "30 killed, 0 survived"],
              ["date-time-picker.tsx", "97.30%", "72 killed, 2 equivalent survived"],
              ["전체 합계", "97.94%", "326 killed, 6 timeout, 7 survived (0 noCov)"]
            ]
          }
        ]
      },
      {
        id: "release-pipeline",
        heading: "CI · Pages · npm 릴리스 파이프라인",
        blocks: [
          {
            kind: "ul",
            items: [
              "`ci.yml`: 푸시 및 PR마다 `typecheck`, `test:run`, `build`, `pack:check`를 실행합니다.",
              "`deploy-pages.yml`: 한/영 데모·문서 사이트(`/`, `/ko/`, `/docs/*`)와 Storybook 11(`/storybook/`)을 `build-pages/`로 조립해 GitHub Pages에 배포합니다.",
              "`release.yml`: `workflow_dispatch` 수동 실행 전용이며 기본값은 dry-run(`publish: false`)입니다. `publish: true` 선택 시 `--provenance`로 npm에 배포하고 `v<version>` 태그·GitHub Release를 생성합니다."
            ]
          }
        ]
      }
    ]
  }
};

export function getDoc(slug: DocSlug, lang: Lang): DocContent {
  return lang === "ko" ? koDocs[slug] : enDocs[slug];
}
