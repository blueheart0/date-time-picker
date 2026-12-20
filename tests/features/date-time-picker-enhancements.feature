Feature: DateTimePicker P0 and P1 enhancements

  Scenario: Time constraints disable invalid hours, minutes, and meridiem and clamp on day change
    Given a DateTimePickerPanel with minDate 2026-05-15 14:30 and maxDate 2026-05-20 16:00
    When I inspect meridiem, hour, and minute options and change to the boundary day
    Then invalid time controls are disabled and boundary day selection clamps the time

  Scenario: Continuous 24-hour typing, segment focus navigation, meridiem shortcuts, scroll, and custom AM/PM labels
    Given a TimePickerPanel with scrollIntoView mocked and custom AM/PM labels
    When I type 14 in 24-hour mode, navigate segments with arrow keys, and press a/p keys in 12-hour mode
    Then typing is not overwritten, focus moves between segments, shortcuts switch meridiem, and selected options scroll into view

  Scenario: Quick presets and instant apply mode without confirm actions
    Given a DateTimePicker with presets and needConfirm set to false
    When I open the popover and click a preset button
    Then confirm and cancel buttons are hidden and onChange emits immediately

  Scenario: Form integration attributes, readOnly, and keyboard clear
    Given a clearable DateTimePicker with id, name, required, aria-invalid, and aria-describedby
    When I check the hidden input, press Backspace on the trigger, and test readOnly mode
    Then form attributes are applied, Backspace clears the value, and readOnly blocks opening and clearing
