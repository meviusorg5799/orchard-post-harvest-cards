// Keyboard map: 1–5 select a hand card, ←/→ choose a row, Enter plants,
// H harvests, U undoes, P pauses, R restarts, M mutes, Esc closes panels.
// Mouse/touch go through click delegation in main.js.
export function bindKeys(handler) {
  window.addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if (['arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    handler(k, e);
  });
}
export const KEY_HELP = '1–5 select · ←→ row · Enter plant · H harvest · U undo · P pause · R restart · M mute';
