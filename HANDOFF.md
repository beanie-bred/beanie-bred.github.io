# HANDOFF: Beanie & Bred World

This file is the single entry point for any new session, human or agent, that picks up this project. It was written on 2026-12-04 when the project moved from the original Claude account (used on a Mac, with local memory files) to a new Claude Pro account running Claude Code in the cloud. Nothing from the old account's local memory carried over, so everything a successor needs is written here or in the files this document links to.

Read this file first, then `CLAUDE.md`, then the specific bible for the area you are touching.

---

## 1. What this project is

Beanie & Bred World is a browser game built as a birthday gift for one person: Beanie (Rachel). Bred (Justin, the repository owner) is the one who made it. Every design decision should make Beanie feel loved. The stated north star is Super Mario Galaxy gameplay, Animal Crossing art and The Little Prince storytelling, with emotion valued over complexity and polish valued over new features.

The game is live on GitHub Pages at `https://beanie-bred.github.io/`, served from the `main` branch of `beanie-bred/beanie-bred.github.io`.

The player walks on small spherical planets, completes one gentle mission per world, aims the camera at the next planet and leaps to it. There is no combat, no timer, no enemies, no XP, no inventory screen, no minimap and no monetization. Those are permanent exclusions.

### The journey (current, authoritative order)

| # | World | Mission | Title font |
|---|-------|---------|------------|
| 0 | Chicago | A messenger pigeon lands and reads Bred's letter, then hands over the journal. The first leap unlocks after the letter. | Oswald |
| 1 | Main Stacks | Find Chippy napping on books and bring him 5 gift books (The Giver, The Odyssey, Love That Dog, Thinking Fast and Slow, The Life-Changing Magic of Tidying Up). | Playfair Display |
| 2 | Emerald Meadow, revealed as Cucumber Meadow | Cool down bbak the polar bear. He rejects 4 treats, hints at cucumbers, the green ring is revealed to be cucumbers, and she brings him the glowing cucumber. A sheep flock grazes here. | Comfortaa |
| 3 | Pigeon Plaza | Help Percy find his lost friend. Seven decoys appear one at a time (Vanessa, Nibbles, Alfred, Sunny, Otto, Mochi, Buckle), then Percy's "1690, starts with D" hint leads to Doodles the dodo. After the reunion Percy grows and flies her onward. | Bungee |
| 4 | The Garden | Bred notices her, waves, walks over and hands her a letter (the birthday card). Closing it leads to the THE END orbit shot. | Cormorant Garamond |

Index constants in code: `PIGEON_I = 3`, `GARDEN_I = 4`. The sea world was archived and the 8 mini-moons were removed.

---

## 2. Repository layout (what matters and what does not)

### Runtime files (what GitHub Pages actually serves to the player)

| Path | Purpose |
|------|---------|
| `index.html` | The entire game. About 9,600 lines and 526 KB, one inline `<script type="module">`. No build step. |
| `vendor/three/` | Self-hosted three.js r160 plus GLTFLoader, DRACOLoader, bloom and post-processing addons and the Draco decoder. The CDN was removed on 2026-12-03 so a blocked CDN cannot blank the page. |
| `game-assets/**/*.glb` | Draco-compressed character models: beanie (winter and summer), bred (static, anim, wave), chippy, bbak, cucumber, percy and 8 story pigeons. These MUST stay regular git blobs, never LFS (see section 6). |
| `audio/executive-lounge.mp3`, `audio/pixeltown.mp3` | The only two background tracks in use. |
| `books/*.jpg|png` | Gift-book cover textures for Main Stacks. |
| `stickers/` | Journal sticker art and real photos, grouped per world. |
| `logo.png` | Title-screen logo. Must stay a regular blob. |

### QA tooling (in repo)

| Path | Purpose |
|------|---------|
| `qa/check-syntax.sh` | Extracts the module from `index.html` and parses it with module semantics (`.mjs`). Run before every commit. |
| `qa/sim.js` | Randomized play simulator that drives real input. Load in the browser: `await import('./qa/sim.js'); await window.__sim.run(25);` |
| `qa/audit.js` | Wide audit (state, input, geometry, render budgets, UI, layout, audio, leaks, quest gating). `await import('./qa/audit.js'); window.__audit.start({ fuzzRuns: 200 });` then `window.__audit.status()`. |
| `qa/visual.js` | Named, repeatable camera checkpoints for screenshots. `await import('./qa/visual.js'); await window.__visual.go('chippy-talk'); window.__visual.list();` |
| `.claude/launch.json` | Local server config: `python3 -m http.server 8788`. |

### Documentation

| Path | Status | Use it for |
|------|--------|-----------|
| `HANDOFF.md` (this file) | Current | Orientation, current state, next steps. |
| `CLAUDE.md` | Current | Rules every agent session must follow. Auto-loaded by Claude Code. |
| `references/Documentation/STORYLINE.md` | Mostly current | Narrative design and UI conventions per world. See section 7 for its known inaccuracies. |
| `references/Documentation/PIGEON_PLAZA_MISSION.md` | Current | Beat-by-beat Pigeon Plaza script and roster. |
| `references/Documentation/ROADMAP.md` | Current, newest first | The full change log with root causes. Very long (about 2,700 lines). Search it rather than reading it end to end. |
| `references/Documentation/ART_BIBLE.md` | Partly current | Palette, lighting, character specs and the Blender to GLB pipeline. |
| `references/Documentation/KNOWN_BUGS.md` | Partly stale | Animation gotchas that still apply. The bug list itself predates December. |
| `references/Documentation/GAME_BIBLE.md` | Stale except "Why", "North star" and "Never add" | Original pitch and tone. |
| `references/Documentation/TECH_BIBLE.md` | Stale | Describes the early CDN, no-asset, 2,100-line build. Movement and camera notes are still roughly right. |
| `references/Documentation/QA_BIBLE.md` | Stale | References a 12-hop chain and a `birthday-world` launch config that no longer exist. Use section 5 of this file instead. |
| `references/Documentation/LEVEL_BIBLE.md` | Stale | Six worlds plus moons. Positions and radii are obsolete. |
| `references/Documentation/TODO.md`, `JUICE_BACKLOG.md` | Partly stale | See section 4 for the live task list. |

### Source and reference material (not served at runtime, mostly LFS)

`bred T/`, `beanie spring T/`, `beanie winter T/`, `Summer beanie/`, `chippy/`, `percy/`, `bbak/`, `cucumber/`, `pigeon collection/` hold Rodin.ai meshes, PBR textures and rigged Blender files. `movements/` holds Mixamo FBX clips. `blender-preview-wip/` holds animation QA renders and `.glb.bak` backups. `references/` holds character design sheets and game references. `music/` and `scripts/` hold an abandoned generated-music experiment (see the audio rule in `CLAUDE.md`).

Leftovers that can be ignored: `beanie-bred-world/` is an empty Godot 4.7 project stub that the game does not use. `.codex-pet-runs/` is output from an unrelated Codex pet-sprite tool. Root-level `.jpg`, `.pdf` and screenshot files are loose references.

---

## 3. Current state as of 2026-12-30

### 2027-01-02

- Every visit starts in Chicago: saving is off (`SAVE_DISABLED = true`) and old saves are erased. Phones render at 2x. Arrival titles show her on the planet's curve. `BUILD` 2027-01-02a.

### 2026-12-30 session

- Fourth batch (after Justin's phone play-test): joystick bottom left, action button bottom right; `body.in-cutscene` and `body.talking` hide every box; the idle hint replaces the mission box; `PITCH_MIN = -0.66` with no upward `lookLift`; closer arrival titles; the Chicago pigeon close-up (`isMessenger`); the ending couch moved behind Bred in `startBredCutscene`; `BUILD` plus the fresh-copy reload check near `const PHONE`. Bump `BUILD` (and the `#buildTag` text) on every deploy.

- Phone mode and a home-screen web app. Phones are detected by touch plus a short screen side of 600 px or less; laptops are unchanged. `?phone=1` / `?phone=0` force it for testing. See the 2026-12-30 ROADMAP entry for the full list.
- The phone code is one block after the global intro click handler (`phoneMoveInput`, `phoneTapWorld`, `phoneActNearby`, the joystick and `#actBtn`), plus the `body.phone` CSS block at the end of the stylesheet. `PHONE` is defined before the renderer because the pixel ratio reads it.
- Journal single-page view on upright phones: `journalHalf`, `journalSinglePage()`, `applyJournalHalf()`.
- Third batch: see the ROADMAP entry. Key names: `PITCH_MIN`/`PITCH_MAX`, `plazaLandingN()`, `keepCollageInside()`, `doodlesHeading()`, `BBAK_SOLID_RADIUS`/`CHIPPY_SOLID_RADIUS`/`PERCY_SOLID_RADIUS`. Stickers are served from `stickers-web/`; after adding or changing a file in `stickers/`, run `python3 qa/make-web-stickers.py` and commit both folders.
- Second batch: joystick bottom right, action button bottom left, both hidden during cutscenes (`phoneStateTick` sets `body[data-phone-state]` to `walk-cutscene`). Finger look uses document touch events; phone touch pointer events no longer drive the look. Tap anywhere advances dialogue.

### 2026-12-16 session

- The ending now shows Justin's real 1-year card as photos (`game-assets/letter/cover.jpg` and `inside.jpg`), opening like a book. This came from a separate session (commit `5117d68`); `CONFIG.cardMessage` no longer exists.
- Fixed: a number-key warp made while Chicago's letter was playing left `introLocked` on, so Beanie landed on the next world and could not walk. `qaWarp()` now clears it.
- New QA skip key **P**. One press moves the game one step forward: a conversation jumps to its end (first reply at each choice, normal completion callback), a landing or notice beat ends, Chicago's letter is marked read, the Garden starts the ending cutscene, and the quest worlds take the next quest step (`qaGiveNext()`). See `qaSkip()`.
- Gift books: `books/thinking.png` was a Git LFS pointer, so that book was a blank block. The five books are now `BOOK_TITLES` / `BOOK_COVERS` (The Giver, The Odyssey, Love That Dog, Thinking Fast and Slow, Tidying Up), built as upright portrait books so covers are no longer stretched or turned. The "collected" popup shows the real cover, and the journal stickers use the real titles. `books/*` is exempt from LFS.
- Dialogue camera: Rachel's lines (and Bred's, if he ever uses the dialogue system) get a closer upper-body shot. The ending's love-talk and letter beats are framed closer too.
- Debug hooks added: `landingPhase`, `bredPhase()`, `faceGiftBook(i, dist, cull)`.
- Later the same day: Rachel wears the winter outfit in the Garden (`USE_SUMMER_OUTFIT` in `index.html`), the ending's cheering friends are the couch's own bbak, Percy and Chippy (no duplicates), the reunion is staged at least 8.5 units from the couch, and human dialogue uses a Genshin-style head-to-chest close-up.

- Third batch: Bred's letter beat is a step, a wave with the envelope in Hand.R (`LETTER_BEATS`, `findBone`, since GLTFLoader renames `Hand.R` to `HandR`), then a hand-off. The Emerald solid ring is rotated to match the cucumber ring. The page toast uses `showToast(..., corner=true)`. Doodles follows at her left (`DOODLES_FOLLOW_SIDE`). `startDialog` accepts `speakerObjs` and `stageExtras`, so a third character can stand in the triangle and get close-ups when the line's speaker matches (used by the Percy and Doodles reunion). `startLandingSequence` applies the world LOD before the title, so the Garden flowers show. Polaroid padding is in px. Debug hooks `bredHands()` and `ringSwapDebug()` were added.

- Fourth batch: group dialogue lines can carry `to:'bird'` for bird-to-bird over-the-shoulder shots (see `groupFace` in `updateTalkCam`), and a group reply choice gets a wide shot over Beanie. Garden grass instances can be cleared by area through `clearStage`. Beanie faces Bred every frame of the reunion (`BRED_FACE_PHASES`). QA scripts that walk her toward Bred must stop walking once `state` is `bredcutscene`, or they turn her around.


### 2026-12-28 session

- Emerald Meadow to Pigeon Plaza aiming fixed: dragging the view low now tilts the camera up (`lookLift` in `followCam`). Use `aimLockCount(i)` to measure how aimable a jump is.
- Replay after THE END calls `replayFromStart()`, which clears the save so the new run starts in Chicago.
- Journal: `JOURNAL_MIX_CAPACITY` is 4 and `fillCollageLayout()` sizes items to fill each page. The old `collagePlace()` grid is still used nowhere else in the journal.
- Conversation staging: the below-floor lift applies only to Chippy. `stageDebug()` reports how far each cast member's lowest point sits above the staged floor.


### Branches

- `main` is the deployed branch. Its tip is `1eda32f`, a merge of local commit `5033f8a` (the book covers) with the December work.
- `claude/eager-darwin-afen63` is the working branch for this cloud session. Its tip is `3e3c8fa`. The file contents of this branch and `main` are identical; `main` only adds the merge commit.
- Commits through July 2026 were made by the old account (authors `chillchoi` and `justchill7`, partly with a parallel Codex session sharing the same working directory). The December 2026 batch (12 commits on 2026-12-03) was made by Claude and is the most recent work.

### What the December 2026 batch did (not yet in ROADMAP before this handoff)

1. Self-hosted three.js and the Draco decoder in `vendor/`, added a low-power WebGL retry, added a pre-module error catcher, and fixed keys latching after a lost `keyup`.
2. Doubled Main Stacks' fluttering loose pages.
3. Fixed a hard freeze from a double SPACE press on the title, made dialogue reply prompts keyboard-usable (SPACE, A, 1, 2), fixed a negative-volume audio crash and a zero-size resize, and added a contact shadow. Added `qa/sim.js`.
4. Added distance LOD so off-world planets shed detail. Main Stacks went from 2,725 to 238 draw calls and from 47 to 110 fps. Pixel ratio is capped at 1.5.
5. Removed the aim-prompt stutter (per-frame `dataset` writes), made dialogue camera cut between speakers, sped up the landing get-up, and synced the walk bob and footsteps to the walk clip.
6. Restored the real book covers, held a fixed shot per speaker, and moved closer on NPCs (later scoped to Chippy only).
7. Added real book titles and `qa/visual.js`, plus `frameSubject()` and `standNear()` debug hooks.
8. Kept the Chicago messenger pigeon on Chicago, stood the gift books upright, and rewrote the Garden scene.
9. Ran a humanizer pass over all dialogue. The Garden returns to Justin's own voice, including the plain line "I love you so much, baby. More than I show."
10. Fixed a SyntaxError (an apostrophe inside a single-quoted string) that took the whole game down, and fixed the syntax gate that let it pass by switching it to module-goal parsing.
11. Made the frame loop crash-proof (a throw in `step()` now recovers to `walk` instead of freezing), fixed a notice-state softlock after a warp, unmirrored book covers, and added far-side culling through layers. Added `qa/audit.js` (580 assertions).

### Verified on 2026-12-04 (headless Chromium, software rendering)

- The game boots with zero console errors. `qa/sim.js` (40 scenarios) and `qa/audit.js` (3 passes) report no gameplay failures: no crashes, softlocks or latched keys.
- Expected false failures on a machine without a GPU: every fps check (2 to 7 fps), "render loop stalled" in the simulator, and "w2 stuck in notice" in the audit. The notice beat ends after 3 s of game time, but at 4 fps the clamped 0.05 s frames make the audit's 7.5 s wait only about 1.7 s of game time.
- The audit's Garden triangle check also fails when run straight after landing, because the camera is still high. The count settles from about 1.08M to about 717k within a few seconds.
- Render cost measured from each world's landing spot after settling: Chicago 81 draw calls, Main Stacks 351, Emerald Meadow 391, Pigeon Plaza 752 (budget 900), Garden 704k triangles (budget 1.2M).

### Known open problems

- Resolved on 2026-12-04: Pigeon Plaza draw calls (3,190 to about 750) and Garden triangles (2.77M to about 705k). See the ROADMAP entry for the causes.
- Frame rate on a real laptop has not been measured since the performance work. Only the budget counts above are verified.
- Resolved on 2026-12-04: save and resume. Progress is saved to localStorage (`beanie-bred-save-v1`) on every world arrival, every new sticker, and when the page is hidden. The title screen then offers "press SPACE to continue" or "N to start over". Resuming lands at the start of the saved world; progress inside a world is not saved. Saving is off for `?qa=` and automation sessions and for the rest of any session that used a number-key warp.
- Beanie has no true sitting pose. `sit(true)` holds Idle on the title screen and during the Percy mount.
- Bred is now a rigged model (`game-assets/bred/bred_anim.glb` with Wave, Idle and Walk clips). Older notes describing an unrigged Bred with a whole-body bob are out of date.
- Deferred items from the July 17 design review: A1 camera-occlusion fade, A2 and A4 Garden bloom and faceted geometry, A5 ring edge-on softening, A6 Pigeon Plaza contrast, A7 Chicago far-side dressing, B2 mission-banner hide audit, B3 landing UI sequencing, C2 sticker reachability audit, C3 letter and notebook props, C5 fall-cutscene pacing and C6 cross-world sound cohesion. B7 (keyboard dialogue choices) was completed in December.
- Resolved on 2026-12-04: 52 PNG and blend files under `percy/` and `references/` used to show as modified in every fresh checkout. `.gitattributes` now exempts them from LFS, so the working tree is clean (see section 6).

---

## 4. Next steps, in priority order

1. ~~**Card message review by Justin.**~~ Done on 2026-12-14: the ending shows photos of his real card.
2. **Confirm the fifth gift book.** Love That Dog replaced The Picture of Dorian Gray on 2026-12-16. If Dorian should stay instead, change one entry in `BOOK_TITLES` and `BOOK_COVERS` (`books/dorian.jpg` is still in the repo).
3. **Playtest phone mode on a real iPhone and Android phone**, including Add to Home Screen, the joystick feel, tap-to-walk and the sideways card. Playwright emulation cannot test real touch hardware or Safari quirks.
3a. **Playtest on the actual gift laptop** with sound on, checking trackpad feel, frame rate and autoplay behavior.
   Also watch the new Bred letter wave and the Percy and Doodles three-way conversation at full speed on real hardware.
4. ~~**Save and resume**~~ Done on 2026-12-04. Formerly: **Save and resume** with localStorage (journal stickers, visited worlds, current world), so a closed tab does not lose progress. This was C4 in the July review.
5. **A-tier visual polish** from the July 17 review list in section 3 (A3, the flower blocking the ending camera, is done).
6. If Emerald Meadow ever needs headroom, its 60 sheep could get the same merged-mesh treatment as the pigeons.
7. Optional juice items in `references/Documentation/JUICE_BACKLOG.md`.

Before starting any large feature (save system, avatar changes, new cutscenes), confirm scope with Justin first. The docs repeat this rule for the rigged avatar work in particular.

---

## 5. How to work on it

### Run it

```bash
cd /path/to/beanie-bred.github.io
python3 -m http.server 8788
```

Then open `http://localhost:8788/?qa=claude`. The `?qa=claude`, `?qa=codex` or `?qa=1` parameter, or `navigator.webdriver`, starts all music muted for automated testing. Normal visits must never be muted globally.

### QA procedure before every commit

1. `bash qa/check-syntax.sh` must print "module parses clean (module goal)". Never replace it with a plain `node --check` on a `.js` file; that exact mistake shipped a dead build.
2. Load the page and confirm `window.__world` exists with zero console errors. A syntax pass does not catch runtime ReferenceErrors or temporal-dead-zone faults, and both have taken the site down before.
3. Run `qa/sim.js` (25 or more scenarios) and confirm zero failures. Without a GPU, ignore fps and "render loop stalled" failures (see section 3).
4. For larger changes, run `qa/audit.js`.
5. For visual changes, use `qa/visual.js` checkpoints and look at the screenshots. Do not judge framing from `framePoint()` shots alone.

### Useful debug surface (`window.__world`, defined near the end of `index.html`)

`start()`, `goto(i)`, `gotoPercy()`, `gotoCouch()`, `standNear(...)`, `frameSubject(...)`, `framePoint(x,y,z,planetCenter,dist)`, `freeze(bool)`, `clearIntroLock()`, `setMissionDone(...)`, `bgmDebug()`, `percyFlyDebug()`, `heldKeys()`, `perf(ms)`, `triBreakdown(top, byGeo)`, `state`, `pos()`. Number keys 1 to 5 in game warp to each world and clear mission gates. P skips one step forward (see section 3).

### Where things live in `index.html`

| Line (approx.) | Section |
|------|---------|
| 595 | Music credit footer (must keep both Uppbeat credits) |
| 633 | `CONFIG` (names and card message) |
| 689 | `PALETTE` |
| 1109 | Audio and BGM |
| 2239 | World builders |
| 4078 | Universe assembly and distance LOD |
| 4236, 4323, 4536, 4708 | Main Stacks, Cucumber, ring reveal and Pigeon Plaza quests |
| 5235 | Beanie rigged model |
| 5557, 5637, 5945 | Movement, camera, aiming and jumping |
| 6176 | Landing cutscene |
| 7097 | Dialogue system |
| 7449 | Finale |
| 8209 | Chicago messenger and letter |
| 8442 | Journal and stickers |
| 8905 | Main loop |
| 9066 | Debug hooks |

---

## 6. Hard-won rules and gotchas

These were previously kept in the old account's local "gotchas" memory file, which did not carry over.

- **Git LFS and GitHub Pages.** GitHub Pages cannot serve LFS pointers. Everything under `game-assets/`, `stickers/` and `logo.png` is exempted from LFS in `.gitattributes`. Any new runtime asset (for example a new `.png` the game loads) must get the same exemption, or it will deploy as a 130-byte pointer and fail to load.
- **Phantom LFS changes.** Older PNG and blend files committed as regular blobs before the LFS rules existed will show as modified unless `.gitattributes` exempts them. The known folders are exempted at the bottom of that file. If new phantom changes appear, add a per-folder exemption rather than committing them, because committing would replace real images with pointer files. Stage files by explicit path rather than `git add -A`. Do not run `git lfs migrate` or rewrite history without Justin's sign-off.
- **Merge conflict markers broke the live site once** (July 17). After any merge or stash pop, search `index.html` for `<<<<<<<` before committing.
- **One inline module.** Any syntax error anywhere kills the whole game. Prefer backticks for dialogue strings, since apostrophes are everywhere in dialogue.
- **Temporal dead zone.** Code that runs during module init must not read `let` or `const` values declared further down the file.
- **Rendering** must go through `renderScene()`, not `renderer.render()`, or bloom will not apply.
- **Visibility.** The game, the world LOD and the conversation stage all write `.visible`. Far-side culling uses layers instead. Do not add a fourth `.visible` writer.
- **Layers do not inherit.** three.js tests layers per object and always draws a Group's children, so anything put on a layer must be put there mesh by mesh.
- **Planet-wide instanced fields** must go through `InstancedChunks`, or they can never be culled. It keeps `setMatrixAt`, `setColorAt` and the original indices.
- **Save and resume** lives in the `save & resume` section near the shooting stars. Anything new that counts as progress across worlds should be added to `saveProgress()` and restored in `beginFromTitle()`. Testing with number keys never overwrites a save.
- **Shared pigeon geometry.** `plushPigeon()` shares cached geometry and materials across every pigeon. Never dispose or recolour a pigeon's parts in place.
- **Blender export.** The glTF exporter bakes the edit-bone rest pose when no action is assigned. Bake the intended default pose into a real action before exporting a rigged character.
- **Arm "fixes".** Do not rotate UpperArmL/R to fix an arm swing without checking from the normal follow camera. Three such attempts were reverted.
- **Rodin models** have no consistent forward axis. Tune `rotateY` per model.
- **Planets are not at the origin.** Pass `bodies[i].center` to `framePoint()`.
- **Browser cache** served stale `index.html` during July testing. Hard-reload or use a cache-busting query when verifying a fix.
- **Writing style for in-game text** follows Justin's own voice: plain affection plus something honest, anchored in specific details. Avoid characters explaining the theme aloud, twee phrasing and em dashes in user-facing text.
- **Audio.** Only `executive-lounge.mp3` (all worlds before the Garden) and `pixeltown.mp3` (Garden, 3.5 second crossfade) play. Never restore the generated Popo MIDI or M4A files to playback.

---

## 7. Known contradictions between documents and code

| Document says | Code or history says |
|---------------|---------------------|
| STORYLINE: journal progress persists through localStorage. | True again since 2026-12-04, as part of save and resume (stickers, visited and discovered worlds, current world). |
| STORYLINE: the Garden kiss cutscene is not built and the finale is a heart burst. | ROADMAP (July 16 and later) shows a built greeting cutscene: notice, wave, walk, letter handoff, then THE END. There is no kiss. |
| STORYLINE: the Garden couch holds Bred, Percy, Chippy and bbak. | bbak stays on Cucumber Meadow; only Chippy and Percy sit on the couch. |
| STORYLINE: the Garden is the only world with birthday music. | Audio now uses two Uppbeat tracks as described in `CLAUDE.md`. |
| TECH_BIBLE: three.js from CDN, no assets, about 2,100 lines. | three.js is self-hosted in `vendor/`, real GLB models are used, and the file is about 9,600 lines. |
| QA_BIBLE: 12 hops and a `birthday-world` launch config. | There are 4 hops plus the Percy flight, and the launch config is named `beanie-bred-world`. |

---

## 8. Session protocol (how to keep the handoff alive)

At the end of every working session, whichever account or tool is used:

1. Add a dated entry to the top of `references/Documentation/ROADMAP.md` describing what changed and why.
2. Update section 3 ("Current state") and section 4 ("Next steps") of this file.
3. Run the QA procedure in section 5 and record the result in the ROADMAP entry.
4. Commit by explicit path, push, and make sure the deployed `main` matches what was tested.
