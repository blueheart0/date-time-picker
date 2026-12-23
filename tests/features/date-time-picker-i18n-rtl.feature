Feature: DateTimePicker global i18n, calendar systems, and text direction

  Scenario: Arabic and Persian locales switch to RTL automatically
    Given popover DateTimePickers using the arSA and faIR locales
    When I open each picker
    Then every layer is RTL with localized labels and LTR time inputs

  Scenario: An explicit dir prop overrides the locale direction
    Given an enUS picker forced to RTL and an arSA picker forced to LTR
    When I open each overridden picker
    Then every layer follows the dir prop while labels follow the locale

  Scenario: Selecting a day in non-Gregorian calendars emits a JavaScript Date
    Given inline panels for six non-Gregorian calendars
    When I click 2026-05-20 in each panel
    Then onChange receives that date and the preview uses the active calendar

  Scenario: Weekend highlighting follows the locale and the weekendDays prop
    Given panels for arSA, faIR, and a custom Wednesday weekend
    When the calendar renders
    Then only the expected weekdays are marked as weekend

  Scenario: ISO week numbers are rendered in the panel calendar
    Given a panel with showWeekNumber and ISOWeek enabled
    When the May 2026 grid renders
    Then ISO week numbers 18 through 22 are shown and weeks start on Monday

  Scenario: DateTimeField orders and labels segments by locale
    Given DateTimeFields with automatic date order for several locales
    When I inspect the segments and use the arrow keys in an RTL field
    Then segment order, labels, and visual arrow navigation match the locale

  Scenario: Arabic-Indic digits can be typed into time inputs
    Given an arSA TimePickerPanel and DateTimeField starting at 09:00
    When I enter the Arabic-Indic digits for 14 and 30
    Then both controls commit 14:30

  Scenario: Arabic dialogs use a localized close label
    Given an arSA dialog picker and an arSA dialog content with a close button
    When I open each dialog
    Then the close button is named in Arabic and never in Korean

  Scenario: Gregorian Arabic weekday headers are compact
    Given an arEG Gregorian panel
    When the calendar header renders
    Then every weekday header uses the narrow Arabic name

  Scenario: Arabic range picker uses a mirrored separator and RTL overlays
    Given an RTL arSA range picker with the islamic-umalqura calendar
    When I open it as a popover and as a dialog
    Then the separator points left and both overlays are RTL
