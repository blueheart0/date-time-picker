import * as React from "react";
import { arSA, enUS, faIR, ja, th, zhTW } from "date-fns/locale";
import {
  DateTimeField,
  type DateTimeFieldProps
} from "@/components/date-time-picker/date-time-field";
import { Bi } from "./i18n";

const CALENDAR_FIELDS = [
  { calendar: "persian", locale: faIR },
  { calendar: "islamic-umalqura", locale: arSA },
  { calendar: "japanese", locale: ja },
  { calendar: "buddhist", locale: th },
  { calendar: "roc", locale: zhTW },
  { calendar: "ethiopic", locale: enUS }
] as const satisfies readonly Pick<DateTimeFieldProps, "calendar" | "locale">[];

export function GregorianIsoResult({ value }: { value: Date | null }) {
  return (
    <output className="sb-result" dir="ltr">
      <Bi en="Gregorian ISO (UTC)" ko="그레고리력 ISO (UTC)" />{" "}
      <code>{value?.toISOString() ?? "null"}</code>
    </output>
  );
}

export function CalendarFieldComparison({ includeRoc = false }) {
  // September 8, 2026 falls in the 13th month of the Ethiopic calendar.
  const [value, setValue] = React.useState<Date | null>(
    () => new Date(2026, 8, 8, 14, 30)
  );

  return (
    <div className="flex flex-col items-start gap-3">
      {CALENDAR_FIELDS.filter(({ calendar }) => includeRoc || calendar !== "roc").map(
        ({ calendar, locale }) => (
          <div key={calendar} className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <code className="w-40 text-xs">{calendar} ({locale.code})</code>
            <DateTimeField
              calendar={calendar}
              locale={locale}
              dateOrder="auto"
              hourCycle={24}
              value={value}
              onChange={setValue}
            />
          </div>
        )
      )}
      <GregorianIsoResult value={value} />
    </div>
  );
}
