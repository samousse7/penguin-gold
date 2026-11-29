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
    '8-1': 'Australia\'s very first lighthouse was built on South Head, at the entrance to Sydney Harbour, in 1818.',
    '4-T': 'The lighthouse on Gabo Island is one of the tallest lighthouses in Australia.',
    '5-T': 'Crabs walk sideways because of the way their legs bend. It\'s much faster for them!',
    '6-T': 'Shearwater chicks grow up in burrows dug into the ground on Cape Woolamai.',
    '6-C': 'Bats find their way in the dark by making tiny clicking sounds and listening to the echoes.',
    '7-T': 'Wooden ships carried spare planks so the carpenter could patch holes in the middle of the ocean.',
    'F1': 'Ships can talk with signal flags! Each flag has a meaning, and sailors still learn them today.',
    'F2': 'Boats must slow down and keep their distance from whales so they don\'t frighten them or their babies.',
    'F3': 'Before radios, admirals sent orders to a whole fleet of ships using rows of flags.',
    'P1': 'Good campers bring water, warm clothes and bug spray. Mozzies love beaches at sunset!',
    'P2': 'Explorers write a packing list before every expedition. Forgetting the torch can ruin a whole adventure!',
    'C1': 'Campers like to pitch tents next to trees: they give shade in the day and shelter from the wind.',
    'C2': 'Gabo Island is home to one of the biggest colonies of little penguins in the world!',
    'C3': 'Phillip Island has a koala reserve with boardwalks up in the treetops, so you can see koalas up close.',
    'H1': 'Flathead are funny flat fish that hide in the sand with only their eyes poking out!',
    'H2': 'Australian salmon aren\'t real salmon at all. They\'re a different fish with a borrowed name!',
    'S1': 'The Southern Cross is on Australia\'s flag! Sailors have used it for hundreds of years to find south at night.',
    'S2': 'The two Pointer stars point to the Southern Cross. One of them, Alpha Centauri, is the closest star system to us after the Sun.',
    'S3': 'To find south: follow the long arm of the Southern Cross about 4 and a half times, then look straight down to the horizon. Try it tonight on the ship!',
    'D1': 'Pirates in stories bury their treasure, but real pirates almost never did. They usually spent their gold straight away!',
    'D2': 'Sea caves are carved by waves crashing into cliffs for thousands and thousands of years.',
    'D3': 'Watsons Bay, right next to South Head, is one of Sydney\'s oldest fishing villages.',
    'DESIGN': 'Every ship flies a flag to show where it comes from. Pirates made scary flags to frighten other ships.',
    'SP1': 'Circular Quay is where the ships of the First Fleet arrived in 1788.',
    'ME2': 'Octopuses have three hearts and blue blood!',
    'ME3': 'Phillip Island is home to koalas, wallabies, fur seals and little penguins.',
    'RP1': 'Sailors learn dozens of knots. A good sailor can tie a bowline knot with their eyes closed!',
    'CG1': 'The people who load and unload ships are called stevedores.',
    'CN1': 'Some old sailing warships carried more than 100 cannons!',
    'CT1': 'Flying fish can glide above the waves for more than 50 metres to escape from bigger fish.',
    'CT2': 'Seawater is too salty to drink, so sailors collected rainwater in barrels and sails.',
    'BA1': 'Ships carry heavy weight down low, called ballast, so they don\'t tip over.',
    'CI1': 'Navies and pirates used secret codes so their enemies couldn\'t read their messages.',
    'RW1': 'Before engines, big ships with no wind were sometimes towed by sailors in rowing boats.'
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
        { t: 'scene', lines: [
          S('patch', 'Wait! A pirate ship with no flag? Unthinkable! Let\'s design YOUR flag first.')
        ] },
        { t: 'act', id: 'DESIGN' },
        { t: 'briefing', day: 1 },
        { t: 'level', id: '1-1' },
        { t: 'act', id: 'SP1' },
        { t: 'level', id: '1-2' },
        { t: 'act', id: 'RP4' },
        { t: 'scene', lines: [
          S('patch', 'The dock workers left crates all over the wharf. Let\'s load them before we go!')
        ] },
        { t: 'act', id: 'CG1' },
        { t: 'scene', lines: [
          S('patch', 'Feel that breeze? The wind is picking up!'),
          S('patch', 'Sail WITH the wind and we zoom 2 squares for 1 food. But we can never sail straight into it.')
        ] },
        { t: 'level', id: '1-3' },
        { t: 'scene', lines: [
          S('patch', 'A great captain has a great memory. Let\'s train yours!')
        ] },
        { t: 'act', id: 'ME1' },
        { t: 'scene', lines: [
          S('patch', 'Squawk! The harbour master won\'t let us out without permission.'),
          S('patch', 'Ships talk with flags. Watch his flags carefully, then wave the same ones back, in the same order!')
        ] },
        { t: 'act', id: 'F1' },
        { t: 'piece', text: 'The harbour master hands you an old scrap of paper: "Found this under the wharf years ago..." Map Piece 1!' },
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
        { t: 'act', id: 'BA1' },
        { t: 'scene', lines: [
          S('patch', 'To reach the open sea we must sail out through the Heads, the giant cliffs at the harbour entrance.'),
          S('patch', 'But the wind keeps changing! Look at the forecast, and drop the anchor to wait for a better wind.')
        ] },
        { t: 'level', id: '2-1' },
        { t: 'act', id: 'RW1' },
        { t: 'level', id: '2-2' },
        { t: 'scene', lines: [
          S('cookie', 'We\'re out of the harbour! Now, in case Bess attacks, every pirate should know how to aim a cannon.')
        ] },
        { t: 'act', id: 'CN1' },
        { t: 'scene', lines: [
          S('cookie', 'Before the open sea, one last stop: the Sydney market!'),
          S('cookie', 'Smart sailors buy things cheap here and sell them for more on Penguin Isle. The crew chipped in 10 gold for trading.')
        ] },
        { t: 'market', id: 'sydney' },
        { t: 'piece', text: 'Stuck in a crack in the cliffs of South Head... Map Piece 2!' },
        { t: 'scene', night: true, lines: [
          S('nell', 'The sun is going down, Captain. Let\'s camp on the beach at Jervis Bay tonight.'),
          S('nell', 'First we pack what we need. But our bag can only carry so much. Think about what the camp will be like!')
        ] },
        { t: 'act', id: 'P1' },
        { t: 'scene', night: true, lines: [
          S('cookie', 'Now let\'s pitch the tents! Every tree gets its own tent, and the tents mustn\'t touch.'),
          S('cookie', 'The numbers tell you how many tents go in each row and column. It\'s like a puzzle!')
        ] },
        { t: 'act', id: 'C1' },
        { t: 'scene', night: true, lines: [
          S('cookie', 'Tents up! Now, who wants to catch dinner? Wait for the float to dip, then pull!')
        ] },
        { t: 'act', id: 'H1' },
        { t: 'act', id: 'SP2' },
        { t: 'scene', night: true, lines: [
          S('nell', 'Look up, Captain. No phones, no GPS out here. Real navigators use the stars!'),
          S('nell', 'The most important stars down here make a kite shape called the Southern Cross. Can you find it?')
        ] },
        { t: 'act', id: 'S1' },
        { t: 'scene', cliff: true, lines: [
          S('patch', 'Squawk! Wake up! Somebody pinned a note to our tent with a fish hook!'),
          S('bess', 'That Penguin Gold is MINE, little captain. Turn back now... or else! ~ Barnacle Bess'),
          S('captain', 'We are NOT turning back.'),
          S('patch', 'That\'s my captain! Tomorrow: the open ocean!')
        ] }
      ]
    },
    {
      n: 3, day: 2, title: 'Whale Highway', place: 'The open sea',
      steps: [
        { t: 'briefing', day: 2 },
        { t: 'scene', lines: [
          S('nell', 'Good morning, Captain! Time to tell you my secret skill.'),
          S('nell', 'If the wind is ever against us, I can get the crew rowing. One square, any direction!')
        ] },
        { t: 'join', who: 'nell' },
        { t: 'scene', lines: [
          S('nell', 'See those arrows in the water? That\'s a current. Sail onto it and it carries us for free.')
        ] },
        { t: 'level', id: '3-1' },
        { t: 'scene', lines: [
          S('patch', 'SQUAWK! Fish are flying out of the water! Catch them for dinner!')
        ] },
        { t: 'act', id: 'CT1' },
        { t: 'scene', lines: [
          S('patch', 'THAR SHE BLOWS! Whales! Hundreds of them!'),
          S('nell', 'They pop up every other turn. A ghost whale means it will come up next turn. Don\'t get in the way!')
        ] },
        { t: 'level', id: '3-2' },
        { t: 'act', id: 'SP3' },
        { t: 'act', id: 'ME2' },
        { t: 'scene', lines: [
          S('lou', 'Look! A speedboat is racing straight towards the whales and their babies!'),
          S('nell', 'Quick, Captain, signal them to slow down!')
        ] },
        { t: 'act', id: 'F2' },
        { t: 'act', id: 'RP1' },
        { t: 'level', id: '3-3' },
        { t: 'act', id: 'CG4' },
        { t: 'act', id: 'CI1' },
        { t: 'piece', text: 'A friendly whale spouted something shiny onto the deck... Map Piece 3!' },
        { t: 'scene', cliff: true, lines: [
          S('patch', 'Uh oh. Look at those clouds. Big ones. Dark ones.'),
          S('nell', 'We\'re heading into a storm. Hold on to your hat, Captain.')
        ] }
      ]
    },
    {
      n: 4, day: 2, title: 'Storm at Gabo Island', place: 'Cape Howe',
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
        { t: 'scene', lines: [
          S('cookie', 'Rain! Fresh water! Quick, catch it in the bucket... but watch out for lightning!')
        ] },
        { t: 'act', id: 'CT2' },
        { t: 'level', id: '4-2' },
        { t: 'act', id: 'CG2' },
        { t: 'act', id: 'BA3' },
        { t: 'scene', lines: [
          S('lou', 'The storm is too strong! I see an island with a lighthouse: Gabo Island!'),
          S('nell', 'Let\'s anchor and walk to the lighthouse keeper\'s cottage. On land, every step still eats food.')
        ] },
        { t: 'level', id: '4-T' },
        { t: 'act', id: 'RP2' },
        { t: 'scene', night: true, lines: [
          S('lou', 'The lighthouse keeper says we can camp in his garden until the storm passes.'),
          S('cookie', 'Tents first! This garden is bigger, so it\'s a trickier puzzle.')
        ] },
        { t: 'act', id: 'C2' },
        { t: 'scene', night: true, lines: [
          S('cookie', 'The storm has passed. Let\'s fish off the jetty under the moon!')
        ] },
        { t: 'act', id: 'H2' },
        { t: 'scene', night: true, lines: [
          S('nell', 'The clouds are gone and the stars are out. Find the Southern Cross again...'),
          S('nell', '...and this time, also find its two helpers: the Pointer stars!')
        ] },
        { t: 'act', id: 'S2' },
        { t: 'piece', text: 'The lighthouse keeper digs in an old drawer: "A pirate left this here long ago." Map Piece 4!' },
        { t: 'scene', cliff: true, lines: [
          S('lou', 'Captain! Out there in the moonlight... black sails!'),
          S('bess', 'Ha ha! Sail on, little captain. Show me the way to MY treasure!')
        ] }
      ]
    },
    {
      n: 5, day: 3, title: 'Penguin Isle', place: 'Western Port',
      steps: [
        { t: 'briefing', day: 3 },
        { t: 'scene', lines: [
          S('nell', 'Good morning! Today we sail past Wilsons Promontory, the very bottom of mainland Australia.'),
          S('lou', 'And there\'s still fog out there. Keep your eyes open!')
        ] },
        { t: 'level', id: '4-3' },
        { t: 'scene', lines: [
          S('lou', 'LAND HO! I can see it! Penguin Isle!'),
          S('nell', 'To reach the harbour we cross Western Port. Watch the tide: at low tide the coral reefs block the way.')
        ] },
        { t: 'level', id: '5-1' },
        { t: 'scene', lines: [
          S('lou', 'Seal Rocks ahead! Thousands of fur seals, popping up and down like bubbles.')
        ] },
        { t: 'level', id: '5-2' },
        { t: 'act', id: 'ME3' },
        { t: 'level', id: '5-3' },
        { t: 'act', id: 'RW2' },
        { t: 'scene', lines: [
          S('cookie', 'We\'ve anchored! The market is at the end of the beach. Let\'s walk there and sell our cargo.')
        ] },
        { t: 'level', id: '5-T' },
        { t: 'act', id: 'SP4' },
        { t: 'sell', id: 'sydney' },
        { t: 'market', id: 'island' },
        { t: 'act', id: 'BA2' },
        { t: 'scene', lines: [
          S('patch', 'Squawk! Look in the sand near the jetty: giant old footprints and marks!'),
          S('captain', 'Woolamai left directions! Let\'s follow them and dig.')
        ] },
        { t: 'act', id: 'CI2' },
        { t: 'act', id: 'D1' },
        { t: 'piece', text: 'In the last hole, wrapped around the old key... Map Piece 5! There is writing on it: "Where the little ones come home at sunset, look for the cave on the cape."' },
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
        { t: 'scene', lines: [
          S('cookie', 'The chicks are safe but SO hungry. Let\'s feed them!')
        ] },
        { t: 'act', id: 'CT3' },
        { t: 'level', id: '6-2' },
        { t: 'scene', lines: [
          S('patch', '"Where the little ones come home at sunset, look for the cave on the cape." That\'s HERE! Cape Woolamai!')
        ] },
        { t: 'level', id: '6-3' },
        { t: 'scene', lines: [
          S('captain', 'There\'s another note from Woolamai, pinned to a rock. It\'s a riddle!'),
          S('nell', 'It tells us what to pack for the cave. Read each line carefully, Captain.')
        ] },
        { t: 'act', id: 'P2' },
        { t: 'scene', lines: [
          S('lou', 'The cave entrance is at the top of the cape. Let\'s climb!')
        ] },
        { t: 'level', id: '6-T' },
        { t: 'act', id: 'RP3' },
        { t: 'scene', night: true, lines: [
          S('captain', 'Here\'s the cave. Torch on!'),
          S('patch', 'S-s-squawk... it\'s very dark in there...')
        ] },
        { t: 'level', id: '6-C' },
        { t: 'act', id: 'CG3' },
        { t: 'act', id: 'SP5' },
        { t: 'scene', night: true, lines: [
          S('captain', 'Look, Woolamai carved directions into the cave wall! The chest must be buried here.')
        ] },
        { t: 'act', id: 'D2' },
        { t: 'scene', night: true, lines: [
          S('captain', 'THE CHEST! We found it!'),
          S('lou', 'It has a strange lock. Eight holes, shaped like... map pieces!'),
          S('bess', 'THANK you, little captain! I\'ll take THAT!'),
          S('patch', 'SQUAWK! Bess grabbed the chest and ran to her ship!'),
          S('captain', 'She can\'t open it. WE have the map pieces!')
        ] },
        { t: 'piece', text: 'Bess was so busy grabbing the chest she missed what was underneath it... Map Piece 6!' },
        { t: 'scene', night: true, lines: [
          S('nell', 'It\'s too dark to chase her now. We camp on the clifftop and leave at dawn.'),
          S('cookie', 'Last camp of the trip. Make it a good one, Captain!')
        ] },
        { t: 'act', id: 'C3' },
        { t: 'scene', night: true, lines: [
          S('nell', 'One last star lesson. Tonight, I\'ll show you how the Southern Cross tells you where SOUTH is.')
        ] },
        { t: 'act', id: 'S3' },
        { t: 'scene', cliff: true, lines: [
          S('nell', 'Bess is heading back north, towards Sydney.'),
          S('captain', 'Then tomorrow, we chase her all the way home!')
        ] }
      ]
    },
    {
      n: 7, day: 4, title: 'The Chase', place: 'Bass Strait',
      steps: [
        { t: 'briefing', day: 4 },
        { t: 'scene', lines: [
          S('lou', 'Black sails, dead ahead! Bess turned around... she\'s coming after US!'),
          S('nell', 'She wants our map pieces. She moves 1 square every turn. With the wind behind us, we move 2!'),
          S('patch', 'And don\'t let her get right next to us. Squawk!')
        ] },
        { t: 'level', id: '7-1' },
        { t: 'act', id: 'CT4' },
        { t: 'act', id: 'CI3' },
        { t: 'scene', lines: [
          S('cookie', 'We escaped, but one of her cannonballs made a hole in our ship!'),
          S('nell', 'There\'s a little island. Let\'s hide there and find planks to fix the hole.')
        ] },
        { t: 'level', id: '7-T' },
        { t: 'act', id: 'RP5' },
        { t: 'level', id: '7-2' },
        { t: 'act', id: 'RW3' },
        { t: 'scene', lines: [
          S('bess', 'Enough running! Cannons ready, you barnacle-brained babies!'),
          S('nell', 'Captain, signal the crew: BATTLE STATIONS!')
        ] },
        { t: 'act', id: 'F3' },
        { t: 'act', id: 'CN2' },
        { t: 'scene', lines: [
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
        { t: 'act', id: 'CN3' },
        { t: 'scene', lines: [
          S('bess', 'You again! This time I\'ll hide my plan, ha!'),
          S('nell', 'Captain, look at the moves she made before. Pirates have habits. Spot her pattern!')
        ] },
        { t: 'battle', id: 'b2' },
        { t: 'scene', lines: [
          S('bess', 'Okay, OKAY! You win! I buried your chest on the beach at Watsons Bay, so you\'d never find it.'),
          S('bess', 'Here are my directions. They\'re a bit messy...'),
          S('captain', 'Crew, grab the pickaxe. One last dig!')
        ] },
        { t: 'act', id: 'CI4' },
        { t: 'act', id: 'D3' },
        { t: 'act', id: 'SP6' },
        { t: 'scene', lines: [
          S('bess', 'You found it. You\'re a better sailor than me, Captain {name}. And... you have a real crew. I\'ve always sailed alone.'),
          S('captain', 'Next time, you can sail with us, Bess.'),
          S('bess', '...Really? Then here. I found this at the Heads.')
        ] },
        { t: 'piece', text: 'Bess hands over the very last piece... Map Piece 8!' },
        { t: 'act', id: 'ME4' },
        { t: 'jigsaw' },
        { t: 'sell', id: 'island' },
        { t: 'ending' }
      ]
    }
  ];

  C.activities = {
    F1: { type: 'flags', name: 'Signal the Harbour Master', target: 5, who: 'patch', intro: 'Watch the harbour master\'s flags, then repeat them in the same order to get permission to leave!' },
    F2: { type: 'flags', name: 'Warn the Whale Watchers', target: 6, who: 'nell', intro: 'That boat is going too fast near the whales! Repeat the signal to tell them to slow down.' },
    F3: { type: 'flags', name: 'Battle Stations!', target: 7, who: 'nell', intro: 'Send the order to the whole crew with flags. It\'s a long one, concentrate!' },
    P1: { type: 'pack', name: 'Pack for the Camp', cap: 8, who: 'nell',
      clues: ['There\'s no fresh water on the beach where we\'ll camp.', 'Nights by the sea get chilly.', 'Mozzies LOVE campers at sunset.'],
      items: [
        { e: '💧', n: 'Water jug', w: 3, need: 0 }, { e: '🧥', n: 'Warm coat', w: 2, need: 1 }, { e: '🧴', n: 'Bug spray', w: 1, need: 2 },
        { e: '🎸', n: 'Guitar', w: 4 }, { e: '🎳', n: 'Bowling ball', w: 5 }, { e: '🧸', n: 'Teddy', w: 1 },
        { e: '🍰', n: 'Cake', w: 2 }, { e: '📺', n: 'Television', w: 6 }, { e: '🛹', n: 'Skateboard', w: 3 }
      ] },
    P2: { type: 'pack', name: 'Pack for the Expedition', cap: 10, who: 'letter',
      clues: ['Where my chest sleeps, the sun has never shone.', 'To reach it, climb down where only goats would dare.', 'Then dig, dig, dig where the penguin points.'],
      items: [
        { e: '🔦', n: 'Torch', w: 1, need: 0 }, { e: '🪢', n: 'Rope', w: 3, need: 1 }, { e: '⛏️', n: 'Pickaxe', w: 4, need: 2 },
        { e: '🪁', n: 'Kite', w: 2 }, { e: '🍉', n: 'Watermelon', w: 4 }, { e: '🧱', n: 'Bricks', w: 5 },
        { e: '🕶️', n: 'Sunglasses', w: 1 }, { e: '☂️', n: 'Umbrella', w: 2 }, { e: '⚽', n: 'Football', w: 1 }
      ] },
    C1: { type: 'tents', name: 'Beach Camp', n: 5, trees: [[2, 2], [4, 4], [1, 4]], rows: [0, 1, 0, 1, 1], cols: [1, 0, 1, 0, 1], sol: [[2, 1], [4, 3], [0, 4]] },
    C2: { type: 'tents', name: 'Gabo Island Camp', n: 6, trees: [[5, 3], [0, 1], [5, 1], [2, 2], [3, 4]], rows: [1, 1, 1, 1, 0, 1], cols: [0, 1, 1, 1, 0, 2], sol: [[5, 2], [1, 1], [5, 0], [2, 3], [3, 5]] },
    C3: { type: 'tents', name: 'Clifftop Camp', n: 6, trees: [[5, 0], [2, 5], [0, 3], [1, 2], [4, 5], [4, 2]], rows: [0, 2, 1, 0, 2, 1], cols: [1, 1, 1, 1, 0, 2], sol: [[5, 1], [2, 4], [0, 4], [1, 1], [5, 5], [3, 2]] },
    H1: { type: 'fish', name: 'Catch Dinner', casts: 7, fish: [['🐟', 'Flathead'], ['🐠', 'Snapper'], ['🐟', 'Whiting'], ['🐡', 'Toadfish'], ['🦑', 'Squid'], ['👢', 'Old boot']] },
    H2: { type: 'fish', name: 'Midnight Fishing', casts: 7, fish: [['🐟', 'Australian salmon'], ['🐠', 'Leatherjacket'], ['🐟', 'Tailor'], ['🐙', 'Octopus'], ['🦀', 'Grumpy crab'], ['🧦', 'Smelly sock']] },
    S1: { type: 'stars', name: 'The Southern Cross', rot: -20, pointers: false, south: false, seed: 11 },
    S2: { type: 'stars', name: 'The Pointers', rot: 25, pointers: true, south: false, seed: 23 },
    S3: { type: 'stars', name: 'Find South', rot: -35, pointers: true, south: true, seed: 37 },
    D1: { type: 'dig', name: 'Woolamai\'s Footsteps', skin: 'beach',
      marks: [{ e: '🪨', n: 'Big Rock', p: [1, 5] }, { e: '🌴', n: 'Tall Palm', p: [5, 5] }, { e: '⚓', n: 'Old Anchor', p: [3, 0] }],
      rounds: [{ from: 0, steps: [['N', 3], ['E', 2]] }, { from: 1, steps: [['N', 2], ['W', 4]] }, { from: 2, steps: [['S', 4], ['E', 3], ['N', 1]] }],
      finds: ['🪙 a gold coin!', '🐚 a shell with a scratched message: "Look at the cape..."', '🗝️ an old key with a penguin on it!'] },
    D2: { type: 'dig', name: 'The Cave Floor', skin: 'cave',
      marks: [{ e: '🕯️', n: 'Candle', p: [0, 0] }, { e: '💀', n: 'Skull', p: [6, 1] }, { e: '🗿', n: 'Stone Face', p: [1, 6] }],
      rounds: [{ from: 0, steps: [['E', 3], ['S', 2]] }, { from: 1, steps: [['S', 3], ['W', 2]] }, { from: 2, steps: [['N', 2], ['E', 4], ['N', 1]] }],
      finds: ['🦴 an old fish bone... yuck!', '🪙 a gold coin!', '🧰 THE TREASURE CHEST!'] },
    D3: { type: 'dig', name: 'Bess\'s Directions', skin: 'beach',
      marks: [{ e: '⛱️', n: 'Umbrella', p: [6, 6] }, { e: '🛶', n: 'Canoe', p: [0, 3] }, { e: '🏰', n: 'Sandcastle', p: [3, 1] }],
      rounds: [{ from: 0, steps: [['N', 2], ['W', 3]] }, { from: 1, steps: [['E', 2], ['S', 3]] }, { from: 2, steps: [['E', 2], ['S', 2], ['W', 1]] }],
      finds: ['🥾 Bess\'s smelly old boot!', '🪙 a gold coin!', '🧰 THE TREASURE CHEST!'] }
  };


  // kind: 'photo' (submit a photo), 'answer' (type an answer), 'tick' (just do it)
  function M(id, day, e, t, d, kind, q) { return { id: id, day: day, e: e, t: t, d: d, kind: kind || 'tick', q: q || '' }; }
  C.missionDays = { 1: 'Leaving Sydney', 2: 'At sea', 3: 'Phillip Island', 4: 'Heading home', 5: 'Home again' };
  C.missions = [
    M('m1a', 1, '🌉', 'Bridge spotter', 'As the ship leaves, take a photo of the Sydney Harbour Bridge. Remember its nickname? The Coathanger!', 'photo'),
    M('m1b', 1, '🦺', 'Muster station', 'With a grown-up, find your muster station sign and take a photo of it. Real captains always know where to go!', 'photo'),
    M('m1c', 1, '🗺️', 'Deck map hunt: my cabin', 'Find a deck map of the ship (near the lifts or stairs). Find your cabin on it.', 'answer', 'Which deck is your cabin on?'),
    M('m1d', 1, '🪨', 'Through the Heads', 'Take a photo as the ship sails out between North Head and South Head, just like in Chapter 2!', 'photo'),
    M('m1e', 1, '👨‍👩‍👦', 'The whole crew', 'Every captain needs a crew photo! Take a family photo on the deck.', 'photo'),
    M('m1f', 1, '✨', 'Real star finder', 'Tonight, go outside with a grown-up and look for the real Southern Cross. (Clouds happen: trying counts!)', 'tick'),
    M('m2a', 2, '🥦', 'Sailor\'s veggies', 'Long ago, sailors got sick on long voyages when they had no fresh fruit or veggies. Take a photo of yourself eating a vegetable!', 'photo'),
    M('m2b', 2, '🌬️', 'Wind check', 'Go on deck and feel the wind on your face. In the game you\'d sail WITH it!', 'answer', 'Which way was the wind blowing? (towards the front, the back, or the side of the ship?)'),
    M('m2c', 2, '🏊', 'Deck map hunt: the pool', 'Use a deck map to find a swimming pool on the ship. Then go and see it!', 'answer', 'Which deck is the pool on?'),
    M('m2d', 2, '🌊', 'The wake', 'Look off the back of the ship and photograph the long white trail it leaves in the water.', 'photo'),
    M('m2e', 2, '🐬', 'Big blue lookout', 'Be Lookout Lou for 5 minutes: watch the sea for dolphins, whales or seabirds. Even if they hide, you tried!', 'tick'),
    M('m2f', 2, '👋', 'Meet the crew', 'Ask a crew member what their job on the ship is.', 'answer', 'What job does the crew member do?'),
    M('m3a', 3, '🏝️', 'Land ho!', 'Try to be the first in your family to spot Phillip Island from the ship: the real Penguin Isle! Take a photo.', 'photo'),
    M('m3b', 3, '🏴‍☠️', 'Pirate pose', 'Do your best pirate pose on deck with the island behind you. Arrr! Ask a grown-up to take the photo.', 'photo'),
    M('m3c', 3, '👋', 'Hello, penguins!', 'The little penguins are hiding in their burrows all day. Wave hello to them from the ship!', 'tick'),
    M('m3d', 3, '🐧', 'Penguin artist', 'Draw a little penguin (they\'re only as tall as a ruler!) and take a photo of your drawing.', 'photo'),
    M('m3e', 3, '🔭', 'Island lookout', 'From the deck, look around the island for a lighthouse, a boat, a beach or a seabird.', 'answer', 'What did you spot near the island?'),
    M('m3f', 3, '🧭', 'Find south for real', 'Tonight, find the Southern Cross and point towards south, like in the game!', 'tick'),
    M('m4a', 4, '🌅', 'Sky painter', 'Take a photo of a sunrise or a sunset over the sea.', 'photo'),
    M('m4b', 4, '🍽️', 'Cookie\'s challenge', 'Be brave like a pirate: try a food you have never eaten before!', 'answer', 'What new food did you try? Yum or yuck?'),
    M('m4c', 4, '🎭', 'Deck map hunt: secret spot', 'On the deck map, find the theatre (or the kids club, or the library). Then find it for real!', 'answer', 'What did you find, and on which deck?'),
    M('m4d', 4, '🚩', 'Flag hunter', 'Find a flag on the ship and take a photo of it.', 'photo'),
    M('m4e', 4, '✏️', 'Captain\'s drawing', 'Draw your favourite moment of the trip, then take a photo of your drawing.', 'photo'),
    M('m4f', 4, '🙏', 'Thank the crew', 'Say thank you to a crew member who helped you this week.', 'tick'),
    M('m5a', 5, '🏙️', 'Home through the Heads', 'Early this morning, take a photo as the ship sails back in through the Heads to Sydney.', 'photo'),
    M('m5b', 5, '🏆', 'Tell the tale', 'Tell someone the whole story of your voyage, from the bottle to the Penguin Gold!', 'tick')
  ];


  // ---- extra activities (variety pack) ----
  (function (A) {
    A.DESIGN = { type: 'design', name: 'Design Your Pirate Flag' };
    A.SP1 = { type: 'spot', name: 'Busy Circular Quay', count: 5, bg: 'linear-gradient(#cdeeff, #7cc4ee)', items: ['⛵', '🚤', '🛳️', '🐦', '🎈', '🐟', '⚓', '🌉', '☀️', '🦀'], say: 'Two of my parrot friends drew Circular Quay... but their pictures are different! Find 5 differences.' };
    A.SP2 = { type: 'spot', name: 'Sand Drawings', count: 5, bg: 'linear-gradient(#fff2cf, #f0d89a)', items: ['🐚', '🦀', '⛱️', '🌴', '🐬', '🪁', '🍉', '⭐', '🏖️', '🦩'], say: 'While dinner cooks, Cookie drew two beach pictures in the sand. Spot the differences!' };
    A.SP3 = { type: 'spot', name: 'Whale Watching', count: 6, bg: 'linear-gradient(#8fd3ff, #2a8bc4)', items: ['🐋', '🐳', '🐬', '🐟', '🐠', '🦈', '🐙', '🌊', '🐢', '🦭'], say: 'Lou made two sketches of the whales. Six things changed. Can you find them?' };
    A.SP4 = { type: 'spot', name: 'Market Mix-up', count: 6, bg: 'linear-gradient(#ffe3b0, #e9b86a)', items: ['🍯', '🧀', '🐚', '🍎', '🧺', '🎩', '🪙', '🐟', '🍞', '🥕'], say: 'Someone moved things around on the market stall. Find the 6 changes!' };
    A.SP5 = { type: 'spot', name: 'Cave Secrets', count: 6, bg: 'linear-gradient(#6b5440, #3a2a1e)', items: ['🦇', '💎', '🕯️', '🪨', '🦴', '🗝️', '💀', '🕸️', '🔦', '🪙'], say: 'Woolamai painted the cave wall twice. One painting has 6 differences... a clue!' };
    A.SP6 = { type: 'spot', name: 'Sydney Homecoming', count: 6, bg: 'linear-gradient(#ffd9a0, #7cc4ee)', items: ['🎆', '🎉', '⛵', '🛳️', '🌉', '🏙️', '🦜', '🎈', '🐦', '⭐'], say: 'Sydney is having a party for your return! Spot 6 differences.' };
    A.ME1 = { type: 'memory', name: 'Harbour Memory', pairs: 8, items: ['⛵', '⚓', '🦜', '🐟', '🌉', '🦀', '🪙', '🗺️'] };
    A.ME2 = { type: 'memory', name: 'Sea Creature Pairs', pairs: 8, items: ['🐋', '🐬', '🐙', '🦑', '🐢', '🦈', '🐠', '🦭'], back: '🌊' };
    A.ME3 = { type: 'memory', name: 'Island Animals', pairs: 10, items: ['🐧', '🐨', '🦘', '🦭', '🐦', '🦀', '🐚', '🐝', '🦇', '🦋'], back: '🏝️' };
    A.ME4 = { type: 'memory', name: 'Treasure Pairs', pairs: 10, items: ['💎', '👑', '🪙', '🗝️', '🏺', '💍', '🧭', '📜', '🔔', '⚔️'], back: '🧰' };
    A.RP1 = { type: 'ropes', name: 'Untangle the Sails', n: 4, extra: 2, goal: '🔔', say: 'The sail ropes got tangled while we watched the whales. Turn the pieces to connect the rope from the ship to the bell!' };
    A.RP2 = { type: 'ropes', name: 'Fix the Rigging', n: 5, extra: 3, goal: '⚓', say: 'The storm messed up our rigging! Connect the rope from the ship to the anchor.' };
    A.RP3 = { type: 'ropes', name: 'Rope Down the Cliff', n: 5, extra: 4, goal: '🕳️', who: 'lou', say: 'The cave is down this cliff. Tie the rope pieces together all the way down!' };
    A.RP4 = { type: 'ropes', name: 'Untie the Ship', n: 4, extra: 1, goal: '🪝', who: 'patch', say: 'To leave the wharf, we need to sort out the mooring rope. Turn the pieces!' };
    A.RP5 = { type: 'ropes', name: 'Emergency Repairs', n: 6, extra: 4, goal: '🪵', say: 'Quick! Connect the rope to the planks so we can pull them aboard.' };
    A.CG1 = { type: 'cargo', name: 'Load the Wharf Cargo', who: 'patch', map: ['########', '#  .   #', '# $ @$ #', '#   .  #', '########'] };
    A.CG2 = { type: 'cargo', name: 'Secure the Crates', map: [' ######', ' #    #', ' # #$ #', '## $. #', '#@  . #', '#######'], say: 'The storm is rocking the ship! Push the crates onto the ✖ spots where we can tie them down.' };
    A.CG3 = { type: 'cargo', name: 'Boulders in the Cave', who: 'lou', map: ['########', '#   #  #', '# $   .#', '#@$ ## #', '#   .  #', '########'], say: 'Rocks block the way! Push the boxes of rocks onto the ✖ marks to open the tunnel.' };
    A.CG4 = { type: 'cargo', name: 'Stack the Supplies', map: ['#######', '#.  . #', '# $#$ #', '#  @  #', '# $#  #', '#.    #', '#######'], say: 'Three crates of supplies this time. Think before you push!' };
    A.CN1 = { type: 'cannon', name: 'Cannon Training', targets: [450, 720], wind: 0, icon: '🛢️', say: 'In case Bess attacks, let\'s practise on these floating barrels. Fire, then change the angle or power a little!' };
    A.CN2 = { type: 'cannon', name: 'Windy Target Practice', targets: [380, 620, 860], wind: 45, icon: '🛢️', say: 'The wind is pushing the cannonballs further. Use a little less power than you think!' };
    A.CN3 = { type: 'cannon', name: 'Bess\'s Decoys', targets: [480, 720, 900], wind: -45, icon: '🎯', say: 'Bess left decoy targets! The wind blows against us now, so the balls fall shorter.' };
    A.CT1 = { type: 'catch', name: 'Flying Fish!', sub: 'Slide your finger to move the basket. Catch the fish, not the old boots!', player: '🧺', good: ['🐟', '🐠', '🐟'], bad: ['🥾'], badRate: 0.25, target: 12, time: 30, win: 'Cookie\'s fish soup is saved!' };
    A.CT2 = { type: 'catch', name: 'Rain Catcher', sub: 'Catch fresh rainwater for drinking. Dodge the lightning!', player: '🪣', good: ['💧', '💧', '💧'], bad: ['⚡'], badRate: 0.28, target: 15, time: 30, win: 'Our water barrels are full!' };
    A.CT3 = { type: 'catch', name: 'Feed the Chicks', sub: 'Catch fish for the hungry penguin chicks. Avoid the rocks!', player: '🐧', good: ['🐟', '🦐'], bad: ['🪨'], badRate: 0.25, target: 12, time: 30, win: 'The chicks are full and happy!' };
    A.CT4 = { type: 'catch', name: 'Dodge the Cannonballs', sub: 'Bess is firing! Grab the coins she drops and dodge her cannonballs!', player: '⛵', good: ['🪙'], bad: ['💣'], badRate: 0.35, target: 15, time: 30, win: 'Bess wasted all her cannonballs!' };
    A.CT5 = { type: 'catch', name: 'Treasure Shower', sub: 'The chest exploded with treasure! Catch as much as you can!', player: '🧰', good: ['🪙', '💎', '👑', '🪙'], bad: ['🥾'], badRate: 0.15, target: 18, time: 30, win: 'What a haul!' };
    A.BA1 = { type: 'balance', name: 'Balance the Ship', crates: [5, 3, 4, 2, 2], say: 'Before the open sea, load the crates so both sides weigh the same. A leaning ship is a slow ship!' };
    A.BA2 = { type: 'balance', name: 'Island Cargo', crates: [9, 8, 6, 5, 4, 2], say: 'Six crates from the market. Both sides must weigh exactly the same!' };
    A.BA3 = { type: 'balance', name: 'Storm Ballast', crates: [7, 6, 5, 4, 2], say: 'In a storm, a balanced ship is a safe ship. Spread the weight evenly!' };
    A.CI1 = { type: 'cipher', name: 'Message in a Bottle', msg: 'LOOK FOR THE LIGHTHOUSE', say: 'Another bottle! Woolamai wrote it in his secret picture code.', after: 'There are lighthouses ahead, past the storm...' };
    A.CI2 = { type: 'cipher', name: 'Footprint Code', msg: 'THE CAVE IS ON THE CAPE', say: 'There are symbols scratched next to the footprints. Decode them!' };
    A.CI3 = { type: 'cipher', name: 'Bess\'s Secret Note', msg: 'BESS HIDES BEHIND THE ROCKS', who: 'lou', say: 'I caught one of Bess\'s message birds! The note is in code...', after: 'Now we know where she\'s hiding!' };
    A.CI4 = { type: 'cipher', name: 'Bess\'s Directions', msg: 'DIG AT WATSONS BAY', who: 'bess', say: 'I wrote it in code so nobody could steal it. Even me. Ha!' };
    A.RW1 = { type: 'row', name: 'Row Through the Heads', bpm: 76, beats: 16, goal: '🌊', say: 'The wind has died right between the cliffs! Everybody grab an oar. Tap ROW! with the drum.' };
    A.RW2 = { type: 'row', name: 'Row Ashore', bpm: 86, beats: 20, goal: '🏝️', pattern: [1, 1, 1, 2], say: 'We anchor in the bay and row the little boat to the beach. Listen for the pause in the drum!' };
    A.RW3 = { type: 'row', name: 'Becalmed Escape', bpm: 96, beats: 24, goal: '💨', pattern: [1, 1, 0.75, 1.25], say: 'No wind and Bess is coming! Row faster than ever!' };
  })(C.activities);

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
    { id: 'flag-custom', kind: 'flag', name: 'My own flag', price: 0, emoji: '🏴' },
    { id: 'flag-explorer', kind: 'flag', name: 'Real Explorer flag', price: 0, emoji: '🧭', missions: 8, desc: 'Earned with 8 real missions' },
    { id: 'sail-explorer', kind: 'sail', name: 'Real Explorer sails', price: 0, color: '#1fb5a8', missions: 16, desc: 'Earned with 16 real missions' },
    { id: 'up-food', kind: 'upgrade', name: 'Bigger food barrels', price: 25, emoji: '🛢️', desc: '+1 food on every voyage' },
    { id: 'up-balls', kind: 'upgrade', name: 'Extra cannonballs', price: 20, emoji: '💣', desc: 'Start sea battles with 2 more cannonballs' }
  ];

  root.CONTENT = C;
  if (typeof module !== 'undefined' && module.exports) module.exports = C;
})(this);
