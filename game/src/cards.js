// Card pool: 40 cards. Suits Apple/Pear/Plum/Berry, each with its own colour
// and icon. Every card shows cost (sun drops), yield, suit, name, effect line.
// effect codes are resolved in state.js when a card is planted.
export const SUITS = {
  apple: { name: 'Apple', icon: '🍎', color: '#c62828', soft: '#fde3e0', dark: '#7f1414' },
  pear:  { name: 'Pear',  icon: '🍐', color: '#b8860b', soft: '#fdf3cf', dark: '#6e5203' },
  plum:  { name: 'Plum',  icon: '🫐', color: '#6a3fa0', soft: '#ece1f7', dark: '#3d2163' },
  berry: { name: 'Berry', icon: '🍓', color: '#d6336c', soft: '#fde0ec', dark: '#7d1740' },
};

// [id, name, suit, cost, yield, effect, effectLine, kind]
const RAW = [
  ['a1','Crimson Pippin','apple',1,3,'','A dependable early apple.','fruit'],
  ['a2','Orchard Queen','apple',3,7,'','The stall-front showpiece.','fruit'],
  ['a3','Cider Barrel','apple',2,5,'coins2','+2 coins when planted.','fruit'],
  ['a4','Twin Apples','apple',2,4,'draw1','Draw a card.','fruit'],
  ['a5','Golden Russet','apple',4,9,'','Heavy, honeyed, huge.','fruit'],
  ['a6','Apple Blossom','apple',1,2,'sun1','+1 sun drop now.','grower'],
  ['a7','Grandma Bramley','apple',3,6,'row2','+2 yield to this row.','grower'],
  ['a8','Wassail Cup','apple',2,4,'coins3','+3 coins when planted.','trick'],
  ['p1','Conference Pear','pear',1,3,'','Sweet and unhurried.','fruit'],
  ['p2','Windfall Pears','pear',1,4,'','Free from the grass, nearly.','fruit'],
  ['p3','Pear Preserves','pear',2,5,'coins2','+2 coins when planted.','fruit'],
  ['p4','Partridge Pair','pear',3,7,'draw1','Draw a card.','grower'],
  ['p5','Beurré Giant','pear',4,10,'','Needs both hands to lift.','fruit'],
  ['p6','Pear Blossom','pear',1,2,'sun1','+1 sun drop now.','grower'],
  ['p7','Old Pear Keeper','pear',2,5,'row2','+2 yield to this row.','grower'],
  ['p8','Poached Pears','pear',3,6,'coins3','+3 coins when planted.','trick'],
  ['l1','Victoria Plum','plum',1,3,'','Purple and proud.','fruit'],
  ['l2','Damson Cluster','plum',2,6,'','Small fruit, big flavour.','fruit'],
  ['l3','Plum Jam Pots','plum',2,4,'coins3','+3 coins when planted.','fruit'],
  ['l4','Midnight Plums','plum',3,8,'','Picked by lantern light.','fruit'],
  ['l5','Plum Blossom','plum',1,2,'sun1','+1 sun drop now.','grower'],
  ['l6','Madame Mirabelle','plum',3,6,'draw1','Draw a card.','grower'],
  ['l7','Orchard Pruner','plum',2,5,'row2','+2 yield to this row.','grower'],
  ['l8','Plum Pudding','plum',4,9,'coins2','+2 coins when planted.','trick'],
  ['b1','Strawberry Punnet','berry',1,3,'','Still warm from the sun.','fruit'],
  ['b2','Raspberry Canes','berry',2,6,'','Thorny but generous.','fruit'],
  ['b3','Berry Basket','berry',2,5,'draw1','Draw a card.','fruit'],
  ['b4','Blackberry Bramble','berry',3,8,'','The hedge provides.','fruit'],
  ['b5','Berry Picker','berry',1,2,'sun1','+1 sun drop now.','grower'],
  ['b6','Auntie Gooseberry','berry',3,7,'row2','+2 yield to this row.','grower'],
  ['b7','Berry Cordial','berry',2,4,'coins3','+3 coins when planted.','trick'],
  ['b8','Summer Pudding','berry',4,10,'','The market-day finale.','fruit'],
  // Tools: suit still matters for the Orchard Row combo.
  ['t1','Tall Ladder','apple',1,1,'sun2','Tool: +2 sun drops now.','tool'],
  ['t2','Cider Press','pear',2,2,'coins4','Tool: +4 coins when planted.','tool'],
  ['t3','Beehive','berry',2,2,'draw2','Tool: draw 2 cards.','tool'],
  ['t4','Scarecrow','plum',1,2,'shield','Tool: this row ignores bad weather.','tool'],
  ['t5','Watering Can','berry',1,1,'row3','Tool: +3 yield to this row.','tool'],
  ['t6','Market Awning','apple',2,3,'shield','Tool: this row ignores bad weather.','tool'],
  // Weather tricks.
  ['w1','Sun Dance','pear',1,1,'sun2','Trick: +2 sun drops now.','trick'],
  ['w2','Rain Barrel','plum',1,2,'coins2','Trick: +2 coins when planted.','trick'],
];

export const CARDS = RAW.map(([id, name, suit, cost, yld, effect, line, kind]) =>
  ({ id, name, suit, cost, yield: yld, effect, line, kind }));
export const byId = Object.fromEntries(CARDS.map(c => [c.id, c]));

// A starter deck: two copies of the commons, one of the rest of a suit lean.
export function buildDeck(leanSuit = null, extra = []) {
  const deck = [];
  for (const c of CARDS) {
    deck.push(c.id);
    if (c.cost <= 2) deck.push(c.id);
    if (leanSuit && c.suit === leanSuit && c.cost <= 3) deck.push(c.id);
  }
  return deck.concat(extra);
}
