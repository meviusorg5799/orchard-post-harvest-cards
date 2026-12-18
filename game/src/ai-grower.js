// Rival grower AI: plants its revealed intent first, then (by difficulty and
// ladder skill) more cards, always favouring rows already growing its suit
// so it chases the Orchard Row ×2 combo just like you do.
import { byId } from './cards.js';
import { ROW_CAP, draw } from './state.js';
import { weatherMod } from './weather.js';

function bestRow(state, card) {
  let best = -1, bestScore = -Infinity;
  state.rivalRows.forEach((row, i) => {
    if (row.length >= ROW_CAP) return;
    let s = weatherMod(state.weather, card.suit);
    if (row.length && row.every(e => byId[e.id].suit === card.suit)) s += 6 + row.length * 2; // combo chase
    if (!row.length) s += 1;
    if (card.suit === state.rival.suit) s += 2;
    if (s > bestScore) { bestScore = s; best = i; }
  });
  return best;
}

// Plant up to N rival cards within a sun budget. Returns log lines.
export function rivalPlants(state) {
  const plays = state.diff.rivalPlays + (state.rival.skill >= 3 ? 1 : 0);
  let sun = state.sunMax + state.diff.rivalSunBonus;
  const lines = [];
  for (let n = 0; n < plays; n++) {
    // Intent card first, then best affordable yield-per-sun.
    let idx = 0;
    if (n > 0) {
      let bestVal = -Infinity;
      state.rivalHand.forEach((id, i) => {
        const c = byId[id];
        if (c.cost > sun) return;
        const v = c.yield + weatherMod(state.weather, c.suit) + (c.suit === state.rival.suit ? 1.5 : 0) - c.cost * 0.4;
        if (v > bestVal) { bestVal = v; idx = i; }
      });
      if (bestVal === -Infinity) break;
    }
    const id = state.rivalHand[idx];
    if (!id) break;
    const card = byId[id];
    if (card.cost > sun && n > 0) break;
    const row = bestRow(state, card);
    if (row < 0) break;
    state.rivalHand.splice(idx, 1);
    sun -= card.cost;
    state.rivalRows[row].push({ id, bonus: 0 });
    if (card.effect === 'shield') state.rivalShield[row] = true;
    if (card.effect === 'row2' || card.effect === 'row3') {
      state.rivalRows[row][state.rivalRows[row].length - 1].bonus += card.effect === 'row2' ? 2 : 3;
    }
    if (card.effect && card.effect.startsWith('coins')) state.rivalCoins += Number(card.effect.slice(5));
    if (card.effect && card.effect.startsWith('draw')) draw(state, 'rival', Number(card.effect.slice(4)));
    const combo = state.rivalRows[row].length >= 2 &&
      state.rivalRows[row].every(e => byId[e.id].suit === card.suit);
    lines.push(`${state.rival.fruit} ${state.rival.name} plants ${card.name} (${card.yield} yield) in Row ${row + 1}${combo ? ' — ORCHARD ROW ×2 brewing!' : ''}`);
    state.justPlanted = { side: 'rival', row, idx: state.rivalRows[row].length - 1 };
  }
  draw(state, 'rival', Math.max(0, 5 - state.rivalHand.length));
  return lines;
}
