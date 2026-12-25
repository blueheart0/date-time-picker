import type { Locale } from "date-fns";
import { cn } from "@/lib/utils";

export type DateTimePickerTheme =
  | "neutral"
  | "ocean"
  | "emerald"
  | "amber"
  | "rose"
  | "violet"
  | "teal"
  | "slate"
  | "sunset"
  | "midnight";

export type DateTimePickerDensity = "default" | "compact";
export type DateTimePickerVariant =
  | "default"
  | "minimal"
  | "soft"
  | "outline"
  | "glass";
export type DateTimePickerHeaderVariant = "solid" | "subtle" | "none";
export type DateTimePickerDayShape = "rounded" | "circle" | "square";
export type DateTimePickerSize = "sm" | "md" | "lg";
export type DateTimePickerRadius = "none" | "sm" | "md" | "lg" | "xl";
export type DateTimePickerOrientation = "horizontal" | "vertical";
export type DateTimePickerMotion = "default" | "spring" | "subtle" | "none";

export interface DateTimePickerDesignProps {
  theme?: DateTimePickerTheme;
  density?: DateTimePickerDensity;
  variant?: DateTimePickerVariant;
  headerVariant?: DateTimePickerHeaderVariant;
  dayShape?: DateTimePickerDayShape;
  size?: DateTimePickerSize;
  radius?: DateTimePickerRadius;
  orientation?: DateTimePickerOrientation;
  motion?: DateTimePickerMotion;
}

export interface DateTimePickerClassNames {
  root?: string;
  trigger?: string;
  triggerIcon?: string;
  clearButton?: string;
  content?: string;
  panel?: string;
  header?: string;
  headerLabel?: string;
  headerValue?: string;
  calendar?: string;
  timePanel?: string;
  timeInput?: string;
  meridiemGroup?: string;
  meridiemButton?: string;
  timeOption?: string;
  presets?: string;
  presetButton?: string;
  footer?: string;
  nowButton?: string;
  cancelButton?: string;
  confirmButton?: string;
}

export const dtpThemeClassMap: Record<DateTimePickerTheme, string> = {
  neutral: "dtp-theme-neutral",
  ocean: "dtp-theme-ocean",
  emerald: "dtp-theme-emerald",
  amber: "dtp-theme-amber",
  rose: "dtp-theme-rose",
  violet: "dtp-theme-violet",
  teal: "dtp-theme-teal",
  slate: "dtp-theme-slate",
  sunset: "dtp-theme-sunset",
  midnight: "dtp-theme-midnight"
};

export const dtpDensityClassMap: Record<DateTimePickerDensity, string> = {
  default: "",
  compact: "dtp-density-compact"
};

export const dtpVariantClassMap: Record<DateTimePickerVariant, string> = {
  default: "dtp-variant-default",
  minimal: "dtp-variant-minimal",
  soft: "dtp-variant-soft",
  outline: "dtp-variant-outline",
  glass: "dtp-variant-glass"
};

export const dtpHeaderVariantClassMap: Record<
  DateTimePickerHeaderVariant,
  string
> = {
  solid: "",
  subtle: "dtp-header-subtle",
  none: "dtp-header-none"
};

export const dtpDayShapeClassMap: Record<DateTimePickerDayShape, string> = {
  rounded: "",
  circle: "dtp-day-shape-circle",
  square: "dtp-day-shape-square"
};

export const dtpSizeClassMap: Record<DateTimePickerSize, string> = {
  sm: "dtp-size-sm",
  md: "",
  lg: "dtp-size-lg"
};

export const dtpRadiusClassMap: Record<DateTimePickerRadius, string> = {
  none: "dtp-radius-none",
  sm: "dtp-radius-sm",
  md: "dtp-radius-md",
  lg: "dtp-radius-lg",
  xl: "dtp-radius-xl"
};

export const dtpMotionClassMap: Record<DateTimePickerMotion, string> = {
  default: "",
  spring: "dtp-motion-spring",
  subtle: "dtp-motion-subtle",
  none: "dtp-motion-none"
};

export function resolveDesignClasses(props: DateTimePickerDesignProps): string {
  return cn(
    props.theme ? dtpThemeClassMap[props.theme] : undefined,
    props.density ? dtpDensityClassMap[props.density] : undefined,
    props.variant ? dtpVariantClassMap[props.variant] : undefined,
    props.headerVariant
      ? dtpHeaderVariantClassMap[props.headerVariant]
      : undefined,
    props.dayShape ? dtpDayShapeClassMap[props.dayShape] : undefined,
    props.size ? dtpSizeClassMap[props.size] : undefined,
    props.radius ? dtpRadiusClassMap[props.radius] : undefined,
    props.motion ? dtpMotionClassMap[props.motion] : undefined
  );
}

export function resolveDesignDataAttrs(props: DateTimePickerDesignProps) {
  return {
    "data-theme": props.theme,
    "data-density": props.density,
    "data-variant": props.variant,
    "data-header-variant": props.headerVariant,
    "data-day-shape": props.dayShape,
    "data-size": props.size,
    "data-radius": props.radius,
    "data-orientation": props.orientation,
    "data-motion": props.motion
  };
}

export interface ResolvedDefaultLabels {
  placeholder: string;
  rangePlaceholder: string;
  rangeStart: string;
  rangeEnd: string;
  selected: string;
  hour: string;
  minute: string;
  second: string;
  meridiem: string;
  listSuffix: string;
  now: string;
  cancel: string;
  confirm: string;
  clear: string;
  openPicker: string;
  dialogTitle: string;
  dialogDescription: string;
  year: string;
  month: string;
  day: string;
  am: string;
  pm: string;
  rangeSeparator: string;
  close: string;
}

export const KO_DEFAULT_LABELS: ResolvedDefaultLabels = {
  placeholder: "날짜와 시간을 선택하세요",
  rangePlaceholder: "시작과 종료 일시를 선택하세요",
  rangeStart: "시작",
  rangeEnd: "종료",
  selected: "선택 일시",
  hour: "시",
  minute: "분",
  second: "초",
  meridiem: "오전/오후",
  listSuffix: "목록",
  now: "현재",
  cancel: "취소",
  confirm: "확인",
  clear: "선택 초기화",
  openPicker: "달력 열기",
  dialogTitle: "날짜 및 시간 선택",
  dialogDescription:
    "달력에서 날짜를 고르고 시간과 분을 선택한 뒤 확인 버튼을 누르세요.",
  year: "년",
  month: "월",
  day: "일",
  am: "AM",
  pm: "PM",
  rangeSeparator: " → ",
  close: "닫기"
};

export const EN_DEFAULT_LABELS: ResolvedDefaultLabels = {
  placeholder: "Select date and time",
  rangePlaceholder: "Select date and time range",
  rangeStart: "Start",
  rangeEnd: "End",
  selected: "Selected",
  hour: "Hour",
  minute: "Min",
  second: "Sec",
  meridiem: "AM/PM",
  listSuffix: "list",
  now: "Now",
  cancel: "Cancel",
  confirm: "Confirm",
  clear: "Clear selection",
  openPicker: "Open calendar",
  dialogTitle: "Select date and time",
  dialogDescription:
    "Choose a date from the calendar, set hours and minutes, and confirm.",
  year: "Year",
  month: "Month",
  day: "Day",
  am: "AM",
  pm: "PM",
  rangeSeparator: " → ",
  close: "Close"
};

type LabelTuple = [
  placeholder: string,
  rangePlaceholder: string,
  rangeStart: string,
  rangeEnd: string,
  selected: string,
  hour: string,
  minute: string,
  second: string,
  meridiem: string,
  listSuffix: string,
  now: string,
  cancel: string,
  confirm: string,
  clear: string,
  openPicker: string,
  dialogTitle: string,
  dialogDescription: string,
  year: string,
  month: string,
  day: string,
  close: string
];

function defineLabels(
  values: LabelTuple,
  am = "AM",
  pm = "PM"
): ResolvedDefaultLabels {
  const [
    placeholder,
    rangePlaceholder,
    rangeStart,
    rangeEnd,
    selected,
    hour,
    minute,
    second,
    meridiem,
    listSuffix,
    now,
    cancel,
    confirm,
    clear,
    openPicker,
    dialogTitle,
    dialogDescription,
    year,
    month,
    day,
    close
  ] = values;
  return {
    placeholder,
    rangePlaceholder,
    rangeStart,
    rangeEnd,
    selected,
    hour,
    minute,
    second,
    meridiem,
    listSuffix,
    now,
    cancel,
    confirm,
    clear,
    openPicker,
    dialogTitle,
    dialogDescription,
    year,
    month,
    day,
    am,
    pm,
    rangeSeparator: " → ",
    close
  };
}

const ZH_CN_LABELS = defineLabels([
  "请选择日期和时间",
  "请选择开始和结束时间",
  "开始",
  "结束",
  "已选时间",
  "时",
  "分",
  "秒",
  "上午/下午",
  "列表",
  "现在",
  "取消",
  "确定",
  "清除选择",
  "打开日历",
  "选择日期和时间",
  "在日历中选择日期，设置小时和分钟后点击确定。",
  "年",
  "月",
  "日",
  "关闭"
]);

const ZH_TW_LABELS = defineLabels([
  "請選擇日期和時間",
  "請選擇開始和結束時間",
  "開始",
  "結束",
  "已選時間",
  "時",
  "分",
  "秒",
  "上午/下午",
  "清單",
  "現在",
  "取消",
  "確定",
  "清除選取",
  "開啟日曆",
  "選擇日期和時間",
  "在日曆中選擇日期，設定小時和分鐘後按確定。",
  "年",
  "月",
  "日",
  "關閉"
]);

export const DEFAULT_LOCALE_LABELS: Readonly<
  Record<string, ResolvedDefaultLabels>
> = {
  ko: KO_DEFAULT_LABELS,
  en: EN_DEFAULT_LABELS,
  ja: defineLabels([
    "日付と時刻を選択してください",
    "開始と終了の日時を選択してください",
    "開始",
    "終了",
    "選択日時",
    "時",
    "分",
    "秒",
    "午前/午後",
    "一覧",
    "現在",
    "キャンセル",
    "決定",
    "選択をクリア",
    "カレンダーを開く",
    "日付と時刻の選択",
    "カレンダーから日付を選び、時と分を設定して決定を押してください。",
    "年",
    "月",
    "日",
    "閉じる"
  ]),
  zh: ZH_CN_LABELS,
  "zh-cn": ZH_CN_LABELS,
  "zh-tw": ZH_TW_LABELS,
  "zh-hk": ZH_TW_LABELS,
  es: defineLabels([
    "Selecciona fecha y hora",
    "Selecciona el rango de fecha y hora",
    "Inicio",
    "Fin",
    "Seleccionado",
    "Hora",
    "Min",
    "Seg",
    "a. m./p. m.",
    "lista",
    "Ahora",
    "Cancelar",
    "Confirmar",
    "Borrar selección",
    "Abrir calendario",
    "Seleccionar fecha y hora",
    "Elige una fecha en el calendario, ajusta la hora y los minutos y confirma.",
    "Año",
    "Mes",
    "Día",
    "Cerrar"
  ]),
  fr: defineLabels([
    "Sélectionnez la date et l’heure",
    "Sélectionnez une période",
    "Début",
    "Fin",
    "Sélection",
    "Heure",
    "Min",
    "Sec",
    "AM/PM",
    "liste",
    "Maintenant",
    "Annuler",
    "Confirmer",
    "Effacer la sélection",
    "Ouvrir le calendrier",
    "Choisir la date et l’heure",
    "Choisissez une date dans le calendrier, réglez l’heure et les minutes, puis confirmez.",
    "Année",
    "Mois",
    "Jour",
    "Fermer"
  ]),
  de: defineLabels([
    "Datum und Uhrzeit wählen",
    "Zeitraum wählen",
    "Beginn",
    "Ende",
    "Ausgewählt",
    "Stunde",
    "Min",
    "Sek",
    "AM/PM",
    "Liste",
    "Jetzt",
    "Abbrechen",
    "Bestätigen",
    "Auswahl löschen",
    "Kalender öffnen",
    "Datum und Uhrzeit wählen",
    "Wählen Sie ein Datum im Kalender, stellen Sie Stunden und Minuten ein und bestätigen Sie.",
    "Jahr",
    "Monat",
    "Tag",
    "Schließen"
  ]),
  pt: defineLabels([
    "Selecione data e hora",
    "Selecione o intervalo de data e hora",
    "Início",
    "Fim",
    "Selecionado",
    "Hora",
    "Min",
    "Seg",
    "AM/PM",
    "lista",
    "Agora",
    "Cancelar",
    "Confirmar",
    "Limpar seleção",
    "Abrir calendário",
    "Selecionar data e hora",
    "Escolha uma data no calendário, defina a hora e os minutos e confirme.",
    "Ano",
    "Mês",
    "Dia",
    "Fechar"
  ]),
  it: defineLabels([
    "Seleziona data e ora",
    "Seleziona l’intervallo di data e ora",
    "Inizio",
    "Fine",
    "Selezionato",
    "Ora",
    "Min",
    "Sec",
    "AM/PM",
    "elenco",
    "Adesso",
    "Annulla",
    "Conferma",
    "Cancella selezione",
    "Apri calendario",
    "Seleziona data e ora",
    "Scegli una data dal calendario, imposta ore e minuti e conferma.",
    "Anno",
    "Mese",
    "Giorno",
    "Chiudi"
  ]),
  ru: defineLabels([
    "Выберите дату и время",
    "Выберите период",
    "Начало",
    "Конец",
    "Выбрано",
    "Час",
    "Мин",
    "Сек",
    "AM/PM",
    "список",
    "Сейчас",
    "Отмена",
    "Подтвердить",
    "Очистить выбор",
    "Открыть календарь",
    "Выбор даты и времени",
    "Выберите дату в календаре, задайте часы и минуты и подтвердите.",
    "Год",
    "Месяц",
    "День",
    "Закрыть"
  ]),
  ar: defineLabels(
    [
      "اختر التاريخ والوقت",
      "اختر نطاق التاريخ والوقت",
      "البداية",
      "النهاية",
      "المحدد",
      "ساعة",
      "دقيقة",
      "ثانية",
      "ص/م",
      "قائمة",
      "الآن",
      "إلغاء",
      "تأكيد",
      "مسح التحديد",
      "فتح التقويم",
      "اختيار التاريخ والوقت",
      "اختر تاريخًا من التقويم، ثم حدد الساعة والدقيقة واضغط تأكيد.",
      "السنة",
      "الشهر",
      "اليوم",
      "إغلاق"
    ],
    "ص",
    "م"
  ),
  he: defineLabels([
    "בחרו תאריך ושעה",
    "בחרו טווח תאריכים ושעות",
    "התחלה",
    "סיום",
    "נבחר",
    "שעה",
    "דקה",
    "שנייה",
    "לפנה״צ/אחה״צ",
    "רשימה",
    "עכשיו",
    "ביטול",
    "אישור",
    "ניקוי הבחירה",
    "פתיחת לוח השנה",
    "בחירת תאריך ושעה",
    "בחרו תאריך בלוח השנה, הגדירו שעה ודקות ואשרו.",
    "שנה",
    "חודש",
    "יום",
    "סגירה"
  ]),
  fa: defineLabels(
    [
      "تاریخ و زمان را انتخاب کنید",
      "بازه تاریخ و زمان را انتخاب کنید",
      "شروع",
      "پایان",
      "انتخاب‌شده",
      "ساعت",
      "دقیقه",
      "ثانیه",
      "ق.ظ/ب.ظ",
      "فهرست",
      "اکنون",
      "لغو",
      "تأیید",
      "پاک کردن انتخاب",
      "باز کردن تقویم",
      "انتخاب تاریخ و زمان",
      "تاریخ را از تقویم انتخاب کنید، ساعت و دقیقه را تنظیم و تأیید کنید.",
      "سال",
      "ماه",
      "روز",
      "بستن"
    ],
    "ق.ظ",
    "ب.ظ"
  ),
  th: defineLabels([
    "เลือกวันที่และเวลา",
    "เลือกช่วงวันที่และเวลา",
    "เริ่มต้น",
    "สิ้นสุด",
    "ที่เลือก",
    "ชั่วโมง",
    "นาที",
    "วินาที",
    "AM/PM",
    "รายการ",
    "ตอนนี้",
    "ยกเลิก",
    "ยืนยัน",
    "ล้างการเลือก",
    "เปิดปฏิทิน",
    "เลือกวันที่และเวลา",
    "เลือกวันที่จากปฏิทิน ตั้งชั่วโมงและนาที แล้วกดยืนยัน",
    "ปี",
    "เดือน",
    "วัน",
    "ปิด"
  ]),
  vi: defineLabels(
    [
      "Chọn ngày và giờ",
      "Chọn khoảng ngày và giờ",
      "Bắt đầu",
      "Kết thúc",
      "Đã chọn",
      "Giờ",
      "Phút",
      "Giây",
      "SA/CH",
      "danh sách",
      "Bây giờ",
      "Hủy",
      "Xác nhận",
      "Xóa lựa chọn",
      "Mở lịch",
      "Chọn ngày và giờ",
      "Chọn ngày trên lịch, đặt giờ và phút rồi xác nhận.",
      "Năm",
      "Tháng",
      "Ngày",
      "Đóng"
    ],
    "SA",
    "CH"
  ),
  tr: defineLabels(
    [
      "Tarih ve saat seçin",
      "Tarih ve saat aralığı seçin",
      "Başlangıç",
      "Bitiş",
      "Seçilen",
      "Saat",
      "Dk",
      "Sn",
      "ÖÖ/ÖS",
      "listesi",
      "Şimdi",
      "İptal",
      "Onayla",
      "Seçimi temizle",
      "Takvimi aç",
      "Tarih ve saat seçimi",
      "Takvimden bir tarih seçin, saat ve dakikayı ayarlayıp onaylayın.",
      "Yıl",
      "Ay",
      "Gün",
      "Kapat"
    ],
    "ÖÖ",
    "ÖS"
  ),
  hi: defineLabels([
    "तारीख और समय चुनें",
    "तारीख और समय की सीमा चुनें",
    "आरंभ",
    "समाप्ति",
    "चयनित",
    "घंटा",
    "मिनट",
    "सेकंड",
    "AM/PM",
    "सूची",
    "अभी",
    "रद्द करें",
    "पुष्टि करें",
    "चयन हटाएँ",
    "कैलेंडर खोलें",
    "तारीख और समय चुनें",
    "कैलेंडर से तारीख चुनें, घंटा और मिनट सेट करें और पुष्टि करें।",
    "वर्ष",
    "महीना",
    "दिन",
    "बंद करें"
  ])
};

export function resolveDefaultLabels(locale?: Locale): ResolvedDefaultLabels {
  const tag = (locale?.code ?? "ko").toLowerCase().replace(/_/g, "-");
  const [language] = tag.split("-");
  const alias =
    language === "iw" ? "he" : tag.startsWith("zh-hant") ? "zh-tw" : tag;
  return (
    DEFAULT_LOCALE_LABELS[alias] ??
    DEFAULT_LOCALE_LABELS[language ?? ""] ??
    EN_DEFAULT_LABELS
  );
}

export const dateTimePickerStyles = {
  triggerWrapper:
    "relative inline-flex w-full max-w-[var(--dtp-trigger-width,280px)] items-center",
  rangeTriggerWrapper:
    "relative inline-flex w-full max-w-[var(--dtp-range-trigger-width,420px)] items-center",
  triggerButton:
    "w-full justify-start gap-2 pe-9 text-start font-normal tabular-nums",
  triggerPlaceholder: "text-[var(--dtp-muted-fg,var(--muted-foreground))]",
  clearButton:
    "absolute end-1.5 inline-flex size-6 cursor-pointer items-center justify-center rounded-sm text-[var(--dtp-muted-fg,var(--muted-foreground))] transition-colors hover:bg-[var(--dtp-hover-bg,var(--accent))] hover:text-[var(--dtp-hover-fg,var(--accent-foreground))] focus-visible:ring-2 focus-visible:ring-[var(--dtp-ring,var(--ring))] focus-visible:outline-none",
  editableTriggerWrapper:
    "inline-flex w-full items-center justify-between gap-1 rounded-md border border-[var(--dtp-border,var(--input))] bg-[var(--dtp-surface,var(--background))] px-2 py-1 text-sm shadow-xs focus-within:border-[var(--dtp-ring,var(--ring))] focus-within:ring-[3px] focus-within:ring-[var(--dtp-ring,var(--ring))]/40",
  popoverContent:
    "dtp-overlay w-auto max-h-[var(--radix-popover-content-available-height)] max-w-[var(--radix-popover-content-available-width)] overflow-y-auto overflow-x-hidden p-0",
  dialogContent:
    "dtp-overlay w-fit max-h-[calc(100vh-2rem)] max-w-[calc(100vw-2rem)] overflow-y-auto gap-0 p-0 sm:max-w-fit",
  panelRoot:
    "flex flex-col overflow-hidden rounded-[var(--dtp-radius,var(--radius))] bg-[var(--dtp-surface,var(--popover))] text-[var(--dtp-fg,var(--popover-foreground))]",
  panelHeader:
    "flex items-center justify-between gap-3 border-b bg-[var(--dtp-header-bg,var(--dtp-accent,var(--primary)))] px-4 py-3 text-[var(--dtp-header-fg,var(--dtp-accent-fg,var(--primary-foreground)))]",
  panelHeaderLabel: "text-xs font-medium opacity-80",
  panelHeaderValue: "text-sm font-semibold tabular-nums",
  panelBody: "flex flex-col divide-y sm:flex-row sm:divide-x sm:divide-y-0",
  panelBodyVertical: "flex flex-col divide-y",
  calendarWrapper: "flex items-center justify-center p-1",
  presetsBar:
    "flex flex-wrap items-center gap-1.5 border-t bg-[var(--dtp-muted,var(--muted))]/20 px-3 py-2",
  presetButton: "h-7 px-2.5 text-xs",
  panelFooter:
    "flex items-center justify-between gap-2 border-t bg-[var(--dtp-muted,var(--muted))]/30 px-3 py-2.5",
  footerActions: "flex items-center gap-2",
  timePanelRoot:
    "flex w-full flex-col justify-between gap-3 p-3 sm:w-[228px]",
  timePanelRootWide:
    "flex w-full flex-col justify-between gap-3 p-3 sm:w-[276px]",
  timeInputsSection: "flex flex-col gap-2",
  timeInputsRow: "flex items-center justify-center gap-1.5",
  timeSegmentGroup: "flex flex-col items-center gap-1",
  timeSegmentLabel:
    "text-[11px] font-medium text-[var(--dtp-muted-fg,var(--muted-foreground))]",
  timeInput:
    "h-10 w-14 text-center text-lg font-semibold tabular-nums px-1 border-[var(--dtp-border,var(--border))]",
  timeInputCompact:
    "h-10 w-12 text-center text-base font-semibold tabular-nums px-1 border-[var(--dtp-border,var(--border))]",
  timeColon:
    "mt-4 select-none text-lg font-bold text-[var(--dtp-muted-fg,var(--muted-foreground))]",
  meridiemGroup:
    "relative grid w-full grid-cols-2 gap-1 rounded-md bg-[var(--dtp-muted,var(--muted))] p-1",
  meridiemItem: "h-8 w-full text-xs font-semibold",
  timeColumnsWrapper: "grid grid-cols-2 gap-2",
  timeColumnsWrapper3: "grid grid-cols-3 gap-1.5",
  timeColumn: "flex flex-col gap-1",
  timeColumnHeader:
    "text-center text-[11px] font-medium text-[var(--dtp-muted-fg,var(--muted-foreground))]",
  timeScrollArea:
    "h-[var(--dtp-time-height,13.5rem)] overflow-x-hidden rounded-md border border-[var(--dtp-border,var(--border))] bg-[var(--dtp-bg,var(--background))]",
  timeList: "flex flex-col gap-0.5 p-1",
  timeOptionButton:
    "h-8 w-full justify-center px-2 text-xs font-medium tabular-nums",
  rangeTabs:
    "relative grid grid-cols-2 gap-1 border-b bg-[var(--dtp-muted,var(--muted))]/30 p-1.5",
  rangeTabButton: "h-8 w-full justify-between px-2.5 text-xs font-medium tabular-nums",
  fieldRoot:
    "inline-flex flex-wrap items-center gap-0.5 rounded-md border border-[var(--dtp-border,var(--input))] bg-[var(--dtp-surface,var(--background))] px-2 py-1 text-sm tabular-nums text-[var(--dtp-fg,var(--foreground))] focus-within:border-[var(--dtp-ring,var(--ring))] focus-within:ring-[3px] focus-within:ring-[var(--dtp-ring,var(--ring))]/40",
  fieldSegmentInput:
    "h-6 rounded-sm bg-transparent px-0.5 text-center text-sm font-medium tabular-nums outline-none focus:bg-[var(--dtp-accent,var(--primary))]/15",
  fieldSeparator:
    "select-none text-[var(--dtp-muted-fg,var(--muted-foreground))]"
} as const;
