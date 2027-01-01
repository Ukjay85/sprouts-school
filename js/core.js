"use strict";
/* Shared helpers: page building, saved progress, voice, sounds, celebration. */

const app = document.getElementById("app");

/* Every rainbow in the app is drawn here with all seven colors of a real one:
   red, orange, yellow, green, blue, indigo, violet. The rainbow emoji is never
   shown as-is, because most devices draw it with fewer colors. */
const RAINBOW = `<svg class="rb" viewBox="0 0 100 58" fill="none" stroke-width="6.2" role="img" aria-label="rainbow">${
  ["#e8433f", "#ff8c32", "#ffd21f", "#3fae58", "#2f7fe0", "#3d3aa6", "#8f4fd0"].map((c, i) => { const r = 46 - i * 6; return `<path stroke="${c}" d="M${50 - r} 56A${r} ${r} 0 0 1 ${50 + r} 56"/>`; }).join("")}</svg>`;

/* Every sun with beams has exactly seven of them, so the sun emoji is never
   shown as-is either. */
const SUN7 = `<svg class="sun7" viewBox="0 0 100 100" role="img" aria-label="sun"><g fill="#ffb21f" stroke="#e8890c" stroke-width="2" stroke-linejoin="round"><path d="M50.0 4.0L44.0 20.6L56.0 20.6Z"/><path d="M86.0 21.3L69.3 27.0L76.7 36.3Z"/><path d="M94.8 60.2L80.0 50.7L77.3 62.4Z"/><path d="M70.0 91.4L68.1 73.9L57.4 79.1Z"/><path d="M30.0 91.4L42.6 79.1L31.9 73.9Z"/><path d="M5.2 60.2L22.7 62.4L20.0 50.7Z"/><path d="M14.0 21.3L23.3 36.3L30.7 27.0Z"/></g><circle cx="50" cy="50" r="25" fill="#ffd21f" stroke="#e8890c" stroke-width="3"/></svg>`;
const real = html => String(html).replace(/🌈/g, RAINBOW).replace(/[☀🌞]\uFE0F?/gu, SUN7);

function el(tag, cls, html) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html !== undefined) e.innerHTML = real(html);
  return e;
}
function btn(cls, html, fn, label) {
  const b = el("button", cls, html);
  b.type = "button";
  if (fn) b.addEventListener("click", fn);
  if (label) b.setAttribute("aria-label", label);
  return b;
}
/* A button with a picture and a word. In the younger room only the picture shows
   and the word is spoken when pressed, so no reading is needed. */
function ib(icon, text, fn, cls = "pill") {
  return btn(cls, `<span class="ic">${icon}</span><span class="tx">${text}</span>`, () => { if (document.body.classList.contains("young")) say(text); fn(); }, text);
}
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[rnd(0, a.length - 1)];
function shuffle(a) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const sample = (a, n) => shuffle(a).slice(0, n);
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

/* ---- saved on this device only ---- */
const SAVE = "sprout-school";
const store = { stars: 0, done: {}, stickers: [], name: "", voice: true, sound: true, music: true, breaks: true, breakMin: 20, stickersOn: true };
try { Object.assign(store, JSON.parse(localStorage.getItem(SAVE) || "{}")); } catch (e) { /* start fresh */ }
function save() { try { localStorage.setItem(SAVE, JSON.stringify(store)); } catch (e) { /* private window */ } }

/* ---- voice ---- */
let voice = null;
function chooseVoice() {
  const v = speechSynthesis.getVoices().filter(x => x.lang.startsWith("en"));
  voice = v.find(x => /Aria|Jenny|Samantha|Google US/.test(x.name)) || v.find(x => x.lang === "en-US") || v[0] || null;
}
if ("speechSynthesis" in window) { chooseVoice(); speechSynthesis.addEventListener?.("voiceschanged", chooseVoice); }
/* The recorded voice. Lines are recorded ahead of time (voice/record.py) and bundled
   into a few files under assets/voice. A line with no recording is read by the
   device's own voice instead, and noted so it can be recorded next time. */
let VOX = null, voxAudio = null, voxStop = null, voxRun = 0;
const voxPacks = {}, voxMissed = new Set();
/* The list of recordings. Its address carries the app's version, so a new game never meets an old list. */
const VOX_V = (/[?&]v=(\w+)/.exec((document.currentScript || {}).src || "") || [])[1] || "";
let voxTried = 0;
const voxLoad = fresh => { voxTried = Date.now(); return fetch("assets/voice/index.json" + (fresh ? "?t=" + voxTried : VOX_V ? "?v=" + VOX_V : ""), { cache: "no-cache" }).then(r => r.ok ? r.json() : null).then(j => { if (j) VOX = j; }).catch(() => {}); };
let voxReady = voxLoad();
/* A download can fail for a moment on a tablet, so ask up to three times before giving up. */
const voxWait = ms => new Promise(ok => setTimeout(ok, ms));
const voxGet = (n, left = 2) => fetch(`assets/voice/p${n}.bin`, { cache: left === 2 ? "no-cache" : "reload" }).then(r => { if (!r.ok) throw new Error("no pack"); return r.arrayBuffer(); }).catch(e => { if (!left) throw e; return voxWait(left === 2 ? 500 : 1500).then(() => voxGet(n, left - 1)); });
const voxPack = n => voxPacks[n] || (voxPacks[n] = voxGet(n).catch(e => { delete voxPacks[n]; throw e; }));
/* fetch the recordings a game is about to need, so its first lines start right away */
const voxWarm = lines => voxReady.then(() => lines.forEach(t => (voxParts(t) || []).forEach(([n]) => voxPack(n).catch(() => {}))));
function voxSentences(text) {
  const out = []; let cur = [];
  text.split(/\s+/).forEach(w => { if (!w) return; cur.push(w); if (/[.!?]$/.test(w)) { out.push(cur.join(" ")); cur = []; } });
  if (cur.length) out.push(cur.join(" "));
  return out;
}
/* A sentence built from random numbers is joined from recorded pieces, each starting at a number:
   "37 is less than 58." is "37 is less than" + "58.", and 247 is "200" + "47". */
function voxChunks(s) {
  const out = []; let cur = [];
  const cut = () => { if (cur.length) out.push(cur.join(" ")); cur = []; };
  s.split(" ").forEach(w => {
    const m = /^(\d+)([.,!?]*)$/.exec(w);
    if (!m) return cur.push(w);
    cut();
    const n = +m[1], r = n % 100;
    if (n > 100 && n < 1000 && r) { out.push(String(n - r)); cur.push(r + m[2]); } else cur.push(w);
  });
  cut();
  return out;
}
function voxParts(text) {
  if (!VOX) return null;
  text = text.trim().split(/\s+/).join(" ");
  if (VOX[text]) return [VOX[text]];
  const p = voxSentences(text).flatMap(s => VOX[s] ? [VOX[s]] : voxChunks(s).map(c => VOX[c]));
  if (p.length && p.every(Boolean)) return p;
  if (voxMissed.size < 400 && !voxMissed.has(text)) { voxMissed.add(text); try { localStorage.setItem("sprout-missed", JSON.stringify([...voxMissed])); } catch (e) {} }
  return null;
}
/* is Sprout in the middle of a line? (never trust it for longer than a long line lasts) */
let talkFrom = 0, devTalk = false;
const talking = () => talkFrom > 0 && Date.now() - talkFrom < 20000;
function hush() {
  voxRun++; talkFrom = 0;
  if (voxStop) voxStop();
  /* only bother the tablet's own voice if it was the one talking */
  if (devTalk) { devTalk = false; speechSynthesis.cancel(); }
}
function deviceSay(text) {
  if (text[0] === "~") { talkFrom = 0; return; }   /* a single letter sound: only her own recording will do */
  if (!("speechSynthesis" in window)) return;
  const u = new SpeechSynthesisUtterance(text);
  if (voice) u.voice = voice;
  u.rate = .85; u.pitch = 1.12;
  const run = voxRun; u.onend = u.onerror = () => { if (run === voxRun) talkFrom = 0; };
  devTalk = true; speechSynthesis.speak(u);
}
function say(text) { sayLine(text, false); }
function sayLine(text, again) {
  if (!store.voice || !text) return;
  hush();
  text = String(text); talkFrom = Date.now();
  const run = voxRun, parts = voxParts(text);
  if (!parts) {
    /* a line this list does not know: get the newest list once before the tablet's own voice steps in */
    const wait = !VOX ? voxReady.then(() => VOX || (voxReady = voxLoad(true))) : Date.now() - voxTried > 20000 ? (voxReady = voxLoad(true)) : null;
    if (!wait) return deviceSay(text);
    wait.then(() => { if (run !== voxRun) return; if (voxParts(text)) sayLine(text, again); else deviceSay(text); });
    return;
  }
  (async () => {
    try {
      for (const [n, off, len] of parts) {
        const buf = await voxPack(n);
        if (run !== voxRun) return;
        const url = URL.createObjectURL(new Blob([buf.slice(off, off + len)], { type: "audio/mpeg" }));
        /* One player for the whole app, emptied after every line, even one that was cut short.
           A tablet has only a few players; leaving old ones behind can lock up its sound and freeze it. */
        const a = voxAudio = voxAudio || new Audio();
        await new Promise((ok, bad) => {
          const free = then => x => { if (voxStop !== stop) return; voxStop = null; a.onended = a.onerror = null; a.pause(); a.removeAttribute("src"); a.load(); URL.revokeObjectURL(url); then(x); };
          const stop = () => free(ok)();
          voxStop = stop; a.onended = free(ok); a.onerror = free(bad); a.src = url; a.play().catch(free(bad));
        });
        if (run !== voxRun) return;
      }
      talkFrom = 0;
    } catch (e) {
      /* try her own voice once more; the tablet's voice is the last resort */
      if (run !== voxRun) return;
      if (again) return deviceSay(text);
      await voxWait(300); if (run === voxRun) sayLine(text, true);
    }
  })();
}

/* ---- sounds ---- */
let ac;
function tone(f, at = 0, len = .25, type = "sine", vol = .2) {
  if (!store.sound) return;
  ac = ac || new (window.AudioContext || window.webkitAudioContext)();
  if (ac.state === "suspended") ac.resume();
  const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(.001, t + len);
  o.connect(g).connect(typeof muMaster === "function" ? muMaster().top : ac.destination);
  o.start(t); o.stop(t + len);
}
const sfx = {
  good() { tone(660); tone(880, .1, .3); pupPlay("jump"); },
  soft() { tone(260, 0, .18, "triangle", .13); },
  pop() { tone(rnd(420, 760), 0, .1, "triangle", .25); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .12, .4)); },
  party() { [523, 659, 784, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, i * .2, .32, "triangle", .22)); }
};
const PRAISE = ["You did it!", "Great work!", "You kept trying!", "Wonderful thinking!", "Way to go!"];
/* Real things only: animals, plants and things that go. */
/* Sprout the puppy, the app's helper. */
const SPROUT = "assets/sprout.png";
/* Sprout moves: short looping clips. The still picture is the fallback, and is used when a device asks for less motion. */
const PUP_CLIPS = { idle: ["assets/sprout-idle.webp", 0], wave: ["assets/sprout-wave.webp", 5000], jump: ["assets/sprout-jump.webp", 4200], tilt: ["assets/sprout-tilt.webp", 5000] };
const PUP_STILL = matchMedia("(prefers-reduced-motion: reduce)").matches;
const pupSrc = clip => PUP_STILL ? SPROUT : PUP_CLIPS[clip][0];
const pupImg = (alt = "", clip = "idle") => `<img class="spup" data-clip="${clip}" src="${pupSrc(clip)}" alt="${alt}" onerror="this.onerror=null;this.src='${SPROUT}'">`;
let pupTimer = 0;
/* play one clip on every Sprout on screen, then go back to her idle loop */
function pupPlay(clip) {
  if (PUP_STILL) return;
  const pups = [...document.querySelectorAll("img.spup")].filter(i => !i.closest(".dance, .cheer"));
  if (!pups.length) return;
  clearTimeout(pupTimer);
  pups.forEach(i => { if (i.dataset.clip !== clip) { i.dataset.clip = clip; i.src = PUP_CLIPS[clip][0]; } });
  pupTimer = setTimeout(() => document.querySelectorAll("img.spup").forEach(i => { if (i.dataset.clip === clip && !i.closest(".dance, .cheer")) { i.dataset.clip = "idle"; i.src = PUP_CLIPS.idle[0]; } }), PUP_CLIPS[clip][1]);
}
new Image().src = pupSrc("idle");
const STICKERS = [..."🐬🦋🌈🐙🍓🐼🐝🦁🐢🐳🦊🌻🐧🐸🍉🦉🚂🐞🦒🐨⭐🌷🌳🚗🚜🚌🐘🐰🦆🌵🍎🚒"];
store.stickers = store.stickers.filter(s => STICKERS.includes(s));
const SHARE = ["What will you try next?"];

/* A little burst of colored dots from whatever the child just got right. */
function burst(node) {
  if (!node || !node.isConnected) return;
  const r = node.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  ["#f2685f", "#ffd21f", "#22b0a8", "#8f6fe0", "#f77fb0", "#ee8420", "#5fb04a", "#3f9be8", "#ffd21f", "#f2685f"].forEach((c, i, a) => {
    const d = el("i", "bdot"), ang = i / a.length * 6.283, far = 60 + Math.random() * 70;
    d.style.cssText = `left:${x}px;top:${y}px;background:${c}`;
    document.body.append(d);
    const an = d.animate([{ transform: "translate(-50%,-50%) scale(1)", opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(ang) * far}px), calc(-50% + ${Math.sin(ang) * far}px)) scale(.3)`, opacity: 0 }], { duration: 620, easing: "cubic-bezier(.2,.7,.3,1)" });
    an ? an.onfinish = () => d.remove() : d.remove();
  });
}
/* Balloons that float up; a child can pop them. Real balloon colors, in rainbow order. */
const BALLOON_COLORS = ["#e8433f", "#ff8c32", "#ffcb2b", "#43b05c", "#2f7fe0", "#5a55c9", "#8d5bd0"];
function balloons(layer, n, secs, spread, low) {
  for (let i = 0; i < n; i++) {
    const c = BALLOON_COLORS[i % 7], b = el("div", "balloon", `<svg viewBox="0 0 60 110"><path d="M30 76Q26 92 32 108" fill="none" stroke="#6b6480" stroke-width="2" stroke-linecap="round"/><ellipse cx="30" cy="38" rx="26" ry="33" fill="${c}" stroke="#2b2350" stroke-width="3"/><path d="M25 70H35L30 78Z" fill="${c}" stroke="#2b2350" stroke-width="3" stroke-linejoin="round"/><ellipse cx="20" cy="24" rx="6" ry="10" fill="#fff" opacity=".55" transform="rotate(-22 20 24)"/></svg>`);
    b.style.left = 4 + (i * 37 % 88) + "%";
    /* "low" balloons start already in view and float up slowly, so small hands can pop them */
    if (low) { b.style.bottom = -8 + Math.random() * 34 + "vh"; b.style.setProperty("--rise", "-62vh"); }
    b.style.animationDuration = secs * (.8 + Math.random() * .35) + "s";
    b.style.animationDelay = Math.random() * spread + "s";
    b.addEventListener("pointerdown", () => { if (b.dataset.x) return; b.dataset.x = 1; sfx.pop(); burst(b); b.remove(); });
    b.addEventListener("animationend", () => b.remove());
    layer.append(b);
  }
}
/* The finish-line party. Ages 2 to 4: three seconds of Sprout dancing with balloons to pop, then the
   finish card. Ages 5 to 7: a smaller one, a few balloons drifting past the card. */
function party(young, then) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!young || still) {
    sfx.win(); confetti(); then();
    if (!still) { const l = el("div", "party small"); document.body.append(l); balloons(l, 5, 6.5, .8); setTimeout(() => l.remove(), 8600); }
    return;
  }
  const l = el("div", "party");
  l.append(el("div", "dance", pupImg("Sprout the puppy dancing", "jump")));
  document.body.append(l);
  sfx.party(); confetti(); balloons(l, 10, 3.4, .25, true);
  setTimeout(() => l.classList.add("bye"), 2750);
  setTimeout(() => { if (!l.isConnected) return; l.remove(); then(); }, 3000);
}
function confetti() {
  for (let i = 0; i < 26; i++) {
    const c = el("div", "conf", pick(["🌸", "⭐", "🍃", "🎈", "🌼", "💜"]));
    c.style.left = rnd(0, 96) + "vw";
    c.style.animationDelay = Math.random() * .8 + "s";
    document.body.append(c);
    setTimeout(() => c.remove(), 3600);
  }
}

/* ---- screens: leaving one always stops its timers ---- */
let leaving = [];
function screen(node, room, young) {
  document.body.classList.toggle("young", !!young);
  leaving.forEach(f => f());
  leaving = [];
  hush();
  document.querySelectorAll(".veil, .party").forEach(v => v.remove());
  document.documentElement.style.setProperty("--room", room || "#2d9cdb");
  app.replaceChildren(node);
  try { softPage(node); } catch (e) { /* the music must never stop a page from opening */ }
  scrollTo(0, 0);
}
function topbar(title, back, ...extra) {
  const t = el("div", "top");
  const h = el("h1"); h.textContent = title;
  t.append(btn("round", "⬅️", back, "Go back"), h, ...extra);
  return t;
}

/* Runs one activity. ctx is everything a lesson or game may use. */
function playActivity(act, ageInfo, back) {
  const root = el("div", "play");
  let lastSaid = "";
  const again = () => playActivity(act, ageInfo, back);
  /* The little ones get a picture-book screen: the game on top, Sprout and what
     to do in a strip along the bottom. The big ones get Sprout in a side panel. */
  root.classList.add(ageInfo.age <= 4 ? "dock" : "side");
  /* In the 7–8 room Sprout asks each new question once, after she finishes what she was saying.
     The same instruction is not read again every round; a tap on Sprout repeats it. */
  const big = ageInfo.age >= 8;
  let asked = "", line = [], pumping = false;
  const pump = () => {
    pumping = false; if (!line.length) return;
    if (!talking()) say(line.shift());
    if (line.length) { pumping = true; ctx.later(pump, 140); }
  };
  const queue = () => { if (!pumping) { pumping = true; ctx.later(pump, 30); } };
  let earned = 0;
  if (big) root.classList.add("g1");
  root.classList.add("g-" + (act.eng || "x"), "a-" + act.area);
  if (!["coloring", "painting", "writingPad"].includes(act.eng)) root.classList.add("sc");
  const prompt = el("p", "prompt"), pips = el("div", "pips"), stage = el("div", "stage"), head = el("div", "phead"), foot = el("div", "pfoot"), ttl = el("h1");
  prompt.setAttribute("aria-live", "polite");
  ttl.textContent = act.name;
  head.append(btn("round", "⬅️", back, "Go back"), ttl, pips, btn("round", "🔊", () => say(lastSaid), "Hear it again"));
  foot.append(btn("ppup", pupImg(), () => say(lastSaid), "Sprout says it again"), prompt);
  root.append(head, stage, foot);
  screen(root, ageInfo.color, ageInfo.age <= 4);

  let alive = true;
  const timers = new Set();
  leaving.push(() => { alive = false; timers.forEach(clearTimeout); });
  const ctx = {
    age: ageInfo.age, stage, act, info: ageInfo,
    alive: () => alive,
    onExit: f => leaving.push(f),
    prompt(text, spoken) {
      if (text !== prompt.textContent) { prompt.classList.remove("ask"); void prompt.offsetWidth; prompt.classList.add("ask"); }
      prompt.textContent = text; prompt.classList.toggle("long", text.length > 85); lastSaid = spoken || text;
      if (!big) return say(lastSaid);
      line = []; ctx.fresh = lastSaid !== asked;
      if (ctx.fresh) { asked = lastSaid; line.push(lastSaid); queue(); }
    },
    fresh: true,
    /* a word to listen to: it comes after the question */
    hear(word) { line.push(word); queue(); },
    /* thinking games: a working answer earns one star, a smarter one up to three */
    stars(n) { earned = Math.max(1, Math.min(3, Math.round(n) || 1)); },
    later(f, ms) { const t = setTimeout(() => { timers.delete(t); if (alive) f(); }, ms); timers.add(t); return t; },
    pips(i, n) { pips.replaceChildren(...range(1, n).map(k => el("i", k <= i ? "on" : ""))); },
    freeplay() { stage.append(ib("✅", "All done", () => ctx.done())); },
    done() {
      if (!alive) return;
      alive = false;
      const key = ageInfo.age + ":" + act.name;
      store.stars++;
      store.done[key] = (store.done[key] || 0) + 1;
      const fresh = store.stickersOn ? STICKERS.filter(s => !store.stickers.includes(s)) : [];
      const st = fresh.length ? pick(fresh) : null;
      if (st) store.stickers.push(st);
      save();
      const msg = pick(PRAISE), share = pick(SHARE), v = el("div", "veil"), p = el("div", "panel");
      p.append(el("div", "cheer", pupImg("Sprout the puppy", "jump")), el("h2", "", msg), el("div", "sticker popin", st || ageInfo.plant || "🌼"));
      if (earned) p.append(el("div", "g1stars", "⭐".repeat(earned) + '<span class="off">' + "⭐".repeat(3 - earned) + "</span>"));
      if (st) p.append(el("p", "", "A new sticker for your book!"));
      p.append(el("p", "", share));
      const r = el("div", "row");
      r.append(ib("🔁", "Again", again), ib("⬅️", "Pick another", back, "pill go"));
      p.append(r); v.append(p);
      const young = ageInfo.age <= 4;
      if (young) say(msg);
      party(young, () => { document.body.append(v); say(young ? share : msg + " " + share); });
    }
  };
  act.run(ctx);
}

/* On a computer the mouse can grab a picture or some highlighted words and drag those instead of the game piece.
   Nothing in the app uses that kind of dragging, so it is switched off everywhere. */
document.addEventListener("dragstart", e => e.preventDefault());
