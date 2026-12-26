"use strict";
/* The writing pad. Print letters are drawn from strokes so we can show where to
   start and which stroke comes next. Units: top line 0, middle 50, baseline 100, tail 150. */
const RING = "M54 62A25 25 0 1 0 54 88", BUMP = "M12 62A25 25 0 1 1 12 88", HUMP = "M8 72C14 44 52 42 52 72V100";
const STROKES = {
  A: [80, "M40 0L5 100", "M40 0L75 100", "M18 62H62"], B: [66, "M8 0V100", "M8 0H30A24 24 0 0 1 30 48H8", "M8 48H33A26 26 0 0 1 33 100H8"],
  C: [80, "M76 20A42 50 0 1 0 76 80"], D: [76, "M8 0V100", "M8 0H25A45 50 0 0 1 25 100H8"],
  E: [62, "M8 0V100", "M8 0H58", "M8 48H50", "M8 100H58"], F: [62, "M8 0V100", "M8 0H58", "M8 48H50"],
  G: [88, "M76 20A42 50 0 1 0 84 58H54"], H: [76, "M8 0V100", "M68 0V100", "M8 50H68"], I: [60, "M30 0V100", "M10 0H50", "M10 100H50"],
  J: [56, "M46 0V72C46 108 6 108 6 76"], K: [68, "M8 0V100", "M62 0L8 58", "M24 42L64 100"], L: [60, "M8 0V100H56"],
  M: [90, "M8 0V100", "M8 0L45 70L82 0", "M82 0V100"], N: [76, "M8 0V100", "M8 0L68 100", "M68 100V0"], O: [86, "M43 0A40 50 0 1 0 43.5 0"],
  P: [66, "M8 0V100", "M8 0H32A26 26 0 0 1 32 52H8"], Q: [90, "M43 0A40 50 0 1 0 43.5 0", "M54 70L86 104"],
  R: [68, "M8 0V100", "M8 0H32A26 26 0 0 1 32 52H8", "M30 52L64 100"], S: [74, "M64 16C52 -6 10 -6 10 24C10 52 66 44 66 74C66 108 14 106 6 82"],
  T: [80, "M40 0V100", "M5 0H75"], U: [76, "M8 0V65C8 112 68 112 68 65V0"], V: [80, "M5 0L40 100L75 0"], W: [104, "M5 0L28 100L52 12L76 100L99 0"],
  X: [74, "M6 0L68 100", "M68 0L6 100"], Y: [76, "M5 0L38 50", "M71 0L38 50V100"], Z: [74, "M8 0H66L6 100H68"],
  a: [64, RING, "M58 50V100"], b: [64, "M8 0V100", BUMP], c: [58, "M54 60A25 25 0 1 0 54 90"], d: [64, RING, "M58 0V100"], e: [64, "M9 75H58A25 25 0 1 0 51 92"],
  f: [50, "M48 8C40 -4 22 -2 22 22V100", "M6 50H42"], g: [64, RING, "M58 50V128C58 154 20 156 10 136"], h: [58, "M8 0V100", HUMP], i: [26, "M13 50V100", "M13 28V29"],
  j: [40, "M32 50V130C32 152 10 152 4 138", "M32 28V29"], k: [52, "M8 0V100", "M46 50L8 80", "M20 71L48 100"], l: [24, "M12 0V100"],
  m: [84, "M8 50V100", "M8 68C12 44 42 44 42 68V100", "M42 68C46 44 76 44 76 68V100"], n: [58, "M8 50V100", HUMP], o: [66, "M33 50A25 25 0 1 0 33.5 50"],
  p: [64, "M8 50V150", BUMP], q: [64, RING, "M58 50V150"], r: [46, "M8 50V100", "M8 72C12 52 28 46 42 54"], s: [52, "M44 58C36 46 10 48 10 62C10 76 46 72 46 86C46 104 14 104 6 92"],
  t: [46, "M22 15V100", "M6 50H40"], u: [58, "M8 50V80C8 106 50 106 50 78V50", "M50 50V100"], v: [56, "M6 50L28 100L50 50"], w: [78, "M5 50L22 100L39 55L56 100L73 50"],
  x: [54, "M6 50L48 100", "M48 50L6 100"], y: [60, "M6 50L30 100", "M54 50L6 150"], z: [56, "M8 50H48L6 100H50"],
  0: [70, "M35 0A28 50 0 1 0 35.5 0"], 1: [44, "M12 18L32 0V100"], 2: [70, "M8 24C10 -8 62 -8 60 28C58 56 20 76 6 100H64"], 3: [70, "M8 12C24 -8 60 -2 58 24C57 44 40 48 28 48C48 48 64 56 62 76C58 106 16 106 6 84"],
  4: [72, "M22 0L8 60H66", "M50 0V100"], 5: [70, "M14 0V44C34 32 64 42 62 70C60 104 18 106 6 86", "M14 0H58"], 6: [70, "M52 2C20 14 8 48 8 72C8 108 62 108 62 72C62 40 16 40 9 68"],
  7: [68, "M6 0H62L24 100"], 8: [70, "M56 16C48 -6 10 -4 12 24C14 50 62 46 62 76C62 108 6 108 6 76C6 48 56 50 57 24C57 20 57 18 56 16"], 9: [66, "M58 26C56 -8 8 -8 8 28C8 60 56 60 58 26V100"],
  /* first lines, for little hands */
  "❘": [40, "M20 0V100"], "―": [120, "M5 50H115"], "╱": [90, "M80 0L10 100"], "◯": [110, "M55 0A50 50 0 1 0 55.5 0"], "∿": [200, "M5 50C25 -10 45 -10 65 50C85 110 105 110 125 50C145 -10 165 -10 185 50"], "⋀": [200, "M5 100L38 0L71 100L104 0L137 100L170 0L195 80"], "✚": [110, "M55 0V100", "M5 50H105"]
};
const AZ = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"], az = AZ.map(c => c.toLowerCase());
const PADS = {
  lines: { name: "〰️ Lines", list: ["❘", "―", "╱", "◯", "✚", "∿", "⋀"] },
  upper: { name: "ABC", list: AZ }, lower: { name: "abc", list: az }, num: { name: "123", list: [..."0123456789"] },
  words: { name: "Words", list: ["cat", "dog", "sun", "mom", "dad", "love", "play", "fish", "tree", "happy", "jump", "queen"] },
  cupper: { name: "𝒜ℬ𝒞 Cursive", list: AZ, cur: true }, clower: { name: "𝒶𝒷𝒸 cursive", list: az, cur: true },
  cwords: { name: "Cursive words", list: ["cat", "sun", "love", "home", "smile", "happy", "Mom", "Dad"], cur: true },
  name: { name: "My name", list: [] }
};
const LINE_NAMES = { "❘": "down", "―": "across", "╱": "slanted", "◯": "round and round", "✚": "down, then across", "∿": "wavy", "⋀": "zig zag" };
const CURSIVE = '"Playwrite US Trad","Segoe Script","Snell Roundhand",cursive';
const svgPath = d => { const p = document.createElementNS("http://www.w3.org/2000/svg", "path"); p.setAttribute("d", d); return p; };

/* Saved writing pages live in this device's own storage, with the date, so a
   grown-up can compare a child's writing from week to week. */
const pagesDB = {
  open() {
    return this.p || (this.p = new Promise((res, rej) => {
      const r = indexedDB.open("sprout-school", 2);
      r.onupgradeneeded = () => ["pages", "art"].forEach(n => { if (!r.result.objectStoreNames.contains(n)) r.result.createObjectStore(n, { keyPath: "id", autoIncrement: true }); });
      r.onsuccess = () => { r.result.onversionchange = () => { r.result.close(); this.p = null; }; res(r.result); };
      r.onerror = () => rej(r.error);
    }));
  },
  async run(mode, fn, box = "pages") {
    const db = await this.open();
    return new Promise((res, rej) => {
      const tx = db.transaction(box, mode), rq = fn(tx.objectStore(box));
      tx.oncomplete = () => res(rq && rq.result);
      tx.onerror = tx.onabort = () => rej(tx.error);
    });
  },
  add: rec => pagesDB.run("readwrite", s => s.add(rec)),
  all: () => pagesDB.run("readonly", s => s.getAll()),
  keys: () => pagesDB.run("readonly", s => s.getAllKeys()),
  del: id => pagesDB.run("readwrite", s => s.delete(id))
};
/* the children's pictures (js/art.js) sit in their own box */
const artDB = {
  put: rec => pagesDB.run("readwrite", s => s.put(rec), "art"),
  all: () => pagesDB.run("readonly", s => s.getAll(), "art"),
  keys: () => pagesDB.run("readonly", s => s.getAllKeys(), "art"),
  del: id => pagesDB.run("readwrite", s => s.delete(id), "art")
};
const MAX_PAGES = 300;

function writingPad(ctx, cfg = {}) {
  let set = cfg.set || "upper", idx = 0, pen = "#2f5fe0", erase = false, guides = [], ink = [], cur = null, W = 0, H = 0, U = 1, animating = 0;
  ctx.stage.className = "";
  const wp = el("div", "wp"), tabs = el("div", "tabs"), letters = el("div", "letters"), pad = el("div", "pad"), tools = el("div", "tools");
  const cv = el("canvas"), g = cv.getContext("2d"), layer = el("canvas"), ig = layer.getContext("2d");
  cv.setAttribute("aria-label", "Writing pad. Trace the letters with a finger, pen or mouse.");
  pad.append(cv);
  const nameBox = el("input"); nameBox.type = "text"; nameBox.maxLength = 12; nameBox.placeholder = "Type your name"; nameBox.value = store.name; nameBox.setAttribute("aria-label", "Your name");
  nameBox.addEventListener("input", () => { store.name = nameBox.value; save(); fresh(false); });
  const text = () => set === "name" ? (store.name.replace(/[^A-Za-z ]/g, "").trim() || "Me") : PADS[set].list[idx];
  const letterSize = () => (ctx.age <= 4 ? 118 : 88) * (innerWidth < 640 ? .75 : 1);

  Object.entries(PADS).filter(([k, p]) => p.g1 ? k === set : cfg.only ? k === set : (ctx.age > 4 || !/^c|words/.test(k))).forEach(([k, p]) => { const b = btn("", p.name, () => { set = k; idx = 0; tabsOn(); fresh(); }); b.dataset.k = k; tabs.append(b); });
  function tabsOn() {
    [...tabs.children].forEach(b => b.classList.toggle("on", b.dataset.k === set));
    letters.className = "letters" + (PADS[set].cur ? " cur" : "");
    letters.replaceChildren(...(set === "name" ? [nameBox] : PADS[set].list.map((t, i) => btn("", t, () => { idx = i; fresh(); }, LINE_NAMES[t]))));
  }
  const more = () => letters.classList.toggle("more", letters.scrollWidth - letters.clientWidth - letters.scrollLeft > 6);
  letters.addEventListener("scroll", more);
  function speak() {
    const t = text();
    if (set === "lines") return ctx.prompt(`Trace the lines: ${LINE_NAMES[t]}.`);
    if (set === "name") return ctx.prompt("Write your name!");
    if (PADS[set].g1) return ctx.prompt(/^g1s/.test(set) ? "Trace the sentence. Then write it on your own." : `Trace the ${/^g1n/.test(set) ? "number" : "word"} ${t}. Then write it on your own.`);
    const kind = set === "num" ? "number " : set.endsWith("upper") ? "big " : set.endsWith("lower") ? "little " : "";
    ctx.prompt(`Trace the ${PADS[set].cur ? "cursive " : ""}${kind}${t}. Then write your own.`);
  }
  function fresh(talk = true) {
    ink = []; animating++;
    [...letters.children].forEach((b, i) => b.classList?.toggle("on", set !== "name" && i === idx));
    const on = set !== "name" && letters.children[idx];
    if (on) letters.scrollLeft = on.offsetLeft - letters.offsetLeft - (letters.clientWidth - on.offsetWidth) / 2;
    more();
    layout(); if (talk) speak();
  }

  /* place copies of the letter along the rows: trace, trace, one to copy, then blank */
  function layout() {
    const dpr = devicePixelRatio || 1;
    W = pad.clientWidth; U = letterSize() / 100;
    const t = text(), curs = PADS[set].cur, left = Math.min(66, W * .1);
    /* a whole sentence is written smaller so it fits on one line */
    if (!curs && t.length > 6) U = Math.min(U, (W - left - 24) / [...t].reduce((s, c) => s + (c === " " ? 40 : STROKES[c][0] + 12), 0));
    let w = curs ? 0 : [...t].reduce((s, c) => s + (c === " " ? 40 : STROKES[c][0] + 12), 0) * U, font = "", cs = 1;
    if (curs) {
      /* size cursive so the small letters reach the middle line */
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.font = `100px ${CURSIVE}`;
      const cap = g.measureText("H").actualBoundingBoxAscent, xh = g.measureText("x").actualBoundingBoxAscent;
      cs = Math.min(100 * U / cap, set === "cupper" ? 9 : 54 * U / xh) * 100;
      font = `${cs}px ${CURSIVE}`; g.font = font; w = g.measureText(t).width + 22 * U;
    }
    const room = W - left - 14;
    if (w > room) { const k = room / w; U *= k; w *= k; if (curs) { cs *= k; font = `${cs}px ${CURSIVE}`; } }
    /* fit the page on the screen: shrink a little, and drop to two rows before the letters get small */
    cv.style.height = "3000px";
    const top = pad.getBoundingClientRect().top + scrollY, rest = Math.max(0, document.documentElement.scrollHeight - top - pad.offsetHeight);
    const fit = n => (innerHeight - top - 34 - rest - 10) / (196 * n + 16);
    rows = fit(3) < U * .8 ? 2 : 3;
    const kf = Math.min(1, Math.max(fit(rows) / U, .6));
    if (kf < 1) { U *= kf; w *= kf; if (curs) { cs *= kf; font = `${cs}px ${CURSIVE}`; } }
    const rowH = 196 * U; H = rowH * rows + 16 * U;
    [cv, layer].forEach(c => { c.width = W * dpr; c.height = H * dpr; });
    cv.style.height = H + "px";
    g.setTransform(dpr, 0, 0, dpr, 0, 0); ig.setTransform(dpr, 0, 0, dpr, 0, 0);
    const gapped = w + 30 * U, per = Math.max(1, Math.floor((room + 30 * U) / gapped));
    guides = [];
    for (let r = 0; r < rows; r++) for (let i = 0; i < (r === rows - 1 ? 1 : per); i++) guides.push({ x: left + 8 + i * gapped, y: 30 * U + r * rowH, r: rows === 2 && r ? 2 : r, first: i === 0, t, w, font });
    guides.forEach(gd => { gd.pts = curs ? inkPoints(gd) : strokePoints(gd); });
    left0 = left; draw();
  }
  let left0 = 60, rows = 3;
  function eachStroke(gd, fn) {
    let x = gd.x, n = 0;
    for (const c of gd.t) { if (c === " ") { x += 40 * U; continue; } STROKES[c].slice(1).forEach(d => fn(d, x, n++)); x += (STROKES[c][0] + 12) * U; }
  }
  function strokePoints(gd) {
    const out = [];
    eachStroke(gd, (d, x) => { const p = svgPath(d), L = p.getTotalLength(); for (let s = 0; s <= L; s += 6) { const q = p.getPointAtLength(s); out.push([x + q.x * U, gd.y + q.y * U]); } });
    return out;
  }
  function inkPoints(gd) {
    const c = el("canvas"), k = c.getContext("2d", { willReadFrequently: true }), out = [], ox = 20 * U;
    c.width = Math.ceil(gd.w + ox * 2); c.height = Math.ceil(196 * U);
    k.font = gd.font; k.fillText(gd.t, ox, 130 * U);
    const px = k.getImageData(0, 0, c.width, c.height).data;
    for (let y = 0; y < c.height; y += 4) for (let x = 0; x < c.width; x += 4) if (px[(y * c.width + x) * 4 + 3] > 120) out.push([gd.x + x - ox, gd.y + y - 30 * U]);
    return out;
  }

  function lines() {
    g.clearRect(0, 0, W, H);
    for (let r = 0; r < rows; r++) {
      const y = 30 * U + r * 196 * U;
      g.lineWidth = 2; g.setLineDash([]); g.strokeStyle = "#6bb4ea";
      [0, 100].forEach(k => { g.beginPath(); g.moveTo(0, y + k * U); g.lineTo(W, y + k * U); g.stroke(); });
      g.strokeStyle = "#f29bb0"; g.setLineDash([12, 9]);
      g.beginPath(); g.moveTo(0, y + 50 * U); g.lineTo(W, y + 50 * U); g.stroke();
    }
    g.setLineDash([]); g.strokeStyle = "#f07a8c"; g.beginPath(); g.moveTo(left0 - 8, 0); g.lineTo(left0 - 8, H); g.stroke();
  }
  function guide(gd) {
    if (gd.font) {
      g.font = gd.font; g.textBaseline = "alphabetic"; g.fillStyle = gd.r === 1 ? "#d9d5e6" : "#bdb6d3";
      return g.fillText(gd.t, gd.x, gd.y + 100 * U);
    }
    g.save(); g.lineCap = g.lineJoin = "round";
    eachStroke(gd, (d, x) => {
      g.save(); g.translate(x, gd.y); g.scale(U, U);
      g.lineWidth = gd.r === 1 ? 4 : 11; g.strokeStyle = gd.r === 1 ? "#a79fc4" : "#d5cfe6";
      if (gd.r === 1) g.setLineDash([1, 9]);
      const p = new Path2D(d); g.stroke(p);
      if (gd.r === 0) { g.lineWidth = 2; g.strokeStyle = "#8a80ad"; g.setLineDash([6, 6]); g.stroke(p); }
      g.restore();
    });
    /* green numbered dots show where each stroke starts */
    if (gd.r === 0 && gd.first && gd.t.length === 1) {
      const used = [];
      eachStroke(gd, (d, x, n) => {
        const p = svgPath(d), q = p.getPointAtLength(0); let dx = q.x;
        while (used.some(u => Math.hypot(u[0] - dx, u[1] - q.y) < 17)) dx += 18;
        used.push([dx, q.y]);
        g.fillStyle = "#23934a"; g.beginPath(); g.arc(x + dx * U, gd.y + q.y * U, 9 * U + 2, 0, 7); g.fill();
        g.fillStyle = "#fff"; g.font = `bold ${13 * U + 2}px sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(n + 1, x + dx * U, gd.y + q.y * U + 1);
      });
    }
    g.restore();
  }
  function stroke(s) {
    ig.globalCompositeOperation = s.erase ? "destination-out" : "source-over";
    ig.strokeStyle = s.c; ig.lineWidth = s.erase ? 34 : 8 * U + 2; ig.lineCap = ig.lineJoin = "round";
    ig.beginPath(); s.p.forEach((q, i) => ig[i ? "lineTo" : "moveTo"](...q)); if (s.p.length === 1) ig.lineTo(s.p[0][0] + .1, s.p[0][1]); ig.stroke();
  }
  function draw() { lines(); guides.forEach(guide); ig.clearRect(0, 0, W, H); ink.forEach(stroke); g.drawImage(layer, 0, 0, W, H); }

  const at = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  cv.addEventListener("pointerdown", e => { if (cur) return; cv.setPointerCapture(e.pointerId); animating++; cur = { id: e.pointerId, c: pen, erase, p: [at(e)] }; ink.push(cur); draw(); });
  cv.addEventListener("pointermove", e => { if (!cur || e.pointerId !== cur.id) return; (e.getCoalescedEvents?.() || []).concat(e).forEach(v => cur.p.push(at(v))); draw(); });
  ["pointerup", "pointercancel"].forEach(t => cv.addEventListener(t, e => { if (cur && e.pointerId === cur.id) cur = null; }));

  /* show how: a pencil draws the first letter */
  function demo() {
    const me = ++animating, gd = guides[0], t0 = performance.now(), segs = [];
    if (!gd) return;
    if (!gd.font) eachStroke(gd, (d, x) => { const p = svgPath(d); segs.push({ p, x, L: p.getTotalLength() }); });
    const total = gd.font ? gd.w * 1.4 : segs.reduce((s, q) => s + q.L + 25, 0) * U;
    (function frame(now) {
      if (me !== animating || !ctx.alive()) return;
      let go = Math.max(0, now - t0) * .13, tip = null; const end = go >= total;
      draw(); g.save();
      if (gd.font) {
        g.beginPath(); g.rect(0, 0, gd.x + go / 1.4, H); g.clip(); g.fillStyle = "#e4572e"; g.font = gd.font; g.textBaseline = "alphabetic"; g.fillText(gd.t, gd.x, gd.y + 100 * U);
        tip = [gd.x + go / 1.4, gd.y + 80 * U];
      } else {
        g.strokeStyle = "#e4572e"; g.lineWidth = 9 * U; g.lineCap = g.lineJoin = "round"; go /= U;
        for (const s of segs) {
          const L = Math.min(go, s.L); g.beginPath();
          for (let k = 0; k <= L; k += 2) { const q = s.p.getPointAtLength(k); tip = [s.x + q.x * U, gd.y + q.y * U]; g[k ? "lineTo" : "moveTo"](...tip); }
          g.lineTo(tip[0] + .1, tip[1]); g.stroke(); go -= s.L + 25; if (go < 0) break;
        }
      }
      g.restore();
      if (tip && !end) { g.font = '40px "Segoe UI Emoji","Apple Color Emoji",sans-serif'; g.fillStyle = "#000"; g.textBaseline = "bottom"; g.textAlign = "left"; g.save(); g.translate(...tip); g.scale(-1, 1); g.fillText("✏️", -42, 6); g.restore(); }
      if (end) ctx.later(() => { if (me === animating) draw(); }, 900); else requestAnimationFrame(frame);
    })(t0);
  }

  function pageLabel() {
    const t = text();
    return { lines: "Lines: " + LINE_NAMES[t], upper: "Big " + t, lower: "Little " + t, num: "Number " + t, words: "Word: " + t,
      cupper: "Cursive big " + t, clower: "Cursive little " + t, cwords: "Cursive word: " + t, name: "My name" }[set]
      || (/^g1w/.test(set) ? "Word: " + t : /^g1s/.test(set) ? "Sentence: " + t : /^g1n/.test(set) ? "Number " + t : "My writing");
  }
  async function savePage() {
    if (!ink.length) { sfx.soft(); return say("Write something first. Then save it."); }
    animating++; draw();
    const k = Math.min(1, 800 / cv.width), c = el("canvas"), x = c.getContext("2d");
    c.width = cv.width * k; c.height = cv.height * k;
    x.fillStyle = "#fffdf6"; x.fillRect(0, 0, c.width, c.height); x.drawImage(cv, 0, 0, c.width, c.height);
    try {
      await pagesDB.add({ date: Date.now(), set, label: pageLabel(), name: store.name, img: c.toDataURL("image/jpeg", .82) });
      const keys = await pagesDB.keys();
      for (const old of keys.slice(0, Math.max(0, keys.length - MAX_PAGES))) await pagesDB.del(old);
      sfx.good(); say("Saved in your writing book!");
      saveBtn.classList.add("on"); ctx.later(() => saveBtn.classList.remove("on"), 2200);
    } catch (e) { sfx.soft(); say("Sorry, this page could not be saved on this device."); }
  }

  function check() {
    const pts = [], tol = 13 * U + 5;
    /* read what is really on the page, so rubbed-out ink does not count */
    const dpr = devicePixelRatio || 1, px = ig.getImageData(0, 0, layer.width, layer.height).data;
    for (let y = 0; y < layer.height; y += 4) for (let x = 0; x < layer.width; x += 4) if (px[(y * layer.width + x) * 4 + 3] > 60) pts.push([x / dpr, y / dpr]);
    const near = new Set(pts.map(p => (p[0] / tol | 0) + "," + (p[1] / tol | 0)));
    const hit = ([x, y]) => { const a = x / tol | 0, b = y / tol | 0; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) if (near.has((a + i) + "," + (b + j))) return true; return false; };
    const good = guides.filter(q => q.pts.length && q.pts.filter(hit).length / q.pts.length >= .85).length;
    if (!good) { sfx.soft(); return say(pts.length ? "Good start! Trace all the way along one letter." : "Pick a letter and trace over it."); }
    ctx.done();
  }

  ["#2f5fe0", "#e8433f", "#2b9a4b", "#8d5bd0", "#2b2350"].forEach((c, i) => { const b = btn("ink" + (i ? "" : " on"), "", () => { pen = c; erase = false; mark(b); }, ["Blue", "Red", "Green", "Purple", "Dark"][i] + " pen"); b.style.setProperty("--b", c); tools.append(b); });
  const rub = ib("🧽", "Eraser", () => { erase = true; mark(rub); });
  const saveBtn = ib("📒", "Save", savePage);
  const mark = b => [...tools.children].forEach(x => x.classList.toggle("on", x === b));
  const step = d => { const n = PADS[set].list.length; if (n) { idx = (idx + d + n) % n; fresh(); } };
  tools.append(rub, ib("↩️", "Undo", () => { ink.pop(); draw(); }), ib("📄", "New", () => fresh(false)), ib("👀", "Show me", demo),
    btn("pill", "◀️", () => step(-1), "Previous"), btn("pill", "▶️", () => step(1), "Next"), ...(window.top === window ? [ib("🖨️", "Print", () => print())] : []), saveBtn, ib("⭐", "I did it!", check, "pill go"));

  wp.append(tabs, letters, tools, pad); ctx.stage.append(wp);
  let lastW = innerWidth;
  const onSize = () => { if (innerWidth !== lastW) { lastW = innerWidth; ink = []; layout(); } };
  addEventListener("resize", onSize); ctx.onExit(() => removeEventListener("resize", onSize));
  tabsOn(); fresh();
  document.fonts?.load('40px "Playwrite US Trad"', "Aa").then(() => { if (ctx.alive() && PADS[set].cur && !ink.length) layout(); }).catch(() => {});
}
