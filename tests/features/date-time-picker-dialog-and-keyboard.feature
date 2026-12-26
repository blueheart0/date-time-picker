Feature: DateTimePicker dialog mode, keyboard input, and customization

  Scenario: Dialog mode opens via trigger and supports clearable state
    Given a clearable dialog DateTimePicker with initial value 2026-05-15 10:30
    When I open the dialog, select day 18, confirm, and clear
    Then dialog commits 2026-05-18 10:30, closes, and emits null on clear

  Scenario: Externally controlled dialog with hideTrigger
    Given a dialog DateTimePicker with hideTrigger and open set to true
    When I click cancel inside the modal
    Then no trigger is rendered, onOpenChange receives false, and onClose waits for the parent

  Scenario: 24-hour cycle keyboard direct input, arrow stepping, and invalid blur restore
    Given an inline DateTimePickerPanel in 24-hour mode with value 2026-05-15 23:55 and minuteStep 5
    When I type valid times, press arrow keys, and blur invalid values
    Then AM/PM toggle stays hidden and inputs update, step, and restore accurately

  Scenario: Custom DayButton slot and disabled picker state
    Given a DateTimePicker with a custom DayButton slot and disabled trigger variant
    When I check the disabled trigger and click custom day 12
    Then the disabled trigger blocks clicks and custom DayButton updates the date

  Scenario: PM to AM switch, prop sync, hidden footer, and custom labels
    Given a DateTimePickerPanel with PM value 2026-05-15 15:30 and custom labels
    When I switch to AM, rerender with a new value, and toggle showFooter off
    Then AM switches to 03:30, external value syncs, footer hides, and labels apply

  Scenario: Theme, density, style, classNames forwarding and automatic English defaults
    Given a DateTimePicker configured with emerald theme, compact density, inline variables, classNames, and enUS locale
    When I open the popover overlay
    Then theme classes, styles, slot classNames apply to both trigger and portal with pure English labels
