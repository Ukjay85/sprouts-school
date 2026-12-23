"use strict";
/* Playful games in the style young children know from tablet apps: build a
   picture from shapes, feed the animals, catch what falls, wash the muddy
   truck, load the dump truck. Each one still has a learning goal behind it.
   Loaded after extra.js. */

/* ---- shape puzzle: drag each shape onto its outline ---- */
const PZ = (kind, x, y, w, h, color) => ({ kind, x, y, w, h, color, key: `${kind}|${w}|${h}` });
const PUZZLES = {
  house: [PZ("r", 80, 140, 140, 120, "#e8433f"), PZ("t", 60, 50, 180, 92, "#91613c"), PZ("r", 132, 186, 40, 74, "#2f7fe0"), PZ("c", 232, 14, 54, 54, "#ffd21f")],
  truck: [PZ("r", 24, 104, 160, 84, "#ff8c32"), PZ("r", 188, 128, 86, 60, "#2f7fe0"), PZ("c", 48, 176, 58, 58, "#2b2b33"), PZ("c", 196, 176, 58, 58, "#2b2b33"), PZ("r", 214, 138, 36, 26, "#6cc4f5")],
  boat: [PZ("r", 50, 196, 200, 46, "#91613c"), PZ("r", 144, 60, 10, 136, "#2b2b33"), PZ("t", 156, 66, 86, 122, "#e8433f"), PZ("t", 58, 96, 82, 92, "#ffd21f"), PZ("c", 16, 14, 54, 54, "#ff8c32")],
  rocket: [PZ("r", 114, 92, 72, 132, "#9aa0a8"), PZ("t", 114, 22, 72, 72, "#e8433f"), PZ("c", 132, 114, 36, 36, "#6cc4f5"), PZ("t", 66, 170, 48, 56, "#2f7fe0"), PZ("t", 186, 170, 48, 56, "#2f7fe0"), PZ("t", 126, 224, 48, 50, "#ff8c32")],
  flower: [PZ("r", 144, 150, 12, 130, "#3fae58"), PZ("c", 120, 76, 60, 60, "#ffd21f"), PZ("c", 124, 22, 52, 52, "#f77fb0"), PZ("c", 124, 138, 52, 52, "#f77fb0"), PZ("c", 66, 80, 52, 52, "#f77fb0"), PZ("c", 182, 80, 52, 52, "#f77fb0")],
  train: [PZ("r", 30, 120, 130, 80, "#3fae58"), PZ("r", 160, 70, 90, 130, "#e8433f"), PZ("r", 176, 86, 56, 44, "#6cc4f5"), PZ("r", 52, 78, 26, 42, "#2b2b33"), PZ("c", 44, 186, 50, 50, "#2b2b33"), PZ("c", 108, 186, 50, 50, "#2b2b33"), PZ("c", 182, 186, 50, 50, "#2b2b33")]
};
const pzSvg = (p, ghost) => `<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="${ghost ? "fill:rgba(43,35,80,.07);stroke:rgba(43,35,80,.45);stroke-dasharray:6 5" : `fill:${p.color};stroke:#2b2350`};stroke-width:3">${{ c: '<ellipse cx="50" cy="50" rx="47" ry="47" vector-effect="non-scaling-stroke"/>', t: '<path d="M50 4L97 96H3Z" vector-effect="non-scaling-stroke"/>', d: '<path d="M3 4H97L50 96Z" vector-effect="non-scaling-stroke"/>', w: '<path d="M96 3L4 50L96 97Z" vector-effect="non-scaling-stroke"/>', a: '<path d="M4 3V97H96Z" vector-effect="non-scaling-stroke"/>', b: '<path d="M96 3V97H4Z" vector-effect="non-scaling-stroke"/>', m: '<path d="M50 3L97 50L50 97L3 50Z" vector-effect="non-scaling-stroke"/>', p: '<path d="M34 3H97L66 97H3Z" vector-effect="non-scaling-stroke"/>', r: '<rect x="3" y="3" width="94" height="94" rx="4" vector-effect="non-scaling-stroke"/>' }[p.kind]}</svg>`;
function shapePuzzle(ctx, cfg) {
  const names = shuffle(cfg.pics.slice()), n = Math.min(cfg.n || 2, names.length);
  let r = 0;
  (function round() {
    ctx.pips(r, n);
    if (r >= n) return ctx.done();
    const name = names[r], parts = PUZZLES[name], board = el("div", "pzboard"), tray = el("div", "pztray");
    ctx.stage.replaceChildren(board, tray);
    ctx.prompt(`Build the ${name}! Drag each shape to its place.`);
    const S = board.clientWidth, k = S / 300;
    let left = parts.length;
    const slots = parts.map(p => { const s = el("div", "pzslot", pzSvg(p, true)); s.style.cssText = `left:${p.x * k}px;top:${p.y * k}px;width:${p.w * k}px;height:${p.h * k}px`; board.append(s); return { p, s, full: false }; });
    shuffle(parts.slice()).forEach(p => {
      const d = el("div", "pzpiece popin", pzSvg(p));
      d.style.width = p.w * k + "px"; d.style.height = p.h * k + "px";
      let sx, sy;
      d.onpointerdown = ev => { sx = ev.clientX; sy = ev.clientY; d.setPointerCapture(ev.pointerId); d.classList.remove("popin"); d.style.zIndex = 5; };
      d.onpointermove = ev => { if (sx !== undefined) d.style.transform = `translate(${ev.clientX - sx}px,${ev.clientY - sy}px)`; };
      d.onpointerup = d.onpointercancel = () => {
        if (sx === undefined) return;
        sx = undefined;
        const b = d.getBoundingClientRect(), cx = b.left + b.width / 2, cy = b.top + b.height / 2;
        const hit = slots.find(o => { if (o.full || o.p.key !== p.key) return false; const q = o.s.getBoundingClientRect(); return Math.hypot(q.left + q.width / 2 - cx, q.top + q.height / 2 - cy) < S * .17; });
        if (!hit) { d.style.transform = ""; d.style.zIndex = ""; const bb = board.getBoundingClientRect(); if (cy < bb.bottom && cy > bb.top) sfx.soft(); return; }
        hit.full = true; hit.s.innerHTML = pzSvg(hit.p); hit.s.classList.add("full", "popin"); d.remove(); sfx.pop(); left--;
        if (!left) { r++; sfx.good(); say(`A ${name}!`); ctx.later(round, 1700); }
      };
      tray.append(d);
    });
  })();
}

/* ---- catch what falls: slide the basket under the right things ---- */
function catcher(ctx, cfg) {
  const n = cfg.n || 8, field = el("div", "catchf"), basket = el("div", "catchb", "🧺");
  let got = 0, bx = .5, items = [], last = 0, since = 9, lastSpawn = -9999, goal = cfg.goal ? cfg.goal() : null;
  field.append(basket); ctx.stage.append(field);
  ctx.pips(0, n);
  ctx.prompt(goal ? goal.say.replace("Pop the bubbles that", "Catch the ones that").replace(/^Pop/, "Catch") : cfg.say || "Slide the basket to catch them!");
  const move = ev => { const b = field.getBoundingClientRect(); bx = Math.max(.07, Math.min(.93, (ev.clientX - b.left) / b.width)); basket.style.left = bx * 100 + "%"; };
  field.addEventListener("pointerdown", move); field.addEventListener("pointermove", move);
  const key = ev => { if (ev.key === "ArrowLeft" || ev.key === "ArrowRight") { bx = Math.max(.07, Math.min(.93, bx + (ev.key === "ArrowLeft" ? -.07 : .07))); basket.style.left = bx * 100 + "%"; } };
  addEventListener("keydown", key); ctx.onExit(() => removeEventListener("keydown", key));
  function spawn() {
    const good = !goal || since > 1 || Math.random() < .5;
    since = good ? 0 : since + 1;
    const e = el("div", "catchi" + (goal ? " tx2" : ""), goal ? (good ? goal.yes() : goal.no()) : pick(cfg.pics));
    const it = { e, x: rnd(8, 92) / 100, y: -60, good };
    e.dataset.good = good ? 1 : 0; e.style.left = it.x * 100 + "%";
    field.append(e); items.push(it);
  }
  (function tick(t) {
    if (!ctx.alive() || got >= n) return;
    const H = field.clientHeight, dt = Math.min(50, t - (last || t)); last = t;
    if (t - lastSpawn > (cfg.gap || 1300)) { lastSpawn = t; spawn(); }
    items = items.filter(it => {
      it.y += H / ((cfg.secs || 5) * 1000) * dt;
      it.e.style.transform = `translate(-50%, ${it.y}px)`;
      if (it.y > H - 118 && it.y < H - 40 && Math.abs(it.x - bx) < .1) {
        it.e.remove();
        if (it.good) { got++; sfx.pop(); ctx.pips(got, n); basket.classList.remove("yum"); void basket.offsetWidth; basket.classList.add("yum"); if (got >= n) ctx.later(ctx.done, 500); }
        else { sfx.soft(); wrong(basket); }
        return false;
      }
      if (it.y > H) { it.e.remove(); return false; }
      return true;
    });
    requestAnimationFrame(tick);
  })(0);
}

/* ---- wash the muddy truck: rub off the mud, soap it up, rinse it clean ---- */
function truckWash(ctx, cfg) {
  /* a fire truck is always one of the trucks to wash */
  const list = shuffle(["fire", ...sample(cfg.pics.filter(x => x !== "fire"), (cfg.n || 3) - 1)]);
  const STEPS = [["🧽", "So muddy! Rub the mud away."], ["🧴", "Now rub on the soapy bubbles."], ["🚿", "Rinse the bubbles off with water."]];
  let r = 0;
  (function round() {
    ctx.pips(r, list.length);
    if (r >= list.length) return ctx.done();
    const steps = el("div", "washsteps", STEPS.map(s => `<span>${s[0]}</span>`).join("")), tip = el("span", "washtip");
    const box = el("div", "wash", `<span class="veh">${rig(list[r])}</span><canvas></canvas>`), cv = box.querySelector("canvas");
    box.append(tip);
    ctx.stage.replaceChildren(steps, box);
    const W = cv.width = box.clientWidth, H = cv.height = box.clientHeight, g = cv.getContext("2d", { willReadFrequently: true });
    range(0, 46).forEach(() => { g.fillStyle = pick(["#7a5230", "#8a5f38", "#6b4526"]); g.beginPath(); g.arc(W * (.14 + .72 * Math.random()), H * (.2 + .62 * Math.random()), W * (.07 + .06 * Math.random()), 0, 7); g.fill(); });
    const paint = () => { const d = g.getImageData(0, 0, W, H).data; let c = 0; for (let i = 3; i < d.length; i += 64) if (d[i] > 40) c++; return c; };
    const COLS = 7, ROWS = 5, cells = new Set();
    let step = 0, base = paint(), down = null, busy = false;
    const show = () => { [...steps.children].forEach((e, i) => e.className = i === step ? "on" : i < step ? "did" : ""); tip.textContent = STEPS[step][0]; ctx.prompt(STEPS[step][1]); };
    const at = ev => { const b = cv.getBoundingClientRect(); return [(ev.clientX - b.left) * W / b.width, (ev.clientY - b.top) * H / b.height]; };
    function rub(a, b) {
      tip.style.left = b[0] / W * 100 + "%"; tip.style.top = b[1] / H * 100 + "%";
      if (step === 1) {
        /* soap: bubbles appear wherever the finger goes */
        g.globalCompositeOperation = "source-over";
        const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / (W * .05)));
        range(0, n).forEach(i => {
          const x = a[0] + (b[0] - a[0]) * i / n, y = a[1] + (b[1] - a[1]) * i / n;
          range(0, 2).forEach(() => { g.beginPath(); g.arc(x + (Math.random() - .5) * W * .12, y + (Math.random() - .5) * W * .12, W * (.025 + .035 * Math.random()), 0, 7); g.fillStyle = "rgba(255,255,255,.92)"; g.fill(); g.lineWidth = 2; g.strokeStyle = "#8fcdf5"; g.stroke(); });
          const cx = Math.floor((x / W - .12) / .76 * COLS), cy = Math.floor((y / H - .16) / .7 * ROWS);
          if (cx >= 0 && cx < COLS && cy >= 0 && cy < ROWS) cells.add(cx + "," + cy);
        });
        return;
      }
      g.globalCompositeOperation = "destination-out"; g.lineWidth = W * .15; g.lineCap = "round";
      g.beginPath(); g.moveTo(...a); g.lineTo(b[0] + .01, b[1]); g.stroke();
    }
    function check() {
      if (busy) return;
      const ok = step === 1 ? cells.size >= COLS * ROWS * .8 : paint() <= base * .1;
      if (!ok) return;
      if (step !== 1) g.clearRect(0, 0, W, H);
      sfx.pop();
      if (step < 2) { step++; if (step === 2) base = paint(); return show(); }
      busy = true; tip.textContent = ""; steps.lastChild.className = "did"; box.classList.add("shine"); sfx.good(); say("All clean and shiny!"); r++;
      ctx.later(round, 1800);
    }
    cv.onpointerdown = ev => { cv.setPointerCapture(ev.pointerId); down = at(ev); box.classList.add("rub"); rub(down, down); };
    cv.onpointermove = ev => { if (!down) return; const q = at(ev); rub(down, q); down = q; };
    cv.onpointerup = cv.onpointercancel = () => { down = null; box.classList.remove("rub"); check(); };
    show();
  })();
}

/* ---- load the truck: count out exactly the right number ---- */
function loadTruck(ctx, cfg) {
  const n = cfg.n || 4;
  let r = 0;
  (function round() {
    ctx.pips(r, n);
    if (r >= n) return ctx.done();
    const q = cfg.make(r), want = el("div", "show popin", q.show), truck = el("div", "ltruck", '<div class="bed"></div><div class="cab"></div>'), bed = truck.querySelector(".bed"), pile = el("div", "lpile");
    let busy = false;
    range(1, cfg.pile || 10).forEach(() => {
      const b = btn("rock", cfg.pic || "🪨", () => { if (busy) return; sfx.pop(); (b.parentNode === pile ? bed : pile).append(b); }, "Rock");
      pile.append(b);
    });
    const go = ib("▶️", "Go", () => {
      if (busy) return;
      const c = bed.children.length;
      if (c !== q.t) { wrong(truck); return say(c < q.t ? `That is ${c}. We need more.` : `That is ${c}. That is too many.`); }
      busy = true; sfx.good(); say(q.yes || `${q.t}!`); truck.classList.add("drive"); r++;
      ctx.later(round, 1900);
    }, "pill go");
    ctx.stage.replaceChildren(want, truck, pile, go);
    ctx.prompt(q.say);
  })();
}
const loadQ = max => ({ make: () => { const t = rnd(1, max); return { t, say: `Put ${t} ${t === 1 ? "rock" : "rocks"} in the truck. Then press go.`, show: String(t), yes: `${t}! Off it goes.` }; } });
const loadSumQ = max => ({ make: () => { const t = rnd(3, max), a = rnd(1, t - 1), plus = Math.random() < .6, b = rnd(1, 4); return { t, say: "Work out the number. Load that many rocks, then press go.", show: plus ? `${a} + ${t - a}` : `${t + b} − ${b}`, yes: `${t}! Off it goes.` }; } });

/* ---- feed the animals: uses the sorting baskets, with animals as the baskets ---- */
const FEED_FARM = basket("Who eats this?", [["r", "🐰", "Rabbit"], ["m", "🐭", "Mouse"], ["d", "🐶", "Dog"]], [["🥕", "carrot", "r"], ["🥬", "lettuce", "r"], ["🧀", "cheese", "m"], ["🦴", "bone", "d"], ["🥕", "carrot", "r"], ["🧀", "cheese", "m"], ["🦴", "bone", "d"]], 6);
const FEED_WILD = basket("Who eats this?", [["m", "🐵", "Monkey"], ["s", "🐿️", "Squirrel"], ["b", "🐝", "Bee"], ["c", "🐮", "Cow"]], [["🍌", "banana", "m"], ["🌰", "nut", "s"], ["🌸", "flower", "b"], ["🌼", "flower", "b"], ["🌾", "grass", "c"], ["🥜", "nut", "s"], ["🍌", "banana", "m"], ["🌿", "grass", "c"]], 8);

/* ---- onto the Games shelves ---- */
const TRUCKS = ["fire", "digger", "dump", "dozer", "mixer", "loader", "roller"];
addTo(2, A("play", "🧽", "Truck Wash", truckWash, { pics: TRUCKS, n: 2 }), A("play", "🧺", "Catch the Fruit", catcher, { pics: FOOD, n: 5, secs: 7, gap: 1700 }), A("play", "🥕", "Feed the Animals", sorting, FEED_FARM));
addTo(3, A("play", "🏠", "Shape Puzzle", shapePuzzle, { pics: ["house", "boat", "truck"], n: 2 }), A("play", "🪨", "Load the Truck", loadTruck, { ...loadQ(5), n: 4, pile: 7 }), A("play", "🧽", "Muddy Trucks", truckWash, { pics: TRUCKS, n: 3 }), A("play", "🧺", "Catch More Fruit", catcher, { pics: FOOD, n: 8, secs: 5.5 }));
addTo(4, A("play", "🚀", "Bigger Shape Puzzle", shapePuzzle, { pics: ["rocket", "flower", "train", "truck"], n: 2 }), A("play", "🪨", "Load the Big Truck", loadTruck, { ...loadQ(10), n: 4, pile: 12 }), A("play", "🧺", "Catch the Letter", catcher, { goal: letterBubble(l => l), n: 6, secs: 6 }), A("play", "🍌", "Feed the Wild Animals", sorting, FEED_WILD));
addTo(5, A("play", "🚂", "Shape Puzzle", shapePuzzle, { pics: ["train", "rocket", "flower"], n: 3 }), A("play", "🧺", "Catch the Number", catcher, { goal: numBubble(20), n: 8, secs: 5 }), A("play", "🪨", "Load the Truck: Sums", loadTruck, { ...loadSumQ(8), n: 4, pile: 12 }));
addTo(6, A("play", "🧺", "Catch the Sums", catcher, { goal: mathBubble, n: 8, secs: 6 }), A("play", "🪨", "Load the Truck: Bigger Sums", loadTruck, { ...loadSumQ(12), n: 5, pile: 15 }));
addTo(7, A("play", "🧺", "Fast Catch", catcher, { goal: mathBubble, n: 10, secs: 4.5, gap: 1100 }));
