/* The Penguin Gold - voyages.
 Map key:  . sea   # rock   T land   L lighthouse   ~ reef (only at high tide)
           > < ^ v current   S storm   + food crate   c coin   k lost chick
           a / b  animal that pops up every other turn   P start   X goal   B Bess */
(function (root) {
  var L = {};

  // ---------- Chapter 1: Sydney Harbour ----------
  L['1-1'] = {
    name: 'Leaving the Dock', supplies: 19,
    tip: 'Tap the arrows (or swipe) to sail. Every move eats 1 food. Reach the big X!',
    map: [
      'TTTT.....',
      'TP.......',
      'TT..c..#.',
      'T......#.',
      'TT.#...c.',
      'TT.#.....',
      'TTT..c..X'
    ]
  };
  L['1-2'] = {
    name: 'Supply Run', supplies: 15,
    tip: 'Not enough food to get there! Grab a food crate on the way: each one gives +3.',
    map: [
      'P...#....',
      '.##.#..#.',
      '.c+.#.c#.',
      '.#..+..#.',
      '.#.##..#.',
      '.....c.#.',
      'TTT.....X'
    ]
  };
  L['1-3'] = {
    name: 'Catch the Wind', supplies: 20, wind: ['E'],
    tip: 'The wind blows East. Sail WITH the wind and you zoom 2 squares for 1 food. You can\'t sail straight into it!',
    map: [
      'P....#...',
      '..c.##.c.',
      '.##......',
      '.....##..',
      '...c.....',
      'TT..#....',
      'TTT.#..cX'
    ]
  };

  // ---------- Chapter 2: Through the Heads ----------
  L['2-1'] = {
    name: 'Changing Winds', supplies: 19, wind: ['E', 'E', 'S', 'S'],
    tip: 'The wind changes! Look at the forecast to see the next winds. Drop anchor to wait for a better wind.',
    map: [
      'P...#....',
      '....#..c.',
      '.c..#....',
      '........#',
      '#.#.c.#..',
      '.....##..',
      'TT......X'
    ]
  };
  L['2-2'] = {
    name: 'Through the Heads', supplies: 19, wind: ['N', 'E', 'E', 'S'],
    tip: 'The Heads are two giant cliffs at the harbour entrance. Plan your moves with the wind forecast!',
    map: [
      'TTTTTTTTT',
      'TP..c..TT',
      'TT.TTT..T',
      'T..T.c..T',
      'T.cT.TT.T',
      'T..T....X',
      'TTTT.TTTT'
    ]
  };

  // ---------- Chapter 3: Whale Highway ----------
  L['3-1'] = {
    name: 'The Big Current', supplies: 15,
    tip: 'Currents are rivers in the sea. Sail onto one and it carries you for free!',
    map: [
      'P.....#..',
      '.>>>>>v..',
      '.c.#..v.c',
      '...#..v..',
      '.c.#..>>X',
      '...#.....',
      '..^<<<<..'
    ]
  };
  L['3-2'] = {
    name: 'Whale Highway', supplies: 19, wind: ['S', 'S', 'E', 'E'], skin: 'whale',
    tip: 'Whales pop up every other turn. A ghost whale means it will come up NEXT turn. Time your moves!',
    map: [
      'P..a.....',
      '...b..c..',
      '.c.a.....',
      '...b.ab..',
      '...a.ba..',
      '..cb....c',
      '...a....X'
    ]
  };
  L['3-3'] = {
    name: 'Riding South', supplies: 22, wind: ['E', 'S', 'S', 'E'], skin: 'whale',
    tip: 'Currents, whales and wind together. Nell can row against the wind once if you need it.',
    map: [
      'P........',
      '...#.ab..',
      '.c.vvvv..',
      '.#.vvvv.c',
      '.#.....#.',
      '.c.ab..#.',
      '..>>>>>.X'
    ]
  };

  // ---------- Chapter 4: Storm in Bass Strait ----------
  L['4-1'] = {
    name: 'Into the Storm', supplies: 19,
    tip: 'Storm clouds are risky: 2 chances in 6 that lightning costs you 2 food. Short and risky, or long and safe?',
    map: [
      '.........',
      '.##...##.',
      '.#.c...#.',
      'P..SSS..X',
      '.#...c.#.',
      '.##...##.',
      '....c....'
    ]
  };
  L['4-2'] = {
    name: 'Lighthouse in the Fog', supplies: 15, fog: true,
    tip: 'Thick fog! You only see close to your ship. Lighthouses light up the sea around them.',
    map: [
      'P...#....',
      '..c.#....',
      '.#..L..#.',
      '.#..c..#.',
      '.##.#.##.',
      '....#..c.',
      'L...#...X'
    ]
  };
  L['4-3'] = {
    name: 'Wilsons Promontory', supplies: 18, wind: ['S', 'E', 'E', 'S'], fog: true,
    tip: 'Fog, storms and wind. Lou\'s spyglass can see through the fog once.',
    map: [
      'P..S...#.',
      '.#.S.c.#.',
      '.#...#...',
      'c#.L.#.S.',
      '.##..#.S.',
      '...S...#.',
      'TTTTT..SX'
    ]
  };

  // ---------- Chapter 5: Penguin Isle ----------
  L['5-1'] = {
    name: 'Western Port Tides', supplies: 23, tide: { period: 3, startHigh: false },
    tip: 'Coral reefs can only be crossed at HIGH tide. The tide changes every 3 turns.',
    map: [
      'TT..~....',
      'P...~..c.',
      '..c.~....',
      '#####~###',
      '....~..c.',
      '....~....',
      'TTTT~...X'
    ]
  };
  L['5-2'] = {
    name: 'Seal Rocks', supplies: 25, skin: 'seal',
    tip: 'Thousands of fur seals live here! They pop up every other turn. Slip past when they dive.',
    map: [
      'P.#......',
      '..#.ab...',
      '.c#.ba..c',
      '..#.ab...',
      '....ba...',
      '.##.....#',
      '...c.ab.X'
    ]
  };
  L['5-3'] = {
    name: 'Island Harbour', supplies: 18, skin: 'seal', wind: ['E', 'E', 'S', 'S'], tide: { period: 2 },
    tip: 'Wind, tides and seals all at once. Think two moves ahead, Captain!',
    map: [
      'P...~....',
      '..c.~.ab.',
      '....~....',
      '~~~~~.c.#',
      '...ab..#.',
      '.c.....#.',
      'TTTT...~X'
    ]
  };

  // ---------- Chapter 6: The Penguin Parade ----------
  L['6-1'] = {
    name: 'Lost Chicks', supplies: 19,
    tip: 'Three penguin chicks are lost at sea! Pick them all up, then bring them home to the beach.',
    map: [
      'TTTTTTTTT',
      'P...k...T',
      '..#...#.T',
      '.k#.c.#.T',
      '..#...#kT',
      '....c...T',
      'TTTTTTTXT'
    ]
  };
  L['6-2'] = {
    name: 'Sunset Parade', supplies: 22, skin: 'penguin', tide: { period: 3 },
    tip: 'The penguins are waddling home at sunset. Don\'t bump into them, and watch the tide!',
    map: [
      'P...~..k.',
      '....~....',
      '.k..~.ab.',
      '..c.~....',
      '.ab.~..c.',
      '....~.k..',
      'TTTTTTTXT'
    ]
  };
  L['6-3'] = {
    name: 'Cape Woolamai', supplies: 17, skin: 'penguin', wind: ['N', 'E', 'E', 'N'],
    tip: 'The treasure cave is at the top of the cape. Use the wind, rescue the last chick!',
    map: [
      'TTTTTT.XT',
      'T......TT',
      '.c.ab..k.',
      '...T#....',
      '..kT#.c..',
      '...ba....',
      'P........'
    ]
  };

  // ---------- Chapter 7: The Chase ----------
  L['7-1'] = {
    name: 'Black Sails!', supplies: 13, wind: ['E', 'E', 'E', 'S'],
    tip: 'Barnacle Bess is chasing you! She moves 1 square every turn. Use the wind to zoom away. Don\'t let her get next to you!',
    map: [
      '.........',
      '.B..#....',
      '....#..c.',
      'P...#....',
      '.c.....#.',
      '...##..#.',
      '.......#X'
    ]
  };
  L['7-2'] = {
    name: 'The Tide Trap', supplies: 23, tide: { period: 3 },
    tip: 'Clever trick: cross the reef at high tide. When the tide goes out, Bess gets stuck behind it!',
    map: [
      '....~....',
      '..P.~..c.',
      '....~....',
      '....~....',
      'B.c.~.#..',
      '....~.#..',
      '....~...X'
    ]
  };

  // ---------- Chapter 8: Showdown at the Heads ----------
  L['8-1'] = {
    name: 'Race to the Heads', supplies: 17, wind: ['N', 'N', 'E', 'E'], tide: { period: 3 },
    tip: 'The final race! Everything you learned: wind, currents, storms, tides... and Bess on your tail.',
    map: [
      'TTTTTT..X',
      'TTTTT...T',
      '...c..S.T',
      'B...#...T',
      '....#.c~T',
      '..P.^...T',
      '....^<<<T'
    ]
  };


  // ---------- Land treks (walk on islands) ----------
  L['4-T'] = {
    name: 'Gabo Island Trek', supplies: 16, land: true,
    tip: 'The storm pushed us onto Gabo Island! Walk to the lighthouse cottage. Beehives are risky: 2 chances in 6 of a sting (-2 food). Bananas give +3.',
    map: [
      'TTTTTTTTT',
      'P..#..S.X',
      '.#.#.##.#',
      '...S..c..',
      '.##.#.#S.',
      'c+...#...',
      'TTTTTTTTT'
    ]
  };
  L['5-T'] = {
    name: 'Crab Beach', supplies: 16, land: true, skin: 'crab',
    tip: 'Walk along the beach to the market. Crabs pop out of the sand every other turn: wait for the right moment!',
    map: [
      'P...a...#',
      '.##.b.#.#',
      '..c.a.#.c',
      '.#..b....',
      '..#.a.#b.',
      '..#.b.#aX',
      'TTTTTTTTT'
    ]
  };
  L['6-T'] = {
    name: 'Climbing the Cape', supplies: 21, land: true, skin: 'bird',
    tip: 'Shearwater birds pop out of their burrows. Slippery streams slide you downhill for free, but only downhill!',
    map: [
      'TTTT..X.T',
      'T..#.a#.T',
      '..c#b.#c.',
      '.#..a.vv.',
      '.#c.#.vv.',
      '...b.....',
      'P.##..#+.'
    ]
  };
  L['6-C'] = {
    name: 'Woolamai\'s Cave', supplies: 27, land: true, fog: true, cave: true,
    tip: 'It\'s pitch dark! You only see close by. Torches on the walls light up the cave. Watch out for bats (2 chances in 6: -2 food).',
    map: [
      'P..T....T',
      '.T.T.TT.T',
      '.T...S..L',
      '.TTT.T.TT',
      'L.c..T..c',
      'T.TT.TT.T',
      'TS....T.X'
    ]
  };
  L['7-T'] = {
    name: 'Hideout Island', supplies: 20, land: true, skin: 'crab', pickup: 'plank',
    tip: 'Our ship needs repairs before the battle! Collect all 3 planks of wood, then get back to the boat.',
    map: [
      'TTTTTTTTT',
      'P..a..k.T',
      '.#.b.##.T',
      '.k..+.#kT',
      '.##.#.b.T',
      '..c.a...X',
      'TTTTTTTTT'
    ]
  };

  root.LEVELS = L;
  if (typeof module !== 'undefined' && module.exports) module.exports = L;
})(this);
