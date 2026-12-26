# AGENTS.md — `@blueheart0/date-time-picker`

이 문서는 AI 에이전트와 로컬 개발자가 `@blueheart0/date-time-picker` 저장소에서 일관된 컨텍스트로 작업하기 위한 요약 가이드입니다.

## 1. 프로젝트 현황

- **패키지명 / 버전**: `@blueheart0/date-time-picker@1.7.1` (세그먼트 draft 타이핑, 제약 일원화, `excludeDisabled`, 네이티브 폼 검증, DST·달력 수정, 서버 안전 `./utils`, 격리된 `styles.css`. 15종 달력, 모션 프리셋, 글로벌 i18n, LTR/RTL 지원)
- **저장소**: `https://github.com/blueheart0/date-time-picker` (구 `DateTimePikcer2`, 기본 브랜치 `master`)
- **릴리스 태그 범위**: `v1.0.0` (`eecadce`) ~ `v1.7.1` (`v1.7.1`은 이번 배포에서 생성 예정. npm provenance에 연결된 기존 태그는 **삭제·이동·force-push 금지**)
- **라이브 사이트**: `https://blueheart0.github.io/date-time-picker/` (EN `/` · KO `/ko/` · Docs `/docs/*` · shadcn Registry `/r/*.json` · Storybook `/storybook/`)
- **프로필 저장소**: `blueheart0/blueheart0` (`main @ f1a5d2c`)

## 2. 기술 스택

- React 19 (`peerDependencies`: `^18.0.0 || ^19.0.0`)
- TypeScript `~5.9.3` (7.x tsgo 업그레이드 금지)
- Vite 8, Tailwind CSS v4, `shadcn/ui` (`new-york`), Radix UI (`radix-ui`)
- `react-day-picker` v10, `date-fns` v4, `lucide-react`
- Storybook 11 (`@storybook/react-vite`, `remark-gfm`)
- Vitest 5 + `@amiceli/vitest-cucumber` BDD + StrykerJS `10.2.0`
- 패키지 매니저: `pnpm` v12+ (Node.js 22+)

## 3. 디렉토리 구조

| 경로 | 역할 |
| --- | --- |
| `src/index.ts` | 라이브러리 공개 export 진입점 (`'use client'`, `styles/lib.css` 임포트) |
| `src/utils.ts` | 서버 안전 `./utils` 서브패스 (컴포넌트·React·CSS 임포트 금지) |
| `src/lib/date-construction.ts` | 0~99년 안전 날짜 생성, 타임존 벽시계용 `WallDate` |
| `src/styles/lib.css`, `theme.css` | 배포용 `dist/styles.css` 진입점(Preflight·`:root` 토큰 없이 `[data-slot]` 범위)과 공용 `@theme` 매핑. `globals.css`는 데모·Storybook용 |
| `src/lib/date-time.ts` | 시간 정규화, 12/24시간제 변환, 윤년 안전 병합, 시간 제약 유틸, 로케일/포맷터 |
| `src/lib/calendar-systems.ts` | 15종 달력 체계, 숫자 표기·정규화, 텍스트 방향·CLDR 주말·날짜 순서 로케일 유틸 (`Intl` 기반, 신규 런타임 의존성 없음) |
| `src/styles/globals.css`, `date-time-picker.css` | Tailwind v4 + OKLCH 토큰 + `--dtp-*` 변수, 10종 프리셋, 5종 variant, `[data-slot]`, 모션 시스템(`motion` 4종, `--dtp-motion-*`, `prefers-reduced-motion`) |
| `src/components/ui/calendar.tsx` | `react-day-picker` v10 래퍼 (`--dtp-cell-size`, `data-today`, `data-weekend`, `data-range-*`) |
| `src/components/date-time-picker/` | `DateTimePicker`, `DateTimePickerPanel`, `DateTimeRangePicker`, `DateTimeField`, `TimePickerPanel`, 정적 스타일 맵, 스토리 |
| `registry.json`, `scripts/build-registry.mjs`, `public/r/` | `shadcn` CLI 커스텀 레지스트리 매니페스트·빌더 및 정적 JSON 산출물 |
| `src/demo/` | 한/영 GitHub Pages 웹사이트·문서 앱 (`App.tsx`, `docs.ts`, `i18n.ts`, `intl.ts`, `site.css`) |
| `scripts/assemble-pages.mjs` | 데모·문서·레지스트리·Storybook 통합 조립 및 `404.html`/`.nojekyll` 생성 |
| `.storybook/` | Storybook 11 설정 (`main.ts` `remark-gfm`, `preview.tsx`, `preview.css` 표 격리) |
| `src/stories/` | 한/영 MDX 가이드(`docs/`), 국제화/모션(`Motion.stories.tsx`)/테마/커스터마이징/플레이그라운드 스토리 |
| `tests/features/`, `tests/specs/` | Gherkin `.feature`, Vitest BDD 스텝, `axe-core` a11y, 레지스트리 검증 |
| `e2e/`, `playwright.config.ts` | Playwright Chromium 실브라우저 E2E 테스트 |
| `.github/workflows/` | `ci.yml`, `deploy-pages.yml`, `release.yml` |

## 4. 주요 스크립트

```bash
pnpm run dev                   # 데모 개발 서버
pnpm run storybook             # Storybook 개발 서버 (http://localhost:6006)
pnpm run typecheck             # TypeScript 타입 검사 (tsc --noEmit)
pnpm run test:run              # Vitest + @amiceli/vitest-cucumber BDD · axe-core · 레지스트리 테스트
pnpm run test:e2e              # Playwright Chromium 실브라우저 E2E 테스트
pnpm run build:registry        # shadcn 레지스트리(public/r/*.json) 생성
pnpm run check:registry        # 레지스트리 동기화 및 import closure 검증
pnpm run build                 # 라이브러리(dist/) + 데모(build-demo/) 빌드
pnpm run build:pages           # 데모 + 문서 + 레지스트리 + Storybook 통합 조립
pnpm run preview:pages         # build-pages/ 로컬 미리보기
pnpm run pack:check            # npm pack --dry-run 점검
pnpm run check:packages        # publint --strict + attw 패키지 exports/types 검증
pnpm run test:mutation:domain  # 도메인 StrykerJS 뮤테이션 테스트 (break: 80)
pnpm run test:mutation         # 도메인 + UI 전체 뮤테이션 테스트
```

## 5. 핵심 설계 제약 (반드시 유지)

1. **`v1.0.0` 태그 불변**: npm provenance 서명(`eecadce`)과 연결되어 있으므로 기존 태그를 삭제·이동·force-push하지 않습니다.
2. **TypeScript `~5.9.3` 고정**: 7.x (`tsgo`)로 올리면 `vite-plugin-dts`와 `@stryker-mutator/typescript-checker`가 동작하지 않습니다.
3. **`pnpm-workspace.yaml` 유지**: `allowBuilds: { esbuild: true }` 및 `@stryker-mutator/*@10.2.0`의 `minimumReleaseAgeExclude` 항목을 유지하세요.
4. **Radix 포털 props 전달**: `PopoverContent` / `DialogContent`는 `document.body` 포털로 렌더링되므로 `theme`, `density`, `style`, `classNames`를 트리거뿐 아니라 포털 컨텐츠에도 함께 전달하세요.
5. **Storybook 11 MDX 표 및 CSS 격리**:
   - `.storybook/main.ts`의 `mdxLoaderOptions`에서 `remark-gfm@4.0.1` 중복 등록 방지 체크를 유지하세요.
   - `.storybook/preview.css`의 `.sbdocs.sbdocs-content` 문서용 표/리스트 스타일은 반드시 `:not(.docs-story *):not(.docblock-argstable)` 스코프로 격리해 `<Canvas>` 내 `react-day-picker` 달력(`table.rdp-month_grid`)이 깨지지 않게 유지하세요.
6. **국제화·RTL 규칙**: 간격·위치는 CSS 논리 속성(`ps-*`, `pe-*`, `start-*`, `end-*`)을 사용하고, `dir`은 트리거와 Radix 포털 양쪽에 전달하세요. 숫자 시간 입력·컬럼·`DateTimeField` 세그먼트는 `dir="ltr"`을 유지합니다. 데모 플레이그라운드의 기본 상태는 `gregory`·사이트 언어 로케일이어야 하며 `demo-*` `data-testid`는 E2E가 사용합니다.
7. **차기 npm 배포 절차**:
   - `package.json` 버전 범프 및 `CHANGELOG.md` / `CHANGELOG.ko.md` 갱신 후 `master`에 푸시
   - GitHub Actions 수동 디스패치 실행 (`environment: npm`에 `NPM_TOKEN` 등록 완료):
     ```bash
     gh workflow run release.yml -R blueheart0/date-time-picker --ref master -f publish=true
     ```
8. **버전 변경 시 공개 자료 동기화**: 버전을 올릴 때마다 커밋과 배포 전에 공개 문서와 예제 전체, Storybook MDX·스토리, GitHub Pages 데모·문서, shadcn 레지스트리 원본·생성물, 한·영 CHANGELOG를 점검하고 해당 버전의 실제 동작과 일치하도록 갱신합니다.
