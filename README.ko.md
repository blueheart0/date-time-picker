# date-time-picker

[![npm](https://img.shields.io/npm/v/@blueheart0/date-time-picker?label=npm)](https://www.npmjs.com/package/@blueheart0/date-time-picker)
[![CI](https://github.com/blueheart0/date-time-picker/actions/workflows/ci.yml/badge.svg)](https://github.com/blueheart0/date-time-picker/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](./LICENSE)

**shadcn/ui** (`new-york`) · **Tailwind CSS v4** · **Radix UI** · **react-day-picker v10** · **date-fns v4** 기반의 접근성 높은 **React 18 / 19** 날짜·시간 선택 컴포넌트 라이브러리입니다.

**[웹사이트와 라이브 데모](https://blueheart0.github.io/date-time-picker/ko/)** ·
[문서](https://blueheart0.github.io/date-time-picker/ko/docs/api/) ·
[테마 가이드](https://blueheart0.github.io/date-time-picker/ko/docs/theming/) ·
[Storybook](https://blueheart0.github.io/date-time-picker/storybook/) ·
[English](./README.md)

## 빠른 시작

```bash
npm install @blueheart0/date-time-picker
```

또는 **shadcn CLI 레지스트리**로 소스를 프로젝트에 직접 설치할 수도 있습니다.

```bash
npx shadcn@latest add https://blueheart0.github.io/date-time-picker/r/date-time-picker.json
```

`react` 및 `react-dom` (`^18.0.0 || ^19.0.0`)이 `peerDependencies`로 필요합니다.

```tsx
import { useState } from "react";
import { DateTimePicker } from "@blueheart0/date-time-picker";
import "@blueheart0/date-time-picker/styles.css";

export function AppointmentField() {
  const [value, setValue] = useState<Date | null>(new Date(2026, 4, 15, 14, 30));

  return (
    <DateTimePicker
      value={value}
      onChange={setValue}
      mode="popover" // 또는 "dialog"
      hourCycle={12} // 또는 24
      minuteStep={5}
      clearable
    />
  );
}
```

### 서버 컴포넌트와 스타일 (v1.7.1)

메인 진입점은 `'use client'`입니다. 서버 코드에서는 `utils` 서브패스의 순수 헬퍼를 임포트하세요.

```ts
import { isDateTimeDisabled, fromZonedWallDate } from "@blueheart0/date-time-picker/utils";
```

`styles.css`는 피커 범위로 격리되어 Tailwind Preflight와 `:root` / `.dark` 토큰 선언이 없습니다. 기본 토큰을 `[data-slot]` 요소(`popover-content`, `dialog-content` 포함)에 선언하므로 앱 `:root`의 shadcn 토큰은 상속되지 않습니다. 브랜드 색은 `--dtp-accent` 같은 `--dtp-*` 변수로 지정하세요.

### 폼과 라벨 (v1.7.1)

`<label htmlFor>`는 트리거와 `DateTimeField` / `editableTrigger`의 첫 입력 칸에 연결됩니다. `required`와 `disabled`는 기본 폼 검증에 반영됩니다.

```tsx
<form>
  <label htmlFor="appointment">예약 일시</label>
  <DateTimePicker id="appointment" name="appointment" required editableTrigger />
  <button type="submit">저장</button>
</form>
```

### 비활성 날짜가 없는 범위 (v1.7.1)

```tsx
<DateTimeRangePicker
  disabledDate={date => date.getDay() === 0}
  excludeDisabled // 비활성 날짜를 포함하는 범위도 거부
/>
```

### 외부 상태 제어 모달 (`hideTrigger`)

```tsx
<DateTimePicker
  mode="dialog"
  hideTrigger
  open={open}
  onOpenChange={setOpen}
  value={value}
  onChange={setValue}
/>
```

## 국제화 (v1.4.0)

```tsx
import { DateTimePicker } from "@blueheart0/date-time-picker";
import { arSA, de, faIR, ja } from "date-fns/locale";

// 오른쪽→왼쪽 방향은 로케일에서 자동 감지
<DateTimePicker locale={arSA} calendar="islamic-umalqura" numerals="arab" />
<DateTimePicker locale={faIR} calendar="persian" numerals="arabext" />

// 일본 연호
<DateTimePicker locale={ja} calendar="japanese" />

// ISO 주차, 주말 지정, 인라인 입력의 로케일 날짜 순서
<DateTimePicker
  locale={de}
  showWeekNumber
  ISOWeek
  weekendDays={[0, 6]}
  editableTrigger
  dateOrder="auto"
/>
```

### 내장 라벨 언어 (18개)

| 코드 | 언어 | 코드 | 언어 | 코드 | 언어 |
| --- | --- | --- | --- | --- | --- |
| `ko` | 한국어 | `fr` | 프랑스어 | `he` | 히브리어 |
| `en` | 영어 | `de` | 독일어 | `fa` | 페르시아어 |
| `ja` | 일본어 | `pt` | 포르투갈어 | `th` | 태국어 |
| `zh-CN` | 중국어(간체) | `it` | 이탈리아어 | `vi` | 베트남어 |
| `zh-TW` | 중국어(번체) | `ru` | 러시아어 | `tr` | 튀르키예어 |
| `es` | 스페인어 | `ar` | 아랍어 | `hi` | 힌디어 |

그 외 로케일은 영어 라벨을 사용합니다. 모든 문구는 `labels`로 재정의할 수 있습니다.

### 달력 체계 (15종, 추가 의존성 없음)

| `calendar` | 이름 | `calendar` | 이름 |
| --- | --- | --- | --- |
| `gregory` (기본) | 그레고리력 | `islamic-civil` | 이슬람 산술력 |
| `buddhist` | 태국 불기 | `hebrew` | 히브리력 |
| `japanese` | 일본 연호 | `chinese` | 중국 음력 |
| `roc` | 민국력 | `dangi` | 단기 음력 |
| `persian` | 페르시아력 | `indian` | 인도 국정력 |
| `islamic-umalqura` | 움 알쿠라력 | `ethiopic` | 에티오피아력 |
| `islamic-tbla` | 이슬람 산술력(천문 기점) | `coptic` | 콥트력 |
| `islamic-rgsa` | 이슬람력(사우디 관측) | | |

### 아랍권·숫자 지원 (v1.4.1)

- **주말**은 `Intl.Locale`의 CLDR 데이터를 따르며(UAE: 토·일, 알제리: 금·토), 지원하지 않으면 정적 표를 사용합니다.
- **`getLocaleDefaultNumerals(locale)`**는 로케일의 기본 숫자 표기를 반환하며 `numerals`에 그대로 전달할 수 있습니다.
- **현지 숫자 입력**: 아랍-인도, 페르시아, 태국, 전각 등의 숫자를 시간 입력란과 `DateTimeField`에서 사용할 수 있습니다. `normalizeLocalizedDigits`도 export합니다.
- **요일 헤더 축약**: 아랍어처럼 짧은 요일명이 긴 그레고리력 달력은 좁은 표기를 사용합니다.
- **`labels.close`**: 다이얼로그 닫기 버튼 문구가 현지화됩니다(내장 피커는 이 버튼을 숨깁니다).

### 관련 Props

| Prop | 기본값 | 설명 |
| --- | --- | --- |
| `calendar` | `"gregory"` | 피커 및 `DateTimeField` / `editableTrigger` 날짜 입력 칸에 적용할 달력 체계 |
| `numerals` | 미지정 | 숫자 표기(`latn`, `arab`, `arabext`, `thai`, `deva`, `hanidec` 등) |
| `showWeekNumber` / `ISOWeek` | `false` | 주차 열 표시, ISO 8601(월요일 시작) 주차 |
| `weekendDays` | 로케일 자동 | `data-weekend`를 붙일 요일(`0` = 일요일) |
| `dir` | 로케일 자동 | `"ltr"` 또는 `"rtl"` |
| `dateOrder` | `"ymd"` | `DateTimeField` / `editableTrigger` 순서. `"auto"`는 로케일을 따름 |

v1.7.0부터 `DateTimeField`와 `editableTrigger`를 사용하는 `DateTimePicker`는 `calendar`(기본값 `"gregory"`)로 15종 `CalendarSystem`을 모두 지원합니다. 연도 자릿수와 월·일 범위는 달력에 맞춰 바뀌며 에티오피아력과 콥트력은 13월을 지원합니다. 일본력은 레이와 같은 연호 배지를 표시합니다. 입력 칸은 현지 숫자를 받아 라틴 숫자로 표시합니다. v1.7.1부터 입력한 숫자는 칸이 가득 차거나 `Enter`, 칸 이동, 포커스 이탈 시 확정되며 `Escape`로 취소합니다. 값은 표준 `Date`입니다. 달력은 런타임의 `Intl`(ICU) 데이터를 사용합니다.

사용자 지정 `displayFormat`은 그레고리력 날짜를 라틴 숫자로 출력합니다. 숫자 시간 입력란과 시간 컬럼도 라틴 숫자로 표시합니다.

패키지 루트에서 달력별 날짜 범위와 월 번호를 조회하고 연·월·일을 설정하거나 증감할 수 있는 `getCalendarMonthsInYear`, `getCalendarDaysInMonth`, `getCalendarMonthNumber`, `setCalendarDatePart`, `stepCalendarDatePart`를 제공합니다.

### LTR / RTL

- 아랍어, 히브리어, 페르시아어, 우르두어 등 RTL 로케일의 `dir`을 자동 감지합니다.
- 트리거, Popover/Dialog 포털, Radix `DirectionProvider`에 모두 적용합니다.
- CSS 논리 속성으로 배치하며 달력 화살표는 좌우 반전됩니다.
- 시간 입력란, 시간 컬럼, `DateTimeField` 세그먼트는 LTR을 유지합니다.

## 모션 (v1.5.0 – v1.6.0)

```tsx
<DateTimePicker motion="spring" />

// 타이밍 조정 (spring·subtle에도 적용)
<DateTimePicker
  motion="spring"
  style={{ "--dtp-motion-duration": "360ms" } as React.CSSProperties}
/>
```

| `motion` | 지속 시간 | 동작 |
| --- | --- | --- |
| `"default"` | 180ms | 부드러운 ease-out 곡선의 페이드·확대·슬라이드 |
| `"spring"` | 260ms | 오버레이 등장과 날짜 선택에 `linear()` 스프링 적용(`cubic-bezier` 폴백) |
| `"subtle"` | 130ms | 확대를 줄이고 오버레이 슬라이드를 없앤 짧은 `ease-out` 모션 |
| `"none"` | 0ms | 피커 내부의 애니메이션과 전환을 모두 끔 |

- 키프레임 애니메이션은 불투명도와 변형 속성만 움직이며, 달력 월은 이동 방향으로 슬라이드하고 RTL에서는 반전됩니다.
- 인라인 `--dtp-motion-duration`, `--dtp-motion-ease`는 `default`, `spring`, `subtle`에서 우선합니다. `spring`의 `linear()` 곡선에는 `--dtp-motion-ease`가 적용되지 않습니다.
- `prefers-reduced-motion: reduce`에서는 슬라이드·확대·스프링을 제거하고 짧은 페이드와 색상 변화만 남깁니다.

v1.6.0 마감 효과:

1. 오전/오후 토글과 범위 시작/종료 탭의 **슬라이딩 알약 표시**(RTL 반전).
2. 앞뒤 방향 **범위 호버 미리보기** 띠.
3. **시간 컬럼 가장자리 페이드**와 근접 스크롤 스냅.
4. **마이크로 인터랙션**: 화살표 넛지, 초기화 버튼 등장, 열린 트리거 강조, 은은한 오버레이 순차 등장.
5. `TimePickerPanel`, `DateTimeField`의 **경계 거부 흔들림**.
6. `640px` 미만 다이얼로그의 **모바일 하단 시트 모션**.

## 핵심 기능

- **Popover · Dialog · Auto · Range · Field 지원**: 기본 `mode="popover"`, 모달 `mode="dialog"`, 반응형 `mode="auto"`, 외부 제어 `hideTrigger`, 인라인 세그먼트 입력 `DateTimeField` / `editableTrigger`, 2개월 범위 선택 `DateTimeRangePicker`.
- **단독 임베딩 패널**: 오버레이 없이 `DateTimePickerPanel`, `TimePickerPanel`을 직접 조합해 사용 가능.
- **빠른 시간 입력 UX**: 선택 항목 자동 스크롤을 지원하는 `ScrollArea` 스크롤 컬럼, 포커스 보호 및 자동 이동이 적용된 `HH` / `mm` 숫자 직접 입력, `ArrowUp` / `ArrowDown` 증감 래핑, `ArrowLeft` / `ArrowRight` 세그먼트 이동, 12시간제 `a` / `p` 단축키 지원.
- **유연한 제약 조건 및 폼 통합**: `hourCycle={12 | 24}`, `minuteStep`, `minDate` / `maxDate`, `disabledDate`, `disabledTime`, `presets`, `needConfirm={false}`, `clearable`(`Backspace`/`Delete` 초기화 포함), `readOnly`, `id` / `name` / `required` / `aria-invalid` / `aria-describedby`, 주입 가능한 `nowProvider`.
- **커스터마이징 & 접근성**: 10종 테마 프리셋(`theme`), 5종 외형 `variant`, `headerVariant`, `dayShape`, `size`, `radius`, `orientation`, `--dtp-*` CSS 변수, 세부 `classNames`, 공개 `[data-slot]` 선택자, `components` 슬롯(`DayButton`, `Header`, `Footer`, `TriggerIcon`, `ClearIcon`), 포털 안전 `.dark` 다크 모드, `locale` 기반 18개 언어 자동 기본값, `labels`(`am` / `pm` / `second` 포함), `aria-*` 속성 기본 지원.
- **품질 검증**. Vitest로 Gherkin BDD 시나리오, `axe-core` 접근성, 레지스트리 동기화를 검증하며 Playwright Chromium E2E는 15건입니다. v1.7.0에서 마지막으로 측정한 StrykerJS 뮤테이션 점수는 도메인 91.52%, `DateTimeField` 89.25%입니다.

## 문서

- [컴포넌트 API](https://blueheart0.github.io/date-time-picker/ko/docs/api/) — Props, 키보드 동작, 순수 도메인 유틸 함수
- [테마와 다크 모드](https://blueheart0.github.io/date-time-picker/ko/docs/theming/) — `--dtp-*` CSS 변수, 10종 내장 프리셋(`theme`), 5종 variant, 레이아웃 축, 포털 안전 다크 모드
- [스타일 커스터마이징](https://blueheart0.github.io/date-time-picker/ko/docs/customizing/) — `classNames` 오버라이드, 공개 `[data-slot]` 선택자, `DayButton` 레시피
- [테스트와 품질 검증](https://blueheart0.github.io/date-time-picker/ko/docs/testing/) — BDD + `axe-core` + 레지스트리, Playwright Chromium E2E(15건), StrykerJS 뮤테이션 테스트, `publint`/`attw`, 릴리스 파이프라인
- [Storybook](https://blueheart0.github.io/date-time-picker/storybook/) — 한/영 MDX 가이드와 인터랙티브 스토리
- [shadcn 레지스트리](https://blueheart0.github.io/date-time-picker/r/registry.json) — `npx shadcn@latest add` 소스 직접 설치
- [변경 이력](./CHANGELOG.ko.md)

## 개발 및 검증 스크립트

```bash
# 데모 개발 서버 실행
pnpm run dev

# Storybook 개발 서버 실행 (http://localhost:6006)
pnpm run storybook

# 타입 체크, BDD/a11y/레지스트리 테스트, Playwright E2E, 빌드, 배포·타입 점검
pnpm run typecheck
pnpm run test:run
pnpm run test:e2e
pnpm run build
pnpm run check:registry
pnpm run pack:check
pnpm run check:packages

# 데모(/) + 문서(/docs/*, /ko/*) + 레지스트리(/r/) + Storybook(/storybook/) 통합 Pages 빌드
pnpm run build:pages
pnpm run preview:pages

# StrykerJS 뮤테이션 테스트 (도메인 + UI 3개 파일)
pnpm run test:mutation
```

## 라이선스

[MIT](./LICENSE)
