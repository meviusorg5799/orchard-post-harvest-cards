// Draft 1-of-3 between matches: three seeded choices, always one tool or
// trick among fruit, the picked card joins your deck for the next rival.
import { CARDS } from './cards.js';
import { rand } from './state.js';

export function draftChoices(state) {
  const tools = CARDS.filter(c => c.kind === 'tool' || c.kind === 'trick');
  const fruit = CARDS.filter(c => c.kind === 'fruit' || c.kind === 'grower');
  const pick = pool => pool[Math.floor(rand(state) * pool.length)].id;
  const choices = [pick(fruit), pick(tools), pick(fruit)];
  // De-duplicate deterministically.
  for (let i = 0; i < choices.length; i++) {
    while (choices.indexOf(choices[i]) !== i) choices[i] = pick(fruit);
  }
  return choices;
}
