#!/usr/bin/env python3
"""Generate narrator MP3s with edge-tts en-IN-NeerjaNeural."""
import asyncio
import json
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets" / "audio"
VOICE = "en-IN-NeerjaNeural"

LINES = {
    "title": "Hi! Welcome to the Virtual Electricity Lab. Today you'll help Riya, and pick up four new skills on the way.",
    "story": "Two problems, two days. Let's run five quick experiments and fix them together.",
    "warmup": "Quick warm-up first. You've used cells before, so this is a gentle start.",
    "warmup_ok": "Spot on. That push is exactly what we'll measure today.",
    "warmup_bad": "Not quite. A cell doesn't make light. It gives the push that moves charge. Have another go.",
    "howto": "You can drag a part, or tap it and then tap its slot. The keyboard works too.",
    "exp1_open": "How do I measure what's actually flowing in my wires?",
    "exp1_1": "Every circuit needs a push. That's the battery's job.",
    "exp1_2": "A switch lets us open and close the loop safely.",
    "exp1_3": "The bulb will tell us when current flows.",
    "exp1_4": "The ammeter counts the current flowing, so it has to sit inside the loop.",
    "exp1_5": "A voltmeter compares two points, so it goes across the bulb, not inside the loop.",
    "exp1_6": "Here we go. Those moving dots show the current going round.",
    "exp1_worked": "Let's use those readings. Resistance is voltage divided by current: three divided by point three is ten ohms.",
    "exp2_open": "If I add more cells, will more current flow?",
    "exp2_predict": "Here's your first reading. Have a guess before you touch the dial. Guesses are welcome here.",
    "exp2_30": "Twice the voltage. Look what the current did.",
    "exp2_45": "Last time it doubled. Let's see if the pattern holds!",
    "exp2_60": "One more point, and we'll see the whole picture.",
    "exp2_explain": "A straight line through zero. Voltage and current rise together. That's Ohm's law: V equals I times R.",
    "exp3_open": "Does the wire itself make a difference?",
    "exp3_predict": "Same battery, longer wire. What's your guess?",
    "exp3_w1": "Half a metre, thin. Note the current.",
    "exp3_w2": "A full metre this time.",
    "exp3_w3": "Now a thicker wire, same length.",
    "exp3_w4": "And finally, copper.",
    "exp3_riya": "So the wire itself pushes back on the current. Good to know for my stall!",
    "exp3_explain": "Longer means more resistance, thicker means less, and copper barely resists at all.",
    "exp4_open": "Why are my lights so dim?",
    "exp4_predict": "Same two bulbs, two ways to connect them. Which pair will shine brighter?",
    "exp4_s1": "Spot on! In parallel, each bulb gets the full 3 volts. In series, the two share it.",
    "exp4_s2": "Watch what happens when one bulb goes out.",
    "exp4_s3": "And now the other circuit.",
    "exp4_explain": "In series, one gap breaks the whole loop. In parallel, each bulb has its own path. That's how homes are wired.",
    "exp5_open": "Why does my extension board get warm?",
    "exp5_predict": "This is a pretend home circuit with a 5 amp fuse. Will it cope with a heater too?",
    "exp5_iron": "A thousand watts at 220 volts is about four and a half amps. That's fine.",
    "exp5_heater": "Too much current melted the thin fuse wire. That cut the power before the cables overheated.",
    "exp5_fuse": "Fuses come in sizes. The best one sits just above the normal current.",
    "exp5_safety": "Never open or test mains wiring yourself. Leave that to an electrician.",
    "sum1": "Three lines to remember.",
    "sum2": "Now the wire.",
    "sum3": "Last one. Think back to the two bulbs and which pair stayed bright.",
    "q1": "Question 1. Take your time.",
    "q2": "Question 2. Take your time.",
    "q3": "Question 3. Take your time.",
    "q4": "Question 4. Take your time.",
    "q5": "Question 5. Take your time.",
    "q_ok": "Correct!",
    "q_ok1": "Correct! An ammeter has to carry the same current as the bulb, so it sits inside the loop.",
    "q_ok2": "Correct! Charge has twice as far to squeeze through, so the resistance doubles.",
    "q_ok3": "Correct! Current is voltage divided by resistance: 6 divided by 3 is 2 amperes.",
    "q_ok4": "Correct! In parallel, each bulb has its own path.",
    "q_ok5": "Correct! About 9.1 amperes is more than 5 amperes, so the fuse melts.",
    "q_bad": "Good try. Have one more go.",
    "village": "It worked! Bright lights and a cool board.",
    "cert": "Well done, Junior Lab Scientist! You've earned this.",
    "review": "Let's look at the experiments linked to the questions you missed, then try those questions again.",
    "rec_first": "Scientists write every reading down. Your lab manual is open beside the bench.",
    "rec_v": "Volts tell us the push across the wire. Type exactly what the display shows.",
    "rec_i": "Look straight at the needle, at eye level. That avoids a parallax error.",
    "rec_ok": "Recorded.",
    "rec_wrong_i": "Close! 3.0 is the voltmeter's number. Try the ammeter.",
    "rec_wrong_v": "Close! That looks like the ammeter. Try the voltmeter.",
    "rec_copy": "Here's the reading. Copy it in, and look at that meter once more.",
    "rec_div": "Divide the volts by the amps. That's resistance, in ohms.",
    "rec_graph": "That's your own graph, drawn from your own readings.",
    "rec_result": "Look at your V ÷ I column. What do you notice?",
    "rec_errors": "No experiment is perfect. Pick the two errors most likely here.",
    "dl": "Every table, graph and conclusion in it is yours. It's ready to submit as your practical record.",
    "cue_next": "Now click on the Next button.",
    "cue_next_q": "Now click on Next question.",
    "cue_badge": "Now click on See my badge.",
    "cue_finish": "Now click on the Finish button.",
    "hint_pause": "Hint: look at the glowing part, then try the action.",
    "exp1_rec_v": "Record the voltmeter reading. Type exactly what the display shows.",
    "name_ask": "Type your name so your lab manual and certificate can carry it.",
}


async def one(key, text, sem):
    dest = OUT / f"{key}.mp3"
    if dest.exists() and dest.stat().st_size > 1000:
        return key, "skip"
    async with sem:
        comm = edge_tts.Communicate(text, VOICE)
        await comm.save(str(dest))
        return key, "ok"


async def main():
    OUT.mkdir(parents=True, exist_ok=True)
    (ROOT / "assets" / "audio" / "lines.json").write_text(json.dumps(LINES, indent=2, ensure_ascii=False))
    sem = asyncio.Semaphore(4)
    results = await asyncio.gather(*[one(k, v, sem) for k, v in LINES.items()])
    print("generated", len(results), "clips")
    missing = [k for k, _ in results if not (OUT / f"{k}.mp3").exists()]
    if missing:
        raise SystemExit("missing: " + ", ".join(missing))


if __name__ == "__main__":
    asyncio.run(main())
