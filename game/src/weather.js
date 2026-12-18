// Weather: today's sky modifies suit yields at harvest; tomorrow's forecast
// is always telegraphed on the table so you can plant for it.
export const WEATHERS = {
  sun:   { id: 'sun',   name: 'Sunshine', icon: '☀️', mods: { apple: 2, pear: 2, plum: 0, berry: 0 },
           line: 'Apple & Pear +2 yield' },
  rain:  { id: 'rain',  name: 'Soft Rain', icon: '🌧️', mods: { apple: 0, pear: -1, plum: 2, berry: 2 },
           line: 'Plum & Berry +2, Pear −1' },
  frost: { id: 'frost', name: 'First Frost', icon: '❄️', mods: { apple: 1, pear: 0, plum: 0, berry: -2 },
           line: 'Apple +1, Berry −2' },
  wind:  { id: 'wind',  name: 'Orchard Wind', icon: '🌬️', mods: { apple: 0, pear: 3, plum: -1, berry: 0 },
           line: 'Pear +3, Plum −1' },
};
export const WEATHER_IDS = Object.keys(WEATHERS);
export const weatherMod = (weatherId, suit) => WEATHERS[weatherId].mods[suit] || 0;
