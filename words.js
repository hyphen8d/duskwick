// Every word the player reads, and the game's names. Change text here and nowhere else.
// Speech boxes hold two short sentences at most. Text that explains something ends with a period.
// The story is a mystery: keep answers out of this file, the README and code comments until a chapter gives them away.
export const TITLE = 'Duskwick';
export const NAMES = { keeper: 'Old Bett', child: 'Wren', smith: 'Odo', warden: 'Maren', boss: 'The Foreman' };
export const PLACES = { town: 'Duskwick', verge: 'The Verge', cave: 'Penny Cut' };

const bett = (t) => ({ who: 'keeper', t }), maren = (t) => ({ who: 'warden', t }), wren = (t) => ({ who: 'child', t }), odo = (t) => ({ who: 'smith', t }), carved = (t) => ({ who: null, t }), boss = (t) => ({ who: 'boss', t });
export const TALK = {
  opening: 'Every map of the Wold used to be bigger.',
  bettFirst: [bett('There you are, Maren. The lamp coughed twice last night.'), bett('There’s an old mine past the Verge, called Penny Cut. Bring me something from it that somebody once loved.')],
  bettWhy: [bett('Loved things burn best. They always have.')],
  bettCord: [bett('Nineteen knots. Don’t ask me nineteen what.')],
  bettWait: [bett('Penny Cut, up the path. Mind the dark.')],
  bettBell: [bett('A bell. Somebody polished this every day.'), bett('In it goes, then.')],
  bettAfter: [bett('Oh, that’s lovely. That’s the best in years.')],
  bettTurn: [bett('Maren! You’re up early. I was just about to send you to Penny Cut.')],
  bettPipes: [bett('Pipes.')],
  bettAgain: [bett('Penny Cut, Maren. Bring me something that somebody once loved.')],
  wren: [wren('I drew the mine on my map. This morning it was gone.')],
  wrenAfter: [wren('Did you hear it too? I knocked back.')],
  odo: [odo('Keep your lantern lit. They hate being looked at.')],
  odoAfter: [odo('My helmet rang on its hook. All by itself.')],
  boot: [maren('One boot. Who comes home with one boot?')],
  lamp1: [maren('Seventy years of dust, and it lights first try.')],
  lampGate: [carved('Carved over the gate: “LAST ONE UP PUTS OUT THE LAMPS.”')],
  bossIn: [boss('All up? Then lamps out. Count off.')],
  bossOut: [boss('All up, then? Good. Good.'), carved('Only a brass bell is left. A name is scratched inside: Harl Dunnock.')],
  fall: 'Maren Holt. Maren Holt. Up you get.',
  end: 'To be continued.',
};
export const COUNT = ['Sixteen.', 'Seventeen.', 'Eighteen...', 'Who’s missing?'];
export const MEMORIES = {
  tin: { name: 'A Lunch Tin', t: 'Two spoons, one lunch. Somebody always shared.' },
  beam: { name: 'A Scratched Beam', t: '“MIND YOUR HEAD, JOSS.” Under it, in different writing: “TOO LATE.”' },
  drawing: { name: 'A Child’s Drawing', t: 'A lady, a man and two small children holding one lantern. One of the children has been rubbed out.' },
};
export const GOALS = {
  talk: 'Talk to Old Bett by the lamp.', go: 'Follow the path to Penny Cut.', lamps: (n) => `Light the old lamps: ${n} of 3.`,
  gate: 'Go through the open gate.', boss: 'Make the Foreman stand in your lantern light.', back: 'Bring the bell back to Old Bett.', done: 'Go again, or look for what you missed.',
};
export const HINTS = {
  shroud: 'The dark protects them. Plant your lantern and fight in its light.',
  bash: 'Bash with your shield when one is about to strike.',
  crack: 'This wall is cracked. A shield might break it.',
  dim: 'It is too dark to go on.', heart: 'You feel stronger.', memory: 'You found something forgotten.', stars: 'All three found in Penny Cut.',
};
export const DO = { talk: 'Talk', lamp: 'Light', memory: 'Look', enter: 'Enter', leave: 'Leave', next: 'Next' };
export const MENU = { play: 'Play', go: 'Continue', again: 'Go Again', resume: 'Resume', home: 'Back to Town', sound: 'Sound', on: 'On', off: 'Off', paused: 'Paused', found: 'Found', attack: 'Attack', roll: 'Roll', lantern: 'Lantern', bash: 'Bash', move: 'Move', act: 'Talk or Use', best: 'Best time', unknown: 'Not found yet' };
