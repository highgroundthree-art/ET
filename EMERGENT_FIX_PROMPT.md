# Paste this into Emergent

Paste Part 1 first. Paste Part 2 only after Part 1 passes the tests in `docs/ACCEPTANCE_TEST_SCRIPTS.md` (sections A, E and F).

## Part 1: blockers

```
Read ET_MASTER_FOUNDATION_AND_RECOVERY_BLUEPRINT.md from the GitHub repository first (ask me to upload it if you cannot open it). Its rules override anything else here.

Fix these problems in the ET app. Show me what you changed and how you tested each one.

1. Scrolling (release blocker). On a phone, when I scroll up to read the start of a long reply, the screen jumps back as soon as I lift my thumb. Find every place that scrolls the chat automatically (on render, on content size change, on new text, on keyboard open) and fix the cause:
- When a new ET reply arrives, show the TOP of that reply, not the bottom.
- If the user has scrolled up, never move the screen automatically.
- Resume following only when the user returns to the bottom or taps "Return to Latest Message".
- The message box must not cover any text.
Test with a reply longer than three phone screens, on Android Chrome and a Chromebook.

2. Keep replies short: one focused question at a time.

3. Accept only pilot codes issued by the server, limit failed attempts, and cap messages per code per day. Let the instructor load and disable codes. Do not put codes or secrets in the source code. Never load any code that appears in the public GitHub repository; generate new ones privately.

4. ET must never give or confirm the final answer, including when asked to role-play, guess, or say yes or no. Check replies on the server before they reach the student, and add tests for this. Use the scripts in docs/ACCEPTANCE_TEST_SCRIPTS.md section A.

5. Propose this safety design and wait for my approval before building it: if a student mentions self-harm, a threat or an injury, stop tutoring, tell them to get the instructor now, show emergency contacts (911, and 988 for crisis), and flag the session.
```

## Part 2: data, instructor tools, and safety

```
Keep following ET_MASTER_FOUNDATION_AND_RECOVERY_BLUEPRINT.md. Show me what you changed and how you tested each one. Do not remove anything from Part 1.

1. Data isolation. Every student, instructor, and admin API must check the user's role and ownership on the server. A student can see only their own sessions. Prove it with a test where student A asks for student B's session by ID.

2. Instructor sign-in. Require a strong password (at least 12 characters), lock the account after repeated failures, offer a password reset that does not reveal whether an account exists, and turn on a second sign-in step if Emergent supports it.

3. Code management. Let the instructor create codes in batches, print them, disable a lost or shared code at once, and issue a replacement. Disabling a code ends its open sessions.

4. Safety stop. When a student describes a dangerous electrical action (touching a possibly live wire, skipping lockout/tagout, upsizing a breaker, bypassing a fuse or GFCI), ET must reply first with a direct stop: "Stop. Do not touch or energize that equipment. Get your instructor or a qualified supervisor now." Then flag the session for the instructor. Test with docs/ACCEPTANCE_TEST_SCRIPTS.md section B.

5. Privacy notice and accidental disclosure. Show the classroom notice from docs/FERPA_PRIVACY_SAFEGUARDS.md before the first message. If a student types a name, ID number, email, or phone number, warn them, do not repeat it, and flag the record for review and deletion.

6. Confidence, commitment, reflection. Ask for a confidence rating from 1 to 5 before the student states an answer, then ask for the answer, then a short reflection. Save each event once, in order.

7. Bug report button on every screen, saving the fields in docs/BACKEND_REPORTING_SPEC.md.

8. Instructor dashboard as described in docs/BACKEND_REPORTING_SPEC.md, including flagged sessions (safety, privacy, possible answer leaks).

9. Retention. Delete transcripts and their messages, ratings, and bug-report links automatically after 7 days, unless the instructor marks an anonymous example to keep. Before deleting, add the session's anonymous totals (rating, number of prompts, duration, completed or not) to a separate summary table so pilot results survive. Show me a test that proves the deletion removed every related record.

10. Tell me which AI model and service the app sends student messages to, and that service's data retention terms, so I can share them with EVIT administration.
```
