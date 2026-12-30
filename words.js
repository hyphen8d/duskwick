// Every word the player reads, and the game's names. Change text here and nowhere else.
// Speech boxes hold two short sentences at most. Text that explains something ends with a period.
// Characters say outright what is wrong, what they need and where it is. Later chapters stay out of this file, the README and code comments.
export const TITLE = 'Duskwick', VERSION = 'Alpha 2.12.2';
export const NAMES = { keeper: 'Leona', child: 'Wren', smith: 'Odo', warden: 'Colson', brother: 'Tam', trainer: 'Mathias', walker1: 'Traveler', walker2: 'Traveler', hattie: 'Hattie', perrin: 'Perrin', west: 'Nip', ada: 'Ada', east: 'Tally', joss: 'Joss', boss: 'The Foreman', shush: 'Shush', posy: 'Posy', copycat: 'Copycat', bram: 'Bram', choir: 'The Choirmaster', osric: 'Osric', sorrel: 'Sorrel', goat: 'Pudding', grumble: 'The Grumble', wrong: 'Wrongway', gil: 'Jory', dead: 'Dead End', nan: 'Nan', way: 'The Waymaster', saffi: 'Saffi', marlo: 'Marlo', hamish: 'Hamish', ben: 'Ben', rosa: 'Rosa', sheep: 'Button', dough: 'The Dough' };
export const PLACES = { town: 'Duskwick', cartway: 'The Cartway', mill: 'Mill Row', cellar: 'The Flour Cellar', cave: 'Penny Cut', road: 'The Old Road', wood: 'Candlewood', hush: 'The Hush', oak: 'The Hollow Oak', stair: 'The Echo Stair', walls: 'The Moving Walls', moor: 'The Moor', market: 'The Market Road', fold: 'The Shepherd’s Hole' };

const bett = (t) => ({ who: 'keeper', t }), colson = (t) => ({ who: 'warden', t }), wren = (t) => ({ who: 'child', t }), odo = (t) => ({ who: 'smith', t }), tam = (t) => ({ who: 'brother', t }), mathias = (t) => ({ who: 'trainer', t }), carved = (t) => ({ who: null, t }), boss = (t) => ({ who: 'boss', t });
const perrin = (t) => ({ who: 'perrin', t });
// Candlewood's people, and who some of them were turned into.
const [shush, posy, copycat, bram, choir, osric, sorrel] = ['shush', 'posy', 'copycat', 'bram', 'choir', 'osric', 'sorrel'].map(who => (t) => ({ who, t }));
// the Moor's people, and who some of them were turned into
const [wrong, gil, dead, nan, way, saffi, marlo, hamish] = ['wrong', 'gil', 'dead', 'nan', 'way', 'saffi', 'marlo', 'hamish'].map(who => (t) => ({ who, t }));
// the harbour's two and the last zone's two who ask for help
const [nell1, dov1, kit1, aldous1] = ['nell', 'dov', 'kit', 'aldous'].map(who => (t) => ({ who, t }));
const goat = (t) => ({ who: 'goat', t });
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
    carved('“We are trapped in Duskwick and our lanterns are going out, so please send a Warden. Leona.”'),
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
    bett('In the old mine, Penny Cut. A lamplighter let the Dim in, and he is down there with a stolen flame.'),
    bett('We call him a Dimkeeper. Beat him and bring me his flame, and we can light his tower lantern again.'),
    bett('His two apprentices are down there too. Each one has a spark you’ll need to reach him.'),
    bett('The Dimkeepers keep moving the tunnels, so a mine is different on every trip. Light its tower, and it’ll stay put.'),
    bett('Go out through the gate and follow the Cartway, our old trade road. The mine is across the bridge.'),
    bett('Talk to Odo and Wren before you go. They both know things that will help you.'),
    bett('Look around on the way. Creatures are weak in your light, and there may be people left to find.'),
  ],
  bettWhy: [colson('Why would a lamplighter let the Dim in?'), bett('He was one of us, until he put out his own lantern. Now the Dim feeds him.'), bett('Everything we forget makes a Dimkeeper stronger.')],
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
  tamAfter: [tam('Why does everyone keep hugging me? I only went to work this morning.'), colson('It’s been a bit longer than that, Tam.'), tam('Well, Ada and Joss are back too. They’re in the square, talking about lunch.')],
  caveIn: [carved('A miners’ safety sign: “No light, no entry. Light the lamp to open its gate.”')],
  boot: [colson('That Gloam fell apart, and there was a boot inside! The Dim makes them out of lost things.')],
  lamp1: [colson('The lamp opened its gate. The sign was right.')],
  lampGate: [colson('Both sparks are burning. The big gate is open.'), boss('Who lit my lamps?')],
  moved: [colson('These tunnels were different last time. The Dimkeeper must be moving them.')],
  // the later mines: the first time he finds one changed
  hushMoved: [colson('These tunnels have moved, and I didn’t hear a thing. That must be the Choirmaster.')],
  stairMoved: [colson('The walls aren’t where I left them. The Waymaster has changed the whole mine.')],
  sumpsMoved: [colson('All the cellars have swapped places. The Innkeeper must be moving the rooms around.')],
  underMoved: [colson('This tunnel went the other way last time. The Lampwright is moving them too.')],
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
  farGate: [carved('An iron gate, locked from the other side. The sign says “CANDLEWOOD”.'), colson('There’s a dark lamp behind the bars. My flare could reach it.')],
  // ---- the Cartway
  cartwayIn: [colson('So this is the road the wickstone carts used. It’s so quiet now.')],
  // The bridge is up and its lamp is dark
  veinFirst: [colson('Wickstone, growing right out of the ground!'), colson('One good hit with my sword should break it loose.')],
  crackSeen: [colson('There’s light coming through this wall, and it’s full of cracks.'), colson('My shield might be strong enough to break it.')],
  bridgeUp: [colson('The bridge is up, and its lamp is out. It needs wickstone to burn.'), colson('Those old carts were full of it. I’ll see what’s left.')],
  bridgeMore: [colson('That’s not enough to light it yet. There must be more carts.')],
  streetSeen: (n) => [colson('The street lamps here are dark. They burn wickstone, like the bridge lamp did.'), colson(`This one needs ${n} pieces.`)],
  streetDry: (n) => [colson(`I don’t have enough yet. This lamp needs ${n} wickstone.`)],
  streetFirst: (n) => [colson(`That’s one lit! The next lamp needs ${n} wickstone.`)],
  quaySeen: (n) => [colson('Nobody lit the harbor lamps. They must have run dry down there.'), colson(`This one needs ${n} pieces of wickstone.`)],
  quayAll: [colson('Every lamp in the harbor is lit! Ilse has to see this.')],
  streetAll: [colson('That’s every lamp in Mill Row! It looks like a real street again.'), colson('I feel stronger, too.')],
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
  bettHattie: [bett('Hattie! She’s been my friend all my life, and I forgot her face.'), bett('If you can bring back one, you can bring back everyone.')],
  // Signs, which give directions in words
  signMain: [carved('“THE CARTWAY. Straight on for Penny Cut, back for Duskwick.”')],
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
  // once a piece has had its second step, there is a third. Later: while he has no sunstone for it
  odoMore: [odo('I’ve had an idea for one last step. It takes a big pile of wickstone, and another sunstone.'), odo('I doubt there are many left around town. Keep your eyes open on the roads further out.')],
  odoMoreWait: [odo('Bring me another sunstone, and I’ll fire up the forge. There are more on the far roads.')],
  sunFirst: [{ who: null, title: 'A Sunstone', t: 'A drop of light as warm as the day it was made. Even the Dim couldn’t put it out.' }, colson('Odo could make something amazing with this.')],
  sunAgain: [colson('Another sunstone! I should take it to Odo.')],
  odoFull: [odo('That’s the best I can make it. Go and show it to a Dimkeeper.')],
  // ---- Candlewood
  wrenAlone: [
    colson('Wren, who looks after you?'),
    wren('Nobody. I live here in the square, and Leona gives me soup.'),
    colson('Don’t you have a mom or a dad?'),
    wren('I don’t think so. Nobody ever asked me before.'),
  ],
  leonaWood: [
    bett('Your next tower is in Candlewood, the forest past Mill Row.'),
    bett('It used to be full of singing. Now there isn’t a sound.'),
    colson('Another Dimkeeper?'),
    bett('The Choirmaster. He taught every child in town to sing, and then he stole all the sound.'),
    bett('Beat him and bring back his flame. There’s an iron gate at the end of Mill Row.'),
  ],
  leonaWren: [colson('Leona, does Wren have a family?'), bett('Of course she does! She has... oh, Colson, I can’t remember.')],
  leonaWoodWait: [bett('Go through Mill Row to the iron gate. Candlewood is on the other side.')],
  // he comes back to her in the middle of it
  leonaWoodOn: [bett('The Singing Mine is past the crossroads in Candlewood. Its gate opens when three lamps in the trees are lit.')],
  leonaHushOn: [bett('The Singing Mine is open now, past the woodcutters’ camp. The Choirmaster is down there with the flame.')],
  odoWood: [odo('It’s so quiet in that forest that you won’t hear anything coming. Keep your eyes open.')],
  tamWood: [tam('I used to send flour to a baker. I still fill the sacks, but I can’t think who they’re for.')],
  perrinWood: [perrin('I had the sweetest honey in Candlewood once. I wish I knew who sold it.')],
  gateLit: [colson('Got it! No light, no entry, and now there’s light.')],
  woodIn: [colson('I can’t hear the wind, or even my own boots. The Dim has taken every sound.'), colson('I’ll have to watch for trouble instead.')],
  signWood: [carved('“CANDLEWOOD. For the Singing Mine, go past the woodcutters’ camp.”')],
  signStage: [carved('“THE LITTLE STAGE, this way. Concert tonight, and everyone gets a turn!”')],
  signCampWood: [carved('“WOODCUTTERS’ CAMP, left. Hang up your wet coat.”'), carved('“THE SINGING MINE, right. Follow the path to the end.”')],
  signStream: [carved('“THE STREAM. No bridge here, so cross at the big tree trunk for honey.”')],
  mineShut: [colson('Three lamps over the gate, all dark. There must be three more in the trees.')],
  mineShutSome: [colson('Some of the lamps over the gate are still dark. There must be more in the trees.')],
  treeLamp1: [colson('Listen, that’s the wind! Lighting the lamps brings the sound back.')],
  streamLamp: [colson('That lamp is across the water. A flare could reach it.')],
  treeLamp2: [colson('Birds! I didn’t know I could miss birds.')],
  stageLamp: [colson('There’s a lamp on the stage. That coat next to it just moved.')],
  treeLamp3: [colson('Is that music? It’s coming from under the ground.'), colson('The mine should be open now.')],
  smudge: [colson('Buttons, marbles and odd socks. So that’s where they all go.')],
  hollow: [colson('There’s nobody inside that coat! A bash might open it up.')],
  drum: [colson('That drum shakes the floor. I can roll through the ring.')],
  coffer: [colson('Did that treasure chest just run away from me?')],
  cofferGot: [colson('Got you! It was full of wickstone.')],
  cofferLost: [colson('It dug itself into the ground. I’ll be quicker next time.')],
  log: [colson('Wickstone, right where the fireflies were. Wren was right.')],
  isle: [colson('A drawbridge! I bet it comes down when that lamp on the island is lit.'), colson('I can’t get to the lamp, but a flare could.')],
  island: [colson('The lamp brought the bridge down! I can get across now.')],
  coats: [colson('Four coats on the line. I’m sure one of them is watching me.')],
  shimmer: [colson('Something is shimmering here, but I can’t make it out. I’ll come back.')],
  wrenWoodAsk: [wren('Will you look around Candlewood for me? I want to draw all of it.')],
  wrenWoodSome: [wren('That’s going on the map! Did you see anything else?')],
  wrenWoodFull: [wren('That’s all of Candlewood! My name is on that tree too, but I can’t remember who lifted me up.')],
  wrenWoodAll: [wren('My name is on that tree too! Dad lifted me up to carve it.'), wren('This glowing stone was in my pencil box. It’s for you.')],
  glass: [colson('Colored glass! Odo could fit this to my lantern.')],
  practice: [colson('A secret practice room. Someone wrote “POSY IS TOO LOUD” on the wall.')],
  pipesRoom: [colson('Three stone pipes. If I’m quick, I can light them all at once.')],
  pipesDone: [colson('That did it! Look what was hidden in here.')],
  hushIn: [carved('“THE SINGING MINE. Sing as you walk, so your friends can find you.”'), colson('Somebody has scratched it out and written “HUSH”.')],
  pipe: [colson('Hitting that pipe made a ring of light. It could stun anything close to me.')],
  basket: [
    carved('A basket of bread rolls, with a note: “For the singers, and one for Wren! Love, Dad.”'),
    colson('Wren has a dad. She has a dad, and she doesn’t know it.'),
    colson('I’m bringing him home.'),
  ],
  shushIn: [shush('Shhh. You can’t hear me, and you can’t see me either.'), colson('I think my lantern can.')],
  shushOut: [shush('Please be quiet. Please be... Wait, I hate being quiet!'), posy('I’M POSY! Oh, it feels good to shout!'), colson('Go on home, Posy. Be as loud as you like.')],
  copyIn: [copycat('Not this one.'), colson('Hey, that’s my line.'), copycat('Hey, that’s my line.')],
  copyOut: [copycat('Which one is me? I’ve done so many voices.'), bram('I’m Bram! This is what I really sound like.'), colson('It’s a good voice. Take it home with you.')],
  woodSpark1: [colson('One spark. The other apprentice has the second one.')],
  woodSpark2: [colson('That’s both sparks. The big gate will open now.')],
  hushGate: [colson('The gate is open. It’s even quieter in there.'), choir('Who is making that noise?')],
  hushAll: [colson('Posy, Bram and Wren’s dad. They all belong in the same song.')],
  choirIn: [choir('No talking in my hall.'), colson('You taught the whole town to sing. Why did you stop?'), choir('Songs end. Silence lasts, and it feeds me.'), colson('Then I’m going to be really loud.')],
  choirOut: [choir('That tune. I taught it to them, and they still know it.'), colson('He’s gone. I can hear the whole forest singing.')],
  trueGet: [colson('My lantern feels different. It’s showing me things that weren’t there before.'), { who: null, title: 'Truelight', t: 'Singers once used this light to find their places in the dark. Your lantern’s copy now shows hidden things.' }],
  leonaFlame: [colson('I have his flame, Leona. Is Wren here?'), bett('She’s by the lantern with her map. Go on, light it.')],
  leonaFlameAgain: [colson('I have his flame again, Leona.')],
  woodBack: 'Candlewood is singing again.',
  osricBack: [
    osric('There you are, Wren! Your supper’s getting cold.'),
    wren('Dad?'),
    wren('I forgot you, Dad! I didn’t mean to!'),
    osric('I know, little one. You’ve remembered me now.'),
  ],
  leonaAfter: [bett('She ate my soup all that time, and I never asked where her father was.'), colson('The Dim did that. It wasn’t you.'), bett('Three more towers, Colson. Let’s get everyone home.')],
  wrenDad: [wren('My dad makes the best bread in the world. I’m putting the bakery in the middle of my map.')],
  wrenDrawing: [wren('You found my drawing in the mine! I made it for Dad, when he took bread to the miners.')],
  osricFirst: [osric('You brought me back to my girl. You’ll never pay for bread here.'), osric('Take a loaf. If you’re ever in trouble, it’ll get you back on your feet.')],
  osricAfter: [osric('Fresh loaf for you, Colson. Mind, it’s hot.')],
  loafEaten: [colson('Osric’s bread. I feel better already.')],
  tamBaker: [tam('The flour was for Osric! I owe that man a whole cartload.')],
  odoWoodAfter: [odo('Singing at breakfast, singing at supper. I’ll never complain about it again.')],
  posyAfter: [posy('DO YOU WANT TO HEAR A SONG? Sorry, I’ll say that again more quietly.')],
  bramAfter: [bram('I’m writing a play about the night you came. Who should play you, Colson?')],
  hattieWood: [hattie('I can hear them from the bridge at night. It makes the crossing feel short.')],
  posyAsk: [posy('Sorrel keeps the bees, but nobody has seen her. Her house is inside a big oak tree.'), colson('I’ve seen that oak. It didn’t have a door.'), posy('It always had a door!')],
  posyWait: [posy('Look for the biggest oak in Candlewood. Sorrel’s door has to be there somewhere.')],
  oakDoor: [colson('There it is! The Dim made the tree forget its own door.')],
  sorrelFound: [sorrel('Quiet, please. You’ll wake the bees.'), colson('They’ve been asleep a long time, Sorrel. Everyone is looking for you.')],
  sorrelOut: [sorrel('Everyone? But I left a sign saying I’d be back in a minute!')],
  sorrelAfter: [sorrel('The bees are awake, and very cross about it. Here, have this wickstone from their hive.')],
  hiddenFound: [colson('It was here the whole time. I walked right past it.')],
  odoGlass: [odo('That’s proper lantern glass. Pick a color, and I’ll fit it for you.')],
  // ---- the townspeople's quests
  leonaHelp: [bett('People keep asking for you, Colson! Walk around the square and Mill Row, and see who needs help.')],
  lunchAsk: [joss('Somebody stole our lunch! We only put the sack down for a minute.'), ada('It was the Grumble, a huge hungry creature. It took everyone’s lunches!'), colson('Where is it now?'), ada('In Penny Cut, where the tunnels cross, past the first lamp.'), ada('It rolls into a ball to squash you. Get it to hit a wall, and it’ll be too dizzy to fight.')],
  lunchWait: [ada('The Grumble is in Penny Cut, where the tunnels cross. Light the first lamp to get there.')],
  grumbleIn: [colson('That rumbling noise is its tummy!')],
  grumbleOut: [colson('It was full of lunches! This sack says “ADA AND JOSS”.'), colson('It’s only been chewed a little bit.')],
  lunchThanks: [joss('Our lunch! And only one bite is missing.'), ada('You have some too, Colson. A miner’s lunch makes you stronger.')],
  adaAfter: [ada('It’s so quiet in the mine without that tummy rumbling.')],
  jossAfter: [joss('I’m never putting my lunch down again.')],
  wheelAsk: [perrin('I want to drive my cart again, but it’s missing a wheel.'), perrin('There’s a good one in the cart yard on the Cartway. But the Dim got into it, and it rolls away from me!'), colson('A runaway wheel?'), perrin('Chase it and give it a few good hits. It has to stop when it gets tired.')],
  wheelWait: [perrin('The wheel is in the cart yard, on the Cartway. The sign shows you the way.')],
  wheelRuns: [colson('There it goes! Come back here, wheel!')],
  wheelGot: [colson('Got you! Now you can help Perrin.')],
  wheelThanks: [perrin('You caught it! Give me a minute to put it on.')],
  wheelDone: [perrin('Good as new! Hop on whenever you like, and I’ll take you straight to Penny Cut.'), perrin('I’ll wait for you there, too.')],
  wheelDoneWood: [perrin('Good as new! Hop on, and I’ll take you to Penny Cut or Candlewood.'), perrin('I’ll wait for you there, too.')],
  wheelAfter: [perrin('It’s good to be driving again. The old road missed me.')],
  flourAsk: [saffi('Somebody ate my yellow flowers! A whole sack, right out of the dye house.'), colson('Did you see who it was?'), saffi('No, but they stepped in my dye pots. There are colored hoofprints going down the road to the Moor.'), saffi('Can you follow them for me?')],
  flourWait: [saffi('Follow the colored hoofprints. They go out of the south gate, and onto the Moor.')],
  flourGorse: [colson('It came here for more flowers. Half of the bush is gone!'), colson('Now the prints go east, to the gully. How did it get across?')],
  flourCave: [colson('There’s a goat on the other side! She’s pink, and blue, and yellow.')],
  goatHelp: [colson('Leave that goat alone!')],
  goatFound: [goat('Meh-eh-eh!'), colson('It was you! You’ve got dye all over your coat.'), colson('The bell on your collar says “PUDDING”. So you belong to somebody.'), colson('Come on, Pudding. Show me how you got over here!')],
  flourThanks: [saffi('A goat! That explains the bite out of my best hat.'), saffi('Tam heard her bell, and he remembered her straight away. She lives at the mill!'), saffi('She was sleeping on my scraps of cloth, so I sewed them into a cloak. It’s by the dye pots, if you want to try it on.')],
  flourAfter: [tam('Pudding is my goat! The Dim made me forget her, but she never forgot the way to my flour.'), tam('She has eaten my other hat. I’m still glad she’s back.')],
  goat: [goat('Meh-eh-eh!')],
  // ---- the test room with walls that move (stair.js)
  stairMoves: [colson('The floor is shaking. The walls are moving!')],
  stairHeld: [colson('My lantern stopped the wall! Light holds it still.')],
  stairDone: [colson('Both lamps are lit, so the walls around them can’t move any more.')],
  // ---- the Moor
  leonaRoads: [
    colson('Leona, where did all the wickstone carts go when they left town?'),
    bett('Down the Market Road, to every town in the land. It starts at...'),
    bett('Oh. I must have walked it a thousand times, and I can’t tell you where it starts.'),
    colson('Another Dimkeeper?'),
    bett('The Waymaster. She looked after our roads, and now she has stolen every one of them.'),
    bett('A whole road can’t just vanish. Ask around, and watch for a shimmer near the square.'),
  ],
  leonaRoadsWait: [bett('The Market Road started somewhere near this square. Plant your lantern where you see a shimmer.')],
  leonaMoorOn: [bett('The Echo Stair is the mine on the Moor. Three lamps on the hills open its gate.')],
  leonaStairOn: [bett('The Echo Stair is open. Be careful, because the Waymaster moves the walls.')],
  perrinRoads: [perrin('I drove the Market Road every day! It starts... no, it’s gone right out of my head.')],
  tamRoads: [tam('It goes north. No, that’s the Cartway!')],
  hattieRoads: [hattie('It goes over my bridge, dear. No, wait, it doesn’t.')],
  odoRoads: [odo('I’m sure it was south. There’s only a fence there now, though.')],
  wrenRoads: [wren('There’s a big empty space at the bottom of my map. I never noticed it before.')],
  southGate: [colson('There was a road behind that fence all along! This must be where the carts went.')],
  moorIn: [colson('I’ve never seen fog this thick. I can only see as far as my own light.'), colson('There must be a lamp out here somewhere that I can light.')],
  signMoor: [carved('“THE MOOR. If you’re lost, walk to a lamp on a hill.”')],
  signCross: [carved('“NEAR HILL left, FAR HILL right, STANDING STONES straight on.”'), carved('“THE ECHO STAIR, right. Keep going uphill where the road forks.”')],
  signNear: [carved('“NEAR HILL. Hold on to your hat.”')],
  signStones: [carved('“THE STANDING STONES. There are nine, if you count them all.”')],
  signFar: [carved('“FAR HILL. Mind the gully!”')],
  moorShut: [colson('Three lamps over the gate, and all of them are dark. I need to light the ones on the hills.')],
  moorShutSome: [colson('Some of the lamps over the gate are still dark. There must be more on the hills.')],
  moorLamp1: [colson('The fog is rolling back! I can see further already.')],
  moorLamp2: [colson('I can see whole hills now. Somebody built these lamps for people who were lost.')],
  moorLamp3: [colson('There’s the whole Moor! It’s beautiful without the fog.'), colson('And the gate to the mine is opening.')],
  farLamp: [colson('That lamp is on the other side of the gully. A flare could reach it.')],
  stones: [colson('Nine stones, the sign said. I count eight, and one signpost.')],
  southRoad: [colson('Broken carts and big stones. This road goes south, but nobody can get through.')],
  foldShut: [colson('There’s a little door over there! I can’t jump that far, though.')],
  ledge: [colson('Something is glowing over there. I can’t reach it yet, but I’ll remember this place.')],
  mislaid: [colson('That signpost was over there a moment ago. It only moves when I’m not looking!')],
  march: [colson('Boots, with nobody in them! I bet the others would trip if I bashed the front pair.')],
  trip: [colson('Ha! Down they go.')],
  kite: [colson('That kite is diving at me! When it misses, it gets stuck.')],
  dyerFound: [
    saffi('Mmm. Five more minutes.'),
    colson('Excuse me? You’re asleep in a bush.'),
    saffi('I came out for yellow flowers. Then I walked for hours, and the road kept bringing me back here!'),
    saffi('I’m Saffi, the dyer in Mill Row. At least, I think I am.'),
    colson('The house with the big pots outside! Follow the road north, and I’ll see you there.'),
  ],
  dyerThanks: [saffi('My pots! I knew them as soon as I saw them.'), saffi('I picked a whole sack of flowers out there. Try my new colors, they’re in the pots.')],
  dyerAfter: [saffi('Yellow is the hardest color. You have to go such a long way for it.')],
  leonaDyer: [bett('Saffi is home! I walked past those dye pots every day, and never wondered whose they were.')],
  wrenMoorAsk: [wren('Can you look around the Moor for me? That part of my map is completely empty.')],
  wrenMoorSome: [wren('Now there’s something on the empty part! What else is out there?')],
  wrenMoorFull: [wren('That’s the whole Moor! It’s the biggest page I’ve ever drawn.'), wren('I found these in the old map box. They’re for you.')],
  wrenMoorAfter: [wren('Maps are for people who aren’t here yet. That’s what the Waymaster used to say.')],
  postHome: [colson('Hattie, I found a bag of old letters. This one’s for you.'), hattie('It’s from Nan! “The bridge is as good as new, so save me some cake.”'), hattie('Nan built my bridge, and I forgot her. She must be out there, Colson.')],
  // ---- the Echo Stair
  stairIn: [carved('“THE ECHO STAIR. If you get lost, call out and follow the echo.”'), colson('Hello? ... Nothing came back.')],
  stairLamp: [colson('The walls around this lamp have stopped moving. Lamps hold a whole room still!')],
  logbook: [
    carved('The Waymaster’s logbook. Every line is somebody she helped.'),
    carved('“An old man and his dog. Showed them the road.”'),
    carved('The last line says: “A small boy, out on his own in the fog. I showed him the road.”'),
    colson('She used to help people get home. I wonder what happened to that boy.'),
  ],
  wrongIn: [wrong('The way out? It’s through there, no, there, no, THERE!'), colson('I’m looking for you, actually.')],
  wrongOut: [wrong('Left, right... which way was I going?'), gil('I’m Jory, and I drive a cart. I’ve never been late in my life!'), colson('You’re very late now. Go on home, Jory.'), gil('Home! Is that slowpoke Perrin still driving?')],
  deadIn: [dead('Stop. Nobody gets through here.'), colson('I only need to get past.'), dead('There is no past. There is only wall.')],
  deadOut: [dead('I don’t build walls. Why am I building walls?'), nan('Bridges! I’m Nan, and I build bridges!'), colson('Hattie’s been looking after one of yours. She’s saved you some cake.'), nan('Then what are we standing here for?')],
  waySpark1: [colson('That’s one spark. The other apprentice has the second one.')],
  waySpark2: [colson('I have both sparks. Now I can open the big gate.')],
  wayGate: [colson('It’s open! There are footsteps in there, going round and round.'), way('Is somebody lost?')],
  stairAll: [colson('A bridge, boots and a bell. She looked after everyone on this road.')],
  wayIn: [way('Turn around, little one. There are no roads here, or anywhere else.'), colson('You used to help people find their way home.'), way('People leave. If there are no roads, then nobody can leave me again.'), colson('Nobody can come back, either.')],
  wayOut: [way('I used to know the way.'), colson('You showed everyone else. I’ll take it from here.')],
  stepGet: [colson('My lantern feels as light as a feather. It’s pulling at my hand!'), { who: null, title: 'Lightstep', t: 'Guides once used this light to cross the hills. Plant your lantern, then press the button again to jump to it.' }],
  // ---- home again
  leonaRoadFlame: [colson('I have her flame, Leona. The roads are waiting.'), bett('Then light it, Colson. Let’s see who comes walking in.')],
  leonaRoadAgain: [colson('I have her flame again, Leona.')],
  moorBack: 'The road is open again.',
  // two travelers on the Moor, once every tower is lit
  walker1: [{ who: 'walker1', t: 'We only stopped to look. I had no idea these hills were purple!' }], walker2: [{ who: 'walker2', t: 'We used to run past this place in the dark. Today we brought lunch.' }],
  gilBack: [gil('Perrin! I’m only a little bit late!'), perrin('Jory! You’re years late, and I’m still faster than you.')],
  mathiasBack: [mathias('So this is Duskwick! I followed the road, and there it was.'), colson('Mathias! How did you get here?'), mathias('On a road that wasn’t there yesterday! Come and see me soon, because there’s something I have to tell you.')],
  mathiasTells: [
    colson('What did you want to tell me?'),
    mathias('You were very small when I found you. You were standing on this road, in the fog, all on your own.'),
    mathias('You couldn’t say where you came from. I looked for your home, but there was no town on any map.'),
    colson('Because everyone had forgotten it.'),
    mathias('I think you were born here, Colson. I think I’ve sent you home.'),
    colson('The boy in the logbook. The Waymaster showed me the road.'),
  ],
  mathiasAfter: [mathias('I came here to check on you. It looks like you’re the one looking after everybody.')],
  leonaBorn: [bett('Born in Duskwick! There’s a name on that tree in Candlewood that none of us could place.'), bett('Go and look at the Name Tree. I think it’s yours.')],
  nameTree: [carved('The moss has fallen off one of the names. It says “COLSON”, in small, wobbly letters.'), colson('That’s my name. Somebody held me up so I could carve it.'), colson('I do belong here.')],
  gilAfter: [gil('Perrin says he’s faster than me. Perrin has never seen me go downhill.')],
  nanAfter: [nan('A good bridge doesn’t care who walks on it. It’s just happy to help.')],
  hattieNan: [hattie('Nan’s home! We had cake on the bridge, and we only stopped when it was gone.')],
  perrinGil: [perrin('Jory’s back! We’re racing to the next town, and the loser buys the honey.')],
  odoRoadAfter: [odo('I told you it was south! Nobody ever listens to the blacksmith.')],
  leonaMarket: [bett('There are travelers on the Market Road again! Marlo the peddler sells things you won’t find in town.')],
  marketTalk1: [marlo('I’m Marlo, and this is my stall. If I don’t have it, you don’t need it!'), marlo('I hear things, too. For a few pieces of wickstone, I’ll tell you about something you’ve missed.')],
  marloBoots: [marlo('Those boots have walked to the sea and back. They know where they’re going.')],
  marloJar: [marlo('The fireflies in there are nosy. They wake up when something is hidden close by.')],
  marloNone: [marlo('I’ve got nothing left to tell you! You’ve found everything I know about.')],
  benTalk: [{ who: 'ben', t: 'We walked all night with no road. Then suddenly there was one!' }, { who: 'ben', t: 'It’s hard on the feet, though. I hope those boots on the stall are my size.' }],
  rosaTalk: [{ who: 'rosa', t: 'Is that really Duskwick, over the hills? My grandmother told me about it.' }, { who: 'rosa', t: 'Everyone said she made it up. Wait until I tell them!' }],
  marloAgain: [marlo('Back again? Have a look.')],
  signSea: [{ who: null, t: '“To the sea, 58 miles. Toll bar closed until morning.”' }],
  ledgeFound: [colson('Somebody hid their wickstone up here, a long time ago. I never could have reached it before.')],
  // ---- the Shepherd's Hole
  hamishIn: [hamish('Mind the step. Have you seen a sheep on your way in?'), colson('No, sorry. How many are you missing?'), hamish('Only one. I sent the other thirty-nine home, but Button went the wrong way.'), hamish('She’s in here somewhere. I can hear her, but I can’t get across.')],
  hamishWait: [hamish('Button is across the gap. If only I could jump as far as you.')],
  sheepFound: [{ who: 'sheep', t: 'Baa.' }, colson('You must be Button. Come on, I’ll show you the way.')],
  sheepHome: [hamish('There she is! That makes forty.'), colson('Did you wait here all this time for one sheep?'), hamish('You don’t go home until everyone’s with you. You know that, lad.'), hamish('Take this. It’s been keeping me warm in here.')],
  hamishAfter: [hamish('Forty sheep! I counted them twice, and then I fell asleep.')],
  sheep: [{ who: 'sheep', t: 'Baa.' }],
  // ---- and those of the other zones' people
  leonaHelpMoor: [bett('Posy has lost something, and Saffi has been robbed! They could both use your help.')],
  leonaHelpMere: [bett('There’s trouble at the inn by the harbor. Dov the doorman is asking for you.'), bett('And Nell sent word from her jetty. She says it’s about a fish.')],
  leonaHelpLast: [bett('Aldous has been making something in the evenings. He’s too shy to ask you for help, so I’m asking.')],
  leonaHelpWood: [bett('Bram is looking for somebody brave to be in his play. He’s right here in the square.'), bett('And look in on Sorrel at her honey stall in Candlewood. She’s missing some bees.')],
  doughAsk: [dov1('Can you keep a secret, Colson? The Innkeeper left some dough to rise in the kitchen.'), colson('When was that?'), dov1('Before the Dim came! It never stopped growing, and this morning it pushed me out of my own door.'), dov1('Swords bounce off dough. Bash it with your shield to knock the air out!')],
  doughWait: [dov1('The dough is right outside the inn. Bash the air out of it!')],
  doughIn: [colson('That’s not a loaf. That’s a monster.')],
  doughOut: [colson('Phew. Now it’s the right size for an oven.'), colson('I’ll tell Dov that he can have his door back.')],
  doughThanks: [dov1('You did it! I’ll never forget to check the kitchen again.'), dov1('I’ll send the dough to Osric. He says no dough has ever rested for so long!'), dov1('It’ll make the strongest bread in the land. From now on, one loaf fills up all your hearts.')],
  echoAsk: [posy('HELLO! ... Nothing shouted back.'), posy('My echo went to see the Echo Stair. It likes it so much that it won’t come home!'), colson('Where does an echo hide?'), posy('It sits on the old guide bells down there. Hit the bell it’s on, and it has to jump!'), posy('It never goes further than the next room. Keep after it until it’s out of breath.')],
  echoWait: [posy('My echo is down in the Echo Stair, sitting on the guide bells. Hit the bell it’s on!')],
  echoRuns: [colson('It laughed just like Posy! It’s off to the next room.'), colson('If I listen, I can follow it.')],
  echoGot: [{ who: null, title: 'The Echo', t: 'Got you... got you... got you...' }, colson('No, I got you! Come on, Posy misses you.')],
  echoThanks: [posy('ECHO!'), { who: null, title: 'The Echo', t: 'Echo, echo, echo!' }, posy('It says it wants to explore with you. Don’t worry, it always comes home for supper.'), posy('It will call out if something is still hidden in the place you’re in.')],
  // the harbour's people
  fishAsk: [nell1('Do you want to see something? There’s a fish under this jetty that’s as big as a boat.'), nell1('Fish love a warm light. Plant your lantern at the edge, and wait for a shadow.'), nell1('Stand still while it nibbles. When something jumps, swing your sword!')],
  fishWait: [nell1('Plant your lantern at the edge of the jetty, and stand still. Swing your sword when something jumps.')],
  fish0: [colson('Got it! It’s... a boot.'), nell1('That’s Dov’s! He’s been hopping about on one foot since the lake went down.')],
  fish1: [colson('Now I’ve caught a kettle.'), nell1('There’s still some tea in it! I wouldn’t drink it, though.')],
  fishGot: [colson('It’s enormous!'), nell1('That’s the Big One! He’s older than the inn, and he’s never been caught.'), nell1('Look at him. Now off you go, old man.'), colson('You’re letting him go?'), nell1('Of course I am. Who would I fish for tomorrow?')],
  fishThanks: [nell1('You’re a real fisher now, and a fisher needs a hat. There’s one on the hook here, whenever you want it.')],
  fishAfter: [nell1('The Big One came by this morning and splashed me. I think that means hello.')],
  // and those of the last zone
  lampsAsk: [kit1('Can you help me, Colson? I put up four lanterns in the first yard of the Old Works.'), kit1('Every time I light them, the Snufflings creep in and pinch them out.'), kit1('Light all four, and keep them burning until the Snufflings give up!')],
  lampsWait: [kit1('The four lanterns are in the first yard of the Old Works. Light them all, and don’t let the Snufflings put them out.')],
  lampsLit: [colson('All four are burning. And here they come!')],
  lampsHeld: [colson('They’ve given up! The whole yard is lit.')],
  lampsThanks: [kit1('Four lanterns, and not one of them out! I couldn’t have done that alone.'), kit1('Give me yours for a minute. There’s a lot of mud on this glass, you know.'), kit1('There! When you plant it now, the light will reach further.')],
  lampsAfter: [kit1('I polish those four every evening. The Snufflings just sit there and sulk.')],
  platesAsk: [aldous1('I put a lot of lanterns out. I’d like to say something better than sorry.'), aldous1('So I made three brass plates. One is for the great lantern here, one is for the Moor and one is for the harbor.'), colson('Don’t you want to put them up yourself?'), aldous1('You’re the one who lit them again. I think it should be you.')],
  platesWait: [aldous1('One for the square, one for the crossroads on the Moor and one for the harbor. They go on the great lanterns.')],
  plate_town: [carved('“LOOKED AFTER BY LEONA, EVERY SINGLE NIGHT.”')],
  plate_moor: [carved('“THIS LIGHT IS FOR ANYONE WHO IS LOST.”')],
  plate_mere: [carved('“COME IN. IT DOESN’T MATTER HOW LATE IT IS.”')],
  platesUp: [colson('That was the last one. He didn’t put his own name on any of them.')],
  platesThanks: [colson('Your name isn’t on them, Aldous.'), aldous1('No. I wanted them to be about the people who look after the light.'), aldous1('I made one more, and it’s a small one. It says “COLSON’S LANTERN”.'), aldous1('It goes with this glass. It’s the best I ever made, and Odo can fit it for you.')],
  platesAfter: [aldous1('A girl asked me who made the plates. I said it was a friend of the lanterns.')],
  playAsk: [bram('I’m writing a play about the night you came. I’d like the real Colson to be in it.'), colson('Me? On a stage?'), bram('I’m going to play the Choirmaster. I was afraid of him for so long, and I want to be the one who shows how he lost.'), bram('Meet me at the Little Stage in Candlewood, past the crossroads. We’ll practice there.')],
  playWait: [bram('I’ll meet you at the Little Stage in Candlewood. Follow the sign at the crossroads.')],
  playStart: [bram('You found it! Up you go, Colson.'), bram('I’ll call out a move, and you show me. There’s no hurry in the first act.')],
  playTwo: [bram('That was wonderful. In the second act, everything happens faster.'), bram('Listen for the move, and do it straight away!')],
  playOut: [bram('Bravo! That’s exactly how it felt that night.'), colson('Do I get to do it again with people watching?'), bram('On the day everyone is home. Until then, choose something from my costume trunk.')],
  playAfter: [bram('The play is nearly finished. My costume trunk is open whenever you’d like another hat.')],
  beesAsk: [sorrel('Some of my bees flew off when they woke up, and now they’re lost.'), sorrel('They crossed the stream on the big tree trunk. They’re somewhere on the path over there.'), colson('How do I bring them back?'), sorrel('Bees love a warm light. Plant your lantern close to them, and they’ll fly to it.')],
  beesWait: [sorrel('My bees are across the stream, past the big tree trunk. Plant your lantern, and they’ll follow its light here.')],
  beesSeen: [colson('There they are! Now I need to plant my lantern near them.')],
  beesHome: [colson('They’re going into their hive! Sorrel will be happy.')],
  beesThanks: [sorrel('All home, and not one of them cross! You have a kind way with bees.'), sorrel('The honey stall is open again. Have some whenever you pass, and it’ll fill up your hearts.')],
  beesAfter: [sorrel('Help yourself to the honey. The bees made it for you.')],
  fightDark: [colson('I keep fighting in the dark. This time I’ll plant my lantern, and stay in its light!')],
  fall: 'Far away, Leona is calling your name. You wake up.',
  // after any later win in Penny Cut
  bettQuiet: [bett('You chased him out again! Penny Cut is quiet, thanks to you.')],
  end: ['The Foreman is gone again, and the mill is still turning.', 'Penny Cut is safe.'],
  // in town, once every lantern is lit
  leonaHome: [[bett('Five towers, and every one is lit. I still count them every night, just to be sure.')], [bett('I untied my cord, Colson. Wren uses it to hang up her maps.')], [bett('The mines still shift in their sleep. Go down whenever you like, and chase out what’s left of the Dim.')]],
  tamHome: [tam('The mill hasn’t stopped once since Lantern Night. Everybody wants bread!')],
  hattieLast: [hattie('My bridge is busy again, dear. I’m learning every driver’s name all over again.')],
  wrenLast: [wren('I’m starting a new map. It’s going to show everywhere the road goes!')],
  gilAlone: [gil('I’m only a little bit late! Has anyone seen Perrin?')],
};
export const COUNT = ['Lamp one, out.', 'Lamp two, out.', 'Lamp three, out.', 'Now yours!'];
export const EAST_COUNT = ['One.', 'Two.', 'Three.', 'Get out!'];
export const WEST_CARD = { name: 'Nip', t: 'The Foreman’s apprentice. Puts out lanterns.' };
export const EAST_CARD = { name: 'Tally', t: 'The Foreman’s apprentice. Counts in the creatures.' };
export const BOSS_CARD = { name: 'The Foreman', t: 'Dimkeeper of the mine.' };
// The Choirmaster and his two apprentices: their name cards, and what he shouts
export const WOOD_CARDS = {
  shush: { name: 'Shush', t: 'The Choirmaster’s apprentice. Hides in the dark.' },
  copycat: { name: 'Copycat', t: 'The Choirmaster’s apprentice. Never alone.' },
  choir: { name: 'The Choirmaster', t: 'Dimkeeper of the forest.' },
};
// the same for the Waymaster and hers. And what her helpers' victims call out
export const MOOR_CARDS = {
  wrong: { name: 'Wrongway', t: 'The Waymaster’s apprentice. Always in the other doorway.' },
  dead: { name: 'Dead End', t: 'The Waymaster’s apprentice. Builds walls in your way.' },
  way: { name: 'The Waymaster', t: 'Dimkeeper of the roads.' },
};
export const WAY_SAY = { point: 'That way!', step: 'Lost?', broke: 'No!' };
export const CHOIR_SAY = { ring: 'Hush!', split: 'Sing!', pipe: 'Too loud!' };
export const MEMORIES = {
  tin: { name: 'A Lunch Tin', t: 'One lunch and two spoons. The lid says ADA AND JOSS.', say: 'Ada and Joss. I wonder if anyone in town remembers them.' },
  beam: { name: 'A Scratched Beam', t: '“MIND YOUR HEAD, JOSS.” Someone else has added: “TOO LATE.”', say: 'Ha! They were friends down here.' },
  drawing: { name: 'A Child’s Drawing', t: 'A family holding one lantern. Under it are the words “COME HOME SOON, DAD.”', say: 'Someone should be waiting for him. The Dim made them forget.' },
};
// What there is to find on the Cartway, for Wren's map
export const FINDS = {
  ledger: { name: 'A Trade Book', t: '“Forty carts of wickstone sent out this week. Every town wants more!”', say: 'Forty carts in a week. This place kept the whole land lit.' },
  camp: { name: 'A Wagon Camp', t: 'Three beds, three bowls and a pot of soup. The soup is still warm.', say: 'Still warm. The Dim took them in the middle of supper.' },
  banner: { name: 'A Party Banner', t: '“LANTERN NIGHT, EVERYONE WELCOME!” The paint is still bright.', say: 'They had a party for their lanterns. I hope they get to have another.' },
};
// and in Candlewood
export const WOOD_FINDS = {
  chairs: { name: 'Tiny Chairs', t: 'Two rows of little chairs face the stage. Each one has a name painted on it.', say: 'The front one says “WREN”.' },
  tree: { name: 'The Name Tree', t: 'Every child in Duskwick carved a name here. Moss has grown over some of them.', say: 'So many names. I’ll find every one of them.' },
  stall: { name: 'A Honey Stall', t: '“Honey, two pennies. Back in a minute, Sorrel.”', say: 'That was a very long minute.' },
};
// and in the Hush
export const HUSH_MEMORIES = {
  drops: { name: 'A Tin of Throat Sweets', t: '“For Posy, who sang so loudly that she cracked a window.”', say: 'I’d like to meet Posy.' },
  score: { name: 'A Song Sheet', t: 'Someone has written “Bram sings all five parts. Nobody does voices like him.”', say: 'I’d love to hear that.' },
  apron: { name: 'A Baker’s Apron', t: 'There’s a drawing in the pocket. It shows a man, a girl and a very large loaf.', say: 'That looks like one of Wren’s drawings.' },
};
// on the Moor
export const MOOR_FINDS = {
  mile: { name: 'An Old Milestone', t: '“DUSKWICK 1 MILE, THE SEA 60 MILES. YOU CAN DO IT!”', say: 'Sixty miles! I wonder if anyone ever walked all of it.' },
  post: { name: 'A Bag of Letters', t: 'Dozens of letters, and none of them arrived. The top one says “To Hattie, at the bridge”.', say: 'I’ll take that one to her myself.' },
  hat: { name: 'A Driver’s Hat', t: 'A label inside says “GIL AND PERRIN, THE FASTEST CART IN THE LAND”.', say: 'Perrin never said he had a partner. Maybe he can’t remember.' },
};
// and in the Echo Stair
export const STAIR_MEMORIES = {
  plan: { name: 'A Drawing of a Bridge', t: 'Every plank has a number. Nan wrote “Strong enough for a hundred carts, or one Hattie” in the corner.', say: 'That’s the bridge on the Cartway!' },
  boots: { name: 'A Row of Boots', t: 'Old boots, each with a name tag. One says “Lent to the boy with no shoes.”', say: 'She gave people her own boots.' },
  bell: { name: 'A Guide’s Bell', t: '“When the fog comes down, ring this, and I will come and find you.”', say: 'Nobody has rung it for a long time.' },
};
// Marlo's stall
export const STALL = { title: 'Marlo’s Stall', hint: 'A Hint', hintFor: 'Marlo tells you about something you’ve missed.', own: 'Yours Already', pick: 'What will it be, my friend?', cost: (n) => `${n} Wickstone`,
  boots: { name: 'Traveler’s Boots', t: 'You run a little faster.' },
  jar: { name: 'Jar of Fireflies', t: 'The fireflies glow when something hidden is close.' },
  rockets: 'Fireworks', rocketsFor: 'Three rockets, and Marlo lights them right away.',
};
// what he can tell: where a missed secret is. The names are used in roads.js
export const RUMOURS = {
  finds: 'There’s still something to find on the Cartway. Look for the gold fireflies.',
  memories: 'The miners left a few things behind in Penny Cut. Look in the small side tunnels.',
  wood: 'Candlewood is hiding something from you. Look for fireflies between the trees.',
  log: 'There’s a hollow log in Candlewood with something inside it.',
  isle: 'Did you ever get to that little island in Candlewood? A flare will help.',
  hush: 'Somebody left a few things in the Hush. One of them is behind a cracked wall.',
  street: 'Some street lamps in Mill Row are still dark. A flare can reach the high ones.',
  suns: 'Somebody hid sunstones long ago. There’s one you haven’t found yet.',
  dyer: 'I heard somebody snoring on the Moor, out past Near Hill.',
  moor: 'Somebody dropped their things on the Moor. I nearly tripped over them.',
  stair: 'The Echo Stair still has a few old things in it, if you can find your way.',
  heart: 'There’s a ledge across the gully on the Moor, next to Far Hill. Something is glowing there.',
  fold: 'There’s a little door on the far side of the gully on the Moor. Somebody lives in there.',
  ledges: 'With that jump of yours, you could reach ledges you only looked at before.',
};
export const UPGRADES = {
  title: 'Odo’s Workshop', stone: 'Wickstone', sun: 'A Sunstone!', suns: 'Sunstones', cost: (n, sun) => `${n} Wickstone${sun ? '\n+ 1 Sunstone' : ''}`,
  // the three steps of each piece. odo: what he says as he starts to work on it
  sword: [
    { name: 'Sunray Sword', t: 'Your third swing sends out a wave of light.', odo: 'Swing it three times in a row, and watch what the last one does.' },
    { name: 'Firefly Sword', t: 'Creatures you hit light up, so the dark can’t protect them.', odo: 'This blade leaves a bit of light on everything it touches.' },
    { name: 'Sunrise Sword', t: 'Your wave of light splits into three.', odo: 'One wave is good. Three waves are better, and I’ve checked that twice.' },
  ],
  shield: [
    { name: 'Thunder Shield', t: 'Your bash knocks back every creature close to you.', odo: 'If they ever surround you, one good bash will give you some room.' },
    { name: 'Mirror Shield', t: 'Shots from the front bounce off, even without a bash.', odo: 'I’ll polish this one until I can see my beard in it.' },
    { name: 'Daybreak Shield', t: 'Creatures that your bash knocks back are dazed.', odo: 'It rings like a bell when you hit something. Their ears won’t like it.' },
  ],
  lantern: [
    { name: 'Ember Lantern', t: 'The copy of your lantern burns creatures in its light.', odo: 'This one runs hot. Plant the copy, and let the creatures come to you.' },
    { name: 'Homing Lantern', t: 'Hold the lantern button, and the copy flies to you.', odo: 'A good lantern should always know its way home.' },
    { name: 'Starburst Lantern', t: 'When the copy goes out, it bursts and dazes creatures close to it.', odo: 'Even when they put this one out, they’ll be sorry.' },
  ],
};
// The townspeople's quests, for the journal. back: the line at the top of the screen once it is done out there. call: what they call after him in town. t: what to do and where. tell: who to tell. done: how it ended
export const QUESTS = {
  lunch: { name: 'Beat the Grumble', back: 'Take the lunch to Ada and Joss', call: 'Colson! Something stole our lunch!', t: 'It is in Penny Cut, where the tunnels cross, past the first lamp. Ada and Joss want their lunch back.', tell: 'You have the lunch. Take it to Ada and Joss in the square.', done: 'Ada and Joss shared their lunch, and you got one more heart.' },
  wheel: { name: 'Catch the runaway wheel', back: 'Take the wheel to Perrin', call: 'Colson! Can you help me with my cart?', t: 'It is in the cart yard on the Cartway. Perrin needs it for his cart.', tell: 'You have the wheel. Take it to Perrin by the mill.', done: 'Perrin’s cart takes you straight to places you know.' },
  flour: { name: 'Follow the hoofprints', back: 'Tell Saffi about Pudding', call: 'Colson! Somebody ate my flowers!', t: ['Somebody ate Saffi’s flowers. The colored prints start at the dye house, and go out of the south gate to the Moor.', 'The colored prints go east across the Moor, to the gully.', 'The prints go into the Shepherd’s Hole, on the far side of the gully on the Moor.', ''], tell: 'It was a goat called Pudding. Tell Saffi, by the dye house.', done: 'Pudding lives by the mill. You can change your cloak at the dye pots.' },
  meadow: { name: 'Light the meadow', back: '', call: '', t: '', tell: '', done: 'The meadow is lit for good. Hattie’s tea there fills up your hearts.' },
  dough: { name: 'Bash the giant dough', back: 'Tell Dov about the dough', call: 'Colson! Can I tell you a secret?', t: 'It is outside the inn, by the harbor on the Mere. Bash the air out of it with your shield.', tell: 'The dough is small again. Tell Dov, at the inn.', done: 'Osric’s bread now fills up all your hearts.' },
  echo: { name: 'Catch Posy’s echo', back: 'Tell Posy about her echo', call: 'COLSON! OVER HERE!', t: 'It sits on the guide bells in the Echo Stair. Hit the bell it is on, and follow it from room to room.', tell: 'You caught the echo. Tell Posy, in the square.', done: 'The echo calls out when something is still hidden in a place.' },
  play: { name: 'Practice Bram’s play', back: '', call: 'Colson, I have a part for you!', t: 'Meet Bram at the Little Stage in Candlewood. A sign at the crossroads shows the way.', tell: '', done: 'Bram’s costume trunk is in the square. You can change your hat there.' },
  bees: { name: 'Lead the bees home', back: 'Tell Sorrel about the bees', call: 'Colson, I need your light!', t: 'They are across the stream from the honey stall in Candlewood. Plant your lantern near them, and they follow it.', tell: 'The bees are home. Tell Sorrel, at the honey stall.', done: 'The honey stall in Candlewood fills up your hearts.' },
  fish: { name: 'Catch the Big One', back: '', call: 'Colson! Come and look at this fish!', t: 'Plant your lantern at the edge of Nell’s jetty, on the Mere. Stand still, and swing your sword when something jumps.', tell: '', done: 'A fisher hat hangs on a hook by Nell’s jetty.' },
  lamps: { name: 'Guard the four lanterns', back: 'Tell Kit about the lanterns', call: 'Colson! I could use your help!', t: 'They are in the first yard of the Old Works. Light all four, and keep them lit until the Snufflings give up.', tell: 'The yard is lit. Tell Kit, in the square.', done: 'Your lantern’s light reaches further when you plant it.' },
  plates: { name: 'Put up the brass plates', back: 'Tell Aldous about the plates', call: 'Colson? Do you have a moment?', t: 'They go on the great lanterns: in the square, at the crossroads on the Moor and at the harbor.', tell: 'All three plates are up. Tell Aldous, in the square.', done: 'Odo can fit Aldous’s glass in your lantern.' },
};
export const DOUGH_CARD = { name: 'The Dough', t: 'It has been rising for a very long time.' };
export const HATS = { title: 'Bram’s Costume Trunk', own: 'No Hat', brim: 'Traveler’s Hat', miner: 'Miner’s Helmet', crown: 'Paper Crown', fisher: 'Fisher Hat', captain: 'Captain’s Hat', where: 'It has a place on the hat hook by the jetty.', hook: 'Hats' };
// what Bram calls out, and what he says when a move came too late
export const CALLS = { attack: 'Swing your sword!', roll: 'Roll!', bash: 'Bash!', lantern: 'Plant your lantern!', flare: 'Send a flare!', late: 'Once more!', good: ['Yes!', 'Lovely!', 'Perfect!', 'Bravo!'] };
export const ECHO = { some: 'The echo: Hidden... hidden... Something is still hidden here.', none: 'The echo is quiet. You found everything that was hidden here.' };
export const GRUMBLE_CARD = { name: 'The Grumble', t: 'It is always hungry.' };
export const RIDE = 'Where To?';
export const CLOAKS = { title: 'The Dye Pots', own: 'Warden Teal', red: 'Ember Red', green: 'Forest Green', gold: 'Wheat Gold', plum: 'Sloe Purple', blue: 'Rain Blue', gorse: 'Gorse Yellow', patch: 'Patchwork' };
export const GOALS = {
  leonaRoads: { name: 'Talk to Leona', t: 'Ask her where the wickstone carts used to go.' },
  lostRoad: { name: 'Find the lost road', t: 'It starts near the town square. Plant your lantern where you see a shimmer.' },
  hillLamps: (n) => ({ name: `Light the hill lamps: ${n} of 3`, t: 'They open the mine, and roll back the fog.' }),
  stairs: { name: 'Go into the Echo Stair', t: 'The mine is open. Take the Far Hill road from the crossroads, and keep going uphill where it forks.' },
  stairLamp: { name: 'Light the lamp', t: 'It opens the way up into the Echo Stair.' },
  waySparks: (n) => ({ name: `Find the two sparks: ${n} of 2`, t: 'The Waymaster’s apprentices have them. The lamps at both ends open the way to them.' }),
  wrong: { name: 'Beat Wrongway', t: 'His footprints show which doorway he will come out of.' },
  dead: { name: 'Beat Dead End', t: 'Make her run into one of her own walls.' },
  wayGate: { name: 'Open the big gate', t: 'Take both sparks to it. The Waymaster is on the other side.' },
  way: { name: 'Beat the Waymaster', t: 'Plant your lantern in the way of her walls, then fight her in its light.' },
  moorFlame: { name: 'Take the flame to Leona', t: 'It will light her tower lantern and open the road.' },
  mathias: { name: 'Talk to Mathias', t: 'He is in the town square, and he has something to tell you.' },
  market: { name: 'Visit the Market Road', t: 'Go south over the Moor. There are travelers on the road again.' },
  stair: (n) => ({ name: `Light the lamps: ${n} of 2`, t: 'The walls move. Lantern light holds them still.' }),
  hushSparks: (n) => ({ name: `Find the two sparks: ${n} of 2`, t: 'The Choirmaster’s apprentices have them. They open the big gate.' }),
  shush: { name: 'Beat Shush', t: 'Plant your lantern. She can’t hide in its light.' },
  copycat: { name: 'Beat Copycat', t: 'Only the real one has a shadow in your lantern light.' },
  hushGate: { name: 'Open the big gate', t: 'Take both sparks to it. The Choirmaster is on the other side.' },
  choir: { name: 'Beat the Choirmaster', t: 'Hit a stone pipe when he is near it, then fight him in your light.' },
  woodFlame: { name: 'Take the flame to Leona', t: 'It will light his tower lantern and bring back Wren’s dad.' },
  bakery: { name: 'Visit the bakery', t: 'Wren and her dad are there, in the town square.' },
  sorrel: { name: 'Find Sorrel', t: 'She is in the biggest oak in Candlewood. Your lantern can show you the door.' },
  leonaWood: { name: 'Talk to Leona', t: 'She knows where the next tower lantern is.' },
  ironGate: { name: 'Open the iron gate', t: 'It is at the end of Mill Row. Send a flare through the bars to its lamp.' },
  treeLamps: (n) => ({ name: `Light the tree lamps: ${n} of 3`, t: 'They open the mine, and bring back the sound of the forest.' }),
  hush: { name: 'Go into the Singing Mine', t: 'The mine is open. Go past the woodcutters’ camp, to the end of the path.' },
  perrin: { name: 'Find Perrin', t: 'He is lost in the Flour Cellar, past the mill.' },
  perrinLight: { name: 'Light the far lamp', t: 'Send a flare across, so Perrin can see the way out.' },
  tamAsk: { name: 'Talk to Tam', t: 'He is by the mill, and he needs your help.' },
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
  lunch: { name: 'Beat the Grumble', t: 'It is in the middle of the mine, where the tunnels cross.' },
  lunchBack: { name: 'Take the lunch to Ada and Joss', t: 'They are waiting in the town square.' },
  still: { name: 'Find what is still hidden', t: 'The map in your journal shows how much is left in each place.' },
};
// The journal keeps these: the first three from the start, the rest once they have come up
export const TIPS = ['roll', 'bash', 'moth', 'shroud', 'flare', 'west', 'east', 'fireflies', 'cart', 'stone', 'smudgeTip', 'coatTip', 'ring', 'pipeTip', 'shush', 'copycat', 'choir', 'truelight', 'leapTip', 'gapTip', 'leapHold', 'mislaidTip', 'marchTip', 'wrong', 'dead', 'way', 'wallTip', 'loaf', 'grumble', 'doughTip', 'beesTip'];
export const HINTS = {
  noSave: 'Your progress can’t be saved on this device right now.',
  quests: 'Your journal shows who you’re helping and where to go.',
  grumble: 'When the Grumble rolls, get out of the way and let it hit a wall.',
  doughTip: 'Bash the dough, then hit the lumps before they roll back to it.',
  beesTip: 'Plant your lantern near the bees. They fly to its light.',
  fishLight: 'Plant your lantern at the edge of the jetty, and wait.',
  fishScared: 'You scared it away. Stand still until something jumps.',
  fishMissed: 'It got away. Swing your sword while it’s in the air.',
  fishAgain: 'It’s a big one! Hit it again when it jumps.',
  lampsOut: 'The lanterns went out. Light all four again, and stay close to them.',
  lampsRelit: 'A lantern went out! Light it again.',
  teaFull: 'Your hearts are already full.',
  gapTip: 'Stand on the landing stone, face across the gap and plant your lantern.',
  leapTip: 'Press the lantern button again to jump to your light.',
  leapHold: 'Tap the lantern button to jump to the copy. Hold it to call the copy back.',
  gully: 'Face the lamp across the gully and send a flare.',
  mislaidTip: 'A Mislaid can’t move while your light is on it. Keep it lit, and hit it.',
  marchTip: 'Bash the front pair of boots, and the rest fall over.',
  wallTip: 'Plant your lantern in a doorway to keep it open.',
  wrong: 'Look for footprints. They show where Wrongway comes out.',
  wrongLit: 'Your light dazzled him! Hit him now.',
  dead: 'Roll away when she charges. She gets dizzy when she hits a wall.',
  way: 'A planted lantern breaks the walls she sends.',
  moorFinds: 'You found everything on the Moor. Go and tell Wren.',
  stairStars: 'You found all three things in the Echo Stair.',
  pipeTip: 'Hit a stone pipe to stun creatures near it.',
  shush: 'Shush can’t hide in lantern light. Plant a copy and wait.',
  copycat: 'Look at the floor. Only the real Copycat has a shadow.',
  choir: 'A stone pipe or a flare gets rid of the copies.',
  truelight: 'Plant your lantern where you see a shimmer.',
  loaf: 'Osric’s bread gets you back up once on each trip.',
  hushStars: 'You found all three clues in the Hush.',
  smudgeTip: 'Smudges are weak. One swing can hit a whole group.',
  ring: 'Roll through the ring as it reaches you.',
  woodFinds: 'You found everything in Candlewood. Go and tell Wren.',
  coatTip: 'Bash a Hollowcoat to knock it open. Then hit it as much as you can.',
  isleTip: 'Face the lamp on the island and send a flare.',
  stream: 'Face the lamp across the water and send a flare.',
  flare: 'Flare stuns creatures and lights lamps that are far away.',
  cart: 'Old carts may still have wickstone in them.', fireflies: 'Gold fireflies gather wherever something is hidden.', sign: 'Signs tell you what is down each path.', finds: 'You found everything on the Cartway. Go and tell Wren.', stone: 'Odo, the blacksmith in town, trades wickstone for better gear.',
  moth: 'Gutterwings stay back and shoot. Bash with your shield to send a shot back.',
  roll: 'A red patch shows where a blow will land. Roll away before it fills up.',
  shroud: 'The dark protects them. Plant a copy of your lantern and fight in its light.',
  bash: 'Bash with your shield when one is about to strike.',
  west: 'If Nip puts out the copy, roll away and plant another.',
  east: 'Bash Tally with your shield before the count ends.',
  dim: 'Your light can’t find a path here. Turn back.', heart: 'You feel stronger.', memory: 'You found something the Dim made everyone forget.', stars: 'You found all three clues in Penny Cut.',
};
// when something hidden turns up. Whatever it is, it counts as a clue, so a banner never reads as one of three banners
export const FOUND = (n, all, where) => where === 'suns' ? `Found ${n} of ${all} sunstones` : `Found ${n} of ${all} clues ${['cartway', 'moor'].includes(where) ? 'on' : 'in'} ${PLACES[where].replace(/^The /, 'the ')}`;
// Mill Row's street lamps (street.js)
export const STREET = { name: 'A Street Lamp Burns Again', mill: 'Mill Row', quay: 'the harbor', count: (n, all, where) => (n < all ? `Lit ${n} of ${all} in ${where}` : `Every lamp in ${where} is lit!`), heart: 'You feel stronger.' };
export const SECRET = { found: 'Something Hidden!', name: 'A Secret Room!', t: 'Something is hidden inside.' };
export const DO = { talk: 'Talk', lamp: 'Light', memory: 'Look', read: 'Read', enter: 'Enter', leave: 'Leave', search: 'Search', take: 'Take', glass: 'Change Glass', ride: 'Ride', drink: 'Drink Tea', dye: 'Change Cloak', buy: 'Buy', wake: 'Wake', hat: 'Change Hat', honey: 'Eat Honey', plate: 'Put Up Plate' };
export const GLASS = {
  title: 'Lantern Glass', plain: 'Clear Glass',
  berry: { name: 'Berry Glass', t: 'Turns your lantern light pink.' },
  fern: { name: 'Fern Glass', t: 'Turns your lantern light green.' },
  honey: { name: 'Plum Glass', t: 'Turns your lantern light purple.' },
  five: { name: 'Lampwright’s Glass', t: 'Your lantern light goes through five colors.' },
  star: { name: 'Starlight Glass', t: 'Little stars follow you wherever you go.' },
};
export const MENU = { done: 'Done', back: 'Not Now', also: 'Also', quests: 'Helping Out', full: 'Fully Upgraded', play: 'Play', go: 'Continue', again: 'Go Again', resume: 'Resume', home: 'Back to Town', sound: 'Sound', on: 'On', off: 'Off', paused: 'Open the Journal', tips: 'Tips', saved: 'Game saved', resumes: 'The game saves itself. Continue takes you to the last lamp you lit, or to town.', found: 'Found', attack: 'Attack', roll: 'Roll', lantern: 'Lantern', bash: 'Bash', flare: 'Flare', move: 'Move', drag: 'Drag on the left', act: 'Talk or Use', best: 'Best time', unknown: 'Not found yet', skip: 'Skip', over: 'Start Over', next: 'test version', sureQ: 'Start the whole story over? Everything you found will be gone.', keep: 'Keep My Game', erase: 'Erase Everything' };
// the journal: the map, people, quests and gear. Everything here is about what he has already seen
export const JOURNAL = {
  tabs: { map: 'Map', people: 'People', quests: 'Quests', gear: 'Gear' }, how: 'Controls and Tips', here: 'Colson is here', mapAlt: 'Wren’s map of the township. The Dim hides what he hasn’t freed.', blank: 'The Dim hides everything from here.', noGoal: 'Look around',
  count: (n) => `Found: ${n} of 3`, folk: 'People here', asks: 'Someone needs help', know: 'People you know', nobody: 'You haven’t met anyone yet.', where: 'Where to find them', toMap: 'See on the map', quest: 'Quest', state: { 1: 'To do', 2: 'Tell them', 3: 'Done' },
  main: 'The lanterns', help: 'Helping out', over: 'Finished', noQuests: 'Nobody has asked for help yet.', allDone: 'You have helped everyone who asked.', lit: (n) => `${n} of 5 towers lit`, burns: (name) => `${name}: lit`, dark: 'Still dark', pair: 'Ada and Joss', whoIs: 'Who is this?',
  gear: 'Your gear', next: (name) => `Next: ${name}`, cost: (n, sun) => `${n} wickstone${sun ? ' and 1 sunstone' : ''}`, can: 'You can afford this', power: 'Lantern powers', noPower: 'Your lantern hasn’t learned anything new yet.', bag: 'In your bag', noBag: 'Your bag is empty.', pieces: (n) => (n === 1 ? '1 piece' : `${n} pieces`), carried: (n) => (n ? `${n} to use at Odo’s` : 'All used at Odo’s'),
  loaf: ['Osric’s Loaf', 'It gets you back on your feet.'], cloak: (name) => `${name} Cloak`, dyed: 'From the dye pots.', worn: 'You are wearing it.', controls: 'Controls', turn: 'LB and RB turn the pages.', menu: 'The menu button opens this journal, and closes it.',
  first: { sword: { name: 'Warden’s Sword', t: 'The sword you came with.' }, shield: { name: 'Warden’s Shield', t: 'The shield you came with.' }, lantern: { name: 'Mathias’s Lantern', t: 'Plant it, and it makes a copy of itself out of light.' } },
  powers: { flare: ['Flare', 'Sends a light far ahead. It can light lamps you can’t reach.'], truelight: ['Truelight', 'Your planted lantern shows hidden things.'], lightstep: ['Lightstep', 'Press the lantern button again to jump to the copy.'], beam: ['Beam', 'Your jump leaves a line of light. It burns creatures and black roots.'] },
  places: { town: 'The town square, around Leona’s tower lantern.', mill: 'The street by the mill. It came back with the first lantern.', cartway: 'The old trade road. Wickstone carts used to cross the bridge here.', cave: 'The old wickstone mine at the end of the Cartway.', wood: 'The singing forest past Mill Row.', hush: 'The Singing Mine, under Candlewood.', moor: 'Foggy hills south of the town.', stair: 'A mine full of stairs and walls that move.', market: 'Travelers rest here, and Marlo has his stall.', mere: 'The lake, and the harbor beside it.', sumps: 'The mine under the lake.', works: 'The workshops where every lantern was made.', under: 'The deepest mine. It runs right under the town.' },
  // what they do, and something to know them by
  people: {
    keeper: ['Lamp keeper', 'She wrote the letter that brought you here. She knows where the next tower lantern is.'], child: ['Map maker', 'She draws everything you find. Tell her about the things you discover.'], smith: ['Blacksmith', 'He makes your gear stronger if you bring him wickstone.'], hattie: ['Bridge keeper', 'You found her on the Cartway when you lit the bridge lamp.'], ada: ['Miner', 'The Foreman made her forget her name and called her Nip.'], joss: ['Miner', 'Ada’s best friend. The Foreman called him Tally.'], brother: ['Miller', 'Odo’s brother. He came back with the mill.'], perrin: ['Cart driver', 'He was lost in the Flour Cellar until you sent him some light.'],
    osric: ['Baker', 'Wren’s dad. He always has a loaf of bread for you.'], posy: ['Singer', 'The loudest singer in Duskwick. The Choirmaster called her Shush.'], bram: ['Actor', 'He does all the voices. The Choirmaster called him Copycat.'], sorrel: ['Beekeeper', 'She lives inside the big oak tree and sells honey at her stall.'],
    trainer: ['Warden', 'He trained you, and he gave you his lantern.'], saffi: ['Dyer', 'You found her fast asleep on the Moor. She dyes cloth in every color.'], gil: ['Cart driver', 'Perrin’s partner. The Waymaster called him Wrongway.'], nan: ['Bridge builder', 'She built Hattie’s bridge. The Waymaster called her Dead End.'], hamish: ['Shepherd', 'You found him in the Shepherd’s Hole. He counts his sheep twice.'], marlo: ['Peddler', 'He sells useful things, and hints about what you’ve missed.'],
    ilse: ['Ferry captain', 'Her ferry is ready when you are.'], dov: ['Doorman', 'He looks after the inn. The Innkeeper called him Latch.'], bea: ['Traveler', 'She helps on the ferry. The Innkeeper called her Puddle.'], nell: ['Fisher', 'You found her under the boathouse. She fishes from her jetty.'],
    kit: ['Lamp lighter', 'Kit looks after a hundred lamps. The Lampwright called him Shade.'], edda: ['Glass maker', 'She makes colored windows. The Lampwright called her Prism.'], rafe: ['Watchman', 'You found him in the Cooling Tunnels. He checks every door in town.'], aldous: ['Lamp mender', 'People bring him their lamps and stay to talk.'],
  },
};
export const KILN_CARD = 'The Furnace Burns Again';
// how to walk, said once at the very start, for what he plays on
export const HOW = { touch: 'Drag on the left side of the screen to walk.', keys: 'Walk with W, A, S and D.', pad: 'Walk with the left stick.' };
// the menu for testing (dev.js)
export const DEV = { dawn: 'The Moor in the Morning', tests: 'Test Rooms', street: 'A Dark Street Lamp', button: 'Dev', title: 'Dev Mode', speed: (fps, worst, every) => `${fps} fps, slowest ${worst} ms${every > 1 ? `, shadows 1 in ${every}` : ''}`, line: 'This plays on its own save. The real one is never touched.', opening: 'New Game', arrive: 'First Time in Town', flame: 'Bringing the Flame Home', mill: 'The Mill Is Back', end: 'The Ending', bridge: 'At the Bridge', safe: 'No Damage', strong: 'Strong Blows', fast: 'Run Fast', hearts: 'Hearts', full: 'Fill Hearts', half: 'Half a Heart Left', extra: 'Extra Heart', gear: 'Gear', sword: 'Sword', shield: 'Shield', powers: 'Powers', truelight: 'Truelight', lightstep: 'Lightstep', glass: 'All Lantern Glass', loaf: 'Loaf of Bread',
  iron: 'At the Iron Gate', woodIn: 'Into the Forest', lamp1: 'First Tree Lamp', lamp2: 'Lamp Across the Stream', lamp3: 'Lamp by the Stage', island: 'By the Island', bakery: 'The Bakery', chapel: 'The Chapel', oakDoor: 'By the Hidden Door',
  quests: 'Quests', asks: 'Ada, Joss and Perrin Need Help', grumble: 'The Grumble', wheel: 'The Runaway Wheel', prints1: 'Hoofprints in the Town', prints2: 'Hoofprints on the Moor', moorQuest: 'Leona and the Lost Road', southGate: 'By the Hidden Road', moorIn: 'Onto the Moor', hill1: 'Near Hill', hill2: 'Far Hill', hill3: 'The Standing Stones', dyer: 'The Sleeping Dyer', ledges: 'A Ledge by the Stream', moorFlame: 'Bringing Her Flame Home', road: 'The Road Is Back', goat: 'The Colored Goat', meadow: 'The Lit Meadow', asks2: 'Bram and Sorrel Need Help', asks3: 'Posy and Saffi Need Help', asks4: 'Dov and Nell Need Help', asks5: 'Kit and Aldous Need Help', fish: 'Nell’s Big Fish', lamps: 'Kit’s Four Lanterns', plates: 'Aldous’s Brass Plates', shop3: 'Odo’s Last Steps', quay: 'The Harbor Lamps', kiln: 'Edda’s Furnace', dough: 'The Giant Dough', echo: 'Posy’s Echo', play: 'Bram’s Rehearsal', bees: 'Sorrel’s Bees', helped2: 'All Ten Done',
  again: 'Again', next: 'Next', first: 'Start', hero: 'Colson', fight: 'Fight', clear: 'Clear the Ticks', quick: 'All at Once', everything: 'Give Everything', nothing: 'Take Everything',
  carry: 'Each jump gives him what he would have by then. Gear you set here stays, until you press Take Everything.' };
// ---- the Mere, the Sumps and the harbour
{
  const [latch, dov, puddle, bea, inn, ilse, nell] = ['latch', 'dov', 'puddle', 'bea', 'innkeeper', 'ilse', 'nell'].map(who => (t) => ({ who, t }));
  Object.assign(NAMES, { latch: 'Latch', dov: 'Dov', puddle: 'Puddle', bea: 'Bea', innkeeper: 'The Innkeeper', ilse: 'Ilse', nell: 'Nell' });
  Object.assign(PLACES, { mere: 'The Mere', sumps: 'The Sumps', boathouse: 'Under the Boathouse', harbour: 'The Harbor' });
  Object.assign(TALK, {
    odoAnchors: [odo('I’ve got forty anchors in my shed, Colson. I’ve no idea why I made them!'), colson('Is there a lake near here?'), odo('There’s the Mere, past Candlewood. But that lake has always been empty.')],
    leonaMere: [bett('Another road has come back. It starts by the stream in Candlewood, and goes south to the Mere.'), colson('What’s at the Mere?'), bett('Only a big empty lake. But there’s a row of lamps in the water, and somebody must have put them there.')],
    leonaMereWait: [bett('The road to the Mere starts by the stream in Candlewood. Follow the water south.')],
    leonaMereOn: [bett('Lamps in a lake! Light them, Colson, and let’s see what the water is hiding.')],
    leonaSumpsOn: [bett('An inn, under the lake? Then the Innkeeper is down in its cellars with the flame.')],
    mereIn: [colson('That’s a big lake. And there’s a lamp out on the jetty.'), colson('There are more lamps, right out in the water. Why would anyone build them there?')],
    lakeLamp1: [colson('The water went down! There were boats under there.')],
    lakeLamp2: [colson('There’s a street down here! People used to live in this lake.')],
    lakeLamp3: [colson('An inn, right at the bottom. And its door is open.')],
    pier: [colson('The jetty is broken, and the last lamp is on the other side.'), colson('My lantern can float across, and I can jump to it.')],
    signLake: [carved('“To the Mere.” Below it, in white paint: “DON’T BOTHER, IT’S EMPTY.”')],
    signMere: [carved('“To the harbor. Mind the wet boards.”'), colson('Someone has painted over it. Now it says “NO HARBOR HERE”.')],
    signBoats: [carved('“Boats for hire. Ask at the inn.”')],
    roots: [colson('Black roots, as thick as my arm. My sword can’t cut them.')],
    rootsBurn: [colson('Black roots. If I plant my lantern on the other side and jump through, my light will burn them!')],
    rootsGone: [colson('The light burned right through those roots!')],
    stepsSeen: [colson('Those steps go down under the shore. Is that a light?')],
    nellFound: [nell('Shh! You’ll scare the fish.'), colson('How long have you been down here?'), nell('One night, I think. It has been a very long night.'), colson('Everyone in town says this lake was always empty.'), nell('Empty? My whole street is out there!')],
    nellOut: [nell('I’m going up to have a look. Here, take this, I caught more than fish.')],
    nellAfter: [nell('Fish like a bit of light in the evening. It turns out people do too.')],
    sumpsIn: [colson('This is more than a cellar. There are tunnels under the inn.'), colson('And I can hear water. It comes up, and then it goes down again.')],
    latchIn: [latch('Closed, closed! Every door is closed!'), colson('Then how did you get in here?'), latch('I’m the one who closes them!')],
    latchOut: [latch('Somebody has to mind the door. Who’s minding the door?'), dov('I’m Dov, the doorman. I used to hold doors open for people!'), colson('You’ll do it again soon. Go on up, Dov.')],
    puddleIn: [puddle('Drip, drip, drip. Are your boots wet yet?'), colson('No.'), puddle('Give me a minute.')],
    puddleOut: [puddle('I only wanted to keep the boat afloat.'), bea('I’m Bea, and I work on the ferry. Where did the harbor go?'), colson('I’m getting it back, Bea. Wait for me where it’s dry.')],
    mereSpark1: [colson('One spark. The Innkeeper’s other apprentice has the second one.')],
    mereSpark2: [colson('That’s both sparks. The big gate will open now.')],
    mereGate: [colson('The gate is open. I can smell soup.'), inn('Come in, come in! There’s always room for one more.')],
    innkeeperIn: [inn('Another guest! Take off your boots, dear, because you’re staying.'), colson('I can’t stay. People are waiting for me.'), inn('Everyone stays. Nobody ever leaves, so nobody is ever left outside.'), colson('You put their whole harbor under water! They never got to choose.')],
    innkeeperOut: [inn('I never turned anyone away. I couldn’t bear to watch them go.'), colson('She’s gone. All the doors are open now.')],
    beamGet: [colson('My lantern is humming. I think it wants me to jump.'), { who: null, title: 'Beam', t: 'When you jump to your lantern, you leave a line of light behind you. It burns creatures, and thick black roots too.' }],
    guestBook: [colson('Here’s the inn’s guest book. One page has a gold edge.'), { who: null, title: 'The Guest Book', t: '“The Foreman, the Choirmaster, the Waymaster, the Innkeeper.” They all signed on the same night.' }, { who: null, title: 'The Guest Book', t: 'One name is above the others: “The Lampwright. I am paying for everyone.”' }, colson('All five of them met here. And the Lampwright asked them to come.')],
    leonaMereFlame: [colson('I have her flame, Leona. There was a whole harbor under the lake.'), bett('A harbor? Quick, light it, and let’s see!')],
    leonaMereFlameAgain: [colson('I have her flame again, Leona.')],
    harbourBack: 'The harbor is back.',
    ilseBack: [ilse('Who put my harbor in the lake?'), colson('The Innkeeper did. It’s back now.'), ilse('And it’s staying where it is! I’m Ilse, the harbormaster, and that’s my ferry.'), ilse('Hop on whenever you like. I’ll take you anywhere you’ve been.')],
    leonaMereAfter: [bett('I learned to row on that lake. How could I forget it?'), colson('I found a guest book, Leona. The Lampwright’s name was at the top.'), bett('His tower is the last one, Colson. We’re nearly there.')],
    odoAnchorsAfter: [odo('Forty boats! So that’s what the anchors were for.'), odo('Ilse took every one of them. She wants forty more.')],
    ilseHat: [ilse('I saw it from the ferry. Every lamp in my harbor, all in a row!'), ilse('Boats can find their way in at night again. Here, this was my hat when I was a captain.')],
    ilseAfter: [ilse('The ferry is ready when you are.')],
    dovAfter: [dov('Welcome to the inn! The door is open, and it’s staying open.')],
    beaAfter: [bea('I’ve mopped the ferry twice today. Then I remembered it’s a boat.')],
    wrenMere: [wren('There’s a harbor? I drew that lake as a big empty hole!'), wren('Did you see anything down there that I can put on my map?')],
    wrenMereAll: [wren('A bell, forty boats and a row of keys! My map needs a bigger piece of paper.')],
  });
  Object.assign(HINTS, {
    lampWet: 'Water puts out the copy of your lantern. Plant it on a high stone.', wade: 'Water slows you down. Keep to the dry ground.', wheelTip: 'Hit the big wheel to drain the room for a while.',
    undertow: 'An Undertow can only pull you if you stand in water. Fight it from a high stone, or drain the room.', oarlock: 'Bash an Oarlock to flip it over. Then hit the inside.', clanger: 'A Clanger rings to call other creatures. Get to it first.',
    latch: 'Stand by a doorway. Roll away when Latch rushes at you, and the door will catch him.', puddle: 'Plant your lantern on a high stone, and make Puddle come to you.', innkeeper: 'When a door glows, she is coming through it. Bash the door to stun her.',
    beamTip: 'Plant your lantern, then jump to it. The line of light burns whatever it touches.', mereFinds: 'You found everything at the Mere. Go and tell Wren.', sumpsStars: 'You found all three things in the Sumps.',
  });
  TIPS.push('lampWet', 'wheelTip', 'undertow', 'oarlock', 'clanger', 'latch', 'puddle', 'innkeeper', 'beamTip');
  Object.assign(GOALS, {
    leonaMere: { name: 'Talk to Leona', t: 'Another road has come back. She knows where it goes.' },
    mereRoad: { name: 'Go to the Mere', t: 'The road starts by the stream in Candlewood, and goes south.' },
    lakeLamps: (n) => ({ name: `Light the lake lamps: ${n} of 3`, t: 'Each lamp lets the water down a little more.' }),
    sumps: { name: 'Go into the inn', t: 'It is at the far end of the street that the water uncovered.' },
    mereSparks: (n) => ({ name: `Find the two sparks: ${n} of 2`, t: 'The Innkeeper’s apprentices have them. They open the big gate.' }),
    latch: { name: 'Beat Latch', t: 'Stand by a doorway, and roll away when he rushes at you.' },
    puddle: { name: 'Beat Puddle', t: 'Plant your lantern on a high stone, where the water can’t reach it.' },
    mereGate: { name: 'Open the big gate', t: 'Take both sparks to it. The Innkeeper is on the other side.' },
    innkeeper: { name: 'Beat the Innkeeper', t: 'Watch the doors. Bash the one that glows.' },
    mereFlame: { name: 'Take the flame to Leona', t: 'It will light the tower at the Mere.' },
  });
}
export const MERE_CARDS = {
  latch: { name: 'Latch', t: 'The Innkeeper’s apprentice. Slams every door.' },
  puddle: { name: 'Puddle', t: 'The Innkeeper’s apprentice. Never dry.' },
  innkeeper: { name: 'The Innkeeper', t: 'Dimkeeper of the lake.' },
};
export const INN_SAY = { doors: 'More guests!', through: 'I’ll come around!', flood: 'Bath time!', tray: 'Soup’s up!' };
export const MERE_FINDS = {
  bell: { name: 'The Harbor Bell', t: '“Ring once for the ferry. Ring twice for soup.”', say: 'So people used to wait here for a ferry.' },
  names: { name: 'The Boat Stone', t: 'Every boat in the harbor has its name here. There are forty of them.', say: 'Forty boats. And Odo has forty anchors!' },
  keys: { name: 'A Row of Keys', t: 'Twelve keys for twelve rooms. The tags all say “WELCOME”.', say: 'It must have been a friendly place.' },
};
export const SUMPS_MEMORIES = {
  trunk: { name: 'A Luggage Tag', t: '“Bea’s trunk. Please do not drop it in the lake again.”', say: 'Again? I’d like to hear that story.' },
  cap: { name: 'A Doorman’s Cap', t: 'The name “DOV” is sewn inside. The badge still shines.', say: 'He looked after this. I’ll tell him it’s safe.' },
  note: { name: 'A Kind Note', t: '“No rooms left? Then have mine, and I’ll sleep by the fire.”', say: 'The Innkeeper wrote this. She was kind, once.' },
};
Object.assign(DEV, { mereRoad: 'The Road to the Mere', mereIn: 'By the Lake', lake1: 'Boats in the Mud', lake2: 'The Street Under the Lake', lake3: 'At the Inn', mereFlame: 'Bringing Her Flame Home', harbour: 'The Harbor Is Back', nell: 'Under the Boathouse', beam: 'Beam' });

// ---- the last zone and what comes after it. All of its words are here, in one piece
const [wright, shade, kit, prism, edda, rafe, aldous, wrenN, ilse, dov, bea, nell] = ['wright', 'shade', 'kit', 'prism', 'edda', 'rafe', 'aldous', 'child', 'ilse', 'dov', 'bea', 'nell'].map(who => (t) => ({ who, t }));
Object.assign(NAMES, { wright: 'The Lampwright', shade: 'Shade', kit: 'Kit', prism: 'Prism', edda: 'Edda', rafe: 'Rafe', aldous: 'Aldous' });
Object.assign(PLACES, { works: 'The Old Works', cooling: 'The Cooling Tunnels', under: 'The Underwick', night: 'Lantern Night' });
Object.assign(TALK, {
  // the lantern in the square begins to fail
  leonaWorks: [
    bett('My lantern flickered! It has never done that before.'),
    colson('Somebody is putting it out.'),
    bett('It’s the Lampwright. He built every lantern in this town, and mine was the first.'),
    bett('The other four are beaten, so he’s doing it himself. If this lantern goes out, we have nothing left.'),
    bett('His workshops are down the lane beside the bakery. We called them the Old Works.'),
    colson('Then that’s where I’m going. Keep it burning, Leona.'),
  ],
  leonaWorksWait: [bett('The lane to the Old Works starts beside the bakery. I’ll keep this lantern burning as long as I can.')],
  leonaWorksOn: [bett('It flickers more every hour. Please hurry, Colson.')],
  leonaWorksWhy: [colson('What was the Lampwright like?'), bett('Quiet. He would mend your lamp and be gone before you could thank him.')],
  closeWren: [wrenN('Can I stand next to you until it stops doing that?')],
  closeOdo: [odo('I can mend a hinge, and I can mend a sword. I don’t know how to mend a light.')],
  closeTam: [tam('We’re all standing close together, so nobody gets lost again.')],
  closeAll: { saffi: [saffi('I’ve got one yellow flower left. I’m holding it up like a candle.')], gil: [gil('I’m not driving anywhere tonight. And I never say that.')], nan: [nan('A lantern’s like a bridge, dear. It holds as long as somebody looks after it.')], hamish: [hamish('Stay close, everybody. That goes for the sheep, and for you too.')], sheep: [{ who: 'sheep', t: 'Baa?' }], hattie: [hattie('I’ve crossed that bridge in the dark more times than I can count. I don’t want to do it again.')], ada: [ada('Joss is holding my hand. He says it’s for me.')], joss: [joss('I’m not scared. I’m just holding Ada’s hand in case she is.')], posy: [posy('I’m singing very quietly. It helps.')], bram: [bram('I know a hundred brave speeches. I can’t remember one of them.')], osric: [osric('I baked for everybody tonight. Nobody should be scared and hungry.')], perrin: [perrin('My cart is ready if we have to leave. I hope we don’t.')], trainer: [mathias('I’d come with you, but someone has to stand guard here. You’re ready for this.')] },
  // the workshops
  worksIn: [colson('So this is where the lanterns were made. It should be the brightest place of all.')],
  signWorks: [carved('“THE OLD WORKS. Lanterns made and mended.”')],
  signKilns: [carved('“GLASS YARD, this way. Mind your fingers!”')],
  signTunnels: [carved('“COOLING TUNNELS. New glass is resting, so walk softly.”')],
  signUnder: [carved('“THE UNDERWICK. Master Lampwright only.”')],
  door1: [colson('An iron door, with a dark lamp behind the bars. I’ve seen this trick before.'), colson('A flare could reach it.')],
  door1Lit: [colson('That’s one door. He must have built these to keep everyone out.')],
  door1Tip: 'Face the lamp behind the bars and send a flare.',
  door2: [colson('The cart tracks go straight into this wall. That can’t be right.')],
  door2Tip: 'Plant your lantern by the wall where the tracks end.',
  door2Open: [colson('There was a door here all along. He made people forget it.')],
  door3: [colson('The bridge over the canal is gone. My light could get across.')],
  door3Tip: 'Stand on the landing stone, face across the canal and plant your lantern. Then jump to it.',
  door3Over: [colson('Lightstep, and I didn’t even get my boots wet.')],
  canalBridge: [colson('This lamp let the bridge down. Now I can walk back whenever I like.')],
  door4: [colson('Something dark has grown all over the way in. My sword won’t cut it.'), colson('It needs burning.')],
  door4Tip: 'Plant your lantern on the far side of the roots, then jump to it.',
  door4Open: [colson('That’s the last door. Now there’s nothing between us.')],
  snuff: [colson('That thing ran right past me! It only wants my light.')],
  shardling: [colson('It broke into smaller ones! I’d better keep them all in one place.')],
  worksLamp: [colson('That’s better. This yard hasn’t been lit for a long time.')],
  kilnCold: (n) => [colson(`The furnace is cold. It would take ${n} wickstone to get it burning.`)],
  kilnLit: [colson('It’s roaring! I should tell Edda.')],
  furnace: [colson('The furnace is cold. There’s wickstone in the ashes.')],
  // the night watchman
  tunnelsIn: [colson('It’s cool in here. Rows and rows of lanterns, and nobody to carry them.')],
  rafeFound: [rafe('Halt! Nobody comes through this door without a pass.'), colson('What door?'), rafe('This one! I’ve guarded it all night.'), colson('Rafe, there’s nothing there. It’s only a hole in the wall.'), colson('The Dim must have taken your door. Maybe my lantern can bring it back.')],
  rafeWait: [rafe('I can’t go home until this door is locked. A watchman doesn’t leave his door.')],
  rafeTip: 'Plant your lantern where the door used to be.',
  rafeDoor: [rafe('There she is! Good solid oak.'), rafe('One turn of the key, and all’s well.'), colson('You can go home now, Rafe. Your watch is over.')],
  rafeOut: [rafe('Is it morning already? My wife will think I got lost.')],
  rafeHome: [rafe('I’ve walked around the square twelve times tonight. All’s well!')],
  rafeAfter: [rafe('I still check every door in town before bed. All of them are there.')],
  // the mine under the town
  underIn: [colson('These are the cellars under Duskwick. He’s been right below us the whole time.')],
  lampDies: [colson('The lamp went out behind me! At least the gate stayed open.')],
  underLamp: 'These lamps go out again after a while. You can light them as often as you like.',
  gust: [colson('He put out the light! I’ve still got my own.')],
  mirrors: [colson('A tall mirror on a stand. It moves when I hit it.')],
  shadeIn: [shade('I put all the lamps away. That one isn’t put away.'), colson('That’s because I’m using it.')],
  shadeOut: [shade('It’s so warm. I used to polish these until they shone.'), kit('Kit! My name is Kit, and I cleaned every lamp in this town!'), kit('Sorry I took your lantern. I would have given it back clean.'), colson('Go on home, Kit. There’s a big lantern up there that could use you.')],
  prismIn: [prism('Look at me, and you’ll only see your own light. It slides right off.'), colson('Then I’ll have to send it back to you.')],
  prismOut: [prism('Every color at once. I made that, didn’t I?'), edda('I’m Edda. I blew the glass for every lantern in this town.'), edda('He asked me to make a glass that no light could get through. I should have asked him why.'), colson('Come home, Edda. They’ll be glad to see you.')],
  underSpark1: [colson('That’s one spark. The other apprentice must be on the far side.')],
  underSpark2: [colson('Two sparks, and one more gate. He’s in there.')],
  underGate: [colson('It’s open.'), wright('You’re early. I haven’t finished putting them out.')],
  underAll: [colson('He made all of it. Every lamp, every lantern, and nobody ever wrote down who.')],
  // the last fight
  wrightIn: [colson('You built the light for this whole town. Why would you put it out?'), wright('They walked home by my lamps for fifty years. Not one of them ever asked who made them.'), wright('I taught the other four everything they know. Let me show you.')],
  wrightDark: [wright('Enough. I made that lantern too.'), wright('And I can unmake it.')],
  darkColson: [colson('It’s out. I can’t see anything.'), colson('Is anybody there?')],
  darkBett: [bett('We’re here, Colson.')],
  darkWren: [wrenN('We followed your lamps. You left them on for us!')],
  darkMathias: [mathias('I told you I’d stand guard. I didn’t say where.')],
  darkAll: [bett('You brought every one of us home. Did you think we’d let you do this alone?')],
  together: [colson('Thank you. All of you.'), colson('Now let’s finish this.')],
  wrightOut: [
    wright('So many lights. I made every one of those.'), aldous('I only wanted somebody to remember me.'),
    colson('So you made everybody forget everything else?'), aldous('It got away from me. First one lamp, and then I couldn’t stop.'),
    bett('I never forgot you, Aldous. I’ve looked after your lantern every night of my life.'), aldous('You know my name.'),
    bett('Of course I do, you silly old man.'), bett('Now come up out of the dark. It’s nearly time for supper.'),
  ],
  wrightAfter: [colson('He’s just an old man who was scared. I’m not angry any more.'), colson('Let’s take the last flame home.')],
  // home with the last flame
  leonaLast: [colson('This is the last one, Leona. That’s all of them.'), bett('Then let’s put it back where it belongs.')],
  lastBack: 'Every lantern in Duskwick is burning.',
  leonaNight: [bett('Look at it, Colson. You can see all the way to the hills.'), bett('We had a party for our lanterns every year. I think it’s time we had another.'), wrenN('Lantern Night! Can it be tonight, please?'), bett('I don’t see why not.')],
  // the party
  nightIn: [bett('Go and see everybody, Colson. They’re all over town, from the old lane to the mill.'), bett('When you’re ready, come and find me by the lantern.')],
  nightLeona: [bett('There’s still time to go around. Shall we light the last lantern now?')],
  knots: [bett('Do you remember my cord? One knot for every place I thought we’d lost.'), bett('Penny Cut, Candlewood, the Moor, the Mere and the Old Works.'), bett('That’s all of them. I don’t need my cord any more.')],
  lastLight: [mathias('One lantern left. I gave you mine at the start of that road, and look how far you carried it.'), mathias('Will you do it with me?'), colson('On three. One, two...')],
  wrenMap: [wrenN('I finished my map! Everybody and every place is on it, except for one corner.'), wrenN('Should I put the Lampwright on it? He did a very bad thing, but he made all the lanterns too.')],
  mapYes: [wrenN('Just a small one, then. In the corner, next to the lamp.'), aldous('That’s more than I ever asked for. Thank you.')],
  mapNo: [wrenN('Then I’ll leave the corner empty. Maybe I’ll draw something there one day.'), aldous('That’s fair. I’ll start by helping with the lamps.')],
  chair: [carved('An empty chair, with a lantern on it. Someone in this town is still waiting to be found.')],
  nightBack: [bett('We could have Lantern Night again, you know. I’d like that.')],
  end5: ['Duskwick is a township built on top of its mines.', 'Every lantern in it is burning, and everybody knows the way home.', 'The End'],
  // what each of them says at the party
  party: {
    keeper: [bett('I haven’t danced for years. My knees remember it better than I do.')], child: [wrenN('Dad says I can stay up as late as I want. I’m never going to bed again!')], smith: [odo('I made a hundred lantern hooks for tonight. Not one of them squeaks.')], brother: [tam('Sixty loaves, and every crumb of the flour was mine!')], perrin: [perrin('I gave six people a ride here. Nobody fell off.')], hattie: [hattie('I left the bridge down tonight, dear. Anyone who wants to come, can come.')], ada: [ada('Joss and I are saving you a seat. He’s already eating your cake.')], joss: [joss('It’s very good cake.')],
    posy: [posy('TONIGHT I DON’T HAVE TO BE QUIET AT ALL!')], bram: [bram('My play is called “The Boy with the Lantern”. You fall beautifully in it, and then you get up again.')], osric: [osric('Three kinds of bread, and a cake as big as my daughter. Eat!')], sorrel: [sorrel('I’ll only be a minute. I left the bees dancing.')], goat: [goat('Meh-eh-eh!')], trainer: [mathias('I sent you down that road with one lantern. Look at what you did with it.')],
    ilse: [ilse('I left the ferry tied up tonight. Everybody I know is already here.')], dov: [dov('This party has no door. I’ve never been so happy with nothing to do!')], bea: [bea('I brought a bucket, just in case. It’s full of lemonade now.')], nell: [nell('I brought fish for everybody. The big one got away, as usual.')],
    saffi: [saffi('I dyed the ribbons for tonight. Don’t lean on them, they’re still wet!')], gil: [gil('I got here first! Perrin says he let me win.')], nan: [nan('Everybody I ever carried over a river is in town tonight, dear.')], hamish: [hamish('Button ate a tablecloth. She’s having a grand night.')], sheep: [{ who: 'sheep', t: 'Baa.' }],
    kit: [kit('I cleaned every single lantern for tonight. Go on, find a smudge!')], edda: [edda('Five colors of glass, one for each tower. Hold yours up to the light.')], rafe: [rafe('Twelve o’clock, and all’s well. I’ve waited a long time to say that.')], aldous: [aldous('Nobody has asked me to leave. I keep waiting for it.'), aldous('A little girl gave me a slice of cake. She wanted to know how a wick works.')],
  },
  // and afterwards, in town
  kitHome: [kit('I’ve washed Leona’s lantern twice already. He’s still down there, isn’t he?')],
  eddaHome: [edda('The Lampwright was my teacher. Be careful, Colson, but be kind if you can.')],
  kitAfter: [kit('I’ve got a ladder, a bucket and a hundred lamps to do. Best job in town!')],
  eddaKiln: (n) => [edda('I’d love to blow glass again, but my furnace in the Old Works is stone cold.'), edda(`It burns wickstone, and it’s a hungry one. It would take ${n} pieces.`)],
  eddaStar: [edda('You lit my furnace! I ran all the way there, and I’ve already burned my sleeve.'), edda('This is the first glass out of it. I put a pinch of starlight in, so hold it up tonight.')],
  eddaAfter: [edda('I’m making a new window for the bakery. It will have every color in it.')],
  aldousAfter: [aldous('I mend lamps in the mornings. People bring them to me and stay to talk.')],
  aldousYes: [aldous('My name is on a map. It’s a very small name, and I look at it every day.')],
  aldousNo: [aldous('There’s an empty corner on that map. I’d like to earn it.')],
});
export const LAST_CARDS = {
  shade: { name: 'Shade', t: 'The Lampwright’s apprentice. Steals lanterns.' },
  prism: { name: 'Prism', t: 'The Lampwright’s apprentice. Light slides off her.' },
  wright: { name: 'The Lampwright', t: 'The first Dimkeeper. He taught all the others.' },
};
export const WRIGHT_SAY = { slam: 'The Foreman’s hammer!', ring: 'The Choirmaster’s song!', wall: 'The Waymaster’s road!', door: 'The Innkeeper’s welcome!', steal: 'Mine!', rain: 'Shatter!' };
export const WORKS_FINDS = {
  mould: { name: 'The First Mold', t: 'A lantern shape carved in stone. It says “NUMBER ONE, FOR THE SQUARE.”', say: 'That’s Leona’s lantern. This is where it began.' },
  heights: { name: 'A Marked Doorpost', t: 'Five names are cut into the wood at five heights. The top name has been scratched away.', say: 'They all learned to make light here, a long time ago.' },
  window: { name: 'A Window of Five Colors', t: 'Each pane is a different color. In one corner it says “Edda made this.”', say: 'I hope Edda is all right.' },
};
export const UNDER_MEMORIES = {
  book: { name: 'The Lamp Book', t: 'Every lantern in Duskwick is in here, with the name of the person it was made for.', say: 'There’s no line for the person who made it.' },
  plate: { name: 'A Brass Plate', t: '“THIS LANTERN WAS MADE BY”. The rest has been left empty.', say: 'There’s a whole box of these. He never put one on a lamp.' },
  card: { name: 'A Birthday Card', t: '“To the man who mends the lamps, whose name I don’t know. Love, Wren.”', say: 'He kept it. It’s been folded and unfolded a hundred times.' },
};
Object.assign(GOALS, {
  leonaWorks: { name: 'Talk to Leona', t: 'Something is wrong with her lantern.' },
  toWorks: { name: 'Go to the Old Works', t: 'A lane leaves the square beside the bakery. Follow it to the end.' },
  worksDoors: (n) => ({ name: `Open the way: ${n} of 4 doors`, t: ['The first door has a lamp behind its bars.', 'The cart tracks run into a wall in the glass yard.', 'The canal has no bridge. It is past the tall chimneys.', 'Dark roots cover the way to the mine.'][n] || '' }),
  under: { name: 'Go into the Underwick', t: 'The mine is open. It runs right under the town.' },
  underSparks: (n) => ({ name: `Find the two sparks: ${n} of 2`, t: 'The Lampwright’s apprentices have them. They open the big gate.' }),
  shade: { name: 'Beat Shade', t: 'When he takes your lantern, bash him so he drops it.' },
  prism: { name: 'Beat Prism', t: 'Hit a mirror to turn its light on her. Then she can be hurt.' },
  underGate: { name: 'Open the big gate', t: 'Take both sparks to it. The Lampwright is on the other side.' },
  wright: { name: 'Beat the Lampwright', t: 'He fights like the other four. You know how to beat them.' },
  wright3: { name: 'Finish it together', t: 'There is light everywhere now. He has nowhere left to hide.' },
  rafe: { name: 'Help Rafe', t: 'He is in the Cooling Tunnels, guarding a door that isn’t there.' },
  lastFlame: { name: 'Take the last flame to Leona', t: 'She is waiting by her lantern in the square.' },
  goNight: { name: 'Talk to Leona', t: 'Everyone is ready for Lantern Night.' },
  night: { name: 'Lantern Night', t: 'Go and see everybody, all over town. Then find Leona in the square.' },
});
Object.assign(HINTS, {
  snuffTip: 'Snufflings run to any light. Plant your lantern and catch them on the way.',
  shardTip: 'Each piece splits again. Hit them all at once, or bash them together.',
  shadeTip: 'Bash Shade while he carries your lantern. He drops it and falls over.',
  prismTip: 'Hit a mirror to turn its light on Prism. Then hit her while she glows.',
  wrightTip: 'He calls out each trick before he does it. Listen, and get ready.',
  slideTip: 'Roll through a sliding wall, or plant your lantern in front of it.',
  doorTip: 'Creatures come out of the glowing doors. Bash a door to shut it.',
  worksFinds: 'You found everything in the Old Works. Go and tell Wren.',
  underStars: 'You found all three things in the Underwick.',
});
TIPS.push('snuffTip', 'shardTip', 'shadeTip', 'prismTip', 'wrightTip', 'slideTip', 'doorTip');
Object.assign(TALK, {
  wrenWorksAsk: [wrenN('My map has one empty side left. Will you look around the Old Works for me?')],
  wrenWorksSome: [wrenN('I’m drawing that right now! Is there more?')],
  wrenWorksFull: [wrenN('That’s the last side of my map. Take this, it glows in the dark!')],
});
Object.assign(DO, { relight: 'Light', ready: 'Light It', night: 'Lantern Night', home: 'Back to Town' });
Object.assign(MENU, { yes: 'Put His Name On It', no: 'Leave It Blank', now: 'Light the Lantern', later: 'Look Around First' });
Object.assign(DEV, { wright3: 'The Last Fight, Second Half', last: 'The Old Works', worksHook: 'The Lantern Flickers', worksIn: 'Into the Old Works', works2: 'The Glass Yard', works3: 'The Canal', works4: 'The Last Door', cooling: 'The Cooling Tunnels', under: 'The Underwick', shade: 'Shade', prism: 'Prism', wright: 'The Lampwright', wrightDark: 'The Lampwright, Part Two', lastFlame: 'The Last Flame', night: 'Lantern Night', after: 'After the Ending' });

// What townspeople say when he comes back and has already heard their usual words (chat.js picks). usual: the talks in TALK that may give way to these, never one that holds directions
// more: [from, line, needs]. from: how many tower lanterns must be lit. needs: someone who must be home, or a sheep that must be found
export const MORE = {
  child: { usual: ['wrenDad', 'wrenFull', 'wrenAfter', 'wrenLast'], more: [[1, [wren('If you draw something, you have to look at it properly first. That’s the best part.')]], [2, [wren('Dad lets me make the small loaves. Mine all look like hedgehogs.')]], [3, [wren('Hamish let me name one of his sheep! She already had a name, so now she has two.')], 'hamish'], [4, [wren('Bea let me steer the ferry! We went around in a circle.')], 'bea']] },
  smith: { usual: ['odoFull', 'odoMoreWait'], more: [[1, [odo('Your shield has more dents than Joss’s helmet. I’m proud of every one.')]], [3, [odo('A traveler asked me who made your sword. I pretended not to hear, so that they’d ask again.')]], [4, [odo('Ilse wants hooks, chains and a new bell. It’s good to be busy.')], 'ilse']] },
  brother: { usual: ['tamAfter', 'tamHome'], more: [[1, [tam('The mill grumbles when it’s hungry. So do I.')]], [2, [tam('Osric wants the flour finer. Osric always wants the flour finer.')]], [3, [tam('A driver came up the Market Road for flour. I gave her an extra sack, just for finding us.')]], [4, [tam('Now the harbor wants flour too. I’ll have to get up even earlier!')]]] },
  hattie: { usual: ['hattieAfter', 'hattieMill', 'hattieLast'], more: [[1, [hattie('Mind the third plank on my bridge, dear. It only creaks to say hello.')]], [2, [hattie('Sorrel sent me a jar of honey. It lasted until lunch.')], 'sorrel'], [3, [hattie('Nan says my ropes are too old. I told her I’m older, and nobody’s changing me!')], 'nan'], [4, [hattie('I’ve never been on a ferry. I like to know that my floor is staying put.')]]] },
  perrin: { usual: ['perrinAfter'], more: [[1, [perrin('When the cart’s heavy, I try to think light thoughts. It never works, but it passes the time.')]], [2, [perrin('Sorrel gave me three jars of honey to deliver. I’m only delivering two of them.')], 'sorrel'], [3, [perrin('Jory sings when he drives. That’s why I always go in front.')], 'gil'], [4, [perrin('You can’t drive a cart to an island. I asked Ilse twice.')], 'ilse']] },
  ada: { usual: ['adaBoth', 'adaAfter'], more: [[1, [ada('Always light a lamp on the way in. Then it’s there for you on the way out.')]], [2, [ada('I hum while I dig now. Posy says I’m nearly in tune.')], 'posy'], [3, [ada('I went all the way to the Moor on my day off. There’s so much sky out there!')]], [4, [ada('Cellars under a lake? Joss says he isn’t going down there without a boat.')]]] },
  joss: { usual: ['jossBoth', 'jossAfter'], more: [[1, [joss('Do you see this dent in my helmet? You should see the rock.')]], [2, [joss('Osric gave me a loaf for lunch. I had it for breakfast.')]], [3, [joss('One of the sheep was looking at my sandwich. I had to eat it very fast.')], 'hamish'], [4, [joss('Dov says I can have soup at the inn whenever I like. I don’t think he knows me very well.')], 'dov']] },
  posy: { usual: ['posyAfter'], more: [[2, [posy('Bram says I can sing in his play! I just have to stand very far away.')], 'bram'], [3, [posy('The Moor is a wonderful place to sing. Nobody says shh!')]], [4, [posy('I sang to the lake, and a fish jumped right out. I think it liked it.')]]] },
  bram: { usual: ['bramAfter', 'playAfter'], more: [[2, [bram('I lost my own voice for a long time. Now I read one page aloud every morning, just to hear it.')]], [3, [bram('Two travelers stopped to watch me practice. They stayed until the very last line.')]], [4, [bram('Ilse told me how the harbor looked on the day it came back. I’m writing it down before anyone can forget.')], 'ilse']] },
  osric: { usual: ['osricAfter'], more: [[2, [osric('Wren counts my loaves every morning. There’s always one less when she’s finished.')]], [3, [osric('People on the Market Road can smell my bread before they can see the town.')]], [4, [osric('The inn wants twenty loaves before breakfast. I’ve never been so happy to be so tired.')]]] },
  sorrel: { usual: ['sorrelAfter', 'beesAfter'], more: [[2, [sorrel('Bees dance to show each other the way. It works better than a signpost.')]], [3, [sorrel('My bees have found the heather on the Moor. The honey tastes of hills now.')]], [4, [sorrel('One of my bees rode on the ferry this morning. She didn’t pay.')]]] },
  saffi: { usual: ['dyerAfter'], more: [[2, [saffi('Blue and yellow make green. I found that out when I dropped my hat in.')]], [3, [saffi('I’m dyeing a flag for every cart on the Market Road. You’ll see them coming for miles!')]], [4, [saffi('Nell wants a blue hat, so that the fish can’t see her.')], 'nell']] },
  gil: { usual: ['gilAfter'], more: [[3, [gil('I took a wrong turn this morning, and I was so happy. You need roads to take a wrong turn!')]], [4, [gil('So there are boats now? Then I’ll race a boat.')]]] },
  nan: { usual: ['nanAfter'], more: [[3, [nan('Hattie’s bridge needs new ropes, and she won’t hear of it. I’ll do it while she’s asleep.')], 'hattie'], [4, [nan('That jetty on the Mere is good, honest work, dear. I jumped up and down on it to make sure.')]]] },
  hamish: { usual: ['hamishAfter'], more: [[3, [hamish('Button follows me everywhere now. I think she’s worried that I’ll get lost.')]], [4, [hamish('Sheep don’t like boats. I don’t like boats either, so we get along very well.')]]] },
  trainer: { usual: ['mathiasAfter'], more: [[3, [mathias('I’ve slept in a hundred barns. This is the first town where somebody saved me a chair.')]], [4, [mathias('Your feet are quicker than they used to be. Your shield arm still drops a bit, though.')]], [5, [mathias('I was going to teach you one more thing. I can’t think what’s left.')]]] },
  ilse: { usual: ['ilseAfter'], more: [[4, [ilse('The lake’s as flat as a plate today. Where would you like to go?')]], [5, [ilse('Boats go out, and boats come back. I write down every one of them.')]]] },
  dov: { usual: ['dovAfter'], more: [[4, [dov('I hold the door for everybody. I even held it for the wind this morning.')]], [5, [dov('Nobody pays for soup on a rainy night. That’s the new rule here, and I made it up myself.')]]] },
  bea: { usual: ['beaAfter'], more: [[4, [bea('Ilse shouts, and I row. We tried it the other way around, and we went backwards.')]], [5, [bea('I’ve named all of the oars. That one is Gerald, and so is that one.')]]] },
  nell: { usual: ['nellAfter'], more: [[4, [nell('You have to sit very still to catch a fish. I’ve never seen you sit still, Colson.')]], [5, [nell('My street has its lights on again. I can see my own window from the jetty.')]]] },
  kit: { usual: ['kitAfter', 'lampsAfter'], more: [[5, [kit('Breathe on the glass, then rub it. When it squeaks, it’s clean!')]], [5, [kit('I can reach the top of the great lantern now. I can see my own house from up there!')]]] },
  edda: { usual: ['eddaAfter'], more: [[5, [edda('Hot glass has to cool down slowly. Hurry it, and it cracks.')]], [5, [edda('Wren keeps all my little bits of broken glass. She says they’re for the sea on her map.')]]] },
  rafe: { usual: ['rafeAfter'], more: [[5, [rafe('I shouted “All’s well” at breakfast. My wife says I have to stop doing that.')]], [5, [rafe('I found a door that nobody had locked. Then I remembered that nobody needs to.')]]] },
  aldous: { usual: ['aldousAfter', 'aldousYes', 'aldousNo', 'platesAfter'], more: [[5, [aldous('A boy brought me a lamp that wasn’t broken. I think he just wanted to look inside.')]], [5, [aldous('I still wake up when it’s windy. Then I look out, and every light is burning.')]]] },
};
