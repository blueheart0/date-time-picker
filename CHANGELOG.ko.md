# 변경 이력

`@blueheart0/date-time-picker`의 주요 변경 사항을 기록합니다.

## [1.7.1] - 2026-12-26

### 추가

- `DateTimeRangePicker`와 `DateTimeRangePickerPanel`의 `excludeDisabled` prop: 시작일과 종료일 사이에 `disabledDate`에 해당하는 날이 있으면 범위를 거부합니다.
- 날짜·시간 및 달력 헬퍼를 담은 서버 안전 서브패스 `@blueheart0/date-time-picker/utils`를 추가하고, 메인 진입점에 `'use client'`를 선언했습니다.
- `isDateTimeDisabled`와 `DateTimeConstraintOptions` 타입.

### 변경

- `dist/styles.css`는 더 이상 Tailwind Preflight를 포함하지 않고 `:root` / `.dark` 토큰을 선언하지 않습니다. 기본 스타일과 shadcn 기본 토큰은 `popover-content`, `dialog-content`를 포함한 `[data-slot]` 요소 범위에만 적용됩니다. 이 요소가 토큰을 직접 선언하므로 호스트 `:root`의 `--primary`, `--background` 등은 이 스타일시트를 통해 상속되지 않습니다. `--dtp-*` 변수로 커스터마이징하세요.
- `DateTimeField` 입력 칸에 타이핑하는 값은 임시 입력입니다. 칸이 가득 차거나 `Enter`, 포커스 이탈, `ArrowLeft` / `ArrowRight` 시 확정되며 `Escape`로 취소합니다.
- `editableTrigger`에서 `needConfirm`(`true`)을 명시하면 인라인 필드는 읽기 전용이 되고 편집은 오버레이에서 합니다.
- `toZonedWallDate`는 로컬 getter·setter가 해당 타임존의 벽시계 값을 다루는 `Date` 하위 클래스를 반환합니다. 이 객체의 `getTime()`은 실제 시각이 아니므로 `fromZonedWallDate`로 되돌리세요.
- `disabled` 피커는 열거나 확정할 수 없으며, 제어 `open` prop으로 오버레이를 닫아도 `onClose`가 호출됩니다.

### 수정

- 페르시아력과 일본 연호를 포함한 모든 달력에서 입력 칸에 한 글자씩 입력할 수 있습니다.
- `editableTrigger`, 날짜 클릭, 현재, 확인, 범위 프리셋에 날짜·시간 제약이 동일하게 적용됩니다.
- `required`와 `disabled`가 HTML 기본 폼 검증에 반영되며, 이미 열린 `readOnly` / `disabled` 피커는 값을 확정할 수 없습니다.
- 제어 값 동기화를 바로잡고, `mode="auto"`에서 열려 있는 동안 화면 크기가 바뀌어도 임시 선택을 유지합니다.
- 타임존: 서머타임 시작의 빈 시간은 앞으로 보정하고, 종료의 중복 시간은 기존 오프셋을 유지합니다. 실행 환경 타임존에 의존하지 않으며 0~99년을 보존합니다.
- 달력: 일본 연호 경계, 히브리력 Adar I/II에서의 연도 전환, 1912년 이전 민국력(B.R.O.C.), 중국·단기 음력 윤달 배지와 `aria-valuetext`, 잘리지 않고 더 빠른 장기간 열거를 수정했습니다. `getCalendarDateParts`는 LRU 캐시의 불변 객체를 반환합니다.
- React 18에서 `Input`과 `Button`이 ref를 전달합니다.
- `<label htmlFor>`가 `DateTimeField` / `editableTrigger`의 첫 입력 칸에 연결됩니다.
- 범위 시작/종료를 WAI-ARIA 탭(`ArrowLeft`, `ArrowRight`, `Home`, `End`)으로 바꾸고 요약을 `aria-live="polite"`로 알립니다.

### 성능

- `TimePickerPanel`은 한 번의 렌더 안에서 `disabledTime` 결과를 재사용하고 24시간제에서는 AM/PM 검사를 생략합니다.

## 1.7.0 — 2026-12-25

### 추가

- `DateTimeField`와 `editableTrigger`를 사용하는 `DateTimePicker`의 `calendar` prop이 15종 `CalendarSystem`을 모두 지원합니다. 선택한 달력에 따라 연도 자릿수와 월·일 범위가 바뀌며, 연간 12개월 또는 13개월을 지원하고 에티오피아력·콥트력의 13월에 해당 월의 일수에 맞춰 날짜를 보정합니다.
- 일본력 날짜에 연호 배지(`data-slot="date-time-field-era"`)를 표시합니다. 날짜와 시간 입력 칸은 현지 숫자 입력을 지원합니다.
- 패키지 루트에 `getCalendarMonthsInYear`, `getCalendarDaysInMonth`, `getCalendarMonthNumber`, `setCalendarDatePart`, `stepCalendarDatePart`를 추가했습니다.
- 인터랙티브 Storybook 스토리 `NonGregorianCalendars`, `EditableTriggerNonGregorian`, `NonGregorianDateTimeFields`에서 같은 날짜를 공유하는 입력 필드와 편집 가능한 페르시아력 트리거를 체험할 수 있습니다.

### 테스트

- `tests/specs/date-time-field.spec.tsx`를 54개 테스트로 보강해 `DateTimeField`의 StrykerJS 뮤테이션 점수를 45.16%에서 89.25%로 높였습니다. 도메인 점수는 91.52%이며 전체 Vitest 테스트는 387건입니다.

## 1.6.0 — 2026-12-25

### 추가
- 오전/오후 토글과 `DateTimeRangePicker` 시작/종료 탭의 슬라이딩 알약 표시(`data-active-index`, RTL 반전).
- 앞뒤 방향을 모두 지원하는 범위 호버 미리보기 띠(`data-range-preview`, `data-range-preview-end`).
- 시간 컬럼의 위·아래 가장자리 페이드와 근접 스크롤 스냅.
- 화살표 넛지, 초기화 버튼 등장, 열린 트리거 테두리 강조, 경계 거부 흔들림(`data-invalid-shake`), 오버레이 내부의 은은한 순차 등장.
- `640px` 미만의 하단 시트 다이얼로그 모션.
- `FlagshipInteractions` Storybook 스토리와 Playwright Chromium E2E 2건(총 13건).

### 변경
- 인라인 `--dtp-motion-duration`, `--dtp-motion-ease`가 `spring`·`subtle` 프리셋에서도 우선합니다. 단, `spring`의 `linear()` 곡선에는 `--dtp-motion-ease`가 적용되지 않습니다.
- 신규 런타임 의존성은 없습니다.

## 1.5.0 — 2026-12-24

### 추가
- 모션 시스템: `DateTimePicker`, `DateTimeRangePicker`, 각 패널의 `motion` prop(`"default" | "spring" | "subtle" | "none"`), `DateTimePickerMotion` 타입과 `dtpMotionClassMap`.
- 방향성 달력 월 전환(RTL 배치에서는 좌우 반전).
- 마이크로 인터랙션: 누름·호버 피드백, 날짜 선택 팝, 범위 채우기, 시간 선택 효과, 헤더 요약 갱신 표시, 시간 컬럼 부드러운 스크롤.
- `--dtp-motion-duration`, `--dtp-motion-ease` CSS 커스텀 프로퍼티.
- `prefers-reduced-motion` 지원: 공간 이동 효과를 제거하고 시간 컬럼은 부드러운 스크롤 없이 이동합니다.
- `Motion` Storybook 스토리, `motion` 컨트롤, 데모 플레이그라운드 선택기.
- 모션 프리셋, 월 전환 방향, 동작 줄이기를 검증하는 Playwright Chromium E2E 2건.

### 변경
- 오버레이·월 전환·선택 애니메이션은 `opacity`와 `transform`만 사용합니다. 신규 런타임 의존성은 없습니다.

## 1.4.1 — 2026-12-24

### 추가
- `islamic-tbla`, `islamic-rgsa`, `coptic` 달력 체계(총 15종).
- `getLocaleDefaultNumerals`, `normalizeLocalizedDigits` 유틸.
- `close` 라벨(18개 언어)과 내부 `DialogContent`의 `closeLabel` prop. 내장 피커는 여전히 다이얼로그 닫기 버튼을 숨깁니다.

### 변경
- `getLocaleWeekendDays`가 런타임이 지원하면 `Intl.Locale`의 CLDR 데이터를 사용합니다. 일부 지역은 결과가 달라집니다(예: 인도는 일요일만).
- 그레고리력 달력의 요일 헤더가 3자를 넘으면(아랍어 등) 좁은 표기를 사용합니다.

### 수정
- 시간 입력란과 `DateTimeField` 세그먼트가 아랍-인도, 페르시아, 태국, 전각 등 현지 숫자를 받습니다.
- UAE 주말은 토·일요일, 알제리 주말은 금·토요일로 바로잡았습니다.
- RTL 레이아웃에서 `DialogHeader`가 시작 방향으로 정렬됩니다.

## 1.4.0 — 2026-12-24

### 추가
- `calendar` prop(불기, 일본 연호, 민국력, 페르시아, 이슬람, 히브리, 음력(중국·단기), 인도, 에티오피아)과 `numerals` prop. `Intl.DateTimeFormat` 기반이며 신규 런타임 의존성은 없습니다.
- `dir`, `showWeekNumber`, `ISOWeek`, `weekendDays`, `dateOrder` prop과 `getLocaleDirection`, `getLocaleWeekendDays` 등 로케일 유틸.
- 16개 언어의 기본 라벨 추가.
- 데모 플레이그라운드에 로케일, 달력 체계, 글자 방향, 숫자 표기, ISO 주차 컨트롤과 프리셋 추가.
- `Internationalization` Storybook 스토리와 신규 prop argTypes 추가.
- Playwright Chromium E2E 3건 추가: 아랍어 RTL(움 알쿠라), 페르시아어 RTL, 일본 연호와 주차 번호.
- 달력 체계, 라벨 언어, LTR/RTL 동작에 대한 한/영 문서 추가.

### 변경
- 한국어·영어 외 로케일은 `displayFormat`이 없으면 `Intl.DateTimeFormat`으로 포맷합니다.
- `DateTimeField`의 연/월/일 `aria-label`이 현지화됩니다(기본 로케일인 한국어는 `년`/`월`/`일`).
- RTL 레이아웃에 CSS 논리 속성을 사용합니다.

## 1.3.1 — 2026-12-24

### 추가
- 공식 `shadcn` CLI 커스텀 레지스트리(`registry.json`, `scripts/build-registry.mjs`, GitHub Pages `/r/*.json` 제공) 지원 — `date-time-picker`, `date-time-field`, `date-time-range-picker`, `time-picker-panel` 4개 항목 및 import closure·동기화 자동 검증(`check:registry`, `tests/specs/registry.spec.ts`).
- Playwright Chromium 실브라우저 E2E 테스트 스위트(`e2e/date-time-picker.e2e.ts`, `pnpm run test:e2e`) 및 CI `e2e` 잡 추가(Popover/Dialog, 키보드 입력, `DateTimeField`, `DateTimeRangePicker` 프리셋, Theme Studio 실제 CSS 계산값, 다크 모드, 한/영 라우팅, `/r/*.json` 엔드포인트 검증).
- `axe-core` 자동 접근성 테스트(`tests/specs/date-time-picker-a11y.spec.tsx`, 전 컴포넌트 ARIA 위반 0건) 추가.
- 엄격한 npm 패키징 품질 게이트(`publint --strict`, `@arethetypeswrong/cli` — `pnpm run check:packages`) 추가 및 CI/Release 워크플로 연동.
- 도메인 BDD 테스트 보강(한/영 전체 granularity 포맷 매트릭스, `isKoreanLocale`, 타임존 약어, DST 전환, 초 단위 역방향 래핑, 범위 동일 타임스탬프 보존)으로 StrykerJS 도메인 뮤테이션 점수를 **84.74% → 95.44% total / 96.07% covered**로 상향.

### 수정
- 높이가 제한된 뷰포트에서 `PopoverContent`/`DialogContent` 하단 버튼이 화면 밖으로 잘리던 문제를 `collisionPadding={8}`, `max-h-[var(--radix-popover-content-available-height)]` / `max-h-[calc(100vh-2rem)]`, `overflow-y-auto` 적용으로 해결했습니다.
- `package.json` `exports["."]`에 ESM(`dist/index.d.ts`)·CJS(`dist/index.d.cts`) 타입 선언을 분리하고 `"engines": { "node": ">=20" }`를 명시했습니다.
- `src/styles/date-time-picker.css`를 분리(`globals.css`에서 `@import`)해 `shadcn` 레지스트리 설치 시 테마 스타일만 깔끔하게 포함되도록 개선했습니다.
- `pnpm-workspace.yaml` `overrides`로 취약점 알림을 해소(`pnpm audit --audit-level=moderate` 0건)하고 GitHub Actions 워크플로를 Node 24 대응 최신 메이저 버전으로 업그레이드했습니다.
- GitHub Pages 문서, Storybook 툴바/argTypes/MDX 가이드, README를 `v1.3.x` 기준으로 완전 동기화했습니다.

## 1.3.0 — 2026-12-20

### 추가
- 10종 내장 라이트/다크 OKLCH 테마 프리셋(`neutral`, `ocean`, `emerald`, `amber`, `rose`, `violet`, `teal`, `slate`, `sunset`, `midnight`).
- 모든 컴포넌트 및 Radix 포털로 전달되는 조합형 디자인 축: `variant` (`default`, `minimal`, `soft`, `outline`, `glass`), `headerVariant` (`solid`, `subtle`, `none`), `dayShape` (`rounded`, `circle`, `square`), `size` (`sm`, `md`, `lg`), `radius` (`none`, `sm`, `md`, `lg`, `xl`), `orientation` (`horizontal`, `vertical`).
- `components` 슬롯 확장(`DayButton` 외 `Header`, `Footer`, `TriggerIcon`, `ClearIcon`) 및 세부 `classNames` 슬롯(`triggerIcon`, `headerLabel`, `headerValue`, `timeInput`, `meridiemGroup`, `meridiemButton`, `timeOption`, `presetButton`, `nowButton`, `cancelButton`, `confirmButton`).
- 범위 달력 구간 띠 스타일(`--dtp-range-bg`, `--dtp-range-fg`, `data-range-start`/`middle`/`end`), 주말 색상 훅(`--dtp-weekend-fg`, `data-weekend`), `DateTimeField`/`DateTimeRangePicker`/`aria-invalid` `--dtp-*` 훅 연동.
- 데모 사이트 Interactive Theme Studio(10종 테마·외형·모서리·셀 모양·방향·커스텀 강조색 실시간 미리보기 + JSX/CSS 코드 생성).
- Storybook 테마/variant 쇼케이스 확장 및 BDD 디자인 커스터마이징 테스트 추가(97건).

### 수정
- 배포용 `styles.css`에서 전역 `body` 스타일을 제거해 소비자 앱 스타일 오염을 방지했습니다.

## 1.2.0 — 2026-12-20

### 추가
- `DateTimeRangePicker` / `DateTimeRangePickerPanel`: 2개월 달력, 시작/종료 시간 탭, 역순 범위 자동 정규화(`normalizeDateTimeRange`), 범위 프리셋, `needConfirm={false}` 즉시 반영 지원.
- `DateTimeField`: 방향키 이동/증감 기반 인라인 세그먼트 날짜·시간 입력 컴포넌트 및 `DateTimePicker`의 `editableTrigger` 모드 추가.
- 단위 및 초(second) 제어: `granularity` (`"day" | "hour" | "minute" | "second"`), `showSeconds`, `secondStep`, 3컬럼 `TimePickerPanel`(자동 포커스 이동·스크롤).
- 반응형 오버레이 자동 전환: `mode="auto"` 및 `desktopModeMediaQuery`(데스크톱 `popover`, 모바일/터치 `dialog`).
- 무의존 IANA 타임존 지원(`Intl.DateTimeFormat`): `timeZone`, `showTimeZone`, `toZonedWallDate`, `fromZonedWallDate`, `getTimeZoneShortName`.
- 편의 제약 및 안전 가드: `disablePast`, `disableFuture`, `weekStartsOn`, `numberOfMonths`, `isValidDate`(`Invalid Date` 방어).
- 데모 플레이그라운드 `Range` 모드, `Seconds`/`Editable Field` 토글, 한/영 API 문서, Storybook 신규 스토리 및 BDD 테스트 확장(88건).

## 1.1.0 — 2026-12-20

### 추가
- 도메인 시간 제약 유틸(`TimeConstraintOptions`, `isTimeDisabled`, `isMinuteDisabled`, `isHourDisabled`, `isMeridiemDisabled`) 및 `TimePickerPanel` / `DateTimePickerPanel` / `DateTimePicker`의 `disabledTime` prop 추가.
- `minDate`/`maxDate`/`disabledTime` 연동으로 선택 불가 AM/PM·시·분 버튼 비활성화 및 경계일 선택 시 `clampDateTime` 즉시 보정.
- 빠른 프리셋 바(`presets`, `DateTimePickerPreset`, `data-slot="date-time-picker-presets"`, `classNames.presets`) 및 즉시 반영 모드(`needConfirm={false}`) 추가.
- HTML 폼·접근성 속성(`id`, `name` hidden input, `required`, `readOnly`, `aria-invalid`, `aria-describedby`) 및 트리거 `Backspace`/`Delete` 초기화 지원.
- `labels.am` / `labels.pm` 커스터마이징 지원 (기본값 `"AM"` / `"PM"` 유지).
- `AGENTS.md` 핸드오프 가이드 및 주간 `github-actions` `.github/dependabot.yml` 추가.
- Gherkin BDD 테스트 확장(70건, 도메인 뮤테이션 96.24%) 및 Storybook `PresetsAndInstantApply` 스토리 추가.

### 수정
- 24시간제 연속 타이핑(`"14"` 등) 시 포커스 중 draft가 덮어씌워지는 문제를 수정하고, 2자리 시 입력 후 분 자동 포커스 이동, `ArrowLeft`/`ArrowRight` 세그먼트 이동, 12시간제 `a`/`p` 단축키 전환, 선택 시/분 항목 자동 스크롤(`scrollIntoView({ block: "nearest" })`)을 추가했습니다.

## 1.0.0 — 2026-12-20

### 추가
- `shadcn/ui` (`new-york`) · React 19(peer `^18 || ^19`) · TypeScript · Tailwind CSS v4 · Radix UI · `react-day-picker` v10 · `date-fns` v4 기반으로 전면 재구축했습니다.
- `DateTimePicker`: 기본 `mode="popover"`와 모달 `mode="dialog"`(트리거 방식 및 `hideTrigger` + 외부 `open` / `onOpenChange` 제어 방식) 지원.
- 단독 임베딩용 `DateTimePickerPanel`, `TimePickerPanel`: `ScrollArea` 스크롤 컬럼 선택, `HH` / `mm` 숫자 직접 입력, `ArrowUp` / `ArrowDown` 증감 래핑 지원.
- `hourCycle` (`12 | 24`), `minuteStep` (`1~30`), `clearable`, `minDate` / `maxDate` / `disabledDate`, `locale`, `labels`, `nowProvider`, `components={{ DayButton }}` 슬롯 지원.
- 3계층 테마·커스터마이징 시스템: 5종 내장 라이트/다크 프리셋(`theme`: `neutral`, `ocean`, `emerald`, `amber`, `rose`), `density="compact"`, `--dtp-*` CSS 변수, `classNames`, 안정적인 `[data-slot="..."]` 선택자, `locale` 기반 한/영 포맷 및 기본 라벨 자동 전환 지원.
- ESM/CJS 듀얼 라이브러리 빌드(`dist/index.js`, `dist/index.cjs`, `dist/index.d.ts`, `dist/styles.css`).
- 한/영 GitHub Pages 웹사이트·문서(`/`, `/ko/`, `/docs/*`) 및 MDX 가이드·다크 모드·언어 전환을 지원하는 Storybook 11 구성.
- `@amiceli/vitest-cucumber` Gherkin BDD 테스트(55건) 및 StrykerJS 뮤테이션 테스트(95.81%) 구축.

### 수정
- 기존 취소 버튼 텍스트 투명 오류 수정.
- 초기 AM/PM 반전 및 정오(`12:00 PM`) / 자정(`12:00 AM`) 12시간제 매핑 오류 수정.
- 윤년 `dayOfYear` 날짜 계산 오차 해결.
