# Progress reports

Reports are computed on the device from the current profile's finished or explicitly ended history. No new tracking, remote endpoint, profile fields or storage migrations are required. The open workout enters the report after it ends. Multiple sessions on the same local start date count separately but contribute at most one active day and one complete day. The current-week goal is the number of scheduled training days.

The current week runs from Saturday to today and compares the corresponding days of the previous week. Earlier calendar weeks use Saturday through Friday. Rolling 4- and 12-week windows end today and compare the immediately preceding 28 or 84 days. Period navigation advances by one window. Select a column to open the calendar at the start of that bucket. The top date strip remains a shortcut to the current week.

A set has a set ordinal. Repetitions and external load use only repetition-based sets. Volume is the sum of recorded kilograms multiplied by completed repetitions, with no bodyweight or equipment assumptions. Session seconds include rest. Timed movements use recorded actual seconds including zero. Missing actual times are excluded. The daily exercise chart shows at most twelve observed training days in chronological order from right to left. The table, best value and first-to-last comparison use the full selection. Historical aliases map to their canonical catalog IDs. Unknown movements retain their IDs.

The UTF-8 CSV includes private workout details, Gregorian dates and a session ordinal within this report. Duration appears once per session. The export excludes profile answers, identity, sync metadata and original import data. It is a report, not a restorable backup.

Run node --test tests/*.test.mjs and node tests/dashboard.cjs after a strict HD build. The browser test covers alternate ranges, exercise tables, the narrow view, CSV output in Chromium and opening the calendar from the chart.
