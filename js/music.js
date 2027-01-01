"use strict";
/* The Music shelf. Every sound is made here, on the device: no sound files.
   2–4: Little Band, Loud or Quiet, Fast or Slow. 5–6: Drum Along, High or Low, Which Instrument?
   7–8: Read the Notes, Make a Song, Beat Math. */

/* ================= the sounds ================= */
const MU_STEP = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16];                                    /* C D E F G A B C D E */
const muHz = semi => 261.63 * Math.pow(2, semi / 12), muNote = i => muHz(MU_STEP[i]);
const MU_COL = ["#e8433f", "#ff8c32", "#ffcb2b", "#43b05c", "#22b0a8", "#2f7fe0", "#8d5bd0", "#f77fb0", "#e8433f", "#ff8c32"], MU_ABC = "CDEFGABCDE";
/* one ringing note made of several pure tones: [times the pitch, how strong, how long it rings] */
function muRing(C, out, f, t, vol, parts, soft = .004) {
  parts.forEach(([r, a, d]) => {
    if (f * r > 11000) return;
    const o = C.createOscillator(), g = C.createGain(); o.frequency.value = f * r;
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(a * vol, t + soft); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g).connect(out); o.start(t); o.stop(t + d + .02);
  });
}
const muStore = new Map();
function muBuf(C, key, secs, fill) {
  const k = key + C.sampleRate; let b = muStore.get(k);
  if (!b) { b = C.createBuffer(1, Math.ceil(secs * C.sampleRate), C.sampleRate); fill(b.getChannelData(0), C.sampleRate); muStore.set(k, b); }
  return b;
}
function muHiss(C, out, t, len, vol, kind, f, q = 1, rise = .002) {
  const s = C.createBufferSource(), w = C.createBiquadFilter(), g = C.createGain();
  s.buffer = muBuf(C, "hiss", 2, d => { for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; });
  w.type = kind; w.frequency.value = f; w.Q.value = q;
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + rise); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  s.connect(w).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + len + .02);
}
/* a long blown or bowed note: a buzzy wave through a filter, with a gentle wobble */
function muSing(C, out, f, t, len, vol, { wave, bright, rise, wob, slope = 0 }) {
  const o = C.createOscillator(), w = C.createBiquadFilter(), g = C.createGain(), l = C.createOscillator(), lg = C.createGain();
  o.type = wave; o.frequency.setValueAtTime(f, t); w.type = "lowpass"; w.Q.value = .8;
  w.frequency.setValueAtTime(slope ? f * 1.5 : bright, t); if (slope) w.frequency.linearRampToValueAtTime(bright, t + slope);
  l.frequency.value = 5.4; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * wob, t + rise + .22); l.connect(lg).connect(o.frequency);
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + rise); g.gain.setValueAtTime(vol, Math.max(t + rise, t + len - .1)); g.gain.linearRampToValueAtTime(.0001, t + len);
  o.connect(w).connect(g).connect(out); o.start(t); l.start(t); o.stop(t + len + .02); l.stop(t + len + .02);
}
/* The piano. Each note is worked out like real strings: a felt hammer taps two strings that are a hair apart,
   the overtones sit slightly sharp, the bright ones die first, and the note fades fast and then slowly.
   One note is worked out for every three keys; the keys between play it a touch faster or slower. */
const MU_PR = 32000, muStrings = new Map();
function* muStringBits(f) {
  const N = Math.round(MU_PR * Math.min(4.2, Math.max(1.8, 3.6 * Math.pow(262 / f, .4)))), d = new Float32Array(N), oct = Math.log2(f / 261.63);
  const B = .00038 * Math.pow(2, oct * 1.25), felt = 1500 + 620 * Math.pow(2, oct * .55), slow = 1.5 * Math.pow(2, -oct * .62);
  for (let n = 1; n <= 40; n++) {
    const fn = n * f * Math.sqrt(1 + B * n * n); if (fn > 11000) break;
    const amp = Math.abs(Math.sin(n * Math.PI * .122)) / Math.pow(n, .95) * Math.exp(-fn / felt) + .0006, tau = slow / (1 + .16 * n + Math.pow(fn / 3600, 2));
    /* [how strong, how long, how far out of tune] for the quick part and the long singing part */
    for (const [a, T, cents] of [[.72, tau * .3, -.00022], [.34, tau * 1.25, .0003]]) {
      const w = 2 * Math.PI * fn * (1 + cents) / MU_PR, r = Math.exp(-1 / (T * MU_PR)), c = 2 * r * Math.cos(w), r2 = r * r, end = Math.min(N, Math.ceil(T * MU_PR * 8));
      yield; let y1 = 0, y2 = -amp * a * Math.sin(w) / r; for (let i = 0; i < end; i++) { d[i] += y1; const y = c * y1 - r2 * y2; y2 = y1; y1 = y; }
    }
  }
  let top = 0; for (let i = 0; i < N; i++) top = Math.max(top, Math.abs(d[i]));
  let lo = 0, lo2 = 0; const knock = .16 + .05 * Math.max(0, oct), out = N - MU_PR * .3;
  for (let i = 0; i < N; i++) {
    const t = i / MU_PR; let x = d[i] / top * Math.min(1, t / .0022);
    if (t < .12) { lo += (Math.random() * 2 - 1 - lo) * .16; lo2 += (lo - lo2) * .16; x += lo2 * 5 * knock * Math.exp(-t / .016) * Math.min(1, t / .001) + Math.sin(2 * Math.PI * 96 * t) * .09 * Math.exp(-t / .03); }
    d[i] = x * (i > out ? (N - i) / (N - out) : 1);
  }
  return d;
}
const muString = f => { const g = muStringBits(f); let x; do x = g.next(); while (!x.done); return x.value; };
const muAnchor = f => 3 * Math.round(4 * Math.log2(f / 261.63));
function muNoteBuf(C, a) { let b = muStrings.get(a); if (!b) { const d = muString(muHz(a)); b = C.createBuffer(1, d.length, MU_PR); b.copyToChannel(d, 0); muStrings.set(a, b); } return b; }
/* the same, a few thousandths of a second at a time, so a slow tablet never stops to think */
function muReady(list, then, live = () => true) {
  const q = [...new Set(list)].filter(a => !muStrings.has(a)); let g = null;
  (function go() {
    if (!live()) return; if (!q.length) return then && then();
    const t0 = performance.now(); g = g || muStringBits(muHz(q[0]));
    do { const x = g.next(); if (x.done) { const a = q.shift(), b = ac.createBuffer(1, x.value.length, MU_PR); b.copyToChannel(x.value, 0); if (!muStrings.has(a)) muStrings.set(a, b); g = null; break; } } while (performance.now() - t0 < 6);
    setTimeout(go, 12);
  })();
}
/* the wooden case and the room around it */
const muRooms = new WeakMap();
function muRoom(C, out) {
  if (out.room) return out.room;
  let r = muRooms.get(out);
  if (!r) {
    r = C.createGain(); const wood = C.createBiquadFilter(), hall = C.createConvolver(), wet = C.createGain();
    wood.type = "peaking"; wood.frequency.value = 240; wood.Q.value = .7; wood.gain.value = 2.5; wet.gain.value = .3;
    const len = Math.round(C.sampleRate * 1.1), key = "room" + C.sampleRate, b = muStore.get(key) || C.createBuffer(2, len, C.sampleRate);
    if (!muStore.has(key)) for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let s = 0; for (let i = 0; i < len; i++) { const t = i / C.sampleRate; s += (Math.random() * 2 - 1 - s) * (.5 * Math.exp(-t * 3) + .06); d[i] = t < .006 ? 0 : s * Math.exp(-t / .2); } }
    muStore.set(key, b); hall.buffer = b; r.connect(wood); wood.connect(out); wood.connect(hall).connect(wet).connect(out); muRooms.set(out, r);
    /* taken apart when its music is over, so old rooms never pile up and make a slow tablet crackle */
    r.shut = () => { [r, wood, hall, wet].forEach(n => { try { n.disconnect(); } catch (e) {} }); muRooms.delete(out); };
  }
  return r;
}
const muHeld = new Map();
function muPiano(C, out, f, t, v) {
  const a = muAnchor(f), s = C.createBufferSource(), w = C.createBiquadFilter(), g = C.createGain(), id = Math.round(f);
  s.buffer = muNoteBuf(C, a); s.playbackRate.value = f / muHz(a); w.type = "lowpass"; w.Q.value = .3; w.frequency.value = 2600 + 6400 * Math.min(1, v); g.gain.value = .41 * v;
  /* the same key again: the old sound is damped, as the felt does */
  const old = muHeld.get(id); if (old && old.C === C && old.t < t) muHush(old, t, .035);
  /* a whole handful of keys at once: each extra one is a little softer, and only the newest twelve keep ringing, so it never crackles */
  let live = muRinging.get(C); if (!live) muRinging.set(C, live = []);
  for (let i = live.length - 1; i >= 0; i--) if (live[i].end < t) live.splice(i, 1);
  const k = live.filter(x => Math.abs(x.t - t) < .07).length; if (k > 2) g.gain.value /= Math.sqrt(1 + (k - 2) * 1.2);
  const now = live.filter(x => x.t <= t && !x.off); while (now.length > 11) muHush(now.shift(), t, .06);
  const me = { C, g, t, s, end: t + s.buffer.duration / s.playbackRate.value };
  live.push(me); muHeld.set(id, me); s.connect(w).connect(g).connect(muRoom(C, out)); s.start(t);
}
const muRinging = new WeakMap();
function muHush(x, t, tc) { if (x.off) return; x.off = true; x.g.gain.setTargetAtTime(0, t, tc); x.end = t + tc * 8; try { x.s.stop(t + tc * 8); } catch (e) {} }
/* get the notes ready a little at a time, so the first press is never late */
function muWarm(lo, hi) {
  const q = []; for (let a = 3 * Math.round(lo / 3); a <= hi + 1; a += 3) if (!muStrings.has(a)) q.push(a);
  if (store.sound) setTimeout(() => { muOut(); muReady(q); }, 60);
}
/* sound(audio, where it goes, instrument, pitch, when, loudness, how long) */
function muSound(C, out, k, f, t, v = 1, len = .6) {
  if (k === "piano") return muPiano(C, out, f, t, v);
  /* every other instrument: each note gets its own little volume knob, so a fast-tapping hand can be thinned out the same way as the piano */
  const bus = C.createGain(), sing = k === "violin" || k === "flute" || k === "trumpet", me = { t, bus, end: t + (sing ? len + 1 : k === "bell" || k === "triangle" ? 2.5 : 1.2) };
  let live = muBusy.get(C); if (!live) muBusy.set(C, live = []);
  for (let i = live.length - 1; i >= 0; i--) if (live[i].end < t) live.splice(i, 1);
  const same = live.filter(x => Math.abs(x.t - t) < .07).length; if (same > 2) bus.gain.value = 1 / Math.sqrt(1 + (same - 2) * 1.2);
  const now = live.filter(x => x.t <= t && !x.off); while (now.length > 9) { const x = now.shift(); x.off = true; x.bus.gain.setTargetAtTime(0, t, .05); x.end = Math.min(x.end, t + .5); }
  if (now.length > 3) bus.gain.value /= Math.sqrt(1 + (now.length - 3) * .4);
  live.push(me); bus.connect(out); if (C === ac) setTimeout(() => { try { bus.disconnect(); } catch (e) {} }, Math.max(0, me.end - C.currentTime + .4) * 1000);
  muVoice(C, bus, k, f, t, v, len);
}
const muBusy = new WeakMap();
function muVoice(C, out, k, f, t, v, len) {
  if (k === "xylo") muRing(C, out, f * 2, t, v, [[1, .34, .55], [3.93, .1, .16], [9.2, .035, .06]], .002);
  else if (k === "bell") muRing(C, out, f * 2, t, v, [[.5, .07, 2.4], [1, .22, 2.2], [1.19, .1, 1.5], [1.5, .06, 1.2], [2, .13, 1.3], [2.74, .07, .8], [3.76, .04, .5], [5.2, .02, .3]], .002);
  else if (k === "triangle") muRing(C, out, 1180, t, v, [[1, .1, 1.9], [2.31, .12, 1.7], [3.87, .08, 1.3], [5.43, .05, .9], [7.1, .025, .5]], .002);
  else if (k === "drum") {
    const o = C.createOscillator(), g = C.createGain(); o.frequency.setValueAtTime(210, t); o.frequency.exponentialRampToValueAtTime(82, t + .11);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.62 * v, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + .42);
    o.connect(g).connect(out); o.start(t); o.stop(t + .45); muRing(C, out, 168, t, v, [[1.6, .16, .2], [2.3, .1, .13]], .002); muHiss(C, out, t, .07, .26 * v, "lowpass", 2400);
  }
  else if (k === "shaker") { muHiss(C, out, t, .07, .2 * v, "highpass", 5200, .7, .03); muHiss(C, out, t + .11, .1, .34 * v, "highpass", 5600, .7, .012); }
  else if (k === "tambourine") { v *= 1.8; muHiss(C, out, t, .09, .26 * v, "bandpass", 3000, .8); [0, .045, .085].forEach((d, i) => { muHiss(C, out, t + d, .2, .2 * v / (i + 1), "highpass", 7200, .8); muRing(C, out, 4100 + i * 530, t + d, v, [[1, .035, .22], [1.47, .03, .18], [1.9, .02, .15]], .002); }); }
  else if (k === "guitar") {
    /* a plucked string: a burst of noise going round and round a loop as long as one shake of the string */
    const s = C.createBufferSource(), g = C.createGain(), w = C.createBiquadFilter(), low = f / 2;
    s.buffer = muBuf(C, "pluck" + low.toFixed(1), 2, (d, rate) => {
      const N = Math.max(2, Math.round(rate / low - .5)); let soft = 0;
      for (let i = 0; i < N; i++) { soft += (Math.random() * 2 - 1 - soft) * .62; d[i] = soft; }
      const pickAt = Math.round(N * .18); for (let i = N - 1; i >= pickAt; i--) d[i] -= d[i - pickAt] * .7;
      for (let i = N; i < d.length; i++) d[i] = .9965 * .5 * (d[i - N] + d[Math.max(0, i - N - 1)]);
      let top = 0; for (let i = 0; i < d.length; i++) top = Math.max(top, Math.abs(d[i])); for (let i = 0; i < d.length; i++) d[i] /= top;
    });
    w.type = "peaking"; w.frequency.value = 220; w.Q.value = .9; w.gain.value = 5;
    g.gain.setValueAtTime(.5 * v, t); g.gain.setValueAtTime(.5 * v, t + 1.3); g.gain.linearRampToValueAtTime(.0001, t + 1.9);
    s.connect(w).connect(g).connect(out); s.start(t); s.stop(t + 1.95);
  }
  else if (k === "violin") { const L = Math.max(.32, len * 1.15); muSing(C, out, f, t, L, .15 * v, { wave: "sawtooth", bright: 3300, rise: .08, wob: .007 }); muSing(C, out, f * 1.002, t, L, .07 * v, { wave: "sawtooth", bright: 1500, rise: .1, wob: .006 }); muHiss(C, out, t, .09, .03 * v, "bandpass", 3200, 1, .03); }
  else if (k === "flute") { const L = Math.max(.28, len); muSing(C, out, f * 2, t, L, .26 * v, { wave: "sine", bright: 6000, rise: .06, wob: .004 }); muRing(C, out, f * 2, t, v, [[2, .05, L], [3, .02, L * .8]], .05); muHiss(C, out, t, L, .035 * v, "bandpass", f * 4, 2, .05); }
  else if (k === "trumpet") { const L = Math.max(.24, len); muSing(C, out, f, t, L, .17 * v, { wave: "sawtooth", bright: 3000, rise: .035, wob: .003, slope: .07 }); muSing(C, out, f, t, L, .06 * v, { wave: "square", bright: 1800, rise: .04, wob: .003, slope: .09 }); }
}
/* a soft ceiling: many notes at once get gently rounded instead of crackling */
function muCeil(C, out) {
  const down = C.createGain(), w = C.createWaveShaper(), c = new Float32Array(4097);
  for (let i = 0; i < 4097; i++) { const x = (i / 2048 - 1) * 3, a = Math.abs(x); c[i] = Math.sign(x) * (a < .7 ? a : .7 + .27 * Math.tanh((a - .7) / .27)); }
  down.gain.value = 1 / 3; w.curve = c; down.connect(w).connect(out); down.shut = () => { try { down.disconnect(); w.disconnect(); } catch (e) {} }; return down;
}
/* one loudness guard, ceiling and room for the whole app, built once: every sound goes through it, so nothing adds up past the top */
let muPerm = null;
function muMaster() {
  if (!muPerm || muPerm.C !== ac) { const top = muCeil(ac, ac.destination), comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; comp.connect(top); muPerm = { C: ac, top, comp, room: muRoom(ac, comp) }; }
  return muPerm;
}
let muOutNow = null;
function muOut() {
  ac = ac || new (window.AudioContext || window.webkitAudioContext)();
  if (ac.state === "suspended") ac.resume();
  if (!muOutNow) { const M = muMaster(), g = ac.createGain(), r = ac.createGain(); g.gain.value = r.gain.value = .85; g.connect(M.comp); r.connect(M.room); g.room = r; g.shut = () => { try { g.disconnect(); r.disconnect(); } catch (e) {} }; muOutNow = g; }
  return muOutNow;
}
const muPlay = (k, f = 261.63, at = 0, v = 1, len = .6) => { if (!store.sound) return; const o = muOut(); muSound(ac, o, k, f, ac.currentTime + .02 + at, v, len); };
/* stop everything that is ringing or waiting to play */
function muStop() { const g = muOutNow; muOutNow = null; if (g && ac) { [g, g.room].forEach(x => { x.gain.cancelScheduledValues(ac.currentTime); x.gain.setTargetAtTime(0, ac.currentTime, .03); }); setTimeout(g.shut, 500); } }

/* ================= the drawings ================= */
const MU_INK = "#2b2350", muO = (w = 5) => `stroke="${MU_INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const MU_DEFS = `<defs>${[["Wd", "#f0b36a", "#c97d3a", "#8f5022"], ["Rd", "#ff8d7c", "#e8433f", "#b0262f"], ["Go", "#fff0a8", "#ffc93a", "#d98d13"], ["Bl", "#8fd0ff", "#3f8fe8", "#2459ac"], ["Gn", "#a4e08f", "#4bb05a", "#2a7a40"], ["Sv", "#ffffff", "#c9d2e0", "#8b97ad"], ["Vi", "#e79a55", "#b9602a", "#74330f"], ["Pp", "#c3a6ff", "#8a62d8", "#5a3aa3"]].map(([k, a, b, c]) => `<linearGradient id="mu${k}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`).join("")}</defs>`;
const muShade = (rx = 62, y = 184) => `<ellipse cx="100" cy="${y}" rx="${rx}" ry="8" fill="${MU_INK}" opacity=".16"/>`;
const muShine = (d, w = 6, o = .6) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`;
const MU_ART = {
  drum: () => `${muShade(66)}<g ${muO()}><path d="M34 88V146Q34 178 100 178Q166 178 166 146V88Z" fill="url(#muRd)"/><path d="M34 100L56 162L78 114L100 176L122 114L144 162L166 100" fill="none" stroke="#fff3d6" stroke-width="5"/>
    <path d="M34 140Q34 172 100 172Q166 172 166 140V148Q166 180 100 180Q34 180 34 148Z" fill="url(#muGo)"/><path d="M30 82V94Q32 120 100 120Q168 120 170 94V82Z" fill="url(#muGo)"/><ellipse cx="100" cy="82" rx="70" ry="25" fill="#fffaf0"/></g><ellipse cx="100" cy="85" rx="52" ry="16" fill="#efe2c8"/>
    <g class="mustick" ${muO(4)}><path d="M46 14L92 74" stroke-width="13"/><path d="M46 14L92 74" stroke="#e2a55c" stroke-width="7"/><circle cx="93" cy="75" r="9" fill="url(#muWd)"/></g><g class="mustick b" ${muO(4)}><path d="M158 14L112 74" stroke-width="13"/><path d="M158 14L112 74" stroke="#e2a55c" stroke-width="7"/><circle cx="111" cy="75" r="9" fill="url(#muWd)"/></g>${muShine("M46 116V138")}`,
  bell: () => `${muShade(50)}<g ${muO()}><path d="M88 66V34Q88 14 100 14Q112 14 112 34V66Z" fill="url(#muWd)"/><circle cx="100" cy="168" r="13" fill="url(#muGo)"/><path d="M100 56Q62 58 58 108Q56 136 36 152Q34 162 44 162H156Q166 162 164 152Q144 136 142 108Q138 58 100 56Z" fill="url(#muGo)"/><path d="M37 151H163" stroke-width="4"/><path d="M82 60H118" stroke="#d98d13" stroke-width="4"/></g>${muShine("M76 80Q70 94 69 116", 8, .8)}<path d="M128 84Q132 100 133 122" stroke="#b8730b" stroke-width="5" fill="none" stroke-linecap="round" opacity=".5"/>`,
  shaker: () => `${muShade(60)}${[[70, 74, -24, "Rd", "#ffd84a"], [130, 74, 24, "Bl", "#fff"]].map(([x, y, r, c, s]) => `<g transform="rotate(${r} ${x} ${y + 60})"><g ${muO()}><rect x="${x - 7}" y="${y + 30}" width="14" height="78" rx="7" fill="url(#muWd)"/><ellipse cx="${x}" cy="${y}" rx="32" ry="42" fill="url(#mu${c})"/></g><path d="M${x - 30} ${y - 8}Q${x} ${y + 6} ${x + 30} ${y - 8}M${x - 30} ${y + 12}Q${x} ${y + 26} ${x + 29} ${y + 12}" fill="none" stroke="${s}" stroke-width="6" stroke-linecap="round"/><g fill="${s}">${[-16, 0, 16].map(d => `<circle cx="${x + d}" cy="${y + 8 - Math.abs(d) / 8}" r="3.500"/>`).join("")}</g>${muShine(`M${x - 17} ${y - 20}Q${x - 12} ${y - 30} ${x - 3} ${y - 33}`)}</g>`).join("")}`,
  guitar: () => `${muShade(54, 188)}<g transform="rotate(32 100 100)"><g ${muO()}><path d="M91 -10H109L112 14H88Z" fill="url(#muVi)"/><rect x="92" y="10" width="16" height="92" fill="#6b3a1a"/><path d="M100 76Q130 70 134 96Q136 110 128 118Q150 132 146 160Q140 190 100 190Q60 190 54 160Q50 132 72 118Q64 110 66 96Q70 70 100 76Z" fill="url(#muWd)"/><circle cx="100" cy="122" r="17" fill="#4a2510"/><rect x="78" y="158" width="44" height="10" rx="4" fill="#6b3a1a"/></g>
    <circle cx="100" cy="122" r="21" fill="none" stroke="#fff0c8" stroke-width="2.500"/><path d="M92 26H108M92 42H108M92 58H108" stroke="#e8c78d" stroke-width="2.600"/><g class="mustr"><path d="M95 6V160M100 6V160M105 6V160" stroke="#fff8e8" stroke-width="1.800"/></g><g fill="#fff3d6" ${muO(2.5)}><circle cx="85" cy="-4" r="4"/><circle cx="85" cy="8" r="4"/><circle cx="115" cy="-4" r="4"/><circle cx="115" cy="8" r="4"/></g>${muShine("M66 142Q64 156 72 168")}</g>`,
  piano: () => `${muShade(78, 182)}<g ${muO()}><path d="M30 136H46V178H30ZM154 136H170V178H154Z" fill="url(#muVi)"/><rect x="24" y="24" width="152" height="86" rx="9" fill="url(#muVi)"/><rect x="18" y="16" width="164" height="16" rx="7" fill="#8a4a20"/><rect x="60" y="44" width="80" height="42" rx="5" fill="#fffdf6"/><path d="M16 104H184V142Q184 148 178 148H22Q16 148 16 142Z" fill="#8a4a20"/><rect x="26" y="108" width="148" height="32" fill="#fff"/></g>
    <path d="M68 56H132M68 65H132M68 74H132" stroke="#b9b2cc" stroke-width="2.500"/><g fill="${MU_INK}"><circle cx="80" cy="70" r="4"/><circle cx="102" cy="61" r="4"/><circle cx="122" cy="66" r="4"/></g><path d="M84 70V54M106 61V48M126 66V51" stroke="${MU_INK}" stroke-width="2.500"/>
    <path d="${range(1, 9).map(i => `M${26 + i * 14.8} 108V140`).join("")}" stroke="${MU_INK}" stroke-width="2.500"/><g class="mukeys" fill="${MU_INK}">${[1, 2, 4, 5, 6, 8, 9].map(i => `<rect x="${21.500 + i * 14.8}" y="108" width="9" height="19" rx="2"/>`).join("")}</g>${muShine("M36 44V92")}`,
  violin: () => `${muShade(50, 188)}<g transform="rotate(26 100 100)"><g ${muO()}><path d="M94 12H106V94H94Z" fill="#33211a"/><path d="M92 12Q88 -8 100 -10Q112 -8 108 12Z" fill="url(#muVi)"/><path d="M100 72Q128 70 128 94Q128 106 119 111Q114 120 122 130Q136 138 134 160Q130 186 100 186Q70 186 66 160Q64 138 78 130Q86 120 81 111Q72 106 72 94Q72 70 100 72Z" fill="url(#muVi)"/><path d="M92 146H108L104 178H96Z" fill="#33211a"/><path d="M84 138Q100 128 116 138" fill="none" stroke="#f4c98a" stroke-width="6"/></g>
    <path d="M84 112Q79 120 84 128M116 112Q121 120 116 128" fill="none" stroke="#33211a" stroke-width="4" stroke-linecap="round"/><g class="mustr"><path d="M97 8V148M101 8V148M104 8V148" stroke="#fff" stroke-width="1.500"/></g>${muShine("M78 152Q78 164 85 173")}</g><g class="mubow" ${muO(4)}><path d="M24 150L172 78" stroke-width="10"/><path d="M24 150L172 78" stroke="#d99a55" stroke-width="5"/><path d="M28 158L174 87" stroke="#fff" stroke-width="3.500"/></g>`,
  flute: () => `${muShade(66, 176)}<g transform="rotate(-28 100 104)"><g ${muO()}><rect x="4" y="92" width="192" height="24" rx="10" fill="url(#muSv)"/><rect x="48" y="88" width="10" height="32" rx="3" fill="url(#muGo)"/><rect x="156" y="88" width="10" height="32" rx="3" fill="url(#muGo)"/><ellipse cx="30" cy="96" rx="11" ry="6" fill="#59647c"/></g><g ${muO(3.500)} fill="url(#muSv)">${[74, 90, 106, 122, 138].map((x, i) => `<circle class="muhole" style="--d:${i * .09}s" cx="${x}" cy="98" r="7"/>`).join("")}</g><path d="M68 110H146" stroke="#7683a0" stroke-width="4" stroke-linecap="round"/>${muShine("M64 88H64M12 98H16", 5)}</g>`,
  trumpet: () => `${muShade(72, 172)}<g ${muO()}><path d="M20 82H120" stroke-width="17"/><path d="M20 82H120" stroke="#ffc93a" stroke-width="8"/><path d="M52 82Q30 82 30 106Q30 130 52 130H118Q140 130 140 106Q140 82 118 82" fill="none" stroke-width="17"/><path d="M52 82Q30 82 30 106Q30 130 52 130H118Q140 130 140 106Q140 82 118 82" fill="none" stroke="#ffc93a" stroke-width="8"/><path d="M116 74Q152 76 172 42Q184 38 186 52V112Q184 126 172 122Q152 88 116 90Z" fill="url(#muGo)"/><ellipse cx="180" cy="82" rx="10" ry="42" fill="#d98d13"/><path d="M10 74H20V90H10Z" fill="url(#muSv)"/></g>
    <g ${muO(4)}>${[66, 86, 106].map((x, i) => `<g class="muvalve" style="--d:${i * .1}s"><rect x="${x - 4}" y="48" width="8" height="24" fill="url(#muSv)"/><ellipse cx="${x}" cy="47" rx="9" ry="5" fill="#fff"/></g><rect x="${x - 8}" y="68" width="16" height="72" rx="5" fill="url(#muGo)"/>`).join("")}</g>${muShine("M132 78Q152 74 166 56")}`,
  tambourine: () => `${muShade(60)}<g ${muO()}><circle cx="100" cy="98" r="78" fill="url(#muGn)"/><circle cx="100" cy="98" r="58" fill="#fff6e0"/></g><circle cx="100" cy="98" r="50" fill="#f3e2bd"/><g ${muO(3.500)}>${range(0, 7).map(i => { const a = i * Math.PI / 4 + .39, x = 100 + Math.cos(a) * 68, y = 98 + Math.sin(a) * 68; return `<g class="mujing" style="--d:${i * .03}s"><ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="14" ry="8" transform="rotate(${(i * 45 + 112.5).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="url(#muGo)"/></g>`; }).join("")}</g><path d="M100 70l8 17 19 2-14 13 4 19-17-10-17 10 4-19-14-13 19-2z" fill="#e8433f" ${muO(4)}/>${muShine("M62 74Q70 60 86 54")}`,
  triangle: () => `${muShade(66)}<path d="M100 20Q92 6 100 0" fill="none" ${muO(4)}/><path d="M122 168H40L100 38L156 152" fill="none" stroke="${MU_INK}" stroke-width="21" stroke-linejoin="round" stroke-linecap="round"/><path d="M122 168H40L100 38L156 152" fill="none" stroke="#c3cedd" stroke-width="11" stroke-linejoin="round" stroke-linecap="round"/><path d="M50 160L98 54" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M100 40V18" ${muO(4)}/><g class="mustick b"><path d="M186 70L132 118" ${muO(14)}/><path d="M186 70L132 118" stroke="#c3cedd" stroke-width="7" stroke-linecap="round"/></g>`
};
const MU_NAME = { drum: "drum", bell: "bell", shaker: "shaker", guitar: "guitar", piano: "piano", violin: "violin", flute: "flute", trumpet: "trumpet", tambourine: "tambourine", triangle: "triangle" };
const muArt = (k, cls = "muart") => `<svg class="${cls} mu-${k}" viewBox="0 -14 200 210" aria-hidden="true">${MU_DEFS}${MU_ART[k]()}</svg>`;
const MU_TUNED = ["piano", "guitar", "violin", "flute", "trumpet", "bell"];
const muCap = s => s[0].toUpperCase() + s.slice(1);
const muNo = () => store.sound ? [] : [el("p", "hint", "🔇 Sound is off. Turn it on in Grown-ups to hear the music.")];
const muBump = e => { if (!e) return; e.classList.remove("mugo"); void e.getBoundingClientRect(); e.classList.add("mugo"); };
/* about how long Sprout talks, so music does not play over her */
const muTalk = (ctx, t) => !store.voice || !ctx.fresh ? 500 : 700 + t.length * 66;
/* a short run of notes that suits the instrument */
function muLick(k, v = 1, gap = .24) { (MU_TUNED.includes(k) ? [0, 2, 4, 7] : k === "drum" ? [0, 0, 0, 0] : [0, 0, 0]).forEach((n, i) => muPlay(k, muNote(n), i * gap * (k === "bell" ? 1.4 : 1), v, gap * 1.05)); }

/* ================= Little Band (2–4) ================= */
const MU_TUNES = [
  [[0, 1], [0, 1], [4, 1], [4, 1], [5, 1], [5, 1], [4, 2], [3, 1], [3, 1], [2, 1], [2, 1], [1, 1], [1, 1], [0, 2]],
  [[2, 1], [1, 1], [0, 1], [1, 1], [2, 1], [2, 1], [2, 2], [1, 1], [1, 1], [1, 2], [2, 1], [4, 1], [4, 2]],
  [[2, 1], [2, 1], [3, 1], [4, 1], [4, 1], [3, 1], [2, 1], [1, 1], [0, 1], [0, 1], [1, 1], [2, 1], [1, 1.5], [0, .5], [0, 2]]
];
function littleBand(ctx, cfg) {
  const all = ["drum", "bell", "guitar", "shaker", "piano", "trumpet", "tambourine", "violin"].slice(0, cfg.n), grid = el("div", "muband n" + cfg.n), els = {};
  let naming = 0, song = 0, tune = 0, run = 0;
  all.forEach(k => {
    const b = btn("muinst", muArt(k), null, muCap(MU_NAME[k])); els[k] = b;
    b.addEventListener("pointerdown", () => {
      if (song) stop(); muBump(b); muLick(k); clearTimeout(naming);
      naming = ctx.later(() => say(muCap(MU_NAME[k]) + "."), 1500);
    });
    grid.append(b);
  });
  const go = btn("pill go mugobtn", "", play, "Play a song"); const face = () => { go.innerHTML = song ? "⏹️" : "▶️ 🎵"; };
  function stop() { song = 0; run++; muStop(); face(); }
  /* the whole band plays: the tune passes from one instrument to the next, and the others keep the beat */
  function play() {
    if (song) return stop();
    clearTimeout(naming); hush(); song = 1; face(); const me = ++run, B = .42, T = MU_TUNES[tune++ % MU_TUNES.length], lead = all.filter(k => MU_TUNED.includes(k)), beat = all.filter(k => !MU_TUNED.includes(k)); let t = 0;
    const cue = (k, f, at, v, len) => ctx.later(() => { if (run !== me) return; muPlay(k, f, 0, v, len); muBump(els[k]); }, at * 1000);
    T.forEach(([n, d], i) => { cue(lead[Math.floor(i / 7) % lead.length], muNote(n), t * B, .9, d * B); t += d; });
    for (let b = 0; b < t; b++) cue(beat[b % beat.length], 262, b * B, b % 2 ? .4 : .6, .2);
    ctx.later(() => { if (run === me) { song = 0; face(); } }, t * B * 1000 + 500);
  }
  face(); ctx.onExit(muStop);
  const row = el("div", "row"); row.append(go, ib("✅", "All done", () => ctx.done()));
  ctx.stage.replaceChildren(...muNo(), grid, row); ctx.prompt("Tap an instrument to hear it play!");
}

/* ================= Loud or Quiet, Fast or Slow (2–4) ================= */
const MU_TURTLE = `<svg viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="88" rx="36" ry="5" fill="${MU_INK}" opacity=".16"/><g ${muO(3)}><path d="M12 72L4 78L16 78Z" fill="#8fce74"/><path d="M20 70H34V86H20ZM56 70H70V86H56Z" fill="#8fce74"/><path d="M68 66Q72 46 84 42Q97 41 96 54Q95 63 84 65Q80 72 74 74Z" fill="#9bd97f"/><path d="M10 72Q12 34 42 32Q74 34 76 72Q43 80 10 72Z" fill="#4c9a4f"/></g>
  <path d="M43 36L56 46L52 62H34L30 46Z" fill="#7cc36a" stroke="#2f6d38" stroke-width="2.600" stroke-linejoin="round"/><path d="M30 46L18 52M34 62L26 73M52 62L60 73M56 46L69 52" stroke="#2f6d38" stroke-width="2.600" stroke-linecap="round"/><path d="M20 56Q23 43 33 38" stroke="#fff" stroke-width="3.500" fill="none" stroke-linecap="round" opacity=".5"/><circle cx="87" cy="50" r="2.700" fill="${MU_INK}"/><path d="M86 58Q91 60 94 56" fill="none" stroke="${MU_INK}" stroke-width="2.200" stroke-linecap="round"/></svg>`;
const MU_FEEL = {
  loud: { ask: "Listen! Is it loud like a lion, or quiet like a mouse?", a: ["loud", "lion"], b: ["quiet", "mouse"] },
  fast: { ask: "Listen! Is it fast like a rabbit, or slow like a turtle?", a: ["fast", "rabbit"], b: ["slow", "turtle"] }
};
function loudQuiet(ctx, cfg) {
  const n = cfg.n || 5, F = MU_FEEL[cfg.kind], who = sample(["drum", "piano", "guitar", "trumpet", "bell", "tambourine", "violin", "shaker"], n), sides = shuffle([0, 0, 1, 1, rnd(0, 1), rnd(0, 1)]).slice(0, n); let r = 0;
  ctx.onExit(muStop);
  (function round() {
    ctx.pips(r, n); if (r >= n) return ctx.done();
    const k = who[r], ans = sides[r], pic = btn("muinst big", muArt(k), hear, "Hear it again"), row = el("div", "row muopts"); let busy = false, on = 0;
    function hear() {
      if (busy) return; const me = ++on; muStop(); const fast = cfg.kind === "fast", gap = fast ? (ans ? 780 : 170) : 330, count = fast ? (ans ? 4 : 10) : 5, v = fast ? .9 : ans ? .11 : 1.25;
      range(0, count - 1).forEach(i => ctx.later(() => { if (on !== me) return; muPlay(k, muNote([0, 2, 4, 2, 0][i % 5]), 0, v, gap / 1000 * .9); pic.style.setProperty("--amp", fast ? 1 : ans ? .35 : 1.5); muBump(pic); }, i * gap));
    }
    [F.a, F.b].forEach(([word, pet], i) => {
      const b = btn("opt mupet", pet === "turtle" ? MU_TURTLE : g1SciPic(pet), () => {
        if (busy) return;
        if (i !== ans) { wrong(b); say("Listen again."); on++; return void ctx.later(hear, 1300); }
        busy = true; on++; muStop(); b.classList.add("right"); sfx.good(); burst(b); say(`Yes! That was ${word}!`); r++; ctx.later(round, 2300);
      }, muCap(word));
      row.append(b);
    });
    ctx.stage.replaceChildren(...muNo(), pic, row); ctx.prompt(F.ask); ctx.later(hear, r ? 500 : muTalk(ctx, F.ask)); if (r) hush();
  })();
}

/* ================= Drum Along (5–6) ================= */
/* patterns are counted in half beats, over two bars of two */
const MU_BEATS = {
  1: [[0, 2, 4], [0, 2, 4, 6], [0, 4, 6], [0, 2, 6], [0, 4]],
  2: [[0, 2, 3, 4], [0, 1, 2, 4], [0, 2, 4, 5, 6], [0, 2, 3, 6], [0, 4, 5, 6]],
  3: [[0, 1, 2, 4, 5, 6], [0, 2, 3, 4, 6, 7], [0, 3, 4, 6], [0, 1, 2, 3, 4, 6], [0, 2, 3, 5, 6]]
};
function drumAlong(ctx, cfg) {
  const n = 5, H = [0, 330, 300, 270][cfg.lv], pats = shuffle(MU_BEATS[cfg.lv]); let r = 0;
  ctx.onExit(muStop);
  (function round() {
    ctx.pips(r, n); if (r >= n) return ctx.done();
    const P = pats[r % pats.length], drum = btn("muinst drumbig", muArt("drum"), null, "Drum"), road = el("div", "muroad"), sign = el("div", "musign");
    const dots = range(0, 7).map(i => { const d = el("i", P.includes(i) ? "hit" : i % 2 ? "" : "rest"); road.append(d); return d; });
    let mine = false, taps = [], miss = 0, idle = 0, run = 0, busy = false;
    const turn = t => { mine = t; sign.textContent = t ? "Your turn!" : "Listen"; sign.classList.toggle("you", t); drum.classList.toggle("you", t); };
    function show() {
      const me = ++run; clearTimeout(idle); turn(false); taps = []; dots.forEach(d => d.classList.remove("on", "yes"));
      range(0, 7).forEach(i => ctx.later(() => { if (run !== me) return; dots.forEach((d, j) => d.classList.toggle("on", j === i)); if (P.includes(i)) { muPlay("drum", 262, 0, 1); muBump(drum); } }, i * H));
      ctx.later(() => { if (run !== me) return; dots.forEach(d => d.classList.remove("on")); turn(true); }, 8 * H);
    }
    const again = () => { mine = false; miss++; run++; sfx.soft(); say("Almost! Listen again."); ctx.later(show, 1700); };
    drum.addEventListener("pointerdown", e => {
      e.preventDefault(); if (busy || !mine) return;
      muPlay("drum", 262, 0, 1); muBump(drum); clearTimeout(idle); taps.push(e.timeStamp || performance.now()); dots[P[taps.length - 1]].classList.add("yes");
      if (taps.length < P.length) { idle = ctx.later(() => { if (mine) again(); }, 3500); return; }
      /* compare the shape of the beat, not the exact speed */
      const span = taps[taps.length - 1] - taps[0], want = P[P.length - 1] * H, s = span / want, off = Math.max(...taps.map((t, i) => Math.abs((t - taps[0]) / s - P[i] * H))), room = [0, .95, .75, .62][cfg.lv] * H * (1 + miss * .3);
      if (miss < 4 && (s < .5 || s > 2.2 || off > room)) return void ctx.later(again, 350);
      busy = true; mine = false; sfx.good(); burst(drum); sign.textContent = "🎉"; say("You kept the beat!"); r++; ctx.later(round, 2100);
    });
    ctx.stage.replaceChildren(...muNo(), sign, drum, road, ib("👂", "Hear it again", () => { if (!busy && mine) show(); }));
    const ask = "Listen to the beat. Then tap the drum the same way!"; sign.textContent = "Listen";
    if (r) { hush(); ctx.later(show, 500); } else { ctx.prompt(ask); ctx.later(show, muTalk(ctx, ask)); }
  })();
}

/* ================= High or Low (5–6) ================= */
const muHand = c => `<svg class="muart" viewBox="0 0 200 196" aria-hidden="true">${MU_DEFS}<g ${muO()}><path d="M88 66V34Q88 14 100 14Q112 14 112 34V66Z" fill="url(#muWd)"/><circle cx="100" cy="168" r="13" fill="url(#muGo)"/><path d="M100 56Q62 58 58 108Q56 136 36 152Q34 162 44 162H156Q166 162 164 152Q144 136 142 108Q138 58 100 56Z" fill="url(#mu${c})"/><path d="M50 138H150" stroke="#fff" stroke-width="7" opacity=".8"/></g>${muShine("M76 80Q70 94 69 116", 8, .7)}</svg>`;
function highLow(ctx, cfg) {
  const n = 6, gaps = [0, [7, 9, 12], [4, 5, 7], [2, 3, 4]][cfg.lv], voices = ["xylo", "piano", "flute", "bell", "guitar", "piano"]; let r = 0;
  ctx.onExit(muStop);
  (function round() {
    ctx.pips(r, n); if (r >= n) return ctx.done();
    const high = r % 2 === 0, k = voices[r], low = rnd(0, 7), up = low + pick(gaps), first = Math.random() < .5, semis = first ? [up, low] : [low, up], hit = high === first ? 0 : 1, wrap = el("div", "muhl"), word = high ? "higher" : "lower"; let busy = false, run = 0;
    const bells = [0, 1].map(i => { const b = btn("muinst bellopt", muHand(i ? "Bl" : "Rd") + `<b>${i + 1}</b>`, () => choose(i), "Bell " + (i + 1)); wrap.append(b); return b; });
    function hear() { if (busy) return; const me = ++run; muStop(); [0, 1].forEach(i => ctx.later(() => { if (run === me) { muPlay(k, muHz(semis[i]), 0, 1, .7); muBump(bells[i]); } }, i * 950)); }
    function choose(i) {
      if (busy) return;
      if (i !== hit) { wrong(bells[i]); run++; say("Listen again."); return void ctx.later(hear, 1300); }
      busy = true; run++; muStop(); bells[i].classList.add("right"); sfx.good(); wrap.classList.add(first ? "up0" : "up1"); say(`Yes! That one is ${word}.`);
      /* the bells float to where their notes sit, and ring once more */
      ctx.later(() => { [0, 1].forEach(j => ctx.later(() => { muPlay(k, muHz(semis[j]), 0, .8, .6); muBump(bells[j]); }, j * 650)); }, 1500);
      r++; ctx.later(round, 3500);
    }
    const ask = `Listen to both bells. Which one is ${word}?`;
    ctx.stage.replaceChildren(...muNo(), wrap, ib("👂", "Hear it again", hear)); ctx.prompt(ask); ctx.later(hear, muTalk(ctx, ask));
  })();
}

/* ================= Which Instrument? (5–6) ================= */
const MU_SETS = { 1: [["drum", "bell", "guitar", "piano", "shaker"], 3], 2: [["drum", "triangle", "guitar", "piano", "tambourine", "trumpet", "flute", "shaker"], 3], 3: [["violin", "flute", "trumpet", "guitar", "piano", "bell", "triangle", "tambourine"], 4] };
function whichInstrument(ctx, cfg) {
  const [pool, count] = MU_SETS[cfg.lv], n = 5, order = sample(pool, n); let r = 0;
  ctx.onExit(muStop);
  (function round() {
    ctx.pips(r, n); if (r >= n) return ctx.done();
    const k = order[r], opts = shuffle([k, ...sample(pool.filter(x => x !== k), count - 1)]), row = el("div", "row muopts c" + count), radio = btn("muear", `<svg viewBox="0 0 200 130" aria-hidden="true">${MU_DEFS}<path d="M52 26Q54 6 100 6Q146 6 148 26" fill="none" ${muO(7)}/><g ${muO()}><rect x="12" y="26" width="176" height="92" rx="20" fill="url(#muPp)"/><circle cx="56" cy="72" r="29" fill="#fff6e0"/><circle cx="144" cy="72" r="29" fill="#fff6e0"/><rect x="88" y="44" width="24" height="14" rx="4" fill="#ffd21f"/></g><g class="muspk" fill="#5a3aa3"><circle cx="56" cy="72" r="15"/><circle cx="144" cy="72" r="15"/></g><circle cx="100" cy="86" r="8" fill="#ff8c32" ${muO(3)}/>${muShine("M30 38H60")}</svg>`, hear, "Hear it again"); let busy = false;
    function hear() { if (busy) return; muStop(); muBump(radio); muLick(k, 1, .3); }
    opts.forEach(o => {
      const b = btn("opt muinst pickone", muArt(o) + `<span>${muCap(MU_NAME[o])}</span>`, () => {
        if (busy) return;
        if (o !== k) { wrong(b); muStop(); say(`That is the ${MU_NAME[o]}. It sounds like this.`); busy = true; ctx.later(() => { muLick(o, 1, .3); muBump(b); }, 2300); return void ctx.later(() => { busy = false; hear(); }, 4300); }
        busy = true; muStop(); b.classList.add("right"); sfx.good(); burst(b); say(`Yes! That is the ${MU_NAME[k]}.`); ctx.later(() => { muLick(k); muBump(b); }, 1700); r++; ctx.later(round, 3400);
      }, muCap(MU_NAME[o]));
      row.append(b);
    });
    const ask = "Listen. Which instrument is it?"; ctx.stage.replaceChildren(...muNo(), radio, row); ctx.prompt(ask); ctx.later(hear, r ? 1900 : muTalk(ctx, ask));
  })();
}

/* ================= Read the Notes (7–8) ================= */
const MU_CLEF = `<g fill="none" stroke="${MU_INK}" stroke-width="5.500" stroke-linecap="round" stroke-linejoin="round"><path d="M31 67C24 66 22 56 30 53C40 49 49 58 46 69C42 83 21 83 13 70C5 55 17 42 27 31C36 21 41 8 36 -8C33 -18 26 -14 24 -4C21 12 27 34 31 58L36 92C38 105 25 110 19 102"/></g><circle cx="20" cy="100" r="5.500" fill="${MU_INK}"/>`;
const muY = i => 100 - i * 10;
/* the head of a note, its stem, and the short line under middle C */
const muHead = (x, i, col = MU_INK) => `${i === 0 ? `<path d="M${x - 19} 100H${x + 19}" stroke="${MU_INK}" stroke-width="3.500" stroke-linecap="round"/>` : ""}<path d="${i < 6 ? `M${x + 10} ${muY(i) - 2}V${muY(i) - 56}` : `M${x - 10} ${muY(i) + 2}V${muY(i) + 56}`}" stroke="${col}" stroke-width="4" stroke-linecap="round"/><ellipse cx="${x}" cy="${muY(i)}" rx="12.500" ry="9" transform="rotate(-20 ${x} ${muY(i)})" fill="${col}"/>`;
function readNotes(ctx, cfg) {
  muWarm(0, 16);
  const lv = cfg.lv, top = lv === 1 ? 4 : lv === 2 ? 7 : 9, tune = lv === 3, n = tune ? 4 : 6; let r = 0, last = -1;
  ctx.onExit(muStop);
  (function round() {
    ctx.pips(r, n); if (r >= n) return ctx.done();
    let seq = []; while (seq.length < (tune ? 4 : 1)) { const x = rnd(0, top); if (x !== last && Math.abs(x - (seq.length ? last : x)) < 5) { seq.push(x); last = x; } }
    let at = 0, busy = false, help = false, miss = 0;
    const W = 420, staff = el("div", "mustaff"), keys = el("div", "mukb"), xs = i => tune ? 130 + i * 74 : 230;
    function draw() {
      staff.innerHTML = `<svg viewBox="0 -44 ${W} 176" role="img" aria-label="Music staff with a note"><path d="${range(0, 4).map(i => `M8 ${i * 20}H${W - 8}`).join("")}" stroke="#8a82a8" stroke-width="3" stroke-linecap="round"/><path d="M8 0V80M${W - 8} 0V80" stroke="${MU_INK}" stroke-width="4" stroke-linecap="round"/><g transform="translate(14 0)">${MU_CLEF}</g>
        ${help ? range(0, top).map(i => `<text class="muabc" x="${W - 34 - (i % 2) * 22}" y="${muY(i) + 5}" fill="${MU_COL[i]}">${MU_ABC[i]}</text>`).join("") : ""}${seq.map((s, i) => muHead(xs(i), s, i < at ? "#2f9a43" : tune && i === at && !busy ? "#e8433f" : MU_INK)).join("")}
        ${seq.map((s, i) => i < at || (lv === 1 && r < 2) ? `<text class="muabc on" x="${xs(i)}" y="128">${MU_ABC[s]}</text>` : "").join("")}</svg>`;
    }
    const kb = range(0, top).map(i => {
      const b = btn("mukey", `<b>${lv < 3 || i % 7 === 0 ? MU_ABC[i] : ""}</b>`, null, MU_ABC[i] + (i > 6 ? " high" : "")); b.style.setProperty("--k", MU_COL[i]);
      b.addEventListener("pointerdown", e => { e.preventDefault(); press(i, b); }); b.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); press(i, b); } });
      keys.append(b); return b;
    });
    keys.style.setProperty("--n", top + 1); [0, 1, 3, 4, 5, 7, 8].filter(i => i < top).forEach(i => { const s = el("i", "mublack"); s.style.left = (i + 1) * 100 / (top + 1) + "%"; keys.append(s); });
    function press(i, b) {
      if (busy) return; muPlay("piano", muNote(i)); muBump(b);
      if (i !== seq[at]) { miss++; b.classList.add("no"); ctx.later(() => b.classList.remove("no"), 500); say(`That is ${MU_ABC[i]}. Look at the note again.`); if (miss >= 2 && !help) { help = true; draw(); } return; }
      at++; miss = 0; if (at < seq.length) return draw();
      busy = true; draw(); sfx.good(); burst(staff); say(tune ? "You read the whole tune! Listen." : `Yes! That note is ${MU_ABC[i]}.`);
      if (tune) seq.forEach((s, j) => ctx.later(() => { muPlay("piano", muNote(s)); muBump(kb[s]); }, 1900 + j * 430)); r++; ctx.later(round, tune ? 4400 : 2300);
    }
    draw(); ctx.stage.replaceChildren(...muNo(), staff, keys, ib("💡", "Show the letters", () => { help = !help; draw(); }));
    ctx.prompt(tune ? "Read the notes from left to right. Play each one on the piano." : lv === 1 && r < 2 ? `This note is ${MU_ABC[seq[0]]}. Find ${MU_ABC[seq[0]]} on the piano.` : "What note is this? Find it on the piano. Each step up the lines is one key to the right.");
  })();
}

/* ================= Make a Song (7–8) ================= */
function makeSong(ctx, cfg) {
  const rows = cfg.rows, S = cfg.steps, drums = !!cfg.drums, R = rows.length + (drums ? 1 : 0), id = "a" + ctx.age, INS = ["piano", "guitar", "flute", "bell"];
  store.songs = store.songs || {}; const box = store.songs[id] = store.songs[id] || { at: 0, list: [] };
  const blank = () => ({ ins: "piano", slow: false, on: [] }); while (box.list.length < 3) box.list.push(blank());
  let song = box.list[box.at], run = 0, playing = false, step = -1;
  const grid = el("div", "mugrid s" + S), cells = [], tabs = el("div", "mutabs"), band = el("div", "muins"), bar = el("div", "row mubar"), wrap = el("div", "musong");
  grid.style.setProperty("--s", S); grid.style.setProperty("--r", R);
  for (let y = 0; y < R; y++) for (let x = 0; x < S; x++) {
    const k = y * S + x, b = btn("mucell" + (x % 4 === 0 ? " bar" : "") + (x > 7 ? " h1" : " h0"), "", null, (drums && y === R - 1 ? "Drum" : MU_ABC[rows[rows.length - 1 - y]]) + ", beat " + (x + 1));
    b.style.setProperty("--k", drums && y === R - 1 ? "#6b5bd0" : MU_COL[rows[rows.length - 1 - y]]); b.dataset.k = k; grid.append(b); cells.push(b);
  }
  const ring = k => { const y = k / S | 0; drums && y === R - 1 ? muPlay("drum", 262, 0, .8) : muPlay(song.ins, muNote(rows[rows.length - 1 - y]), 0, .75, .32); };
  const paint = () => cells.forEach((c, k) => { c.classList.toggle("on", song.on.includes(k)); c.classList.toggle("now", playing && k % S === step); });
  function flip(k, want) { const has = song.on.includes(k); if (want === has) return; if (has) song.on.splice(song.on.indexOf(k), 1); else { song.on.push(k); if (!playing) ring(k); } paint(); save(); }
  /* tap a square, or draw a line of notes with one finger */
  let brush = null; const under = e => { const c = document.elementFromPoint(e.clientX, e.clientY); return c && c.dataset.k !== undefined && grid.contains(c) ? +c.dataset.k : -1; };
  grid.addEventListener("pointerdown", e => { const k = under(e); if (k < 0) return; e.preventDefault(); brush = !song.on.includes(k); flip(k, brush); });
  grid.addEventListener("pointermove", e => { if (brush === null) return; const k = under(e); if (k >= 0) flip(k, brush); });
  const up = () => { brush = null; }; ["pointerup", "pointercancel"].forEach(t => addEventListener(t, up)); ctx.onExit(() => { ["pointerup", "pointercancel"].forEach(t => removeEventListener(t, up)); muStop(); });
  grid.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.dataset.k) { e.preventDefault(); flip(+e.target.dataset.k, !song.on.includes(+e.target.dataset.k)); } });
  const go = btn("pill go", "", () => playing ? stop() : start(), "Play"), face = () => { go.innerHTML = playing ? '<span class="ic">⏹️</span><span class="tx">Stop</span>' : '<span class="ic">▶️</span><span class="tx">Play</span>'; };
  /* a phone shows the long song one half at a time */
  const half = h => { grid.classList.toggle("p1", !!h); turnBtn.innerHTML = h ? "◀ 1–8" : "9–16 ▶"; }, turnBtn = btn("pill muhalf", "", () => half(!grid.classList.contains("p1")), "Other half of the song");
  function stop() { playing = false; run++; step = -1; face(); paint(); }
  function start() {
    if (!song.on.length) { sfx.soft(); return say("Tap some squares first."); }
    playing = true; const me = ++run; step = -1; face(); hush();
    (function tick() { if (run !== me) return; step = (step + 1) % S; if (S > 8 && step % 8 === 0) half(step > 7); song.on.filter(k => k % S === step).forEach(ring); paint(); ctx.later(tick, song.slow ? 420 : 260); })();
  }
  function side() {
    tabs.replaceChildren(...box.list.map((x, i) => { const b = btn("mutab" + (i === box.at ? " on" : ""), `🎵 ${i + 1}`, () => { stop(); muStop(); box.at = i; song = box.list[i]; save(); side(); paint(); }, "Song " + (i + 1)); return b; }));
    band.replaceChildren(...INS.map(k => btn("muinst mini" + (song.ins === k ? " on" : ""), muArt(k), () => { song.ins = k; save(); side(); if (!playing) muPlay(k, muNote(4)); }, muCap(MU_NAME[k]))));
    pace.innerHTML = `<span class="ic">${song.slow ? "🐢" : "🐇"}</span><span class="tx">${song.slow ? "Slow" : "Fast"}</span>`;
  }
  const pace = btn("pill", "", () => { song.slow = !song.slow; save(); side(); }, "Speed");
  half(0); bar.append(go, ...(S > 8 ? [turnBtn] : []), pace, ib("🧽", "Clear", () => { stop(); song.on = []; save(); paint(); sfx.pop(); }), ib("✅", "All done", () => ctx.done()));
  face(); side(); paint(); const topRow = el("div", "mutop"); topRow.append(tabs, band); wrap.append(topRow, grid, bar);
  ctx.stage.replaceChildren(...muNo(), wrap); ctx.prompt("Tap squares to make a song. Then press Play. It saves by itself.");
}

/* ================= Beat Math (7–8) ================= */
/* each kind of note: how many beats, and its picture */
const muStem = x => `<path d="M${x} 60V16" ${muO(5)}/>`, muBlob = (x, full) => `<ellipse cx="${x}" cy="62" rx="13" ry="9.500" transform="rotate(-20 ${x} 62)" fill="${full ? MU_INK : "#fff"}" stroke="${MU_INK}" stroke-width="5"/>`;
const MU_VAL = {
  half: [2, "2 beats", muStem(62) + muBlob(50, false), "#3f8fe8"], one: [1, "1 beat", muStem(62) + muBlob(50, true), "#43b05c"], three: [3, "3 beats", muStem(60) + muBlob(48, false) + `<circle cx="74" cy="62" r="5" fill="${MU_INK}"/>`, "#8d5bd0"],
  pair: [1, "1 beat", muStem(44) + muStem(80) + `<path d="M42 15H82V27H42Z" fill="${MU_INK}"/>` + muBlob(32, true) + muBlob(68, true), "#ff8c32"], bit: [.5, "half a beat", muStem(58) + `<path d="M58 16Q62 30 76 38" fill="none" ${muO(6)}/>` + muBlob(46, true), "#e8433f"]
};
const muVal = k => `<svg class="munote" viewBox="0 0 100 80" aria-hidden="true">${MU_VAL[k][2]}</svg>`;
const MU_FILL = {
  1: [["one"], ["half"], ["one", "one"], ["one", "half"], ["half", "one"], ["one", "one", "one"]],
  2: [[["one"], ["half", "one"]], [["half"], ["one", "pair"]], [[], ["three", "one"]], [["pair"], ["half", "one"]], [["one", "pair"], ["one", "one"]], [[], ["half", "half"]]],
  3: [[["bit"], ["half", "one", "bit"]], [["bit", "one"], ["bit", "half"]], [["bit", "bit"], ["three"]], [["one", "bit"], ["one", "bit", "one"]], [["bit"], ["three", "bit"]], [["half", "bit"], ["one", "bit"]]]
};
function beatMath(ctx, cfg) {
  const lv = cfg.lv, n = 5, jobs = sample(MU_FILL[lv], n), tray = lv === 1 ? ["one", "half"] : lv === 2 ? ["one", "half", "three", "pair"] : ["bit", "one", "half", "three"], sum = a => a.reduce((s, k) => s + MU_VAL[k][0], 0); let r = 0;
  ctx.onExit(muStop);
  (function round() {
    ctx.pips(r, n); if (r >= n) return ctx.done();
    const J = jobs[r], given = lv === 1 ? J : J[0], want = lv === 1 ? 0 : J[1].length, bar = el("div", "mumeas"), info = el("div", "musum"), row = el("div", "row mutray"); let mine = [], busy = false;
    const words = want === 1 ? "one note" : want === 2 ? "two notes" : "three notes";
    const show = x => x === .5 ? "½" : x % 1 ? (x | 0) + "½" : x;
    function draw(now = -1) {
      const all = [...given, ...mine];
      bar.replaceChildren(...all.map((k, i) => { const b = btn("mublk" + (i < given.length ? " fix" : "") + (i === now ? " now" : ""), muVal(k), () => { if (busy || i < given.length) return; mine.splice(i - given.length, 1); sfx.pop(); draw(); }, MU_VAL[k][1]); b.style.setProperty("--w", MU_VAL[k][0]); b.style.setProperty("--k", MU_VAL[k][3]); return b; }));
      range(1, 3).forEach(i => { const t = el("i", "mubt"); t.style.left = i * 25 + "%"; bar.append(t); });
      info.innerHTML = `${all.map(k => show(MU_VAL[k][0])).join(" + ") || "0"} = <b>${show(sum(all))}</b> <small>of 4 beats</small>${want ? `<em>Use ${words}: ${mine.length} of ${want}</em>` : ""}`;
    }
    tray.forEach(k => {
      const b = btn("opt muvalbtn", muVal(k) + `<span>${MU_VAL[k][1]}</span>`, () => {
        if (busy) return; const s = sum([...given, ...mine, k]);
        if (s > 4) { wrong(b); return say("That is too many beats. Four beats fit in the box."); }
        mine.push(k); muPlay("piano", muNote(4), 0, .8); draw(); if (s < 4) { if (want && mine.length >= want) { sfx.soft(); say(`Not four beats yet. Tap a note in the box to take it out. Use ${words}.`); } return; }
        if (want && mine.length !== want) { sfx.soft(); say(`That makes four beats. Now try it with ${words}.`); busy = true; return void ctx.later(() => { mine = []; busy = false; draw(); }, 2600); }
        busy = true; sfx.good(); burst(bar); say("Four beats! Listen to it.");
        /* play the measure: notes on top, and a soft drum on every beat */
        let t = 0; const all = [...given, ...mine], B = 560; range(0, 3).forEach(i => ctx.later(() => muPlay("drum", 262, 0, .3), 2100 + i * B));
        all.forEach((q, i) => { const at = t, d = MU_VAL[q][0]; ctx.later(() => { draw(i); if (q === "pair") { muPlay("trumpet", muNote(4), 0, .8, .22); muPlay("trumpet", muNote(4), B / 2000, .8, .22); } else muPlay("trumpet", muNote(4), 0, .8, d * B / 1000 * .92); }, 2100 + at * B); t += d; });
        r++; ctx.later(round, 2100 + 4 * B + 900);
      }, MU_VAL[k][1]);
      b.style.setProperty("--k", MU_VAL[k][3]); row.append(b);
    });
    draw(); ctx.stage.replaceChildren(...muNo(), bar, info, row);
    ctx.prompt(want ? `Fill the box so the beats add up to four. Use ${words}.` : "Fill the box so the beats add up to four. Tap a note to put it in.");
  })();
}

/* ================= the shelf ================= */
[[2, 4], [3, 6], [4, 8]].forEach(([age, n]) => addTo(age, A("music", muArt("drum", "chico"), "Little Band", littleBand, { n })));
[[2, 4], [3, 6]].forEach(([age, n]) => addTo(age, A("music", muArt("trumpet", "chico"), "Loud or Quiet", loudQuiet, { kind: "loud", n })));
[[3, 4], [4, 6]].forEach(([age, n]) => addTo(age, A("music", muArt("guitar", "chico"), "Fast or Slow", loudQuiet, { kind: "fast", n })));
[5, 6, 7].forEach((age, i) => addTo(age, A("music", muArt("drum", "chico"), "Drum Along", drumAlong, { lv: i + 1 }), A("music", muArt("bell", "chico"), "High or Low", highLow, { lv: i + 1 }), A("music", muArt("violin", "chico"), "Which Instrument?", whichInstrument, { lv: i + 1 })));
[8, 9, 10].forEach((age, i) => addTo(age, A("music", muArt("piano", "chico"), "Read the Notes", readNotes, { lv: i + 1 }), A("music", muArt("flute", "chico"), "Make a Song", makeSong, [{ rows: [0, 1, 2, 4, 5], steps: 8 }, { rows: range(0, 7), steps: 8 }, { rows: range(0, 7), steps: 16, drums: true }][i]), A("music", muArt("tambourine", "chico"), "Beat Math", beatMath, { lv: i + 1 })));
