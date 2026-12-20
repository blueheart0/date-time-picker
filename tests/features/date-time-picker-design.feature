Feature: DateTimePicker design customization system

  Scenario: Composable design props forward to trigger and Radix portal
    Given a DateTimePicker with violet theme, glass variant, subtle header, circle dayShape, lg size, xl radius, and vertical orientation
    When I open the popover overlay
    Then design classes and data attributes apply to both trigger root and portal content

  Scenario: Header variant none hides header and custom slots replace Header, Footer, TriggerIcon, and ClearIcon
    Given a clearable DateTimePicker with custom Header, Footer, TriggerIcon, ClearIcon slots and fine-grained classNames
    When I open the popover
    Then custom slots and classNames are rendered accurately

  Scenario: DateTimeRangePicker exposes range boundary and weekend data attributes
    Given a DateTimeRangePickerPanel with a multi-day range selected
    When I inspect the calendar cells
    Then start, middle, end, and weekend data attributes are present
