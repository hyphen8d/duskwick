// Every word the player reads, and the game's names. Change text here and nowhere else.
// Speech boxes hold two short sentences at most. Text that explains something ends with a period.
// The story is a mystery: keep answers out of this file, the README and code comments until a chapter gives them away.
export const TITLE = 'Duskwick';
export const NAMES = { keeper: 'Old Bett', child: 'Wren', smith: 'Odo', warden: 'Maren', boss: 'The Foreman' };
export const PLACES = { town: 'Duskwick', verge: 'The Verge', cave: 'Penny Cut' };

const bett = (t) => ({ who: 'keeper', t }), maren = (t) => ({ who: 'warden', t }), wren = (t) => ({ who: 'child', t }), odo = (t) => ({ who: 'smith', t }), carved = (t) => ({ who: null, t }), boss = (t) => ({ who: 'boss', t });
export const TAGLINE = 'The lamp is going out.';
// The four captions of the opening, in order: the great lamp, the edge of the dark, the mine path, Maren beside Old Bett.
export const INTRO = [
  'This is Duskwick. Its great lamp burns all night, every night.',
  'Out there is the Dim. Whatever it covers disappears: fields, roads, whole houses.',
  'Only the lamp keeps it away. Tonight, the lamp is going out.',
  'You are Maren Holt, guard of the town gate. Old Bett looks after the lamp, and she needs your help.',
];
export const TALK = {
  bettFirst: [
    bett('Maren, good. The lamp is going out, and I can’t stop it.'),
    bett('If it goes dark, the Dim will cover the whole town by morning.'),
    maren('What do you need?'),
    bett('Something to burn. This lamp won’t take wood or oil, only things that people loved.'),
    bett('There’s an old brass bell in the mine, Penny Cut. The miners loved it, so bring it to me.'),
    bett('Go out through the gate and follow the path. The mine is at the end of it.'),
    bett('Take your lantern. The creatures in there are weak in the light.'),
  ],
  bettWhy: [maren('Why does the lamp only burn things people loved?'), bett('I don’t know. My father built it, and he never told me.')],
  bettCord: [maren('What are the knots on your cord for?'), bett('There are nineteen. I’ve worn it since I was small, and I can’t remember why.')],
  bettWait: [bett('The mine is out through the gate, at the end of the path. Find the bell and bring it back to me.')],
  bettBell: [maren('I got the bell. Something down there was guarding it.'), bett('Well done, Maren. Into the lamp it goes.')],
  bettAfter: [bett('Look at that! We’re safe for tonight.'), maren('There was a name inside the bell. Who was Harl Dunnock?')],
  bettTurn: [
    bett('Maren, good. The lamp was going out, and I need you to fetch a bell from Penny Cut.'),
    maren('Bett, I just gave you the bell.'),
    bett('What bell?'),
  ],
  bettPipes: [bett('Don’t mind that. It’s only the pipes.'), maren('Bett, this town doesn’t have any pipes.')],
  bettAgain: [bett('Maren, good. Could you fetch a bell from Penny Cut?')],
  wren: [wren('The mill is gone! It was right there yesterday.')],
  wrenAfter: [wren('Did you hear the knocking? I knocked back, and it stopped to listen.')],
  odo: [odo('Wren keeps crying about a mill. Duskwick never had a mill.')],
  odoAfter: [maren('Odo, who was Harl Dunnock?'), odo('Dunnock is my name. But I’ve never heard of a Harl.')],
  caveIn: [carved('A sign reads: “Light all three lamps to open the gate.”')],
  boot: [maren('It fell apart, and there was a boot inside. These things are made of lost stuff.')],
  lamp1: [maren('One lit. Two to go.')],
  lampGate: [maren('That’s all three. The gate is open.'), carved('Carved above it: “Foreman’s rule: the last one out puts out the lamps.”')],
  allMemories: [maren('So many people worked here. Why does nobody in town ever talk about them?')],
  bossIn: [maren('There’s the bell. Something is wearing it.'), boss('Nobody leaves until I have counted everyone.')],
  bossOut: [boss('Everyone is out? Then I can rest.'), carved('He is gone. A name is scratched inside the bell: Harl Dunnock.'), maren('Dunnock? That’s Odo’s last name.')],
  fall: 'Far away, Bett is calling your name. You wake up.',
  end: ['The lamp is bright again, and the town is safe for now.', 'But Bett has forgotten the bell, and something is knocking under the town.', 'To be continued.'],
};
export const COUNT = ['Sixteen.', 'Seventeen.', 'Eighteen...', 'Someone is missing!'];
export const BOSS_CARD = { name: 'The Foreman', t: 'He puts out every light he sees.' };
export const MEMORIES = {
  tin: { name: 'A Lunch Tin', t: 'One lunch and two spoons. The lid says ADA AND JOSS.', say: 'Two people shared this every day. I’ve never heard of either of them.' },
  beam: { name: 'A Scratched Beam', t: '“MIND YOUR HEAD, JOSS.” Someone else has added: “TOO LATE.”', say: 'Ha! They were friends down here.' },
  drawing: { name: 'A Child’s Drawing', t: 'A family of four, holding one lantern. One of the two children has been rubbed out.', say: 'Who would rub out a child?' },
};
export const GOALS = {
  talk: { name: 'Talk to Old Bett', t: 'She is waiting beside the great lamp, and it is going out.' },
  go: { name: 'Go to Penny Cut', t: 'Go out through the town gate and follow the path to the old mine.' },
  lamps: (n) => ({ name: `Light the lamps: ${n} of 3`, t: 'All three must be lit to open the gate.' }),
  gate: { name: 'Go through the gate', t: 'The bell is on the other side.' },
  boss: { name: 'Get the bell', t: 'The Foreman is wearing it. Fight him in your lantern light.' },
  back: { name: 'Take the bell to Bett', t: 'She will burn it to keep the lamp alight.' },
  done: { name: 'Play again', t: 'Or look for what you missed in Penny Cut.' },
};
export const HINTS = {
  shroud: 'The dark protects them. Plant your lantern and fight in its light.',
  bash: 'Bash with your shield when one is about to strike.',
  crack: 'This wall is cracked. A shield might break it.',
  dim: 'The Dim is too thick here. Turn back to the light.', heart: 'You feel stronger.', memory: 'You found something the miners left behind.', stars: 'You found all three things in Penny Cut.',
};
export const DO = { talk: 'Talk', lamp: 'Light', memory: 'Look', enter: 'Enter', leave: 'Leave', next: 'Next' };
export const MENU = { play: 'Play', go: 'Continue', again: 'Go Again', resume: 'Resume', home: 'Back to Town', sound: 'Sound', on: 'On', off: 'Off', paused: 'Paused', found: 'Found', attack: 'Attack', roll: 'Roll', lantern: 'Lantern', bash: 'Bash', move: 'Move', act: 'Talk or Use', best: 'Best time', unknown: 'Not found yet', skip: 'Skip', over: 'Start Over', sure: 'Erase and Start Over?' };
