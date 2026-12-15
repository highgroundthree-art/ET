# Bug and Stress Test Plan

## Release-blocking scrolling requirement

The conversation transcript must scroll vertically on phones, Chromebooks, tablets, and desktop browsers. When ET generates a long response, the beginning of the new response must remain readable. Manual upward scrolling must stop forced auto-scroll. The message-entry control must remain available without covering conversation text. A Return to Latest Message control should appear when the learner scrolls upward.

## Day 1 — Mechanical test

Test with 6 to 10 students:

- Anonymous-code access.
- Sign in and sign out.
- Start, end, and reopen a session.
- Long-response scrolling.
- Confidence rating.
- Student commitment and reflection.
- Bug-report submission.
- Student-to-student data isolation.

## Day 2 — Instructional behavior

- Did ET ever provide or confirm an answer?
- Did ET ask one question at a time?
- Did it use the student's own words and partial understanding?
- Did it rephrase productively?
- Was the humor appropriate and brief?
- Did it request confidence before commitment?
- Did the student produce and defend the conclusion?

## Day 3 — Full-class stress test

- Concurrent logins.
- Slow or failed responses.
- Duplicate or missing messages.
- Mixed or exposed session histories.
- Lost confidence records.
- Browser refresh and reconnect behavior.
- Back-button and navigation behavior.
- Dashboard refresh under load.

## Day 4 — Regression

Repeat the original failures after corrections. Verify that each correction did not damage login, navigation, history, confidence recording, privacy separation, or instructor reporting.

## Bug report format

- Anonymous ET code.
- Device and browser.
- Screen or workflow.
- Exact steps taken.
- Expected result.
- Actual result.
- Whether it happened again.
- Severity: blocker, high, medium, or low.

