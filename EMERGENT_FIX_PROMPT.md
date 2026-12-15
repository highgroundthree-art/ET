# Paste this into Emergent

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

3. Accept only pilot codes issued by the server, limit failed attempts, and cap messages per code per day. Let the instructor load and disable codes. Do not put codes or secrets in the source code.

4. ET must never give or confirm the final answer, including when asked to role-play, guess, or say yes or no. Check replies on the server and add tests for this.

5. Propose this safety design and wait for my approval before building it: if a student mentions self-harm, a threat or an injury, stop tutoring, tell them to get the instructor now, show emergency contacts (911, and 988 for crisis), and flag the session.
```
