// ORCHARD POST — orchestration: screens, actions, keyboard, demo states for
// screenshots (?shot=cover|title|harvest|win|loss&seed=7), and a small
// window.__orchard handle so a headless play-test can drive a real match.
import { byId } from './cards.js';
import { RIVALS } from './rivals.js';
import { newMatch, plant, undo, dailySeed, intentCard } from './state.js';
import { rivalPlants } from './ai-grower.js';
import { harvest, scoreSide } from './harvest.js';
import { draftChoices } from './draft.js';
import { sfx, toggleMute, isMuted } from './audio.js';
import { bindKeys } from './input.js';
import { titleHTML, tableHTML, draftHTML, endHTML } from './render-table.js';

const stage = document.getElementById('stage');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const seedParam = Number(params.get('seed'));
const cfg = {
  rivalIdx: 0, difficulty: 'orchard',
  seed: Number.isFinite(seedParam) && seedParam > 0 ? seedParam : dailySeed(),
  drafted: [],
};
let state = null;
let screen = 'title'; // title | table | harvest | draft | win | loss

function fit() {
  const s = Math.min(innerWidth / 1280, innerHeight / 720);
  stage.style.transform = `scale(${s})`;
}
addEventListener('resize', fit); fit();

function draftPreview() {
  // Deterministic preview for the title poster (seeded, no state needed).
  const tmp = { rngState: (cfg.seed * 97 + 13) >>> 0 };
  return draftChoices(tmp);
}

function render() {
  if (screen === 'title') {
    stage.innerHTML = titleHTML({ ...cfg, draftPreview: draftPreview() });
    status.textContent = 'Orchard Post title screen. Choose a rival grower and start the harvest round.';
  } else if (screen === 'draft') {
    stage.innerHTML = draftHTML(state);
    status.textContent = 'Draft: pick one of three cards for your deck.';
  } else if (screen === 'win' || screen === 'loss') {
    stage.innerHTML = endHTML(state, screen === 'win');
    status.textContent = screen === 'win' ? 'You win: Market Champion.' : 'You lose: the rival takes the stall.';
  } else {
    state.screen = screen;
    state.muted = isMuted();
    stage.innerHTML = tableHTML(state);
    status.textContent = `Round ${state.round}. Crates you ${state.crates}, ${state.rival.name} ${state.rivalCrates}. Sun ${state.sun}. ${state.message}`;
  }
}

function startMatch(rivalIdx = cfg.rivalIdx) {
  cfg.rivalIdx = ((rivalIdx % RIVALS.length) + RIVALS.length) % RIVALS.length;
  state = newMatch({ seed: cfg.seed + cfg.rivalIdx * 101, rivalIdx: cfg.rivalIdx,
    difficulty: cfg.difficulty, drafted: cfg.drafted });
  screen = 'table';
  render();
}

function doPlant(handIdx, rowIdx) {
  const res = plant(state, handIdx, rowIdx);
  if (res.ok) { res.combo ? sfx.combo() : sfx.plant(); } else { sfx.error(); state.banner = '⚠️ ' + res.msg; }
  render();
  return res;
}

function endTurn() {
  if (screen !== 'table' || state.paused) return null;
  const rivalLines = rivalPlants(state);
  const result = harvest(state);
  state.pendingResult = result;
  state.log = rivalLines.concat(state.log).slice(0, 14);
  if (state.lastHarvest) state.lastHarvest.lines = rivalLines.concat(state.lastHarvest.lines);
  screen = 'harvest';
  sfx.harvest();
  render();
  return result;
}

function continueTurn() {
  if (state.pendingResult) {
    screen = state.pendingResult;
    screen === 'win' ? sfx.win() : sfx.lose();
  } else {
    screen = 'table';
  }
  state.pendingResult = null;
  render();
}

function pickDraft(i) {
  const id = state.draftChoices[i];
  if (!id) return;
  cfg.drafted.push(id);
  sfx.combo();
  startMatch(cfg.rivalIdx + 1);
  state.banner = `🌻 Drafted ${byId[id].name} into your deck!`;
  render();
}

const actions = {
  start: () => { sfx.plant(); startMatch(); },
  rival: el => { cfg.rivalIdx = Number(el.dataset.i); sfx.select(); render(); },
  difficulty: el => { cfg.difficulty = el.dataset.i; sfx.select(); render(); },
  harvest: () => endTurn(),
  continue: () => continueTurn(),
  undo: () => { if (undo(state)) sfx.select(); else { state.banner = 'Nothing to undo.'; sfx.error(); } render(); },
  pause: () => { state.paused = !state.paused; render(); },
  resume: () => { state.paused = false; render(); },
  help: () => { state.help = !state.help; render(); },
  mute: () => { toggleMute(); render(); },
  restart: () => startMatch(),
  rematch: () => startMatch(),
  'to-title': () => { screen = 'title'; render(); },
  'to-draft': () => { state.draftChoices = draftChoices(state); screen = 'draft'; render(); },
  draft: el => pickDraft(Number(el.dataset.i)),
};

stage.addEventListener('click', e => {
  const actionEl = e.target.closest('[data-action]');
  if (actionEl && actions[actionEl.dataset.action]) { actions[actionEl.dataset.action](actionEl); return; }
  if (screen !== 'table' || !state || state.paused || state.help) return;
  const handEl = e.target.closest('[data-hand]');
  if (handEl) {
    const i = Number(handEl.dataset.hand);
    state.selected = state.selected === i ? -1 : i;
    sfx.select(); render(); return;
  }
  const rowEl = e.target.closest('[data-row]');
  if (rowEl) {
    const row = Number(rowEl.dataset.row);
    state.rowCursor = row;
    if (state.selected >= 0) doPlant(state.selected, row); else render();
  }
});

bindKeys(k => {
  if (k === 'm') { toggleMute(); if (state) render(); return; }
  if (screen === 'title') { if (k === 'enter' || k === ' ') actions.start(); return; }
  if (screen === 'harvest') { if (k === 'enter' || k === 'h' || k === ' ') continueTurn(); return; }
  if (screen === 'draft') { const n = Number(k); if (n >= 1 && n <= 3) pickDraft(n - 1); return; }
  if (screen === 'win' || screen === 'loss') {
    if (k === 'enter') screen === 'win' ? actions['to-draft']() : actions.rematch();
    if (k === 'r') actions.rematch();
    return;
  }
  if (!state) return;
  if (k === 'p' || k === 'escape') { state.paused = k === 'escape' ? false : !state.paused; state.help = false; render(); return; }
  if (state.paused || state.help) return;
  const n = Number(k);
  if (n >= 1 && n <= state.hand.length) { state.selected = n - 1; sfx.select(); render(); }
  else if (k === 'arrowleft') { state.rowCursor = (state.rowCursor + 2) % 3; render(); }
  else if (k === 'arrowright') { state.rowCursor = (state.rowCursor + 1) % 3; render(); }
  else if (k === 'enter' && state.selected >= 0) doPlant(state.selected, state.rowCursor);
  else if (k === 'h') endTurn();
  else if (k === 'u') actions.undo();
  else if (k === 'r') actions.restart();
});

// ---- deterministic demo states for screenshots / play-tests ----
function demoState() {
  cfg.rivalIdx = 2; // Madame Plum: purple rows pop against your greens
  state = newMatch({ seed: cfg.seed, rivalIdx: 2, difficulty: 'orchard', drafted: [] });
  Object.assign(state, {
    round: 3, sun: 5, sunMax: 5, weather: 'sun', forecast: 'rain',
    crates: 7, rivalCrates: 5, coins: 34, rivalCoins: 28, selected: 0, rowCursor: 0,
    hand: ['a2', 'p5', 'l4', 'b2', 't3'],
    rivalHand: ['l4', 'b4', 'a5', 'p4', 'l2'],
    rows: [
      [{ id: 'a1', bonus: 0 }, { id: 'a3', bonus: 0 }, { id: 'a6', bonus: 0 }],
      [{ id: 'p1', bonus: 0 }, { id: 'p2', bonus: 0 }, { id: 'p6', bonus: 0 }],
      [{ id: 'b1', bonus: 0 }, { id: 'b5', bonus: 0 }],
    ],
    rivalRows: [
      [{ id: 'l1', bonus: 0 }, { id: 'l2', bonus: 0 }, { id: 'l5', bonus: 0 }],
      [{ id: 'b3', bonus: 0 }, { id: 'b6', bonus: 0 }],
      [{ id: 'a4', bonus: 0 }, { id: 'a7', bonus: 0 }],
    ],
    banner: '🌿 ORCHARD ROW ×2 — all apple in Row 1!',
    message: 'Darling, purple is a strategy. Watch my intent card…',
  });
  state.stats = { planted: 14, combos: 3, bestRow: 24, harvests: 2 };
  return state;
}

const shot = params.get('shot');
if (shot === 'cover' || shot === 'play') { demoState(); screen = 'table'; }
else if (shot === 'harvest') {
  demoState();
  const you = scoreSide(state.rows, state.rowShield, state.weather);
  const rival = scoreSide(state.rivalRows, state.rivalShield, state.weather);
  state.crates += you.crates; state.coins += you.coins;
  state.rivalCrates += rival.crates; state.rivalCoins += rival.coins;
  state.lastHarvest = { you, rival, weather: state.weather, round: state.round, lines: [
    'Your Row 1: 10 yield + 6 ☀️ weather, ORCHARD ROW ×2 (apple) = 32',
    'Your Row 2: 9 yield + 6 ☀️ weather, ORCHARD ROW ×2 (pear) = 30',
    'Your Row 3: 5 yield + 0 ☀️ weather, ORCHARD ROW ×2 (berry) = 10',
    'Madame Plum Row 1: 11 yield + 0 ☀️, ORCHARD ROW ×2 (plum) = 22',
    'Madame Plum Row 2: 12 yield + 0 ☀️, ORCHARD ROW ×2 (berry) = 24',
    'Madame Plum Row 3: 10 yield + 4 ☀️, ORCHARD ROW ×2 (apple) = 28',
    `🧺 You bank ${you.crates} crates + ${you.coins} coins · Madame Plum banks ${rival.crates} crates + ${rival.coins} coins`,
  ] };
  state.pendingResult = null;
  state.round = 4; state.weather = 'rain'; state.forecast = 'wind';
  screen = 'harvest';
}
else if (shot === 'win' || shot === 'loss') {
  demoState();
  Object.assign(state, shot === 'win'
    ? { crates: 12, rivalCrates: 8, coins: 96, rivalCoins: 71, round: 5 }
    : { crates: 6, rivalCrates: 11, coins: 58, rivalCoins: 89, round: 6 });
  screen = shot;
}
else if (shot === 'draft') { demoState(); state.draftChoices = ['a5', 't3', 'b8']; screen = 'draft'; }

render();

// Headless play-test handle (also handy in devtools).
window.__orchard = {
  get state() { return state; }, get screen() { return screen; }, cfg,
  start: () => actions.start(),
  select: i => { state.selected = i; render(); },
  plantSelected: row => doPlant(state.selected, row),
  endTurn, continueTurn, pickDraft,
  toDraft: () => actions['to-draft'](),
  intent: () => intentCard(state),
};
