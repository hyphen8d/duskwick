// Every sound in the game, made on the spot with WebAudio. No sound files.
//   Sound.start()            call it from a tap, click or key press: browsers only allow sound after one
//   Sound.play('hit', { vol, pan, pitch })      the names are the keys of FX below
//   Sound.music(name | null)      fades from one to the next. The names are the keys of MUSIC below: areas use their own name, 'rival' is
//                                 the apprentices' fight and 'boss' the Dimkeeper's. A name with no music is silence
//   Sound.danger(0..1)       a heartbeat and thin high strings over the music
//   Sound.dark(0..1)         muffles the music and lets the dark breathe
//   Sound.hush(0..1)         muffles the music and every effect but the buttons and the speech. At 1 there is still something to hear
//   Sound.layers(0..3)       how much of a piece that comes in layers is there: 'wood', 'moor', 'mere' and 'dark'. At 0 there is only a faint hum. Each fades in
// Nothing here throws when there is no sound: every call is simply remembered or skipped.
const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const hz = (n) => { const m = /^([A-G])([#b]?)(\d)$/.exec(n); return 440 * 2 ** ((NOTE[m[1]] + (m[2] === '#') - (m[2] === 'b') + (+m[3] + 1) * 12 - 69) / 12); };
const rnd = (a, b) => a + Math.random() * (b - a), pick = (a) => a[Math.floor(Math.random() * a.length)], clamp = (v) => Math.min(1, Math.max(0, +v || 0));
const CAP = 24, FX_CAP = 34; // sounding voices: music waits its turn at CAP, effects may go a little over

// ---- the engine: works on a live or an offline context
export function engine(ctx) {
  const E = { voices: 0, danger: 0, track: null, layers: 0, lay: [1, 0, 0, 0] };
  const G = (v, to) => { const g = ctx.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
  const lp = (f, to) => { const b = ctx.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = f; b.connect(to); return b; };
  const out = G(1, ctx.destination), post = G(0.68, out), limit = ctx.createDynamicsCompressor(); // the compressor adds gain of its own: post takes it off again
  limit.threshold.value = -7; limit.knee.value = 2; limit.ratio.value = 20; limit.attack.value = 0.002; limit.release.value = 0.14; limit.connect(post);
  const quiet = G(1, limit), veil = lp(20000, quiet); veil.Q.value = 0; // see E.hush
  E.out = out;
  const len = Math.floor(ctx.sampleRate * 1.7), ir = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let y = 0; for (let i = 0; i < len; i++) { const k = i / len; y += ((Math.random() * 2 - 1) - y) * (0.7 - 0.55 * k); d[i] = y * (1 - k) ** 3 * Math.min(1, i / 200); } }
  const verb = ctx.createConvolver(); verb.buffer = ir; verb.connect(G(0.9, veil));
  const nz = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); { const d = nz.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const muffle = lp(15000, G(0.5, veil)); muffle.connect(G(0.2, verb));

  // one voice: fades in over a, holds h, dies away over d. Everything it made is dropped when it ends
  function voice(src, o, extra = []) {
    const { t, to, vol = 0.3, a = 0.004, h = 0, d = 0.2 } = o, g = ctx.createGain(), end = t + a + h + d;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + a); if (h) g.gain.setValueAtTime(vol, t + a + h); g.gain.exponentialRampToValueAtTime(vol * 0.001, end); g.gain.linearRampToValueAtTime(0, end + 0.01);
    let last = src; if (o.lp) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(o.lp, t); if (o.lp2) f.frequency.exponentialRampToValueAtTime(o.lp2, end); src.connect(f); last = f; extra.push(f); }
    last.connect(g); g.connect(to); to.uses = (to.uses || 0) + 1; E.voices++;
    src.onended = () => { E.voices--; for (const n of [src, g, ...extra]) try { n.disconnect(); } catch (e) {} if (!--to.uses) to.done?.(); };
    for (const x of extra) if (x.start) { x.start(t); x.stop(end + 0.02); }
    src.stop(end + 0.02); return g;
  }
  const slide = (p, o, a, b) => { p.setValueAtTime(a, o.t); if (b) p.exponentialRampToValueAtTime(b, o.t + (o.st || (o.a || 0) + (o.h || 0) + (o.d || 0.2))); };
  // tone: f to f2.  noise: a band of hiss from f to f2.  bell: a struck, slightly metallic note
  const tone = (o) => { const s = ctx.createOscillator(); s.type = o.type || 'sine'; slide(s.frequency, o, o.f, o.f2); const x = []; if (o.vib) { const l = ctx.createOscillator(), m = ctx.createGain(); l.frequency.value = o.vib[0]; m.gain.value = o.vib[1] * o.f; l.connect(m).connect(s.frequency); x.push(l, m); } s.start(o.t); voice(s, o, x); };
  const noise = (o) => { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(); s.buffer = nz; s.loop = true; f.type = o.type || 'bandpass'; f.Q.value = o.q ?? 1; slide(f.frequency, o, o.f, o.f2); s.connect(f); s.start(o.t, Math.random() * 1.9);
    const wrap = { connect: (n) => f.connect(n), stop: (t) => s.stop(t), disconnect: () => { s.disconnect(); f.disconnect(); }, set onended(fn) { s.onended = fn; } }; voice(wrap, o); };
  const bell = (o) => { const s = ctx.createOscillator(), m = ctx.createOscillator(), g = ctx.createGain(), i = o.i ?? 1.2; s.frequency.value = o.f; m.frequency.value = o.f * (o.r || 3.5); g.gain.setValueAtTime(o.f * i, o.t); g.gain.exponentialRampToValueAtTime(o.f * i * 0.01 + 0.01, o.t + (o.d || 1) * 0.5); m.connect(g).connect(s.frequency); s.start(o.t); voice(s, o, [m, g]); };
  const V = { tone, noise, bell };

  const lastAt = {};
  E.play = (name, { vol = 1, pan = 0, pitch = 1 } = {}, at = ctx.currentTime) => {
    const fx = FX[name]; if (!fx || at - (lastAt[name] ?? -9) < 0.04 || E.voices >= FX_CAP) return; lastAt[name] = at;
    const g = G(vol * (fx.vol || 1), null), nodes = [g]; let end = g; // a little chain for this one sound, gone when its last voice is
    if (pan && ctx.createStereoPanner) { end = ctx.createStereoPanner(); end.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(end); nodes.push(end); }
    end.connect(fx.clear ? limit : veil); if (fx.wet) { const w = G(fx.wet, verb); end.connect(w); nodes.push(w); }
    g.done = () => nodes.forEach(n => n.disconnect());
    fx.go(V, g, at + 0.003, pitch * (fx.vary ? rnd(1 - fx.vary, 1 + fx.vary) : 1));
  };

  // ---- music: a track is a list of steps, written a moment ahead of time
  E.music = (name, at = ctx.currentTime) => {
    const old = E.track; if (old?.name === name || (!old && !name)) return;
    if (old) { old.g.gain.cancelScheduledValues(at); old.g.gain.setValueAtTime(old.t0 + 1.5 > at ? clamp((at - old.t0) / 1.5) * old.vol : old.vol, at); old.g.gain.linearRampToValueAtTime(0, at + 1.5); let left = 3; for (const b of old.buses) { const done = () => { b.done = null; if (!--left) for (const n of [...old.buses, old.g]) n.disconnect(); }; if (b.uses) b.done = done; else done(); } }
    const def = MUSIC[name]; if (!def) { E.track = null; return; }
    const g = G(0, muffle); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(def.vol, at + 1.5);
    const bus = (p) => { if (!ctx.createStereoPanner) return G(1, g); const n = ctx.createStereoPanner(); n.pan.value = p; n.connect(g); return n; }, buses = [bus(-0.35), bus(0), bus(0.35)];
    E.track = { name, def, g, vol: def.vol, buses, t0: at, step: 0, lay: E.lay, next: at + 0.08, L: buses[0], C: buses[1], R: buses[2] };
  };
  const music = {}; for (const k in V) music[k] = (o) => { if (E.voices < CAP || o.must) V[k](o); };
  E.pump = (until) => {
    const T = E.track; if (!T) return; const late = ctx.currentTime - T.next; if (late > 0.3) T.next = ctx.currentTime + 0.05; // after a pause: go on from here, don't catch up
    while (T.next < until) { for (let i = 1; i < 4; i++) E.lay[i] += Math.max(-1, Math.min(1, ((E.layers >= i) - E.lay[i]) / T.def.len * 1.5)) * T.def.len / 1.5; T.def.at(music, T, T.step, T.next); if (E.danger > 0.04) tense(music, T, T.next); T.step++; T.next += T.def.len; }
  };
  function tense(M, T, t) { // two heartbeats a second apart or so, and a thin trembling string on the note that doesn't fit
    T.beat ??= t; T.str ??= t; const k = E.danger;
    if (T.beat < t - 1) T.beat = t; if (T.str < t - 1) T.str = t;
    if (T.beat <= t) { for (const [dt, v] of [[0, 1], [0.17, 0.65]]) M.tone({ t: t + dt, to: T.C, f: 74, f2: 40, d: 0.2, vol: 0.75 * k * v }); T.beat = t + 1.05 - 0.4 * k; }
    if (T.str <= t) { M.tone({ t, to: T.R, type: 'sawtooth', f: hz('Eb5'), vib: [6.5, 0.008], lp: 1800, a: 1, h: 1, d: 1.6, vol: 0.075 * k }); M.tone({ t, to: T.L, type: 'sawtooth', f: hz('A4'), vib: [5.2, 0.008], lp: 1500, a: 1.2, h: 0.8, d: 1.6, vol: 0.085 * k }); T.str = t + 2.6; }
  }

  E.hush = (k) => { veil.frequency.setTargetAtTime(20000 * (330 / 20000) ** k, ctx.currentTime, 0.3); quiet.gain.setTargetAtTime(1 - 0.35 * k, ctx.currentTime, 0.3); };

  // ---- the dark
  let breath = null;
  E.dark = (k) => {
    const t = ctx.currentTime; muffle.frequency.setTargetAtTime(15000 * (380 / 15000) ** k, t, 0.25);
    if (!breath && k > 0.02) { // made the first time it is needed, then left running
      breath = G(0, limit); const f = ctx.createBiquadFilter(), n = ctx.createBufferSource(), l = ctx.createOscillator(), m = G(170, f.frequency), low = lp(200, breath), sw = G(0.5, breath), m2 = G(0.28, sw.gain);
      n.buffer = nz; n.loop = true; f.type = 'bandpass'; f.Q.value = 2.2; f.frequency.value = 420; l.frequency.value = 0.21; l.connect(m); l.connect(m2); n.connect(f).connect(sw);
      for (const x of [55, 58.6]) { const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = x; o.connect(G(0.3, low)); o.start(); } n.start(); l.start();
    }
    breath?.gain.setTargetAtTime(0.11 * k, t, 0.35);
  };
  return E;
}

// ---- effects. V has tone, noise and bell; g is where the sound goes, t when it starts, p its pitch
const FX = {
  // footsteps: loose dirt crunches, grass brushes past, planks knock hollow, stone clicks
  stepDirt: { vol: 3.5, vary: 0.12, go(V, g, t, p) { V.tone({ t, to: g, f: 92 * p, f2: 50, d: 0.07, vol: 0.2 }); V.noise({ t, to: g, f: 380 * p, q: 0.8, d: 0.07, vol: 0.2 }); for (let i = 0; i < 3; i++) V.noise({ t: t + 0.012 + i * 0.022 + rnd(0, 0.012), to: g, f: rnd(900, 1700) * p, q: 2.2, a: 0.001, d: 0.02, vol: rnd(0.1, 0.2) }); } },
  stepGrass: { vol: 3.5, vary: 0.14, go(V, g, t, p) { V.noise({ t, to: g, f: 2600 * p, f2: 4200 * p, q: 0.7, a: 0.035, d: 0.09, vol: 0.085 }); V.noise({ t: t + 0.05, to: g, f: 3400 * p, q: 0.9, a: 0.02, d: 0.06, vol: 0.05 }); V.tone({ t, to: g, f: 78 * p, f2: 48, a: 0.008, d: 0.06, vol: 0.13 }); } },
  stepWood: { vol: 3.5, vary: 0.1, wet: 0.1, go(V, g, t, p) { V.tone({ t, to: g, type: 'triangle', f: 185 * p, f2: 140 * p, a: 0.002, d: 0.09, vol: 0.24 }); V.tone({ t, to: g, f: 430 * p, f2: 360 * p, a: 0.001, d: 0.045, vol: 0.1 }); V.noise({ t, to: g, f: 700 * p, q: 1.2, a: 0.001, d: 0.025, vol: 0.16 }); } },
  stepStone: { vol: 4, vary: 0.14, wet: 0.12, go(V, g, t, p) { V.noise({ t, to: g, f: 1500 * p, q: 1.6, a: 0.002, d: 0.04, vol: 0.24 }); V.tone({ t, to: g, f: 210 * p, f2: 130, d: 0.035, vol: 0.14 }); } },
  swing: { vol: 3, vary: 0.1, go(V, g, t, p) { V.noise({ t, to: g, f: 700 * p, f2: 2300 * p, q: 1.6, a: 0.05, d: 0.11, vol: 0.42 }); } },
  swing3: { vol: 1.2, vary: 0.06, go(V, g, t, p) { V.noise({ t, to: g, f: 280 * p, f2: 1300 * p, q: 1.3, a: 0.1, d: 0.2, vol: 0.55 }); V.tone({ t, to: g, f: 80 * p, f2: 130 * p, a: 0.08, d: 0.18, vol: 0.25 }); } },
  hit: { vol: 3.5, vary: 0.09, wet: 0.1, go(V, g, t, p) { V.tone({ t, to: g, type: 'triangle', f: 330 * p, f2: 70, d: 0.14, vol: 0.6 }); V.noise({ t, to: g, f: 2600 * p, f2: 700, q: 0.7, a: 0.001, d: 0.09, vol: 0.55 }); V.tone({ t, to: g, type: 'square', f: 880 * p, f2: 400, lp: 2500, d: 0.04, vol: 0.13 }); } },
  hitShroud: { vol: 2.2, vary: 0.08, wet: 0.2, go(V, g, t, p) { V.tone({ t, to: g, f: 150 * p, f2: 62, d: 0.16, vol: 0.5 }); V.noise({ t, to: g, type: 'lowpass', f: 420 * p, f2: 150, d: 0.17, vol: 0.5 }); } },
  hurt: { vol: 2.2, vary: 0.05, go(V, g, t, p) { V.tone({ t, to: g, type: 'sawtooth', f: 420 * p, f2: 130 * p, lp: 1500, d: 0.24, vol: 0.42 }); V.tone({ t, to: g, f: 160, f2: 50, d: 0.2, vol: 0.55 }); V.noise({ t, to: g, f: 1000, q: 0.6, d: 0.08, vol: 0.35 }); } },
  roll: { vol: 1.4, vary: 0.08, go(V, g, t, p) { V.noise({ t, to: g, f: 900 * p, f2: 280 * p, q: 0.9, a: 0.05, d: 0.26, vol: 0.4 }); V.tone({ t: t + 0.17, to: g, f: 110, f2: 60, d: 0.09, vol: 0.22 }); } },
  bash: { vol: 2.1, vary: 0.05, wet: 0.15, go(V, g, t, p) { V.tone({ t, to: g, f: 190 * p, f2: 48, d: 0.24, vol: 0.7 }); V.bell({ t, to: g, f: 340 * p, r: 1.47, i: 2, d: 0.35, vol: 0.28 }); V.noise({ t, to: g, f: 1500, f2: 400, q: 0.6, d: 0.11, vol: 0.5 }); } },
  // a hammer on hot metal
  anvil: { vol: 1.7, vary: 0.02, wet: 0.35, go(V, g, t, p) { V.noise({ t, to: g, f: 3800, f2: 1800, q: 0.7, a: 0.001, d: 0.05, vol: 0.4 }); V.tone({ t, to: g, f: 170 * p, f2: 70, d: 0.12, vol: 0.5 }); [[1190, 0.3, 0.7], [1905, 0.2, 0.45], [2830, 0.1, 0.25]].forEach(([f, v, d]) => V.bell({ t, to: g, f: f * p, r: 1.41, i: 0.6, d, vol: v })); } },
  stun: { vol: 1.8, wet: 0.2, go(V, g, t, p) { [1175, 1480, 1175, 1480].forEach((f, i) => V.tone({ t: t + i * 0.09, to: g, f: f * p, f2: f * p * 1.06, d: 0.13, vol: 0.22 - i * 0.035 })); } },
  plant: { vol: 1.5, wet: 0.3, go(V, g, t, p) { V.tone({ t, to: g, f: 130 * p, f2: 60, d: 0.14, vol: 0.55 }); V.noise({ t, to: g, f: 650, q: 0.7, d: 0.07, vol: 0.35 }); V.noise({ t: t + 0.07, to: g, f: 500, f2: 2600, q: 0.6, a: 0.12, d: 0.4, vol: 0.2 }); [587, 880, 1175].forEach((f, i) => V.bell({ t: t + 0.09 + i * 0.06, to: g, f: f * p, i: 0.5, d: 0.9, vol: 0.15 })); } },
  lanternOut: { vol: 2.2, wet: 0.25, go(V, g, t, p) { V.noise({ t, to: g, f: 2400, f2: 260, q: 0.7, a: 0.015, d: 0.42, vol: 0.4 }); V.tone({ t, to: g, f: 620 * p, f2: 150, d: 0.34, vol: 0.22 }); } },
  lampLit: { vol: 0.88, wet: 0.6, go(V, g, t, p) { V.tone({ t, to: g, f: 73.4 * p, a: 0.05, d: 2.2, vol: 0.3 }); [146.8, 220, 293.7, 440].forEach((f, i) => V.bell({ t: t + i * 0.07, to: g, f: f * p, r: 2.01, i: 0.9, d: 2.6 - i * 0.3, vol: 0.19 })); V.bell({ t: t + 0.32, to: g, f: 740 * p, i: 0.4, d: 1.8, vol: 0.1 }); V.noise({ t, to: g, f: 350, f2: 3000, q: 0.6, a: 0.3, d: 0.7, vol: 0.14 }); } },
  wind: { vol: 1.3, vary: 0.06, wet: 0.15, go(V, g, t, p) { V.tone({ t, to: g, type: 'sawtooth', f: 150 * p, f2: 430 * p, lp: 700, lp2: 1900, a: 0.16, d: 0.15, vol: 0.3 }); V.noise({ t, to: g, f: 1400 * p, f2: 3600 * p, q: 3, a: 0.2, d: 0.1, vol: 0.35 }); } },
  bolt: { vol: 3, vary: 0.07, wet: 0.2, go(V, g, t, p) { V.tone({ t, to: g, type: 'square', f: 760 * p, f2: 170 * p, lp: 1700, d: 0.22, vol: 0.25 }); V.noise({ t, to: g, f: 1900 * p, f2: 500, q: 1.2, d: 0.2, vol: 0.32 }); } },
  dieFoe: { vol: 1.6, vary: 0.08, wet: 0.5, go(V, g, t, p) { V.noise({ t, to: g, f: 600 * p, f2: 4200 * p, q: 1, a: 0.06, d: 0.55, vol: 0.4 }); V.tone({ t, to: g, f: 300 * p, f2: 900 * p, a: 0.04, d: 0.42, vol: 0.18 }); V.tone({ t, to: g, f: 170 * p, f2: 60, d: 0.2, vol: 0.4 }); } },
  bossRoar: { vol: 1.25, wet: 0.5, go(V, g, t, p) { V.tone({ t, to: g, type: 'sawtooth', f: 98 * p, f2: 52 * p, vib: [23, 0.13], lp: 900, lp2: 260, a: 0.12, h: 0.45, d: 0.7, vol: 0.5 }); V.tone({ t, to: g, type: 'sawtooth', f: 147 * p, f2: 69 * p, vib: [17, 0.1], lp: 1300, lp2: 300, a: 0.16, h: 0.35, d: 0.7, vol: 0.28 }); V.noise({ t, to: g, f: 700, f2: 240, q: 0.8, a: 0.14, h: 0.35, d: 0.7, vol: 0.42 }); } },
  bossSlam: { vol: 1.15, wet: 0.4, go(V, g, t, p) { V.tone({ t, to: g, f: 125 * p, f2: 30, st: 0.4, d: 0.65, vol: 0.95 }); V.noise({ t, to: g, type: 'lowpass', f: 1800, f2: 130, d: 0.5, vol: 0.6 }); V.noise({ t: t + 0.1, to: g, f: 2300, f2: 900, q: 0.7, a: 0.03, d: 0.4, vol: 0.12 }); } },
  bossSweep: { vol: 1.4, wet: 0.2, go(V, g, t, p) { V.noise({ t, to: g, f: 230 * p, f2: 1000 * p, q: 1.2, a: 0.18, d: 0.32, vol: 0.62 }); V.tone({ t, to: g, type: 'triangle', f: 70 * p, f2: 115 * p, a: 0.15, d: 0.3, vol: 0.35 }); } },
  bossFall: { vol: 1.1, wet: 0.6, go(V, g, t, p) { V.tone({ t, to: g, type: 'sawtooth', f: 110 * p, f2: 28, vib: [9, 0.07], lp: 1000, lp2: 120, a: 0.05, h: 0.5, d: 1.4, vol: 0.4 }); V.tone({ t: t + 1.1, to: g, f: 90, f2: 28, d: 0.8, vol: 0.7 }); V.noise({ t: t + 1.1, to: g, type: 'lowpass', f: 1200, f2: 100, d: 0.6, vol: 0.5 }); V.noise({ t: t + 0.6, to: g, f: 500, f2: 5000, q: 0.8, a: 0.7, d: 1.3, vol: 0.2 }); [293.7, 440, 587.3].forEach((f, i) => V.bell({ t: t + 1.6 + i * 0.16, to: g, f, r: 2.01, i: 0.6, d: 1.6, vol: 0.12 })); } },
  pickup: { vol: 1.3, vary: 0.02, wet: 0.2, go(V, g, t, p) { [784, 1175].forEach((f, i) => V.bell({ t: t + i * 0.07, to: g, f: f * p, i: 0.5, d: 0.3, vol: 0.3 })); } },
  clear: { vol: 1.1, wet: 0.35, go(V, g, t, p) { [784, 1046.5, 1318.5].forEach((f, i) => V.bell({ t: t + i * 0.09, to: g, f: f * p, i: 0.5, d: i === 2 ? 0.7 : 0.3, vol: 0.26 })); } },
  heart: { vol: 1.3, wet: 0.25, go(V, g, t, p) { [523.3, 659.3, 784].forEach((f, i) => { V.tone({ t: t + i * 0.08, to: g, type: 'triangle', f: f * p, d: 0.32, vol: 0.28 }); V.tone({ t: t + i * 0.08, to: g, f: f * 2 * p, d: 0.2, vol: 0.08 }); }); } },
  memory: { vol: 1.1, wet: 0.7, go(V, g, t, p) { ['A5', 'E5', 'F5', 'C6', 'B5', 'E5'].forEach((n, i) => V.bell({ t: t + [0, 0.24, 0.48, 0.84, 1.2, 1.62][i], to: g, f: hz(n) * p, r: 4, i: 0.7, d: 1.3, vol: 0.22 })); V.tone({ t, to: g, type: 'triangle', f: 110 * p, a: 0.5, h: 0.7, d: 1.5, vol: 0.14 }); V.tone({ t, to: g, type: 'triangle', f: 164.8 * p, a: 0.7, h: 0.5, d: 1.5, vol: 0.1 }); } },
  gate: { vol: 1.3, wet: 0.3, go(V, g, t, p) { V.noise({ t, to: g, type: 'lowpass', f: 260 * p, f2: 180, a: 0.1, h: 0.95, d: 0.35, vol: 0.5 }); for (let i = 0; i < 9; i++) V.noise({ t: t + 0.05 + i * 0.14 + rnd(0, 0.05), to: g, f: rnd(350, 900) * p, q: 2.5, a: 0.02, d: rnd(0.08, 0.16), vol: rnd(0.2, 0.4) }); V.tone({ t: t + 1.32, to: g, f: 105, f2: 42, d: 0.24, vol: 0.75 }); V.noise({ t: t + 1.32, to: g, f: 500, q: 0.7, d: 0.12, vol: 0.4 }); } },
  secret: { vol: 1.05, wet: 0.5, go(V, g, t, p) { ['D5', 'A5', 'B5', 'E6'].forEach((n, i) => { V.bell({ t: t + i * 0.13, to: g, f: hz(n) * p, i: 0.6, d: i === 3 ? 1.3 : 0.45, vol: 0.27 }); }); V.tone({ t: t + 0.39, to: g, type: 'triangle', f: hz('E5') * p, a: 0.03, d: 1, vol: 0.12 }); } },
  talk: { clear: true, vol: 1.7, vary: 0.07, go(V, g, t, p) { V.tone({ t, to: g, type: 'triangle', f: 300 * p, f2: 260 * p, a: 0.006, h: 0.015, d: 0.045, vol: 0.32 }); V.tone({ t, to: g, type: 'square', f: 600 * p, lp: 1200, a: 0.006, d: 0.03, vol: 0.05 }); } },
  ui: { clear: true, vol: 3.6, go(V, g, t, p) { V.tone({ t, to: g, type: 'triangle', f: 660 * p, f2: 880 * p, st: 0.05, d: 0.08, vol: 0.28 }); } },
  pipe: { vol: 1.3, wet: 0.6, go(V, g, t, p) { V.noise({ t, to: g, f: 900 * p, q: 1.5, a: 0.004, d: 0.09, vol: 0.4 }); V.tone({ t, to: g, type: 'triangle', f: 196 * p, a: 0.02, h: 0.25, d: 1.6, vol: 0.32 }); [392, 588, 784].forEach((f, i) => V.bell({ t: t + i * 0.012, to: g, f: f * p, r: 2.01, i: 0.5, d: 1.8 - i * 0.35, vol: 0.2 - i * 0.05 })); } },
  drum: { vol: 1.4, vary: 0.05, wet: 0.35, go(V, g, t, p) { V.tone({ t, to: g, type: 'triangle', f: 150 * p, f2: 52, st: 0.2, a: 0.002, d: 0.45, vol: 0.8 }); V.tone({ t, to: g, f: 260 * p, f2: 190, a: 0.001, d: 0.12, vol: 0.25 }); V.noise({ t, to: g, type: 'lowpass', f: 900, f2: 200, a: 0.001, d: 0.1, vol: 0.45 }); } },
  smudge: { vol: 2.2, vary: 0.12, go(V, g, t, p) { for (let i = 0; i < 5; i++) { const t1 = t + i * 0.035 + rnd(0, 0.02); V.tone({ t: t1, to: g, type: 'triangle', f: rnd(900, 1900) * p, a: 0.001, d: 0.035, vol: rnd(0.1, 0.2) }); V.noise({ t: t1, to: g, f: rnd(1800, 3200) * p, q: 3, a: 0.001, d: 0.02, vol: 0.14 }); } } },
  pop: { vol: 1.9, vary: 0.08, wet: 0.3, go(V, g, t, p) { V.tone({ t, to: g, f: 260 * p, f2: 1050 * p, st: 0.06, a: 0.002, d: 0.08, vol: 0.45 }); V.noise({ t: t + 0.045, to: g, f: 1500 * p, f2: 3800, q: 0.7, a: 0.002, d: 0.16, vol: 0.35 }); V.tone({ t: t + 0.05, to: g, type: 'triangle', f: 170 * p, f2: 70, d: 0.12, vol: 0.3 }); } },
  coins: { vol: 1.5, vary: 0.06, wet: 0.1, go(V, g, t, p) { for (let i = 0; i < 4; i++) V.bell({ t: t + i * 0.05 + rnd(0, 0.025), to: g, f: rnd(1700, 2900) * p, r: 2.76, i: 0.8, d: rnd(0.12, 0.25), vol: rnd(0.12, 0.2) }); V.noise({ t, to: g, f: 700 * p, q: 1, a: 0.01, d: 0.07, vol: 0.12 }); } },
  // walls that move: three seconds of shaking and falling dust, the wall itself, light that holds it, and a wall that bursts
  rumble: { vol: 0.65, wet: 0.2, go(V, g, t, p) { V.noise({ t, to: g, type: 'lowpass', f: 90 * p, f2: 210 * p, q: 2, a: 1.6, h: 0.9, d: 0.6, vol: 0.75 }); V.tone({ t, to: g, type: 'triangle', f: 41 * p, f2: 55 * p, vib: [11, 0.12], a: 1.4, h: 1, d: 0.6, vol: 0.4 }); for (let i = 0; i < 9; i++) V.noise({ t: t + 0.2 + i * 0.29 + rnd(0, 0.15), to: g, f: rnd(1200, 3200) * p, q: 2.5, a: 0.004, d: rnd(0.04, 0.12), vol: 0.05 + i * 0.012 }); } },
  wallMove: { vol: 1.3, vary: 0.04, wet: 0.3, go(V, g, t, p) { V.noise({ t, to: g, type: 'lowpass', f: 330 * p, f2: 210 * p, a: 0.08, h: 0.5, d: 0.2, vol: 0.6 }); for (let i = 0; i < 5; i++) V.noise({ t: t + 0.05 + i * 0.12, to: g, f: rnd(400, 800) * p, q: 2.5, a: 0.02, d: 0.1, vol: 0.25 }); V.tone({ t: t + 0.7, to: g, f: 100 * p, f2: 36, d: 0.35, vol: 0.9 }); V.noise({ t: t + 0.7, to: g, f: 420, q: 0.7, a: 0.002, d: 0.14, vol: 0.5 }); } },
  wallHeld: { vol: 1.3, wet: 0.5, go(V, g, t, p) { V.noise({ t, to: g, type: 'lowpass', f: 300, f2: 120, d: 0.3, vol: 0.4 }); ['G4', 'D5', 'G5'].forEach((n, i) => V.bell({ t: t + 0.05 + i * 0.05, to: g, f: hz(n) * p, r: 2.01, i: 0.5, d: 1.3, vol: 0.2 })); V.tone({ t, to: g, type: 'triangle', f: hz('G3') * p, a: 0.08, h: 0.3, d: 0.8, vol: 0.2 }); } },
  wallBreak: { vol: 1.2, vary: 0.04, wet: 0.4, go(V, g, t, p) { V.tone({ t, to: g, f: 150 * p, f2: 34, st: 0.3, d: 0.5, vol: 0.9 }); V.noise({ t, to: g, f: 1700 * p, f2: 300, q: 0.5, a: 0.001, d: 0.4, vol: 0.6 }); for (let i = 0; i < 8; i++) V.tone({ t: t + 0.08 + i * 0.06 + rnd(0, 0.05), to: g, type: 'triangle', f: rnd(160, 420) * p, f2: 90, d: 0.07, vol: rnd(0.12, 0.28) }); } },
  windGust: { vol: 1.3, vary: 0.08, wet: 0.3, go(V, g, t, p) { V.noise({ t, to: g, f: 280 * p, f2: 900 * p, q: 1.3, a: 0.7, h: 0.3, d: 1, vol: 0.6 }); V.noise({ t: t + 0.25, to: g, f: 1100 * p, f2: 2100 * p, q: 5, a: 0.6, h: 0.1, d: 0.8, vol: 0.18 }); V.noise({ t: t + 0.7, to: g, f: 700 * p, f2: 300 * p, q: 1, a: 0.3, h: 0.1, d: 0.9, vol: 0.3 }); } },
  // a jump through light: a breath in, then a small warm burst
  lightstep: { vol: 1.5, vary: 0.02, wet: 0.45, go(V, g, t, p) { V.noise({ t, to: g, f: 700 * p, f2: 5200 * p, q: 1.2, a: 0.1, d: 0.1, vol: 0.35 }); V.tone({ t, to: g, f: 294 * p, f2: 1175 * p, st: 0.13, a: 0.03, d: 0.16, vol: 0.3 }); [880, 1175, 1760].forEach((f, i) => V.bell({ t: t + 0.13 + i * 0.025, to: g, f: f * p, r: 2.01, i: 0.5, d: 0.6 - i * 0.12, vol: 0.2 })); V.tone({ t: t + 0.13, to: g, f: 160 * p, f2: 70, d: 0.16, vol: 0.4 }); } },
  boots: { vol: 2, vary: 0.08, wet: 0.1, go(V, g, t, p) { for (const dt of [0, 0.045]) { V.tone({ t: t + dt, to: g, f: 120 * p, f2: 55, d: 0.09, vol: 0.4 }); V.noise({ t: t + dt, to: g, f: 700 * p, q: 0.9, a: 0.002, d: 0.06, vol: 0.28 }); } } },
  creak: { vol: 1.2, vary: 0.12, wet: 0.2, go(V, g, t, p) { V.tone({ t, to: g, type: 'sawtooth', f: 210 * p, f2: 330 * p, vib: [21, 0.06], lp: 1100, a: 0.1, h: 0.08, d: 0.2, vol: 0.28 }); V.tone({ t: t + 0.26, to: g, type: 'triangle', f: 240 * p, f2: 150 * p, a: 0.002, d: 0.08, vol: 0.4 }); } },
  swoop: { vol: 1.7, vary: 0.08, wet: 0.15, go(V, g, t, p) { V.noise({ t, to: g, f: 2600 * p, f2: 700 * p, q: 1.6, a: 0.22, d: 0.25, vol: 0.45 }); V.tone({ t, to: g, f: 980 * p, f2: 330 * p, a: 0.15, d: 0.28, vol: 0.12 }); for (let i = 0; i < 5; i++) V.noise({ t: t + i * 0.07, to: g, f: 1500 * p, q: 1, a: 0.004, d: 0.04, vol: 0.2 }); } }, // with the flap of loose cloth
  sheep: { vol: 1.5, vary: 0.1, wet: 0.15, go(V, g, t, p) { V.tone({ t, to: g, type: 'sawtooth', f: 330 * p, f2: 285 * p, vib: [8.5, 0.07], lp: 1500, lp2: 800, a: 0.05, h: 0.35, d: 0.3, vol: 0.28 }); V.tone({ t, to: g, type: 'square', f: 662 * p, f2: 570 * p, vib: [8.5, 0.07], lp: 1900, a: 0.05, h: 0.3, d: 0.25, vol: 0.07 }); } },
  fogLift: { vol: 1.2, wet: 0.7, go(V, g, t, p) { V.noise({ t, to: g, f: 260 * p, f2: 1900 * p, q: 0.7, a: 1.1, h: 0.2, d: 1.5, vol: 0.4 }); ['G3', 'D4', 'G4', 'A4', 'D5'].forEach((n, i) => V.tone({ t: t + 0.25 + i * 0.2, to: g, type: 'triangle', f: hz(n) * p, a: 0.5, h: 0.3, d: 1.5, vol: 0.12 })); } },
  // water: a step in the shallows, something falling in, a room filling up and running dry
  stepWater: { vol: 2.4, vary: 0.14, wet: 0.12, go(V, g, t, p) { V.noise({ t, to: g, f: 700 * p, f2: 1500 * p, q: 1, a: 0.015, d: 0.12, vol: 0.3 }); for (let i = 0; i < 2; i++) { const f = rnd(500, 900) * p; V.tone({ t: t + 0.05 + i * 0.05, to: g, f, f2: f * 1.7, a: 0.004, d: 0.05, vol: 0.13 }); } } },
  // the Dim draws back from a light: a breath sucked in, with a low shiver under it
  shy: { vol: 1.5, vary: 0.08, wet: 0.5, go(V, g, t, p) { V.noise({ t, to: g, f: 420 * p, f2: 1700 * p, q: 1.4, a: 0.28, d: 0.22, vol: 0.3 }); V.noise({ t: t + 0.05, to: g, f: 2600 * p, f2: 900 * p, q: 2.2, a: 0.1, d: 0.5, vol: 0.12 }); V.tone({ t, to: g, f: 118 * p, f2: 62 * p, a: 0.06, d: 0.6, vol: 0.2 }); V.tone({ t: t + 0.03, to: g, f: 125 * p, f2: 58 * p, a: 0.08, d: 0.55, vol: 0.14 }); } },
  flutter: { vol: 1.5, vary: 0.12, go(V, g, t, p) { for (let i = 0; i < 9; i++) V.noise({ t: t + i * 0.052 + rnd(0, 0.012), to: g, f: (1500 + i * 130) * p, q: 0.9, a: 0.006, d: 0.03, vol: 0.26 * (1 - i / 11) }); for (let i = 0; i < 2; i++) { const f = rnd(3300, 4100) * p; V.tone({ t: t + 0.05 + i * 0.13, to: g, f, f2: f * 1.25, a: 0.006, d: 0.05, vol: 0.05 }); } } },
  plop: { vol: 1.6, vary: 0.14, wet: 0.15, go(V, g, t, p) { V.tone({ t, to: g, f: 260 * p, f2: 720 * p, a: 0.004, d: 0.09, vol: 0.32 }); V.noise({ t, to: g, f: 1500 * p, f2: 2600 * p, q: 0.9, a: 0.004, d: 0.12, vol: 0.12 }); V.tone({ t: t + 0.13, to: g, f: 480 * p, f2: 980 * p, a: 0.004, d: 0.05, vol: 0.09 }); } },
  splash: { vol: 2.3, vary: 0.1, wet: 0.2, go(V, g, t, p) { V.noise({ t, to: g, f: 900 * p, f2: 2600 * p, q: 0.6, a: 0.01, d: 0.4, vol: 0.5 }); V.tone({ t, to: g, f: 210 * p, f2: 80, d: 0.15, vol: 0.4 }); for (let i = 0; i < 6; i++) { const f = rnd(600, 1500) * p; V.tone({ t: t + 0.12 + i * 0.06 + rnd(0, 0.04), to: g, f, f2: f * 1.6, a: 0.003, d: 0.05, vol: rnd(0.06, 0.14) }); } } },
  flood: { vol: 1.2, wet: 0.25, go(V, g, t, p) { V.noise({ t, to: g, f: 260 * p, f2: 900 * p, q: 0.6, a: 0.35, h: 1, d: 0.8, vol: 0.6 }); V.noise({ t: t + 0.1, to: g, f: 1500 * p, f2: 2400 * p, q: 0.8, a: 0.5, h: 0.7, d: 0.8, vol: 0.2 }); for (let i = 0; i < 8; i++) { const f = 260 * (1 + i * 0.13) * p; V.tone({ t: t + 0.3 + i * 0.18, to: g, f, f2: f * 1.5, a: 0.01, d: 0.1, vol: 0.13 }); } } },
  drain: { vol: 1.2, wet: 0.25, go(V, g, t, p) { V.noise({ t, to: g, f: 1100 * p, f2: 240 * p, q: 0.7, a: 0.15, h: 1, d: 0.8, vol: 0.5 }); for (let i = 0; i < 12; i++) { const f = (620 - i * 34) * p * rnd(0.94, 1.06); V.tone({ t: t + 0.1 + i * 0.15 - i * i * 0.002, to: g, f, f2: f * 0.6, a: 0.012, d: 0.11, vol: 0.2 }); } V.tone({ t: t + 1.7, to: g, f: 130 * p, f2: 330 * p, vib: [13, 0.1], a: 0.05, d: 0.3, vol: 0.3 }); } },
  wheel: { vol: 1.3, vary: 0.03, wet: 0.35, go(V, g, t, p) { V.tone({ t, to: g, f: 170 * p, f2: 60, d: 0.2, vol: 0.6 }); V.bell({ t, to: g, f: 262 * p, r: 1.41, i: 2, d: 0.7, vol: 0.3 }); for (let i = 0; i < 4; i++) { const t1 = t + 0.2 + i * 0.24; V.tone({ t: t1, to: g, type: 'sawtooth', f: 160 * p, f2: 235 * p, vib: [24, 0.07], lp: 1000, a: 0.05, d: 0.14, vol: 0.16 }); V.noise({ t: t1 + 0.12, to: g, f: 1200 * p, q: 2, a: 0.001, d: 0.05, vol: 0.3 }); } } },
  shipBell: { vol: 1.4, vary: 0.01, wet: 0.45, go(V, g, t, p) { for (const [dt, v] of [[0, 1], [0.24, 0.7]]) { V.bell({ t: t + dt, to: g, f: 988 * p, r: 2.76, i: 1, d: 1.2, vol: 0.26 * v }); V.bell({ t: t + dt, to: g, f: 1482 * p, r: 1.41, i: 0.6, d: 0.6, vol: 0.1 * v }); } } },
  doorSlam: { vol: 1.5, vary: 0.05, wet: 0.35, go(V, g, t, p) { V.noise({ t, to: g, f: 500 * p, f2: 1400 * p, q: 1.2, a: 0.07, d: 0.03, vol: 0.2 }); V.tone({ t: t + 0.08, to: g, type: 'triangle', f: 150 * p, f2: 52, d: 0.25, vol: 0.9 }); V.noise({ t: t + 0.08, to: g, f: 650, f2: 250, q: 0.6, a: 0.001, d: 0.16, vol: 0.6 }); V.bell({ t: t + 0.15, to: g, f: 830 * p, r: 1.47, i: 1.6, d: 0.1, vol: 0.12 }); } },
  keys: { vol: 1.5, vary: 0.08, wet: 0.12, go(V, g, t, p) { for (let i = 0; i < 6; i++) V.bell({ t: t + i * 0.045 + rnd(0, 0.03), to: g, f: rnd(2100, 3900) * p, r: 1.83, i: 0.8, d: rnd(0.08, 0.2), vol: rnd(0.1, 0.2) }); } },
  hull: { vol: 1.8, vary: 0.06, wet: 0.2, go(V, g, t, p) { V.tone({ t, to: g, type: 'triangle', f: 235 * p, f2: 165 * p, a: 0.002, d: 0.22, vol: 0.6 }); V.tone({ t, to: g, f: 505 * p, f2: 420 * p, a: 0.001, d: 0.1, vol: 0.25 }); V.noise({ t, to: g, f: 900, q: 1, a: 0.001, d: 0.05, vol: 0.35 }); } },
  // a line of light that burns for about three seconds
  beam: { vol: 0.75, wet: 0.4, go(V, g, t, p) { V.noise({ t, to: g, f: 600 * p, f2: 4600 * p, q: 0.9, a: 0.05, d: 0.25, vol: 0.5 }); for (const [n, v] of [['D4', 0.16], ['A4', 0.13], ['F#5', 0.07]]) V.tone({ t, to: g, type: 'sawtooth', f: hz(n) * p, vib: [7, 0.006], lp: 2600, lp2: 700, a: 0.04, h: 1.2, d: 1.6, vol: v }); for (let i = 0; i < 9; i++) V.noise({ t: t + 0.2 + i * 0.3 + rnd(0, 0.15), to: g, f: rnd(2200, 4200), q: 3, a: 0.001, d: 0.04, vol: 0.2 - i * 0.015 }); } },
  // a flame pinched out, a lantern that struggles, a cold furnace waking
  snuff: { vol: 2, vary: 0.08, wet: 0.2, go(V, g, t, p) { V.noise({ t, to: g, f: 3000 * p, f2: 500 * p, q: 0.8, a: 0.008, d: 0.24, vol: 0.45 }); V.bell({ t, to: g, f: 740 * p, r: 1.47, i: 1.2, d: 0.12, vol: 0.2 }); V.tone({ t, to: g, f: 420 * p, f2: 120, d: 0.2, vol: 0.25 }); } },
  flicker: { vol: 1.6, vary: 0.06, wet: 0.25, go(V, g, t, p) { [0, 0.09, 0.24, 0.31, 0.52].forEach((dt, i) => { V.noise({ t: t + dt, to: g, f: rnd(700, 1500) * p, q: 1, a: 0.01, d: 0.07, vol: 0.4 - i * 0.05 }); V.tone({ t: t + dt, to: g, type: 'triangle', f: 294 * p * (1 - i * 0.04), a: 0.01, d: 0.09, vol: 0.2 }); }); } },
  furnace: { vol: 0.6, wet: 0.35, go(V, g, t, p) { V.noise({ t, to: g, type: 'lowpass', f: 140 * p, f2: 900 * p, a: 0.7, h: 0.6, d: 1, vol: 0.7 }); V.tone({ t, to: g, type: 'triangle', f: 55 * p, f2: 82 * p, a: 0.6, h: 0.6, d: 1, vol: 0.45 }); for (let i = 0; i < 9; i++) V.noise({ t: t + 0.5 + i * 0.15 + rnd(0, 0.1), to: g, f: rnd(1800, 3600), q: 3, a: 0.001, d: 0.04, vol: rnd(0.1, 0.25) }); } },
  glass: { vol: 1.5, vary: 0.1, wet: 0.3, go(V, g, t, p) { V.noise({ t, to: g, type: 'highpass', f: 3200, q: 0.7, a: 0.001, d: 0.1, vol: 0.3 }); for (let i = 0; i < 7; i++) V.bell({ t: t + i * 0.035 + rnd(0, 0.03), to: g, f: rnd(1500, 3800) * p, r: 1.71, i: 0.5, d: rnd(0.1, 0.35), vol: rnd(0.08, 0.2) }); V.tone({ t, to: g, type: 'triangle', f: 520 * p, f2: 260, d: 0.07, vol: 0.3 }); } },
  mirror: { vol: 1.4, vary: 0.03, wet: 0.45, go(V, g, t, p) { V.noise({ t, to: g, type: 'lowpass', f: 500, f2: 350, a: 0.05, h: 0.15, d: 0.15, vol: 0.4 }); [0, 0.07, 0.14, 0.21].forEach((dt, i) => V.bell({ t: t + 0.1 + dt, to: g, f: hz(['A5', 'D6', 'E6', 'A6'][i]) * p, r: 2.01, i: 0.3, d: 0.9, vol: 0.14 })); } },
  steal: { vol: 1.7, wet: 0.25, go(V, g, t, p) { V.noise({ t, to: g, f: 900 * p, f2: 3200 * p, q: 1.4, a: 0.1, d: 0.06, vol: 0.4 }); [784, 659, 523, 392].forEach((f, i) => V.tone({ t: t + 0.12 + i * 0.085, to: g, type: 'triangle', f: f * p, f2: f * p * 0.92, a: 0.005, d: 0.13, vol: 0.3 })); } },
  raise: { vol: 1.3, wet: 0.6, go(V, g, t, p) { V.noise({ t, to: g, f: 500, f2: 2200, q: 0.7, a: 0.12, d: 0.35, vol: 0.18 }); [293.7, 587.3, 880].forEach((f, i) => V.bell({ t: t + 0.06 + i * 0.05, to: g, f: f * p, r: 2.01, i: 0.45, d: 1.4 - i * 0.2, vol: 0.2 - i * 0.04 })); V.tone({ t, to: g, type: 'triangle', f: 146.8 * p, a: 0.1, h: 0.2, d: 0.9, vol: 0.18 }); } },
  untie: { vol: 1.7, vary: 0.04, wet: 0.3, go(V, g, t, p) { V.noise({ t, to: g, f: 1300 * p, f2: 2300 * p, q: 1.6, a: 0.08, d: 0.14, vol: 0.28 }); V.tone({ t: t + 0.18, to: g, f: 420 * p, f2: 640 * p, a: 0.003, d: 0.08, vol: 0.3 }); V.bell({ t: t + 0.2, to: g, f: 880 * p, r: 4, i: 0.4, d: 0.8, vol: 0.18 }); } },
  fall: { wet: 0.6, go(V, g, t, p) { ['A4', 'F4', 'D4', 'A3'].forEach((n, i) => V.bell({ t: t + i * 0.28, to: g, f: hz(n) * p, r: 2.01, i: 0.7, d: 1.1, vol: 0.25 })); V.tone({ t, to: g, f: 150, f2: 36, st: 1.3, d: 1.6, vol: 0.4 }); V.noise({ t, to: g, f: 1200, f2: 180, q: 0.7, a: 0.1, d: 1.4, vol: 0.2 }); } },
};

// ---- music
// The town's tune, one bar per line in eighths. The ending plays the same tune in D major
const TUNE = ['A5 . . F5 . D5 E5 .', 'G5 . . E5 . . . .', 'D5 . E5 . B4 . . D5', 'A4 . . . . . . .', 'A5 . . C6 . A5 G5 .', 'E5 . . G5 . . . .', 'B5 . A5 . G5 . D5 .', 'E5 . . D5 . . . .',
  'C6 . . B5 . A5 . E5', 'B5 . . G5 . . D5 .', 'A5 . G5 . F5 . C5 .', 'G5 . . E5 . . . .', 'F5 . G5 . A5 . . D6', 'B5 . . . A5 . G5 .', 'A5 . E5 . C5 . . .', 'D5 . . . . . . .'].map(b => b.split(' '));
const CHORD = { Dm: ['D3', 'A3', 'F4'], C: ['C3', 'G3', 'E4'], G: ['G2', 'D3', 'B3'], F: ['F2', 'C3', 'A3'], Am: ['A2', 'E3', 'C4'], D: ['D3', 'A3', 'F#4'], A: ['A2', 'E3', 'C#4'], Fsm: ['F#2', 'C#3', 'A3'], Bm: ['B2', 'F#3', 'D4'],
  Gm: ['G2', 'D3', 'Bb3'], Eb: ['Eb2', 'Bb2', 'G3'], Cm: ['C3', 'G3', 'Eb4'], Bb: ['Bb2', 'F3', 'D4'], Em: ['E2', 'B2', 'G3'], B: ['B2', 'F#3', 'D#4'], Ab: ['Ab2', 'Eb3', 'C4'], E: ['E2', 'B2', 'G#3'] };
const TOWN = 'Dm C G Dm F C G Dm Am G F C Dm G Am Dm'.split(' '), HOME = 'D A G D Fsm A G D A G Fsm A Bm G A D'.split(' ');
const major = (n) => n.replace('F', 'F#').replace('C', 'C#');
const pad = (M, T, t, ch, dur, v, bright) => ch.forEach((n, i) => { const o = { t, type: 'sawtooth', lp: bright, a: dur * 0.35, h: dur * 0.3, d: dur * 0.65, vol: v }; M.tone({ ...o, to: i % 2 ? T.L : T.R, f: hz(n) * (i % 2 ? 1.003 : 0.997) }); });
// One line per phrase of four bars, '|' between bars. The Cartway walks in six, the cellar turns in three, the apprentices hop in four
const bars = (...l) => l.join('|').split('|').map(b => b.trim().split(/\s+/)), chords = (s) => s.split(' ').map(c => CHORD[c]);
const WALK = bars('A4 . . D5 . E5 | E5 . . G5 . E5 | D5 . . . . B4 | A4 . . . . .', 'D5 . . F5 . G5 | A5 . . G5 . F5 | E5 . G5 E5 . C5 | D5 . . . . .',
  'C6 . . A5 . F5 | G5 . . E5 . C5 | B4 . D5 G5 . F5 | E5 . . D5 . .', 'A5 . . C6 . A5 | G5 . . E5 . . | E5 . D5 C5 . B4 | D5 . . . . .'), WALKS = chords('Dm C G Dm Dm F C G F C G Dm F C Am Dm');
const MILL = bars('G5 . D5 . Bb5 . | A5 . F#5 . . . | G5 . Bb5 . D6 . | C6 . Bb5 . . .', 'Eb6 . D6 . C6 . | Bb5 . G5 . . . | A5 . C6 Bb5 A5 . | F#5 . . . . .',
  'G5 . D5 . Bb5 . | A5 . F5 . . . | G5 . Eb5 . Bb5 . | G5 . . . C6 .', 'Eb6 . C6 . G5 . | Bb5 . . G5 . . | A5 . F#5 . C6 . | G5 . . . . .'), MILLS = chords('Gm D Gm Eb Cm Gm D D Gm F Eb Cm Cm Gm D Gm');
const HOP = bars('E5 . G5 F#5 E5 . B4 . | E5 . G5 F#5 E5 . . . | A5 . C6 B5 A5 . E5 . | B5 . A5 F#5 D#5 . . .', 'E5 . G5 F#5 E5 . B4 . | C5 . E5 G5 C6 . . . | C6 B5 A5 . E5 . A5 . | B5 . D#5 F#5 B5 . . .',
  'D6 . B5 . G5 . B5 . | A5 . F#5 . D5 . . . | C6 . A5 . E5 . A5 . | B5 . G5 . E5 . . .', 'E5 G5 C6 . G5 . E5 . | A5 . C6 . E6 . . . | D#6 . B5 . F#5 . D#5 . | B4 . D#5 . F#5 . . .'), HOPS = chords('Em Em Am B Em C Am B G D Am Em C Am B B');
// One tune, simple enough to hum. SONG is how it goes, NIGHT is the same shape in a minor key
const SONG = bars('C5 . A4 . C5 . . . | D5 . C5 . A4 . . . | G4 . A4 . G4 . E4 . | F4 . . . . . . .', 'C5 . A4 . C5 . . . | D5 . F5 . D5 . . . | C5 . A4 . G4 . A4 . | F4 . . . . . . .',
  'D5 . . . F5 . . . | C5 . . . A4 . . . | Bb4 . A4 . G4 . Bb4 . | C5 . . . . . . .', 'C5 . A4 . C5 . . . | D5 . F5 . D5 . . . | C5 . A4 . G4 . E4 . | F4 . . . . . . .'), SONGS = chords('F Bb C F F Bb C F Bb F Gm C F Bb C F');
const NIGHT = SONG.map(b => b.map(n => ({ F5: 'D5', D5: 'Bb4', C5: 'A4', Bb4: 'G4', A4: 'F4', G4: 'E4', F4: 'D4', E4: 'C#4' })[n] || '.')), NIGHTS = chords('Dm Gm A Dm Dm Bb A Dm Gm Dm C A Dm Gm A Dm');
// ROVE is a road tune in nine. ROAM is the same tune in a darker mode, WAYS is what is left of it in a fight, in ten
const ROVE = bars('G4 . B4 D5 . B4 D5 . . | E5 . D5 B4 . G4 B4 . . | C5 . E5 G5 . E5 D5 . C5 | A4 . B4 A4 . F#4 D4 . .', 'G4 . B4 D5 . B4 D5 . . | E5 . F#5 G5 . E5 D5 . B4 | A4 . D5 C5 . A4 F#4 . A4 | G4 . A4 G4 . . . . .',
  'G5 . D5 B4 . D5 G5 . . | A5 . F#5 D5 . F#5 A5 . . | B5 . G5 E5 . G5 B5 . A5 | G5 . E5 C5 . E5 G5 . .', 'A5 . F#5 D5 . E5 F#5 . D5 | G5 . E5 B4 . D5 E5 . . | C5 . E5 D5 . C5 A4 . F#4 | G4 . . G4 . . . . .'), ROVES = chords('G Em C D G Em D G G D Em C D Em D G');
const ROAM = ROVE.map(b => b.map(n => n.replace('F#', 'F').replace('B', 'Bb'))), ROAMS = chords('Gm C C Dm Gm C F Gm Gm Dm C C Dm C F Gm');
const WAYS = bars('G4 . . Bb4 . . D5 . Bb4 . | Eb5 . . D5 . . Bb4 . G4 . | C5 . . Eb5 . . G5 . Eb5 . | D5 . . F#5 . . A5 . . .', 'G5 . . F5 . . D5 . Bb4 . | Eb5 . . G5 . . Bb5 . G5 . | A5 . . G5 . . F#5 . D5 . | G5 . . . . . . . . .',
  'Bb5 . . A5 . . G5 . D5 . | C6 . . Bb5 . . G5 . Eb5 . | A5 . . F5 . . C5 . F5 . | Bb5 . . F5 . . D5 . . .', 'G5 . . Eb5 . . C5 . Eb5 . | Ab5 . . G5 . . Eb5 . C5 . | F#5 . . A5 . . C6 . A5 . | D5 . . . . . F#5 . A5 .'), WAYSS = chords('Gm Eb Cm D Gm Eb D Gm Gm Cm F Bb Cm Ab D D');
const held = (b, k) => { let l = 1; while (k + l < b.length && b[k + l] === '.') l++; return l; }; // steps until the next note
const sing = (M, T, t, f, h, vol, bright = 1100) => { for (const [to, c, v] of [[T.L, 0.996, 5.1], [T.R, 1.005, 5.8]]) M.tone({ t, to, type: 'sawtooth', f: f * c, vib: [v, 0.007], lp: bright, a: 0.14, h, d: 0.5, vol }); }; // two voices going "ooh"
const pluck = (M, t, to, f, vol, d = 0.7) => M.tone({ t, to, type: 'triangle', f, lp: 2400, lp2: 350, a: 0.003, d, vol });
// HAUL is a rowing tune in six, HOIST the same one with the sun out, REEL what it turns into when nobody may stop dancing
const HAUL = bars('E4 . E4 G4 . A4 | B4 . . B4 . D5 | E5 . D5 B4 . G4 | A4 . . . . .', 'E4 . E4 G4 . A4 | B4 . B4 D5 . E5 | D5 . B4 A4 . F#4 | E4 . . . . .',
  'G5 . . F#5 . E5 | D5 . B4 G4 . . | A4 . B4 C5 . E5 | D5 . . B4 . .', 'G5 . . F#5 . E5 | D5 . B4 G4 . B4 | A4 . G4 F#4 . D4 | E4 . . . . .'), HAULS = chords('Em G Em D Em G Bm Em Em G Am G Em G D Em');
const HOIST = HAUL.map(b => b.map(n => n.replace(/^([GC])(\d)/, '$1#$2'))), HOISTS = chords('E E E D E Bm Bm E E E A E E E D E');
const REEL = bars('E5 . G5 . B5 . | B5 . A5 . G5 . | A5 . C6 . A5 . | B5 . F#5 . . .', 'E5 . G5 . B5 . | C6 . B5 . G5 . | F#5 . A5 . D#5 . | E5 . . . . .',
  'G5 . B5 . D6 . | C6 . A5 . F#5 . | B5 . G5 . E5 . | A5 . E5 . C5 .', 'G5 . B5 . D6 . | C6 . G5 . E5 . | D#5 . F#5 . A5 . | B5 . . B4 . .'), REELS = chords('Em Em Am B Em C B Em G D Em Am G C B B');
// GLASS climbs where the town's tune falls. LINES are bars of three older fight pieces, squeezed into eight steps, each with what shifts it to D
const GLASS = bars('D5 . . F5 . A5 G5 . | E5 . . G5 . . . . | Bb5 . A5 . G5 . . D5 | A5 . . . . . . .', 'D5 . . F5 . A5 D6 . | C6 . . A5 . . . . | Bb5 . G5 . E5 . C#5 . | D5 . . . . . . .',
  'F5 . . A5 . C6 A5 . | G5 . . E5 . C5 . . | D5 . . G5 . Bb5 G5 . | F5 . . D5 . . . .', 'Bb4 . D5 . F5 . Bb5 . | A5 . . E5 . C5 . . | C#5 . E5 . G5 . Bb5 . | A5 . . . . . . .'), GLASSS = chords('Dm C Gm A Dm F A Dm F C Gm Dm Bb Am A A');
const LINES = [[NIGHT.slice(0, 8), NIGHTS, 2], [WAYS.slice(0, 8).map(b => [b[0], '.', '.', b[3], '.', '.', b[6], b[8]]), WAYSS, 2 ** (-5 / 12)], [REEL.slice(0, 8).map(b => [b[0], '.', '.', b[2], '.', '.', b[4], '.']), REELS, 2 ** (-2 / 12)]];
// a wooden whistle with a little breath in it, and a drum skin struck by hand
const whistle = (M, t, to, f, h, vol, d = 0.35) => { M.tone({ t, to, type: 'triangle', f, vib: [4.9, 0.006], lp: 2800, a: 0.045, h, d, vol, must: true }); M.noise({ t, to, f: f * 2, q: 4, a: 0.03, d: 0.12, vol: vol * 0.3 }); };
const skin = (M, t, to, f, vol, d = 0.16) => { M.tone({ t, to, type: 'triangle', f, f2: f * 0.5, a: 0.002, d, vol }); M.noise({ t, to, f: f * 7, q: 0.8, a: 0.001, d: 0.04, vol: vol * 0.3 }); };
// a squeezebox: two reeds a hair apart. A drop: one drip and its echo
const reed = (M, t, to, f, h, vol, lp = 1500, a = 0.06) => { for (const c of [0.997, 1.004]) M.tone({ t, to, type: 'square', f: f * c, lp, a, h, d: 0.16, vol: vol / 2, must: true }); };
const drop = (M, t, to, vol) => { const f = rnd(700, 1600); [1, 0.4, 0.16].forEach((v, i) => M.tone({ t: t + i * 0.33, to, f, f2: f * 1.55, st: 0.05, a: 0.002, d: 0.09, vol: vol * v })); };
const MUSIC = {
  town: { vol: 0.78, len: 60 / 70 / 2, at(M, T, s, t) {
    const n = Math.floor(s / 8), bar = n % 18, k = s % 8, round = Math.floor(n / 18); if (bar > 15) { if (k === 0) pad(M, T, t, CHORD.Dm, 3.4, 0.05, 500); return; } // two bars to breathe between rounds
    const ch = CHORD[TOWN[bar]], note = TUNE[bar][k];
    if (k === 0) { pad(M, T, t, ch, 3.4, 0.06, 620); M.tone({ t, to: T.C, f: hz(ch[0]), a: 0.03, d: 2.4, vol: 0.2 }); }
    if (note !== '.' && !(round % 2 && bar < 8 && k && Math.random() < 0.35)) M.bell({ t: t + rnd(0, 0.018), to: T.C, f: hz(note), r: 4, i: 0.5, d: 1.7, vol: k ? 0.24 : 0.3, must: true });
    else if (k % 2 && Math.random() < 0.38) M.bell({ t: t + rnd(0, 0.02), to: pick([T.L, T.R]), f: hz(pick(ch)) * 2, r: 4, i: 0.3, d: 1, vol: 0.09 });
  } },
  cave: { vol: 0.95, len: 0.5, at(M, T, s, t) {
    const bar = Math.floor(s / 8), k = s % 8;
    if (s % 16 === 0) { const root = ['D2', 'D2', 'C2', 'Eb2'][Math.floor(s / 16) % 4], f = hz(root); M.tone({ t, to: T.C, type: 'triangle', f, a: 2.5, h: 3.5, d: 4, vol: 0.22, must: true }); M.tone({ t, to: T.L, type: 'sawtooth', f: f * 1.503, lp: 260, a: 3, h: 3, d: 4, vol: 0.13 }); M.tone({ t, to: T.R, type: 'sawtooth', f: f * 2.006, lp: 300, a: 3, h: 3, d: 4, vol: 0.1 }); }
    if (bar % 2 === 0 && k === 0) T.phrase = pick([['D4', '', 'F4', 'E4', '', '', 'A3'], ['A4', '', '', 'G4', 'F4', '', ''], ['D4', 'A4', '', '', 'Eb4', '', 'D4'], ['F4', '', 'C4', '', '', 'D4'], ['', '', 'A3', 'C4', '', 'E4']]);
    const n = bar % 2 === 0 && T.phrase?.[k]; if (n) { const f = hz(n) * rnd(0.998, 1.002); M.tone({ t, to: pick([T.L, T.C, T.R]), type: 'triangle', f, lp: 2200, lp2: 400, a: 0.003, d: 1.5, vol: 0.25, must: true }); M.tone({ t: t + 0.37, to: T.R, type: 'triangle', f, lp: 900, d: 1, vol: 0.07 }); }
    if (Math.random() < 0.09) { const f = rnd(900, 1900), b = pick([T.L, T.R]), t1 = t + rnd(0, 0.4); [1, 0.45, 0.2].forEach((v, i) => M.tone({ t: t1 + i * 0.29, to: b, f, f2: f * 1.5, st: 0.05, a: 0.002, d: 0.09, vol: 0.13 * v })); }
  } },
  cartway: { vol: 0.62, len: 60 / 58 / 3, at(M, T, s, t) { // a plucked string that keeps walking, and a wooden flute over it. The second time round the flute sits low
    const n = Math.floor(s / 6), bar = n % 20, k = s % 6, low = Math.floor(n / 20) % 2 && bar < 8, ch = bar < 16 ? WALKS[bar] : CHORD[bar % 2 ? 'C' : 'Dm'], note = n < 2 || bar > 15 ? '.' : WALK[bar][k];
    pluck(M, t + rnd(0, 0.012), [T.C, T.L, T.R][k % 3], hz(ch[[0, 1, 2, 1, 2, 1][k]]) * (k === 3 ? 2 : 1), k ? 0.13 : 0.26, k ? 0.8 : 1.3);
    if (k % 3 === 0) M.noise({ t, to: k ? T.R : T.L, f: k ? 1500 : 900, q: 0.8, a: 0.01, d: 0.07, vol: 0.05 }); // boots on the road
    if (k === 0 && bar % 2 === 0) M.tone({ t, to: T.L, type: 'sawtooth', f: hz(ch[1]), lp: 420, a: 1.2, h: 0.7, d: 1.6, vol: 0.05 });
    if (note !== '.') { let l = 1; while (k + l < 6 && WALK[bar][k + l] === '.') l++; const f = hz(note) / (low ? 2 : 1), h = l * this.len * 0.7; M.tone({ t, to: T.C, type: 'triangle', f, vib: [4.8, 0.005], lp: 2600, a: 0.05, h, d: 0.4, vol: 0.2, must: true }); M.noise({ t, to: T.C, f: f * 2, q: 4, a: 0.03, d: 0.14, vol: 0.06 }); }
    if (bar > 15 && k === 1 && Math.random() < 0.4) { const b = pick([T.L, T.R]); for (const [i, d] of [[0, 0.16], [0.42, 0.5]]) M.tone({ t: t + i, to: b, f: 392, f2: 350, a: 0.05, h: d * 0.4, d, vol: 0.09 }); } // something in the trees
  } },
  cellar: { vol: 1.15, len: 0.31, at(M, T, s, t) { // a wound-down music box in three, over a millstone that grinds round once a bar
    const n = Math.floor(s / 6), bar = n % 20, k = s % 6, ch = bar < 16 ? MILLS[bar] : CHORD[bar % 2 ? 'D' : 'Gm'], note = n < 2 || bar > 15 ? '.' : MILL[bar][k];
    if (k === 0) { M.noise({ t, to: T.C, type: 'lowpass', f: 230, f2: 520, a: 0.55, d: 0.9, vol: 0.2 }); M.tone({ t, to: T.L, type: 'triangle', f: 190, f2: 150, a: 0.002, d: 0.08, vol: 0.12 }); pluck(M, t, T.C, hz(ch[0]), 0.34, 0.6); }
    else if (k % 2 === 0) for (const c of [1, 2]) pluck(M, t, c === 1 ? T.L : T.R, hz(ch[c]), 0.13, 0.28);
    if (note !== '.') { const f = hz(note) * rnd(0.996, 1.004); M.bell({ t: t + rnd(0, 0.025), to: T.C, f, r: 5.4, i: 0.35, d: 0.55, vol: 0.24, must: true }); if (Math.floor(n / 20) % 2) M.bell({ t: t + 0.16, to: T.R, f: f / 2, r: 5.4, i: 0.3, d: 0.4, vol: 0.09 }); }
    if (bar > 15 && k === 3 && Math.random() < 0.5) M.tone({ t, to: pick([T.L, T.R]), type: 'sawtooth', f: rnd(170, 230), f2: rnd(250, 330), vib: [19, 0.05], lp: 900, a: 0.12, d: 0.35, vol: 0.06 }); // old wood creaks
  } },
  rival: { vol: 0.72, len: 60 / 134 / 2, at(M, T, s, t) { // quick and cheeky: a hopping bass, clacking wood and a reedy little tune
    const n = Math.floor(s / 8), bar = (n - 2 + 16) % 16, k = s % 8, ch = HOPS[n < 2 ? 0 : bar], note = n < 2 ? '.' : HOP[bar][k], again = n > 17 && Math.floor((n - 2) / 16) % 2;
    if (k % 4 === 0) { M.tone({ t, to: T.C, type: 'sawtooth', f: hz(ch[k ? 1 : 0]), lp: 900, lp2: 160, d: 0.2, vol: 0.4, must: true }); M.tone({ t, to: T.C, f: 125, f2: 45, d: 0.14, vol: 0.45, must: true }); }
    else if (k % 2 === 0) { for (const c of [1, 2]) M.tone({ t, to: c === 1 ? T.L : T.R, type: 'square', f: hz(ch[c]) * 2, lp: 1100, d: 0.1, vol: 0.075 }); M.noise({ t, to: T.R, f: 1900, q: 0.8, a: 0.001, d: 0.07, vol: 0.16 }); }
    if ([1, 3, 6, 7].includes(k)) M.tone({ t, to: k % 2 ? T.L : T.R, type: 'triangle', f: k === 6 ? 620 : 830, a: 0.001, d: 0.05, vol: 0.12 });
    if (note !== '.') { const f = hz(note); M.tone({ t, to: T.C, type: 'square', f: f * 0.97, f2: f, st: 0.03, lp: 2300, lp2: 900, a: 0.006, h: 0.05, d: 0.16, vol: 0.14, must: true }); if (again) M.bell({ t, to: T.R, f: f * 2, r: 3, i: 0.3, d: 0.25, vol: 0.06 }); }
  } },
  wood: { vol: 0.8, len: 60 / 84 / 2, at(M, T, s, t) { // comes in four layers: Sound.layers()
    const k = s % 8, bar = Math.floor(s / 8), [, wind, birds, tune] = T.lay;
    if (s % 16 === 0) { M.tone({ t, to: T.C, type: 'triangle', f: hz('F2'), a: 2, h: 2, d: 2.6, vol: 0.13, must: true }); M.tone({ t, to: T.L, type: 'triangle', f: hz('C3') * 1.003, a: 2.2, h: 1.8, d: 2.6, vol: 0.08, must: true }); }
    if (wind > 0.02 && s % 4 === 0) M.noise({ t, to: s % 8 ? T.L : T.R, f: rnd(320, 520), f2: rnd(500, 950), q: 0.9, a: 1, h: 0.2, d: 1.5, vol: 0.42 * wind });
    if (birds > 0.02 && Math.random() < 0.2) { const f = rnd(1900, 3000), to = pick([T.L, T.R]), up = pick([1.25, 0.8, 1.1]); for (let i = 0, n = pick([2, 3, 4]); i < n; i++) M.tone({ t: t + i * 0.13, to, f, f2: f * up, st: 0.06, a: 0.008, d: 0.08, vol: 0.13 * birds }); }
    if (tune < 0.02) { T.from = null; return; } if (T.from == null) { if (k) return; T.from = bar; } // the tune starts from its first note
    const n = (bar - T.from) % 18, again = Math.floor((bar - T.from) / 18) % 2, ch = n < 16 ? SONGS[n] : CHORD.F, note = n < 16 ? SONG[n][k] : '.';
    if (k % 2 === 0) pluck(M, t, [T.C, T.L, T.R, T.L][k / 2], hz(ch[[0, 1, 2, 1][k / 2]]) * (k ? 2 : 1), (k ? 0.07 : 0.17) * tune, k ? 0.5 : 0.9);
    if (k === 0) pad(M, T, t, ch, 2.6, 0.024 * tune, 700);
    if (note !== '.') { const f = hz(note), h = held(SONG[n], k) * this.len * 0.7; M.tone({ t, to: T.C, type: 'triangle', f, vib: [4.9, 0.005], lp: 2600, a: 0.05, h, d: 0.4, vol: 0.14 * tune, must: true }); M.bell({ t, to: T.C, f: f * 2, r: 4, i: 0.3, d: 0.9, vol: 0.045 * tune }); if (again) sing(M, T, t, f, h, 0.03 * tune, 1500); }
  } },
  hush: { vol: 0.75, len: 0.62, at(M, T, s, t) { // almost nothing: a breath in old stone, and now and then a few voices a long way off
    const k = s % 16, part = Math.floor(s / 16) % 4;
    if (k === 0) { const f = hz(['D3', 'D3', 'Bb2', 'C3'][part]); M.tone({ t, to: T.C, type: 'triangle', f, a: 3, h: 3, d: 4.5, vol: 0.13, must: true }); M.tone({ t, to: T.L, type: 'triangle', f: f * 1.503, a: 3.6, h: 2.4, d: 4.5, vol: 0.06 }); M.noise({ t, to: T.R, f: 420, f2: 300, q: 2.5, a: 3, h: 1, d: 4, vol: 0.09 }); }
    if (part % 2 === 0 && k === 4) T.line = pick([0, 1, 5, 9, 11]); const b = part % 2 === 0 && k >= 4 && k < 12 && NIGHT[T.line], n = b?.[k - 4];
    if (n && n !== '.') sing(M, T, t, hz(n), held(b, k - 4) * this.len * 0.6, 0.06, 750);
    if (part % 2 && k > 2 && Math.random() < 0.1) { const f = hz(pick(['D4', 'A4', 'F4'])); M.bell({ t, to: pick([T.L, T.R]), f, r: 2.01, i: 0.3, d: 2.2, vol: 0.08 }); }
  } },
  oak: { vol: 0.75, len: 60 / 66 / 2, at(M, T, s, t) { // the tune as a lullaby, and something humming along
    const bar = Math.floor(s / 8) % 18, k = s % 8, ch = bar < 16 ? SONGS[bar] : CHORD.F, note = bar < 16 ? SONG[bar][k] : '.';
    if (k === 0) { pad(M, T, t, ch, 3.6, 0.05, 520); pluck(M, t, T.C, hz(ch[0]), 0.24, 1.6); } else if (k % 2 === 0) pluck(M, t, k === 4 ? T.R : T.L, hz(ch[k === 4 ? 2 : 1]) * 2, 0.08, 0.9);
    if (note !== '.') pluck(M, t + rnd(0, 0.015), T.C, hz(note), 0.27, 1.3);
    if (k === 2 && Math.random() < 0.5) { const f = rnd(190, 235); M.tone({ t, to: pick([T.L, T.R]), type: 'sawtooth', f, f2: f * rnd(0.88, 1.14), vib: [27, 0.03], lp: 800, a: 0.4, h: 0.3, d: 0.7, vol: 0.05 }); }
  } },
  choir: { vol: 0.42, len: 60 / 126 / 2, at(M, T, s, t) { // the tune turned into a strict march: stamps, a pipe organ, and voices from the second time round
    const n = Math.floor(s / 8), bar = (n + 14) % 16, k = s % 8, intro = n < 2, ch = intro ? CHORD.Dm : NIGHTS[bar], root = hz(ch[0]), round = Math.floor((n - 2) / 16), note = intro ? '.' : NIGHT[bar][k];
    if (k % 4 === 0 || (k === 6 && bar % 2)) M.tone({ t, to: T.C, type: 'triangle', f: k ? 120 : 145, f2: 45, a: 0.002, d: 0.2, vol: k ? 0.4 : 0.62, must: true });
    M.tone({ t, to: T.C, type: 'square', f: root * [1, 2, 1.5, 2, 1, 2, 1.5, 2][k] / (root > 130 ? 2 : 1), lp: k % 4 ? 520 : 850, a: 0.008, h: 0.05, d: 0.12, vol: k % 4 ? 0.13 : 0.22, must: true });
    if (k === 0) for (const c of [1, 2]) M.tone({ t, to: c === 1 ? T.L : T.R, type: 'square', f: hz(ch[c]), lp: 900, a: 0.02, h: 1.3, d: 0.4, vol: 0.05 });
    if (k % 4 === 2) M.noise({ t, to: T.R, f: 2100, q: 0.8, a: 0.001, d: 0.05, vol: 0.14 });
    if (note !== '.') { const f = hz(note), h = held(NIGHT[bar], k) * this.len * 0.7; M.tone({ t, to: T.C, type: 'square', f: f * 2, lp: 1900, a: 0.015, h, d: 0.18, vol: 0.085, must: true }); M.tone({ t, to: T.C, type: 'triangle', f, a: 0.015, h, d: 0.2, vol: 0.14, must: true }); if (round % 2) sing(M, T, t, f, h, 0.075, 1400); }
  } },
  moor: { vol: 0.72, len: 0.29, at(M, T, s, t) { // comes in layers: wind, a far bird and a hum, then a harp, then a tune that keeps losing its way, then all of it
    const k = s % 9, bar = Math.floor(s / 9), [, harp, tune, whole] = T.lay;
    if (k === 0 && bar % 2 === 0) { M.tone({ t, to: T.C, type: 'triangle', f: hz('G2'), a: 1.8, h: 1.6, d: 3, vol: 0.15, must: true }); M.tone({ t, to: T.R, type: 'triangle', f: hz('D3') * 1.002, a: 2.2, h: 1.2, d: 3, vol: 0.08 }); M.noise({ t, to: pick([T.L, T.R]), f: rnd(260, 420), f2: rnd(500, 1000), q: 1.1, a: 2, h: 0.5, d: 2.6, vol: 0.2 }); }
    if (k === 4 && bar % 4 === 3 && Math.random() < 0.7) { const to = pick([T.L, T.R]), f = rnd(1150, 1400); for (let i = 0; i < 4; i++) M.tone({ t: t + i * 0.24, to, f, f2: f * (1.18 + i * 0.05), a: 0.05, h: 0.03, d: 0.14, vol: 0.05 - i * 0.008 }); }
    if (harp < 0.02) { T.from = null; return; } if (T.from == null) { if (k) return; T.from = bar; } // starts from the first note
    const n = (bar - T.from) % 18, ch = n < 16 ? ROAMS[n] : CHORD.Gm, note = n < 16 ? ROAM[n][k] : '.', lost = n % 4 === 3 || (n % 4 === 2 && k > 5);
    if (k % 3 === 0 || (k === 4 && n % 2)) pluck(M, t + rnd(0, 0.015), [T.C, T.L, T.L, T.R, T.R, 0, T.R][k], hz(ch[[0, 0, 0, 1, 2, 0, 2][k]]) * (k === 6 ? 2 : 1), (k ? 0.13 : 0.24) * harp, 1.5);
    if (note === '.' || tune < 0.02) return; const v = lost ? whole : tune; if (v < 0.02) return; // the ends of the lines are missing until the last layer
    const f = hz(note), h = held(ROAM[n], k) * this.len * 0.75; whistle(M, t, T.C, f, h, 0.17 * v); if (!lost) M.tone({ t: t + 0.44, to: T.R, type: 'triangle', f, lp: 1100, a: 0.05, h: h * 0.5, d: 0.5, vol: 0.04 * v });
    if (whole > 0.02 && k % 3 === 0) M.tone({ t, to: T.L, type: 'sawtooth', f: hz(ch[2]), vib: [5, 0.005], lp: 1000, a: 0.15, h: 0.5, d: 0.6, vol: 0.05 * whole });
  } },
  stair: { vol: 0.85, len: 0.31, at(M, T, s, t) { // steps that climb for ever and never get any higher, and a tune that answers itself from the other side
    const k = s % 9, bar = Math.floor(s / 9), up = [0, 2, 3, 5, 7, 9, 10], i = (Math.floor(s / 3) + s % 3) % 7, part = Math.floor(bar / 4) % 4;
    for (let o = 0; o < 4; o++) { const n = up[i] + o * 12, v = Math.exp(-(((n - 21) / 9) ** 2)); if (v > 0.12) M.tone({ t, to: [T.L, T.C, T.R][s % 3], type: 'triangle', f: hz('G2') * 2 ** (n / 12), lp: 1600, lp2: 300, a: 0.003, d: 0.55, vol: 0.16 * v }); }
    if (k === 0 && bar % 2 === 0) { const f = hz(['G2', 'F2', 'C2', 'D2'][part]); M.tone({ t, to: T.C, type: 'triangle', f, a: 1.4, h: 2, d: 2.6, vol: 0.2, must: true }); M.tone({ t, to: T.L, type: 'sawtooth', f: f * 1.503, lp: 260, a: 1.8, h: 1.5, d: 2.6, vol: 0.08 }); }
    if (bar % 4 === 0 && k === 0) T.line = pick([0, 1, 5, 8, 13]); const b = bar % 4 === 0 && ROAM[T.line], n = b?.[k];
    if (n && n !== '.') [[T.L, 0, 1], [T.R, 9, 0.6], [T.L, 18, 0.3]].forEach(([to, late, v]) => M.tone({ t: t + late * this.len, to, type: 'triangle', f: hz(n), vib: [4.6, 0.006], lp: 2200 * v + 300, a: 0.04, h: 0.2, d: 0.7, vol: 0.2 * v, must: true }));
    if (k === 6 && bar % 4 === 3) M.noise({ t, to: pick([T.L, T.R]), type: 'lowpass', f: 120, f2: 190, a: 0.5, h: 0.4, d: 0.9, vol: 0.28 }); // stone shifting, far off
  } },
  fold: { vol: 0.95, len: 0.3, at(M, T, s, t) { // the road tune by a small fire, with dull little bells wandering about
    const bar = Math.floor(s / 9) % 10, k = s % 9, on = bar < 8, ch = on ? ROVES[bar] : CHORD.G, note = on ? ROVE[bar][k] : '.';
    if (k === 0) { pluck(M, t, T.C, hz(ch[0]), 0.26, 1.7); pad(M, T, t, ch, 2.7, 0.026, 520); } else if (k === 3 || k === 6) pluck(M, t, k === 3 ? T.L : T.R, hz(ch[k / 3]), 0.11, 1);
    if (note !== '.') pluck(M, t + rnd(0, 0.02), T.C, hz(note), 0.27, 1.2);
    if (Math.random() < 0.14) { const to = pick([T.L, T.R]), f = pick([620, 700, 830]) * rnd(0.99, 1.01); for (let i = 0; i < pick([1, 2, 3]); i++) M.bell({ t: t + i * 0.17 + rnd(0, 0.04), to, f, r: 1.47, i: 1.4, d: 0.22, vol: 0.055 }); }
  } },
  market: { vol: 0.7, len: 60 / 112 / 3, at(M, T, s, t) { // the whole road tune at walking pace: hand drum, strings, and a fiddle from the second time round
    const n = Math.floor(s / 9), bar = (n + 16) % 18, k = s % 9, on = bar < 16, round = Math.floor((n - 2) / 18), ch = on ? ROVES[bar] : CHORD[bar % 2 ? 'D' : 'G'], note = on ? ROVE[bar][k] : '.';
    if (k % 3 === 0) { pluck(M, t, T.C, hz(ch[k === 3 ? 1 : 0]) * (hz(ch[0]) < 90 ? 2 : 1), k ? 0.18 : 0.3, 0.45); skin(M, t, T.C, k ? 120 : 92, k ? 0.2 : 0.34); }
    else { if (k % 3 === 2) { for (const c of [1, 2]) pluck(M, t, c === 1 ? T.L : T.R, hz(ch[c]) * 2, 0.09, 0.25); skin(M, t, T.R, 190, 0.1, 0.07); } }
    if (note === '.') return; const f = hz(note), h = held(ROVE[bar], k) * this.len * 0.6;
    if (round < 0 || round % 3 !== 1) whistle(M, t, T.C, f * (bar < 8 ? 2 : 1), h, 0.13, 0.16); if (round % 3 > 0) M.tone({ t, to: T.L, type: 'sawtooth', f, vib: [5.6, 0.007], lp: 2100, a: 0.03, h, d: 0.16, vol: 0.11, must: true });
  } },
  way: { vol: 0.56, len: 60 / 142 / 2, at(M, T, s, t) { // long strides in ten: 3 + 3 + 2 + 2
    const n = Math.floor(s / 10), k = s % 10, intro = n < 2, bar = (n + 14) % 16, round = Math.floor((n - 2) / 16), ch = intro ? CHORD.Gm : WAYSS[bar], root = hz(ch[0]) / (hz(ch[0]) > 120 ? 2 : 1), big = [0, 3, 6, 8].includes(k), note = intro ? '.' : WAYS[bar][k];
    M.tone({ t, to: T.C, type: 'sawtooth', f: root * (big ? 1 : k === 9 ? 1.5 : 2), lp: big ? 750 : 420, lp2: 130, d: 0.2, vol: big ? 0.36 : 0.18, must: true });
    if (big) skin(M, t, T.C, k ? 118 : 86, k ? 0.42 : 0.7, 0.2); if (k === 5 || k === 9) M.noise({ t, to: T.R, f: 2000, q: 0.8, a: 0.001, d: 0.06, vol: 0.16 });
    if (k === 0) for (const c of [1, 2]) M.tone({ t, to: c === 1 ? T.L : T.R, type: 'sawtooth', f: hz(ch[c]), lp: 1100, a: 0.05, h: 1, d: 0.7, vol: 0.055 });
    if (round % 2 && big) M.bell({ t, to: k % 2 ? T.L : T.R, f: hz(ch[k % 3]) * 4, r: 3.5, i: 0.6, d: 0.3, vol: 0.05 });
    if (note !== '.') { const f = hz(note), h = Math.min(6, held(WAYS[bar], k)) * this.len * 0.7; M.tone({ t, to: T.C, type: 'square', f, lp: 2000, a: 0.012, h, d: 0.16, vol: 0.12, must: true }); M.tone({ t, to: T.L, type: 'sawtooth', f: f / 2, lp: 1500, a: 0.02, h, d: 0.2, vol: 0.12, must: true }); }
  } },
  mere: { vol: 0.62, len: 0.33, at(M, T, s, t) { // comes in layers: small waves and a hum, then a slow squeezebox, then a tune heard as if through water, then the tune in the open
    const k = s % 6, bar = Math.floor(s / 6), [, rock, deep, open] = T.lay;
    if (k === 0) M.noise({ t, to: bar % 2 ? T.L : T.R, f: 420, f2: rnd(700, 1100), q: 0.6, a: 0.7, h: 0.1, d: 1.3, vol: 0.13 });
    if (k === 0 && bar % 4 === 0) { M.tone({ t, to: T.C, type: 'triangle', f: hz('E2'), a: 2, h: 3.5, d: 3.5, vol: 0.18, must: true }); M.tone({ t, to: T.L, type: 'triangle', f: hz('B2') * 1.003, a: 2.4, h: 3, d: 3.5, vol: 0.08 }); }
    if (k === 2 && bar % 5 === 4) for (const [i, v] of [[0, 1], [0.9, 0.5]]) M.bell({ t: t + i, to: T.R, f: hz('B4'), r: 2.76, i: 0.7, d: 1.6, vol: 0.05 * v }); // a buoy
    if (rock < 0.02) { T.from = null; return; } if (T.from == null) { if (k) return; T.from = bar; }
    const n = (bar - T.from) % 18, ch = n < 16 ? HAULS[n] : CHORD.Em, note = n < 16 ? HAUL[n][k] : '.';
    if (k % 3 === 0) { M.tone({ t, to: T.C, type: 'triangle', f: hz(ch[0]) * (k ? 1.5 : 1), a: 0.03, d: 0.8, vol: 0.17 * rock }); for (const c of [1, 2]) reed(M, t + 0.05, c === 1 ? T.L : T.R, hz(ch[c]), 0.35, (k ? 0.045 : 0.065) * rock, 900, 0.18); }
    if (note === '.' || deep < 0.02) return; const f = hz(note), h = held(HAUL[n], k) * this.len * 0.7;
    M.tone({ t, to: T.C, type: 'triangle', f, vib: [3.2, 0.012], lp: 480 + 2400 * open, a: 0.08, h, d: 0.6, vol: 0.23 * deep, must: true });
    if (open > 0.02) reed(M, t, T.L, f, h, 0.09 * open, 1900); if (open > 0.5 && k === 3 && Math.random() < 0.06) { const g = rnd(1300, 1600); for (let i = 0; i < 3; i++) M.tone({ t: t + i * 0.22, to: T.R, f: g, f2: g * 0.72, a: 0.03, d: 0.15, vol: 0.045 }); } // a gull
  } },
  sumps: { vol: 0.7, len: 0.27, at(M, T, s, t) { // round wooden notes that go under and come up again, over water moving in the dark
    const k = s % 8, bar = Math.floor(s / 8), tide = 0.5 - 0.5 * Math.cos(s / 64 * Math.PI * 2), wet = 1 - tide, ch = [['E3', 'B3', 'D4', 'G4', 'A4'], ['E3', 'B3', 'D4', 'G4', 'B4'], ['D3', 'A3', 'C4', 'F#4', 'A4'], ['C3', 'G3', 'B3', 'E4', 'G4']][Math.floor(bar / 2) % 4];
    if (s % 16 === 0) { const f = hz(ch[0]) / 2; M.tone({ t, to: T.C, type: 'triangle', f, a: 1.4, h: 1.8, d: 2.8, vol: 0.24, must: true }); M.noise({ t, to: T.R, type: 'lowpass', f: 160 + 200 * wet, f2: 160 + 300 * wet, a: 1.4, h: 1, d: 2.2, vol: 0.1 + 0.16 * wet }); }
    const i = [0, 2, 1, 3, 2, 4, 3, 1][k]; if (k % 2 === 0 || (k + bar) % 3) M.tone({ t, to: [T.L, T.C, T.R][s % 3], f: hz(ch[i]), vib: wet > 0.6 ? [5, 0.012] : null, lp: 350 + 1900 * tide, a: 0.004 + 0.02 * wet, d: 0.55 + 0.3 * wet, vol: k ? 0.17 : 0.23 });
    if (Math.random() < 0.05 + 0.05 * tide) drop(M, t + rnd(0, 0.2), pick([T.L, T.R]), 0.1); if (wet > 0.7 && Math.random() < 0.14) { const f = rnd(170, 300); for (let j = 0; j < 3; j++) M.tone({ t: t + j * 0.08, to: pick([T.L, T.R]), f: f * (1 + j * 0.2), f2: f * (1.5 + j * 0.2), a: 0.01, d: 0.07, vol: 0.1 }); } // bubbles
  } },
  boathouse: { vol: 0.65, len: 0.36, at(M, T, s, t) { // somebody humming the rowing tune over a few plucked strings, a rope creaking, frogs
    const bar = Math.floor(s / 6) % 20, k = s % 6, ch = bar < 16 ? HAULS[bar] : CHORD.Em, note = bar < 16 ? HAUL[bar][k] : '.';
    if (k % 2 === 0) pluck(M, t + rnd(0, 0.015), [T.C, 0, T.L, 0, T.R][k], hz(ch[k / 2]) * (k === 4 ? 1 : 2), k ? 0.12 : 0.2, 1.4);
    if (note !== '.') { const f = hz(note), h = held(HAUL[bar], k) * this.len * 0.75; M.tone({ t, to: T.C, f, vib: [4.4, 0.009], a: 0.1, h, d: 0.4, vol: 0.15, must: true }); M.tone({ t, to: T.C, type: 'triangle', f: f / 2, vib: [4.4, 0.009], lp: 700, a: 0.12, h, d: 0.4, vol: 0.13, must: true }); }
    if (k === 0 && bar % 3 === 2) M.tone({ t, to: T.L, type: 'sawtooth', f: 175, f2: 205, vib: [16, 0.05], lp: 700, a: 0.25, h: 0.1, d: 0.4, vol: 0.04 });
    if (k === 4 && Math.random() < 0.3) for (let i = 0; i < 2; i++) M.tone({ t: t + i * 0.2, to: T.R, type: 'square', f: 145, f2: 190, vib: [34, 0.12], lp: 900, a: 0.02, h: 0.05, d: 0.06, vol: 0.05 });
  } },
  harbour: { vol: 0.62, len: 60 / 96 / 3, at(M, T, s, t) { // the rowing tune with the sun out: squeezebox, stamping, everyone joining in on the second half
    const n = Math.floor(s / 6), bar = (n + 16) % 18, k = s % 6, on = bar < 16, round = Math.floor((n - 2) / 18), ch = on ? HOISTS[bar] : CHORD.E, note = on ? HOIST[bar][k] : '.';
    if (k === 0) { skin(M, t, T.C, 95, 0.36); M.tone({ t, to: T.C, type: 'triangle', f: hz(ch[0]), a: 0.01, d: 0.6, vol: 0.32 }); } if (k === 3) { skin(M, t, T.R, 185, 0.2, 0.1); M.noise({ t, to: T.L, f: 1500, q: 0.9, a: 0.001, d: 0.07, vol: 0.15 }); M.tone({ t, to: T.C, type: 'triangle', f: hz(ch[1]), a: 0.01, d: 0.4, vol: 0.2 }); }
    if (k === 2 || k === 3 || k === 5) for (const c of [1, 2]) M.tone({ t, to: c === 1 ? T.L : T.R, type: 'square', f: hz(ch[c]) * 2, lp: 1400, a: 0.012, h: 0.03, d: 0.14, vol: 0.045 });
    if (note !== '.') { const f = hz(note), h = held(HOIST[bar], k) * this.len * 0.65; reed(M, t, T.C, f * 2, h, 0.13, 2600, 0.02); M.tone({ t, to: T.C, type: 'triangle', f, a: 0.02, h, d: 0.2, vol: 0.12, must: true }); if (bar > 7 && round >= 0) sing(M, T, t, f, h, 0.05, 1300); }
    if (bar > 11 && k === 1 && Math.random() < 0.12) { const f = rnd(1300, 1600), to = pick([T.L, T.R]); for (let i = 0; i < 3; i++) M.tone({ t: t + i * 0.2, to, f, f2: f * 0.72, a: 0.03, d: 0.14, vol: 0.05 }); }
  } },
  inn: { vol: 0.5, len: 60 / 184 / 2, at(M, T, s, t) { // a waltz that is far too cheerful and will not let go
    const n = Math.floor(s / 6), k = s % 6, intro = n < 4, bar = (n + 12) % 16, round = Math.floor((n - 4) / 16), ch = intro ? CHORD.Em : REELS[bar], note = intro ? '.' : REEL[bar][k], low = hz(ch[bar % 2 ? 1 : 0]);
    if (k === 0) { M.tone({ t, to: T.C, type: 'sawtooth', f: low / (low > 125 ? 2 : 1), lp: 800, lp2: 150, a: 0.004, d: 0.32, vol: 0.5, must: true }); skin(M, t, T.C, 100, 0.7, 0.2); }
    else if (k % 2 === 0) { for (const c of [1, 2]) reed(M, t, c === 1 ? T.L : T.R, hz(ch[c]) * 2, 0.04, 0.11, 1500, 0.01); M.noise({ t, to: T.R, f: 1700, q: 0.8, a: 0.001, d: 0.06, vol: 0.17 }); }
    if (note !== '.') { const f = hz(note), h = held(REEL[bar], k) * this.len * 0.7; reed(M, t, T.C, f, h, 0.2, 2300, 0.012); if (round % 2) M.bell({ t, to: T.L, f: f * 2, r: 4, i: 0.4, d: 0.35, vol: 0.06 }); if (round % 4 > 1) M.tone({ t, to: T.R, type: 'sawtooth', f: f / 2, vib: [6, 0.012], lp: 1400, a: 0.03, h, d: 0.2, vol: 0.12 }); }
    if (bar % 8 === 7 && k === 2) M.tone({ t, to: T.R, type: 'sawtooth', f: hz('B3'), f2: hz('E5'), st: 0.55, vib: [7, 0.02], lp: 1500, a: 0.05, h: 0.3, d: 0.25, vol: 0.12 }); // a slide up, like a laugh
    if (k === 0 && bar % 4 === 3) M.bell({ t, to: T.L, f: hz('B4'), r: 2.76, i: 1, d: 0.9, vol: 0.12 });
  } },
  works: { vol: 0.8, len: 0.34, at(M, T, s, t) { // cold glass being rung, over a machine that still ticks and sometimes forgets to
    const k = s % 8, bar = Math.floor(s / 8) % 20, on = bar < 16, ch = on ? GLASSS[bar] : CHORD.Dm, note = on ? GLASS[bar][k] : '.';
    if (k === 0) { M.tone({ t, to: T.C, type: 'triangle', f: hz(ch[0]) / (hz(ch[0]) > 105 ? 2 : 1), a: 0.7, h: 1, d: 2, vol: 0.2, must: true }); M.tone({ t, to: bar % 2 ? T.L : T.R, type: 'sawtooth', f: hz(ch[1]), lp: 420, a: 0.9, h: 0.6, d: 1.8, vol: 0.06 }); }
    if (k % 2 === 0 && Math.random() < 0.85) { M.tone({ t, to: k % 4 ? T.R : T.L, type: 'triangle', f: k % 4 ? 1240 : 930, a: 0.001, d: 0.035, vol: 0.09 }); if (k === 0) M.noise({ t, to: T.L, f: 600, q: 2, a: 0.002, d: 0.09, vol: 0.13 }); }
    if (note !== '.') { const f = hz(note); M.bell({ t: t + rnd(0, 0.02), to: T.C, f, r: 2.003, i: 0.22, a: 0.012, d: 2.1, vol: 0.2, must: true }); M.tone({ t: t + 0.02, to: T.R, f: f * 2.004, a: 0.05, d: 1.3, vol: 0.03 }); }
    if (bar > 15 && k === 3 && Math.random() < 0.6) M.bell({ t, to: T.R, f: rnd(300, 480), r: 1.41, i: 1.5, d: 1.8, vol: 0.06 }); // iron, somewhere behind the wall
  } },
  cooling: { vol: 0.72, len: 0.4, at(M, T, s, t) { // someone on his rounds: slow steps, a staff on stone, and the town's tune half remembered under his breath
    const k = s % 8, n = Math.floor(s / 8), bar = n % 12, ch = CHORD[bar < 8 ? TOWN[bar] : 'Dm'], b = bar < 8 && TUNE[bar], note = b ? b[k] : '.';
    if (k % 2 === 0) M.noise({ t, to: k % 4 ? T.R : T.L, f: k % 4 ? 760 : 640, q: 1.1, a: 0.004, d: 0.08, vol: 0.16 }); if (k === 0) { M.tone({ t, to: T.C, type: 'triangle', f: 330, f2: 250, a: 0.001, d: 0.07, vol: 0.13 }); pad(M, T, t, ch, 3.1, 0.035, 480); }
    if (note !== '.' && !(bar % 4 === 3 && k > 2)) { const f = hz(note) / 2, h = held(b, k) * this.len * 0.6; M.tone({ t: t + rnd(0, 0.04), to: T.C, f, vib: [4.2, 0.011], a: 0.12, h, d: 0.4, vol: 0.19, must: true }); M.tone({ t, to: T.C, type: 'triangle', f: f / 2, vib: [4.2, 0.011], lp: 600, a: 0.14, h, d: 0.4, vol: 0.14 }); }
    if (Math.random() < 0.05) drop(M, t, pick([T.L, T.R]), 0.07);
  } },
  under: { vol: 0.78, len: 0.36, at(M, T, s, t) { // the town's tune far down. Its notes go out one after another, until something is lit and it can start again
    const k = s % 8, n = Math.floor(s / 8), bar = n % 8, gone = bar / 8, note = TUNE[(Math.floor(n / 8) % 2) * 8 + bar][k], root = hz(['D2', 'C2', 'G2', 'D2', 'F2', 'C2', 'A2', 'A2'][bar]);
    if (k === 0) { M.tone({ t, to: T.C, type: 'triangle', f: root, a: 0.8, h: 1.1, d: 1.9, vol: 0.26, must: true }); M.tone({ t, to: T.L, type: 'sawtooth', f: root * 1.503, lp: 240 + 200 * (1 - gone), a: 1, h: 0.8, d: 1.8, vol: 0.13 }); }
    if (k === 0 || k === 1) M.tone({ t, to: T.C, f: 78, f2: 42, a: 0.004, d: 0.2, vol: (k ? 0.22 : 0.34) * (0.5 + gone) }); // a slow heart, louder as it gets darker
    if (k === 0 && bar === 0) { M.noise({ t, to: T.R, f: 500, f2: 2600, q: 0.7, a: 0.25, d: 0.6, vol: 0.12 }); ['D4', 'A4', 'D5'].forEach((x, i) => M.bell({ t: t + 0.1 + i * 0.09, to: T.R, f: hz(x), r: 2.01, i: 0.5, d: 1.9, vol: 0.12 })); }
    if (note !== '.' && Math.random() > gone * 0.9) { const f = hz(note) / 2, out = Math.random() < gone; M.tone({ t, to: pick([T.L, T.C, T.R]), type: 'triangle', f, f2: out ? f * 0.84 : f, lp: 2000, lp2: 300, a: 0.004, d: out ? 0.5 : 1.7, vol: 0.27, must: true }); if (out) M.noise({ t: t + 0.4, to: T.R, f: 2600, f2: 700, q: 0.8, a: 0.01, d: 0.25, vol: 0.05 }); }
  } },
  wright: { vol: 0.5, len: 60 / 140 / 2, at(M, T, s, t) { // sixteen bars of its own, then eight borrowed from an older fight, in turn
    const n = Math.floor(s / 8), k = s % 8, intro = n < 2, at = (n + 22) % 24, turn = Math.floor((n - 2) / 24) % 4, old = !intro && at > 15, L = old && turn ? LINES[turn - 1] : null, shift = L && turn > 1 ? L[2] : 1;
    const ch = intro ? CHORD.Dm : L ? L[1][at - 16] : old ? CHORD[at % 4 === 3 ? 'A' : 'Dm'] : GLASSS[at], note = intro ? '.' : L ? L[0][at - 16][k] : old ? ['D5', 'A5', 'Eb5', 'A5', 'D5', 'F5', 'C#5', 'A4'][k] : GLASS[at][k], raw = hz(ch[0]) * shift, root = raw / (raw > 120 ? 2 : 1);
    M.tone({ t, to: T.C, type: 'sawtooth', f: root * (k === 3 || k === 7 ? 1.5 : k % 4 === 2 ? 2 : 1), lp: k % 4 ? 480 : 850, lp2: 130, d: 0.18, vol: k % 4 ? 0.24 : 0.42, must: true });
    if (k % 4 === 0 || k === 3) skin(M, t, T.C, k ? 118 : 84, k === 3 ? 0.35 : 0.72, 0.19); if (k % 4 === 2) M.noise({ t, to: T.R, f: 1900, q: 0.7, a: 0.001, d: 0.08, vol: 0.2 });
    if (k === 0) for (const c of [1, 2]) M.tone({ t, to: c === 1 ? T.L : T.R, type: 'sawtooth', f: hz(ch[c]) * shift, vib: [5, 0.005], lp: 1200, a: 0.04, h: 0.9, d: 0.7, vol: 0.06 });
    if (!old && k % 2) M.bell({ t, to: k % 4 === 1 ? T.L : T.R, f: hz(ch[(k - 1) / 2 % 3]) * 4, r: 2.003, i: 0.4, d: 0.3, vol: 0.06 });
    if (note !== '.') { const f = hz(note) * (L ? L[2] : 1), h = (L || !old ? held(L ? L[0][at - 16] : GLASS[at], k) : 0.8) * this.len * 0.65; M.tone({ t, to: T.C, type: 'square', f, lp: 2200, a: 0.012, h, d: 0.17, vol: 0.13, must: true }); if (!old) M.bell({ t, to: T.L, f, r: 2.003, i: 0.8, d: 0.6, vol: 0.12 }); else M.tone({ t, to: T.L, type: 'sawtooth', f: f / 2, lp: 1500, a: 0.02, h, d: 0.2, vol: 0.12 }); }
  } },
  dark: { vol: 0.95, len: 0.3, at(M, T, s, t) { // comes in layers: a breath, then single notes, then a tune being hummed, then warmth under it
    const k = s % 8, bar = Math.floor(s / 8), [, spark, hum, warm] = T.lay;
    if (k === 0 && bar % 2 === 0) { M.tone({ t, to: T.C, type: 'triangle', f: hz('D2'), a: 1.4, h: 1.6, d: 2.6, vol: 0.13, must: true }); M.noise({ t, to: T.L, f: 380, f2: 300, q: 2, a: 1.6, h: 0.6, d: 2.2, vol: 0.07 }); }
    if (spark < 0.02) { T.from = null; return; } if (T.from == null) { if (k % 4) return; T.from = s; } // these few seconds matter: it doesn't wait for a whole bar
    const n = s - T.from, j = n % 8, b = Math.floor(n / 8) % 16, ch = CHORD[HOME[b]], note = TUNE[b][j];
    if (j === 0) { if (warm > 0.02) pad(M, T, t, ch, 3, 0.05 * warm, 900); if (hum > 0.02) M.tone({ t, to: T.C, type: 'triangle', f: hz(ch[0]), a: 0.15, d: 2, vol: 0.16 * hum }); }
    if (note === '.') return; const f = hz(major(note)), h = held(TUNE[b], j) * this.len * 0.65;
    if (j === 0 || hum > 0.02) M.bell({ t, to: T.C, f, r: 4, i: 0.4, d: 1.9, vol: 0.2 * spark, must: true }); if (hum > 0.02) sing(M, T, t, f / 2, h, 0.06 * hum + 0.03 * warm, 900);
  } },
  together: { vol: 0.56, len: 60 / 126 / 2, at(M, T, s, t) { // the town's tune in its bright mode, at a run: drums, strings, and everybody singing from the second half on
    const n = Math.floor(s / 8), bar = n % 16, k = s % 8, ch = CHORD[HOME[bar]], root = hz(ch[0]) / (hz(ch[0]) > 120 ? 2 : 1), note = TUNE[bar][k], all = n > 7;
    M.tone({ t, to: T.C, type: 'sawtooth', f: root * (k % 4 === 3 ? 1.5 : k % 2 ? 2 : 1), lp: k % 4 ? 500 : 850, lp2: 150, d: 0.19, vol: k % 4 ? 0.22 : 0.38, must: true });
    if (k % 4 === 0 || k === 6) skin(M, t, T.C, k ? 120 : 88, k === 6 ? 0.32 : 0.62, 0.18); if (k % 4 === 2) { M.noise({ t, to: T.L, f: 1500, q: 0.8, a: 0.001, d: 0.08, vol: 0.18 }); M.noise({ t: t + 0.012, to: T.R, f: 1800, q: 0.8, a: 0.001, d: 0.07, vol: 0.14 }); }
    if (k % 2 === 1) pluck(M, t, k % 4 === 1 ? T.L : T.R, hz(ch[k % 4 === 1 ? 1 : 2]) * 2, 0.12, 0.3); if (k === 0) pad(M, T, t, ch, 1.7, 0.045, 1200);
    if (note !== '.') { const f = hz(major(note)), h = held(TUNE[bar], k) * this.len * 0.7; M.bell({ t, to: T.C, f, r: 4, i: 0.6, d: 0.9, vol: 0.2, must: true }); M.tone({ t, to: T.L, type: 'sawtooth', f: f / 2, vib: [5.5, 0.006], lp: 2000, a: 0.03, h, d: 0.2, vol: 0.13, must: true }); if (all) sing(M, T, t, f / 2, h, 0.085, 1700); }
  } },
  night: { vol: 0.72, len: 0.262, at(M, T, s, t) { // a party that goes round: the town's tune, then the forest's, the road's and the harbour's, each its own way
    let i = 0, k = s % 527; const parts = [[TUNE, HOME, 8, 1], [SONG, SONGS, 8, 2], [ROVE, ROVES, 9, 2], [HOIST, HOISTS, 6, 2]]; while (k >= parts[i][2] * 17) k -= parts[i++][2] * 17; // sixteen bars and one to turn round in
    const [tune, chs, len, up] = parts[i], bar = Math.floor(k / len), j = k % len, on = bar < 16, c0 = chs[on ? bar : 15], ch = CHORD[c0] || c0, note = on ? tune[bar][j] : '.', beat = len === 8 ? 4 : 3, half = bar > 7;
    if (j === 0) { M.tone({ t, to: T.C, type: 'triangle', f: hz(ch[0]), a: 0.01, d: 1, vol: 0.32 }); skin(M, t, T.C, 92, 0.3); pad(M, T, t, ch, len * this.len, 0.022, 900); } else if (j % beat === 0) { skin(M, t, T.R, 170, 0.17, 0.1); M.tone({ t, to: T.C, type: 'triangle', f: hz(ch[1]), a: 0.01, d: 0.5, vol: 0.2 }); }
    if (j % beat === beat - 2 || (beat === 3 && j % 3 === 2)) for (const c of [1, 2]) pluck(M, t, c === 1 ? T.L : T.R, hz(ch[c]) * 2, 0.11, 0.35);
    if (half && j % beat === (beat === 4 ? 2 : 0) && j) for (let q = 0; q < 3; q++) M.noise({ t: t + rnd(0, 0.025), to: pick([T.L, T.R]), f: rnd(1200, 2000), q: 1, a: 0.001, d: 0.06, vol: 0.09 }); // clapping along
    if (note === '.') return; const f = hz(i ? note : major(note)), h = held(tune[bar], j) * this.len * 0.65;
    if (i === 0) { M.bell({ t, to: T.C, f, r: 4, i: 0.5, d: 1.2, vol: 0.22, must: true }); M.tone({ t, to: T.L, type: 'sawtooth', f: f / 2, vib: [5.6, 0.007], lp: 1900, a: 0.03, h, d: 0.2, vol: 0.1, must: true }); } else if (i === 1) { whistle(M, t, T.C, f * up, h, 0.13, 0.25); M.bell({ t, to: T.R, f, r: 4, i: 0.4, d: 0.9, vol: 0.13 }); }
    else if (i === 2) { M.tone({ t, to: T.L, type: 'sawtooth', f, vib: [5.6, 0.007], lp: 2200, a: 0.03, h, d: 0.17, vol: 0.13, must: true }); if (half) whistle(M, t, T.C, f, h, 0.1, 0.2); } else reed(M, t, T.C, f * up, h, 0.14, 2500, 0.02); if (half) sing(M, T, t, i ? f : f / 2, h, 0.045, 1300);
  } },
  boss: { vol: 0.72, len: 60 / 118 / 2, at(M, T, s, t) { // 7/8, felt as 2 + 2 + 3
    const bar = Math.floor(s / 7), k = s % 7, root = hz(['D2', 'D2', 'Bb1', 'C2', 'D2', 'D2', 'Eb2', 'A1'][Math.floor(bar / 2) % 8]), big = k === 0 || k === 2 || k === 4, part = bar % 32;
    M.tone({ t, to: T.C, type: 'sawtooth', f: root * (k === 6 ? 2 : k === 3 ? 1.5 : 1), lp: big ? 700 : 380, lp2: 120, d: 0.21, vol: big ? 0.42 : 0.25, must: true });
    if (big) M.tone({ t, to: T.C, f: k ? 105 : 130, f2: 40, d: 0.17, vol: k ? 0.36 : 0.6, must: true });
    if (k === 4 || k === 6) M.noise({ t, to: T.R, f: 1800, q: 0.7, d: k === 4 ? 0.12 : 0.05, vol: k === 4 ? 0.22 : 0.11 });
    if (part >= 4) { const f = hz(['D5', 'A5', 'Eb5', 'A5', 'D5', 'F5', 'C#5'][k]); M.bell({ t, to: k % 2 ? T.L : T.R, f: Math.floor(bar / 2) % 8 === 6 && k === 0 ? hz('Eb5') : f, r: 3.5, i: 0.7, d: 0.4, vol: big ? 0.15 : 0.09 }); }
    if (part >= 16 && k === 0 && bar % 2 === 0) { const f = root * 4; M.tone({ t, to: T.L, type: 'sawtooth', f, vib: [5.5, 0.006], lp: 1300, a: 0.12, h: 1.3, d: 1.6, vol: 0.13 }); M.tone({ t, to: T.R, type: 'sawtooth', f: f * (bar % 4 ? 1.4142 : 1.5), lp: 1100, a: 0.2, h: 1.2, d: 1.6, vol: 0.1 }); }
  } },
  ending: { vol: 0.72, len: 60 / 76 / 2, at(M, T, s, t) {
    const bar = Math.floor(s / 8) % 16, k = s % 8, ch = CHORD[HOME[bar]], note = TUNE[bar][k], half = Math.floor(s / 64) > 0;
    if (k === 0) { pad(M, T, t, ch, 3.2, 0.075, 1000); M.tone({ t, to: T.C, type: 'triangle', f: hz(ch[0]) / (hz(ch[0]) > 120 ? 2 : 1), a: 0.03, d: 2.6, vol: 0.28 }); }
    if (note !== '.') { const f = hz(major(note)); M.bell({ t, to: T.C, f, r: 4, i: 0.5, d: 1.8, vol: 0.27, must: true }); if (half) M.tone({ t, to: T.L, type: 'triangle', f: f / 2, vib: [5, 0.005], a: 0.06, h: 0.25, d: 0.7, vol: 0.13 }); }
    if (k % 2 || half) M.bell({ t, to: k % 4 < 2 ? T.L : T.R, f: hz(ch[[0, 1, 2, 1, 2, 1, 2, 1][k]]) * 2, r: 3, i: 0.25, d: 0.7, vol: 0.08 });
  } },
};
export const NAMES = { fx: Object.keys(FX), music: Object.keys(MUSIC) };

// ---- what the game talks to
const AHEAD = 0.3; let ctx = null, E = null, want = null, muted = false, paused = false, dark = 0, danger = 0, hush = 0, layers = 0, off = 0, hurt = false, born = 0, still = 0, clock = -1;
const safe = (f) => { try { return f(); } catch (e) { console.warn('audio.js:', e); } };
const level = () => { const g = E.out.gain, t = ctx.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(muted || paused ? 0 : 1, t, 0.06); };
// A timer, a call or a switch to another app takes the sound away from the page on an iPhone. The context it hands back may stay silent for good, even one that says it is running,
// so after any of these it is marked as hurt, and the next touch makes a new one that goes on with the same music
const Ctx = globalThis.AudioContext || globalThis.webkitAudioContext, session = globalThis.navigator?.audioSession, hurts = () => { if (ctx) hurt = true; };
const wake = () => { if (ctx && ctx.state !== 'running' && !paused) ctx.resume?.()?.catch?.(() => {}); };
function open() {
  const old = ctx, c = new Ctx({ latencyHint: 'interactive' }); E = engine(c); ctx = c; if (old) { old.onstatechange = null; safe(() => old.close?.()?.catch?.(() => {})); } hurt = false; still = 0; clock = -1; born = performance.now();
  c.onstatechange = () => { if (c === ctx && c.state === 'interrupted') hurts(); };
  E.danger = danger; if (muted) E.out.gain.value = 0; E.layers = layers; if (dark) E.dark(dark); if (hush) E.hush(hush); if (want) E.music(want);
}
function tick() { // the clock of a healthy context moves on between any two of these
  if (paused || !ctx) { still = 0; return; } const on = ctx.state === 'running';
  still = !on || ctx.currentTime === clock ? still + 1 : 0; clock = ctx.currentTime; if (still > 8) hurts(); if (on) safe(() => E.pump(clock + AHEAD));
}
export const Sound = {
  start() { // call it on every tap
    safe(() => {
      if (!Ctx) return;
      if (!ctx) { if (session) { session.type = 'playback'; /* an iPad set to silent still plays the game's sound */ session.addEventListener?.('statechange', () => { if (session.state === 'interrupted') hurts(); }); } open(); setInterval(tick, 90); setInterval(() => safe(wake), 1000); }
      else if (hurt && !paused && performance.now() - born > 2000) open(); // not more often: while the alarm still rings, a new one is silent too
      wake();
    });
  },
  get state() { return ctx?.state || 'none'; },
  get muted() { return muted; }, set muted(v) { muted = !!v; if (E) safe(level); },
  pause(v) { v = !!v; if (v === paused) return; paused = v; clearTimeout(off); if (!E) return; safe(() => { level(); if (v) off = setTimeout(() => ctx.suspend?.()?.catch?.(() => {}), 350); else ctx.resume?.()?.catch?.(() => {}); }); },
  // the next moments of the music are written down now, because building a place holds everything else up for that long
  ahead(s = 1.2) { if (E && ctx.state === 'running' && !paused) safe(() => E.pump(ctx.currentTime + s)); },
  play(name, o) { if (E && !muted && !paused && ctx.state === 'running') safe(() => E.play(name, o)); },
  music(name) { want = MUSIC[name] ? name : null; if (E) safe(() => E.music(want)); },
  danger(v) { danger = clamp(v); if (E) E.danger = danger; },
  layers(n) { layers = Math.max(0, Math.min(3, Math.round(+n || 0))); if (E) E.layers = layers; },
  hush(v) { v = clamp(v); if (v === hush) return; hush = v; if (E) safe(() => E.hush(v)); },
  dark(v) { v = clamp(v); if (Math.abs(v - dark) < 0.01 && v !== 0 && v !== 1 || v === dark) return; dark = v; if (E) safe(() => E.dark(v)); },
};
