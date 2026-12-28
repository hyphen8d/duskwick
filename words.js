// Every word the player reads, and the game's names. Change text here and nowhere else.
// Speech boxes hold two short sentences at most. Text that explains something ends with a period.
// Characters say outright what is wrong, what they need and where it is. Later chapters stay out of this file, the README and code comments.
export const TITLE = 'Duskwick';
export const NAMES = { keeper: 'Old Bett', child: 'Wren', smith: 'Odo', warden: 'Maren', brother: 'Tam', boss: 'The Foreman' };
export const PLACES = { town: 'Duskwick', verge: 'The Verge', cave: 'Penny Cut' };

const bett = (t) => ({ who: 'keeper', t }), maren = (t) => ({ who: 'warden', t }), wren = (t) => ({ who: 'child', t }), odo = (t) => ({ who: 'smith', t }), tam = (t) => ({ who: 'brother', t }), carved = (t) => ({ who: null, t }), boss = (t) => ({ who: 'boss', t });
export const TAGLINE = 'Light the lanterns. Bring everyone home.';
// The four captions of the opening, in order: the town gate, the edge of the dark, the lit lantern in the square, Maren beside Old Bett.
export const INTRO = [
  'This is Duskwick, a township built on top of its mines. Everyone here lived off the glowing stone below.',
  'Then the Dim came. It swallowed homes, roads and farms, and made people forget them.',
  'The last few people are trapped in the town square. Only one tower lantern is still burning.',
  'You are Maren Holt, a Warden from the Lantern Guild. Your light can find a path through the Dim.',
];
export const TALK = {
  bettFirst: [
    bett('A Warden, at last! I’m Bett, and I wrote to your guild for help.'),
    bett('We’re trapped here. Anyone who walks into the Dim gets lost, and then forgotten.'),
    maren('My light can find a path. Where do I start?'),
    bett('In the old mine, Penny Cut. A Dimkeeper is down there with a stolen flame.'),
    maren('What’s a Dimkeeper?'),
    bett('A lamplighter, like me. But he put out his own lantern and let the Dim in.'),
    bett('Beat him and bring me his flame. We can light his tower lantern again.'),
    bett('Go out through the gate and follow the path. The creatures down there are weak in your light.'),
  ],
  bettWhy: [maren('Why would lamplighters let the Dim in?'), bett('It feeds them. Everything we forget makes them stronger.')],
  bettCord: [maren('What are the knots on your cord for?'), bett('One for every place I think we’ve lost. I can’t remember their names, but I can count them.')],
  bettWait: [bett('The mine is out through the gate, at the end of the path. Beat the Dimkeeper and bring back his flame.')],
  bettBell: [maren('I beat him, Bett. I have the flame.'), bett('Well done, Maren! Now watch the lantern.')],
  millBack: 'The mill has come back.',
  bettAfter: [odo('The mill! My brother Tam works there.'), odo('How could I forget my own brother?')],
  bettNext: [
    bett('When a tower lantern is lit, everything we lost there comes back.'),
    maren('How many are still dark?'),
    bett('Four more, all across the township. A Dimkeeper has each flame.'),
    maren('Then I’m staying until they’re all lit.'),
  ],
  bettAgain: [bett('The Foreman is trying to creep back into Penny Cut. Would you chase him off again?')],
  wren: [wren('The mill is gone! Look, I drew it on my map yesterday.'), maren('Then I’ll find out where it went.')],
  wrenAfter: [wren('I told you there was a mill! I’m going to draw everything from now on.')],
  odo: [odo('Wren keeps talking about a mill. There’s never been a mill here.')],
  odoAfter: [odo('Tam owes me three sacks of flour. I’ve never been so happy to remember it.')],
  tamAfter: [tam('Why does everyone keep hugging me? I only went to work this morning.'), maren('It’s been a bit longer than that, Tam.'), tam('Well, Ada and Joss are back too. They’re inside, sharing a lunch.')],
  caveIn: [carved('A sign reads: “Light all three lamps to open the gate.”')],
  boot: [maren('It fell apart, and there was a boot inside. The Dim makes them out of lost things.')],
  lamp1: [maren('One lit. Two to go.')],
  lampGate: [maren('That’s all three. The gate is open.'), boss('Who lit my lamps?')],
  allMemories: [maren('Real people worked here, and the whole town forgot them. I’m going to get them back.')],
  bossIn: [maren('You’re the Dimkeeper. Give back the flame you stole.'), boss('I put out my own lamps. Yours is next.')],
  bossOut: [boss('So bright. I had forgotten how warm it was.'), maren('He’s gone, but his flame is still burning. I need to get it to Bett.')],
  fall: 'Far away, Bett is calling your name. You wake up.',
  end: ['The mill is back, and Tam is home.', 'But four more tower lanterns are dark, and most of the township is still lost.', 'To be continued.'],
};
export const COUNT = ['Lamp one, out.', 'Lamp two, out.', 'Lamp three, out.', 'Now yours!'];
export const BOSS_CARD = { name: 'The Foreman', t: 'Dimkeeper of the mine.' };
export const MEMORIES = {
  tin: { name: 'A Lunch Tin', t: 'One lunch and two spoons. The lid says ADA AND JOSS.', say: 'Ada and Joss. I wonder if anyone in town remembers them.' },
  beam: { name: 'A Scratched Beam', t: '“MIND YOUR HEAD, JOSS.” Someone else has added: “TOO LATE.”', say: 'Ha! They were friends down here.' },
  drawing: { name: 'A Child’s Drawing', t: 'A family holding one lantern. Under it are the words “COME HOME SOON, DAD.”', say: 'Someone should be waiting for him. The Dim made them forget.' },
};
export const GOALS = {
  talk: { name: 'Talk to Old Bett', t: 'She is waiting beside the tower lantern in the square.' },
  go: { name: 'Go to Penny Cut', t: 'Go out through the town gate and follow the path to the old mine.' },
  lamps: (n) => ({ name: `Light the lamps: ${n} of 3`, t: 'All three must be lit to open the gate.' }),
  gate: { name: 'Go through the gate', t: 'The Dimkeeper is on the other side.' },
  boss: { name: 'Beat the Foreman', t: 'He has the stolen flame. Fight him in your lantern light.' },
  back: { name: 'Take the flame to Bett', t: 'It will light his tower lantern and push back the Dim.' },
  done: { name: 'Play again', t: 'Or look for what you missed in Penny Cut.' },
};
export const HINTS = {
  shroud: 'The dark protects them. Plant your lantern and fight in its light.',
  bash: 'Bash with your shield when one is about to strike.',
  crack: 'This wall is cracked. A shield might break it.',
  dim: 'Your light can’t find a path here. Turn back.', heart: 'You feel stronger.', memory: 'You found something the Dim made everyone forget.', stars: 'You found all three things in Penny Cut.',
};
export const DO = { talk: 'Talk', lamp: 'Light', memory: 'Look', enter: 'Enter', leave: 'Leave', next: 'Next' };
export const MENU = { play: 'Play', go: 'Continue', again: 'Go Again', resume: 'Resume', home: 'Back to Town', sound: 'Sound', on: 'On', off: 'Off', paused: 'Paused', found: 'Found', attack: 'Attack', roll: 'Roll', lantern: 'Lantern', bash: 'Bash', move: 'Move', act: 'Talk or Use', best: 'Best time', unknown: 'Not found yet', skip: 'Skip', over: 'Start Over', sure: 'Erase and Start Over?' };
