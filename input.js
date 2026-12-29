// Keyboard and mouse, gamepad and touch, all turned into the same few things:
//   move { x, y } on the screen (y up), aim { x, y } page position of the mouse or null, and presses: attack roll lantern bash flare use menu
export const KEYS = { attack: ['KeyJ'], roll: ['Space', 'ShiftLeft', 'ShiftRight', 'KeyK'], lantern: ['KeyQ', 'KeyL'], bash: ['KeyF', 'Semicolon'], flare: ['KeyR', 'KeyH'], use: ['KeyE', 'Enter'], menu: ['Escape', 'KeyP'] };
const PAD = { attack: [2], roll: [1], lantern: [3], bash: [5, 7], flare: [4, 6], use: [0], menu: [9] };
const down = new Set(), hit = {}, held = {}, padWas = {}; let navWas = '', navT = 0;
export const Input = {
  mode: matchMedia('(hover: none) and (pointer: coarse)').matches ? 'touch' : 'keys', stick: null, aim: null, onMode: null, onGesture: null,
  // for menus: nav is { x, y } on the step a direction is pressed (and again while it is held), padUse is true on the step the controller's A goes down
  nav: null, padUse: false,
  press(n) { hit[n] = .18; }, hold(n, v) { held[n] = v; },
  // true once for a press, also if it came a moment too early
  take(n) { if (hit[n] > 0) { hit[n] = 0; return true; } return false; },
  // is this button down right now?
  down(n) { return !!held[n] || padWas[n] === true || !!KEYS[n]?.some(k => down.has(k)); },
  clear() { for (const n in hit) hit[n] = 0; for (const n in held) held[n] = false; down.clear(); this.stick = null; },
  setMode(m) { if (this.mode !== m) { this.mode = m; if (m !== 'keys') this.aim = null; this.onMode?.(m); } },
  step(dt) {
    for (const n in hit) hit[n] -= dt; this.padUse = false; let x = 0, y = 0; if (down.has('KeyW') || down.has('ArrowUp')) y++; if (down.has('KeyS') || down.has('ArrowDown')) y--; if (down.has('KeyA') || down.has('ArrowLeft')) x--; if (down.has('KeyD') || down.has('ArrowRight')) x++;
    const l = Math.hypot(x, y) || 1; x /= l; y /= l; if (this.stick) { x = this.stick.x; y = this.stick.y; }
    const p = [...(navigator.getGamepads?.() || [])].find(g => g?.connected && g.mapping === 'standard'); if (p) {
      let [a, b] = p.axes; b = -b; if (p.buttons[12]?.pressed) b = 1; if (p.buttons[13]?.pressed) b = -1; if (p.buttons[14]?.pressed) a = -1; if (p.buttons[15]?.pressed) a = 1; const m = Math.hypot(a, b); if (m > .25) { x = a / Math.max(1, m); y = b / Math.max(1, m); this.setMode('pad'); }
      for (const n in PAD) { const v = PAD[n].some(i => p.buttons[i]?.pressed); if (v && !padWas[n]) { this.setMode('pad'); this.press(n); if (n === 'use') this.padUse = true; this.onGesture?.(); } padWas[n] = v; }
    } else for (const n in padWas) padWas[n] = false; // unplugged with a button down
    const ny = this.stick ? 0 : Math.abs(y) > .6 ? Math.sign(y) : 0, nx = this.stick || ny ? 0 : Math.abs(x) > .6 ? Math.sign(x) : 0, way = nx + ',' + ny; this.nav = null; if (!nx && !ny) navWas = ''; else if (way !== navWas) { navWas = way; navT = .4; this.nav = { x: nx, y: ny }; } else if ((navT -= dt) <= 0) { navT = .16; this.nav = { x: nx, y: ny }; }
    this.move = { x, y }; if (held.attack && !(hit.attack > 0)) hit.attack = .02;
  }, move: { x: 0, y: 0 },
};
addEventListener('keydown', (e) => { if (e.metaKey || e.ctrlKey || e.altKey) return; const n = Object.keys(KEYS).find(k => KEYS[k].includes(e.code)); if (n || /^(Arrow|Key[WASD])/.test(e.code)) { if (!(e.target instanceof HTMLButtonElement && (e.code === 'Enter' || e.code === 'Space'))) e.preventDefault(); Input.setMode('keys'); } if (!e.repeat && n) Input.press(n); down.add(e.code); Input.onGesture?.(); });
addEventListener('keyup', (e) => down.delete(e.code)); addEventListener('blur', () => Input.clear()); addEventListener('contextmenu', (e) => e.preventDefault());
export function pointers(el) {
  let id = null, ox = 0, oy = 0; const R = 46; addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') Input.setMode('touch'); }, true);
  // Safari lets sound begin when a finger lifts, not when it lands. Pinching must not zoom the page
  for (const n of ['touchend', 'click', 'keydown']) addEventListener(n, () => Input.onGesture?.(), true); 
  // Safari in a browser tab zooms in on whatever is tapped twice in a row, such as a button in the workshop, and there is no way back out. So the second tap of two is taken from it, and clicks by itself.
  // On a page that is zoomed in already, two taps and a pinch may put it right
  const zoomed = () => (globalThis.visualViewport?.scale || 1) > 1.01, from = new Map(); let last = { t: -1e4, x: 0, y: 0 }; addEventListener('gesturestart', (e) => { if (!zoomed()) e.preventDefault(); }); addEventListener('dblclick', (e) => { if (!zoomed()) e.preventDefault(); });
  addEventListener('touchstart', (e) => { for (const f of e.changedTouches) from.set(f.identifier, [f.clientX, f.clientY]); }, { capture: true, passive: true }); addEventListener('touchcancel', (e) => { for (const f of e.changedTouches) from.delete(f.identifier); }, true);
  addEventListener('touchend', (e) => {
    const f = e.changedTouches[0], a = from.get(f.identifier), was = last; for (const g of e.changedTouches) from.delete(g.identifier); if (!a || Math.hypot(f.clientX - a[0], f.clientY - a[1]) > 10) return; // a drag
    last = { t: e.timeStamp, x: f.clientX, y: f.clientY }; if (last.t - was.t > 500 || Math.hypot(last.x - was.x, last.y - was.y) > 60 || !e.cancelable || zoomed()) return;
    e.preventDefault(); const b = f.target.closest?.('button') || f.target; if (b.isConnected && !b.disabled) b.click?.();
  }, { capture: true, passive: false });
  el.addEventListener('pointerdown', (e) => { Input.onGesture?.(); if (e.pointerType === 'touch') { Input.setMode('touch'); Input.press('tap'); if (id === null && e.clientX < innerWidth * .55) { id = e.pointerId; ox = e.clientX; oy = e.clientY; Input.stick = { x: 0, y: 0, ox, oy }; } } else { Input.setMode('keys'); Input.aim = { x: e.clientX, y: e.clientY }; if (e.button === 0) { Input.press('attack'); Input.hold('attack', true); } if (e.button === 2) Input.press('bash'); } });
  addEventListener('pointermove', (e) => { if (e.pointerId === id) { Input.stick ||= { x: 0, y: 0, ox, oy }; /* a scene may have let go of it while the finger stayed down */ let x = (e.clientX - ox) / R, y = -(e.clientY - oy) / R; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } Input.stick.x = l < .2 ? 0 : x; Input.stick.y = l < .2 ? 0 : y; } else if (e.pointerType === 'mouse') { if (Math.abs(e.movementX) + Math.abs(e.movementY) > 0) Input.aim = { x: e.clientX, y: e.clientY }; } });
  const up = (e) => { if (e.pointerId === id) { id = null; Input.stick = null; } if (e.pointerType !== 'touch') Input.hold('attack', false); }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
}
addEventListener('keydown', (e) => { if (KEYS.attack.includes(e.code)) Input.aim = null; }); // a blow from the keyboard goes the way he faces, not to where the mouse was left
