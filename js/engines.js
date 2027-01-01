"use strict";
/* Lesson and game types. rooms.js fills these with content for each age. */

/* ---- pictures drawn in code ---- */
const COLORS = { red: "#e8433f", blue: "#2f7fe0", yellow: "#ffcb2b", green: "#43b05c", orange: "#ff8c32", purple: "#8d5bd0", pink: "#f77fb0", brown: "#91613c" };
function shape(name, color = "#2f7fe0") {
  const s = {
    circle: '<circle cx="50" cy="50" r="42"/>',
    square: '<rect x="12" y="12" width="76" height="76"/>',
    triangle: '<path d="M50 8L94 88H6Z"/>',
    rectangle: '<rect x="4" y="26" width="92" height="48"/>',
    oval: '<ellipse cx="50" cy="50" rx="46" ry="29"/>',
    star: '<path d="M50 4L63 37L98 39L71 61L80 95L50 76L20 95L29 61L2 39L37 37Z"/>',
    heart: '<path d="M50 90C-20 44 14 4 50 30C86 4 120 44 50 90Z"/>',
    diamond: '<path d="M50 4L86 50L50 96L14 50Z"/>',
    pentagon: '<path d="M50 5L96 39L78 94H22L4 39Z"/>',
    hexagon: '<path d="M26 9H74L98 50L74 91H26L2 50Z"/>'
  }[name];
  return `<svg viewBox="0 0 100 100" fill="${color}" aria-hidden="true">${s}</svg>`;
}
const SOLID = {
  cube: '<path fill="#5aa9f2" d="M12 34L62 34V88H12Z"/><path fill="#9fd0fb" d="M12 34L34 14H86L62 34Z"/><path fill="#2f7fe0" d="M62 34L86 14V68L62 88Z"/>',
  sphere: '<circle cx="50" cy="50" r="42" fill="#2f7fe0"/><circle cx="37" cy="35" r="13" fill="#9fd0fb"/>',
  cone: '<path fill="#5aa9f2" d="M50 6L88 80H12Z"/><ellipse cx="50" cy="80" rx="38" ry="13" fill="#2f7fe0"/>',
  cylinder: '<path fill="#5aa9f2" d="M18 20H82V80H18Z"/><ellipse cx="50" cy="80" rx="32" ry="12" fill="#5aa9f2"/><ellipse cx="50" cy="20" rx="32" ry="12" fill="#9fd0fb"/>'
};
const solid = n => `<svg viewBox="0 0 100 100" aria-hidden="true">${SOLID[n]}</svg>`;
function clock(h, m) {
  const pt = (deg, r) => `${50 + r * Math.sin(deg * Math.PI / 180)} ${50 - r * Math.cos(deg * Math.PI / 180)}`;
  const nums = range(1, 12).map(n => { const [x, y] = pt(n * 30, 36).split(" "); return `<text x="${x}" y="${+y + 3.6}" font-size="10" font-weight="700" text-anchor="middle" fill="#2b2350">${n}</text>`; }).join("");
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="#fff" stroke="#2b2350" stroke-width="5"/>${nums}<path d="M50 50L${pt(h * 30 + m / 2, 19)}" stroke="#e8433f" stroke-width="6" stroke-linecap="round"/><path d="M50 50L${pt(m * 6, 29)}" stroke="#2f7fe0" stroke-width="4" stroke-linecap="round"/></svg>`;
}
function pie(n, d) {
  const p = a => `${50 + 44 * Math.sin(a * 2 * Math.PI)} ${50 - 44 * Math.cos(a * 2 * Math.PI)}`;
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${range(0, d - 1).map(i => `<path d="M50 50L${p(i / d)}A44 44 0 0 1 ${p((i + 1) / d)}Z" fill="${i < n ? "#ff8c32" : "#fff"}" stroke="#2b2350" stroke-width="3"/>`).join("")}</svg>`;
}
const wrong = e => { e.classList.remove("wob"); void e.offsetWidth; e.classList.add("wob"); sfx.soft(); pupPlay("tilt"); };

/* ---- Montessori three-period lesson: "This is…", "Show me…" ---- */
function lesson(ctx, cfg) {
  const an = n => cfg.art ? (/^[aeiou]/.test(n) ? "an " : "a ") + n : n;
  const items = sample(cfg.items, Math.min(cfg.n || 4, cfg.items.length)), total = items.length * 2;
  let i = 0;
  function meet() {
    if (i >= items.length) { i = 0; items.sort(() => Math.random() - .5); return find(); }
    const it = items[i];
    ctx.pips(i, total);
    ctx.stage.replaceChildren();
    ctx.prompt(it.name, it.say || `This is ${an(it.name)}.`);
    const card = el("div", "big popin", it.html);
    /* tapping the picture: the word alone if Sprout has it recorded, else the whole line again */
    const word = () => [it.name, it.name + ".", it.name[0].toUpperCase() + it.name.slice(1) + "."].find(t => typeof VOX !== "undefined" && VOX && VOX[t]) || it.say || `This is ${an(it.name)}.`;
    card.onclick = () => { sfx.pop(); say(word()); card.animate([{ transform: "scale(1)" }, { transform: "scale(1.08) rotate(-2deg)" }, { transform: "scale(1)" }], 320); };
    ctx.stage.append(card);
    if (it.fact) { ctx.stage.append(el("p", "fact", it.fact)); ctx.prompt(it.name, `${an(it.name)}. ${it.fact}`); }
    ctx.stage.append(ib("➡️", "Next", () => { i++; sfx.pop(); meet(); }));
  }
  function find() {
    quiz(ctx, {
      n: items.length, from: items.length, total,
      make: () => { const it = items[i++]; return { say: it.ask || (cfg.art ? `Show me the ${it.name}.` : `Show me ${it.name}.`), opts: choices(it, items, Math.min(3, items.length), x => ({ html: x.html, label: x.name })) }; }
    });
  }
  meet();
}
/* Right answer plus others from the pool, in the shape quiz() wants. */
function choices(right, pool, n, view) {
  return shuffle([right, ...sample(pool.filter(x => x !== right), n - 1)]).map(x => ({ ...view(x), ok: x === right }));
}
function numbersNear(n, count = 3, min = 0, max = Infinity) {
  const s = new Set([n]);
  while (s.size < count) { const k = n + rnd(-3, 3); if (k >= min && k <= max) s.add(k); }
  return shuffle([...s]).map(k => ({ html: String(k), ok: k === n }));
}

/* ---- pick the answer ---- */
function quiz(ctx, cfg) {
  const n = cfg.n || 6, from = cfg.from || 0, total = cfg.total || n, asked = [];
  const qkey = q => (q.say || "") + "|" + (q.show || "") + "|" + ((q.opts.find(o => o.ok) || {}).html || "");
  let i = 0;
  (function next() {
    ctx.pips(from + i, total);
    if (i >= n) return ctx.done();
    let q = cfg.make(i);
    for (let t = 0; t < 8 && asked.includes(qkey(q)); t++) q = cfg.make(i);
    asked.push(qkey(q));
    let locked = false;
    ctx.stage.replaceChildren();
    const showEl = el("div", "show popin " + (q.cls || ""), q.show || "");
    if (q.show) ctx.stage.append(showEl);
    /* quick-look cards show for a moment, then hide */
    const glimpse = () => { if (!q.flash) return; showEl.innerHTML = q.show; ctx.later(() => { if (!locked) showEl.innerHTML = '<span style="opacity:.35">❓</span>'; }, q.flash); };
    if (q.flash) showEl.style.minHeight = "170px";
    glimpse();
    const row = el("div", "row");
    q.opts.forEach(o => {
      const b = btn("opt " + (o.cls || ""), o.html, () => {
        if (locked) return;
        if (o.ok) {
          locked = true; b.classList.add("right"); sfx.good(); burst(b);
          if (q.flash) showEl.innerHTML = q.show;
          if (q.yes) say(q.yes);
          i++; ctx.later(next, q.yes ? Math.max(2100, 600 + q.yes.length * 62) : 900);   /* long enough to hear the whole reason */
        } else { b.classList.add("no"); sfx.soft(); say(q.hint || (q.flash ? "Look again." : "Try another one.")); glimpse(); }
      }, o.label);
      row.append(b);
    });
    ctx.stage.append(row);
    ctx.prompt(q.say, q.spoken);
  })();
}

/* ---- put it in the right basket: drag it, or just tap the basket ---- */
function sorting(ctx, cfg) {
  const items = sample(cfg.items, cfg.n || 8);
  let i = 0;
  const hold = el("div", "row"), bins = el("div", "row");
  hold.style.minHeight = "160px";
  ctx.stage.append(hold, bins);
  const binEls = cfg.bins.map(b => {
    const e = btn("bin", `<span class="lab">${b.html}</span><span class="tx">${b.name}</span><span class="in"></span><span class="cnt">0</span>`, () => drop(b.k, e), b.name);
    if (b.color) e.style.setProperty("--b", b.color);
    bins.append(e);
    return e;
  });
  ctx.prompt(cfg.say);
  let cur, busy = false;
  function drop(k, e) {
    if (busy || !cur) return;
    const it = items[i];
    if (it.k !== k) { wrong(e); cur.style.transform = ""; say(it.why || (cfg.bins.length > 2 ? "Hmm, try another basket." : "Hmm, try the other basket.")); return; }
    busy = true; sfx.good();
    /* the thing flies into the basket, the basket counts it and gives a little jump */
    const from = cur.getBoundingClientRect(), to = e.getBoundingClientRect(), fly = el("div", "sfly", it.html);
    fly.style.cssText = `left:${from.left + from.width / 2}px;top:${from.top + from.height / 2}px`;
    document.body.append(fly);
    const an = fly.animate([{ transform: "translate(-50%,-50%) scale(1)" }, { transform: `translate(calc(-50% + ${to.left + to.width / 2 - from.left - from.width / 2}px), calc(-50% + ${to.top + to.height * .6 - from.top - from.height / 2}px)) scale(.35)` }], { duration: 380, easing: "cubic-bezier(.5,0,.6,1)" });
    const land = () => { fly.remove(); e.querySelector(".in").insertAdjacentHTML("beforeend", it.html); const c = e.querySelector(".cnt"); c.textContent = +c.textContent + 1; c.classList.add("on"); burst(e); e.animate([{ transform: "none" }, { transform: "translateY(-14px) scale(1.04)" }, { transform: "none" }], 300); };
    an ? an.onfinish = land : land();
    if (it.why) say(it.why);
    cur.remove(); cur = null; i++;
    /* give Sprout time to finish the reason before the next thing is named */
    ctx.later(next, it.why ? Math.max(1800, 700 + it.why.length * 75) : 450);
  }
  function next() {
    busy = false;
    ctx.pips(i, items.length);
    if (i >= items.length) return ctx.done();
    const it = items[i];
    cur = el("div", "dragger popin", it.html);
    const peek = el("div", "sq", items.slice(i + 1, i + 4).map(x => `<span>${x.html}</span>`).join(""));
    hold.replaceChildren(cur, peek);
    if (it.name) { const c = el("span", "tx"); c.textContent = it.name; c.style.fontSize = "22px"; cur.append(c); if (i) say(it.name); }
    let sx, sy, me = cur;
    me.onpointerdown = ev => { sx = ev.clientX; sy = ev.clientY; me.setPointerCapture(ev.pointerId); me.classList.remove("popin"); };
    me.onpointermove = ev => { if (sx !== undefined) me.style.transform = `translate(${ev.clientX - sx}px,${ev.clientY - sy}px)`; };
    me.onpointerup = me.onpointercancel = ev => {
      if (sx === undefined) return;
      sx = undefined;
      const hit = binEls.findIndex(b => { const r = b.getBoundingClientRect(); return ev.clientX > r.left && ev.clientX < r.right && ev.clientY > r.top && ev.clientY < r.bottom; });
      if (hit >= 0) drop(cfg.bins[hit].k, binEls[hit]); else me.style.transform = "";
    };
  }
  next();
}

/* ---- tap things in order (tower, numbers, life cycles) ---- */
function ordering(ctx, cfg) {
  const n = cfg.n || 3;
  let r = 0;
  (function round() {
    ctx.pips(r, n);
    if (r >= n) return ctx.done();
    const q = cfg.make(r), N = q.items.length;
    let want = 0;
    const wrap = el("div", "ord"), strip = el("div", "ostrip"), src = el("div", "osrc");
    wrap.style.setProperty("--n", N);
    const kind = h => /^<small/.test(h) ? " txt" : /</.test(h) ? "" : h.length > 3 && /^[\w' ]+$/.test(h) ? " txt" : /^\d{2,}$/.test(h) ? " num2" : "";
    if (q.items.some(h => kind(h) === " txt")) { wrap.classList.add("words"); wrap.style.setProperty("--n", Math.min(N, 4)); }
    const slots = q.items.map((_, i) => { const s = el("div", "oslot", `<b>${i + 1}</b>`); strip.append(s); return s; });
    shuffle(q.items.map((html, k) => ({ html, k }))).forEach(it => {
      const b = btn("otile" + kind(it.html), it.html, () => {
        if (b.classList.contains("used")) return;
        if (it.k !== want) { if (q.names) say(q.names[it.k]); return wrong(b); }
        const slot = slots[want], from = b.getBoundingClientRect(), put = el("div", "otile set" + kind(it.html), it.html);
        want++; sfx.pop();
        b.classList.add("used");
        slot.classList.add("full"); slot.append(put);
        const to = put.getBoundingClientRect();
        put.animate([{ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(1.08)` }, { transform: "none" }], { duration: 380, easing: "cubic-bezier(.3,1.3,.5,1)" });
        ctx.later(() => burst(slot), 300);
        if (q.names) say(q.names[it.k]);
        if (want === N) { r++; ctx.later(() => { sfx.good(); strip.classList.add("win"); }, 500); ctx.later(round, 2200); }
      }, q.names ? q.names[it.k] : "");
      src.append(b);
    });
    wrap.append(strip, src);
    ctx.stage.replaceChildren(wrap);
    ctx.prompt(q.say);
  })();
}

/* ---- memory ---- */
function memory(ctx, cfg) {
  /* several boards a play, each with fresh pictures */
  const boards = cfg.boards || (ctx.age <= 4 ? 3 : 2); let r = 0;
  (function round() {
  if (r >= boards) return ctx.done();
  /* the little ones start with a 2 by 2 board, then 2 by 4, then 3 by 3, with Sprout's paw in the middle square */
  const young = ctx.age <= 4, pairs = young ? cfg.pairs([2, 4, 4][Math.min(r, 2)]) : cfg.pairs(), cards = shuffle(pairs.flatMap((p, k) => [{ h: p[0], k }, { h: p[1], k }]));
  const nine = young && cards.length === 8 && r >= 2, g = el("div", "mem"), cols = cards.length <= 4 ? 2 : cards.length <= 6 || nine ? 3 : 4;
  g.style.gridTemplateColumns = `repeat(${cols},auto)`;
  let open = [], left = pairs.length;
  ctx.pips(r, boards);
  cards.forEach(c => {
    const b = btn("card", `<span>${c.h}</span>`, () => {
      if (open.length === 2 || b.classList.contains("up")) return;
      b.classList.add("up"); sfx.pop(); open.push({ b, k: c.k });
      if (open.length < 2) return;
      const [x, y] = open;
      if (x.k === y.k) {
        x.b.classList.add("hit"); y.b.classList.add("hit"); open = []; left--; sfx.good(); burst(x.b); burst(y.b);
        if (!left) { r++; ctx.pips(r, boards); ctx.later(round, 1100); }
      } else { ctx.later(() => { wrong(x.b); wrong(y.b); }, 450); ctx.later(() => { x.b.classList.remove("up"); y.b.classList.remove("up"); open = []; }, 1000); }
    }, "Card");
    g.append(b);
  });
  if (nine) g.insertBefore(el("div", "card up hit free", "<span>🐾</span>"), g.children[4]);
  ctx.stage.replaceChildren(g);
  if (!r) ctx.prompt(cfg.say || "Find the matching pairs.");
  })();
}

/* ---- bubbles ---- */
function bubbles(ctx, cfg) {
  const n = cfg.n || 10, sky = el("div", "sky");
  let got = 0, goal = cfg.goal ? cfg.goal() : null, since = 0;
  ctx.stage.append(sky);
  ctx.pips(0, n);
  ctx.prompt(goal ? goal.say : "Pop the bubbles!");
  (function spawn() {
    if (got >= n) return;
    const hit = !goal || since > 1 || Math.random() < .45;
    since = hit ? 0 : since + 1;
    const b = btn("bub", goal ? (hit ? goal.yes() : goal.no()) : pick(cfg.pics), null, goal ? "" : "Bubble");
    b.style.setProperty("--b", pick(Object.values(COLORS)));
    b.style.left = rnd(2, 80) + "%";
    b.style.animationDuration = (cfg.secs || 8) + Math.random() * 2 + "s";
    b.addEventListener("animationend", ev => { if (ev.animationName === "rise") b.remove(); });
    b.addEventListener("pointerdown", () => {
      if (b.dataset.x || got >= n) return;
      if (!hit) { b.dataset.x = 1; sfx.soft(); b.classList.add("nope"); if (got > 0) { got--; ctx.pips(got, n); } return void ctx.later(() => b.remove(), 450); }
      b.dataset.x = 1; b.remove(); sfx.pop(); got++; ctx.pips(got, n);
      if (got >= n) ctx.later(ctx.done, 500);
    });
    sky.append(b);
    ctx.later(spawn, cfg.gap || 900);
  })();
}

/* ---- peekaboo: tap who pops up ---- */
function peek(ctx, cfg) {
  const n = cfg.n || 10, g = el("div", "holes");
  let got = 0, live = -1;
  const holes = range(0, 8).map(i => {
    const h = btn("hole", "", null, "Hole");
    h.addEventListener("pointerdown", () => {
      if (i !== live || got >= n) return;
      if (cfg.ok && !cfg.ok(h.textContent)) return wrong(h);
      live = -1; got++; sfx.pop(); h.textContent = "✨"; ctx.pips(got, n);
      if (got >= n) ctx.later(ctx.done, 600);
    });
    g.append(h);
    return h;
  });
  ctx.pips(0, n); ctx.stage.append(g); ctx.prompt(cfg.say);
  (function up() {
    if (got >= n) return;
    holes.forEach(h => { h.textContent = ""; });
    live = rnd(0, 8);
    holes[live].textContent = String(cfg.pop());
    ctx.later(up, cfg.ms || 1700);
  })();
}

/* ---- xylophone ---- */
const NOTES = [523, 587, 659, 698, 784, 880, 988, 1047];
function xylophone(ctx, cfg) {
  const x = el("div", "xylo"), cols = ["#e8433f", "#ff8c32", "#ffcb2b", "#43b05c", "#22b0a8", "#2f7fe0", "#8d5bd0", "#f77fb0"];
  let seq = [], at = 0, listening = !cfg.copy;
  const bars = NOTES.map((f, i) => {
    const b = btn("", "", null, "Note " + (i + 1));
    b.style.cssText = `--b:${cols[i]};height:${100 - i * 6}%`;
    b.addEventListener("pointerdown", () => {
      if (!listening) return;
      hit(i);
      if (!cfg.copy) return;
      if (i !== seq[at]) { listening = false; at = 0; say("Listen again."); return void ctx.later(playSeq, 1300); }
      if (++at === seq.length) { listening = false; ctx.pips(seq.length, cfg.copy); sfx.good(); if (seq.length >= cfg.copy) return void ctx.later(ctx.done, 700); ctx.later(grow, 1000); }
    });
    x.append(b);
    return b;
  });
  function hit(i) { tone(NOTES[i], 0, .8, "triangle", .3); bars[i].classList.add("lit"); ctx.later(() => bars[i].classList.remove("lit"), 220); }
  function playSeq() { listening = false; at = 0; seq.forEach((s, k) => ctx.later(() => hit(s), k * 600)); ctx.later(() => { listening = true; }, seq.length * 600); }
  function grow() { seq.push(rnd(0, 7)); playSeq(); }
  ctx.stage.append(x);
  if (cfg.copy) ctx.stage.append(ib("👂", "Hear it again", () => { if (listening && seq.length) playSeq(); }, "pill again"));
  if (cfg.copy) { ctx.pips(0, cfg.copy); ctx.prompt("Listen. Then play it back!"); ctx.later(grow, 1800); }
  else { ctx.prompt("Tap the bars to make music!"); ctx.freeplay(); }
}

/* ---- pouring ---- */
function pouring(ctx, cfg) {
  const n = 3; let r = 0;
  const PX = 400, PY = 210, START = 26;   /* the spout tip, where the pitcher turns; and the tilt at which water starts to run */
  (function round() {
    ctx.pips(r, n);
    if (r >= n) return ctx.done();
    const goal = rnd(35, 78), col = pick(["#5cbdf0", "#ff9e4a", "#f58bb4", "#9adb6c"]);
    const scene = el("div", "pscene"), inner = el("div", "pinner"), jug = el("div", "jug"), w = el("div", "w"), line = el("div", "line"), stream = el("div", "pstream"), hint = el("div", "phint", "👆");
    const pit = el("div", "ppit", `<svg viewBox="-30 0 250 220"><defs><clipPath id="pclip${r}"><path d="M30 34L160 34L165 58L160 200Q160 212 148 212L42 212Q30 212 30 200Z"/></clipPath></defs>
      <path d="M32 72Q-18 72 -18 116Q-18 160 32 160" fill="none" stroke="#2b2350" stroke-width="20" stroke-linecap="round"/><path d="M32 72Q-18 72 -18 116Q-18 160 32 160" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/>
      <path d="M30 30L160 30L215 22L165 58L160 200Q160 212 148 212L42 212Q30 212 30 200Z" fill="rgba(255,255,255,.82)"/>
      <g clip-path="url(#pclip${r})"><rect class="pwater" x="-300" y="78" width="800" height="500" fill="${col}"/></g>
      <path d="M30 30L160 30L215 22L165 58L160 200Q160 212 148 212L42 212Q30 212 30 200Z" fill="none" stroke="#2b2350" stroke-width="7" stroke-linejoin="round"/>
      <path d="M48 56V150" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".7"/></svg>`);
    const water = pit.querySelector(".pwater");
    scene.style.setProperty("--b", col); jug.style.setProperty("--b", col);
    line.style.bottom = `calc(${goal}% - 18px)`;
    jug.append(w, line); inner.append(jug, stream, pit, hint); scene.append(inner);
    let lvl = 0, tilt = 0, down = false, a0 = 0, poured = false, over = false, key = false;
    const fit = () => { inner.style.zoom = Math.max(.5, Math.min(1.5, scene.clientWidth / 540, scene.clientHeight / 450)); };
    const ang = ev => { const q = inner.getBoundingClientRect(), z = q.width / 540; return Math.atan2(ev.clientY - (q.top + PY * z), ev.clientX - (q.left + PX * z)) * 180 / Math.PI; };
    function show() {
      pit.style.transform = `rotate(${tilt}deg)`;
      water.setAttribute("transform", `rotate(${-tilt} 95 130)`);
      const rate = !over && tilt > START ? .45 + Math.min(1, (tilt - START) / 45) : 0;
      stream.style.cssText = rate ? `opacity:1;width:${6 + rate * 9}px;height:${222 - lvl * 1.66}px` : "opacity:0;height:0";
      return rate;
    }
    function tick() {
      if (!ctx.alive() || !(down || key)) return;
      const rate = show();
      if (rate) { poured = true; hint.remove(); lvl = Math.min(100, lvl + cfg.speed * rate); w.style.height = lvl + "%"; if (lvl >= 100) return let_go(); }
      ctx.later(tick, 40);
    }
    function let_go() {
      if (!down && !key) return;
      down = key = false; tilt = 0; pit.classList.add("back"); show();
      if (!poured || over) return;
      poured = false;
      if (Math.abs(lvl - goal) <= cfg.near) { over = true; r++; sfx.good(); burst(jug); say("Just right!"); ctx.later(round, 1500); }
      else if (lvl > goal) { over = true; say("Oops, a bit too much. Let's pour it out and try again."); ctx.later(() => { lvl = 0; w.style.height = "0"; over = false; }, 1600); }
      else say("A little more.");
    }
    scene.addEventListener("pointerdown", ev => { if (over || down) return; down = true; a0 = ang(ev) - tilt; pit.classList.remove("back"); try { scene.setPointerCapture(ev.pointerId); } catch (e) {} tick(); });
    scene.addEventListener("pointermove", ev => {
      if (!down) return;
      let d = ang(ev) - a0; while (d > 180) d -= 360; while (d < -180) d += 360;
      tilt = Math.max(0, Math.min(78, d));
    });
    ["pointerup", "pointercancel"].forEach(t => scene.addEventListener(t, let_go));
    /* keyboard: hold Space to tip */
    scene.tabIndex = 0; scene.setAttribute("aria-label", "Pitcher. Hold Space to pour.");
    scene.addEventListener("keydown", ev => { if (ev.key !== " " || ev.repeat || over || down || key) return; ev.preventDefault(); key = true; tilt = 48; pit.classList.add("back"); tick(); });
    scene.addEventListener("keyup", ev => { if (ev.key === " ") let_go(); });
    scene.addEventListener("contextmenu", e => e.preventDefault());
    ctx.stage.replaceChildren(scene);
    fit(); show();
    if (window.ResizeObserver) { const ro = new ResizeObserver(fit); ro.observe(scene); ctx.onExit(() => ro.disconnect()); }
    ctx.prompt("Tip the pitcher to pour. Stop at the dotted lines.");
  })();
}

/* ---- color lab ---- */
const MIX = { "blue+yellow": "green", "red+yellow": "orange", "blue+red": "purple" };
function colorLab(ctx) {
  const goals = shuffle(["green", "orange", "purple"]);
  let r = 0;
  (function round() {
    ctx.pips(r, 3);
    if (r >= 3) return ctx.done();
    const goal = goals[r], fl = el("div", "flask"), row = el("div", "row");
    let inIt = [], busy = false;
    ["red", "yellow", "blue"].forEach(c => {
      const b = btn("blob", "", () => {
        if (busy || inIt.includes(c)) return;
        inIt.push(c); sfx.pop();
        if (inIt.length === 1) { fl.style.background = COLORS[c]; return say(c); }
        busy = true;
        const m = MIX[inIt.slice().sort().join("+")];
        fl.style.background = COLORS[m];
        say(`${inIt.join(" and ")} make ${m}!`);
        if (m === goal) { r++; ctx.later(() => sfx.good(), 400); ctx.later(round, 2600); }
        else ctx.later(() => { fl.style.background = "#fff"; inIt = []; busy = false; say(`Now try to make ${goal}.`); }, 2800);
      }, c);
      b.style.setProperty("--b", COLORS[c]);
      row.append(b);
    });
    ctx.stage.replaceChildren(fl, row);
    ctx.prompt(`Mix two colors to make ${goal}.`);
  })();
}

/* ---- sink or float: guess first, then test ---- */
const WATER = [["🪨", "rock", 0], ["🍎", "apple", 1], ["🔑", "key", 0], ["🦆", "rubber duck", 1], ["🍃", "leaf", 1], ["🪙", "coin", 0], ["🪵", "wood log", 1], ["🥄", "metal spoon", 0], ["🏐", "ball", 1], ["🔩", "bolt", 0]];
function sinkFloat(ctx) {
  const items = sample(WATER, 5); let i = 0;
  (function round() {
    ctx.pips(i, 5);
    if (i >= 5) return ctx.done();
    const [pic, name, f] = items[i], tank = el("div", "tank"), it = el("span", "", pic), row = el("div", "row");
    let used = false;
    tank.append(it);
    [["⬆️", "Float", 1], ["⬇️", "Sink", 0]].forEach(([ic, t, v]) => row.append(ib(ic, t, () => {
      if (used) return;
      used = true;
      it.style.top = f ? "38px" : "184px";
      ctx.later(() => { if (v === f) sfx.good(); else sfx.pop(); say(`${v === f ? "Yes!" : "Surprise!"} The ${name} ${f ? "floats" : "sinks"}.`); }, 1100);
      i++; ctx.later(round, 3600);
    })));
    ctx.stage.replaceChildren(tank, row);
    ctx.prompt(`Will the ${name} sink or float?`);
  })();
}

/* ---- build the word (movable alphabet) ---- */
function buildWord(ctx, cfg) {
  const list = sample(cfg.words, cfg.n || 5); let i = 0;
  (function round() {
    ctx.pips(i, list.length);
    if (i >= list.length) return ctx.done();
    const [word, pic] = list[i], tray = el("div", "ostrip"), src = el("div", "osrc"), wrap = el("div", "ord letters"), show = el("div", "show popin", pic); let at = 0;
    const slots = [...word].map(() => el("div", "oslot", ""));
    tray.append(...slots);
    wrap.style.setProperty("--n", word.length + cfg.extra);
    const extra = sample([..."abcdefghilmnoprstuw"].filter(c => !word.includes(c)), cfg.extra);
    shuffle([...word, ...extra]).forEach(c => {
      const b = btn("otile", c, () => {
        if (b.classList.contains("used") || at >= word.length) return;
        if (c !== word[at]) return wrong(b);
        const slot = slots[at++], from = b.getBoundingClientRect(), put = el("div", "otile set", c);
        put.style.color = b.style.color; slot.classList.add("full"); slot.append(put); b.classList.add("used"); sfx.pop();
        const to = put.getBoundingClientRect();
        put.animate([{ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(1.08)` }, { transform: "none" }], { duration: 340, easing: "cubic-bezier(.3,1.3,.5,1)" });
        if (at === word.length) { i++; ctx.later(() => { sfx.good(); say(`${word}!`); tray.classList.add("win"); burst(show); }, 380); ctx.later(round, 2200); }
      });
      b.style.color = "aeiou".includes(c) ? "#1f5fc0" : "#d03030";
      src.append(b);
    });
    wrap.append(tray, src);
    ctx.stage.replaceChildren(show, wrap);
    ctx.prompt(store.voice ? "Build the word." : `Build the word: ${word}`, `Build the word ${word}.`);
  })();
}

/* ---- golden beads ---- */
function beadSVG(v) {
  const cols = v === 100 ? 10 : 1, rows = v === 1 ? 1 : 10, s = 11;
  let c = "";
  for (let x = 0; x < cols; x++) for (let y = 0; y < rows; y++) c += `<circle cx="${x * s + 6}" cy="${y * s + 6}" r="5" fill="#f4b41a" stroke="#b67a00" stroke-width="1"/>`;
  return `<svg viewBox="0 0 ${cols * s + 2} ${rows * s + 2}" width="${cols * s + 2}" height="${rows * s + 2}" aria-hidden="true">${c}</svg>`;
}
function goldenBeads(ctx, cfg) {
  const n = 4; let r = 0;
  (function round() {
    ctx.pips(r, n);
    if (r >= n) return ctx.done();
    const goal = rnd(cfg.min, cfg.max), mat = el("div", "beads"), row = el("div", "row"), count = { 100: 0, 10: 0, 1: 0 };
    let locked = false;
    /* a place-value mat: one column for hundreds, tens and ones, each showing how many it holds */
    const vals = [100, 10, 1].filter(v => v <= cfg.max), NAME = { 100: "hundreds", 10: "tens", 1: "ones" };
    mat.classList.add("pv"); mat.style.setProperty("--n", vals.length);
    const draw = () => {
      mat.replaceChildren(...vals.map(v => {
        const col = el("div", "pvcol v" + v), pile = el("div", "pvpile");
        range(1, count[v]).forEach(() => pile.append(btn("bd", beadSVG(v), () => { if (!locked && count[v] > 0) { count[v]--; sfx.soft(); draw(); } }, `Take away ${v}`)));
        col.append(el("div", "pvhead", `<b>${count[v]}</b><span>${NAME[v]}</span>`), pile, btn("pvadd", "➕ " + beadSVG(v), () => { if (!locked && count[v] < 9) { count[v]++; sfx.pop(); draw(); } }, "Add " + v));
        return col;
      }));
    };
    row.append(btn("pill", "✅ Check", () => {
      if (locked) return;
      const have = count[100] * 100 + count[10] * 10 + count[1];
      if (have === goal) { locked = true; r++; sfx.good(); burst(mat); say(`Yes! ${goal}.`); ctx.later(round, 1700); }
      else { wrong(mat); say(`You have ${have}. ${have < goal ? "Add some more." : "Take some away."}`); }
    }));
    draw();
    ctx.stage.replaceChildren(el("div", "show", String(goal)), mat, row);
    ctx.prompt(`Build ${goal} with golden beads. Tap a bead to take it away.`);
  })();
}

/* ---- balance scale ---- */
/* a painted iron weight standing on (x, y): the heavier it is, the bigger it is drawn */
const BAL_COL = ["#e8433f", "#ff8c32", "#f5b800", "#43b05c", "#22b0a8", "#2f7fe0", "#8f6fe0", "#e0559b"];
const balSize = v => [36 + v * 3.2, 36 + v * 3.6];
const balWeight = (v, x, y) => {
  const [w, h] = balSize(v), c = BAL_COL[(v - 1) % 8], l = x - w / 2, t = y - h, b = t + 13;
  return `<g stroke="#2b2350" stroke-width="2.6" stroke-linejoin="round"><circle cx="${x}" cy="${t + 6}" r="6.5" fill="${c}"/><path d="M${x - 5} ${t + 10}H${x + 5}V${b + 2}H${x - 5}Z" fill="${c}"/><path d="M${l + 7} ${b}H${l + w - 7}Q${l + w - 2} ${b} ${l + w - 1.5} ${b + 6}L${l + w} ${y - 5}Q${l + w} ${y} ${l + w - 5} ${y}H${l + 5}Q${l} ${y} ${l} ${y - 5}L${l + 1.5} ${b + 6}Q${l + 2} ${b} ${l + 7} ${b}Z" fill="${c}"/></g>
    <path d="M${l + w - 9} ${b + 3}L${l + w - 8} ${y - 3}H${l + w - 4}L${l + w - 5} ${b + 4}Z" fill="#2b2350" opacity=".22"/><path d="M${l + 6.5} ${b + 7}L${l + 6} ${y - 9}" stroke="#fff" stroke-opacity=".6" stroke-width="3" stroke-linecap="round"/><circle cx="${x - 2}" cy="${t + 4}" r="1.7" fill="#fff" opacity=".8"/>
    <text x="${x}" y="${(b + y) / 2 + 8.5}" text-anchor="middle" font-size="24" font-weight="800" fill="#fff" stroke="#2b2350" stroke-width="4.5" paint-order="stroke" stroke-linejoin="round">${v}</text>`;
};
const BAL_CRATE = v => `<g stroke="#2b2350" stroke-width="2.6" stroke-linejoin="round"><rect x="-46" y="-78" width="92" height="78" rx="4" fill="#d9a05b"/><path d="M-46 -58H46M-46 -20H46" stroke="#9a6536" stroke-width="2"/><rect x="-46" y="-78" width="13" height="78" rx="3" fill="#c58c48"/><rect x="33" y="-78" width="13" height="78" rx="3" fill="#c58c48"/></g>
  <path d="M-28 -68q12 -4 26 0M2 -10q12 3 24 0M-26 -9q8 2 16 0" stroke="#b27a3a" stroke-width="1.6" fill="none" stroke-linecap="round"/><g fill="#6d4a22"><circle cx="-39.5" cy="-70" r="1.8"/><circle cx="-39.5" cy="-8" r="1.8"/><circle cx="39.5" cy="-70" r="1.8"/><circle cx="39.5" cy="-8" r="1.8"/></g>
  <circle cy="-39" r="22" fill="#fffdf6" stroke="#2b2350" stroke-width="2.6"/><text y="-29.5" text-anchor="middle" font-size="27" font-weight="800" fill="#2b2350">${v}</text>`;
/* one hanging pan, drawn round the hook it hangs from (0, 0); the plate is 138 below it */
const BAL_PAN = `<path d="M0 0L-88 136M0 0L88 136" stroke="#2b2350" stroke-width="4.6" stroke-linecap="round"/><path d="M0 0L-88 136M0 0L88 136" stroke="#e9d3a4" stroke-width="2" stroke-linecap="round" stroke-dasharray="5 2.5"/>`;
const BAL_DISH = `<path d="M-98 137H98Q90 164 40 168H-40Q-90 164 -98 137Z" fill="#f2c14e" stroke="#2b2350" stroke-width="3" stroke-linejoin="round"/><path d="M40 168Q90 164 98 137H78Q66 158 14 168Z" fill="#c9952a" opacity=".55"/><path d="M-84 144Q-76 156 -48 160" stroke="#fff" stroke-opacity=".75" stroke-width="3.4" stroke-linecap="round" fill="none"/><rect x="-102" y="132" width="204" height="8" rx="4" fill="#ffdc7a" stroke="#2b2350" stroke-width="2.6"/><circle r="7" fill="#d5d9e0" stroke="#2b2350" stroke-width="2.6"/>`;
function balance(ctx, cfg) {
  const n = 4; let r = 0;
  (function round() {
    ctx.pips(r, n);
    if (r >= n) return ctx.done();
    const sol = range(1, cfg.parts).map(() => rnd(1, cfg.max)), goal = sol.reduce((a, b) => a + b);
    const ws = shuffle([...sol, rnd(1, cfg.max), rnd(1, cfg.max)]);
    const sc = el("div", "shbox balbox"), row = el("div", "row balrow");
    sc.innerHTML = `<svg viewBox="0 0 640 346" role="img" aria-label="Balance scale">
      <ellipse cx="320" cy="302" rx="150" ry="9" fill="#2b2350" opacity=".18"/><g stroke="#2b2350" stroke-width="3" stroke-linejoin="round"><rect x="6" y="300" width="628" height="26" rx="8" fill="#d9a05b"/><path d="M26 326H70L64 344H32ZM570 326H614L608 344H576Z" fill="#b57a3c"/></g><path d="M14 306H626" stroke="#fff" stroke-opacity=".45" stroke-width="3" stroke-linecap="round"/><path d="M60 316q60 -4 130 0M260 318q70 4 150 0M470 315q50 -3 110 0" stroke="#b27a3a" stroke-width="2" fill="none" stroke-linecap="round"/>
      <g stroke="#2b2350" stroke-width="3" stroke-linejoin="round"><path d="M236 300Q240 278 290 274H350Q400 278 404 300Z" fill="#8f5a2b"/><path d="M306 276L311 84H329L334 276Z" fill="#a86a34"/><rect x="298" y="262" width="44" height="13" rx="5" fill="#f2c14e"/><rect x="303" y="104" width="34" height="10" rx="4" fill="#f2c14e"/></g><path d="M315 122L312 256" stroke="#fff" stroke-opacity=".35" stroke-width="3.4" stroke-linecap="round"/><path d="M262 284Q280 280 300 280" stroke="#fff" stroke-opacity=".4" stroke-width="3" stroke-linecap="round" fill="none"/>
      <path d="M292 104A46 46 0 0 0 348 104" fill="none" stroke="#2b2350" stroke-width="2.6"/><path d="M320 108V120" stroke="#2b2350" stroke-width="2.6"/>
      <g class="balbeam"><path d="M320 74V113" stroke="#e8433f" stroke-width="4.6" stroke-linecap="round"/><path d="M118 66Q220 50 320 50Q420 50 522 66Q528 74 522 80Q420 86 320 90Q220 86 118 80Q112 74 118 66Z" fill="#c98f52" stroke="#2b2350" stroke-width="3" stroke-linejoin="round"/><path d="M136 68Q230 56 320 56Q410 56 500 68" stroke="#fff" stroke-opacity=".5" stroke-width="3.4" stroke-linecap="round" fill="none"/><path d="M180 77Q250 80 300 80M350 79Q420 79 466 75" stroke="#9a6536" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="320" cy="71" r="13" fill="#f2c14e" stroke="#2b2350" stroke-width="3"/><circle cx="316" cy="67" r="3.4" fill="#fff" opacity=".8"/></g>
      <g transform="translate(120 74)"><g class="balpan">${BAL_PAN}<g transform="translate(0 132)">${BAL_CRATE(goal)}</g>${BAL_DISH}</g></g>
      <g transform="translate(520 74)"><g class="balpan">${BAL_PAN}<g class="balon"></g>${BAL_DISH}</g></g></svg>`;
    const beam = sc.querySelector(".balbeam"), [pl, pr] = sc.querySelectorAll(".balpan"), onPan = sc.querySelector(".balon");
    let on = new Set(), locked = false;
    const draw = () => {
      const ks = [...on], v = ks.map(k => ws[k]), s = v.reduce((a, b) => a + b, 0);
      /* the weights you picked stand on the pan, three to a row; tap one there to take it off again */
      onPan.innerHTML = ""; let foot = 132;
      for (let i = 0; i < ks.length; i += 3) {
        const line = ks.slice(i, i + 3), wide = line.reduce((a, k) => a + balSize(ws[k])[0] + 3, -3); let x = -wide / 2;
        line.forEach(k => {
          const [w, h] = balSize(ws[k]), g = document.createElementNS("http://www.w3.org/2000/svg", "g");
          g.setAttribute("class", "baltap"); g.setAttribute("role", "button"); g.setAttribute("tabindex", "0"); g.setAttribute("aria-label", "Take off " + ws[k]);
          g.innerHTML = balWeight(ws[k], x + w / 2, foot) + `<rect x="${x}" y="${foot - h}" width="${w}" height="${h}" fill="transparent"/>`;
          const off = () => { if (locked) return; on.delete(k); tray[k].classList.remove("used"); sfx.soft(); draw(); };
          g.addEventListener("click", off); g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); off(); } });
          onPan.append(g); x += w + 3;
        });
        foot -= Math.max(...line.map(k => balSize(ws[k])[1])) + 1;
      }
      const tilt = Math.max(-9, Math.min(9, (s - goal) * 1.5)), dy = 200 * Math.sin(tilt * Math.PI / 180);
      beam.style.transform = `rotate(${tilt}deg)`; pl.style.transform = `translateY(${-dy}px)`; pr.style.transform = `translateY(${dy}px)`;
      if (s === goal) { locked = true; r++; sfx.good(); say(`Balanced! ${v.join(" plus ")} equals ${goal}.`); ctx.later(round, 2700); }
    };
    const tray = ws.map((w, k) => { const b = btn("balw", `<svg viewBox="-34 -68 68 70">${balWeight(w, 0, 0)}</svg>`, () => { if (locked || on.has(k)) return; on.add(k); b.classList.add("used"); sfx.pop(); draw(); }, "Weight " + w); row.append(b); return b; });
    ctx.stage.replaceChildren(sc, row);
    draw();
    ctx.prompt(`Put weights on the pan to balance ${goal}. Tap a weight on the pan to take it off.`);
  })();
}

/* ---- bridge of number rods ---- */
function bridge(ctx, cfg) {
  if (!ctx.skin) return g1Bridge(ctx, cfg); /* the river valley drawn in g1-think.js; it calls back here with its skin */
  /* a different bridge length every round, so the answer is not always the same number */
  const n = 4, lens = shuffle(range(cfg.len - 3, cfg.len)); let r = 0;
  (function round() {
    ctx.pips(r, n);
    if (r >= n) return ctx.done();
    const L = lens[r], a = rnd(2, L - 2), rods = shuffle([a, L - a, ...range(1, cfg.extra).map(() => rnd(1, L - 1))]);
    const u = Math.min(44, Math.floor((Math.min(innerWidth, 900) - 70) / L)), river = el("div", "river"), row = el("div", "row");
    river.style.cssText = `--u:${u}px;--len:${L};width:${u * L + 10}px`; row.style.setProperty("--u", u + "px");
    let sum = 0, locked = false, placed = [];
    rods.forEach(v => {
      const b = btn("rod", v, () => {
        if (locked || b.classList.contains("used")) return;
        if (sum + v > L) { wrong(b); return say("That one is too long for the gap."); }
        sum += v; placed.push(v); b.classList.add("used"); sfx.pop();
        const p = btn("rod", v, () => { if (locked) return; sum -= v; placed.splice(placed.indexOf(v), 1); p.remove(); b.classList.remove("used"); }, `Take back ${v}`);
        p.style.width = v * u + "px"; p.style.setProperty("--v", v); river.append(p);
        if (sum === L) { locked = true; river.classList.add("full"); r++; sfx.good(); say(`${placed.join(" plus ")} makes ${L}. The bridge is strong!`); ctx.later(round, 2700); }
      }, "Rod " + v);
      b.style.width = v * u + "px"; b.style.setProperty("--v", v); row.append(b);
    });
    const across = el("div", "row", "🚗"); across.style.fontSize = "clamp(76px, 15vw, 112px)"; across.style.lineHeight = "1";
    ctx.stage.replaceChildren(across, river, row);
    ctx.prompt(`Fill the gap to build a bridge ${L} long. Tap a rod to take it back.`);
  })();
}

/* ---- code the robot ---- */
const DIRS = { U: [0, -1], R: [1, 0], D: [0, 1], L: [-1, 0] };
function robot(ctx, cfg) {
  const S = cfg.size, n = 3, ring = ["U", "R", "D", "L"]; let r = 0;
  function level() {
    for (;;) {
      const cells = shuffle(range(0, S * S - 1)), start = cells[0], goal = cells[1], rocks = new Set(cells.slice(2, 2 + cfg.rocks));
      const dist = { [start]: 0 }, q = [start];
      while (q.length) { const c = q.shift(); for (const d of ring) { const x = c % S + DIRS[d][0], y = (c / S | 0) + DIRS[d][1], k = y * S + x; if (x < 0 || y < 0 || x >= S || y >= S || rocks.has(k) || k in dist) continue; dist[k] = dist[c] + 1; q.push(k); } }
      if (!(dist[goal] >= 3)) continue;
      if (!cfg.turns) { if (dist[goal] <= 8) return { start, goal, rocks }; continue; }
      /* with turning, count the fewest commands (go, turn left, turn right) and keep levels short */
      const cost = { [start * 4 + 1]: 0 }, qq = [start * 4 + 1]; let best = 99;
      while (qq.length) {
        const s = qq.shift(), c = s >> 2, d = s & 3;
        if (c === goal) { best = cost[s]; break; }
        const x = c % S + DIRS[ring[d]][0], y = (c / S | 0) + DIRS[ring[d]][1], nx = [c * 4 + (d + 1) % 4, c * 4 + (d + 3) % 4];
        if (x >= 0 && y >= 0 && x < S && y < S && !rocks.has(y * S + x)) nx.push((y * S + x) * 4 + d);
        for (const k of nx) if (!(k in cost)) { cost[k] = cost[s] + 1; qq.push(k); }
      }
      if (best >= 4 && best <= 8) return { start, goal, rocks };
    }
  }
  (function round() {
    ctx.pips(r, n);
    if (r >= n) return ctx.done();
    const { start, goal, rocks } = level(), g = el("div", "grid"), prog = el("div", "prog"), row = el("div", "row");
    g.style.gridTemplateColumns = `repeat(${S},auto)`;
    const cells = range(0, S * S - 1).map(k => { const c = el("div", "cell", rocks.has(k) ? "🚧" : k === goal ? "🏗️" : ""); g.append(c); return c; });
    let pos = start, dir = 1, code = [], running = false;
    const face = { U: "⬆️", D: "⬇️", L: "⬅️", R: "➡️", F: "⬆️", TL: "↩️", TR: "↪️" };
    const truck = '<b style="display:inline-block;transform:scaleX(-1);font-weight:400">🚚</b>';
    const bot = el("span", "", cfg.turns ? truck + '<small style="font-size:.5em">▶</small>' : truck);
    if (cfg.turns) bot.style.whiteSpace = "nowrap";
    const put = () => { cells[pos].append(bot); if (cfg.turns) bot.style.transform = `scale(.8) rotate(${(dir - 1) * 90}deg)`; };
    const draw = at => prog.replaceChildren(...code.map((c, k) => el("i", k === at ? "now" : "", face[c])));
    const reset = () => { pos = start; dir = 1; running = false; code = []; put(); draw(); };
    (cfg.turns ? [["F", "⬆️ Go"], ["TL", "↩️ Turn left"], ["TR", "↪️ Turn right"]] : [["L", "⬅️"], ["U", "⬆️"], ["D", "⬇️"], ["R", "➡️"]])
      .forEach(([c, t]) => row.append(btn("pill", t, () => { if (!running && code.length < 24) { code.push(c); sfx.pop(); draw(); } }, { L: "Left", U: "Up", D: "Down", R: "Right" }[c])));
    row.append(btn("pill", "⌫", () => { if (!running) { code.pop(); draw(); } }, "Take back"), btn("pill", "🗑️", () => { if (!running && code.length) { code = []; sfx.soft(); draw(); } }, "Start over"), btn("pill go", "▶️ Run", () => { if (!running && code.length) { running = true; step(0); } }));
    function step(k) {
      if (pos === goal) { r++; sfx.good(); say("The truck made it to the building site!"); return void ctx.later(round, 1700); }
      if (k >= code.length) { say("Not there yet. Let's write new code!"); return void ctx.later(reset, 1300); }
      draw(k);
      const c = code[k];
      if (c === "TL") dir += 3; else if (c === "TR") dir += 1;
      else {
        const [dx, dy] = DIRS[c === "F" ? ring[dir % 4] : c], x = pos % S + dx, y = (pos / S | 0) + dy;
        if (x < 0 || y < 0 || x >= S || y >= S || rocks.has(y * S + x)) { wrong(g); say("Bump! Let's write new code."); return void ctx.later(reset, 1300); }
        pos = y * S + x; sfx.pop();
      }
      dir %= 4; put();
      ctx.later(() => step(k + 1), 480);
    }
    put();
    ctx.stage.replaceChildren(g, prog, row);
    ctx.prompt("Write code to drive the truck to the building site. Then press Run!");
  })();
}

/* ---- maze ---- */
/* friends for the later mazes of a game: who walks, where they are going, what Sprout says */
const MAZE_PALS = [
  ["🐭", "🧀", "Help the mouse find the cheese!"], ["🐰", "🥕", "Help the rabbit find the carrot!"], ["🐝", "🌻", "Help the bee find the flower!"],
  ["🐥", "🐔", "Help the chick find the hen."], ["🐱", "🧶", "Help the kitten find the yarn."], ["🐴", "🍎", "Help the horse find the apple."],
  ["🐿️", "🌰", "Help the squirrel find the acorn."], ["🐧", "🐟", "Help the penguin find the fish."], ["🐢", "🌊", "Help the turtle get to the water."],
  ["🚚", "🏗️", "Drive the truck to the building site."], ["🚒", "🏠", "Drive the fire truck back to the station."], ["🚂", "🚉", "Drive the train to the station."],
  ["🚗", "⛽", "Drive the car to the gas pump."], ["⛵", "🏝️", "Sail the boat to the island."], ["🚜", "🪨", "Drive the digger to the rocks."]
];
/* vehicles in a maze are drawn from above, so they can point whichever way they drive */
const MAZE_RIDES = { "🚗": ["#e5484d", "car"], "🚚": ["#ee8420", "truck"], "🚒": ["#e5484d", "fire"], "🚂": ["#2f8a43", "train"], "🚜": ["#ffcb2b", "digger"], "🚌": ["#ffcb2b", "bus"], "🚓": ["#3f86e0", "car"], "🚕": ["#ffcb2b", "car"], "🚙": ["#3f86e0", "car"] };
/* the fire station at the end of a fire truck maze: red brick, a wide roll-up door, a flat roof with a light */
function mazeStation(g, x, y, q) {
  const u = q * .0114, rr = (a, b, w, h, r, fill) => { g.beginPath(); g.roundRect(a * u, b * u, w * u, h * u, r * u); g.fillStyle = fill; g.fill(); g.stroke(); };
  g.save(); g.translate(x, y + q * .02); g.lineJoin = "round"; g.strokeStyle = "#2b2350"; g.lineWidth = Math.max(1.6, q * .04);
  rr(-5, -36, 10, 10, 3, "#ffd21f");
  rr(-34, -18, 68, 50, 3, "#e5484d"); rr(-38, -27, 76, 11, 3, "#b52f35");
  rr(-23, -8, 46, 40, 2, "#f4f6fa");
  g.lineWidth = Math.max(1, q * .022); g.strokeStyle = "#8f97a6"; g.beginPath(); [9, 17, 25].forEach(b => { g.moveTo(-21 * u, b * u); g.lineTo(21 * u, b * u); }); g.stroke();
  g.strokeStyle = "#2b2350"; [-16, -4.5, 7].forEach(a => rr(a, -4, 9, 8, 1.5, "#8fd0f7"));
  g.restore();
}
function mazeRide(g, x, y, q, ang, [col, kind]) {
  const rr = (a, b, w, h, r, fill) => { g.beginPath(); g.roundRect(a, b, w, h, r); g.fillStyle = fill; g.fill(); g.stroke(); };
  g.save(); g.translate(x, y); g.rotate(ang); g.lineWidth = Math.max(2, q * .045); g.strokeStyle = "#2b2350"; g.lineJoin = "round";
  const L = q * .68, Wd = q * .38;
  [[-.3, -1], [.24, -1], [-.3, 1], [.24, 1]].forEach(([a, b]) => rr(L * a - L * .1, b * Wd * .5 - Wd * .09, L * .2, Wd * .18, 2, "#26262b"));
  if (kind === "truck" || kind === "fire") {
    rr(-L * .5, -Wd * .5, L * .68, Wd, q * .05, kind === "fire" ? col : "#d9dde6"); rr(L * .2, -Wd * .46, L * .3, Wd * .92, q * .07, col);
    if (kind === "fire") { g.strokeStyle = "#fff"; g.lineWidth = q * .035; g.beginPath(); g.moveTo(-L * .42, -Wd * .16); g.lineTo(L * .1, -Wd * .16); g.moveTo(-L * .42, Wd * .16); g.lineTo(L * .1, Wd * .16); for (let i = 0; i < 5; i++) { g.moveTo(-L * .38 + i * L * .11, -Wd * .16); g.lineTo(-L * .38 + i * L * .11, Wd * .16); } g.stroke(); g.strokeStyle = "#2b2350"; }
    else { g.beginPath(); g.moveTo(-L * .3, -Wd * .5); g.lineTo(-L * .3, Wd * .5); g.moveTo(-L * .08, -Wd * .5); g.lineTo(-L * .08, Wd * .5); g.stroke(); }
  } else rr(-L * .5, -Wd * .5, L, Wd, kind === "train" ? q * .04 : q * .11, col);
  g.lineWidth = Math.max(1.5, q * .03);
  if (kind === "train") { rr(-L * .46, -Wd * .36, L * .3, Wd * .72, 3, "#2b6e3a"); g.beginPath(); g.arc(L * .28, 0, Wd * .2, 0, 7); g.fillStyle = "#26262b"; g.fill(); g.stroke(); g.beginPath(); g.arc(L * .02, 0, Wd * .13, 0, 7); g.fillStyle = "#ffd21f"; g.fill(); g.stroke(); }
  else if (kind === "digger") { rr(-L * .3, -Wd * .3, L * .34, Wd * .6, 3, "#cfeefc"); rr(L * .1, -Wd * .1, L * .5, Wd * .2, 2, "#ee8420"); rr(L * .52, -Wd * .34, L * .14, Wd * .68, 2, "#8f97a6"); }
  else if (kind === "bus") { for (let i = 0; i < 3; i++) rr(-L * .36 + i * L * .24, -Wd * .3, L * .16, Wd * .6, 2, "#cfeefc"); rr(L * .34, -Wd * .36, L * .1, Wd * .72, 2, "#cfeefc"); }
  else { rr(L * (kind === "car" ? .1 : .3), -Wd * .36, L * .14, Wd * .72, 3, "#cfeefc"); if (kind === "car") { rr(-L * .16, -Wd * .34, L * .24, Wd * .68, 3, col); rr(-L * .3, -Wd * .34, L * .1, Wd * .68, 3, "#cfeefc"); } }
  g.fillStyle = "#fff3a8"; [-1, 1].forEach(b => { g.beginPath(); g.arc(L * .47, b * Wd * .3, q * .035, 0, 7); g.fill(); g.stroke(); });
  g.restore();
}
function maze(ctx, cfg) {
  const n = cfg.n || (cfg.size <= 7 ? 3 : 2), pals = shuffle(MAZE_PALS.filter(p => p[0] !== cfg.pics[0])); let r = 0;
  (function round() {
    ctx.pips(r, n);
    if (r >= n) return ctx.done();
    const S = cfg.size, open = range(0, S * S - 1).map(() => new Set()), seen = new Set([0]), st = [0];
    while (st.length) {
      const c = st[st.length - 1], x = c % S, y = c / S | 0;
      const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [x + a, y + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < S && b < S && !seen.has(b * S + a));
      if (!nb.length) { st.pop(); continue; }
      const [a, b] = pick(nb), k = b * S + a;
      open[c].add(k); open[k].add(c); seen.add(k); st.push(k);
    }
    const W = Math.min(640, (ctx.stage.clientWidth || innerWidth) - 40, Math.max(280, innerHeight - 206)), cv = el("canvas", "board"), g = cv.getContext("2d"), q = W / S, dpr = devicePixelRatio || 1;
    cv.width = cv.height = W * dpr; cv.style.width = cv.style.height = W + "px"; g.scale(dpr, dpr);
    cv.tabIndex = 0; cv.setAttribute("aria-label", "Maze. Use arrow keys or drag.");
    let path = [0], won = false, told = 0, head = 0;
    const [who, home, line] = r ? pals[(r - 1) % pals.length] : [...cfg.pics, cfg.say], mid = k => [(k % S + .5) * q, ((k / S | 0) + .5) * q];
    /* star mazes: pick up every star before going home. The stars sit on the way from the start to the end,
       so nobody has to go past the end or turn back to fetch one */
    const from = new Map([[0, -1]]), todo = [0];
    while (todo.length) { const c = todo.shift(); open[c].forEach(k => { if (!from.has(k)) { from.set(k, c); todo.push(k); } }); }
    const way = []; for (let k = from.get(S * S - 1); k > 0; k = from.get(k)) way.push(k);
    const stars = new Set(sample(way, Math.min(cfg.stars || 0, way.length)));
    function draw() {
      g.clearRect(0, 0, W, W);
      g.lineWidth = q * .34; g.lineCap = g.lineJoin = "round"; g.strokeStyle = "#ffd34d";
      g.beginPath(); path.forEach((k, i) => g[i ? "lineTo" : "moveTo"](...mid(k))); g.stroke();
      g.strokeStyle = "#2b2350"; g.lineWidth = S > 10 ? 4 : 6; g.beginPath(); g.rect(3, 3, W - 6, W - 6);
      for (let k = 0; k < S * S; k++) { const x = k % S, y = k / S | 0; if (x < S - 1 && !open[k].has(k + 1)) { g.moveTo((x + 1) * q, y * q); g.lineTo((x + 1) * q, (y + 1) * q); } if (y < S - 1 && !open[k].has(k + S)) { g.moveTo(x * q, (y + 1) * q); g.lineTo((x + 1) * q, (y + 1) * q); } }
      g.stroke();
      g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#000";
      g.font = `${q * .46}px "Segoe UI Emoji","Apple Color Emoji",sans-serif`; stars.forEach(k => g.fillText("⭐", ...mid(k)));
      g.font = `${q * .6}px "Segoe UI Emoji","Apple Color Emoji",sans-serif`;
      if (who === "🚒" && /station/.test(line)) mazeStation(g, ...mid(S * S - 1), q); else g.fillText(home, ...mid(S * S - 1));
      if (MAZE_RIDES[who]) mazeRide(g, ...mid(path[path.length - 1]), q, head, MAZE_RIDES[who]); else g.fillText(who, ...mid(path[path.length - 1]));
    }
    function go(k) {
      const cur = path[path.length - 1];
      if (won || !open[cur].has(k)) return false;
      head = k === cur + 1 ? 0 : k === cur - 1 ? Math.PI : k > cur ? Math.PI / 2 : -Math.PI / 2;
      if (path[path.length - 2] === k) path.pop(); else path.push(k);
      if (stars.delete(k)) { sfx.pop(); tone(NOTES[(cfg.stars - stars.size) % 8], 0, .25, "triangle"); }
      draw();
      if (k === S * S - 1) {
        if (stars.size) { if (Date.now() - told > 4000) { told = Date.now(); say("Get all the stars first!"); } }
        else { won = true; r++; sfx.good(); ctx.later(round, 1100); }
      }
      return true;
    }
    const move = ev => {
      if (!ev.buttons) return;
      const b = cv.getBoundingClientRect(), tx = Math.floor((ev.clientX - b.left) / q), ty = Math.floor((ev.clientY - b.top) / q);
      for (let i = 0; i < S; i++) {
        const c = path[path.length - 1], dx = tx - c % S, dy = ty - (c / S | 0);
        if (!dx && !dy) break;
        const h = c + Math.sign(dx), v = c + Math.sign(dy) * S;
        if (!(Math.abs(dx) >= Math.abs(dy) ? (dx && go(h)) || (dy && go(v)) : (dy && go(v)) || (dx && go(h)))) break;
      }
    };
    cv.addEventListener("pointerdown", ev => { cv.setPointerCapture(ev.pointerId); move(ev); });
    cv.addEventListener("pointermove", move);
    cv.addEventListener("keydown", ev => { const d = { ArrowUp: -S, ArrowDown: S, ArrowLeft: -1, ArrowRight: 1 }[ev.key]; if (d) { ev.preventDefault(); go(path[path.length - 1] + d); } });
    draw(); ctx.stage.replaceChildren(cv); ctx.prompt(cfg.stars ? line + " Pick up every star on the way." : line);
  })();
}

/* ---- dot to dot ---- */
const DOTS = [
  ["a star", "⭐", "#ffcb2b", [[50, 8], [61, 38], [93, 38], [67, 58], [77, 90], [50, 70], [23, 90], [33, 58], [7, 38], [39, 38]], "thing"],
  ["a house", "🏠", "#ff8c32", [[10, 48], [50, 12], [90, 48], [76, 48], [76, 90], [58, 90], [58, 66], [42, 66], [42, 90], [24, 90], [24, 48]], "thing"],
  ["a boat", "⛵", "#5cbdf0", [[52, 8], [82, 54], [58, 54], [58, 66], [92, 66], [76, 90], [24, 90], [8, 66], [45, 66], [45, 30]], "ride"],
  ["a fish", "🐟", "#f77fb0", [[10, 50], [26, 30], [48, 24], [68, 40], [92, 20], [84, 50], [92, 80], [68, 60], [48, 76], [26, 70]], "animal"],
  ["a tree", "🌲", "#43b05c", [[50, 6], [75, 34], [61, 34], [84, 64], [57, 64], [57, 92], [43, 92], [43, 64], [16, 64], [39, 34], [25, 34]], "thing"],
  ["a heart", "❤️", "#f2685f", [[50, 30], [62, 14], [80, 12], [92, 26], [90, 46], [72, 68], [50, 90], [28, 68], [10, 46], [8, 26], [20, 12], [38, 14]], "thing"],
  ["a truck", "🚚", "#ee8420", [[6, 30], [58, 30], [58, 44], [78, 44], [94, 62], [94, 80], [80, 80], [72, 90], [64, 80], [36, 80], [28, 90], [20, 80], [6, 80]], "ride"],
  ["a rocket", "🚀", "#8f6fe0", [[50, 6], [66, 28], [66, 62], [82, 82], [62, 78], [56, 92], [44, 92], [38, 78], [18, 82], [34, 62], [34, 28]], "ride"],
  ["a tulip", "🌷", "#f77fb0", [[44, 92], [44, 62], [28, 52], [22, 20], [37, 34], [50, 14], [63, 34], [78, 20], [72, 52], [56, 62], [56, 92]], "thing"],
  ["a car", "🚗", "#22b0a8", [[6, 62], [20, 58], [32, 38], [66, 38], [80, 58], [94, 62], [94, 78], [82, 78], [74, 88], [66, 78], [36, 78], [28, 88], [20, 78], [6, 78]], "ride"],
  ["an apple", "🍎", "#e5484d", [[50, 28], [62, 20], [78, 24], [88, 40], [86, 62], [74, 82], [58, 90], [42, 90], [26, 82], [14, 62], [12, 40], [22, 24], [38, 20]], "thing"],
  ["a mushroom", "🍄", "#e5484d", [[8, 52], [14, 32], [30, 16], [50, 10], [70, 16], [86, 32], [92, 52], [62, 52], [64, 88], [36, 88], [38, 52]], "thing"],
  ["a bus", "🚌", "#ffb020", [[6, 24], [94, 24], [94, 76], [82, 76], [74, 88], [66, 76], [36, 76], [28, 88], [20, 76], [6, 76]], "ride"],
  ["a dump truck", "🚛", "#ee8420", [[6, 26], [52, 26], [52, 62], [64, 62], [64, 36], [80, 36], [94, 54], [94, 76], [82, 76], [74, 88], [66, 76], [34, 76], [26, 88], [18, 76], [6, 76]], "ride"],
  ["a fire truck", "🚒", "#e5484d", [[6, 40], [58, 40], [58, 24], [80, 24], [94, 44], [94, 76], [82, 76], [74, 88], [66, 76], [34, 76], [26, 88], [18, 76], [6, 76]], "ride"],
  ["an airplane", "✈️", "#5cbdf0", [[50, 6], [58, 30], [92, 50], [92, 60], [58, 54], [56, 76], [70, 84], [70, 94], [50, 88], [30, 94], [30, 84], [44, 76], [42, 54], [8, 60], [8, 50], [42, 30]], "ride"],
  ["a train", "🚂", "#e5484d", [[8, 40], [20, 40], [20, 22], [34, 22], [34, 40], [56, 40], [56, 16], [90, 16], [90, 76], [80, 76], [72, 88], [64, 76], [36, 76], [28, 88], [20, 76], [8, 76]], "ride"],
  ["a tractor", "🚜", "#43b05c", [[6, 40], [40, 40], [40, 16], [70, 16], [70, 44], [92, 48], [92, 74], [82, 74], [74, 86], [66, 74], [42, 74], [30, 90], [18, 74], [6, 74]], "ride"],
  ["a butterfly", "🦋", "#b06fe0", [[50, 38], [62, 16], [84, 10], [94, 28], [82, 48], [92, 68], [78, 88], [60, 78], [50, 62], [40, 78], [22, 88], [8, 68], [18, 48], [6, 28], [16, 10], [38, 16]], "animal"],
  ["a duck", "🦆", "#ffcb2b", [[6, 36], [18, 22], [34, 12], [48, 22], [46, 40], [66, 46], [92, 34], [88, 62], [70, 82], [42, 84], [22, 70], [18, 52], [26, 42]], "animal"],
  ["a whale", "🐋", "#5cbdf0", [[8, 52], [16, 34], [36, 24], [58, 26], [74, 40], [84, 30], [94, 14], [94, 40], [84, 54], [70, 70], [48, 78], [26, 74], [12, 64]], "animal"],
  ["a cat", "🐱", "#ffb020", [[14, 10], [36, 26], [64, 26], [86, 10], [90, 44], [82, 70], [64, 88], [36, 88], [18, 70], [10, 44]], "animal"],
  ["a rabbit", "🐰", "#c9a27a", [[30, 6], [40, 8], [44, 38], [56, 38], [60, 8], [70, 6], [74, 40], [86, 56], [82, 78], [64, 92], [36, 92], [18, 78], [14, 56], [26, 40]], "animal"],
  ["a dog", "🐶", "#c9853f", [[26, 14], [74, 14], [92, 20], [90, 50], [78, 46], [74, 72], [60, 90], [40, 90], [26, 72], [22, 46], [10, 50], [8, 20]], "animal"],
  ["a bear", "🐻", "#9a6a3a", [[22, 30], [12, 22], [14, 10], [28, 8], [36, 18], [64, 18], [72, 8], [86, 10], [88, 22], [78, 30], [86, 54], [76, 78], [58, 90], [42, 90], [24, 78], [14, 54]], "animal"],
  ["an umbrella", "☂️", "#8f6fe0", [[50, 8], [74, 16], [92, 40], [72, 36], [55, 40], [55, 78], [46, 90], [34, 84], [45, 74], [45, 40], [28, 36], [8, 40], [26, 16]], "thing"],
  ["a leaf", "🍃", "#43b05c", [[50, 6], [72, 22], [82, 44], [76, 66], [58, 80], [56, 94], [44, 94], [42, 80], [24, 66], [18, 44], [28, 22]], "thing"],
  ["an ice cream", "🍦", "#f77fb0", [[50, 94], [28, 48], [16, 40], [18, 24], [32, 12], [50, 8], [68, 12], [82, 24], [84, 40], [72, 48]], "thing"],
  ["a pear", "🍐", "#a6c93a", [[50, 8], [60, 14], [62, 30], [72, 46], [80, 64], [72, 84], [56, 92], [44, 92], [28, 84], [20, 64], [28, 46], [38, 30], [40, 14]], "thing"],
  ["a carrot", "🥕", "#ff8c32", [[50, 94], [34, 50], [30, 32], [42, 26], [36, 10], [50, 18], [64, 10], [58, 26], [70, 32], [66, 50]], "thing"],
  ["a moon", "🌙", "#ffcb2b", [[60, 8], [40, 14], [24, 30], [18, 50], [24, 70], [40, 86], [60, 92], [46, 74], [40, 50], [46, 26]], "thing"],
  ["a bone", "🦴", "#d9c7a3", [[14, 30], [26, 24], [34, 40], [66, 40], [74, 24], [86, 30], [84, 50], [86, 70], [74, 76], [66, 60], [34, 60], [26, 76], [14, 70], [16, 50]], "thing"],
  ["a shirt", "👕", "#5cbdf0", [[34, 10], [50, 18], [66, 10], [92, 28], [82, 46], [70, 40], [70, 90], [30, 90], [30, 40], [18, 46], [8, 28]], "thing"],
  ["a hot air balloon", "🎈", "#f2685f", [[50, 6], [70, 12], [84, 28], [84, 48], [72, 64], [58, 74], [58, 92], [42, 92], [42, 74], [28, 64], [16, 48], [16, 28], [30, 12]], "ride"],
  ["a mug", "☕", "#22b0a8", [[14, 20], [70, 20], [70, 32], [90, 36], [90, 60], [70, 66], [66, 86], [18, 86]], "thing"],
  ["a sun", "☀️", "#ffcb2b", [[50, 6], [60, 29], [84, 23], [72, 45], [93, 60], [68, 64], [69, 90], [50, 73], [31, 90], [32, 64], [7, 60], [28, 45], [16, 23], [40, 29]], "thing"],
  ["a barn", "🏠", "#e5484d", [[10, 44], [28, 22], [50, 10], [72, 22], [90, 44], [90, 90], [62, 90], [62, 64], [38, 64], [38, 90], [10, 90]], "thing"],
  ["a digger", "🚜", "#ffb020", [[6, 90], [6, 72], [16, 72], [16, 44], [40, 44], [40, 58], [52, 58], [70, 20], [92, 44], [84, 58], [70, 38], [62, 62], [62, 90]], "ride"],
  ["a ship", "🚢", "#22b0a8", [[6, 56], [30, 56], [30, 34], [46, 34], [46, 16], [58, 16], [58, 34], [70, 34], [70, 56], [94, 56], [82, 86], [18, 86]], "ride"],
  ["a turtle", "🐢", "#43b05c", [[6, 58], [16, 48], [26, 54], [34, 30], [54, 18], [74, 30], [84, 54], [94, 62], [78, 68], [76, 82], [62, 82], [62, 68], [40, 68], [40, 82], [26, 82], [26, 66]], "animal"],
  ["a bird", "🐦", "#5cbdf0", [[6, 40], [18, 30], [30, 18], [46, 20], [54, 34], [72, 40], [94, 30], [86, 56], [66, 74], [56, 74], [52, 90], [42, 90], [44, 74], [28, 66], [18, 48]], "animal"],
  ["a giraffe", "🦒", "#ffb020", [[60, 6], [74, 10], [72, 22], [62, 24], [58, 50], [84, 56], [86, 92], [76, 92], [74, 70], [52, 70], [50, 92], [40, 92], [38, 56], [48, 22]], "animal"],
  ["a tent", "⛺", "#ff8c32", [[50, 10], [92, 86], [62, 86], [50, 56], [38, 86], [8, 86]], "thing"],
  ["a cloud", "☁️", "#9cc9f0", [[20, 70], [8, 56], [14, 40], [30, 36], [38, 22], [56, 18], [70, 28], [84, 36], [94, 52], [86, 68]], "thing"],
  ["a sock", "🧦", "#f77fb0", [[34, 8], [62, 8], [62, 50], [88, 68], [90, 84], [74, 92], [52, 86], [34, 70]], "thing"],
  ["a chair", "🪑", "#c9853f", [[22, 8], [34, 8], [34, 46], [76, 46], [76, 92], [64, 92], [64, 60], [34, 60], [34, 92], [22, 92]], "thing"]
];
/* Which dots are sharp corners. Between the other dots the line curves, so round things come out round.
   A picture that is not listed here has only straight lines. "puff" makes cloud bumps. */
const DOT_CORNERS = {
  "a fish": [3, 4, 6, 7], "a heart": [0, 6], "a rocket": [0, 2, 3, 4, 5, 6, 7, 8, 9], "a tulip": [0, 1, 3, 4, 5, 6, 7, 9, 10], "an apple": [0], "a mushroom": [0, 6, 7, 8, 9, 10],
  "a butterfly": [0, 4, 8, 12], "a duck": [0, 6], "a whale": [6, 7], "a cat": [0, 1, 2, 3], "a rabbit": [2, 3, 6, 13], "a dog": [4, 9], "a bear": [0, 4, 5, 9],
  "an umbrella": [2, 4, 7, 8, 9, 11], "a leaf": [0, 4, 5, 6, 7], "an ice cream": [0, 1, 9], "a pear": [], "a carrot": [0, 3, 4, 5, 6, 7], "a moon": [0, 6],
  "a bone": [2, 3, 6, 9, 10, 13], "a shirt": [0, 2, 3, 4, 5, 6, 7, 8, 9, 10], "a hot air balloon": [5, 6, 7, 8], "a mug": [0, 1, 2, 5, 6, 7],
  "a turtle": [2, 6, 8, 9, 10, 11, 12, 13, 14, 15], "a bird": [0, 6, 9, 10, 11, 12], "a cloud": "puff", "a sock": [0, 1]
};
/* the path pieces from each dot to the next, and the wheels (three dots: right, bottom, left) */
function dotShape([name, , , P, kind]) {
  const n = P.length, at = i => P[(i + n) % n], C = DOT_CORNERS[name], wheels = [], arc = {};
  if (kind === "ride") P.forEach(([ax, ay], i) => {
    const [bx, by] = at(i + 1), [cx, cy] = at(i + 2), w = (ax - cx) / 2, d = by - ay;
    if (ay !== cy || bx * 2 !== ax + cx || w < 5 || w > 14 || d < 8) return;
    const R = (w * w + d * d) / (2 * d); wheels.push([bx, by - R, R]); arc[i] = arc[i + 1] = R;
  });
  const lean = i => { if (!Array.isArray(C) || C.includes((i + n) % n)) return [0, 0]; const a = at(i - 1), b = at(i + 1); return [(b[0] - a[0]) / 6, (b[1] - a[1]) / 6]; };
  const seg = P.map((p, i) => {
    const q = at(i + 1), end = q.join(" ");
    if (arc[i]) return `A${arc[i]} ${arc[i]} 0 0 1 ${end}`;
    if (C === "puff" && i < n - 1) { const k = Math.hypot(q[0] - p[0], q[1] - p[1]) * .56; return `A${k} ${k} 0 0 1 ${end}`; }
    const a = lean(i), b = lean(i + 1);
    return `C${p[0] + a[0]} ${p[1] + a[1]} ${q[0] - b[0]} ${q[1] - b[1]} ${end}`;
  });
  return { wheels, line: k => k ? "M" + P[0].join(" ") + seg.slice(0, k - 1).join("") : "", whole: "M" + P[0].join(" ") + seg.join("") + "Z" };
}
const dotSeen = [];
function dotToDot(ctx, cfg) {
  cfg = cfg || {};
  /* the youngest get the shorter pictures; nobody gets the picture they just drew */
  let pool = DOTS.filter(d => (!cfg.kind || d[4] === cfg.kind) && (ctx.age > 4 || d[3].length <= 13));
  const fresh = pool.filter(d => !dotSeen.includes(d[0]));
  if (fresh.length >= 4) pool = fresh;
  const n = Math.min(4, pool.length), pics = sample(pool, n); let r = 0;
  pics.forEach(d => { dotSeen.push(d[0]); if (dotSeen.length > 20) dotSeen.shift(); });
  (function round() {
    ctx.pips(r, n);
    if (r >= n) return ctx.done();
    const [name, pic, col, pts] = pics[r], shape = dotShape(pics[r]), by = cfg.by || 1;
    const box = el("div", "dots", '<svg viewBox="0 0 100 100"><path class="dguide" fill="none"/><path class="dline" fill="none" stroke-linejoin="round" stroke-linecap="round"/><line class="drub" stroke-linecap="round"/></svg>');
    const ln = box.querySelector(".dline"), rub = box.querySelector(".drub"), btns = [];
    let at = 0, down = false;
    box.style.setProperty("--k", col);
    /* a faint path shows the way for the youngest; older children follow the numbers */
    if (ctx.age <= 4) box.querySelector(".dguide").setAttribute("d", shape.whole);
    const upd = () => { ln.setAttribute("d", shape.line(at)); btns.forEach((b, k) => b.classList.toggle("next", k === at)); };
    const hide = () => rub.setAttribute("opacity", 0);
    function reach(k) {
      at++; btns[k].classList.add("on"); say(String((k + 1) * by)); tone(NOTES[k % 8], 0, .25, "triangle"); upd(); burst(btns[k]);
      if (at === pts.length) {
        down = false; hide();
        btns.forEach(d => d.remove());
        ln.setAttribute("d", shape.whole); ln.setAttribute("fill", col);
        rub.insertAdjacentHTML("beforebegin", shape.wheels.map(([x, y, R]) => `<g class="dwheel"><circle cx="${x}" cy="${y}" r="${R}" fill="#4a4468" stroke="#2b2350" stroke-width="2.400"/><circle cx="${x}" cy="${y}" r="${R * .46}" fill="#e6eaf3" stroke="#2b2350" stroke-width="1.600"/><circle cx="${x}" cy="${y}" r="${R * .13}" fill="#2b2350"/></g>`).join("")); box.classList.add("done");
        sfx.good(); r++; ctx.later(() => say(`It's ${name}!`), 500); ctx.later(round, 2800);
      }
    }
    pts.forEach(([x, y], k) => {
      const b = btn("dot", (k + 1) * by, () => { if (k === at) reach(k); else if (k > at) wrong(b); });
      b.style.left = x + "%"; b.style.top = y + "%"; box.append(b); btns.push(b);
    });
    /* drag a finger from dot to dot: the line follows, and joins when it gets there */
    const where = ev => { const q = box.getBoundingClientRect(); return [(ev.clientX - q.left) / q.width * 100, (ev.clientY - q.top) / q.height * 100]; };
    const track = ev => {
      if (!down || at >= pts.length) return;
      const [x, y] = where(ev);
      if (Math.hypot(x - pts[at][0], y - pts[at][1]) < 7) reach(at);
      if (at && at < pts.length) { const p = pts[at - 1]; rub.setAttribute("x1", p[0]); rub.setAttribute("y1", p[1]); rub.setAttribute("x2", x); rub.setAttribute("y2", y); rub.setAttribute("opacity", 1); }
    };
    box.addEventListener("pointerdown", ev => { down = true; track(ev); });
    box.addEventListener("pointermove", track);
    ["pointerup", "pointercancel", "pointerleave"].forEach(t => box.addEventListener(t, () => { down = false; hide(); }));
    hide(); upd();
    ctx.stage.replaceChildren(box);
    ctx.prompt(by === 1 ? "Draw from dot to dot. Start at 1!" : `Count by ${by}s. Draw from dot to dot!`);
  })();
}

/* ---- painting ---- */
function painting(ctx, cfg = {}) {
  const W = Math.min(900, innerWidth - 36), H = Math.max(300, Math.min(480, innerHeight - (ctx.age <= 4 ? 372 : 330))), cv = el("canvas", "board"), g = cv.getContext("2d"), dpr = devicePixelRatio || 1;
  cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + "px"; cv.style.height = H + "px"; g.scale(dpr, dpr);
  let col = COLORS.red, stamp = null, last = null;
  const keeper = artKeeper(ctx, cfg.resume, () => { const c = copyCanvas(cv); return { title: "Painting", state: { ink: c.toDataURL("image/png") }, img: async () => artFlat([c], c.width, c.height) }; });
  if (cfg.resume) artImage(cfg.resume.state.ink).then(i => { const k = Math.min(W / i.width, H / i.height); g.save(); g.globalCompositeOperation = "destination-over"; g.drawImage(i, (W - i.width * k) / 2, (H - i.height * k) / 2, i.width * k, i.height * k); g.restore(); });
  const at = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * W / b.width, (e.clientY - b.top) * H / b.height]; };
  const dab = (a, b) => { g.strokeStyle = col; g.lineWidth = 16; g.lineCap = "round"; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); };
  cv.addEventListener("pointerdown", e => { cv.setPointerCapture(e.pointerId); keeper.touch(); const p = at(e); if (stamp) { g.font = '64px "Segoe UI Emoji","Apple Color Emoji",sans-serif'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(stamp, ...p); sfx.pop(); } else { last = p; dab(p, p); } });
  cv.addEventListener("pointermove", e => { if (last) { const p = at(e); dab(last, p); last = p; } });
  ["pointerup", "pointercancel"].forEach(t => cv.addEventListener(t, () => { if (last) keeper.touch(); last = null; }));
  const row = el("div", "tools"), all = [];
  const add = (b, f) => { b.addEventListener("click", () => { f(); all.forEach(x => x.classList.toggle("on", x === b)); }); all.push(b); row.append(b); };
  Object.entries(COLORS).forEach(([n, c]) => { const b = btn("ink", "", null, n); b.style.setProperty("--b", c); add(b, () => { col = c; stamp = null; }); });
  ["🌸", "🐟", "⭐", "🦋"].forEach(s => add(btn("pill", s, null, "Stamp " + s), () => { stamp = s; }));
  row.append(ib("🧽", "Clear", () => { keeper.fresh(); g.clearRect(0, 0, W, H); }));
  all[0].classList.add("on");
  ctx.stage.append(cv, row); ctx.prompt("Paint anything you like!"); ctx.freeplay();
}

/* ---- pink tower: build it biggest first, a bird lands on top, then knock it down.
   The second round is a rainbow tower (little ones) or a staircase a ball bounces down. ---- */
const BLOCK_PAL = ["#f2685f", "#ee8420", "#ffd21f", "#5fb04a", "#22b0a8", "#3f9be8", "#8f6fe0", "#f77fb0"];
function towerGame(ctx, cfg) {
  const n = cfg.n, modes = n >= 5 ? ["tower", "stairs"] : ["tower", "rainbow"];
  let r = 0;
  (function round() {
    ctx.pips(r, modes.length);
    if (r >= modes.length) return ctx.done();
    const mode = modes[r], stairs = mode === "stairs", box = el("div", "twr"), mat = el("span", "twmat");
    ctx.stage.replaceChildren(box); box.append(mat);
    ctx.prompt(mode === "tower" ? "Build the tower. Start with the biggest block!" : stairs ? "Build the stairs. Start with the shortest block!" : "Now a rainbow tower. Biggest block first!");
    let want = 0, hinted = 0, over = false, W = 0, H = 0, by = 0, sz = [];
    const order = shuffle(range(0, n - 1)), ratio = k => 1 - k * (.64 / (n - 1)), flat = n > 6 ? .6 : .8;
    const blocks = order.map(k => {
      const b = btn("tb", "", () => {
        if (b.classList.contains("set") || over) return;
        if (k !== want) { wrong(b); if (Date.now() - hinted > 2500) { hinted = Date.now(); say(stairs ? "Find a shorter block." : "Find a bigger block."); } return; }
        want++; sfx.pop(); b.classList.add("set"); b.style.left = sz[k].x + "px"; b.style.top = sz[k].y + "px"; b.style.zIndex = 5;
        ctx.later(() => burst(b), 350);
        if (want === n) ctx.later(finish, 700);
      }, stairs ? "Block, height " + (k + 1) : "Block, size " + (n - k));
      b.style.setProperty("--k", mode === "tower" ? "#f58bb4" : BLOCK_PAL[k % BLOCK_PAL.length]);
      b.k = k; box.append(b);
      return b;
    });
    /* Work out every size and place from the room we have; runs again if the screen changes. */
    function layout() {
      if (over || !box.isConnected) return;
      W = box.clientWidth || innerWidth; H = box.clientHeight || 420;
      const tall = W < H * .9, cx = W / 2, room = (by = tall ? H * .5 : H * .66) - 54;
      /* on tall screens the loose blocks wait in rows under the tower: keep them short enough that no row hides another */
      const below = H - by - 30, fitH = need => tall ? below / Math.min(3, Math.ceil(need / (W * .9)) + 1) - 12 : 1e4;
      if (stairs) {
        const bw = Math.min(W * (tall ? .9 : .4) / n, 92), hm = Math.min(room * .7, H * .27, fitH(n * (bw + 8)));
        sz = range(0, n - 1).map(k => ({ w: bw - 4, h: hm * ratio(n - 1 - k), x: cx - n * bw / 2 + k * bw + 2 }));
      } else {
        let big = Math.min(room / (flat * .68 * n), W * (tall ? .3 : .2), 200);
        big = Math.min(big, fitH(n * (big * .68 + 12)) / flat);
        sz = range(0, n - 1).map(k => ({ w: big * ratio(k), h: big * ratio(k) * flat }));
        sz.forEach(z => z.x = cx - z.w / 2);
      }
      let y = by; sz.forEach(z => { z.y = stairs ? by - z.h : (y -= z.h); });
      const half = stairs ? (sz[n - 1].x + sz[n - 1].w - cx) : sz[0].w / 2;
      box.style.setProperty("--fl", (by - 40) / H * 100 + "%");
      mat.style.cssText = `left:${cx - half - 26}px;top:${by}px;width:${half * 2 + 52}px`;
      /* loose blocks wait on the floor: beside the tower on wide screens, below it on tall ones */
      const maxH = Math.max(...sz.map(z => z.h)), zones = tall ? [[W * .04, W * .96]] : [[W * .03, cx - half - 44], [cx + half + 44, W * .97]];
      const rows = tall ? range(1, 3).map(i => by + 26 + i * (maxH + 12)) : [by + 8, H - 8];
      const cur = rows.map(() => zones.map(z => z[0]));
      blocks.forEach(b => {
        const z = sz[b.k];
        b.style.width = z.w + "px"; b.style.height = z.h + "px";
        let spot = null;
        rows.forEach((ry, ri) => zones.forEach((zn, zi) => { if (!spot && cur[ri][zi] + z.w <= zn[1]) spot = [ri, zi]; }));
        if (!spot) spot = [rows.length - 1, zones.length - 1];
        const [ri, zi] = spot, hx = Math.min(cur[ri][zi], W - z.w - 4);
        cur[ri][zi] += z.w + 12;
        if (b.classList.contains("set")) { b.style.left = z.x + "px"; b.style.top = z.y + "px"; }
        else { b.style.left = hx + "px"; b.style.top = rows[ri] - z.h + "px"; b.style.zIndex = ri + 1; }
      });
    }
    layout();
    if (window.ResizeObserver) { const ro = new ResizeObserver(layout); ro.observe(box); ctx.onExit && ctx.onExit(() => ro.disconnect()); }
    function finish() {
      sfx.good();
      if (stairs) {
        const ball = el("span", "twball", "⚽"); box.append(ball);
        const hop = k => { const z = sz[k]; ball.style.left = z.x + z.w / 2 + "px"; ball.style.top = z.y + "px"; };
        hop(n - 1);
        ctx.prompt("Stairs! Watch the ball bounce down.");
        range(1, n - 1).forEach(j => ctx.later(() => { hop(n - 1 - j); sfx.pop(); }, 500 + j * 330));
        ctx.later(() => { r++; round(); }, 1400 + n * 330);
        return;
      }
      const bird = el("span", "twbird", "🐦"), top = sz[n - 1]; box.append(bird);
      bird.style.left = W + 40 + "px"; bird.style.top = "0px";
      ctx.later(() => { bird.style.left = top.x + top.w / 2 + "px"; bird.style.top = top.y + "px"; }, 60);
      ctx.prompt("You built it! Tap the tower to knock it down.");
      box.classList.add("ready");
      const crash = () => {
        if (over || !box.isConnected) return; over = true; box.classList.remove("ready"); sfx.pop();
        bird.style.left = -80 + "px"; bird.style.top = "-40px";
        blocks.forEach(b => { const z = sz[b.k], dir = b.k % 2 ? 1 : -1; b.style.left = Math.max(4, Math.min(W - z.w - 4, z.x + dir * (30 + Math.random() * W * .3))) + "px"; b.style.top = by - z.h + 20 + (b.k % 3) * 14 + "px"; b.style.transform = `rotate(${dir * rnd(20, 200)}deg)`; });
        range(1, 3).forEach(j => ctx.later(sfx.pop, j * 130));
        ctx.later(() => { r++; round(); }, 1900);
      };
      ctx.later(() => { box.onclick = crash; }, 500);
      ctx.later(crash, 9000);
    }
  })();
}
