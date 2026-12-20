# 변경 이력

`@blueheart0/date-time-picker`의 주요 변경 사항을 기록합니다.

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
