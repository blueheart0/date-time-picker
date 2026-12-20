Feature: DateTimePicker v1.2 features

  Scenario: Responsive auto mode switches between popover and dialog via matchMedia
    Given a DateTimePicker with mode set to auto
    When matchMedia reports mobile viewport
    Then opening the picker renders a dialog modal

  Scenario: Granularity day hides time panel and showSeconds renders 3 time columns
    Given DateTimePickerPanel configured with day granularity and showSeconds
    When I inspect the rendered panels and update seconds
    Then day mode hides TimePickerPanel and showSeconds edits seconds accurately

  Scenario: Disable past, Invalid Date guard, and timezone round-trip display
    Given a DateTimePicker with Invalid Date defaultValue and a timezone-configured panel
    When I inspect the placeholder and formatted timezone header
    Then Invalid Date falls back to placeholder and timezone badge is displayed

  Scenario: Inline DateTimeField and editableTrigger keyboard editing
    Given a controlled DateTimeField and editableTrigger DateTimePicker
    When I step segments with arrow keys and type new values
    Then the Date updates cleanly and the calendar trigger opens the popover

  Scenario: DateTimeRangePicker selects range, swaps inverted bounds, and applies presets
    Given a DateTimeRangePicker with inverted initial range and a preset
    When I open it, inspect normalized order, click a preset, and confirm
    Then the range is normalized and committed on confirm
