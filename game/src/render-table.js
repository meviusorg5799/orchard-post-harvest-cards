// Screen rendering: title poster, the market table (rival hand + intent at
// the top, both sides' rows, your big hand at the bottom), harvest tally,
// draft, and the win / loss stamps. Pure HTML strings; main.js binds events.
import { byId, SUITS } from './cards.js';
import { RIVALS, DIFFICULTIES } from './rivals.js';
import { WEATHERS } from './weather.js';
import { TARGET_CRATES, MAX_ROUNDS, intentCard } from './state.js';
import { scoreRow, scoreSide } from './harvest.js';
import { cardHTML, cardBackHTML, esc } from './render-cards.js';

const weatherChip = (label, id) => {
  const w = WEATHERS[id];
  return `<span class="weather-chip"><small>${label}</small> ${w.icon} <b>${w.name}</b><small>${w.line}</small></span>`;
};

export function titleHTML(cfg) {
  const ladder = RIVALS.map((r, i) => `
    <button class="rival-row ${i === cfg.rivalIdx ? 'chosen' : ''}" data-action="rival" data-i="${i}">
      <span class="rival-fruit">${r.fruit}</span>
      <span class="rival-meta"><b>${i + 1}. ${esc(r.name)}</b><small>${esc(r.title)} · loves ${SUITS[r.suit].name}</small></span>
      <span class="rival-skill">${'★'.repeat(r.skill)}${'☆'.repeat(4 - r.skill)}</span>
    </button>`).join('');
  const diffs = DIFFICULTIES.map(d => `
    <button class="diff ${d.id === cfg.difficulty ? 'chosen' : ''}" data-action="difficulty" data-i="${d.id}"
      title="${esc(d.blurb)}">${d.name}</button>`).join('');
  const draft = cfg.draftPreview.map((id, i) =>
    cardHTML(byId[id], { size: 'draft', index: -1 })).join('');
  return `<section class="title-screen">
    <div class="poster">
      <p class="poster-kicker">☀️ THE SUNNY MARKET-DAY CARD GAME ☀️</p>
      <h1>ORCHARD<br>POST</h1>
      <p class="poster-sub">— The Harvest Card Round —</p>
      <p class="poster-blurb">Plant fruit cards in three orchard rows, read the weather
      forecast, out-grow your rival and harvest <b>${TARGET_CRATES} crates</b> before the market bell.</p>
      <div class="poster-fruit">🍎 🍐 🫐 🍓</div>
      <button class="big-btn" data-action="start">🌻 Start the Harvest Round</button>
      <p class="seed-line">Seeded daily orchard #${cfg.seed} · same seed, same shuffle · keys 1–5, Enter, H, U, P, R, M</p>
    </div>
    <aside class="title-side">
      <h2>🍎 Rival Grower Ladder</h2>${ladder}
      <h2>🌤️ Difficulty</h2><div class="diffs">${diffs}</div>
      <h2>🌻 Today's Draft — pick 1 of 3 between matches</h2>
      <div class="draft-preview">${draft}</div>
    </aside>
  </section>`;
}

function rowPanel(state, side, i) {
  const rows = side === 'you' ? state.rows : state.rivalRows;
  const shields = side === 'you' ? state.rowShield : state.rivalShield;
  const entries = rows[i];
  const score = scoreRow(entries, state.weather, shields[i]);
  const size = side === 'you' ? 'row' : 'mini';
  const cards = entries.map((e, idx) => cardHTML(byId[e.id], {
    size, bonus: e.bonus,
    pop: !!(state.justPlanted && state.justPlanted.side === side &&
            state.justPlanted.row === i && state.justPlanted.idx === idx),
  })).join('');
  const empties = Array.from({ length: Math.max(0, (side === 'you' ? 4 : 4) - entries.length) },
    () => `<div class="slot slot-${size}"></div>`).join('');
  const combo = score.combo ? `<span class="combo-tag">🌿 ORCHARD ROW ×2</span>` : '';
  const cursor = side === 'you' && state.rowCursor === i && state.selected >= 0 ? ' cursor' : '';
  return `<div class="row-panel ${side}${cursor}" ${side === 'you' ? `data-row="${i}" role="button"` : ''}
      aria-label="${side === 'you' ? 'Your' : 'Rival'} row ${i + 1}">
    <header><b>${side === 'you' ? '🌱' : state.rival.fruit} Row ${i + 1}</b>${shields[i] ? '<span title="Weather-proof">🛡️</span>' : ''}
      ${combo}<span class="row-score" title="Projected yield">${entries.length ? score.total + ' yield' : 'empty'}</span></header>
    <div class="row-cards">${cards}${empties}</div></div>`;
}

export function tableHTML(state) {
  const intent = intentCard(state);
  const backs = state.rivalHand.slice(1, 5).map(() => cardBackHTML()).join('');
  const youProj = scoreSide(state.rows, state.rowShield, state.weather);
  const hand = state.hand.map((id, i) => {
    const c = byId[id];
    return cardHTML(c, { size: 'hand', index: i, selected: state.selected === i, affordable: c.cost <= state.sun });
  }).join('');
  const sunDrops = '☀️'.repeat(Math.max(0, state.sun)) + '·'.repeat(Math.max(0, state.sunMax - state.sun));
  return `<section class="table-screen">
    <header class="topbar">
      <span class="brand">🍎 ORCHARD POST</span>
      <span class="scoreboard" aria-label="Score">
        <b class="you-score">🧺 YOU ${state.crates}</b><span class="vs">— first to ${TARGET_CRATES} —</span>
        <b class="rival-score">${state.rivalCrates} ${esc(state.rival.name.toUpperCase())} 🧺</b>
        <span class="coins">🪙 ${state.coins} vs ${state.rivalCoins}</span>
        <span class="round">Round ${state.round}/${MAX_ROUNDS}</span>
      </span>
      ${weatherChip('Today', state.weather)}${weatherChip('Forecast', state.forecast)}
      <span class="top-btns">
        <button data-action="help" title="How to play">?</button>
        <button data-action="pause" title="Pause (P)">⏸</button>
        <button data-action="mute" title="Mute (M)">${state.muted ? '✕♪' : '♪'}</button>
        <button data-action="restart" title="Restart (R)">↻</button>
      </span>
    </header>
    <div class="rival-strip">
      <div class="rival-card"><span class="rival-big">${state.rival.fruit}</span>
        <div><b>${esc(state.rival.name)}</b><small>${esc(state.rival.stall)}</small>
        <p>“${esc(state.message)}”</p></div></div>
      <div class="rival-hand"><label>${esc(state.rival.name)}'s hand · intent revealed →</label>
        <div class="rival-hand-cards">${backs}
          ${intent ? `<div class="intent-wrap"><span class="intent-tag">👀 INTENT</span>${cardHTML(intent, { size: 'mini' })}</div>` : ''}
        </div></div>
      <div class="rival-rows">${[0, 1, 2].map(i => rowPanel(state, 'rival', i)).join('')}</div>
    </div>
    ${state.banner ? `<div class="combo-banner">${esc(state.banner)}</div>` : '<div class="combo-banner ghost">Plant a whole row in one suit for 🌿 ORCHARD ROW ×2</div>'}
    <div class="your-rows">${[0, 1, 2].map(i => rowPanel(state, 'you', i)).join('')}</div>
    <div class="handbar">
      <div class="sun-box"><label>SUN DROPS</label><div class="sun-drops">${sunDrops}</div>
        <b>${state.sun} / ${state.sunMax} ☀️</b>
        <small>Projected harvest: ${youProj.total} yield = ${youProj.crates} 🧺</small></div>
      <div class="hand">${hand || '<p class="empty-hand">Hand empty — harvest to draw again.</p>'}</div>
      <div class="actions">
        <button class="harvest-btn" data-action="harvest">🧺 HARVEST<br><small>end round (H)</small></button>
        <button class="undo-btn" data-action="undo">↩ Undo (U)</button>
        <small class="keys">Click card → row<br>or 1–5 · ←→ · Enter</small>
      </div>
    </div>
    ${state.screen === 'harvest' ? harvestHTML(state) : ''}
    ${state.paused ? overlayHTML('⏸ Paused', 'The orchard waits. Press P or tap resume.', 'resume', '▶ Resume') : ''}
    ${state.help ? helpHTML() : ''}
  </section>`;
}

export function harvestHTML(state) {
  const h = state.lastHarvest;
  if (!h) return '';
  const w = WEATHERS[h.weather];
  return `<div class="overlay"><div class="harvest-panel">
    <div class="crate-stamp">🧺 HARVEST!</div>
    <h2>Round ${h.round} tally · ${w.icon} ${w.name} (${w.line})</h2>
    <div class="tally">
      <div class="tally-side you"><b>YOU</b><span class="tally-big">+${h.you.crates} 🧺</span>
        <small>${h.you.total} yield → +${h.you.coins} 🪙 · total ${state.crates} crates, ${state.coins} coins</small></div>
      <div class="tally-side rival"><b>${esc(state.rival.name)}</b><span class="tally-big">+${h.rival.crates} 🧺</span>
        <small>${h.rival.total} yield → +${h.rival.coins} 🪙 · total ${state.rivalCrates} crates, ${state.rivalCoins} coins</small></div>
    </div>
    <ul class="combo-log">${h.lines.map(l => `<li>${esc(l)}</li>`).join('')}</ul>
    <button class="big-btn" data-action="continue">🌻 ${state.pendingResult ? 'See the result 🏆' : `Round ${state.round} — ${WEATHERS[state.weather].icon} ${WEATHERS[state.weather].name} today, ${WEATHERS[state.forecast].icon} forecast tomorrow`}</button>
  </div></div>`;
}

export function draftHTML(state) {
  const next = RIVALS[(state.rivalIdx + 1) % RIVALS.length];
  const cards = state.draftChoices.map((id, i) =>
    `<div class="draft-pick" data-action="draft" data-i="${i}">${cardHTML(byId[id], { size: 'hand' })}</div>`).join('');
  return `<section class="draft-screen">
    <h1>🌻 Draft — pick 1 of 3</h1>
    <p>The picked card joins your deck. Next up the ladder: ${next.fruit} <b>${esc(next.name)}</b>, ${esc(next.title)}.</p>
    <div class="draft-cards">${cards}</div>
    <p class="seed-line">Your deck so far carries ${state.drafted.length} drafted card${state.drafted.length === 1 ? '' : 's'}.</p>
  </section>`;
}

export function endHTML(state, won) {
  const r = state.rival;
  return `<section class="end-screen ${won ? 'win' : 'loss'}">
    <div class="end-fruit">${won ? '🍎🍐🫐🍓🏆🍓🫐🍐🍎' : `${r.fruit} 🌧️ ${r.fruit}`}</div>
    <div class="stamp ${won ? '' : 'stamp-loss'}">${won ? '🏆 MARKET CHAMPION!' : '🌧️ RIVAL TAKES THE STALL'}</div>
    <p class="end-quote">${r.fruit} ${esc(r.name)}: “${esc(won ? r.win : r.lose)}”</p>
    <div class="end-stats">
      <div><b>${state.crates} – ${state.rivalCrates}</b><small>crates 🧺</small></div>
      <div><b>${state.coins} – ${state.rivalCoins}</b><small>coins 🪙</small></div>
      <div><b>${state.stats.planted}</b><small>cards planted 🌱</small></div>
      <div><b>${state.stats.combos}</b><small>Orchard Row combos 🌿</small></div>
      <div><b>${state.stats.bestRow}</b><small>best row yield</small></div>
      <div><b>${state.round}</b><small>rounds played</small></div>
    </div>
    <div class="end-btns">
      ${won ? '<button class="big-btn" data-action="to-draft">🌻 Draft a card &amp; climb the ladder</button>' : ''}
      <button class="big-btn alt" data-action="rematch">↻ ${won ? 'Rematch' : 'Try again'} vs ${esc(r.name)}</button>
      <button class="big-btn alt" data-action="to-title">🍎 Title screen</button>
    </div>
    <p class="seed-line">${won ? 'Win screen shown — the loss screen is its rainy twin.' : 'Loss screen — win the rematch for the Market Champion stamp.'}</p>
  </section>`;
}

export function overlayHTML(title, body, action, label) {
  return `<div class="overlay"><div class="mini-panel"><h2>${title}</h2><p>${body}</p>
    <button class="big-btn" data-action="${action}">${label}</button></div></div>`;
}

export function helpHTML() {
  return `<div class="overlay"><div class="help-panel">
    <h2>🌻 How to play ORCHARD POST</h2>
    <ul>
      <li>☀️ <b>Sun drops</b> pay for cards; you gain more each round (3 → 8).</li>
      <li>🍎🍐🫐🍓 Plant into <b>3 rows</b> (4 cards each). A row all in one suit scores <b>🌿 ORCHARD ROW ×2</b>.</li>
      <li>🌤️ <b>Weather</b> boosts/chills suits at harvest; tomorrow's <b>forecast</b> is always shown — plant for it. Scarecrows &amp; awnings make a row weather-proof.</li>
      <li>👀 Your rival's <b>intent card</b> is revealed — plan around what they plant next.</li>
      <li>🧺 <b>Harvest (H)</b> tallies rows: 10 yield = 1 crate, every yield = 1 coin. First to <b>${TARGET_CRATES} crates</b>, or ahead after <b>${MAX_ROUNDS} rounds</b>, wins; coins break a tie.</li>
      <li>🛠️ Tools act at once: Ladder +sun, Press +coins, Beehive draws, Watering Can +row yield.</li>
      <li>🌻 Win to <b>draft 1 of 3</b> cards into your deck and climb the 4-grower ladder.</li>
      <li>⌨️ Keys: <b>1–5</b> select, <b>←→</b> row, <b>Enter</b> plant, <b>H</b> harvest, <b>U</b> undo, <b>P</b> pause, <b>R</b> restart, <b>M</b> mute. Mouse works everywhere too.</li>
    </ul>
    <button class="big-btn" data-action="help">🌻 Back to the orchard</button>
  </div></div>`;
}
