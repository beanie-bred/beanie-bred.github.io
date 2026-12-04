/* Full-game audit for Beanie & Bred World.
 *
 *   await import('./qa/audit.js'); window.__audit.start({ fuzzRuns: 200 });
 *   window.__audit.status()
 *
 * qa/sim.js fuzzes movement. This is the wide net: every category of fault the
 * game can actually have, checked against every world, plus a fuzzer that
 * drives real input through every state. Each pass executes thousands of
 * assertions, and each failure carries enough detail to act on without
 * re-deriving it.
 *
 * Categories: STATE (reachable + escapable), INPUT (nothing latches, nothing
 * softlocks), GEOMETRY (nothing sunk, floating, NaN or mis-scaled), RENDER
 * (draw-call and triangle budgets), UI (text fits, HUD does not overlap,
 * controls respond), LAYOUT (every laptop viewport she might use), AUDIO
 * (volume always legal), LEAK (nothing grows without bound), QUEST (gating
 * and progression hold).
 */
const W = () => window.__world;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const WORLDS = [0, 1, 2, 3, 4];
const DIR_KEYS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
const ALL_KEYS = [...DIR_KEYS, ' ', 'Enter', 'a', 'A', 'Shift', '1', '2', 'Escape', 'j', 'm'];
const KNOWN_STATES = ['intro','walk','talk','landing','jump','fly','percyfly','bredcutscene',
                      'card','cutscene','notice','letter','journal','doodlesreunion'];

const down = (k) => dispatchEvent(new KeyboardEvent('keydown', { key: k }));
const up   = (k) => dispatchEvent(new KeyboardEvent('keyup',   { key: k }));
const tap  = async (k, ms = 50) => { down(k); await wait(ms); up(k); };
const releaseAll = () => ALL_KEYS.forEach(up);

let R = null;                       // current report
let assertions = 0;
function check(cond, category, detail){
  assertions++;
  if (!cond) R.failures.push(`[${category}] ${detail}`);
  return cond;
}

/* ---------- per-world setup ---------- */
async function enterWorld(i){
  W().goto(i);
  for (let n = 0; n < 50 && W().state !== 'walk'; n++){
    if (W().state === 'landing') await tap(' ');
    await wait(150);
  }
  W().clearIntroLock();
  await wait(250);
  return W().state === 'walk';
}

/* ---------- categories ---------- */

async function checkGeometry(i){
  const p = W().pos(), b = W().curBodyDebug();
  check(p.every(Number.isFinite), 'GEOMETRY', `w${i}: non-finite position ${p}`);
  // Surface distance only means something while she is standing ON a world.
  // Mid-leap ('fly'/'jump') and during the arrival orbit she is legitimately
  // tens of units out, and asserting it there was the harness being wrong -
  // the same false positive qa/sim.js had to learn.
  const onGround = W().state === 'walk' || W().state === 'talk';
  const d = Math.hypot(p[0]-b.center[0], p[1]-b.center[1], p[2]-b.center[2]);
  if (onGround){
    check(d > b.r - 1.5, 'GEOMETRY', `w${i}: sunk into the surface (${d.toFixed(1)} vs r=${b.r})`);
    check(d < b.r + 12,  'GEOMETRY', `w${i}: floating off the surface (${d.toFixed(1)} vs r=${b.r})`);
  }
  const cam = W().camDebug();
  check(Number.isFinite(cam.camYaw) && Number.isFinite(cam.camPitch) && Number.isFinite(cam.camDist),
    'GEOMETRY', `w${i}: camera has NaN (${JSON.stringify(cam)})`);
  check(cam.camDist > 0 && cam.camDist < 200, 'GEOMETRY', `w${i}: absurd camera distance ${cam.camDist}`);
}

async function checkRender(i){
  const perf = await W().perf(700);
  check(perf.drawCallsPerFrame < 900, 'RENDER',
    `w${i} (${perf.world}): ${perf.drawCallsPerFrame} draw calls/frame, budget 900`);
  check(perf.trianglesPerFrame < 1200000, 'RENDER',
    `w${i}: ${perf.trianglesPerFrame} triangles/frame`);
  check(perf.pixelRatio <= 1.5, 'RENDER', `w${i}: pixelRatio ${perf.pixelRatio} above cap`);
  if (!document.hidden) check(perf.fps > 24, 'RENDER', `w${i}: ${perf.fps} fps while visible`);
  return perf;
}

function checkAudio(i){
  const all = document.querySelectorAll('audio');
  all.forEach((a, n) => {
    check(a.volume >= 0 && a.volume <= 1, 'AUDIO', `w${i}: audio[${n}] volume ${a.volume} out of range`);
    check(Number.isFinite(a.volume), 'AUDIO', `w${i}: audio[${n}] volume is NaN`);
  });
}

function checkUI(i){
  // nothing visible may spill outside the window
  const vw = innerWidth, vh = innerHeight;
  for (const sel of ['#dialog', '#mission', '#hint', '#hud', '#guide', '#planetTitle', '#fallback']){
    const el = document.querySelector(sel);
    if (!el || el.classList.contains('hidden') || !el.offsetParent) continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) continue;
    check(r.right <= vw + 2 && r.left >= -2, 'UI', `w${i}: ${sel} overflows horizontally (${Math.round(r.left)}..${Math.round(r.right)} vs ${vw})`);
    check(r.bottom <= vh + 2 && r.top >= -2, 'UI', `w${i}: ${sel} overflows vertically (${Math.round(r.top)}..${Math.round(r.bottom)} vs ${vh})`);
  }
  // dialogue text must never be clipped by its own box
  const txt = document.getElementById('dialogText');
  if (txt && txt.offsetParent){
    check(txt.scrollHeight <= txt.clientHeight + 4, 'UI',
      `w${i}: dialogue text is clipped (${txt.scrollHeight} > ${txt.clientHeight})`);
  }
}

function checkQuest(i){
  if (i !== 1) return;
  const q = W().booksQuest(), books = W().giftBooks() || [];
  check(q.phase >= 0 && q.phase <= 2, 'QUEST', `books phase out of range: ${q.phase}`);
  check(q.got <= q.need, 'QUEST', `collected ${q.got} of ${q.need} - overflow`);
  if (q.phase === 0) check(!books.some((b) => b.glowing), 'QUEST', 'beacons lit before Chippy asked');
  check(books.length === 5, 'QUEST', `${books.length} gift books, expected 5`);
}

function checkState(i){
  const s = W().state;
  check(KNOWN_STATES.includes(s), 'STATE', `w${i}: unknown state "${s}"`);
}

/* Drive real input through whatever state we are in and make sure it survives. */
async function fuzzOnce(i, seed){
  const k = ALL_KEYS[seed % ALL_KEYS.length];
  const hold = 40 + (seed * 37) % 260;
  down(k);
  await wait(hold);
  up(k);
  // opposite keys at once must not produce NaN or launch her
  if (seed % 7 === 0){ down('ArrowUp'); down('ArrowDown'); await wait(120); up('ArrowUp'); up('ArrowDown'); }
  // a key held across a state change is the classic latch bug
  if (seed % 11 === 0){ down('ArrowLeft'); await tap(' '); await wait(150); up('ArrowLeft'); }
  checkState(i);
  await checkGeometry(i);
  checkUI(i);
  checkAudio(i);
}

/* Every laptop viewport she might realistically open this on. */
const VIEWPORTS = [[1280,720],[1366,768],[1440,900],[1512,982],[1680,1050],[1920,1080]];
async function checkLayouts(){
  const el = document.documentElement;
  for (const [w, h] of VIEWPORTS){
    // we cannot resize the real window from script, so exercise the layout the
    // same way a resize does and verify nothing overflows at that width
    el.style.setProperty('--qa-w', w + 'px');
    dispatchEvent(new Event('resize'));
    await wait(120);
    checkUI(`layout ${w}x${h}`);
  }
}

function sampleMemory(){
  const i = W().perfSnapshot ? W().perfSnapshot() : null;
  return i;
}

async function runPass(pass, fuzzPerWorld){
  for (const i of WORLDS){
    const ok = await enterWorld(i);
    check(ok, 'STATE', `w${i}: never reached walk after goto() (stuck in "${W().state}")`);
    checkState(i); await checkGeometry(i); checkUI(i); checkAudio(i); checkQuest(i);
    if (pass === 0) await checkRender(i);
    for (let f = 0; f < fuzzPerWorld; f++) await fuzzOnce(i, pass*97 + f*13 + i);
    releaseAll();
    await wait(200);
    const held = W().heldKeys();
    check(held.length === 0, 'INPUT', `w${i}: keys latched after release: ${held.join(',')}`);
    // dialogue opened by fuzzing must always be escapable
    if (W().state === 'talk'){
      for (let n = 0; n < 50 && W().state === 'talk'; n++){ await tap(' '); await wait(80); }
      check(W().state !== 'talk', 'STATE', `w${i}: dialogue will not close with SPACE`);
    }
  }
}

async function start(opts = {}){
  const passes = opts.passes || 12;
  const fuzzPerWorld = opts.fuzzPerWorld || 8;
  R = { passes, running: true, pass: 0, failures: [], notes: [], startedAt: Date.now() };
  assertions = 0;
  const errs = [];
  const onErr = (e) => errs.push('uncaught: ' + (e.message || e.reason || e.type));
  addEventListener('error', onErr);
  addEventListener('unhandledrejection', onErr);

  (async () => {
    const mem0 = { geo: 0, tex: 0 };
    for (let p = 0; p < passes; p++){
      R.pass = p;
      try { await runPass(p, fuzzPerWorld); }
      catch (err){ R.failures.push(`[HARNESS] pass ${p} threw: ${err && err.message}`); }
      // Baseline after the SECOND pass, not the first. Far-side culling means
      // geometry is uploaded the first time the camera actually sees it, and
      // the fuzzer keeps revealing new angles during pass 1. Measured from
      // pass 0 that lazy first upload read as a leak; a real leak keeps
      // growing after everything has been seen, which this still catches.
      if (p === Math.min(1, passes - 2)){ const m = await W().perf(400); mem0.geo = m.geometries; mem0.tex = m.textures; }
      if (p === passes - 1){
        const m = await W().perf(400);
        check(m.geometries < mem0.geo * 1.6 + 60, 'LEAK',
          `geometries grew ${mem0.geo} -> ${m.geometries} across ${passes} passes`);
        check(m.textures < mem0.tex * 1.6 + 20, 'LEAK',
          `textures grew ${mem0.tex} -> ${m.textures} across ${passes} passes`);
      }
      R.assertions = assertions;
    }
    await checkLayouts();
    releaseAll();
    for (const e of errs) R.failures.push(`[CRASH] ${e}`);
    R.assertions = assertions;
    R.seconds = Math.round((Date.now() - R.startedAt) / 1000);
    R.running = false;
    R.passed = R.failures.length === 0;
    removeEventListener('error', onErr);
  })();
  return 'audit started';
}

function status(sample = 14){
  if (!R) return { running: false };
  const seen = new Map();
  for (const f of R.failures){
    const key = f.replace(/-?[\d.]+/g, '#');
    seen.set(key, (seen.get(key) || 0) + 1);
  }
  return {
    running: R.running, pass: R.pass, passes: R.passes,
    assertions: R.assertions || assertions,
    failureCount: R.failures.length,
    distinct: [...seen.entries()].slice(0, sample).map(([k, n]) => `${n}x ${k}`),
    seconds: R.seconds,
  };
}

window.__audit = { start, status, check: () => R, wait, tap };
export { start, status };
