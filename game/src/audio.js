// Ember & the Last Lantern — tiny WebAudio chimes, all synthesized, no files.
// Original code written for this game.

let ctx = null;

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function tone(freq, when, dur, type, vol) {
  const c = ac();
  if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0, c.currentTime + when);
  g.gain.linearRampToValueAtTime(vol, c.currentTime + when + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + when + dur);
  o.connect(g).connect(c.destination);
  o.start(c.currentTime + when);
  o.stop(c.currentTime + when + dur + 0.05);
}

export function playSound(kind, muted) {
  if (muted) return;
  try {
    if (kind === 'pickup') {
      tone(660, 0, 0.18, 'sine', 0.12);
      tone(990, 0.08, 0.22, 'sine', 0.1);
    } else if (kind === 'click') {
      tone(440, 0, 0.08, 'triangle', 0.08);
    } else if (kind === 'place') {
      tone(520, 0, 0.15, 'triangle', 0.1);
      tone(780, 0.1, 0.18, 'triangle', 0.08);
    } else if (kind === 'talk') {
      tone(392, 0, 0.12, 'sine', 0.09);
      tone(523, 0.1, 0.16, 'sine', 0.09);
    } else if (kind === 'win') {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.5, 'sine', 0.12));
      tone(262, 0, 0.9, 'triangle', 0.05);
    } else if (kind === 'feedback') {
      tone(330, 0, 0.14, 'sine', 0.07);
    }
  } catch (_) {
    // Audio is decorative; never break the game.
  }
}
