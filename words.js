// Every word the player reads, and the game's names. Change text here and nowhere else.
// Speech boxes hold two short sentences at most. Text that explains something ends with a period.
// Characters say outright what is wrong, what they need and where it is. Later chapters stay out of this file, the README and code comments.
export const TITLE = 'Duskwick';
export const NAMES = { keeper: 'Leona', child: 'Wren', smith: 'Odo', warden: 'Colson', brother: 'Tam', trainer: 'Mathias', west: 'Nip', ada: 'Ada', east: 'Tally', joss: 'Joss', boss: 'The Foreman' };
export const PLACES = { town: 'Duskwick', verge: 'The Verge', cave: 'Penny Cut', road: 'The Old Road' };

const bett = (t) => ({ who: 'keeper', t }), colson = (t) => ({ who: 'warden', t }), wren = (t) => ({ who: 'child', t }), odo = (t) => ({ who: 'smith', t }), tam = (t) => ({ who: 'brother', t }), mathias = (t) => ({ who: 'trainer', t }), carved = (t) => ({ who: null, t }), boss = (t) => ({ who: 'boss', t });
// The Foreman's two apprentices, and the people they turn back into.
const nip = (t) => ({ who: 'west', t }), ada = (t) => ({ who: 'ada', t }), tally = (t) => ({ who: 'east', t }), joss = (t) => ({ who: 'joss', t });
export const TAGLINE = 'Light the lanterns. Bring everyone home.';
// Two captions, then the road scene (TALK.road) plays.
export const INTRO = [
  'Duskwick was a township built on top of its mines. Everyone there lived off the glowing stone below.',
  'Then the Dim swallowed it, and the rest of the world forgot it was ever there.',
];
export const TALK = {
  road: [
    mathias('This is as far as I can take you, Colson. From here on, it’s all Dim.'),
    colson('And there’s a town in there?'),
    mathias('I didn’t remember one either. Then this letter came.'),
    carved('“We are trapped in Duskwick, and our lanterns are going out. Please send a Warden. Leona.”'),
    colson('Why are you sending me?'),
    mathias('Finding lost people is a Warden’s duty. I trained you for this, and you’re ready.'),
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
    bett('Go out through the gate and follow the path. The creatures down there are weak in your light.'),
  ],
  bettWhy: [colson('Why would lamplighters let the Dim in?'), bett('It feeds them. Everything we forget makes them stronger.')],
  bettCord: [colson('What are the knots on your cord for?'), bett('One for every place I think we’ve lost. I can’t remember their names, but I can count them.')],
  bettWait: [bett('The mine is out through the gate, at the end of the path. Beat the Dimkeeper and bring back his flame.')],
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
  wren: [wren('The mill is gone! Look, I drew it on my map yesterday.'), colson('Then I’ll find out where it went.')],
  wrenAfter: [wren('I told you there was a mill! I’m going to draw everything from now on.')],
  odo: [odo('Wren keeps talking about a mill. There’s never been a mill here.')],
  odoAfter: [odo('Tam owes me three sacks of flour. I’ve never been so happy to remember it.')],
  tamAfter: [tam('Why does everyone keep hugging me? I only went to work this morning.'), colson('It’s been a bit longer than that, Tam.'), tam('Well, Ada and Joss are back too. They’re inside, sharing a lunch.')],
  caveIn: [carved('A miners’ safety sign: “No light, no entry. Light the lamp to open its gate.”')],
  boot: [colson('It fell apart, and there was a boot inside. The Dim makes them out of lost things.')],
  lamp1: [colson('The lamp opened its gate. The sign was right.')],
  lampGate: [colson('Both sparks are burning. The big gate is open.'), boss('Who lit my lamps?')],
  moved: [colson('These tunnels were different last time. The Dimkeeper must be moving them.')],
  settled: [colson('The tunnels have stopped moving. The mine remembers its own shape.')],
  westIn: [nip('Ooh, a lantern! I love putting those out.'), colson('Not this one.')],
  westOut: [nip('Wait. Nip isn’t my name.'), ada('I’m Ada! The Foreman made me forget.'), ada('Can I go home now?'), colson('You will. I’m lighting the way.')],
  eastIn: [tally('You’re not on my list. I’ll call someone to throw you out.')],
  eastOut: [tally('I’ve lost count. What was my name?'), joss('My name is Joss! Is Ada all right?'), colson('I’ll make sure you both get home.')],
  spark1: [colson('A stolen spark. The other apprentice must have the second one.')],
  spark2: [colson('That’s both sparks. Now I can open the big gate.')],
  allMemories: [colson('Real people worked here, and the whole town forgot them. I’m going to get them back.')],
  bossIn: [colson('You’re the Dimkeeper. Give back the flame you stole.'), boss('You took my apprentices. You won’t take my flame.'), boss('I put out my own lamps. Yours is next.')],
  bossOut: [boss('So bright. I had forgotten how warm it was.'), colson('He’s gone, but his flame is still burning. I need to get it to Leona.')],
  farGate: [carved('An iron gate, locked from the other side. The road behind it goes on into the Dim.')],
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
export const GOALS = {
  road: { name: 'Find Duskwick', t: 'Follow the path your lantern shows through the Dim.' },
  talk: { name: 'Talk to Leona', t: 'She is waiting beside the tower lantern in the square.' },
  go: { name: 'Go to Penny Cut', t: 'Go out through the town gate and follow the path to the old mine.' },
  lamp: { name: 'Light the lamp', t: 'It opens the gate into the mine.' },
  sparks: (n) => ({ name: `Find the two sparks: ${n} of 2`, t: 'The Foreman’s apprentices have them. They open the big gate.' }),
  west: { name: 'Beat Nip', t: 'Nip has a spark, and wants to put out your light.' },
  east: { name: 'Beat Tally', t: 'Tally has a spark. Stop the count before creatures come.' },
  gate: { name: 'Open the big gate', t: 'Take both sparks to it. The Foreman is on the other side.' },
  boss: { name: 'Beat the Foreman', t: 'He has the stolen flame. Fight him in your lantern light.' },
  back: { name: 'Take the flame to Leona', t: 'It will light his tower lantern and push back the Dim.' },
  look: { name: 'See what came back', t: 'Follow the road out of the square to the mill.' },
};
export const HINTS = {
  shroud: 'The dark protects them. Plant a copy of your lantern and fight in its light.',
  bash: 'Bash with your shield when one is about to strike.',
  west: 'If Nip puts out the copy, roll away and plant another.',
  east: 'Bash Tally with your shield before the count ends.',
  crack: 'This wall is cracked. A shield might break it.',
  dim: 'Your light can’t find a path here. Turn back.', heart: 'You feel stronger.', memory: 'You found something the Dim made everyone forget.', stars: 'You found all three things in Penny Cut.',
};
export const DO = { talk: 'Talk', lamp: 'Light', memory: 'Look', enter: 'Enter', leave: 'Leave', next: 'Next' };
export const MENU = { play: 'Play', go: 'Continue', again: 'Go Again', resume: 'Resume', home: 'Back to Town', sound: 'Sound', on: 'On', off: 'Off', paused: 'Paused', found: 'Found', attack: 'Attack', roll: 'Roll', lantern: 'Lantern', bash: 'Bash', move: 'Move', act: 'Talk or Use', best: 'Best time', unknown: 'Not found yet', skip: 'Skip', over: 'Start Over', sure: 'Erase and Start Over?' };
