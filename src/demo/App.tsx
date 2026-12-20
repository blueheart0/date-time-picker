import * as React from "react";
import { addDays, format, isWeekend, subDays } from "date-fns";
import { ko } from "date-fns/locale";
import { BookOpenIcon, MoonIcon, SunIcon } from "lucide-react";
import {
  CalendarDayButton,
  DateTimePicker,
  DateTimePickerPanel,
  type HourCycle
} from "@/index";
import { Button } from "@/components/ui/button";

function CustomEventDayButton(
  props: React.ComponentProps<typeof CalendarDayButton>
) {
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

export default function App() {
  const [dark, setDark] = React.useState(false);
  const [popoverValue, setPopoverValue] = React.useState<Date | null>(
    () => new Date(2026, 4, 15, 14, 30, 0, 0)
  );
  const [hourCycle, setHourCycle] = React.useState<HourCycle>(12);
  const [minuteStep, setMinuteStep] = React.useState<number>(5);

  const [dialogValue, setDialogValue] = React.useState<Date | null>(
    () => new Date(2026, 4, 20, 9, 0, 0, 0)
  );
  const [externalModalOpen, setExternalModalOpen] = React.useState(false);

  const [customValue, setCustomValue] = React.useState<Date | null>(
    () => new Date()
  );
  const [inlineValue, setInlineValue] = React.useState<Date>(
    () => new Date(2026, 4, 10, 18, 15, 0, 0)
  );

  React.useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  const minDate = React.useMemo(() => subDays(new Date(), 3), []);
  const maxDate = React.useMemo(() => addDays(new Date(), 30), []);
  const storybookUrl = import.meta.env.DEV
    ? (import.meta.env.VITE_STORYBOOK_URL ?? "http://localhost:6006")
    : `${import.meta.env.BASE_URL}storybook/`;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
          <div>
            <h1 className="text-xl font-semibold tracking-tight">
              DateTimePicker Demo
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              shadcn/ui (new-york) · React 19 · Tailwind CSS v4 ·
              react-day-picker v10 · date-fns v4
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button asChild variant="outline" size="sm">
              <a href={storybookUrl}>
                <BookOpenIcon className="size-4" />
                Storybook
              </a>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setDark(prev => !prev)}
            >
              {dark ? (
                <>
                  <SunIcon className="size-4" />
                  라이트 모드
                </>
              ) : (
                <>
                  <MoonIcon className="size-4" />
                  다크 모드
                </>
              )}
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-5xl gap-6 px-6 py-8 md:grid-cols-2">
        <section className="rounded-xl border bg-card p-6 shadow-xs">
          <h2 className="text-base font-semibold">1. Popover 모드 (기본)</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            트리거 버튼 클릭 시 플로팅 패널이 열리며, 12h/24h 전환·분 간격·초기화
            버튼을 지원합니다.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              variant={hourCycle === 12 ? "default" : "outline"}
              onClick={() => setHourCycle(12)}
            >
              12시간제 (AM/PM)
            </Button>
            <Button
              type="button"
              size="sm"
              variant={hourCycle === 24 ? "default" : "outline"}
              onClick={() => setHourCycle(24)}
            >
              24시간제
            </Button>
            {[1, 5, 15].map(step => (
              <Button
                key={step}
                type="button"
                size="sm"
                variant={minuteStep === step ? "secondary" : "outline"}
                onClick={() => setMinuteStep(step)}
              >
                {step}분 단위
              </Button>
            ))}
          </div>

          <div className="mt-5">
            <DateTimePicker
              value={popoverValue}
              onChange={setPopoverValue}
              hourCycle={hourCycle}
              minuteStep={minuteStep}
              clearable
            />
          </div>

          <p className="mt-4 rounded-md bg-muted px-3 py-2 text-xs font-mono text-muted-foreground">
            선택 값:{" "}
            {popoverValue
              ? format(popoverValue, "yyyy-MM-dd HH:mm", { locale: ko })
              : "null"}
          </p>
        </section>

        <section className="rounded-xl border bg-card p-6 shadow-xs">
          <h2 className="text-base font-semibold">2. Dialog 모달 모드</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            트리거 버튼 오픈 방식과 기존 모달처럼 외부{" "}
            <code className="rounded bg-muted px-1">open</code> 상태로 제어하는
            방식을 모두 지원합니다.
          </p>

          <div className="mt-5 flex flex-col gap-4">
            <DateTimePicker
              mode="dialog"
              value={dialogValue}
              onChange={setDialogValue}
              clearable
            />

            <div className="flex items-center gap-3">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setExternalModalOpen(true)}
              >
                외부 제어 모달 열기
              </Button>
              <DateTimePicker
                mode="dialog"
                hideTrigger
                open={externalModalOpen}
                onOpenChange={setExternalModalOpen}
                value={dialogValue}
                onChange={setDialogValue}
              />
            </div>
          </div>

          <p className="mt-4 rounded-md bg-muted px-3 py-2 text-xs font-mono text-muted-foreground">
            모달 값:{" "}
            {dialogValue
              ? format(dialogValue, "yyyy-MM-dd HH:mm", { locale: ko })
              : "null"}
          </p>
        </section>

        <section className="rounded-xl border bg-card p-6 shadow-xs md:col-span-2">
          <h2 className="text-base font-semibold">
            3. 커스텀 DayButton 슬롯 + 날짜 범위 제한
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            오늘 기준 -3일 ~ +30일 범위만 선택 가능하며 주말은 비활성화되고,
            매월 5일 단위에 이벤트 마커 점을 표시합니다.
          </p>

          <div className="mt-5">
            <DateTimePicker
              value={customValue}
              onChange={setCustomValue}
              minDate={minDate}
              maxDate={maxDate}
              disabledDate={date => isWeekend(date)}
              components={{ DayButton: CustomEventDayButton }}
              minuteStep={10}
              clearable
            />
          </div>
        </section>

        <section className="rounded-xl border bg-card p-6 shadow-xs md:col-span-2">
          <h2 className="text-base font-semibold">
            4. 인라인 DateTimePickerPanel
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            오버레이 없이 화면에 직접 임베딩하여 사용할 수 있습니다.
          </p>

          <div className="mt-5 inline-block max-w-full rounded-lg border shadow-xs">
            <DateTimePickerPanel
              value={inlineValue}
              onChange={setInlineValue}
              onConfirm={setInlineValue}
              onCancel={() => undefined}
              hourCycle={hourCycle}
              minuteStep={minuteStep}
            />
          </div>
        </section>
      </main>
    </div>
  );
}
