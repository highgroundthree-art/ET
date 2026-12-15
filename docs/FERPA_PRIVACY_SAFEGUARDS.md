# Student Privacy and FERPA Safeguards

This document is a design checklist, not a legal determination or a claim of compliance.

## Initial anonymous pilot

- Use random ET codes unrelated to personal information.
- Do not use fragments of school IDs, NCCER IDs, birthdays, or emails.
- Do not maintain a code-to-roster mapping during the anonymous pilot.
- Do not collect names, school emails, grades, accommodations, disciplinary information, photographs, or credential numbers.
- Tell students not to enter private information into the conversation.
- Use short data-retention periods and verified deletion.
- Keep the instructor dashboard private and role restricted.
- Discuss aggregate results or anonymous examples.

## Before identified use

Obtain school administration and IT/privacy review before connecting ET to rosters, school accounts, grades, formal student records, or long-term identifiable profiles. Review vendor terms, the data-processing agreement, subprocessors, data locations, retention, deletion, breach notification, parent/student access, redisclosure restrictions, and the school's direct-control requirements.

## Required technical controls

- Encryption in transit.
- Secure password or PIN hashing.
- Server-side authorization on every protected route.
- Rate limiting and session controls.
- Instructor/admin audit logs.
- Data export and deletion tools.
- Separate preview and production data.
- No secret values in source control.
- No use of student content for unrelated purposes.
- A documented response plan for accidental entry of identifying information.

## Classroom notice

Suggested pilot notice:

> ET is being tested as classroom software. Use only your assigned random ET code. Do not enter your name, school ID, NCCER number, email address, photograph, grade, or other personal information. This activity is not graded. Report any problem using the Bug Report button.

