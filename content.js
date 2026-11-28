/* The Penguin Gold - story, crew, facts, markets, battles, shipyard */
(function (root) {
  var C = {};

  C.cast = {
    captain: { name: '{name}', emoji: '🧒', color: '#2f7dd1' },
    patch:   { name: 'Patch', emoji: '🦜', color: '#2fa84f' },
    cookie:  { name: 'Cookie', emoji: '👨‍🍳', color: '#d9822b' },
    nell:    { name: 'Nell', emoji: '👩‍✈️', color: '#7b4fc9' },
    lou:     { name: 'Lookout Lou', emoji: '👴', color: '#3a8f8f' },
    bess:    { name: 'Barnacle Bess', emoji: '🏴‍☠️', color: '#b8323a' },
    letter:  { name: 'Old Captain Woolamai', emoji: '📜', color: '#9a7b3c' }
  };

  C.crew = {
    patch:  { emoji: '🦜', name: 'Patch', power: 'Hint', desc: 'Tap Patch and he whispers the next good move. Up to 3 times per voyage.' },
    cookie: { emoji: '🍲', name: 'Cookie', power: '+3 food', desc: 'Once per voyage, Cookie cooks a big soup: +3 food.' },
    nell:   { emoji: '🚣', name: 'Nell', power: 'Row!', desc: 'Once per voyage, the crew rows: move 1 square in ANY direction, even into the wind.' },
    lou:    { emoji: '🔭', name: 'Lou', power: 'Spyglass', desc: 'Once per voyage, in fog, Lou\'s spyglass shows the whole sea.' }
  };

  C.facts = {
    '1-1': 'The Sydney Harbour Bridge opened in 1932. Because of its shape, Sydney people call it "the Coathanger"!',
    '1-2': 'Long ago, sailors ate "ship\'s biscuits": crackers so hard they had to dunk them in soup or tea before biting!',
    '1-3': 'Real sailing ships can\'t sail straight into the wind either. To go upwind they zig-zag. Sailors call it "tacking".',
    '2-1': 'Sailors watch the clouds, the waves and the flags on shore to guess what the wind will do next.',
    '2-2': 'North Head and South Head are giant sandstone cliffs. They guard the entrance to Sydney Harbour like two huge doors.',
    '3-1': 'The East Australian Current is like a giant river inside the sea. It flows south along this coast, and fish and turtles ride it like a highway.',
    '3-2': 'In spring, humpback whales swim south along this coast back to Antarctica, often with their new babies. A grown humpback is about as long as a bus!',
    '3-3': 'In the town of Eden, killer whales once worked as a team with whale hunters. Their leader was called Old Tom. His skeleton is still in a museum there.',
    '4-1': 'Bass Strait is the sea between mainland Australia and Tasmania. It is famous for big waves and wild weather.',
    '4-2': 'The lighthouse on Gabo Island is built from pink granite rock. Lighthouses warn ships about dangerous rocks at night.',
    '4-3': 'Wilsons Promontory is the most southern tip of mainland Australia. Its lighthouse has guided ships since 1859.',
    '5-1': 'Tides happen because the Moon pulls on the oceans. Most beaches get two high tides and two low tides every day.',
    '5-2': 'Seal Rocks, next to Penguin Isle, is home to Australia\'s biggest colony of fur seals. Thousands of them!',
    '5-3': 'Secret: "Penguin Isle" is the pirate name. On real maps it\'s called Phillip Island, and the penguins really live there!',
    '6-1': 'Little penguins are the smallest penguins in the world: about 33 cm tall. That\'s a ruler and a bit!',
    '6-2': 'At sunset, little penguins surf onto the beach and waddle home together in groups. People call it the Penguin Parade.',
    '6-3': 'Every spring, about a million shearwater birds fly all the way from near Alaska to nest at Cape Woolamai. What a trip!',
    '7-1': 'Pirate flags were called "Jolly Rogers". Pirates raised them to scare other ships into giving up without a fight.',
    '7-2': 'Clever captains always check the tides. A ship stuck on a reef at low tide can wait hours for the water to come back.',
    '8-1': 'Australia\'s very first lighthouse was built on South Head, at the entrance to Sydney Harbour, in 1818.'
  };

  function S(who, text) { return { who: who, text: text }; }

  C.chapters = [
    {
      n: 1, day: 1, title: 'A Map in a Bottle', place: 'Sydney Harbour',
      steps: [
        { t: 'scene', lines: [
          S('patch', 'SQUAWK! Wake up, Captain {name}! Something just bumped into our ship!'),
          S('captain', 'It\'s a bottle... with a letter inside!'),
          S('letter', 'To the bravest young captain on the sea: long ago I hid my greatest treasure, the PENGUIN GOLD, on Penguin Isle, far to the south.'),
          S('letter', 'My map is torn into 8 pieces, hidden along the way. Follow the coast, trust your crew, and always think before you sail.'),
          S('patch', 'Penguin Gold?! Squawk! Pack the snacks, Captain, we\'re going!'),
          S('patch', 'I\'m Patch, your parrot. If you get stuck, tap me and I\'ll whisper a hint. But real captains try first!')
        ] },
        { t: 'level', id: '1-1' },
        { t: 'level', id: '1-2' },
        { t: 'scene', lines: [
          S('patch', 'Feel that breeze? The wind is picking up!'),
          S('patch', 'Sail WITH the wind and we zoom 2 squares for 1 food. But we can never sail straight into it.')
        ] },
        { t: 'level', id: '1-3' },
        { t: 'piece', text: 'Under the old wharf, wrapped in seaweed... Map Piece 1!' },
        { t: 'scene', cliff: true, lines: [
          S('patch', 'Captain... see that ship over there? Black sails. It\'s been following us all morning.'),
          S('captain', 'Who is it?'),
          S('patch', 'Squawk... Barnacle Bess. The sneakiest pirate on the whole coast!')
        ] }
      ]
    },
    {
      n: 2, day: 1, title: 'Through the Heads', place: 'Sydney Heads',
      steps: [
        { t: 'scene', lines: [
          S('cookie', 'Ahoy! I\'m Cookie, best cook in Sydney. Nobody crosses the ocean on an empty tummy!'),
          S('captain', 'Welcome aboard, Cookie!')
        ] },
        { t: 'join', who: 'cookie' },
        { t: 'scene', lines: [
          S('patch', 'To reach the open sea we must sail out through the Heads, the giant cliffs at the harbour entrance.'),
          S('patch', 'But the wind keeps changing! Look at the forecast, and drop the anchor to wait for a better wind.')
        ] },
        { t: 'level', id: '2-1' },
        { t: 'level', id: '2-2' },
        { t: 'scene', lines: [
          S('cookie', 'Before the open sea, one last stop: the Sydney market!'),
          S('cookie', 'Smart sailors buy things cheap here and sell them for more on Penguin Isle. The crew chipped in 10 gold for trading.')
        ] },
        { t: 'market', id: 'sydney' },
        { t: 'piece', text: 'Stuck in a crack in the cliffs of South Head... Map Piece 2!' },
        { t: 'scene', cliff: true, lines: [
          S('patch', 'Squawk! Somebody pinned a note to our mast with a fish hook!'),
          S('bess', 'That Penguin Gold is MINE, little captain. Turn back now... or else! ~ Barnacle Bess'),
          S('captain', 'We are NOT turning back.'),
          S('patch', 'That\'s my captain! Tomorrow: the open ocean. Get some sleep!')
        ] }
      ]
    },
    {
      n: 3, day: 2, title: 'Whale Highway', place: 'The open sea',
      steps: [
        { t: 'scene', lines: [
          S('nell', 'G\'day, Captain! I\'m Nell, navigator. I read the sea like a book.'),
          S('nell', 'If the wind is ever against us, I can get the crew rowing. One square, any direction!')
        ] },
        { t: 'join', who: 'nell' },
        { t: 'scene', lines: [
          S('nell', 'See those arrows in the water? That\'s a current. Sail onto it and it carries us for free.')
        ] },
        { t: 'level', id: '3-1' },
        { t: 'scene', lines: [
          S('patch', 'THAR SHE BLOWS! Whales! Hundreds of them!'),
          S('nell', 'They pop up every other turn. A ghost whale means it will come up next turn. Don\'t get in the way!')
        ] },
        { t: 'level', id: '3-2' },
        { t: 'level', id: '3-3' },
        { t: 'piece', text: 'A friendly whale spouted something shiny onto the deck... Map Piece 3!' },
        { t: 'scene', cliff: true, lines: [
          S('patch', 'Uh oh. Look at those clouds. Big ones. Dark ones.'),
          S('nell', 'We\'re heading into Bass Strait. Hold on to your hat, Captain.')
        ] }
      ]
    },
    {
      n: 4, day: 2, title: 'Storm in Bass Strait', place: 'Bass Strait',
      steps: [
        { t: 'scene', lines: [
          S('lou', 'Ahoy! Lookout Lou, at your service. Sharpest eyes on the sea!'),
          S('lou', 'In thick fog, my spyglass can show us the whole sea. But only once per voyage.')
        ] },
        { t: 'join', who: 'lou' },
        { t: 'scene', lines: [
          S('nell', 'Storm clouds ahead. Sailing through one is a gamble: we roll the dice.'),
          S('nell', 'Roll a 1 or a 2 and lightning strikes: we lose 2 food. That\'s 2 chances out of 6. Is the shortcut worth it?')
        ] },
        { t: 'level', id: '4-1' },
        { t: 'level', id: '4-2' },
        { t: 'level', id: '4-3' },
        { t: 'piece', text: 'Hidden in the lighthouse keeper\'s old boot... Map Piece 4!' },
        { t: 'scene', cliff: true, lines: [
          S('lou', 'LAND HO! I can see an island! Penguin Isle!'),
          S('patch', 'And behind us... in the lightning... black sails!'),
          S('bess', 'Ha ha! Sail on, little captain. Show me the way to MY treasure!')
        ] }
      ]
    },
    {
      n: 5, day: 3, title: 'Penguin Isle', place: 'Western Port',
      steps: [
        { t: 'scene', lines: [
          S('patch', 'We made it! Penguin Isle!'),
          S('nell', 'To reach the harbour we cross Western Port. Watch the tide: at low tide the coral reefs block the way.')
        ] },
        { t: 'level', id: '5-1' },
        { t: 'scene', lines: [
          S('lou', 'Seal Rocks ahead! Thousands of fur seals, popping up and down like bubbles.')
        ] },
        { t: 'level', id: '5-2' },
        { t: 'level', id: '5-3' },
        { t: 'sell', id: 'sydney' },
        { t: 'market', id: 'island' },
        { t: 'piece', text: 'Under a pile of shells in the harbour market... Map Piece 5! There is writing on it: "Where the little ones come home at sunset, look for the cave on the cape."' },
        { t: 'scene', cliff: true, lines: [
          S('cookie', 'The sun is going down...'),
          S('patch', 'Shhh! Listen! Something small is crying out at sea. Peep! Peep!')
        ] }
      ]
    },
    {
      n: 6, day: 3, title: 'The Penguin Parade', place: 'Cape Woolamai',
      steps: [
        { t: 'scene', lines: [
          S('captain', 'Baby penguins! They\'re lost!'),
          S('cookie', 'Little penguins fish at sea all day and waddle home at sunset. These chicks got left behind.'),
          S('captain', 'Then we bring them home. Every single one!')
        ] },
        { t: 'level', id: '6-1' },
        { t: 'level', id: '6-2' },
        { t: 'scene', lines: [
          S('patch', '"Where the little ones come home at sunset, look for the cave on the cape." That\'s HERE!')
        ] },
        { t: 'level', id: '6-3' },
        { t: 'scene', lines: [
          S('captain', 'A cave! And inside... a treasure chest!'),
          S('lou', 'It has a strange lock. Eight holes, shaped like... map pieces!'),
          S('bess', 'THANK you, little captain! I\'ll take THAT!'),
          S('patch', 'SQUAWK! Bess grabbed the chest and jumped on her ship!'),
          S('captain', 'She can\'t open it. WE have the map pieces!')
        ] },
        { t: 'piece', text: 'Bess was so busy grabbing the chest she missed what was underneath it... Map Piece 6!' },
        { t: 'scene', cliff: true, lines: [
          S('nell', 'She\'s heading back north, towards Sydney.'),
          S('captain', 'Then tomorrow, we chase her all the way home!')
        ] }
      ]
    },
    {
      n: 7, day: 4, title: 'The Chase', place: 'Bass Strait',
      steps: [
        { t: 'scene', lines: [
          S('lou', 'Black sails, dead ahead! Bess turned around... she\'s coming after US!'),
          S('nell', 'She wants our map pieces. She moves 1 square every turn. With the wind behind us, we move 2!'),
          S('patch', 'And don\'t let her get right next to us. Squawk!')
        ] },
        { t: 'level', id: '7-1' },
        { t: 'level', id: '7-2' },
        { t: 'scene', lines: [
          S('bess', 'Enough running! Cannons ready, you barnacle-brained babies!'),
          S('nell', 'A sea battle! Watch what Bess is about to do, and choose the right answer.'),
          S('nell', 'If she FIRES, dodge. If she DODGES, reload. If she REPAIRS, that\'s the moment to fire!')
        ] },
        { t: 'battle', id: 'b1' },
        { t: 'piece', text: 'A barrel fell off Bess\'s ship in the battle. Inside... Map Piece 7!' },
        { t: 'scene', cliff: true, lines: [
          S('bess', 'You haven\'t seen the last of me! I\'ll be waiting for you at the Heads!'),
          S('captain', 'Full sail, crew! Back to Sydney!')
        ] }
      ]
    },
    {
      n: 8, day: 4, title: 'Showdown at the Heads', place: 'Sydney Heads',
      steps: [
        { t: 'scene', lines: [
          S('lou', 'There! The cliffs of the Heads! We\'re almost home!'),
          S('patch', 'And there\'s Bess. One last race, Captain. Use EVERYTHING you\'ve learned.')
        ] },
        { t: 'level', id: '8-1' },
        { t: 'scene', lines: [
          S('bess', 'You again! This time I\'ll hide my plan, ha!'),
          S('nell', 'Captain, look at the moves she made before. Pirates have habits. Spot her pattern!')
        ] },
        { t: 'battle', id: 'b2' },
        { t: 'scene', lines: [
          S('bess', 'Okay, OKAY! You win! Here, take your chest back.'),
          S('bess', 'You\'re a better sailor than me, Captain {name}. And... you have a real crew. I\'ve always sailed alone.'),
          S('captain', 'Next time, you can sail with us, Bess.'),
          S('bess', '...Really? Then here. I found this at the Heads.')
        ] },
        { t: 'piece', text: 'Bess hands over the very last piece... Map Piece 8!' },
        { t: 'jigsaw' },
        { t: 'sell', id: 'island' },
        { t: 'ending' }
      ]
    }
  ];

  C.markets = {
    sydney: {
      title: 'Sydney Market', from: 'Sydney', to: 'Penguin Isle', hold: 5, startPurse: 10,
      who: 'cookie',
      intro: 'We can carry 5 crates. Buy here, sell on Penguin Isle. Which goods make the most gold?',
      goods: [
        { id: 'fish', emoji: '🐟', name: 'Fish', buy: 1, sell: 2 },
        { id: 'apples', emoji: '🍎', name: 'Apples', buy: 2, sell: 5 },
        { id: 'wool', emoji: '🧶', name: 'Wool', buy: 3, sell: 4 }
      ]
    },
    island: {
      title: 'Penguin Isle Market', from: 'Penguin Isle', to: 'Sydney', hold: 6,
      who: 'cookie',
      intro: 'Now let\'s fill the ship for the trip home. We can carry 6 crates this time!',
      goods: [
        { id: 'shells', emoji: '🐚', name: 'Shells', buy: 1, sell: 2 },
        { id: 'cheese', emoji: '🧀', name: 'Cheese', buy: 3, sell: 5 },
        { id: 'honey', emoji: '🍯', name: 'Honey', buy: 4, sell: 7 }
      ]
    }
  };

  C.battles = {
    b1: { bessHp: 6, hull: 5, balls: 3, pattern: ['fire', 'repair', 'dodge', 'fire', 'repair', 'fire', 'dodge', 'repair', 'fire', 'dodge'], hideFrom: 999 },
    b2: { bessHp: 6, hull: 5, balls: 3, pattern: ['fire', 'dodge', 'fire', 'repair'], loop: true, hideFrom: 4 }
  };

  C.shop = [
    { id: 'sail-white', kind: 'sail', name: 'White sails', price: 0, color: '#f4f1e8' },
    { id: 'sail-red', kind: 'sail', name: 'Red sails', price: 10, color: '#d94a3d' },
    { id: 'sail-blue', kind: 'sail', name: 'Blue sails', price: 10, color: '#3b78d8' },
    { id: 'sail-green', kind: 'sail', name: 'Green sails', price: 12, color: '#3aa856' },
    { id: 'sail-gold', kind: 'sail', name: 'Gold sails', price: 30, color: '#f2c230' },
    { id: 'sail-rainbow', kind: 'sail', name: 'Rainbow sails', price: 45, color: 'rainbow' },
    { id: 'flag-skull', kind: 'flag', name: 'Skull flag', price: 0, emoji: '☠️' },
    { id: 'flag-penguin', kind: 'flag', name: 'Penguin flag', price: 15, emoji: '🐧' },
    { id: 'flag-parrot', kind: 'flag', name: 'Parrot flag', price: 15, emoji: '🦜' },
    { id: 'flag-star', kind: 'flag', name: 'Star flag', price: 15, emoji: '⭐' },
    { id: 'flag-whale', kind: 'flag', name: 'Whale flag', price: 20, emoji: '🐳' },
    { id: 'up-food', kind: 'upgrade', name: 'Bigger food barrels', price: 25, emoji: '🛢️', desc: '+1 food on every voyage' },
    { id: 'up-balls', kind: 'upgrade', name: 'Extra cannonballs', price: 20, emoji: '💣', desc: 'Start sea battles with 2 more cannonballs' }
  ];

  root.CONTENT = C;
  if (typeof module !== 'undefined' && module.exports) module.exports = C;
})(this);
