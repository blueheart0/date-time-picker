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

## 핵심 기능

- **Popover · Dialog · Auto · Range · Field 지원**: 기본 `mode="popover"`, 모달 `mode="dialog"`, 반응형 `mode="auto"`, 외부 제어 `hideTrigger`, 인라인 세그먼트 입력 `DateTimeField` / `editableTrigger`, 2개월 범위 선택 `DateTimeRangePicker`.
- **단독 임베딩 패널**: 오버레이 없이 `DateTimePickerPanel`, `TimePickerPanel`을 직접 조합해 사용 가능.
- **빠른 시간 입력 UX**: 선택 항목 자동 스크롤을 지원하는 `ScrollArea` 스크롤 컬럼, 포커스 보호 및 자동 이동이 적용된 `HH` / `mm` 숫자 직접 입력, `ArrowUp` / `ArrowDown` 증감 래핑, `ArrowLeft` / `ArrowRight` 세그먼트 이동, 12시간제 `a` / `p` 단축키 지원.
- **유연한 제약 조건 및 폼 통합**: `hourCycle={12 | 24}`, `minuteStep`, `minDate` / `maxDate`, `disabledDate`, `disabledTime`, `presets`, `needConfirm={false}`, `clearable`(`Backspace`/`Delete` 초기화 포함), `readOnly`, `id` / `name` / `required` / `aria-invalid` / `aria-describedby`, 주입 가능한 `nowProvider`.
- **커스터마이징 & 접근성**: 10종 테마 프리셋(`theme`), 5종 외형 `variant`, `headerVariant`, `dayShape`, `size`, `radius`, `orientation`, `--dtp-*` CSS 변수, 세부 `classNames`, 공개 `[data-slot]` 선택자, `components` 슬롯(`DayButton`, `Header`, `Footer`, `TriggerIcon`, `ClearIcon`), 포털 안전 `.dark` 다크 모드, `locale` 기반 한/영 자동 기본값, `labels`(`am` / `pm` / `second` 포함), `aria-*` 속성 기본 지원.
- **검증된 도메인 로직 및 전방위 품질 게이트**: 단위 정규화, 정오/자정 12시간제 변환, 시간 제약, IANA 서머타임(DST) 타임존 변환, 윤년 안전 날짜 병합 로직을 BDD + `axe-core` + 레지스트리 테스트(107건), Playwright Chromium 실브라우저 E2E(6건), StrykerJS 뮤테이션 테스트(95.44% total / 96.07% covered)로 검증.

## 문서

- [컴포넌트 API](https://blueheart0.github.io/date-time-picker/ko/docs/api/) — Props, 키보드 동작, 순수 도메인 유틸 함수
- [테마와 다크 모드](https://blueheart0.github.io/date-time-picker/ko/docs/theming/) — `--dtp-*` CSS 변수, 10종 내장 프리셋(`theme`), 5종 variant, 레이아웃 축, 포털 안전 다크 모드
- [스타일 커스터마이징](https://blueheart0.github.io/date-time-picker/ko/docs/customizing/) — `classNames` 오버라이드, 공개 `[data-slot]` 선택자, `DayButton` 레시피
- [테스트와 품질 검증](https://blueheart0.github.io/date-time-picker/ko/docs/testing/) — BDD + `axe-core` + 레지스트리(107건), Playwright Chromium E2E(6건), StrykerJS 뮤테이션 테스트(95.44%), `publint`/`attw`, 릴리스 파이프라인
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
