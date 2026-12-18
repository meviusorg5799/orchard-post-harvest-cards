// Match state and the planting rules. Deterministic: one seeded RNG drives
// every shuffle and weather draw, so ?seed=7 always deals the same orchard.
import { CARDS, byId, buildDeck } from './cards.js';
import { RIVALS, DIFFICULTIES } from './rivals.js';
import { WEATHER_IDS } from './weather.js';

export const TARGET_CRATES = 10;
export const MAX_ROUNDS = 6;
export const ROW_CAP = 4;

export function rand(state) { // mulberry32
  state.rngState = (state.rngState + 0x6D2B79F5) >>> 0;
  let t = state.rngState;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export function shuffle(state, arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand(state) * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const pickWeather = state => WEATHER_IDS[Math.floor(rand(state) * WEATHER_IDS.length)];

export function dailySeed() {
  const d = new Date();
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
}

export function newMatch({ seed = dailySeed(), rivalIdx = 0, difficulty = 'orchard', drafted = [] } = {}) {
  const rival = RIVALS[rivalIdx % RIVALS.length];
  const state = {
    screen: 'table', seed, rivalIdx, rival, difficulty,
    diff: DIFFICULTIES.find(d => d.id === difficulty) || DIFFICULTIES[1],
    rngState: (seed * 2654435761) >>> 0,
    round: 1, sun: 3, sunMax: 3,
    hand: [], deck: [], rows: [[], [], []], rowShield: [false, false, false],
    rivalHand: [], rivalDeck: [], rivalRows: [[], [], []], rivalShield: [false, false, false],
    weather: 'sun', forecast: 'rain',
    crates: 0, rivalCrates: 0, coins: 0, rivalCoins: 0,
    selected: -1, rowCursor: 0, banner: '', message: rival.lines[0],
    log: [], lastHarvest: null, drafted: drafted.slice(),
    stats: { planted: 0, combos: 0, bestRow: 0, harvests: 0 },
    paused: false, help: false, undoStack: [], draftChoices: [], justPlanted: null,
  };
  state.deck = shuffle(state, buildDeck(null, drafted));
  state.rivalDeck = shuffle(state, buildDeck(rival.suit));
  state.weather = pickWeather(state);
  state.forecast = pickWeather(state);
  draw(state, 'you', 5);
  draw(state, 'rival', 5);
  return state;
}

export function draw(state, who, n) {
  const hand = who === 'you' ? state.hand : state.rivalHand;
  let deck = who === 'you' ? state.deck : state.rivalDeck;
  for (let i = 0; i < n; i++) {
    if (!deck.length) deck = shuffle(state, buildDeck(who === 'rival' ? state.rival.suit : null, state.drafted));
    if (hand.length < 7) hand.push(deck.pop());
  }
  if (who === 'you') state.deck = deck; else state.rivalDeck = deck;
}

// The rival's revealed intent: the card they mean to plant next.
export const intentCard = state => (state.rivalHand.length ? byId[state.rivalHand[0]] : null);

function snapshot(state) {
  return JSON.stringify({
    hand: state.hand, deck: state.deck, rows: state.rows, rowShield: state.rowShield,
    sun: state.sun, coins: state.coins, selected: state.selected,
    stats: state.stats, rngState: state.rngState,
  });
}
export function undo(state) {
  const snap = state.undoStack.pop();
  if (!snap) return false;
  Object.assign(state, JSON.parse(snap));
  state.banner = '↩ Planting undone';
  return true;
}

const EFFECTS = {
  sun1: (s) => { s.sun += 1; return '+1 ☀️'; },
  sun2: (s) => { s.sun += 2; return '+2 ☀️'; },
  coins2: (s) => { s.coins += 2; return '+2 🪙'; },
  coins3: (s) => { s.coins += 3; return '+3 🪙'; },
  coins4: (s) => { s.coins += 4; return '+4 🪙'; },
  draw1: (s) => { draw(s, 'you', 1); return 'drew a card'; },
  draw2: (s) => { draw(s, 'you', 2); return 'drew 2 cards'; },
  row2: (s, row) => { s.rows[row][s.rows[row].length - 1].bonus += 2; return 'row +2 yield'; },
  row3: (s, row) => { s.rows[row][s.rows[row].length - 1].bonus += 3; return 'row +3 yield'; },
  shield: (s, row) => { s.rowShield[row] = true; return 'row weather-proof 🛡️'; },
};

// Plant hand[handIdx] into rows[rowIdx]. Returns {ok, msg, combo}.
export function plant(state, handIdx, rowIdx) {
  const id = state.hand[handIdx];
  if (!id) return { ok: false, msg: 'Pick a card first.' };
  const card = byId[id];
  if (state.rows[rowIdx].length >= ROW_CAP) return { ok: false, msg: `Row ${rowIdx + 1} is full (4 cards).` };
  if (card.cost > state.sun) return { ok: false, msg: `Not enough sun: ${card.name} costs ${card.cost} ☀️, you have ${state.sun}.` };
  state.undoStack.push(snapshot(state));
  state.hand.splice(handIdx, 1);
  state.sun -= card.cost;
  state.rows[rowIdx].push({ id, bonus: 0 });
  state.stats.planted++;
  state.justPlanted = { side: 'you', row: rowIdx, idx: state.rows[rowIdx].length - 1 };
  let note = '';
  if (card.effect && EFFECTS[card.effect]) note = EFFECTS[card.effect](state, rowIdx);
  const row = state.rows[rowIdx];
  const combo = row.length >= 2 && row.every(e => byId[e.id].suit === card.suit);
  state.selected = -1;
  state.message = `${card.name} planted in Row ${rowIdx + 1}${note ? ' — ' + note : ''}.`;
  state.banner = combo ? `🌿 ORCHARD ROW ×2 — all ${card.suit} in Row ${rowIdx + 1}!` : '';
  if (combo) state.stats.combos++;
  return { ok: true, msg: state.message, combo };
}

export { CARDS, byId };
