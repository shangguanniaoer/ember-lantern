// Ember & the Last Lantern — game state, hotspots, inventory, puzzle logic.
// Original code written for this game.
import { CANVAS_W, HOTSPOTS, ITEMS, DIALOGUE, WIN_TITLE, WIN_SUB } from './config.js';

export function createState() {
  return {
    t: 0,
    startedAt: performance.now(),
    fox: { x: 430, y: 500, dir: 1, walking: false, phase: 0, targetX: null },
    inventory: ['flint', 'jar'],
    selected: null,
    dialogue: { ...DIALOGUE.intro },
    dialogueAt: 0,
    hasTinder: false,
    tinderInLantern: false,
    fireflyCaught: false,
    lanternLit: false,
    win: false,
    winAt: null,
    clicks: 0,
    hover: null,
    highlight: null, // keyboard-cycled hotspot id
    muted: false,
    owlTalking: false,
    owlTalkingUntil: 0,
    pending: null, // { kind, hotspotId } action queued after walk
  };
}

export function elapsedSeconds(state) {
  return Math.max(0, (performance.now() - state.startedAt) / 1000);
}

export function setDialogue(state, line) {
  state.dialogue = { ...line };
  state.dialogueAt = state.t;
}

export function owlHint(state) {
  if (state.lanternLit) return DIALOGUE.owlAfterWin;
  if (state.fireflyCaught) return DIALOGUE.owlAfterJar;
  if (state.hasTinder) return DIALOGUE.owlAfterTinder;
  return DIALOGUE.owlBeforeTinder;
}

export function addItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
}

export function replaceItem(state, from, to) {
  const i = state.inventory.indexOf(from);
  if (i >= 0) state.inventory[i] = to;
  else addItem(state, to);
  if (state.selected === from) state.selected = to;
}

export function selectItem(state, id) {
  if (!state.inventory.includes(id)) return false;
  state.selected = state.selected === id ? null : id;
  return true;
}

// Walk target per hotspot (ground point Ember stands at while acting).
const WALK_SPOTS = {
  lantern: 800,
  owl: 330,
  log: 300,
  fireflies: 880,
};

export function hotspotAt(state, x, y) {
  for (const h of HOTSPOTS) {
    const dx = x - h.x, dy = y - h.y;
    if (dx * dx + dy * dy <= h.r * h.r) return h;
  }
  return null;
}

// Called when the player clicks a hotspot: Ember walks there, then the
// queued action resolves. Returns the queued action kind for feedback.
export function requestHotspot(state, id) {
  if (state.win) return null;
  state.clicks += 1;
  const spot = WALK_SPOTS[id] ?? 500;
  state.fox.targetX = spot;
  state.fox.walking = true;
  state.pending = { kind: id, hotspotId: id };
  return id;
}

function resolveHotspot(state, id) {
  const sel = state.selected;
  switch (id) {
    case 'log': {
      if (sel === 'jar') { setDialogue(state, DIALOGUE.jarOnLog); return 'feedback'; }
      if (sel === 'flint') { setDialogue(state, DIALOGUE.flintOnLog); return 'feedback'; }
      if (!state.hasTinder) {
        state.hasTinder = true;
        addItem(state, 'tinder');
        setDialogue(state, DIALOGUE.logFirst);
        return 'pickup';
      }
      setDialogue(state, DIALOGUE.logEmpty);
      return 'feedback';
    }
    case 'fireflies': {
      if (state.fireflyCaught) { setDialogue(state, DIALOGUE.fireflyAgain); return 'feedback'; }
      if (state.inventory.includes('jar')) {
        state.fireflyCaught = true;
        replaceItem(state, 'jar', 'glowingJar');
        setDialogue(state, DIALOGUE.fireflyCatch);
        return 'pickup';
      }
      setDialogue(state, DIALOGUE.fireflyNoJar);
      return 'feedback';
    }
    case 'lantern': {
      if (state.lanternLit) { setDialogue(state, DIALOGUE.lanternDone); return 'feedback'; }
      if (sel === 'tinder' && !state.tinderInLantern) {
        state.tinderInLantern = true;
        state.inventory = state.inventory.filter((i) => i !== 'tinder');
        if (state.selected === 'tinder') state.selected = null;
        setDialogue(state, DIALOGUE.lanternTinder);
        return 'place';
      }
      if (sel === 'glowingJar' && state.tinderInLantern) {
        state.lanternLit = true;
        state.win = true;
        state.winAt = elapsedSeconds(state);
        setDialogue(state, DIALOGUE.lanternLit);
        return 'win';
      }
      if (sel === 'flint') { setDialogue(state, DIALOGUE.lanternFlint); return 'feedback'; }
      if (sel === 'jar') { setDialogue(state, DIALOGUE.lanternJar); return 'feedback'; }
      if (sel === 'glowingJar' && !state.tinderInLantern) {
        setDialogue(state, DIALOGUE.lanternBare);
        return 'feedback';
      }
      if (sel === 'tinder' && state.tinderInLantern) {
        setDialogue(state, DIALOGUE.lanternTinder);
        return 'feedback';
      }
      setDialogue(state, DIALOGUE.lanternBare);
      return 'feedback';
    }
    case 'owl': {
      if (sel === 'tinder') { setDialogue(state, DIALOGUE.tinderOnOwl); return 'feedback'; }
      if (sel === 'jar' || sel === 'glowingJar') { setDialogue(state, DIALOGUE.jarOnOwl); return 'feedback'; }
      setDialogue(state, owlHint(state));
      state.owlTalking = true;
      state.owlTalkingUntil = state.t + 1.6;
      return 'talk';
    }
    default:
      return null;
  }
}

// Per-frame update: walk toward target, then resolve the queued action.
export function update(state, dt) {
  state.t += dt;
  const fox = state.fox;
  if (fox.targetX !== null) {
    const dx = fox.targetX - fox.x;
    const speed = 230;
    if (Math.abs(dx) <= speed * dt) {
      fox.x = fox.targetX;
      fox.targetX = null;
      fox.walking = false;
      if (state.pending) {
        const p = state.pending;
        state.pending = null;
        return resolveHotspot(state, p.kind);
      }
    } else {
      fox.dir = dx > 0 ? 1 : -1;
      fox.walking = true;
      fox.x += Math.sign(dx) * speed * dt;
      fox.phase += dt * 9;
    }
  }
  if (state.owlTalking && state.t > state.owlTalkingUntil) state.owlTalking = false;
  return null;
}

export function resetGame(state) {
  const fresh = createState();
  // Keep the same object identity so main.js references stay valid.
  for (const k of Object.keys(state)) delete state[k];
  Object.assign(state, fresh);
}

export function winSummary(state) {
  const secs = Math.round(state.winAt ?? elapsedSeconds(state));
  const mm = String(Math.floor(secs / 60)).padStart(1, '0');
  const ss = String(secs % 60).padStart(2, '0');
  return { title: WIN_TITLE, sub: WIN_SUB, time: `${mm}:${ss}`, clicks: state.clicks };
}

export { CANVAS_W, HOTSPOTS, ITEMS };
