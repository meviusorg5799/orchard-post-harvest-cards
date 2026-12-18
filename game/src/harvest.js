// Harvest scoring: every row is tallied in the open — base yield, weather
// adjustment per suit, the Orchard Row ×2 same-suit combo — then converted
// to crates (1 per 10 yield) and coins (1 per yield). The combo log names
// each bonus so the judge (and player) can follow the maths.
import { byId } from './cards.js';
import { WEATHERS, weatherMod } from './weather.js';
import { draw, rand, TARGET_CRATES, MAX_ROUNDS } from './state.js';
import { WEATHER_IDS } from './weather.js';

export function scoreRow(entries, weatherId, shielded) {
  if (!entries.length) return { total: 0, base: 0, weather: 0, combo: false, suit: null };
  const base = entries.reduce((s, e) => s + byId[e.id].yield + (e.bonus || 0), 0);
  let weather = 0;
  for (const e of entries) {
    const mod = weatherMod(weatherId, byId[e.id].suit);
    weather += shielded && mod < 0 ? 0 : mod;
  }
  const suit = byId[entries[0].id].suit;
  const combo = entries.length >= 2 && entries.every(e => byId[e.id].suit === suit);
  const subtotal = Math.max(0, base + weather);
  return { total: combo ? subtotal * 2 : subtotal, base, weather, combo, suit: combo ? suit : null };
}

export function scoreSide(rows, shields, weatherId) {
  const perRow = rows.map((r, i) => scoreRow(r, weatherId, shields[i]));
  const total = perRow.reduce((s, r) => s + r.total, 0);
  return { perRow, total, crates: Math.floor(total / 10), coins: total };
}

// End the round: tally both sides, bank crates/coins, advance weather
// (forecast becomes today's sky), refill sun (growing), draw back up.
// Returns 'win' | 'loss' | null (match continues).
export function harvest(state) {
  const w = WEATHERS[state.weather];
  const you = scoreSide(state.rows, state.rowShield, state.weather);
  const rival = scoreSide(state.rivalRows, state.rivalShield, state.weather);
  const lines = [];
  you.perRow.forEach((r, i) => {
    if (!state.rows[i].length) return;
    lines.push(`Your Row ${i + 1}: ${r.base} yield ${r.weather >= 0 ? '+' : '−'} ${Math.abs(r.weather)} ${w.icon} weather${r.combo ? `, ORCHARD ROW ×2 (${r.suit})` : ''} = ${r.total}`);
  });
  rival.perRow.forEach((r, i) => {
    if (!state.rivalRows[i].length) return;
    lines.push(`${state.rival.name} Row ${i + 1}: ${r.base} yield ${r.weather >= 0 ? '+' : '−'} ${Math.abs(r.weather)} ${w.icon}${r.combo ? `, ORCHARD ROW ×2 (${r.suit})` : ''} = ${r.total}`);
  });
  lines.push(`🧺 You bank ${you.crates} crates + ${you.coins} coins · ${state.rival.name} banks ${rival.crates} crates + ${rival.coins} coins`);
  state.crates += you.crates; state.coins += you.coins;
  state.rivalCrates += rival.crates; state.rivalCoins += rival.coins;
  state.stats.harvests++;
  state.stats.bestRow = Math.max(state.stats.bestRow, ...you.perRow.map(r => r.total));
  state.log = lines.concat(state.log).slice(0, 14);
  state.lastHarvest = { you, rival, lines, weather: state.weather, round: state.round };

  const decided = state.crates >= TARGET_CRATES || state.rivalCrates >= TARGET_CRATES || state.round >= MAX_ROUNDS;
  if (decided) {
    if (state.crates !== state.rivalCrates) return state.crates > state.rivalCrates ? 'win' : 'loss';
    return state.coins >= state.rivalCoins ? 'win' : 'loss'; // market bell: coins break the tie
  }
  state.round++;
  state.rows = [[], [], []]; state.rivalRows = [[], [], []];
  state.rowShield = [false, false, false]; state.rivalShield = [false, false, false];
  state.weather = state.forecast;
  state.forecast = WEATHER_IDS[Math.floor(rand(state) * WEATHER_IDS.length)];
  state.sunMax = Math.min(8, 2 + state.round);
  state.sun = state.sunMax;
  state.undoStack = [];
  state.selected = -1;
  state.banner = '';
  draw(state, 'you', Math.max(0, 5 - state.hand.length));
  draw(state, 'rival', Math.max(0, 5 - state.rivalHand.length));
  state.message = `Round ${state.round}: ${WEATHERS[state.weather].icon} ${WEATHERS[state.weather].name} today. ${state.rival.lines[state.round % state.rival.lines.length]}`;
  return null;
}
