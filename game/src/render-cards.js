// Card rendering: big, chunky, readable at thumbnail size. Every face shows
// sun-drop cost (top-left), yield (top-right, huge), suit icon + name, the
// card name and its effect line, in vintage fruit-crate label colours.
import { SUITS } from './cards.js';

export const esc = s => String(s).replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// size: 'hand' | 'row' | 'mini' | 'intent' | 'draft'
export function cardHTML(card, { size = 'hand', selected = false, affordable = true, bonus = 0, pop = false, index = -1 } = {}) {
  const suit = SUITS[card.suit];
  const cls = ['card', `card-${size}`, selected ? 'selected' : '', affordable ? '' : 'unaffordable', pop ? 'pop' : '']
    .filter(Boolean).join(' ');
  const key = size === 'hand' && index >= 0 ? `<span class="card-key">${index + 1}</span>` : '';
  return `<article class="${cls}" style="--suit:${suit.color};--soft:${suit.soft};--dark:${suit.dark}"
    data-card="${card.id}" ${index >= 0 ? `data-hand="${index}"` : ''} role="button" tabindex="-1"
    aria-label="${esc(card.name)}, ${suit.name}, cost ${card.cost} sun, yield ${card.yield}">
    <header><span class="cost" title="Sun-drop cost">☀️${card.cost}</span>
      <span class="yield" title="Yield">${card.yield + bonus}${bonus ? `<small>+${bonus}</small>` : ''}</span></header>
    <div class="fruit" aria-hidden="true">${suit.icon}</div>
    <h3>${esc(card.name)}</h3>
    <p class="suitline">${suit.icon} ${suit.name}${card.kind === 'tool' ? ' · Tool' : card.kind === 'trick' ? ' · Trick' : ''}</p>
    <p class="effect">${esc(card.line)}</p>${key}
  </article>`;
}

export function cardBackHTML(label = 'ORCHARD POST') {
  return `<article class="card card-mini card-back" aria-label="Face-down card">
    <div class="back-fruit">🍎🍐</div><p>${label}</p><div class="back-fruit">🫐🍓</div></article>`;
}
