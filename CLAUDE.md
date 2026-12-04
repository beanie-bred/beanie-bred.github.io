# Beanie Bred World - Agent Notes

## Start here

- Read `HANDOFF.md` at the repo root before doing anything else. It holds the current state, the prioritized next steps, the QA procedure and the hard-won gotchas. The old account's local memory files did not carry over, so `HANDOFF.md` replaces them.
- `main` is deployed to GitHub Pages at https://beanie-bred.github.io/. The game is the single file `index.html` plus `vendor/`, `game-assets/`, `audio/`, `books/`, `stickers/` and `logo.png`.
- Run `bash qa/check-syntax.sh` before every commit, and load the page to confirm `window.__world` exists with zero console errors.
- Stage files by explicit path rather than `git add -A`. If old image or blend files ever show as modified without being edited, they are LFS phantom changes: exempt their folder in `.gitattributes` instead of committing them.
- Any new asset the game loads at runtime must be exempted from LFS in `.gitattributes`, or GitHub Pages will serve a pointer file.
- Confirm scope with Justin before starting a large feature.
- At the end of a session, add a dated entry to the top of `references/Documentation/ROADMAP.md` and update sections 3 and 4 of `HANDOFF.md`.

## Background music

- Normal play starts `audio/executive-lounge.mp3` automatically when the page opens.
- Executive Lounge loops continuously through every world before the Garden.
- `arrive(GARDEN_I)` crossfades over 3.5 seconds to `audio/pixeltown.mp3`.
- Do not restore any generated Popo MIDI/M4A files to game playback.
- The in-game mute button controls both the active track and a track currently fading out.
- Audible browser autoplay may be blocked until the first pointer or keyboard interaction; the game retries automatically on that first interaction.

## Silent QA for Codex and Claude

Run automated QA with one of these URL query parameters:

- `?qa=codex`
- `?qa=claude`
- `?qa=1`

The game also detects `navigator.webdriver`. Any of these conditions starts all BGM muted so automated testing does not play audio. Do not globally mute normal player sessions.

## Music credits

The visible footer in `index.html` must retain both Uppbeat credits and links:

- The Executive Lounge - Dan Barton
- Pixeltown - Color Parade
