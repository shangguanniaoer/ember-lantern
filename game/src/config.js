// Ember & the Last Lantern — configuration: canvas, palette, hotspots, items, dialogue.
// All original content written for this game.
export const CANVAS_W = 1280;
export const CANVAS_H = 720;

export const PALETTE = {
  skyTop: '#2b1d4e',
  skyMid: '#5b2f63',
  skyLow: '#c96f3f',
  horizon: '#e89a55',
  moon: '#f7ead0',
  moonGlow: 'rgba(247, 234, 208, 0.35)',
  pineFar: '#241a3d',
  pineMid: '#1c2b33',
  pineNear: '#14231f',
  grass: '#2f4a2a',
  grassLight: '#4a6b35',
  grassDark: '#1e3319',
  stream: '#3f6d8e',
  streamLight: '#7fb3cc',
  log: '#5a3d26',
  logDark: '#3d2817',
  branch: '#3a2a1c',
  lanternDark: '#2e2a33',
  lanternLit: '#ffca6a',
  lanternGlow: 'rgba(255, 190, 90, 0.55)',
  foxOrange: '#e07830',
  foxLight: '#f6c88f',
  foxDark: '#8a4a1e',
  foxCream: '#fff3dd',
  owlBrown: '#7a5a3a',
  owlCream: '#efe0c2',
  firefly: '#ffe066',
  fireflyGlow: 'rgba(255, 224, 102, 0.5)',
  panel: 'rgba(20, 14, 34, 0.82)',
  panelBorder: '#8a6bb0',
  text: '#fdf6e3',
  textDim: '#d8c9a8',
  gold: '#ffcf5e',
};

export const HOTSPOTS = [
  { id: 'lantern', label: 'The Old Lantern', x: 905, y: 205, r: 62 },
  { id: 'owl', label: 'Hoot the Owl', x: 205, y: 150, r: 70 },
  { id: 'log', label: 'Hollow Log', x: 165, y: 470, r: 70 },
  { id: 'fireflies', label: 'Firefly Swarm', x: 1010, y: 430, r: 80 },
];

export const ITEMS = {
  flint: { id: 'flint', name: 'Flint', desc: 'A grey spark-stone.' },
  jar: { id: 'jar', name: 'Empty Jar', desc: 'A glass jar, waiting for light.' },
  tinder: { id: 'tinder', name: 'Dry Tinder', desc: 'Soft, dry bark shavings.' },
  glowingJar: { id: 'glowingJar', name: 'Glowing Jar', desc: 'A firefly glows inside.' },
};

export const DIALOGUE = {
  intro: { who: 'Ember', text: "The old lantern's gone dark — and night is coming. I have to relight it." },
  logFirst: { who: 'Ember', text: 'Dry tinder! Just what a cold lantern needs.' },
  logEmpty: { who: 'Ember', text: 'Only old leaves in here now. The tinder is safe in my pack.' },
  fireflyCatch: { who: 'Ember', text: 'A firefly! It glows like a tiny star.' },
  fireflyNoJar: { who: 'Ember', text: 'The fireflies dance just out of reach. If only I had something to catch one in…' },
  fireflyAgain: { who: 'Ember', text: 'One little light is enough. The rest can keep dancing.' },
  lanternTinder: { who: 'Ember', text: 'Tinder tucked inside the lantern. Now it needs a spark of light.' },
  lanternLit: { who: 'Ember', text: 'It burns! The clearing glows again — night can wait a little longer.' },
  lanternFlint: { who: 'Ember', text: 'Too damp to spark — the lantern needs dry tinder first.' },
  lanternJar: { who: 'Ember', text: 'The jar is empty. A firefly would light this tinder beautifully.' },
  lanternBare: { who: 'Ember', text: 'Cold and dark. It needs dry tinder — and then a little light.' },
  lanternDone: { who: 'Ember', text: 'Warm gold light, all through the clearing. We did it!' },
  jarOnLog: { who: 'Ember', text: 'Nothing to catch in there.' },
  flintOnLog: { who: 'Ember', text: 'No spark needed here — just my paws.' },
  tinderOnOwl: { who: 'Hoot', text: 'Tinder? Save it for the lantern, little fox.' },
  jarOnOwl: { who: 'Hoot', text: 'A jar? The fireflies are the ones with light, not me.' },
  owlBeforeTinder: { who: 'Hoot', text: 'Something rustles in the old log, little fox…' },
  owlAfterTinder: { who: 'Hoot', text: 'Fireflies carry light. Your jar is empty, no?' },
  owlAfterJar: { who: 'Hoot', text: 'The lantern is ready — give it your light.' },
  owlAfterWin: { who: 'Hoot', text: 'Hoo! The clearing shines again. Well done, little fox.' },
  hintKey: { who: 'Hoot', text: 'Ask away, little fox. I watch this clearing all night long.' },
  owlGeneric: { who: 'Hoot', text: 'Hoo… the night is young, and so is your courage.' },
  walkTo: { who: 'Ember', text: 'On my way!' },
};

export const WIN_TITLE = 'The lantern burns again!';
export const WIN_SUB = 'Ember lit the old lantern, and the clearing glows warm through the night.';
