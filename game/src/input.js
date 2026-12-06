// Ember & the Last Lantern — mouse + keyboard input, hover, hit-testing.
// Original code written for this game.
import { HOTSPOTS, DIALOGUE } from './config.js';
import { hotspotAt, requestHotspot, selectItem, setDialogue, owlHint } from './world.js';

export const INVENTORY_BAR = { x: 340, y: 640, slot: 64, gap: 12, height: 64 };

// Inventory slot rects, computed from the current inventory.
export function slotRects(state) {
  const rects = [];
  state.inventory.forEach((id, i) => {
    rects.push({
      id,
      x: INVENTORY_BAR.x + i * (INVENTORY_BAR.slot + INVENTORY_BAR.gap),
      y: INVENTORY_BAR.y,
      w: INVENTORY_BAR.slot,
      h: INVENTORY_BAR.height,
    });
  });
  return rects;
}

export function slotAt(state, x, y) {
  for (const r of slotRects(state)) {
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return r;
  }
  return null;
}

export function attachInput(canvas, state, sfx) {
  const toGame = (e) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * 1280,
      y: ((e.clientY - rect.top) / rect.height) * 720,
    };
  };

  canvas.addEventListener('mousemove', (e) => {
    const p = toGame(e);
    const h = hotspotAt(state, p.x, p.y);
    state.hover = h ? h.id : null;
    const slot = slotAt(state, p.x, p.y);
    canvas.style.cursor = h || slot ? 'pointer' : 'default';
  });

  canvas.addEventListener('click', (e) => {
    const p = toGame(e);
    const slot = slotAt(state, p.x, p.y);
    if (slot) {
      selectItem(state, slot.id);
      sfx('click');
      return;
    }
    const h = hotspotAt(state, p.x, p.y);
    if (h) {
      const kind = requestHotspot(state, h.id);
      if (kind) sfx('click');
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key >= '1' && e.key <= '4') {
      const idx = Number(e.key) - 1;
      const id = state.inventory[idx];
      if (id) {
        selectItem(state, id);
        sfx('click');
      }
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      const ids = HOTSPOTS.map((h) => h.id);
      const cur = state.highlight ? ids.indexOf(state.highlight) : -1;
      state.highlight = ids[(cur + 1) % ids.length];
      return;
    }
    if (e.key === 'Enter' && state.highlight) {
      requestHotspot(state, state.highlight);
      sfx('click');
      return;
    }
    if (e.key.toLowerCase() === 'h') {
      setDialogue(state, owlHint(state));
      state.owlTalking = true;
      state.owlTalkingUntil = state.t + 1.6;
      return;
    }
    if (e.key.toLowerCase() === 'm') {
      state.muted = !state.muted;
    }
  });
}
