// The rival grower ladder: four growers, each with a favoured suit, a deck
// lean, an avatar fruit and personality lines for the table.
export const RIVALS = [
  { id: 'pippa', name: 'Pippa Pear', fruit: '🍐', suit: 'pear', skill: 1,
    title: 'The Cheerful Beginner', stall: 'Pippa\'s Pear Cart',
    lines: ['Mind my pears, they bruise if you look at them!', 'I only started last spring. Be gentle!', 'Ooh, yours look ripe today.'],
    win: 'You win! Tea at my cart, on me.', lose: 'I won? I WON! Pears for everyone!' },
  { id: 'bram', name: 'Bram Berry', fruit: '🍓', suit: 'berry', skill: 2,
    title: 'The Bramble Baron', stall: 'Bram\'s Berry Bramble',
    lines: ['Berries beat apples. Science.', 'Watch the thorns, friend.', 'My canes never sleep.'],
    win: 'Fair enough. The bramble bows to you.', lose: 'Bramble rules the market again!' },
  { id: 'plum', name: 'Madame Plum', fruit: '🫐', suit: 'plum', skill: 3,
    title: 'The Velvet Grower', stall: 'Madame Plum\'s Parlour Stall',
    lines: ['Darling, purple is a strategy.', 'I never plant without a forecast.', 'Jam today, glory tomorrow.'],
    win: 'Exquisite. The stall is yours, darling.', lose: 'Velvet always wins in the end.' },
  { id: 'oldman', name: 'Old Man Orchard', fruit: '🍎', suit: 'apple', skill: 4,
    title: 'Keeper of the First Tree', stall: 'The First Tree Stall',
    lines: ['Sixty harvests, and still learning.', 'The old tree watches us both.', 'Plant patient. Harvest proud.'],
    win: 'The First Tree approves of you. Champion.', lose: 'Come back when your roots are deeper.' },
];

export const DIFFICULTIES = [
  { id: 'sprout', name: '🌱 Sprout', rivalPlays: 1, rivalSunBonus: 0, blurb: 'A gentle market morning.' },
  { id: 'orchard', name: '🌳 Orchard', rivalPlays: 2, rivalSunBonus: 0, blurb: 'The proper harvest round.' },
  { id: 'master', name: '🏆 Market Master', rivalPlays: 3, rivalSunBonus: 1, blurb: 'Rivals plant hard and fast.' },
];
