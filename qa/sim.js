/* Automated play simulation for Beanie & Bred World.
 *
 * Loaded on demand from the browser console / an automation driver:
 *    await import('./qa/sim.js'); await window.__sim.run(25);
 *
 * It drives the REAL game through synthetic input and the window.__world debug
 * surface, so what it exercises is the shipping code path, not a model of it.
 * Each scenario warps to a world, plays randomly for a few seconds, then checks
 * invariants that must hold no matter what the player does:
 *
 *   - no uncaught error or rejected promise, ever
 *   - the render loop is still advancing (a thrown animator kills it silently)
 *   - she is on the surface of the world she is supposed to be on - never NaN,
 *     never sunk through it, never flung into space
 *   - no state she can enter without an input that leaves it
 *   - no key left latched once input stops (the "walks off on her own" bug)
 */
const W = () => window.__world;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const KEYS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
const STATES = ['intro','walk','talk','landing','jump','percyfly','bredcutscene','card','cutscene','notice','letter','journal','fly'];

const errors = [];
addEventListener('error', (e) => errors.push('error: ' + (e.message || e.type)));
addEventListener('unhandledrejection', (e) => errors.push('rejection: ' + e.reason));

let frames = 0;
(function tick(){ frames++; requestAnimationFrame(tick); })();

const down = (key) => dispatchEvent(new KeyboardEvent('keydown', { key }));
const up   = (key) => dispatchEvent(new KeyboardEvent('keyup',   { key }));
const tap  = async (key, ms = 60) => { down(key); await wait(ms); up(key); };

function releaseAll(){ for (const k of [...KEYS, ' ', 'Enter', 'a', 'Shift']) up(k); }

async function waitForState(want, timeoutMs = 12000){
  const t0 = performance.now();
  while (performance.now() - t0 < timeoutMs){
    if (Array.isArray(want) ? want.includes(W().state) : W().state === want) return true;
    // landing waits for a keypress unless it auto-continues; give it one
    if (W().state === 'landing') await tap(' ');
    await wait(120);
  }
  return false;
}

/** Everything that must be true at every single checkpoint. */
function checkInvariants(ctx, out){
  const fail = (what) => out.failures.push(`[${ctx}] ${what}`);
  const s = W().state;
  if (!STATES.includes(s)) fail(`unknown state "${s}"`);

  const p = W().pos();
  if (!p.every(Number.isFinite)) fail(`non-finite position ${JSON.stringify(p)}`);
  // The surface check only means anything while she is ON a world. During a
  // leap ('fly'/'jump') and the arrival orbit ('landing') she is legitimately
  // tens of units away from the body she left, so asserting it there was the
  // harness being wrong, not the game.
  else if (s === 'walk' || s === 'talk'){
    const b = W().curBodyDebug();
    const d = Math.hypot(p[0]-b.center[0], p[1]-b.center[1], p[2]-b.center[2]);
    if (d < b.r - 1.5) fail(`sunk into the planet: ${d.toFixed(1)} vs r=${b.r}`);
    if (d > b.r + 12)  fail(`floating off the surface: ${d.toFixed(1)} vs r=${b.r}`);
  }
  return out;
}

async function scenario(i, out){
  const world = i % 5;                       // cover every world evenly
  const framesBefore = frames;
  W().goto(world);
  if (!await waitForState('walk')) out.failures.push(`[w${world}] never reached walk after goto()`);
  W().clearIntroLock();                      // Chicago's letter gate is tested separately
  checkInvariants(`w${world}:arrive`, out);

  // random play: hold a direction, sometimes interact, sometimes sprint
  for (let step = 0; step < 4; step++){
    const k = KEYS[(Math.random()*KEYS.length)|0];
    const shift = Math.random() < 0.3;
    if (shift) down('Shift');
    down(k);
    await wait(140 + Math.random()*220);
    up(k);
    if (shift) up('Shift');
    if (Math.random() < 0.35) await tap(Math.random() < 0.5 ? ' ' : 'a');
    checkInvariants(`w${world}:step${step}`, out);
  }

  releaseAll();
  await wait(250);
  const held = W().heldKeys();
  if (held.length) out.failures.push(`[w${world}] keys still latched after release: ${held}`);

  // Browsers throttle requestAnimationFrame to a near stop while the tab or
  // pane is hidden, so a low frame count there says nothing about the game.
  // Only a stall with the page actually visible is a real finding.
  if (frames - framesBefore < 10){
    if (document.hidden) out.notes.push(`[w${world}] frame check skipped (page hidden)`);
    else out.failures.push(`[w${world}] render loop stalled (${frames - framesBefore} frames)`);
  }
  // a dialogue opened by random mashing must be escapable
  if (W().state === 'talk'){
    for (let n = 0; n < 40 && W().state === 'talk'; n++){ await tap(' '); await wait(90); }
    if (W().state === 'talk') out.failures.push(`[w${world}] stuck in dialogue, SPACE does not close it`);
  }
  return out;
}

/** Gift books must stay dark until Chippy has actually asked for them. */
async function checkBookGating(out){
  W().goto(1);
  if (!await waitForState('walk')) { out.failures.push('[books] never reached walk'); return out; }
  W().clearIntroLock();
  const quest = W().booksQuest();
  const books = W().giftBooks();
  if (quest.phase === 0 && books.some((b) => b.glowing)) out.failures.push('[books] beacons lit before Chippy asked');
  out.notes.push(`books: phase=${quest.phase} count=${books.length}`);
  return out;
}

const choicesShowing = () => {
  const ch = document.getElementById('dialogChoices');
  return !!ch && !ch.classList.contains('hidden');
};

/* The real first ten minutes of the game, from the title screen: the path the
   warp-based scenarios above deliberately skip. Must be run on a FRESH load
   while state is still 'intro'. */
async function introProgression(out){
  const fail = (m) => out.failures.push(`[intro] ${m}`);
  if (W().state !== 'intro'){ fail(`needs a fresh page, state was "${W().state}"`); return out; }

  // Regression: mashing the button the title screen tells you to press used to
  // fire a leap in the gap before the messenger spawns, stranding her on Main
  // Stacks intro-locked and unable to move, forever.
  for (let i = 0; i < 6; i++){ await tap(' '); await wait(90); }
  await wait(1500);
  if (W().bodyIndex !== 0) fail(`SPACE-mash at the title left Chicago (world ${W().bodyIndex}) - the freeze is back`);

  // Play the letter through, using the keyboard only: choices must be
  // answerable without a mouse.
  let usedChoiceKey = false;
  for (let i = 0; i < 90; i++){
    if (W().state === 'walk' && !W().camDebug().introLocked) break;
    if (choicesShowing()){ await tap('1'); usedChoiceKey = true; }
    else await tap(' ');
    await wait(280);
  }
  const cam = W().camDebug();
  if (cam.introLocked) fail('letter never released the intro lock - she can never move');
  if (W().state !== 'walk') fail(`ended the intro in state "${W().state}"`);
  if (!usedChoiceKey) out.notes.push('intro: no choice prompt appeared (keyboard choice path untested)');
  else out.notes.push('intro: answered a reply prompt with the keyboard');

  // She must actually be able to walk once the intro hands over control.
  const p0 = W().pos();
  down('ArrowUp'); await wait(900); up('ArrowUp');
  const p1 = W().pos();
  const moved = Math.hypot(p0[0]-p1[0], p0[1]-p1[1], p0[2]-p1[2]);
  if (moved < 0.2) fail(`cannot walk after the intro (moved ${moved.toFixed(2)})`);
  else out.notes.push(`intro: walked ${moved.toFixed(1)} units after handover`);
  checkInvariants('intro:end', out);
  return out;
}

async function run(n = 25){
  const out = { runs: n, failures: [], notes: [], startedAt: new Date().toISOString() };
  errors.length = 0;
  await checkBookGating(out);
  for (let i = 0; i < n; i++) await scenario(i, out);
  releaseAll();
  out.uncaught = [...errors];
  out.failures.push(...errors.map((e) => `[uncaught] ${e}`));
  out.passed = out.failures.length === 0;
  return out;
}

/* A driver can only hold a page call open for ~45s, and 200 scenarios take
   minutes, so the long run happens in the background and reports progress. */
let progress = null;
function startRun(n = 200){
  progress = { done: 0, total: n, failures: [], notes: [], running: true, startedAt: Date.now() };
  (async () => {
    errors.length = 0;
    await checkBookGating(progress);
    for (let i = 0; i < n; i++){
      try { await scenario(i, progress); }
      catch (err){ progress.failures.push(`[scenario ${i}] threw: ${err && err.message}`); }
      progress.done = i + 1;
      progress.uncaught = [...errors];
    }
    releaseAll();
    progress.failures.push(...errors.map((e) => `[uncaught] ${e}`));
    progress.running = false;
    progress.passed = progress.failures.length === 0;
    progress.seconds = Math.round((Date.now() - progress.startedAt) / 1000);
  })();
  return 'started';
}
/** Compact status for polling: counts plus a sample of distinct failures. */
function status(sample = 12){
  if (!progress) return { running: false, done: 0 };
  const seen = new Map();
  for (const f of progress.failures){
    const key = f.replace(/[-\d.]+/g, '#');          // collapse numeric noise
    seen.set(key, (seen.get(key) || 0) + 1);
  }
  return {
    running: progress.running, done: progress.done, total: progress.total,
    failureCount: progress.failures.length,
    distinct: [...seen.entries()].slice(0, sample).map(([k, n]) => `${n}x ${k}`),
    notes: progress.notes.slice(0, 4),
    seconds: progress.seconds,
  };
}

window.__sim = { run, startRun, status, scenario, introProgression, choicesShowing, checkInvariants, wait, tap, waitForState, errors };
export { run, startRun, status, introProgression };
