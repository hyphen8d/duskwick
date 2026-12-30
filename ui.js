// Everything flat on top of the world: hearts, buttons, speech, menus. The words come from words.js.
import { Px } from './art/kit.js';
import { portraits, wardenFace } from './art/folk.js';
import { perrinFace } from './art/carter.js';
import { AMBER, HEART, RED, STONE } from './art/things.js';
import { gear, GOLD, SUN } from './art/gear.js';
import { nip, snuffer, tally } from './art/creatures.js';
import { choirmaster, copycat, shush } from './art/choir.js';
import { goatFace } from './art/quests.js';
import { innkeeper, latch, puddle } from './art/inn.js';
import { beaFace, dovFace, ilseFace, nellFace } from './art/mere-folk.js';
import { lampwright, prism, shade } from './art/wright.js';
import { aldousFace, eddaFace, kitFace, rafeFace } from './art/works-folk.js';
import { bramFace, osricFace, posyFace, sorrelFace } from './art/wood-folk.js';
import { townFaces } from './art/town-folk.js';
import { deadend, waymaster, wrongway } from './art/moor.js';
import { roadFaces, sheepFace } from './art/road-folk.js';
import { DO, FINDS, HUSH_MEMORIES, MOOR_FINDS, STAIR_MEMORIES, MERE_FINDS, SUMPS_MEMORIES, UNDER_MEMORIES, WOOD_FINDS, WORKS_FINDS, MEMORIES, MENU, NAMES, PLACES, TALK, TITLE, UPGRADES, VERSION } from './words.js';
import { next } from './save.js';
import { Input } from './input.js';
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const canvas = (p) => { const c = el('canvas'); c.width = p.w; c.height = p.h; c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(p.c), p.w, p.h), 0, 0); return c; };
const art = (rows, pal) => { const p = new Px(rows[0].length, rows.length); rows.forEach((r, y) => [...r].forEach((k, x) => { if (pal[k]) p.set(x, y, pal[k]); })); return p; };
const half = (r) => r.map(s => [...s].map((k, i) => (i > 4 && 'bcw'.includes(k) ? 'd' : k)).join(''));
const H = RED, E = { ...H, b: H.d, c: H.d, w: H.d };
const icon = (f) => { const p = new Px(16, 16); f(p); p.outline('#1a1426'); return p; };
const LOAF = icon(p => { p.ellipse(8, 9, 6, 4, '#b8692c'); p.ellipse(7.5, 8, 5, 2.8, '#dd9a48'); p.ellipse(6.5, 7, 3, 1.2, '#f4c878'); for (const x of [5, 8, 11]) p.line(x, 6, x - 1, 9, '#8a4a22'); });
// the sword, the shield and the lantern have no icon: their buttons show his own (WORN, art/gear.js)
const WORN = { attack: 'sword', bash: 'shield', lantern: 'lantern' }, worn = (n, g) => { const c = canvas(gear(WORN[n], g[WORN[n]])); c.classList.add('made'); return c; };
const ICONS = {
  roll: icon(p => { p.ellipse(8.5, 8, 4.2, 4.2, '#2f7f78'); p.ellipse(8, 7.5, 2.4, 2.4, '#4aa79a'); p.line(1, 12, 4, 12, '#b5a68e'); p.line(1, 9, 2, 9, '#b5a68e'); p.line(9, 7, 11, 9, '#ffe7a8'); }),
  flare: icon(p => { p.ellipse(8, 8, 3, 3, '#ffc25e'); p.ellipse(8, 8, 1.6, 1.6, '#fff6dc'); for (const [a, b, c, d] of [[8, 1, 8, 3], [8, 13, 8, 15], [1, 8, 3, 8], [13, 8, 15, 8], [3, 3, 4, 4], [12, 4, 13, 3], [3, 13, 4, 12], [12, 12, 13, 13]]) p.line(a, b, c, d, '#ff9a3c'); }),
};
// which button a tip is about, by its words. The first that fits
const TELLS = [[/\bflare\b/i, 'flare'], [/\b(roll|rolls)\b/i, 'roll'], [/\bbash\b/i, 'bash'], [/\b(plant|lantern button)\b/i, 'lantern']];
const KEYNAME = { keys: { attack: 'Click', roll: 'Space', lantern: 'Q', bash: 'F', flare: 'R', use: 'E' }, pad: { attack: 'X', roll: 'B', lantern: 'Y', bash: 'RB', flare: 'LB', use: 'A' }, touch: { attack: '', roll: '', lantern: '', bash: '', flare: '', use: '' } };
// a face cut out of a creature's own picture. x, y: the corner
const cutOut = (sh, x0, y0) => { const p = new Px(48, 48), f = sh.frame('idle', 0, 'f'); for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) { const i = ((y + y0) * sh.w + x + x0) * 4; if (f.c[i + 3]) p.set(x, y, '#' + [0, 1, 2].map(k => f.c[i + k].toString(16).padStart(2, '0')).join('')); } return p; };

export class UI {
  constructor(root, G) {
    this.root = root; this.G = G; const mk = (cls, parent = root) => parent.appendChild(el('div', cls)); this.hud = mk('hud'); this.heartsEl = mk('hearts', this.hud); const bag = mk('bag', this.hud); this.stoneEl = mk('stone', bag); this.stoneEl.append(canvas(art(STONE, AMBER)), el('b')); this.sunEl = mk('stone sun', bag); this.sunEl.append(canvas(art(SUN, GOLD)), el('b')); const aims = mk('aims', this.hud); this.goalEl = mk('goal', aims); this.sideEl = mk('side', aims); this.bossEl = mk('bossbar', this.hud); this.bossEl.append(el('span'), el('i')); this.bossFill = this.bossEl.lastChild.appendChild(el('b'));
    this.skills = mk('skills', this.hud); this.sk = {}; for (const n of ['attack', 'roll', 'bash', 'lantern', 'flare']) { const b = el('button', 'skill ' + n); b.type = 'button'; b.setAttribute('aria-label', MENU[n]); b.tabIndex = -1; const k = el('kbd'), cd = el('i'); b.append(ICONS[n] ? canvas(ICONS[n]) : el('canvas'), cd, k, el('em', '', MENU[n])); b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (e.pointerType === 'touch') Input.setMode('touch'); Input.onGesture?.(); if (n === 'attack' && G.near && !G.fighting) Input.press('use'); else { Input.press(n); if (n === 'attack' || n === 'lantern') Input.hold(n, true); } }); for (const u of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(u, () => { if (n === 'attack' || n === 'lantern') Input.hold(n, false); }); this.skills.append(b); this.sk[n] = { b, k, cd }; }
    this.menuBtn = el('button', 'menubtn', '❚❚'); this.menuBtn.type = 'button'; this.menuBtn.setAttribute('aria-label', MENU.paused); /* it stands where Skip was: the second of two quick taps on Skip isn't meant for it. Measured from finger to finger, so a slow frame between them doesn't matter */ this.skipped = -1e4; this.pressed = Infinity; this.menuBtn.onpointerdown = (e) => { this.pressed = e.timeStamp; }; this.menuBtn.onclick = () => { const t = this.pressed; this.pressed = Infinity; if (t - this.skipped > 700) G.pause(); }; this.hud.append(this.menuBtn);
    this.prompt = mk('prompt'); this.hintEl = mk('hint'); this.savedEl = mk('saved'); this.savedEl.textContent = MENU.saved; this.tips = []; this.hintT = this.hintGap = this.goalT = 0; this.countEl = mk('count'); this.stickEl = mk('stick'); this.stickEl.append(el('b')); this.box = mk('talk'); this.face = mk('face', this.box); const bd = mk('body', this.box); this.whoEl = bd.appendChild(el('strong')); this.textEl = bd.appendChild(el('p')); this.nextEl = mk('next', this.box); this.box.addEventListener('pointerdown', (e) => { e.stopPropagation(); Input.onGesture?.(); Input.press('use'); });
    this.card = mk('card'); this.panel = mk('panel'); this.deaf = 0; for (const n of ['keydown', 'keyup']) this.panel.addEventListener(n, (e) => { if ((e.code === 'Enter' || e.code === 'Space') && (performance.now() < this.deaf || (n === 'keyup' && this.early === e.code))) { e.preventDefault(); this.early = n === 'keydown' ? e.code : null; } else if (n === 'keydown') this.early = null; }, true); this.faces = Object.fromEntries(Object.entries({ ...portraits, ...townFaces, perrin: perrinFace, goat: goatFace, posy: posyFace, bram: bramFace, osric: osricFace, sorrel: sorrelFace, ...roadFaces, sheep: sheepFace, kit: kitFace, edda: eddaFace, rafe: rafeFace, aldous: aldousFace, dov: dovFace, bea: beaFace, ilse: ilseFace, nell: nellFace }).map(([k, p]) => [k, canvas(p)])); for (const [k, ...a] of [['boss', snuffer, 43, 14], ['west', nip, 33, 20], ['east', tally, 52, 24], ['shush', shush, 25, 14], ['copycat', copycat, 33, 15], ['choir', choirmaster, 50, 25], ['wrong', wrongway, 38, 13], ['dead', deadend, 40, 28], ['way', waymaster, 72, 25], ['shade', shade, 25, 14], ['prism', prism, 33, 26], ['latch', latch, 29, 6], ['puddle', puddle, 24, 18], ['innkeeper', innkeeper, 53, 18], ['wright', lampwright, 56, 26]]) { let pic; Object.defineProperty(this.faces, k, { get: () => (pic ||= canvas(cutOut(...a))) }); } /* drawn when it first speaks */ this.mode(Input.mode); this.show(false);
  }
  mode(m) { this.root.dataset.mode = m; for (const n in this.sk) this.sk[n].k.textContent = KEYNAME[m][n]; this.key = KEYNAME[m].use; if (this.near) this.near = undefined; }
  show(on) { this.hud.classList.toggle('on', on); }
  hearts(hp, max) { this.heartsEl.replaceChildren(...Array.from({ length: max / 2 }, (_, i) => canvas(hp >= i * 2 + 2 ? art(HEART, H) : hp > i * 2 ? art(half(HEART), H) : art(HEART, E)))); if (this.G.state.wood.loaf) this.heartsEl.append(canvas(LOAF)); this.heartsEl.classList.toggle('low', hp <= 2); this.heartsEl.classList.toggle('many', this.heartsEl.children.length > 9); this.heartsEl.setAttribute('aria-label', `${hp / 2} / ${max / 2}`); }
  // the purse: wickstone, and beside it the sunstones he carries. Each shows once there has been one
  stones(n, seen, bump) { this.tally(this.stoneEl, UPGRADES.stone, n, seen, bump); this.suns(); }
  suns(bump) { const S = this.G.state; this.tally(this.sunEl, UPGRADES.suns, S.sun, S.sun > 0 || S.suns.length > 0, bump); }
  tally(e, name, n, seen, bump) { e.classList.toggle('on', seen); e.lastChild.textContent = n; e.setAttribute('aria-label', `${name}: ${n}`); if (bump) { e.classList.remove('gain'); void e.offsetWidth; e.classList.add('gain'); } }
  // Odo's workshop: three pieces, each with its next step beside what he has now. From the second step on it also takes a sunstone
  shop(state, costs, buy, close) {
    const list = el('div', 'shop'), kinds = ['sword', 'shield', 'lantern']; for (const k of kinds) {
      const n = state.gear[k], cost = costs[n], u = UPGRADES[k][Math.min(n, costs.length - 1)], c = el('div', 'ware'), b = this.button(cost ? UPGRADES.cost(cost, n > 0) : MENU.full, () => buy(k, cost)), pics = el('div', 'pics'); b.disabled = !cost || state.stone < cost || (n > 0 && !state.sun); b.dataset.of = k;
      if (cost) pics.append(canvas(gear(k, n)), el('i', '', '▶')); pics.append(canvas(gear(k, Math.min(n + 1, costs.length)))); c.append(pics, el('strong', '', u.name), el('p', '', u.t), el('div', 'steps', costs.map((_, i) => (i < n ? '◆' : '◇')).join(' ')), b); list.append(c);
    }
    const purse = el('div', 'purse'), sun = state.suns.length || kinds.some(k => state.gear[k] > 0), odo = el('div', 'odo'); purse.append(canvas(art(STONE, AMBER)), `${UPGRADES.stone}: ${state.stone}`); if (sun) purse.append(canvas(art(SUN, GOLD)), `${UPGRADES.suns}: ${state.sun}`); const face = canvas(portraits.smith); odo.append(face, el('span', '', TALK.odoPick)); this.open('store', el('h2', '', UPGRADES.title), odo, purse, list, this.button(MENU.done, close, 'quiet'));
  }
  // the buttons show his gear as it is now
  geared(g) { for (const n in WORN) if (this.sk[n].gear !== g[WORN[n]]) { this.sk[n].gear = g[WORN[n]]; this.sk[n].b.firstChild.replaceWith(worn(n, g)); } }
  goal(g) { this.aim = g; if (!g) { this.goalText = null; this.goalEl.replaceChildren(); return; } if (this.goalText === g.name && this.goalSaid === g.t) return; this.goalText = g.name; this.goalSaid = g.t; this.goalEl.replaceChildren(el('strong', '', g.name), el('span', '', g.t)); this.pop(); }
  // a quest from the townspeople, in one line under the goal. The journal has the rest
  side(q) { this.sideEl.textContent = q ? `${MENU.also}: ${q.top}` : ''; }
  // a new goal shows large first. It waits while a place name or a name card is up, so the two never overlap
  pop() { this.goalEl.classList.remove('new'); if (this.goalLater = this.root.classList.contains('carding')) return; void this.goalEl.offsetWidth; this.goalEl.classList.add('new'); this.goalT = 4.1; this.goalEl.onanimationend = () => this.goalEl.classList.remove('new'); }
  learned(flare) { this.root.classList.toggle('flares', flare); }
  rest(rest, all) { for (const n of ['bash', 'lantern', 'flare']) { const v = Math.ceil(rest[n] / all[n] * 20) / 20; if (this.sk[n].v !== v) { this.sk[n].v = v; this.sk[n].cd.style.height = v * 100 + '%'; this.sk[n].b.classList.toggle('ready', !v); } } }
  use(o) { if (this.near === o) return; this.near = o; this.prompt.classList.toggle('on', !!o); if (o) { this.prompt.replaceChildren(...(this.key ? [el('kbd', '', this.key)] : []), DO[o.do]); } this.sk.attack.b.classList.toggle('use', !!o && !this.G.fighting); this.sk.attack.b.lastChild.textContent = o ? DO[o.do] : MENU.attack; }
  // hearts came back: one flies from the hero (at, a point on the page) to its place at the top, which jumps as it fills
  gain(was, hero, at) { const list = this.heartsEl.children, first = Math.floor(was / 2), fill = () => { hero = this.G?.hero || hero; /* a door may have come between */ this.hearts(hero.hp, hero.max); for (let i = first; i < Math.ceil(hero.hp / 2); i++) list[i]?.classList.add('gain'); }, to = list[Math.min(first, list.length - 1)]?.getBoundingClientRect(); if (!to?.width) return fill();
    const f = canvas(art(HEART, H)); f.className = 'fly'; this.root.append(f); const px = (x, y, k) => `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${k})`, a = f.animate([{ transform: px(at.x, at.y, .6) }, { transform: px(at.x, at.y - 46, 1.7), offset: .35 }, { transform: px(at.x, at.y - 46, 1.7), offset: .5 }, { transform: px(to.x + to.width / 2, to.y + to.height / 2, 1) }], { duration: 950, easing: 'ease-in-out' }); a.onfinish = a.oncancel = () => { f.remove(); fill(); }; }
  place(e, p) { e.style.transform = `translate(${Math.round(p.x)}px, ${Math.round(p.y)}px) translate(-50%, -100%)`; }
  get hinting() { return this.hintEl.classList.contains('on'); }
  // tips wait for each other, and each stays long enough to read. Nobody reads them while someone talks, so that time doesn't count. passing: a remark that is dropped when a tip is up
  hint(t, passing) { if (this.hinting ? passing || this.hintEl.textContent === t || this.tips.includes(t) : false) return; if (this.hinting || this.hintGap > 0) this.tips.push(t); else this.tip(t, passing); }
  tip(t, passing) { this.hintEl.textContent = t; this.hintEl.classList.add('on'); this.passing = !!passing; this.hintT = passing || Math.max(4.5, 2 + t.length * .065); this.tell(passing ? null : t); }
  // a tip names a move, not a button: the button of that move beats while the tip is up
  tell(t) { const n = t && TELLS.find(([re]) => re.test(t))?.[1]; for (const k in this.sk) this.sk[k].b.classList.toggle('tell', k === n); }
  hintStep(dt) { if (this.line || this.root.classList.contains('carding') || (this.goalT -= dt) > 0 /* a new goal shows in the same place */) return; if (this.hinting) { if ((this.hintT -= dt) <= 0) { this.hintEl.classList.remove('on'); this.tell(null); this.hintGap = .5; } } else if ((this.hintGap -= dt) <= 0 && this.tips.length) this.tip(this.tips.shift()); }
  clearTips() { this.tips = []; this.hintEl.classList.remove('on'); this.tell(null); }
  saved() { this.savedEl.classList.remove('on'); void this.savedEl.offsetWidth; this.savedEl.classList.add('on'); }
  count(t, at) { this.countEl.classList.toggle('on', !!t); if (t) { this.countEl.textContent = t; this.countAt = at; this.countEl.classList.remove('pop'); void this.countEl.offsetWidth; this.countEl.classList.add('pop'); } }
  boss(v, who) { if (who) this.bossEl.firstChild.textContent = NAMES[who]; this.bossEl.classList.toggle('on', v !== null); this.root.classList.toggle('duel', v !== null); if (v !== null) this.bossFill.style.width = v * 100 + '%'; }
  stick() { const s = Input.stick; this.stickEl.classList.toggle('on', !!s); if (s) { this.stickEl.style.transform = `translate(${s.ox}px, ${s.oy}px)`; this.stickEl.firstChild.style.transform = `translate(${s.x * 34}px, ${-s.y * 34}px)`; } }
  // speech: say() opens a box and types it out, step() runs with the game. Quick clicks can't rush a box past before it has been seen: age, and held after the last word
  // his own face follows his cloak and his hat (actors.js)
  dressed(cloak, hat) { const k = `${cloak}/${hat}`; if (this.dress !== k) { this.dress = k; this.faces.warden = canvas(wardenFace(cloak, hat)); } }
  say(line) { if (this.hinting && !this.passing && this.hintT > 1) this.tips.unshift(this.hintEl.textContent); /* a tip that a talk cuts short comes back after it */ this.hintEl.classList.remove('on'); this.tell(null); this.hud.classList.add('talking'); this.box.classList.add('on'); this.box.classList.toggle('plain', !line.who); this.face.replaceChildren(...(line.who ? [this.faces[line.who]] : [])); this.whoEl.textContent = line.who ? NAMES[line.who] : line.title || ''; this.line = line; this.shown = 0; this.age = this.held = 0; this.full = line.t; this.type(0); this.nextEl.textContent = ''; }
  // the unwritten rest is there but unseen, so the box has its final size from the start
  type(n) { this.textEl.replaceChildren(this.full.slice(0, n), el('i', '', this.full.slice(n))); }
  hush() { this.hud.classList.remove('talking'); this.box.classList.remove('on'); this.line = null; }
  step(dt) {
    if (!this.line) return false; const n = this.full.length, tap = ['use', 'attack', 'roll', 'tap'].filter(k => Input.take(k)).length > 0; this.age += dt; if (this.shown < n) { const was = Math.floor(this.shown); this.shown = tap && this.age > .35 ? n : Math.min(n, this.shown + dt * 42); const now = Math.floor(this.shown); if (now !== was) { this.type(now); if (now % 3 === 0 && this.full[now - 1] !== ' ') this.G.sound('talk', { pitch: { keeper: .85, child: 1.5, smith: .65, warden: 1.05, boss: .5, west: 1.7, ada: 1.25, east: .6, joss: .8, hattie: 1, perrin: .7, trainer: .7, shush: 1.8, posy: 1.35, copycat: 1.1, bram: .8, choir: .5, osric: .65, sorrel: .95, goat: 1.6, wrong: 1.5, gil: 1.2, dead: .55, nan: .95, way: .7, saffi: 1.15, marlo: .85, hamish: .7, sheep: 1.7, shade: 1.5, kit: 1.3, prism: 1.6, edda: 1.1, wright: .55, aldous: .75, rafe: .6 }[this.line.who] || 1, vol: this.line.who ? .7 : .3 }); } if (now >= n) this.nextEl.textContent = '▼'; return false; }
    this.held += dt; return tap && this.held > .45;
  }
  text(t, sub, pic) { const again = this.goalLater || this.goalEl.classList.contains('new'); this.card.classList.toggle('on', !!t); this.root.classList.toggle('carding', !!t); if (again) this.pop(); if (t) this.card.replaceChildren(...(pic ? [canvas(pic)] : []), el('p', '', t), ...(sub ? [el('small', '', sub)] : [])); }
  // a scene: black bars, no hearts or buttons, and a way to skip it
  film(skip) { this.root.classList.toggle('film', !!skip); this.show(!skip); this.skipBtn?.remove(); this.skipBtn = null; if (skip) { this.skipBtn = this.button(MENU.skip, skip, 'skip'); this.skipBtn.onpointerdown = (e) => { this.skipped = e.timeStamp; }; this.root.append(this.skipBtn); } }
  button(t, f, cls) { const b = el('button', cls, t); b.type = 'button'; b.onclick = () => { this.G.sound('ui'); f(); }; return b; }
  // A key that moved the speech along must not press a button of the menu that follows it: a menu is deaf to keys for a moment,
  // a question starts with no button chosen, and a shop starts on its way out. Only the title, the journal and the end start on their first button
  open(cls, ...kids) { const kind = cls.split(' ')[0]; this.panel.className = 'panel on ' + cls; this.panel.replaceChildren(...kids); this.deaf = performance.now() + 500; document.activeElement?.blur?.(); const b = ['title', 'pause', 'end', 'dev'].includes(kind) ? this.panel.querySelector('button') : kind === 'ask' ? null : [...this.panel.children].filter(e => e.tagName === 'BUTTON').at(-1); b?.focus({ preventScroll: true }); }
  get menu() { return this.panel.classList.contains('on'); }
  // arrows, the stick or the d-pad go to the nearest button that way. press: the A button of a controller
  nav(x, y, press) { if (!this.menu) return; const all = [...this.panel.querySelectorAll('button:not(:disabled), [data-nav]')].filter(b => b.offsetParent), at = document.activeElement, i = all.indexOf(at); if (!all.length) return;
    if (press) { if (i >= 0 && performance.now() > this.deaf) at.click(); else if (i < 0) all[0].focus(); return; } if (!x && !y) return; if (i < 0) { all[0].focus(); return; }
    const mid = (b) => { const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, [ax, ay] = mid(at); let best = null, score = Infinity; for (const b of all) { if (b === at) continue; const [bx, by] = mid(b), u = (bx - ax) * x - (by - ay) * y, v = Math.abs((bx - ax) * y) + Math.abs((by - ay) * x); if (u < 4) continue; const s = u + v * 2.5; if (s < score) { score = s; best = b; } } if (best) { best.focus(); best.scrollIntoView({ block: 'nearest' }); this.G.sound('ui', { vol: .5 }); } }
  close() { this.panel.className = 'panel'; this.panel.replaceChildren(); document.activeElement?.blur?.(); }
  title(opts) { const h = el('h1', 'logo'), logo = el('img'), g = el('div', 'btns'); logo.src = './assets/logo.png'; logo.alt = TITLE; h.append(logo); g.append(...opts.map(([t, f], i) => this.button(t, f, i ? 'quiet' : ''))); this.open('title', h, el('p', '', opts.line), g, this.help(), el('small', 'version', next ? `${VERSION}, ${MENU.next}` : VERSION)); }
  help() { const flare = this.G.state.flare, d = el('div', 'help'), M = { keys: [['W A S D', MENU.move], ['Click', MENU.attack], ['Space', MENU.roll], ['F', MENU.bash], ['Q', MENU.lantern], ...(flare ? [['R', MENU.flare]] : []), ['E', MENU.act]], pad: [['Stick', MENU.move], ['X', MENU.attack], ['B', MENU.roll], ['RB', MENU.bash], ['Y', MENU.lantern], ...(flare ? [['LB', MENU.flare]] : []), ['A', MENU.act]], touch: [[MENU.drag, MENU.move], ...['attack', 'roll', 'bash', 'lantern', ...(flare ? ['flare'] : [])].map(n => [ICONS[n] ? canvas(ICONS[n]) : worn(n, this.G.state.gear), MENU[n]])] }; for (const m in M) { const r = el('div', m); for (const [k, t] of M[m]) { const s = el('span'); const c = typeof k === 'string' ? el('kbd', '', k) : k; s.append(c, ' ' + t); r.append(s); } d.append(r); } return d; }
  // everything found, for the last page of the story
  found(state) { const d = el('div', 'found'); for (const [name, all, has] of [[PLACES.cartway, FINDS, state.finds], [PLACES.cave, MEMORIES, state.memories], ...(state.wood.gate ? [[PLACES.wood, WOOD_FINDS, state.wood.finds]] : []), ...((state.wood.seed || state.wood.done) && state.wood.lamps.length > 2 ? [[PLACES.hush, HUSH_MEMORIES, state.wood.memories]] : []), ...(state.moor.found.includes('gate') ? [[PLACES.moor, MOOR_FINDS, state.moor.finds]] : []), ...(state.moor.seed && state.moor.tunnels.length || state.moor.done ? [[PLACES.stair, STAIR_MEMORIES, state.moor.memories]] : []), ...(state.mere.lamps.length ? [[PLACES.mere, MERE_FINDS, state.mere.finds]] : []), ...(state.mere.lamps.length > 2 ? [[PLACES.sumps, SUMPS_MEMORIES, state.mere.memories]] : []), ...(state.works.seed ? [[PLACES.works, WORKS_FINDS, state.works.finds]] : []), ...(state.works.doors.length > 3 ? [[PLACES.under, UNDER_MEMORIES, state.works.memories]] : [])]) { if (!has.length && !state.met) continue; const s = el('section'); s.append(el('h3', '', `${name}: ${has.length} / 3`)); for (const id in all) { const m = all[id], got = has.includes(id), r = el('div', got ? 'mem' : 'mem no'); r.append(el('strong', '', got ? m.name : MENU.unknown)); if (got) r.append(el('p', '', m.t), el('p', 'said', m.say)); s.append(r); } d.append(s); } return d; }
}
export const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
