export const dateTimePickerStyles = {
  triggerWrapper: "relative inline-flex w-full max-w-xs items-center",
  triggerButton:
    "w-full justify-start gap-2 pr-9 text-left font-normal tabular-nums",
  triggerPlaceholder: "text-muted-foreground",
  clearButton:
    "absolute right-1.5 inline-flex size-6 cursor-pointer items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
  popoverContent: "w-auto p-0 overflow-hidden",
  dialogContent: "w-fit max-w-[calc(100vw-2rem)] gap-0 p-0 sm:max-w-fit",
  panelRoot:
    "flex flex-col overflow-hidden rounded-lg bg-popover text-popover-foreground",
  panelHeader:
    "flex items-center justify-between gap-3 border-b bg-primary px-4 py-3 text-primary-foreground",
  panelHeaderLabel: "text-xs font-medium opacity-80",
  panelHeaderValue: "text-sm font-semibold tabular-nums",
  panelBody: "flex flex-col divide-y sm:flex-row sm:divide-x sm:divide-y-0",
  calendarWrapper: "flex items-center justify-center p-1",
  panelFooter:
    "flex items-center justify-between gap-2 border-t bg-muted/30 px-3 py-2.5",
  footerActions: "flex items-center gap-2",
  timePanelRoot:
    "flex w-full flex-col justify-between gap-3 p-3 sm:w-[228px]",
  timeInputsSection: "flex flex-col gap-2",
  timeInputsRow: "flex items-center justify-center gap-1.5",
  timeSegmentGroup: "flex flex-col items-center gap-1",
  timeSegmentLabel: "text-[11px] font-medium text-muted-foreground",
  timeInput:
    "h-10 w-14 text-center text-lg font-semibold tabular-nums px-1",
  timeColon:
    "mt-4 select-none text-lg font-bold text-muted-foreground",
  meridiemGroup: "grid w-full grid-cols-2 gap-1 rounded-md bg-muted p-1",
  meridiemItem: "h-8 w-full text-xs font-semibold",
  timeColumnsWrapper: "grid grid-cols-2 gap-2",
  timeColumn: "flex flex-col gap-1",
  timeColumnHeader:
    "text-center text-[11px] font-medium text-muted-foreground",
  timeScrollArea: "h-[184px] rounded-md border bg-background",
  timeList: "flex flex-col gap-0.5 p-1",
  timeOptionButton:
    "h-8 w-full justify-center px-2 text-xs font-medium tabular-nums"
} as const;
