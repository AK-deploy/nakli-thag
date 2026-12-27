# Nakli Thag · नकली ठग

A fake thug calls your parents, so the real one fails.

**Play:** https://nakli-thag.vercel.app

Nine practice calls in Hindi: six thugs, three real callers. Hang up on the thugs, hear the real ones out. Every call ends by showing what gave him away. Send it to Papa on WhatsApp and his result comes back to your family wall.

Made for GRAB THE TECH x THE CODE VIBES Hackathon 2026-27, cybersecurity track, by Asish Kumar and Akash Kumar.

## How it works

- `public/drills.js` holds every call as a small graph: a line in Hindi and English, the replies, and where each reply leads. A new scam is one more entry, one costume in `public/art.js`, and its voice lines.
- `public/app.js` plays a call, sets the trap (OTP message, app install, PIN pad) and shows the ending.
- The invite and the result travel inside the link, after the `#`, so they never reach a server. The family wall sits in the browser's own storage.
- The first key on the PIN pad ends the call. No digit is read or kept.
- After the first visit it plays without signal.

## Safety

Every office, name and amount is invented. The invite says it is a drill before the first call. If money was really lost, the app dials 1930, the national cyber crime helpline.

## Run it

```
python3 -m http.server 4173 -d public
node tools/check.mjs                      # every call ends, every line has a voice
node tools/walk.mjs http://localhost:4173 /tmp   # plays all nine calls in a browser (needs Playwright)
node tools/sw.mjs                         # after any change in public/
```

Voices: `tools/voices.py`. Slides: `deck/`.

## What is not done yet

- No parent has played it yet. All checks so far are automated runs in a desktop browser.
- The thug follows a script. A live one who answers what you say is the plan for the final.

Voices by Kokoro (Apache 2.0). Fonts: Yatra One and Mukta (SIL Open Font License).
