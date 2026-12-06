// Ember & the Last Lantern — draw loop: scene, fox, hotspots, dialogue, inventory, win.
// Original code written for this game.
import { CANVAS_W, CANVAS_H, PALETTE as P, HOTSPOTS, ITEMS } from './config.js';
import {
  drawSky, drawTrees, drawGround, drawTopBranch, drawOwl, drawLog,
  drawLantern, drawFireflies, drawFox, drawVignette, drawItemIcon,
} from './art.js';
import { slotRects } from './input.js';
import { winSummary } from './world.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function render(ctx, state) {
  const t = state.t;
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

  // World
  drawSky(ctx, t);
  drawTrees(ctx);
  drawGround(ctx);
  drawFireflies(ctx, t, state.fireflyCaught);
  drawTopBranch(ctx, t);
  drawLog(ctx, t, state.hasTinder);
  drawOwl(ctx, t, state.owlTalking);
  drawLantern(ctx, t, state.lanternLit, t * 0.6);

  // Fox
  drawFox(ctx, state.fox, t);

  // Hotspot glow rings (pulse) + hover/highlight labels
  const pulse = 0.5 + 0.5 * Math.sin(t * 3);
  for (const h of HOTSPOTS) {
    const active = state.hover === h.id || state.highlight === h.id;
    const hidden = (h.id === 'fireflies' && state.fireflyCaught);
    if (hidden) continue;
    ctx.save();
    ctx.globalAlpha = active ? 0.95 : 0.45 + pulse * 0.25;
    ctx.strokeStyle = active ? P.gold : '#fff3c4';
    ctx.lineWidth = active ? 3.5 : 2;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.arc(h.x, h.y, h.r * (active ? 1.0 : 0.94 + pulse * 0.05), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    if (active) {
      ctx.font = '600 17px system-ui, sans-serif';
      const w = ctx.measureText(h.label).width + 24;
      const lx = Math.max(8, Math.min(CANVAS_W - w - 8, h.x - w / 2));
      const ly = h.y - h.r - 38;
      ctx.fillStyle = P.panel;
      roundRect(ctx, lx, ly, w, 30, 8);
      ctx.fill();
      ctx.strokeStyle = P.panelBorder;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = P.text;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(h.label, lx + w / 2, ly + 16);
    }
  }

  // Title banner
  ctx.font = '700 26px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const title = 'Ember & the Last Lantern';
  const tw = ctx.measureText(title).width + 36;
  ctx.fillStyle = P.panel;
  roundRect(ctx, 640 - tw / 2, 10, tw, 40, 12);
  ctx.fill();
  ctx.strokeStyle = P.panelBorder;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = P.gold;
  ctx.fillText(title, 640, 31);

  // Mute button
  ctx.fillStyle = P.panel;
  roundRect(ctx, 1216, 12, 52, 36, 10);
  ctx.fill();
  ctx.strokeStyle = P.panelBorder;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = P.text;
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillText(state.muted ? 'Muted' : 'Sound', 1242, 31);

  drawVignette(ctx, state.lanternLit, t);

  // Dialogue box (always visible, above inventory)
  const dlg = state.dialogue;
  ctx.fillStyle = P.panel;
  roundRect(ctx, 60, 548, 1160, 76, 12);
  ctx.fill();
  ctx.strokeStyle = P.panelBorder;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = P.gold;
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.fillText(dlg.who + ':', 84, 578);
  ctx.fillStyle = P.text;
  ctx.font = '17px system-ui, sans-serif';
  wrapText(ctx, dlg.text, 84, 604, 1112, 22);

  // Inventory strip
  ctx.fillStyle = P.panel;
  roundRect(ctx, 300, 632, 680, 80, 12);
  ctx.fill();
  ctx.strokeStyle = P.panelBorder;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = P.textDim;
  ctx.font = '600 14px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Pack', 318, 654);
  ctx.fillText('1–4 select · Tab cycle · H hint · M mute', 318, 694);
  for (const r of slotRects(state)) {
    const selected = state.selected === r.id;
    ctx.fillStyle = selected ? 'rgba(255,207,94,0.25)' : 'rgba(255,255,255,0.08)';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? P.gold : 'rgba(216,201,168,0.5)';
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.stroke();
    drawItemIcon(ctx, r.id, r.x + r.w / 2, r.y + r.h / 2 - 4, 44);
    ctx.fillStyle = P.text;
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(ITEMS[r.id].name, r.x + r.w / 2, r.y + r.h - 6);
  }

  // Win overlay
  if (state.win) {
    const s = winSummary(state);
    ctx.fillStyle = 'rgba(12, 6, 24, 0.55)';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.fillStyle = P.panel;
    roundRect(ctx, 340, 220, 600, 260, 16);
    ctx.fill();
    ctx.strokeStyle = P.gold;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = P.gold;
    ctx.font = '700 34px system-ui, sans-serif';
    ctx.fillText(s.title, 640, 285);
    ctx.fillStyle = P.text;
    ctx.font = '17px system-ui, sans-serif';
    ctx.fillText(s.sub, 640, 325);
    ctx.font = '600 19px system-ui, sans-serif';
    ctx.fillText(`Time ${s.time}   ·   Clicks ${s.clicks}`, 640, 365);
    ctx.fillStyle = P.gold;
    roundRect(ctx, 540, 395, 200, 52, 12);
    ctx.fill();
    ctx.fillStyle = '#241505';
    ctx.font = '700 20px system-ui, sans-serif';
    ctx.fillText('Play again', 640, 428);
    state.winButton = { x: 540, y: 395, w: 200, h: 52 };
  } else {
    state.winButton = null;
  }
}

function wrapText(ctx, text, x, y, maxW, lh) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, yy);
      line = w;
      yy += lh;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, yy);
}
