# Chismosa video tools

The house voice and pace for all Chismosa Media voiceover videos (approved Dec 13, 2026).

## The house voice

- **Engine:** Kokoro v1.0 (Apache-2.0, free for commercial use), voice **af_heart**, used alone (no blends).
- **Pace:** calm. Each sentence is spoken at a slightly different speed (0.95 to 1.0), about 0.4 s between sentences, about 0.6 s extra at the end of each slide.
- **Sound:** warm EQ, softened highs, a short soft room echo and very faint room tone. This is what makes it sound less robotic. Don't remove it.
- **Start:** 0.6 s of silence before the first word, so nothing gets cut off.
- **Pronunciation fix:** "chismosa" is forced to *chees-MOH-sah*. Add new fixes to `FIX` in `chismosa_voice.py`.
- **When posting:** turn on TikTok's **AI-generated content** label (plus **Branded content** for affiliate videos).

## How to write a script for this voice

One JSON list per video, one line per slide. The voice sounds most human when the script sounds like one person talking to one friend.

1. **Short sentences.** One idea each, 6 to 14 words. Long sentences are where it starts to sound read-aloud.
2. **Use contractions:** you're, they'll, that's, here's, it's. "You are" sounds robotic.
3. **Talk to one person:** "you", "your line", "your customers". Not "business owners should".
4. **Connect slides like a story:** "And while they type…", "Here's the easy fix.", "So,", "Then". No "Step one / Step two" (that's what the numbered slides are for).
5. **Commas are breaths.** Put one where you'd breathe. Don't stack more than two in a sentence.
6. **Avoid what the engine reads badly:** symbols (/, &, %, $), ALL CAPS, abbreviations, URLs, emoji, parentheses. Write them out: "chismosa café dot com", "two phones", "fifteen percent".
7. **Calm, not hype.** Few or no exclamation marks; they make this voice sound forced. Warmth comes from the words.
8. **Don't repeat the slide word for word.** The slide shows the headline; the voice says it the way a person would.
9. **Affiliate videos:** say "That's a paid link." in the same line as the product, and keep the on-screen disclosure.
10. **End softly:** where to go next ("The link's in my bio."), no hard sell.
11. **Aim for 35 to 45 seconds** (7 slides). Read it out loud once; if you run out of breath, split the sentence.

## Making a video

```bash
# one-time setup (models are not in git)
python3 -m venv venv && venv/bin/pip install kokoro-onnx soundfile
mkdir -p video-tools/models && cd video-tools/models
curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx
curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
cd ../..

# voiceover + slide timings, then the video
venv/bin/python video-tools/chismosa_voice.py video-tools/scripts/<name>.json voice.wav durs.json
python3 video-tools/encode_slides.py path/to/slide durs.json voice.wav "products/TikTok - <name>.mp4"
```

Slides are 1080x1920 PNGs named `slide0.png`, `slide1.png`, … (one per script line). Finished videos go in `products/` (not committed).
