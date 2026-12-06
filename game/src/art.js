// Ember & the Last Lantern — all painting, drawn procedurally on canvas.
// Original art code written for this game; no external assets.
import { CANVAS_W, CANVAS_H, PALETTE as P } from './config.js';

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Fixed star field + firefly home positions, generated deterministically.
const stars = [];
{
  const r = rng(1234);
  for (let i = 0; i < 110; i++) {
    stars.push({ x: r() * CANVAS_W, y: r() * 300, r: 0.6 + r() * 1.6, tw: r() * Math.PI * 2 });
  }
}
const fireflyHome = [];
{
  const r = rng(777);
  for (let i = 0; i < 14; i++) {
    fireflyHome.push({ x: 940 + r() * 150, y: 360 + r() * 140, ph: r() * Math.PI * 2, sp: 0.4 + r() * 0.8 });
  }
}

function pine(ctx, x, baseY, h, w, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, baseY - h);
  ctx.lineTo(x - w / 2, baseY - h * 0.55);
  ctx.lineTo(x - w * 0.28, baseY - h * 0.55);
  ctx.lineTo(x - w * 0.62, baseY - h * 0.2);
  ctx.lineTo(x - w * 0.3, baseY - h * 0.2);
  ctx.lineTo(x - w * 0.7, baseY);
  ctx.lineTo(x + w * 0.7, baseY);
  ctx.lineTo(x + w * 0.3, baseY - h * 0.2);
  ctx.lineTo(x + w * 0.62, baseY - h * 0.2);
  ctx.lineTo(x + w * 0.28, baseY - h * 0.55);
  ctx.lineTo(x + w / 2, baseY - h * 0.55);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(x - 3, baseY - 6, 6, 10);
}

function mushroom(ctx, x, y, s, cap) {
  ctx.fillStyle = '#efe0c2';
  ctx.fillRect(x - 2 * s, y - 8 * s, 4 * s, 10 * s);
  ctx.fillStyle = cap;
  ctx.beginPath();
  ctx.arc(x, y - 8 * s, 10 * s, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff3dd';
  ctx.beginPath();
  ctx.arc(x - 4 * s, y - 13 * s, 1.6 * s, 0, Math.PI * 2);
  ctx.arc(x + 3 * s, y - 15 * s, 1.3 * s, 0, Math.PI * 2);
  ctx.fill();
}

export function drawSky(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  g.addColorStop(0, P.skyTop);
  g.addColorStop(0.45, P.skyMid);
  g.addColorStop(0.75, P.skyLow);
  g.addColorStop(1, P.horizon);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Stars
  for (const s of stars) {
    const a = 0.35 + 0.45 * Math.abs(Math.sin(t * 0.7 + s.tw));
    ctx.globalAlpha = a;
    ctx.fillStyle = '#fff8e0';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Moon
  const mx = 1090, my = 105;
  const mg = ctx.createRadialGradient(mx, my, 10, mx, my, 120);
  mg.addColorStop(0, P.moonGlow);
  mg.addColorStop(1, 'rgba(247,234,208,0)');
  ctx.fillStyle = mg;
  ctx.fillRect(mx - 130, my - 130, 260, 260);
  ctx.fillStyle = P.moon;
  ctx.beginPath();
  ctx.arc(mx, my, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(190,170,140,0.5)';
  ctx.beginPath();
  ctx.arc(mx - 16, my - 8, 9, 0, Math.PI * 2);
  ctx.arc(mx + 14, my + 14, 6, 0, Math.PI * 2);
  ctx.arc(mx + 20, my - 18, 5, 0, Math.PI * 2);
  ctx.fill();
}

export function drawTrees(ctx) {
  // Far pines
  for (let i = 0; i < 9; i++) pine(ctx, 30 + i * 150, 470, 190 + (i % 3) * 40, 130, P.pineFar);
  // Mid pines
  pine(ctx, 90, 500, 260, 150, P.pineMid);
  pine(ctx, 420, 505, 300, 170, P.pineMid);
  pine(ctx, 700, 500, 240, 150, P.pineMid);
  pine(ctx, 1240, 505, 280, 170, P.pineMid);
  // Near pines framing edges
  pine(ctx, -10, 560, 330, 190, P.pineNear);
  pine(ctx, 1300, 570, 340, 200, P.pineNear);
}

export function drawGround(ctx) {
  const g = ctx.createLinearGradient(0, 440, 0, CANVAS_H);
  g.addColorStop(0, P.grassLight);
  g.addColorStop(0.5, P.grass);
  g.addColorStop(1, P.grassDark);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.quadraticCurveTo(400, 440, 760, 465);
  ctx.quadraticCurveTo(1050, 485, CANVAS_W, 460);
  ctx.lineTo(CANVAS_W, CANVAS_H);
  ctx.lineTo(0, CANVAS_H);
  ctx.closePath();
  ctx.fill();
  // Grass tufts
  ctx.strokeStyle = 'rgba(120,170,90,0.6)';
  ctx.lineWidth = 2;
  const r = rng(42);
  for (let i = 0; i < 90; i++) {
    const x = r() * CANVAS_W;
    const y = 478 + r() * 58;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 4, y - 8 - r() * 6);
    ctx.moveTo(x + 3, y);
    ctx.lineTo(x + 6, y - 9 - r() * 5);
    ctx.stroke();
  }
  // Stream bottom-right
  ctx.fillStyle = P.stream;
  ctx.beginPath();
  ctx.moveTo(1010, CANVAS_H);
  ctx.bezierCurveTo(1020, 640, 1120, 620, 1180, 640);
  ctx.bezierCurveTo(1230, 656, 1260, 680, CANVAS_W, 690);
  ctx.lineTo(CANVAS_W, CANVAS_H);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = P.streamLight;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(1050, 690);
  ctx.quadraticCurveTo(1120, 665, 1200, 685);
  ctx.moveTo(1080, 710);
  ctx.quadraticCurveTo(1150, 690, 1230, 705);
  ctx.stroke();
  // Mushrooms
  mushroom(ctx, 620, 522, 1.1, '#c65a4e');
  mushroom(ctx, 648, 534, 0.8, '#c65a4e');
  mushroom(ctx, 360, 528, 0.9, '#d98a3d');
  mushroom(ctx, 60, 526, 1.0, '#c65a4e');
}

export function drawTopBranch(ctx, t) {
  // Big branch across the top, lantern hangs from it.
  ctx.strokeStyle = P.branch;
  ctx.lineCap = 'round';
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.moveTo(620, -10);
  ctx.quadraticCurveTo(760, 40, 905, 60);
  ctx.quadraticCurveTo(1010, 72, 1120, 30);
  ctx.stroke();
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(700, 8);
  ctx.quadraticCurveTo(760, 60, 800, 96);
  ctx.moveTo(980, 48);
  ctx.quadraticCurveTo(1020, 90, 1040, 118);
  ctx.stroke();
  // Leaves
  ctx.fillStyle = '#2c4a26';
  const r = rng(9);
  for (let i = 0; i < 16; i++) {
    const x = 640 + r() * 460;
    const y = 4 + r() * 52;
    ctx.beginPath();
    ctx.ellipse(x, y, 16 + r() * 10, 8 + r() * 5, (r() - 0.5) * 0.8, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawOwl(ctx, t, talking) {
  const x = 205, y = 150;
  const bob = Math.sin(t * 1.4) * 2;
  const blink = (t % 4.2) < 0.12;
  // Perch branch
  ctx.strokeStyle = P.branch;
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(110, 190);
  ctx.quadraticCurveTo(200, 168, 310, 185);
  ctx.stroke();
  ctx.fillStyle = '#2c4a26';
  ctx.beginPath();
  ctx.ellipse(130, 172, 18, 9, -0.4, 0, Math.PI * 2);
  ctx.ellipse(295, 168, 16, 8, 0.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(x, y + bob);
  // Body
  ctx.fillStyle = P.owlBrown;
  ctx.beginPath();
  ctx.ellipse(0, 8, 34, 44, 0, 0, Math.PI * 2);
  ctx.fill();
  // Belly
  ctx.fillStyle = P.owlCream;
  ctx.beginPath();
  ctx.ellipse(0, 22, 20, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wings
  ctx.fillStyle = '#5d4326';
  ctx.beginPath();
  ctx.ellipse(-30, 10, 10, 26, 0.25, 0, Math.PI * 2);
  ctx.ellipse(30, 10, 10, 26, -0.25, 0, Math.PI * 2);
  ctx.fill();
  // Ear tufts
  ctx.fillStyle = P.owlBrown;
  ctx.beginPath();
  ctx.moveTo(-24, -28);
  ctx.lineTo(-30, -48);
  ctx.lineTo(-12, -34);
  ctx.closePath();
  ctx.moveTo(24, -28);
  ctx.lineTo(30, -48);
  ctx.lineTo(12, -34);
  ctx.closePath();
  ctx.fill();
  // Head
  ctx.beginPath();
  ctx.arc(0, -18, 30, 0, Math.PI * 2);
  ctx.fill();
  // Face disc
  ctx.fillStyle = P.owlCream;
  ctx.beginPath();
  ctx.arc(-13, -18, 14, 0, Math.PI * 2);
  ctx.arc(13, -18, 14, 0, Math.PI * 2);
  ctx.fill();
  // Eyes
  if (blink) {
    ctx.strokeStyle = '#2a1c10';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-19, -18); ctx.lineTo(-7, -18);
    ctx.moveTo(7, -18); ctx.lineTo(19, -18);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#f7b731';
    ctx.beginPath();
    ctx.arc(-13, -18, 6, 0, Math.PI * 2);
    ctx.arc(13, -18, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1d1408';
    ctx.beginPath();
    ctx.arc(-13, -18, 2.8, 0, Math.PI * 2);
    ctx.arc(13, -18, 2.8, 0, Math.PI * 2);
    ctx.fill();
  }
  // Beak
  ctx.fillStyle = '#e89a3c';
  ctx.beginPath();
  ctx.moveTo(-5, -10);
  ctx.lineTo(5, -10);
  ctx.lineTo(0, -2);
  ctx.closePath();
  ctx.fill();
  // Talons
  ctx.strokeStyle = '#e89a3c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-12, 50); ctx.lineTo(-12, 56);
  ctx.moveTo(12, 50); ctx.lineTo(12, 56);
  ctx.stroke();
  ctx.restore();
}

export function drawLog(ctx, t, hasTinder) {
  const x = 165, y = 470;
  ctx.save();
  ctx.translate(x, y);
  // Log body
  ctx.fillStyle = P.log;
  ctx.beginPath();
  ctx.ellipse(0, 0, 92, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.logDark;
  ctx.beginPath();
  ctx.ellipse(0, 6, 92, 30, 0, 0, Math.PI);
  ctx.fill();
  // Hollow opening
  ctx.fillStyle = '#150c05';
  ctx.beginPath();
  ctx.ellipse(52, -2, 26, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  if (hasTinder) {
    ctx.fillStyle = '#d9a05b';
    ctx.beginPath();
    ctx.ellipse(52, 2, 16, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b07f3e';
    ctx.lineWidth = 1.5;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(52 + i * 5, -4);
      ctx.lineTo(52 + i * 6, 8);
      ctx.stroke();
    }
  }
  // Bark lines
  ctx.strokeStyle = 'rgba(30,18,8,0.7)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-70, -18); ctx.quadraticCurveTo(0, -26, 70, -16);
  ctx.moveTo(-80, 2); ctx.quadraticCurveTo(0, -6, 78, 4);
  ctx.stroke();
  // Moss
  ctx.fillStyle = '#4a6b35';
  ctx.beginPath();
  ctx.ellipse(-30, -26, 26, 8, 0, 0, Math.PI * 2);
  ctx.ellipse(20, -30, 18, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawLantern(ctx, t, lit, sway) {
  const x = 905, y = 205 + Math.sin(sway) * 3;
  ctx.save();
  ctx.translate(x, y);
  // Chain
  ctx.strokeStyle = '#1c1a20';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -62);
  ctx.lineTo(0, -34);
  ctx.stroke();
  // Glow halo when lit
  if (lit) {
    const g = ctx.createRadialGradient(0, 0, 8, 0, 0, 150);
    g.addColorStop(0, P.lanternGlow);
    g.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 150, 0, Math.PI * 2);
    ctx.fill();
  }
  // Cap + ring
  ctx.fillStyle = '#1c1a20';
  ctx.beginPath();
  ctx.arc(0, -34, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-16, -32, 32, 6);
  // Body frame
  ctx.fillStyle = lit ? '#6b4a1f' : P.lanternDark;
  ctx.beginPath();
  ctx.moveTo(-26, -26);
  ctx.lineTo(26, -26);
  ctx.lineTo(20, 30);
  ctx.lineTo(-20, 30);
  ctx.closePath();
  ctx.fill();
  // Glass
  if (lit) {
    const gg = ctx.createLinearGradient(0, -22, 0, 26);
    gg.addColorStop(0, '#ffe9a8');
    gg.addColorStop(0.5, '#ffca6a');
    gg.addColorStop(1, '#f39c2e');
    ctx.fillStyle = gg;
    ctx.beginPath();
    ctx.moveTo(-19, -20);
    ctx.lineTo(19, -20);
    ctx.lineTo(15, 24);
    ctx.lineTo(-15, 24);
    ctx.closePath();
    ctx.fill();
    // Flame
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.ellipse(0, 6 + Math.sin(t * 9) * 1.5, 7, 12 + Math.sin(t * 7) * 2, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#17141d';
    ctx.beginPath();
    ctx.moveTo(-19, -20);
    ctx.lineTo(19, -20);
    ctx.lineTo(15, 24);
    ctx.lineTo(-15, 24);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(120,110,140,0.5)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-19, -2); ctx.lineTo(19, -2);
    ctx.stroke();
  }
  // Base
  ctx.fillStyle = '#1c1a20';
  ctx.fillRect(-22, 28, 44, 6);
  ctx.restore();
}

export function drawFireflies(ctx, t, caught) {
  const n = caught ? 13 : 14;
  for (let i = 0; i < n; i++) {
    const f = fireflyHome[i];
    const x = f.x + Math.sin(t * f.sp + f.ph) * 22;
    const y = f.y + Math.cos(t * f.sp * 1.3 + f.ph) * 16;
    const a = 0.35 + 0.65 * Math.abs(Math.sin(t * 2 + f.ph * 3));
    const g = ctx.createRadialGradient(x, y, 0, x, y, 14);
    g.addColorStop(0, `rgba(255,224,102,${a})`);
    g.addColorStop(1, 'rgba(255,224,102,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    ctx.arc(x, y, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Fox: facing right by default; flip with ctx scale when walking left.
export function drawFox(ctx, fox, t) {
  const { x, y, dir, walking, phase } = fox;
  const breathe = Math.sin(t * 2.2) * 1.5;
  const blink = (t % 3.6) < 0.12;
  const bob = walking ? Math.abs(Math.sin(phase)) * 5 : 0;
  const earTwitch = Math.sin(t * 0.9) > 0.96 ? -4 : 0;
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(dir, 1);
  // Tail (behind body), swaying
  const sway = Math.sin(t * 1.8) * 6;
  ctx.fillStyle = P.foxOrange;
  ctx.beginPath();
  ctx.moveTo(-26, -18);
  ctx.quadraticCurveTo(-58, -30 + sway, -62, -6 + sway * 0.5);
  ctx.quadraticCurveTo(-58, 6, -34, 2);
  ctx.quadraticCurveTo(-20, -2, -26, -18);
  ctx.fill();
  ctx.fillStyle = P.foxCream;
  ctx.beginPath();
  ctx.moveTo(-52, -16 + sway * 0.7);
  ctx.quadraticCurveTo(-62, -8 + sway * 0.5, -58, 0);
  ctx.quadraticCurveTo(-48, -2, -44, -8);
  ctx.closePath();
  ctx.fill();
  // Back leg
  ctx.fillStyle = P.foxDark;
  const legSwing = walking ? Math.sin(phase) * 10 : 0;
  ctx.beginPath();
  ctx.ellipse(-14, -8 + legSwing * 0.3, 8, 16, 0.2, 0, Math.PI * 2);
  ctx.fill();
  // Body
  ctx.fillStyle = P.foxOrange;
  ctx.beginPath();
  ctx.ellipse(0, -26 + breathe * 0.4, 36, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  // Belly patch
  ctx.fillStyle = P.foxCream;
  ctx.beginPath();
  ctx.ellipse(4, -16, 22, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  // Front leg
  ctx.fillStyle = P.foxOrange;
  ctx.beginPath();
  ctx.ellipse(18, -8 - legSwing * 0.3, 8, 16, -0.15, 0, Math.PI * 2);
  ctx.fill();
  // Head
  ctx.save();
  ctx.translate(30, -52 + breathe * 0.3);
  // Ears
  ctx.fillStyle = P.foxOrange;
  ctx.beginPath();
  ctx.moveTo(-12, -8);
  ctx.lineTo(-16, -30 + earTwitch);
  ctx.lineTo(-2, -16);
  ctx.closePath();
  ctx.moveTo(10, -10);
  ctx.lineTo(14, -32);
  ctx.lineTo(22, -12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f6c88f';
  ctx.beginPath();
  ctx.moveTo(-11, -12);
  ctx.lineTo(-14, -26 + earTwitch);
  ctx.lineTo(-5, -16);
  ctx.closePath();
  ctx.fill();
  // Skull
  ctx.fillStyle = P.foxOrange;
  ctx.beginPath();
  ctx.arc(2, -4, 20, 0, Math.PI * 2);
  ctx.fill();
  // White cheek + muzzle
  ctx.fillStyle = P.foxCream;
  ctx.beginPath();
  ctx.ellipse(12, 2, 13, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  // Nose
  ctx.fillStyle = '#2a1a12';
  ctx.beginPath();
  ctx.arc(23, -2, 3.4, 0, Math.PI * 2);
  ctx.fill();
  // Eye
  if (blink) {
    ctx.strokeStyle = '#2a1a12';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(4, -10); ctx.lineTo(12, -10);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#2a1a12';
    ctx.beginPath();
    ctx.arc(8, -10, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(9, -11, 1.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.restore();
}

export function drawVignette(ctx, lit, t) {
  const g = ctx.createRadialGradient(640, 360, 300, 640, 360, 800);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, lit ? 'rgba(20,8,0,0.25)' : 'rgba(10,4,24,0.45)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
}

// Inventory item icons, drawn in a 44x44 slot.
export function drawItemIcon(ctx, id, x, y, size) {
  const s = size / 44;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (id === 'flint') {
    ctx.fillStyle = '#8d97a3';
    ctx.beginPath();
    ctx.moveTo(-14, 6);
    ctx.lineTo(-6, -14);
    ctx.lineTo(12, -10);
    ctx.lineTo(16, 8);
    ctx.lineTo(2, 16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#b9c2cc';
    ctx.beginPath();
    ctx.moveTo(-6, -14);
    ctx.lineTo(12, -10);
    ctx.lineTo(6, 2);
    ctx.lineTo(-8, -2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5d6770';
    ctx.beginPath();
    ctx.arc(2, 2, 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'jar' || id === 'glowingJar') {
    const glow = id === 'glowingJar';
    if (glow) {
      const g = ctx.createRadialGradient(0, 2, 2, 0, 2, 24);
      g.addColorStop(0, 'rgba(255,224,102,0.8)');
      g.addColorStop(1, 'rgba(255,224,102,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 2, 24, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = glow ? 'rgba(255,240,170,0.85)' : 'rgba(200,225,240,0.55)';
    ctx.strokeStyle = '#d8e6f0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-9, -14);
    ctx.lineTo(9, -14);
    ctx.lineTo(12, -8);
    ctx.lineTo(12, 12);
    ctx.quadraticCurveTo(12, 18, 6, 18);
    ctx.lineTo(-6, 18);
    ctx.quadraticCurveTo(-12, 18, -12, 12);
    ctx.lineTo(-12, -8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#8a6b4a';
    ctx.fillRect(-11, -18, 22, 5);
    if (glow) {
      ctx.fillStyle = '#fff3b0';
      ctx.beginPath();
      ctx.arc(-3, 4, 3, 0, Math.PI * 2);
      ctx.arc(4, 8, 2.4, 0, Math.PI * 2);
      ctx.arc(2, -2, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (id === 'tinder') {
    ctx.strokeStyle = '#d9a05b';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 6 - 4, -12);
      ctx.quadraticCurveTo(i * 7, 0, i * 5 + 3, 14);
      ctx.stroke();
    }
    ctx.strokeStyle = '#b07f3e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-12, 8);
    ctx.lineTo(12, -6);
    ctx.stroke();
  }
  ctx.restore();
}
