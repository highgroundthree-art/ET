# ET design review (December 14, 2026)

Scope: the handoff documents and the code-sheet script. The app's own code was not available, so nothing here is a test of the running app.

## Fix before students use it

1. **Public test codes.** The 36 original codes are on a public repository. If the app accepts them, a stranger could sign in and read that code's history. Generate new codes and load them into the app privately.
2. **Scrolling.** A long reply cannot be read from the top. See `EMERGENT_FIX_PROMPT.md`.
3. **Code checking.** The server must accept only codes it has issued, and limit repeated guesses.
4. **Answer rule.** Instructions to the AI alone can be talked around. Add a server-side check of each reply and test with students' likely tricks ("just tell me if it's B").
5. **Safety with anonymous users.** Nothing says what happens if a student types about self-harm, a threat or an injury. Show help contacts, tell students to get the instructor at once, and flag the session.
6. **Cost and abuse.** No limit on messages per code or per day is specified. A public web address could run up AI charges.

## Gaps in the plan

- Transcripts expire after 7 days, which could erase pilot results before they are reviewed. Save anonymous totals (ratings, prompt counts) separately.
- Students can type names into the chat, and that text goes to an outside AI service. Confirm which service it is and how long it keeps data. Tell EVIT administration before the pilot, especially if any students are minors.
- "Dangerous electrical reasoning must be interrupted" has no examples or tests. Write at least ten.
- Instructor login has no rules for password strength, recovery or a second sign-in step.
- A lost or shared code has no replacement or shut-off process.

## When the app code is added

This repository is public. Check for passwords, API keys, database addresses and student data before every push. Anything pushed once should be treated as exposed, even if deleted later.
