# @blueheart0/date-time-picker

`shadcn/ui` (`new-york` 스타일) · React 19 · Tailwind CSS v4 · Radix UI · `react-day-picker` v10 · `date-fns` v4 기반으로 현대화한 날짜/시간 선택 컴포넌트 라이브러리입니다.

## 주요 특징

- **B안 오버레이 지원**: 기본 `mode="popover"`와 모달 `mode="dialog"`(트리거 버튼 방식 및 `hideTrigger` + 외부 `open` 제어 방식) 지원
- **단독 임베딩 패널**: `DateTimePickerPanel` 및 `TimePickerPanel`을 직접 조합하여 사용 가능
- **직관적인 시간 입력 UX**: `ScrollArea` 스크롤 컬럼 선택 + 키보드 숫자 직접 입력(`HH` / `mm`) + `ArrowUp` / `ArrowDown` 증감 래핑
- **12시간제 / 24시간제 & 분 간격**: `hourCycle={12 | 24}`, `minuteStep` 지원
- **확장성 & 접근성**: `components={{ DayButton }}` 커스텀 날짜 셀 슬롯, `minDate` / `maxDate` / `disabledDate`, 키보드 포커스 및 `aria-*` 속성 기본 지원
- **기존 버그 수정**: 취소 버튼 텍스트 투명 오류, 정오(12:00 PM)/자정(12:00 AM) 매핑 및 AM/PM 초기 반전 오류, 윤년 날짜 계산 오차 해결

## 설치

```bash
pnpm add @blueheart0/date-time-picker
```

`react` 및 `react-dom` (`^18.0.0 || ^19.0.0`)이 `peerDependencies`로 필요합니다.

## 기본 사용법

```tsx
import { useState } from "react";
import { DateTimePicker } from "@blueheart0/date-time-picker";
import "@blueheart0/date-time-picker/styles.css";

export function Example() {
  const [value, setValue] = useState<Date | null>(new Date());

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

## 주요 Props (`DateTimePicker`)

| Prop | 타입 | 기본값 | 설명 |
| :--- | :--- | :--- | :--- |
| `value` / `defaultValue` | `Date \| null` | `null` | 제어 / 비제어 선택 값 |
| `onChange` | `(date: Date \| null) => void` | - | `확인` 또는 초기화 시 호출 |
| `mode` | `"popover" \| "dialog"` | `"popover"` | 오버레이 노출 방식 |
| `open` / `defaultOpen` | `boolean` | `false` | 제어 / 비제어 열림 상태 |
| `onOpenChange` / `onClose` | 콜백 | - | 열림 상태 변경 및 닫힘 이벤트 |
| `hourCycle` | `12 \| 24` | `12` | 12시간제(AM/PM 토글) 또는 24시간제 |
| `minuteStep` | `number` | `1` | 분 선택 간격 (1~30 정수) |
| `locale` | `Locale` | `ko` | `date-fns` 로케일 |
| `displayFormat` | `string` | 자동 | 커스텀 표시 포맷 |
| `placeholder` | `string` | `"날짜와 시간을 선택하세요"` | 미선택 안내 텍스트 |
| `clearable` | `boolean` | `false` | 선택 값 초기화 버튼 표시 |
| `disabled` | `boolean` | `false` | 비활성화 여부 |
| `hideTrigger` | `boolean` | `false` | 외부 제어 모달용 트리거 숨김 |
| `minDate` / `maxDate` | `Date` | - | 선택 가능 최소/최대 일시 |
| `disabledDate` | `(date: Date) => boolean` | - | 커스텀 비활성화 날짜 판별 |
| `components` | `{ DayButton }` | - | 커스텀 날짜 셀 슬롯 |

## 라이브 데모 및 Storybook (GitHub Pages)

- **데모 앱**: <https://blueheart0.github.io/date-time-picker/>
- **Storybook 문서**: <https://blueheart0.github.io/date-time-picker/storybook/>

GitHub Actions 워크플로우([`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml))는 `master` / `main` 브랜치 푸시 시 Vite 데모 앱(`/`)과 Storybook(`/storybook/`)을 함께 빌드하여 `build-pages/`로 조립한 뒤 배포합니다. 최초 배포 전 저장소의 **Settings → Pages → Build and deployment → Source**를 **GitHub Actions**로 설정해야 합니다.

## 개발 및 검증 스크립트

```bash
# 데모 개발 서버 실행
pnpm run dev

# Storybook 개발 서버 실행 (http://localhost:6006)
pnpm run storybook

# 타입 체크
pnpm run typecheck

# 라이브러리 + 데모 프로덕션 빌드
pnpm run build

# Storybook 정적 빌드 (storybook-static/)
pnpm run build:storybook

# 데모(/) + Storybook(/storybook/) 통합 GitHub Pages 빌드 (build-pages/)
pnpm run build:pages

# 통합 Pages 빌드 로컬 미리보기
pnpm run preview:pages

# BDD 테스트 실행 (vitest-cucumber)
pnpm run test:run

# 뮤테이션 테스트 전체 실행 (StrykerJS: 도메인 + UI 3개 파일 순차)
pnpm run test:mutation

# 개별 뮤테이션 테스트 실행
pnpm run test:mutation:domain
pnpm run test:mutation:ui:time
pnpm run test:mutation:ui:panel
pnpm run test:mutation:ui:picker

# 배포 패키지 파일 목록 확인
pnpm run pack:check
```

## 테스트 구조

- **BDD 시나리오 테스트**: `@amiceli/vitest-cucumber`로 `tests/features/*.feature` Gherkin 명세와 `tests/specs/*.spec.{ts,tsx}` 스텝 정의를 관리합니다. 각 시나리오의 `Then` 스텝을 자기완결형으로 작성하여 `vitest-runner`의 `perTest` 커버리지 분석과 호환되도록 구성했습니다.
- **뮤테이션 테스트**: `StrykerJS` (`@stryker-mutator/vitest-runner`, `@stryker-mutator/typescript-checker`)를 사용해 도메인(Node 환경)과 UI 컴포넌트 3개 파일(jsdom 환경)을 분할 검증합니다 (`concurrency: 4`, `timeoutMS: 15000`, `break: 80`).
