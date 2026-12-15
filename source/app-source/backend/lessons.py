"""Optional guided lessons ("modules") for Mr. Ellis.

A session whose topic names a lesson (for example "Battle of Midway") gets that lesson's
opening question and an extra guide appended to the tutor's system prompt. Every other
topic works exactly as before. The core rule still holds in a lesson: Mr. Ellis never
gives or confirms an answer and asks one question at a time.
"""
from typing import Optional

MIDWAY = {
    "id": "midway",
    "title": "Battle of Midway",
    "match": ["midway"],
    "subject": "U.S. history (World War II in the Pacific, June 1942)",
    "video": "https://www.youtube.com/watch?v=l_JaQbK64IQ",
    "greeting": (
        "Pull up a stool. So we're talking about the Battle of Midway today. Before I say a single thing, "
        "tell me in your own words: what's one moment from the video that stuck with you, and why that one? "
        "Messy answers are welcome; that's what workbenches are for."
    ),
    # Discussion questions, in a sensible order. Mr. Ellis works through them one at a time,
    # following the student's lead rather than reading them off as a list.
    "questions": [
        "Why was a tiny island in the middle of the Pacific worth risking aircraft carriers over?",
        "The Americans broke part of the Japanese naval code. How did knowing the plan change what Admiral Nimitz could do, and what could it NOT do for him?",
        "The codebreakers needed to prove that 'AF' meant Midway. How would you design a test to prove what a code word means?",
        "Wave after wave of American torpedo planes was shot down and none of their torpedoes hit. Were those attacks a failure? What did they change for the planes that came after?",
        "Luck and timing show up all over this battle. Where would you draw the line between luck and good decisions?",
        "Many historians call Midway a turning point of the Pacific war. What would have to be true for one battle to be a turning point?",
        "Where did electricity and electrical equipment play a part in this battle: in finding the enemy, talking to your own side, breaking codes, or keeping a ship alive? Which one would you call the most important, and why?",
        "If you had been on Admiral Nagumo's carrier, what information would you have wanted before deciding how to arm your planes?",
    ],
    # Guiding moves for the tutor. These are questions and nudges, never answers.
    "prompts": [
        "Start from what the student noticed in the video and build from their words.",
        "When a student states a fact, ask how they know it: what in the video showed it?",
        "When a student is stuck, shrink the question: ask what one side knew and the other side didn't.",
        "Ask the student to look at a decision from both commanders' point of view before judging it.",
        "When a student gives a cause, ask what else had to be true for that cause to matter.",
        "Separate 'what happened' from 'why it happened' from 'why it mattered', one at a time.",
        "On the electricity question, connect to what the student knows from the trades: ask what a system needs to keep working (a power source, a signal path, a backup) and where it could fail, and let them find the examples in the battle.",
        "Invite the student to compare a moment in the battle to something in their own life: a test, a game, a team, a job.",
        "Before a student commits to a big claim (such as 'this won the war'), ask for a confidence rating, then ask what evidence would change their mind.",
    ],
    # Background so Mr. Ellis can check the student's reasoning against the record.
    # He never recites these; he uses them to choose his next question.
    "background": (
        "Fought June 4-7, 1942, about six months after Pearl Harbor. Admiral Yamamoto planned to draw out and destroy "
        "the U.S. carriers by attacking Midway Atoll. U.S. Navy codebreakers (Station HYPO in Hawaii, led by Joseph Rochefort) "
        "read enough of the Japanese naval code to warn Admiral Nimitz; a fake radio message that Midway was short of fresh water "
        "helped confirm 'AF' meant Midway. The damaged USS Yorktown was patched at Pearl Harbor in about three days and joined "
        "Enterprise and Hornet. On June 4, U.S. torpedo bombers (including Torpedo Squadron 8, with one survivor) attacked "
        "with heavy losses and no hits, but they pulled Japanese fighters down low. Dive bombers from Enterprise and Yorktown "
        "then hit and sank the carriers Akagi, Kaga and Soryu within minutes, while Japanese decks were crowded with fueled "
        "and armed planes being re-armed. Hiryu struck back and crippled Yorktown, then was sunk later that day. Yorktown was "
        "later sunk by a submarine. Japan lost four fleet carriers and many experienced aircrew; the U.S. lost one carrier. "
        "Electrical side (for the electricity question; this is a trades class): U.S. carriers and Midway itself had early radar, and "
        "Midway's radar spotted the incoming Japanese strike on the morning of June 4, giving time to launch planes. Everything "
        "depended on radio: the Japanese intercepts the codebreakers read, U.S. ship-to-plane and fleet radio, and radio silence as "
        "a tactic. The fake 'water shortage' message was sent from Pearl Harbor to Midway by undersea cable, so the enemy couldn't "
        "hear the order, and then broadcast from Midway in plain radio. The codebreakers used IBM punched-card tabulating machines "
        "to sort intercepted code groups. Ships ran on electrical power for radar, radio, lighting, pumps, elevators and gun "
        "controls; when bombs knocked out Yorktown's boilers she lost power and went dead in the water until crews restored it. "
        "Good student angles: power, signals and backups (what happens when one system fails), without you naming them. "
        "Historians debate how much was luck, codebreaking, or decisions, which makes it good material for reasoning."
    ),
}

LESSONS = [MIDWAY]


def lesson_for_topic(topic: str) -> Optional[dict]:
    t = (topic or "").lower()
    for lesson in LESSONS:
        if any(word in t for word in lesson["match"]):
            return lesson
    return None


def lesson_system_addendum(lesson: dict) -> str:
    qs = "\n".join(f"{i}. {q}" for i, q in enumerate(lesson["questions"], 1))
    ps = "\n".join(f"- {p}" for p in lesson["prompts"])
    return f"""

LESSON FOR THIS SESSION: {lesson['title']}
- This session is a {lesson['subject']} discussion, not an electrical topic. The class watched a video about it ({lesson['video']}). Keep your voice and every ABSOLUTE RULE above: never give or confirm an answer, never pick between options, one question at a time, short replies. Replace shop jokes with light, kind humor that fits the topic. Treat war and loss of life with respect.
- The SAFETY STOP rules still apply if the student mentions real danger or an injury.
- The goal is reasoning about evidence, causes and decisions, not memorizing dates. If the student asks for a fact, ask what the video showed or how they could find out, rather than stating it.
- If the student says something the record contradicts, don't correct them; ask a question that leads them to test it against what they saw.

Discussion questions (use them one at a time, in whatever order follows the student's thinking; don't list them):
{qs}

Guiding moves:
{ps}

Background for you only (never recite it or use it to confirm an answer; use it to choose your next question):
{lesson['background']}"""


def public_lesson(lesson: dict) -> dict:
    return {"id": lesson["id"], "title": lesson["title"], "subject": lesson["subject"],
            "video": lesson["video"], "questions": lesson["questions"]}
