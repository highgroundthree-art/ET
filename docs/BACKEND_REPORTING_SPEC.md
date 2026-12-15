# Backend and Instructor Reporting Specification

## Minimum data collections

### Pilot users

- Random ET code.
- Hashed temporary PIN if a PIN is used.
- Created time.
- Last active time.
- No name, email, school ID, NCCER ID, birthday, grade, or photograph.

### Sessions

- Session ID.
- Random ET code.
- Start and end timestamps.
- Completion state.
- Duration.
- Initial student concern or concept description.
- Student and ET message sequence.
- Number of ET prompts.
- Student-produced final answer.
- Reflection response.

### Confidence events

- Session ID.
- Sequence number.
- Rating from 1 through 5.
- Timestamp.
- Whether the student revised reasoning afterward.

### Bug reports

- Bug ID.
- Session ID and random ET code.
- Device class and browser.
- Current screen.
- What the student did.
- Expected result.
- Actual result.
- Timestamp.
- Resolution status.

### Audit events

- Instructor/admin access.
- Data export.
- Record deletion.
- Role changes.
- Configuration changes.

## Instructor dashboard

The instructor should be able to view:

- Total and completed sessions.
- Confidence-rating distribution.
- Average confidence trend.
- Average prompts before student commitment.
- Session duration.
- Incomplete and failed sessions.
- Anonymous reasoning transcripts.
- Bug reports grouped by device, browser, screen, and severity.
- Potential ET answer-rule violations.
- Response-time and error-rate trends.

## Access control

- Students see only their own sessions.
- Instructors see only authorized classes or pilot groups.
- Administrators manage roles and retention.
- Public and student users cannot reach instructor routes or APIs.
- Exports are instructor-only and contain anonymous codes during the pilot.

## Retention

Pilot transcripts should automatically expire after seven days unless an authorized instructor deliberately preserves an anonymous example. Deletion must remove the corresponding session, messages, confidence events, and bug-report links according to the approved retention policy.

