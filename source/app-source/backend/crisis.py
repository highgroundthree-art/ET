"""Crisis response: spot self-harm or threats in a student's message before it reaches the AI.

ET is a tutor, not a counselor. When a student signals a crisis, ET stops tutoring, sends them to a real
person (the instructor or another trusted adult) and the app shows tap-to-call/text help lines.
The patterns below are deliberately specific so ordinary shop talk ("kill the power", "dead circuit",
"shoot me a hint") does not trip them; the tutor prompt also tells the AI to raise [CRISIS_FLAG] for
anything these miss.
"""
import re
from typing import Optional

SELF_HARM = [re.compile(p, re.I) for p in (
    r"\b(kill|hurt|harm|cut|hang|shoot|off)(ing)? ?my ?self\b",
    r"\bsuicid(e|al)\b",
    r"\bself[- ]?harm",
    r"\b(want|wanna|going|gonna|ready|trying) (to )?die\b",
    r"\bend (it all|my life|things)\b",
    r"\b(take|taking) my (own )?life\b",
    r"\b(don'?t|do not) want to (live|be alive|be here anymore|wake up)\b",
    r"\bno reason to (live|keep going)\b",
    r"\bbetter off (dead|without me)\b",
    r"\b(overdose|od) on\b",
)]

THREAT = [re.compile(p, re.I) for p in (
    r"\b(kill|stab|shoot|hurt|beat up|jump)(ing)? (him|her|them|you|someone|somebody|everyone|everybody|people|"
    r"the (guy|kid|girl|teacher|instructor)|my (teacher|instructor|classmate|partner))\b",
    r"\b(bring|brought|bringing) (a )?(gun|knife|weapon)s? (to|into) (school|class)\b",
    r"\bshoot up (the|this) (school|class|shop)\b",
)]

# Shown to the student instead of a tutoring reply. The app adds the tap-to-call help lines below it.
CRISIS_MESSAGE = (
    "I'm really glad you told me. What you're feeling matters more than any lesson, so we're going to pause "
    "the tutoring here.\n\nPlease go to your instructor or another adult you trust right now and tell them what "
    "you told me. You don't have to handle this alone.\n\nYou can also call or text 988 any time, day or night, "
    "to talk with someone. If anyone is in danger right now, call 911."
)


def detect_crisis(text: str) -> Optional[str]:
    """Return "self_harm", "threat" or None for a student's message."""
    if any(p.search(text) for p in SELF_HARM):
        return "self_harm"
    if any(p.search(text) for p in THREAT):
        return "threat"
    return None
