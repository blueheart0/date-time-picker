Feature: DateTimePicker popover mode

  Scenario: Opening popover and previewing date, time, and meridiem changes before confirm
    Given a popover DateTimePicker with initial value 2026-05-15 10:30
    When I open it, change date and time, and click confirm
    Then preview updates immediately and onChange commits 2026-05-20 15:45 on confirm

  Scenario: Cancelling edits reverts draft changes and invokes onClose
    Given a popover DateTimePicker with initial value 2026-05-15 10:30
    When I open it, change the hour to 08, cancel, and reopen
    Then onChange is not called, onClose is called once, and 2026-05-15 10:30 is restored

  Scenario: Now button applies clamped nowProvider timestamp
    Given a popover DateTimePicker constrained to 2026-05-10 through 2026-05-20 with nowProvider at 2026-05-25 14:20
    When I open it, click now, and click confirm
    Then onChange receives the clamped date 2026-05-20 14:20

  Scenario: Placeholder and clearable uncontrolled mode behavior
    Given an uncontrolled clearable popover DateTimePicker without an initial value
    When I confirm the default selection and then click clear
    Then placeholder transitions to the selected date and back to placeholder with null emitted
