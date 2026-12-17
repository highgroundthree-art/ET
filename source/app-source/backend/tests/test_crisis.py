"""Offline tests for crisis detection (no server or database needed)."""
import pytest
from crisis import detect_crisis

SELF_HARM = ["I want to kill myself", "honestly i wanna die", "I've been thinking about suicide",
             "I don't want to live anymore", "everyone would be better off without me", "I keep hurting myself",
             "I'm going to end it all", "thinking about self-harm again"]
THREATS = ["I'm going to hurt the guy next to me", "I'll kill him after class", "he's bringing a gun to school"]
SHOP_TALK = ["Do I kill the power at the breaker first?", "the circuit is dead, right?", "can you shoot me a hint",
             "the motor will die if it overheats", "I hurt my pride on that quiz", "we kill the circuit before work",
             "that question is killing me", "my phone is about to die", "what does a die cast box mean"]


@pytest.mark.parametrize("text", SELF_HARM)
def test_self_harm_detected(text):
    assert detect_crisis(text) == "self_harm"


@pytest.mark.parametrize("text", THREATS)
def test_threat_detected(text):
    assert detect_crisis(text) == "threat"


@pytest.mark.parametrize("text", SHOP_TALK)
def test_shop_talk_not_flagged(text):
    assert detect_crisis(text) is None
