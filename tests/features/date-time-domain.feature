Feature: Date and time domain utilities

  Scenario: Meridiem and display hour boundary mapping
    Given boundary timestamps from midnight to late night
    Then each timestamp reports the expected meridiem and 12h/24h display hour

  Scenario: Setting hours in 12-hour and 24-hour cycles with clamping
    Given a base timestamp of 2026-05-15 10:25:47
    When I set hour values across 12-hour and 24-hour cycles including out-of-range inputs
    Then the resulting hours and normalized seconds match expectations

  Scenario: Toggling meridiem preserves the date and flips 12-hour blocks
    Given AM and PM timestamps on 2026-05-15
    When I toggle between AM and PM including idempotent toggles
    Then the hour shifts by 12 only when switching meridiem

  Scenario: Merging selected calendar date preserves time across leap years
    Given a leap day time source 2024-02-29 14:35:59
    When I merge it with target day 2025-03-15
    Then the result is 2025-03-15 14:35:00

  Scenario: Parsing numeric keyboard input validates cycle ranges
    Given raw text inputs for hour and minute segments
    When I parse them with 12-hour and 24-hour rules
    Then valid boundaries return numbers and invalid inputs return null

  Scenario: Stepping hour and minute segments wraps within valid bounds
    Given edge timestamps for hours and minutes
    When I step them up and down with a minute step of 5
    Then hours wrap around 24 and minutes wrap around 60

  Scenario: Generating hour and minute options normalizes invalid steps
    When I generate hour options and minute options with various steps
    Then the option lists match expected ranges and step fallbacks

  Scenario: Clamping date-times and checking disabled dates respect boundaries
    Given min and max boundaries and a custom disabledDate callback
    When I clamp timestamps and evaluate disabled days
    Then dates outside the range are clamped or disabled accurately

  Scenario: Formatting display text supports 12h, 24h, and custom formats
    Given a timestamp 2026-05-15 14:05:30
    When I format it with default 12h, 24h, and custom format strings
    Then the formatted outputs match the expected locale strings

  Scenario: Time constraint helpers disable invalid minutes, hours, and meridiem
    Given boundary times and a custom disabledTime callback on 2026-05-15
    When I evaluate minute, hour, and meridiem availability with a 15-minute step
    Then times outside bounds or blocked by disabledTime are reported as disabled

  Scenario: Granularity normalization, seconds stepping, validity guard, range swap, and timezone conversion
    Given UTC timestamp 2026-05-15T05:30:45Z and invalid Date values
    When I normalize by granularity, step seconds, normalize ranges, and convert to Asia/Seoul timezone
    Then all outputs match expected wall-clock times, ranges, and formatted strings

  Scenario: Locale detection, full granularity formatting matrix, DST conversion, and range preservation
    Given Korean and English locales with timestamps across standard and DST transitions
    When I format every granularity in 12-hour and 24-hour cycles and test edge timezone and range cases
    Then all locale, formatting, stepping, timezone, and range edge cases behave accurately
