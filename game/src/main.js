// Ember & the Last Lantern — bootstrap + game loop + automation API.
// Original code written for this game.
import { CANVAS_W, CANVAS_H, HOTSPOTS } from './config.js';
import {
  createState, update, resetGame, requestHotspot, selectItem,
  setDialogue, owlHint,
} from './world.js';
import { attachInput } from './input.js';
import { playSound } from './audio.js';
import { render } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;

const state = createState();

function sfx(kind) {
  playSound(kind, state.muted);
}

// Sound for action results coming out of the walk/update loop.
let lastAction = null;
function handleAction(action) {
  if (!action) return;
  lastAction = action;
  if (action === 'win') sfx('win');
  else if (action === 'pickup' || action === 'place') sfx('pickup');
  else if (action === 'talk') sfx('talk');
  else sfx('feedback');
}

attachInput(canvas, state, sfx);

// Mute button + Play again button live in canvas space; handle them here.
canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width) * CANVAS_W;
  const y = ((e.clientY - rect.top) / rect.height) * CANVAS_H;
  if (state.winButton && x >= state.winButton.x && x <= state.winButton.x + state.winButton.w
      && y >= state.winButton.y && y <= state.winButton.y + state.winButton.h) {
    resetGame(state);
    sfx('click');
    return;
  }
  if (x >= 1216 && x <= 1268 && y >= 12 && y <= 48) {
    state.muted = !state.muted;
    sfx('click');
  }
});

let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const action = update(state, dt);
  handleAction(action);
  render(ctx, state);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

// Automation / testing API. These call the same handlers real clicks use.
window.__ember = {
  state,
  hotspots: HOTSPOTS.map((h) => ({ id: h.id, label: h.label, x: h.x, y: h.y })),
  selectItem(id) {
    return selectItem(state, id);
  },
  clickHotspot(id) {
    return requestHotspot(state, id);
  },
  hint() {
    setDialogue(state, owlHint(state));
    state.owlTalking = true;
    state.owlTalkingUntil = state.t + 1.6;
  },
  reset() {
    resetGame(state);
  },
  lastAction() {
    return lastAction;
  },
};
