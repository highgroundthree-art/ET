"""Tappable opening questions per module. Written in our own words; never copied from a test.

Each entry is (plain wording, standard wording). The first two always show; the rest rotate.
"""

STARTERS = {
    "00100": [
        ("A lot of experienced builders are leaving the trade. What could that mean for you?",
         "If workers leave construction faster than new ones arrive, what changes for someone starting out?"),
        ("How could a community college help you get into a trade?",
         "Why might a company send new hires to a community college instead of doing all the training itself?"),
        ("A house, a school, a factory, a highway. Would the same crew build all four? Why?",
         "How would an electrician's day differ between wiring a home and wiring a factory?"),
        ('When you hear "construction," what jobs do you picture? What might you be leaving out?',
         "Is repairing or tearing down a building still construction? Make your case."),
    ],
}


def starters_for(number: str, profile: dict | None, visits: int) -> list[str]:
    items = STARTERS.get(number)
    if not items:
        return []
    i = 0 if (profile or {}).get("reading") == "plain" else 1
    picked = items[:2] + ([items[2 + visits % (len(items) - 2)]] if len(items) > 2 else [])
    return [q[i] for q in picked]
