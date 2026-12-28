// Every word the player reads, and the game's names. Change text here and nowhere else.
// Speech boxes hold two short sentences at most. Text that explains something ends with a period.
// Characters say outright what is wrong, what they need and where it is. Later chapters stay out of this file, the README and code comments.
export const TITLE = 'Duskwick', VERSION = 'Alpha 1.6';
export const NAMES = { keeper: 'Leona', child: 'Wren', smith: 'Odo', warden: 'Colson', brother: 'Tam', trainer: 'Mathias', hattie: 'Hattie', perrin: 'Perrin', west: 'Nip', ada: 'Ada', east: 'Tally', joss: 'Joss', boss: 'The Foreman' };
export const PLACES = { town: 'Duskwick', cartway: 'The Cartway', mill: 'Mill Row', cellar: 'The Flour Cellar', cave: 'Penny Cut', road: 'The Old Road' };

const bett = (t) => ({ who: 'keeper', t }), colson = (t) => ({ who: 'warden', t }), wren = (t) => ({ who: 'child', t }), odo = (t) => ({ who: 'smith', t }), tam = (t) => ({ who: 'brother', t }), mathias = (t) => ({ who: 'trainer', t }), carved = (t) => ({ who: null, t }), boss = (t) => ({ who: 'boss', t });
const perrin = (t) => ({ who: 'perrin', t });
const hattie = (t) => ({ who: 'hattie', t });
// The Foreman's two apprentices, and the people they turn back into.
const nip = (t) => ({ who: 'west', t }), ada = (t) => ({ who: 'ada', t }), tally = (t) => ({ who: 'east', t }), joss = (t) => ({ who: 'joss', t });
export const TAGLINE = 'Light the lanterns. Bring everyone home.';
// Two captions, then the road scene (TALK.road) plays.
export const INTRO = [
  'Duskwick was a township built on top of its mines. It sold glowing wickstone to every town in the land.',
  'Then the Dim swallowed it, and the rest of the world forgot it was ever there.',
];
export const TALK = {
  road: [
    mathias('This is as far as I can take you, Colson. From here on, it’s all Dim.'),
    colson('And there’s a town in there?'),
    mathias('Lamps are going out everywhere, and nobody remembers where our wickstone came from.'),
    mathias('Then this letter came.'),
    carved('“We are trapped in Duskwick, and our lanterns are going out. Please send a Warden. Leona.”'),
    colson('Why are you sending me?'),
    mathias('Finding lost people is a Warden’s duty. I trained you for this, and you’re ready.'),
    mathias('Talk to everyone you meet. People remember more than they think.'),
  ],
  roadLantern: [mathias('Take my lantern. Its light will find the path, so follow where it shines.'), mathias('It’s enchanted, too. In a fight, it can make a copy of itself out of pure light.'), colson('I’ll find them, Mathias. I’ll bring them home.')],
  roadClosed: [colson('The road behind me is gone. The only way is forward.')],
  roadSign: [carved('An old signpost. The name on it has almost faded away: DUSKWICK.')],
  bettFirst: [
    bett('A Warden, at last! I’m Leona, and I sent that letter.'),
    bett('We’re trapped here. Anyone who walks into the Dim gets lost, and then forgotten.'),
    colson('I’m Colson, and my light can find a path. Where do I start?'),
    bett('In the old mine, Penny Cut. A Dimkeeper is down there with a stolen flame.'),
    colson('What’s a Dimkeeper?'),
    bett('A lamplighter, like me. But he put out his own lantern and let the Dim in.'),
    bett('Beat him and bring me his flame. We can light his tower lantern again.'),
    bett('His two apprentices are down there too. Each one has a spark you’ll need to reach him.'),
    bett('Go out through the gate and follow the Cartway, our old trade road. The mine is across the bridge.'),
    bett('Talk to Odo and Wren before you go. They both know things that will help you.'),
    bett('Look around on the way. Creatures are weak in your light, and there may be people left to find.'),
  ],
  bettWhy: [colson('Why would lamplighters let the Dim in?'), bett('It feeds them. Everything we forget makes them stronger.')],
  bettCord: [colson('What are the knots on your cord for?'), bett('One for every place I think we’ve lost. I can’t remember their names, but I can count them.')],
  bettWait: [bett('Follow the Cartway and cross the bridge to Penny Cut. Beat the Dimkeeper and bring back his flame.')],
  bettBell: [colson('I beat him, Leona. I have the flame.'), bett('Well done, Colson! Now watch the lantern.')],
  millBack: 'The mill has come back.',
  bettAfter: [odo('The mill! My brother Tam works there.'), odo('How could I forget my own brother?')],
  bettNext: [
    bett('When a tower lantern is lit, everything we lost there comes back.'),
    colson('How many are still dark?'),
    bett('Four more, all across the township. A Dimkeeper has each flame.'),
    colson('Then I’m staying until they’re all lit.'),
  ],
  bettAgain: [bett('The Foreman is trying to creep back into Penny Cut. Would you chase him off again?')],
  wren: [
    wren('My map is blank past the gate. If you find anything out there, will you tell me about it?'),
    wren('Watch for gold fireflies. They always gather around lost things.'),
    wren('And the mill is gone! I drew it on my map only yesterday.'),
    colson('Then I’ll find out where it went.'),
  ],
  wrenAfter: [wren('I told you there was a mill! I’m going to draw everything from now on.')],
  odo: [
    odo('I’m Odo, the blacksmith. Bring me wickstone, and I’ll make your gear stronger.'),
    odo('There’s still some in the old carts and in the ground. Look for the glow.'),
    odo('Wren keeps talking about a mill, too. There’s never been a mill here.'),
  ],
  odoWait: [odo('No wickstone yet? Look for the glow, and bring me what you find.')],
  // he calls this after the hero, if they haven’t talked yet
  odoCall: [odo('Off already, Warden? I’m Odo, the blacksmith!'), odo('Bring me any wickstone you find. I can use it to make your gear stronger.')],
  // Colson to himself, before the mine, when he can pay for an upgrade. The second is for when he hasn’t met Odo
  odoAdvice: [colson('I’ve got enough wickstone for better gear. Maybe I should see Odo in town before I go in.')],
  odoAdviceNew: [colson('That’s a lot of wickstone. There’s a blacksmith in town called Odo.'), colson('Maybe he could make my gear stronger before I go in.')],
  odoAfter: [odo('Tam owes me three sacks of flour. I’ve never been so happy to remember it.')],
  tamAfter: [tam('Why does everyone keep hugging me? I only went to work this morning.'), colson('It’s been a bit longer than that, Tam.'), tam('Well, Ada and Joss are back too. They’re inside, sharing a lunch.')],
  caveIn: [carved('A miners’ safety sign: “No light, no entry. Light the lamp to open its gate.”')],
  boot: [colson('It fell apart, and there was a boot inside. The Dim makes them out of lost things.')],
  lamp1: [colson('The lamp opened its gate. The sign was right.')],
  lampGate: [colson('Both sparks are burning. The big gate is open.'), boss('Who lit my lamps?')],
  moved: [colson('These tunnels were different last time. The Dimkeeper must be moving them.')],
  settled: [colson('The tunnels have stopped moving. The mine remembers its own shape.')],
  westIn: [nip('Ooh, a lantern! I love putting those out.'), colson('Not this one.')],
  westOut: [nip('Wait. Nip isn’t my name.'), ada('I’m Ada! The Foreman made me forget.'), ada('Can I go home now?'), colson('Yes, Ada. Follow the light back to Duskwick.')],
  eastIn: [tally('You’re not on my list. I’ll call someone to throw you out.')],
  eastOut: [tally('I’ve lost count. What was my name?'), joss('My name is Joss! Is Ada all right?'), colson('You’ll both be home soon. Follow the light back to Duskwick.')],
  // the two of them, waiting in the square
  adaHome: [ada('I’m staying by the lantern until Joss gets home. He was in the mine with me.')],
  adaBoth: [ada('Joss is home, and already asking for lunch!'), ada('Fight the Foreman in your lantern light. He can’t stand it.')],
  jossHome: [joss('Ada isn’t back yet. She must still be down there.'), colson('I’ll find her, Joss.')],
  jossBoth: [joss('Ada saved me half her lunch. I couldn’t even remember I was hungry!')],
  foremanGone: [ada('You beat the Foreman! Quick, take that flame to Leona.')],
  spark1: [colson('A stolen spark. The other apprentice must have the second one.')],
  spark2: [colson('That’s both sparks. Now I can open the big gate.')],
  allMemories: [colson('Real people worked here, and the whole town forgot them. I’m going to get them back.')],
  bossIn: [colson('You’re the Dimkeeper. Give back the flame you stole.'), boss('You took my apprentices. You won’t take my flame.'), boss('I put out my own lamps. Yours is next.')],
  bossOut: [boss('So bright. I had forgotten how warm it was.'), colson('He’s gone, but his flame is still burning. I need to get it to Leona.')],
  // ---- Flare, the first thing his lantern learns
  flareGet: [colson('My lantern is learning something from his flame.'), { who: null, title: 'Flare', t: 'Miners once used this light to call each other home.' }],
  // ---- Mill Row and the lost carter
  tamAsk: [tam('My carter, Perrin, isn’t back yet. He went to fetch flour from the cellar, past the mill.'), colson('Is the Dim still in there?'), tam('It must be. Please, can you bring him home?')],
  tamWait: [tam('The Flour Cellar is past the mill, where the cart tracks end. Please find Perrin.')],
  cellarCart: [colson('A cart with a broken wheel, and wickstone under the sacks. It’s safer with me.')],
  perrinFound: [perrin('Hello? My lamp went out, and I can’t see the way back.'), colson('Stay there, Perrin. I’ll send you some light.')],
  perrinOut: [perrin('I only stopped to fix a wheel! How long was I down here?'), colson('Long enough. Tam is waiting for you.')],
  tamThanks: [tam('Perrin is back! You had us both worried.'), tam('Thank you, Colson. Take this wickstone, we were saving it to sell.')],
  perrinAfter: [perrin('We used to cart wickstone to every town in the land. One day we will again.')],
  farGate: [carved('An iron gate, locked from the other side. A sign says “CANDLEWOOD”, but the road beyond is all Dim.')],
  // he won’t go on while somebody is still lost here
  farWaitTam: [colson('I should talk to Tam at the mill before I go any further.')],
  farWait: [colson('Perrin is still lost down in the cellar. I’m not going anywhere without him.')],
  // ---- the Cartway
  cartwayIn: [colson('So this is the road the wickstone carts used. It’s so quiet now.')],
  // The bridge is up and its lamp is dark
  veinFirst: [colson('Wickstone, growing right out of the ground!'), colson('One good hit with my sword should break it loose.')],
  crackSeen: [colson('There’s light coming through this wall, and it’s full of cracks.'), colson('My shield might be strong enough to break it.')],
  bridgeUp: [colson('The bridge is up, and its lamp is out. It needs wickstone to burn.'), colson('Those old carts were full of it. I’ll see what’s left.')],
  bridgeMore: [colson('That’s not enough to light it yet. There must be more carts.')],
  stoneFirst: [colson('Wickstone! It still glows, even out here.')],
  stoneAll: [colson('That should be enough. Back to the bridge lamp.')],
  // The lamp is lit, the Dim pulls back, and Hattie is sitting there
  hattieBack: [
    hattie('Hello, dear! Are you here to cross?'),
    colson('You were lost in the Dim. Are you all right?'),
    hattie('Lost? I only sat down for a minute!'),
    hattie('Let me get that bridge down for you.'),
  ],
  bridgeDown: [colson('So that’s what a lamp can do. It brought her back.')],
  hattieHome: [
    colson('It isn’t safe out here. Can you get back to Duskwick?'),
    hattie('Now the lamp is lit, I can. I’ll put the kettle on!'),
  ],
  // Leona, before the bridge is down. She remembers the job but not the person.
  bettBridge: [bett('Someone used to work the bridge for us. I can’t remember who it was.')],
  bettHattie: [bett('Hattie! Forty years she’s been my friend, and I forgot her face.'), bett('If you can bring back one, you can bring back everyone.')],
  // Signs, which give directions in words
  signMain: [carved('“THE CARTWAY. Straight on for the bridge and Penny Cut. Turn back for Duskwick.”')],
  signCamp: [carved('“WAGON CAMP, this way. Rest, water and hot soup.”')],
  signCarts: [carved('“CART YARD, this way. Drivers, check your load before you cross.”')],
  // In town, once she is home
  hattieAfter: [hattie('Forty carts a week used to cross here. I knew every driver by name.')],
  hattieMill: [hattie('I can see the mill again! I’d forgotten how much I missed it.')],
  // Wren's blank map: a reason to look around
  wrenAsk: [wren('Did you find anything I can draw? Follow the gold fireflies!'), colson('I’ll keep looking, Wren.')],
  wrenSome: [wren('Ooh, I’ll draw that! Is there anything else out there?')],
  wrenFull: [wren('My map is full of things now. I’m going to draw all of it, so nobody can forget!')],
  wrenAll: [wren('Forty carts, hot soup and a party! Our town was amazing.'), wren('Here, I found this wickstone. You can have it.')],
  // ---- Odo's workshop
  odoShop: [odo('Is that wickstone? Bring me enough, and I’ll make your gear stronger.')],
  odoPick: 'What are we making today?',
  // after his first piece of work: what the next step needs
  odoSun: [odo('I can make it even better, but I’ll need a sunstone. They’re very rare.'), odo('Someone hid a few of them long ago. Look where the gold fireflies gather.')],
  // for those who paid for an upgrade before he learned new tricks
  odoRegear: [odo('I had another look at the gear I made you. It can do something new now, so try it out!')],
  sunFirst: [{ who: null, title: 'A Sunstone', t: 'A drop of light as warm as the day it was made. Even the Dim couldn’t put it out.' }, colson('Odo could make something amazing with this.')],
  sunAgain: [colson('Another sunstone! I should take it to Odo.')],
  odoFull: [odo('That’s the best I can make it. Go and show it to a Dimkeeper.')],
  fall: 'Far away, Leona is calling your name. You wake up.',
  end: ['The mill is back, and Tam is home.', 'But four more tower lanterns are dark, and most of the township is still lost.', 'To be continued.'],
};
export const COUNT = ['Lamp one, out.', 'Lamp two, out.', 'Lamp three, out.', 'Now yours!'];
export const EAST_COUNT = ['One.', 'Two.', 'Three.', 'Get out!'];
export const WEST_CARD = { name: 'Nip', t: 'The Foreman’s apprentice. Puts out lanterns.' };
export const EAST_CARD = { name: 'Tally', t: 'The Foreman’s apprentice. Counts in the creatures.' };
export const BOSS_CARD = { name: 'The Foreman', t: 'Dimkeeper of the mine.' };
export const MEMORIES = {
  tin: { name: 'A Lunch Tin', t: 'One lunch and two spoons. The lid says ADA AND JOSS.', say: 'Ada and Joss. I wonder if anyone in town remembers them.' },
  beam: { name: 'A Scratched Beam', t: '“MIND YOUR HEAD, JOSS.” Someone else has added: “TOO LATE.”', say: 'Ha! They were friends down here.' },
  drawing: { name: 'A Child’s Drawing', t: 'A family holding one lantern. Under it are the words “COME HOME SOON, DAD.”', say: 'Someone should be waiting for him. The Dim made them forget.' },
};
// What there is to find on the Cartway, for Wren's map
export const FINDS = {
  ledger: { name: 'A Trade Book', t: '“Forty carts of wickstone sent out this week. Every town wants more!”', say: 'Forty carts in a week. This place kept the whole land lit.' },
  camp: { name: 'A Wagon Camp', t: 'Three beds, three bowls and a pot of soup. The soup is still warm.', say: 'Still warm. The Dim took them in the middle of supper.' },
  banner: { name: 'A Party Banner', t: '“LANTERN NIGHT! EVERYONE WELCOME!” The paint is still bright.', say: 'They had a party for their lanterns. I hope they get to have another.' },
};
export const UPGRADES = {
  title: 'Odo’s Workshop', stone: 'Wickstone', sun: 'A Sunstone!', suns: 'Sunstones', cost: (n, sun) => `${n} wickstone${sun ? '\n+ 1 sunstone' : ''}`,
  // the two steps of each piece. odo: what he says as he starts to work on it
  sword: [
    { name: 'Sunray Sword', t: 'Your third swing sends out a wave of light.', odo: 'Swing it three times in a row, and watch what the last one does.' },
    { name: 'Firefly Sword', t: 'Creatures you hit light up, so the dark can’t protect them.', odo: 'This blade leaves a bit of light on everything it touches.' },
  ],
  shield: [
    { name: 'Thunder Shield', t: 'Your bash knocks back every creature close to you.', odo: 'If they ever surround you, one good bash will give you some room.' },
    { name: 'Mirror Shield', t: 'Shots from the front bounce off, even without a bash.', odo: 'I’ll polish this one until I can see my beard in it.' },
  ],
  lantern: [
    { name: 'Ember Lantern', t: 'The copy of your lantern burns creatures in its light.', odo: 'This one runs hot. Plant the copy, and let the creatures come to you.' },
    { name: 'Homing Lantern', t: 'Press the lantern button again, and the copy flies to you.', odo: 'A good lantern should always know its way home.' },
  ],
};
export const GOALS = {
  perrin: { name: 'Find Perrin', t: 'He is lost in the Flour Cellar, past the mill.' },
  perrinLight: { name: 'Light the far lamp', t: 'Send a flare across, so Perrin can see the way out.' },
  tam: { name: 'Talk to Tam', t: 'Tell him that Perrin is safe. He is by the mill.' },
  goOn: { name: 'Go to Penny Cut', t: 'The mine is at the end of the Cartway, past the bridge.' },
  bridge: (n) => ({ name: `Find wickstone: ${n} of 3`, t: 'Search the old carts. The bridge lamp needs it to burn.' }),
  bridgeLamp: { name: 'Light the bridge lamp', t: 'You have enough wickstone to make it burn.' },
  road: { name: 'Find Duskwick', t: 'Follow the path your lantern shows through the Dim.' },
  talk: { name: 'Talk to Leona', t: 'She is waiting beside the tower lantern in the square.' },
  go: { name: 'Go to Penny Cut', t: 'Go out through the gate and follow the Cartway to the bridge.' },
  lamp: { name: 'Light the lamp', t: 'It opens the gate into the mine.' },
  sparks: (n) => ({ name: `Find the two sparks: ${n} of 2`, t: 'The Foreman’s apprentices have them. They open the big gate.' }),
  west: { name: 'Beat Nip', t: 'Nip has a spark, and wants to put out your light.' },
  east: { name: 'Beat Tally', t: 'Tally has a spark. Stop the count before creatures come.' },
  gate: { name: 'Open the big gate', t: 'Take both sparks to it. The Foreman is on the other side.' },
  boss: { name: 'Beat the Foreman', t: 'He has the stolen flame. Fight him in your lantern light.' },
  back: { name: 'Take the flame to Leona', t: 'It will light his tower lantern and push back the Dim.' },
  far: { name: 'Look at the iron gate', t: 'It is at the far end of Mill Row, past the mill.' },
  look: { name: 'See what came back', t: 'Follow the road out of the square to the mill.' },
};
// The pause menu keeps these: the first three from the start, the rest once they have come up
export const TIPS = ['roll', 'bash', 'shroud', 'flare', 'west', 'east', 'fireflies', 'cart', 'stone'];
export const HINTS = {
  flare: 'Flare stuns creatures and lights lamps that are far away.',
  cart: 'Old carts may still have wickstone in them.', fireflies: 'Gold fireflies gather wherever something is hidden.', sign: 'Signs tell you what is down each path.', finds: 'You found everything on the Cartway. Go and tell Wren.', stone: 'Odo, the blacksmith in town, trades wickstone for better gear.',
  roll: 'A red patch shows where a blow will land. Roll away before it fills up.',
  shroud: 'The dark protects them. Plant a copy of your lantern and fight in its light.',
  bash: 'Bash with your shield when one is about to strike.',
  west: 'If Nip puts out the copy, roll away and plant another.',
  east: 'Bash Tally with your shield before the count ends.',
  dim: 'Your light can’t find a path here. Turn back.', heart: 'You feel stronger.', memory: 'You found something the Dim made everyone forget.', stars: 'You found all three things in Penny Cut.',
};
// when something hidden turns up
export const FOUND = (n, all, where) => where === 'suns' ? `Found ${n} of ${all} sunstones` : `Found ${n} of ${all} in ${where === 'cartway' ? 'the Cartway' : PLACES[where]}`;
export const SECRET = { name: 'A Secret Room!', t: 'Something is hidden inside.' };
export const DO = { talk: 'Talk', lamp: 'Light', memory: 'Look', read: 'Read', enter: 'Enter', leave: 'Leave', next: 'Next', search: 'Search', take: 'Take' };
export const MENU = { done: 'Done', full: 'Fully upgraded', play: 'Play', go: 'Continue', again: 'Go Again', resume: 'Resume', home: 'Back to Town', sound: 'Sound', on: 'On', off: 'Off', paused: 'Paused', tips: 'Tips', saved: 'Game saved', resumes: 'The game saves itself. Continue takes you to the last lamp you lit, or to town.', found: 'Found', attack: 'Attack', roll: 'Roll', lantern: 'Lantern', bash: 'Bash', flare: 'Flare', move: 'Move', drag: 'Drag on the left', act: 'Talk or Use', best: 'Best time', unknown: 'Not found yet', skip: 'Skip', over: 'Start Over', next: 'test version', sure: 'Erase and Start Over?' };
// the menu for testing (dev.js)
export const DEV = { button: 'Dev', title: 'Dev Mode', line: 'This plays on its own save. The real one is never touched.', story: 'Story', places: 'Places', fights: 'Just Before a Fight', opening: 'New Game', arrive: 'First Time in Town', flame: 'Bringing the Flame Home', mill: 'The Mill Is Back', end: 'The Ending', bridge: 'At the Bridge', help: 'Help', safe: 'No Damage', strong: 'Strong Blows', fast: 'Run Fast', hearts: 'Hearts', full: 'Fill Hearts', half: 'Half a Heart Left', extra: 'Extra Heart', gear: 'Gear', sword: 'Sword', shield: 'Shield', suns: 'Sunstones', powers: 'Powers' };
