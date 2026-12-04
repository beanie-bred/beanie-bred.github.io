/* Visual checkpoints for Beanie & Bred World.
 *
 *   await import('./qa/visual.js');
 *   await window.__visual.go('chippy-talk');   // then take a screenshot
 *   window.__visual.list()                     // every checkpoint name
 *
 * qa/sim.js proves the game does not BREAK. This proves it does not LOOK
 * wrong, which is the half that kept slipping through: state and draw calls
 * can all be correct while the camera is pointed at the wrong character or a
 * model is sliced by a floor. Each checkpoint parks the game in one specific,
 * repeatable situation so a screenshot taken straight afterwards always frames
 * the thing under test.
 *
 * Each returns a short note describing what the screenshot SHOULD show, so a
 * reviewer can compare intent against pixels.
 */
const W = () => window.__world;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const press = (key) => {
  dispatchEvent(new KeyboardEvent('keydown', { key }));
  dispatchEvent(new KeyboardEvent('keyup', { key }));
};

async function intoWorld(i){
  W().start();
  await wait(1200);
  W().clearIntroLock();
  if (i !== 0){ W().goto(i); await wait(3000); W().clearIntroLock(); }
  await wait(400);
}

const checkpoints = {
  'title': {
    expect: 'Title screen: logo, "press SPACE to start", Chicago below with its tower. No "World" subtitle line.',
    async run(){ await wait(800); },
  },
  'chicago-ground': {
    expect: 'Standing on Chicago: gray skyline blocks, the Willis-style tower, and the Binny\'s block with its red box sign and tilted bottle pylon.',
    async run(){ await intoWorld(0); },
  },
  'books-ground': {
    expect: 'Standing on Main Stacks: the planet COVERED in pastel book stacks. A bare planet here is the bug.',
    async run(){ await intoWorld(1); },
  },
  'landing': {
    expect: 'Mid-landing on Main Stacks, planet title showing. The planet must already be covered in book stacks, NOT bare.',
    async run(){
      await intoWorld(0);
      for (let i = 0; i < 30 && W().state !== 'walk'; i++){ press(' '); await wait(250); }
      W().jumpChain();
      for (let i = 0; i < 40 && W().state !== 'landing'; i++) await wait(300);
      await wait(1800);
    },
  },
  'chippy-talk': {
    expect: 'Chippy conversation: a CLOSE upper-body shot of Chippy. His book stack should be largely out of frame and must not appear sliced by a flat plane.',
    async run(){
      await intoWorld(1);
      W().standNear('chippy');
      await wait(600);
      W().talk();
      await wait(1400);
    },
  },
  'chippy-second-line': {
    expect: 'Two lines later. The camera must CUT between speakers and otherwise hold still - no slow zoom creeping in on each line.',
    async run(){
      await checkpoints['chippy-talk'].run();
      press(' '); await wait(900);
      press(' '); await wait(900);
    },
  },
  'gift-book': {
    expect: 'A gift book close up. It must show a REAL cover (The Giver, The Odyssey, Dorian Gray, Thinking Fast and Slow, or Tidying Up), not a flat colour.',
    async run(){
      await intoWorld(1);
      const b = W().giftBooks()[0];
      W().frameSubject(b.pos[0], b.pos[1], b.pos[2], 0, 3.2, 0.8);
    },
  },
  'gift-book-lit': {
    expect: 'Same book after Chippy has asked for them: beacon, halo and light column all visible above it.',
    async run(){
      await intoWorld(1);
      W().advanceBooksQuest ? W().advanceBooksQuest() : press('6');
      await wait(600);
      const b = W().giftBooks()[0];
      W().frameSubject(b.pos[0], b.pos[1], b.pos[2], 0, 3.2, 0.8);
    },
  },
  'walking': {
    expect: 'Mid-stride while walking. Her legs should be in a clear walk pose, not a blur of tiny steps.',
    async run(){
      await intoWorld(1);
      dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp' }));
      await wait(1100);
      dispatchEvent(new KeyboardEvent('keyup', { key: 'ArrowUp' }));
    },
  },
};

async function go(name){
  const cp = checkpoints[name];
  if (!cp) return { error: 'unknown checkpoint', names: Object.keys(checkpoints) };
  await cp.run();
  return { checkpoint: name, expect: cp.expect, state: W().state, world: W().body };
}
const list = () => Object.keys(checkpoints);

window.__visual = { go, list, checkpoints, wait, press };
export { go, list };
