"use strict";
/* A third batch of shelf work. Playful games with Sprout the puppy, trucks and
   gardens, everyday skills for the little ones, and clocks, graphs, maps and
   equal parts for the older room. Loaded after games.js. */

/* ---------- take care of Sprout: what does the puppy need? ---------- */
const NEEDS = [
  ["🦴", "a bone", "Sprout is hungry. What does she need?", "Yum! Thank you."],
  ["💧", "water", "Sprout is thirsty. What does she need?", "Slurp! That is better."],
  ["🎾", "a ball", "Sprout wants to play. What does she need?", "Fetch! Good girl, Sprout."],
  ["🛏️", "a bed", "Sprout is sleepy. What does she need?", "Good night, Sprout."],
  ["🛁", "a bath", "Sprout is muddy. What does she need?", "Splash! All clean."],
  ["🏠", "her house", "It is raining. Where does Sprout go?", "Warm and dry inside."],
  ["🦮", "a walk", "Sprout wants to go outside. What does she need?", "Off we go for a walk."],
  ["🤗", "a hug", "Sprout feels lonely. What does she need?", "Sprout loves you."]
];
const petQ = (count, opts, bubble) => ({ make: () => {
  const pool = NEEDS.slice(0, count), need = pick(pool);
  return { say: need[2], show: `<div class="petq"><img src="${SPROUT}" alt="Sprout the puppy">${bubble ? `<span class="petbub">${need[0]}</span>` : ""}</div>`,
    opts: choices(need, pool, opts, x => ({ html: x[0], label: x[1] })), yes: need[3], hint: "Not that one. Try again." };
} });

/* ---------- grow a garden: seed, water, sun ---------- */
const GROW = [["🌻", "sunflower"], ["🌷", "tulip"], ["🥕", "carrot"], ["🍅", "tomato"], ["🌽", "corn"], ["🍓", "strawberry"]];
const GROW_STEPS = [["seed", "Plant the seed.", "🕳️"], ["water", "The seed is thirsty. Give it water.", "🌰"], ["sun", "Now it needs sunshine.", "🌱"], ["water", "It is growing! Water it again.", "🌿"], ["sun", "A little more sunshine.", "🪴"]];
const GROW_TOOLS = [["seed", "🌰", "Seed"], ["water", "💧", "Water"], ["sun", "☀️", "Sun"]];
/* older gardeners read the signs: what the plot looks like tells them what the plant needs */
const GROW_SIGNS = { water: ["dry", "Look at the soil. It is pale and dry."], sun: ["dark", "Look at the sky. Clouds are hiding the light."], weed: ["weedy", "Look beside the plant. Weeds are taking its water."] };
const GROW_PICS = ["🌰", "🌱", "🌿", "🪴"];
function garden(ctx, cfg) {
  const plants = sample(GROW, cfg.n || 2);
  let r = 0;
  (function round() {
    ctx.pips(r, plants.length);
    if (r >= plants.length) return ctx.done();
    const [flower, name] = plants[r], plot = el("div", "gplot"), sky = el("div", "gsky"), pic = el("div", "gplant", GROW_STEPS[0][2]), tools = el("div", "row");
    plot.append(sky, pic);
    let s = 0, busy = false;
    /* thinking garden: after the seed, four needs in a mixed-up order, never the same twice in a row */
    let STEPS = GROW_STEPS, TOOLS = GROW_TOOLS;
    if (cfg.think) {
      const needs = []; while (needs.length < 4) { const k = pick(Object.keys(GROW_SIGNS)); if (k !== needs[needs.length - 1]) needs.push(k); }
      STEPS = [GROW_STEPS[0], ...needs.map((k, i) => [k, GROW_SIGNS[k][1], GROW_PICS[i]])];
      TOOLS = [...GROW_TOOLS, ["weed", "🧤", "Pull weeds"]];
      plot.append(el("div", "gcloud", "☁️☁️☁️"), el("div", "gweed", "🌾🌾"), el("div", "gweed two", "🌾"));
    }
    const bs = TOOLS.map(([k, icon, word]) => {
      const b = btn("opt sm", icon, () => {
        if (busy) return;
        if (k !== STEPS[s][0]) { wrong(b); return say(cfg.think && s ? "Not that. " + STEPS[s][1] : "Not yet. " + STEPS[s][1]); }
        busy = true; sfx.pop(); plot.classList.remove("dry", "dark", "weedy");
        sky.innerHTML = k === "water" ? "💧💧💧" : k === "sun" ? SUN7 : "";
        sky.className = "gsky " + k; void sky.offsetWidth; sky.classList.add("on");
        ctx.later(() => {
          s++; busy = s >= STEPS.length; sky.classList.remove("on");
          pic.classList.remove("popin"); void pic.offsetWidth; pic.classList.add("popin");
          if (s < STEPS.length) { pic.textContent = STEPS[s][2]; ask(); }
          else { pic.textContent = flower; pic.classList.add("grown"); sfx.good(); say(name === "corn" ? "You grew corn!" : `You grew a ${name}!`); r++; ctx.later(round, 2200); }
        }, 1000);
      }, word);
      b.dataset.k = k;
      return b;
    });
    function ask() {
      if (cfg.think && s) { plot.classList.add(GROW_SIGNS[STEPS[s][0]][0]); return ctx.prompt("Look closely. What does the plant need now?"); }
      ctx.prompt(STEPS[s][1]); bs.forEach(b => b.classList.toggle("nudge", !!cfg.hint && b.dataset.k === STEPS[s][0]));
    }
    tools.append(...bs);
    ctx.stage.replaceChildren(plot, tools);
    ask();
  })();
}

/* ---------- build the road: fill the gaps so the truck can drive ---------- */
const ROADS = {
  line: [[[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]]],
  bends: [
    [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2], [3, 2], [4, 2]],
    [[0, 2], [1, 2], [1, 1], [1, 0], [2, 0], [3, 0], [4, 0]],
    [[0, 1], [1, 1], [1, 2], [2, 2], [3, 2], [3, 1], [4, 1]],
    [[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [3, 2], [4, 2]]
  ]
};
const roadSvg = sides => `<svg viewBox="0 0 100 100"><g fill="#6b6f7a">${[...sides].map(d => ({ L: '<rect x="0" y="28" width="60" height="44"/>', R: '<rect x="40" y="28" width="60" height="44"/>', U: '<rect x="28" y="0" width="44" height="60"/>', D: '<rect x="28" y="40" width="44" height="60"/>' }[d])).join("")}<rect x="28" y="28" width="44" height="44"/></g><g stroke="#ffd21f" stroke-width="4" stroke-dasharray="9 7">${[...sides].map(d => ({ L: '<path d="M0 50H50"/>', R: '<path d="M50 50H100"/>', U: '<path d="M50 0V50"/>', D: '<path d="M50 50V100"/>' }[d])).join("")}</g></svg>`;
function roadBuild(ctx, cfg) {
  const n = cfg.n || 3;
  let r = 0;
  (function round() {
    ctx.pips(r, n);
    if (r >= n) return ctx.done();
    const path = pick(ROADS[cfg.kind || "line"]), truck = pick(["🚚", "🚒", "🚜", "🚛"]), goal = truck === "🚒" ? "🏠" : "🏗️";
    const sideOf = (a, b) => b[0] < a[0] ? "L" : b[0] > a[0] ? "R" : b[1] < a[1] ? "U" : "D";
    const kinds = path.map((c, i) => [i ? sideOf(c, path[i - 1]) : "L", i < path.length - 1 ? sideOf(c, path[i + 1]) : "R"].sort().join(""));
    const gaps = new Set(sample(range(1, path.length - 2), Math.min(cfg.gaps || 2, path.length - 2)));
    const one = cfg.kind !== "bends", grid = el("div", "rgrid" + (one ? " one" : "")), tray = el("div", "row"), cells = {};
    let sel = null, left = gaps.size;
    const t = el("div", "rtruck", truck), g = el("div", "rgoal", goal);
    const place = (node, c) => { node.style.left = c[0] * 20 + "%"; node.style.top = (one ? 0 : c[1] * 33.333) + "%"; };
    path.forEach((c, i) => {
      const cell = gaps.has(i) ? btn("rcell gap", "", () => {
        if (!cell.classList.contains("gap")) return;
        if (sel !== kinds[i]) { wrong(cell); return say(sel ? "That piece does not fit here. Try another." : "Pick a road piece first."); }
        cell.classList.remove("gap"); cell.innerHTML = roadSvg(kinds[i]); cell.classList.add("popin"); sfx.pop(); left--;
        if (!left) drive();
      }, "Gap in the road") : el("div", "rcell", roadSvg(kinds[i]));
      place(cell, c); grid.append(cell); cells[i] = cell;
    });
    place(t, path[0]); place(g, path[path.length - 1]); grid.append(g, t);
    const need = [...new Set([...gaps].map(i => kinds[i]))], extra = cfg.kind === "bends" ? sample(["LR", "DU", "DL", "DR", "LU", "RU"].filter(k => !need.includes(k)), 1) : [];
    const picks = shuffle(need.concat(extra)).map(k => { const b = btn("opt sm rpick", roadSvg(k), () => { sel = k; picks.forEach(x => x.classList.toggle("sel", x === b)); sfx.pop(); }, "Road piece"); return b; });
    tray.append(...picks);
    if (picks.length === 1) { sel = need[0]; picks[0].classList.add("sel"); }
    function drive() {
      sfx.good(); say("The road is finished. Off we go!");
      path.forEach((c, i) => ctx.later(() => place(t, c), 300 + i * 330));
      r++; ctx.later(round, 900 + path.length * 330 + 900);
    }
    ctx.stage.replaceChildren(grid, tray);
    ctx.prompt(picks.length === 1 ? `The road has ${left === 1 ? "a gap" : left + " gaps"}. Tap each gap to fix it.` : "Pick the road piece that fits, then tap the gap.");
  })();
}

/* ---------- fire truck ladder: count the floors ---------- */
function rescue(ctx, cfg) {
  const n = cfg.n || 4, F = cfg.floors || 4;
  let r = 0;
  (function round() {
    ctx.pips(r, n);
    if (r >= n) return ctx.done();
    const q = cfg.make(F), scene = el("div", "resc"), house = el("div", "rhouse"), ladder = el("div", "rladder"), truck = el("div", "rfire", rig("fire")), ctl = el("div", "row");
    scene.style.setProperty("--f", F);
    let h = 0, busy = false;
    range(1, F).reverse().forEach(f => house.append(el("div", "rfloor", `${cfg.numbers ? `<b>${f}</b>` : ""}<span class="rwin">${f === q.t ? q.pet : ""}</span>`)));
    const set = () => ladder.style.height = `calc(${h} * var(--fh))`;
    const move = d => () => { if (busy) return; h = Math.max(0, Math.min(F, h + d)); set(); sfx.pop(); if (!cfg.numbers) say(h ? String(h) : "Down"); };
    ctl.append(ib("⬆️", "Up", move(1)), ib("⬇️", "Down", move(-1)), ib("✅", "Go", () => {
      if (busy) return;
      if (h !== q.t) { wrong(scene); return say(h < q.t ? "The ladder is too short. Go up." : "The ladder is too high. Come down."); }
      busy = true; sfx.good(); const win = house.querySelectorAll(".rwin")[F - q.t]; win.textContent = q.pet || "🐱"; win.classList.add("saved"); say(q.yes); r++; ctx.later(round, 2300);
    }, "pill go"));
    scene.append(house, ladder, truck);
    ctx.stage.replaceChildren(...(q.show ? [el("div", "show", q.show)] : []), scene, ctl);
    set();
    ctx.prompt(q.say);
  })();
}
const PETS_UP = [["🐱", "kitten"], ["🐦", "little bird"], ["🐿️", "squirrel"], ["🎈", "balloon"]];
const rescueQ = { make: F => { const [pet, name] = pick(PETS_UP), t = rnd(1, F); return { t, pet, say: `The ${name} is stuck up high. Raise the ladder to reach it, then press go.`, yes: `You reached the ${name}! Floor ${t}.` }; } };
const rescueSumQ = { make: F => { const t = rnd(2, F), a = rnd(1, t - 1), plus = Math.random() < .6, b = rnd(1, 3); return { t, pet: "", show: plus ? `${a} + ${t - a}` : `${t + b} − ${b}`, say: `Which floor? Work it out, raise the ladder, then press go.`, yes: `Floor ${t}. Well done!` }; } };

/* ---------- jigsaw: put the picture back together ---------- */
const JIG = [
  ["fire station", "linear-gradient(#a5defa 62%,#9aa0a8 62%)", [["🚒", 50, 66, .42], ["🏢", 22, 40, .4], ["☁️", 76, 18, .2], ["🌳", 84, 52, .28]]],
  ["building site", "linear-gradient(#bfe7fb 66%,#d9a05b 66%)", [["🚜", 34, 68, .4], ["🏗️", 72, 42, .5], ["☀️", 16, 18, .22], ["🪨", 80, 84, .16]]],
  ["farm", "linear-gradient(#a5defa 55%,#7dcf6a 55%)", [["🐄", 28, 70, .36], ["🏠", 70, 44, .4], ["🐔", 66, 82, .2], ["☀️", 18, 18, .22], ["🌳", 44, 40, .26]]],
  ["pond", "linear-gradient(#a5defa 40%,#7dcf6a 40%)", [["🦆", 40, 66, .34], ["🐸", 72, 78, .24], ["🌷", 16, 82, .2], ["🌳", 80, 32, .34], ["☁️", 26, 14, .2]]],
  ["garden", "linear-gradient(#bfe7fb 50%,#8ad16f 50%)", [["🌻", 24, 54, .42], ["🌷", 54, 70, .3], ["🦋", 62, 26, .24], ["🐞", 80, 82, .18], ["🐝", 86, 40, .16]]],
  ["busy road", "linear-gradient(#a5defa 50%,#6b6f7a 50%)", [["🚌", 30, 68, .4], ["🚗", 74, 76, .28], ["🏠", 70, 32, .32], ["🌳", 22, 30, .3]]]
];
function jigsaw(ctx, cfg) {
  const pics = sample(JIG, cfg.n || 2), C = cfg.cols, R = cfg.rows;
  let r = 0;
  (function round() {
    ctx.pips(r, pics.length);
    if (r >= pics.length) return ctx.done();
    const SW = ctx.stage.clientWidth || innerWidth, [name, bg, things] = pics[r], wide = SW > innerHeight * 1.15;
    const S = Math.round(Math.max(220, Math.min(wide ? innerHeight - 250 : innerHeight * .38, wide ? SW * .46 : SW - 36, 500)));
    const pw = S / C, ph = S / R, f = Math.min(1, (wide ? 96 : SW < 500 ? (C * R > 12 ? 50 : 62) : 76) / Math.max(pw, ph));
    const art = `<div class="jpic" style="width:${S}px;height:${S}px;font-size:${S}px;background:${bg}">${things.map(([e, x, y, k]) => `<span style="left:${x}%;top:${y}%;font-size:${k}em">${e}</span>`).join("")}</div>`;
    const wrap = el("div", "jig" + (wide ? " wide" : "")), board = el("div", "jboard"), tray = el("div", "jtray");
    board.style.cssText = `width:${S}px;height:${S}px`;
    if (cfg.ghost) board.innerHTML = `<div class="jghost">${art}</div>`;
    tray.style.maxWidth = wide ? Math.min(440, SW - S - 110) + "px" : S + 40 + "px";
    let left = C * R;
    const slots = [];
    range(0, C * R - 1).forEach(i => {
      const x = i % C, y = i / C | 0, s = el("div", "jslot");
      s.style.cssText = `left:${x * pw}px;top:${y * ph}px;width:${pw}px;height:${ph}px`;
      board.append(s); slots.push(s);
    });
    const cut = (i, k) => `<div class="jin" style="transform:scale(${k}) translate(${-(i % C) * pw}px,${-(i / C | 0) * ph}px)">${art}</div>`;
    shuffle(range(0, C * R - 1)).forEach(i => {
      const d = el("div", "jpiece popin", cut(i, f));
      d.style.cssText = `width:${pw * f}px;height:${ph * f}px`;
      let sx, sy;
      d.onpointerdown = ev => { sx = ev.clientX; sy = ev.clientY; d.setPointerCapture(ev.pointerId); d.classList.remove("popin"); d.style.zIndex = 5; };
      d.onpointermove = ev => { if (sx !== undefined) d.style.transform = `translate(${ev.clientX - sx}px,${ev.clientY - sy}px)`; };
      d.onpointerup = d.onpointercancel = () => {
        if (sx === undefined) return;
        sx = undefined;
        const b = d.getBoundingClientRect(), q = slots[i].getBoundingClientRect(), bb = board.getBoundingClientRect(), cx = b.left + b.width / 2, cy = b.top + b.height / 2;
        if (Math.hypot(q.left + q.width / 2 - cx, q.top + q.height / 2 - cy) > Math.max(pw, ph) * .55) {
          d.style.transform = ""; d.style.zIndex = "";
          if (cx > bb.left && cx < bb.right && cy > bb.top && cy < bb.bottom) sfx.soft();
          return;
        }
        slots[i].innerHTML = cut(i, 1); slots[i].classList.add("full"); d.remove(); sfx.pop(); left--;
        if (!left) { board.classList.add("done"); r++; sfx.good(); say(`You made the ${name}!`); ctx.later(round, 2200); }
      };
      tray.append(d);
    });
    wrap.append(board, tray);
    ctx.stage.replaceChildren(wrap);
    ctx.prompt("Put the picture back together. Drag each piece to its place.");
  })();
}

/* ---------- spot the difference ---------- */
const SPOT_POOL = [..."🐶🐱🐰🐸🐥🦆🐞🦋🐝🌻🌷🌳🍎🍓🚗🚌🚜🚒🚂⛵⭐🏠"].concat(["☀️", "☁️"]);
function spotDiff(ctx, cfg) {
  const n = cfg.n || 3, cells = cfg.cells, k = cfg.diffs;
  let r = 0;
  (function round() {
    ctx.pips(r, n);
    if (r >= n) return ctx.done();
    const base = sample(SPOT_POOL, cells), changed = new Set(sample(range(0, cells - 1), k)), other = base.map((e, i) => changed.has(i) ? pick(SPOT_POOL.filter(x => !base.includes(x))) : e);
    let left = k;
    const count = el("div", "spleft"), wrap = el("div", "spwrap");
    const show = () => count.textContent = many("⭕", k - left) + many("⚪", left);
    const panels = [base, other].map(list => {
      const p = el("div", "sppanel");
      p.style.setProperty("--c", cells <= 6 ? 3 : cells <= 9 ? 3 : 4);
      list.forEach((e, i) => p.append(btn("spcell", e, () => {
        const both = panels.map(x => x.children[i]);
        if (both[0].classList.contains("found")) return;
        if (!changed.has(i)) { wrong(p.children[i]); return; }
        both.forEach(x => x.classList.add("found")); sfx.good(); left--; show();
        if (!left) { r++; say("You found them all!"); ctx.later(round, 1700); }
      }, "Picture")));
      return p;
    });
    wrap.append(...panels); show();
    ctx.stage.replaceChildren(wrap, count);
    ctx.prompt(`Look at both pictures. Tap the ${k} things that are different.`);
  })();
}

/* ---------- set the table: one for each friend ---------- */
function setTable(ctx, cfg) {
  const n = cfg.n || 3, things = cfg.things;
  let r = 0;
  (function round() {
    ctx.pips(r, n);
    if (r >= n) return ctx.done();
    const friends = sample(CRITTERS, rnd(cfg.min, cfg.max)), table = el("div", "ttable"), tray = el("div", "row");
    let left = friends.length * things.length;
    const seats = friends.map(f => {
      const s = el("div", "tseat", `<span class="tfriend">${f}</span><span class="tmat">${things.map(t => `<i data-t="${t[0]}">${t[0]}</i>`).join("")}</span>`);
      table.append(s); return s;
    });
    things.forEach(([icon, word]) => { const tb = btn("opt sm", icon, () => {
      const spot = seats.map(s => s.querySelector(`i[data-t="${icon}"]:not(.on)`)).find(Boolean);
      if (!spot) { sfx.soft(); return say(`Everyone has a ${word}.`); }
      spot.classList.add("on"); sfx.pop(); left--;
      const a = tb.getBoundingClientRect(), b = spot.getBoundingClientRect(), seat = spot.closest(".tseat");
      spot.animate([{ transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px, ${a.top + a.height / 2 - b.top - b.height / 2}px) scale(1.8)` }, { transform: "none" }], { duration: 360, easing: "cubic-bezier(.3,1.3,.5,1)" });
      if (!seat.querySelector(".tmat i:not(.on)")) ctx.later(() => { seat.classList.add("fed"); burst(seat.querySelector(".tfriend")); }, 360);
      const got = seats.filter(s => s.querySelector(`i[data-t="${icon}"].on`)).length;
      say(String(got));
      if (!left) { r++; sfx.good(); ctx.later(() => { say(`Dinner time for ${friends.length} friends!`); seats.forEach((s2, j) => s2.insertAdjacentHTML("beforeend", `<span class="tfood popin">${["🍎", "🥕", "🍌", "🍓", "🧀", "🥦"][j % 6]}</span>`)); }, 700); ctx.later(round, 3200); }
    }, word); tray.append(tb); });
    ctx.stage.replaceChildren(table, tray);
    ctx.prompt(`Set the table. Give every friend ${things.map(t => "a " + t[1]).join(" and ")}.`);
  })();
}

/* ---------- my body: touch the right part ---------- */
const BODYMAP = { head: [50, 13, 11, "head"], eye: [43.5, 21.5, 5, "eye"], ear: [30.5, 24, 6, "ear"], nose: [50, 27.5, 4, "nose"], mouth: [50, 34.5, 5.5, "mouth"], neck: [50, 43, 5, "neck"], shoulder: [35, 49, 6.5, "shoulder"], elbow: [22.5, 62, 7, "elbow"], hand: [15.5, 77, 8, "hand"], tummy: [50, 66, 12, "tummy"], knee: [42, 97, 7, "knee"], foot: [41, 117, 8.5, "foot"] };
const BODYMAP_ART = '<g stroke="#2b2350" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">' +
  '<path d="M36 47Q28 52 23 62Q18 70 14 76" fill="none" stroke="#f3c59b" stroke-width="9"/><path d="M64 47Q72 52 77 62Q82 70 86 76" fill="none" stroke="#f3c59b" stroke-width="9"/>' +
  '<circle cx="15" cy="77" r="5.5" fill="#f3c59b"/><circle cx="85" cy="77" r="5.5" fill="#f3c59b"/>' +
  '<rect x="45" y="38" width="10" height="9" fill="#f3c59b"/>' +
  '<path d="M41 82H49V112H38Z" fill="#3f86e0"/><path d="M51 82H59L62 112H51Z" fill="#3f86e0"/>' +
  '<ellipse cx="40.5" cy="117" rx="8" ry="4.5" fill="#e8433f"/><ellipse cx="59.5" cy="117" rx="8" ry="4.5" fill="#e8433f"/>' +
  '<path d="M34 46Q50 42 66 46L64 84H36Z" fill="#43b05c"/>' +
  '<circle cx="31.5" cy="24" r="4.4" fill="#f3c59b"/><circle cx="68.5" cy="24" r="4.4" fill="#f3c59b"/>' +
  '<circle cx="50" cy="24" r="18" fill="#f3c59b"/><path d="M32 22Q33 4 50 5Q67 4 68 22Q60 11 50 12Q40 11 32 22Z" fill="#6b4226"/>' +
  '<circle cx="44" cy="22" r="2.2" fill="#2b2350"/><circle cx="56" cy="22" r="2.2" fill="#2b2350"/><path d="M48.6 27.5Q50 29 51.4 27.5" fill="none"/><path d="M45 32.5Q50 37 55 32.5" fill="none" stroke-width="1.8"/></g>';
const MIRROR = new Set(["eye", "ear", "shoulder", "elbow", "hand", "knee", "foot"]);
function bodyTap(ctx, cfg) {
  const asks = sample(cfg.parts, Math.min(cfg.n || 5, cfg.parts.length));
  let r = 0, busy = false;
  const zones = cfg.parts.slice().sort((a, b) => BODYMAP[b][2] - BODYMAP[a][2]).map(k => { const [x, y, rad] = BODYMAP[k]; return (MIRROR.has(k) ? [x, 100 - x] : [x]).map(cx => `<circle class="bz" data-k="${k}" cx="${cx}" cy="${y}" r="${rad + 1.5}"/>`).join(""); }).join("");
  const fig = el("div", "bfig", `<svg viewBox="0 0 100 124">${BODYMAP_ART}${zones}</svg>`);
  ctx.stage.replaceChildren(fig);
  fig.addEventListener("click", ev => {
    let k = ev.target.dataset && ev.target.dataset.k;
    if (busy) return;
    /* a tap anywhere on the face counts as the head; a tap on the child that misses every spot still gets an answer */
    if (asks[r] === "head" && ["eye", "nose", "mouth", "ear"].includes(k)) k = "head";
    if (!k) { if (ev.target.closest("svg") && ev.target.tagName !== "svg") { wrong(fig); say(`Find the ${asks[r]}.`); } return; }
    if (k !== asks[r]) { wrong(fig); return say(`That is the ${k}. Find the ${asks[r]}.`); }
    busy = true; sfx.good(); fig.querySelectorAll(`[data-k="${k}"]`).forEach(z => z.classList.add("hit")); say(`Yes! The ${k}.`); r++;
    ctx.later(() => { fig.querySelectorAll(".hit").forEach(z => z.classList.remove("hit")); busy = false; ask(); }, 1700);
  });
  function ask() { ctx.pips(r, asks.length); if (r >= asks.length) return ctx.done(); const k = asks[r]; ctx.prompt(`Touch ${MIRROR.has(k) ? (/^[aeiou]/.test(k) ? "an " : "a ") + k : "the " + k}.`); }
  ask();
}

/* ---------- move your body: a break away from the screen ---------- */
const MOVES = [["🐸", "Hop like a frog"], ["🐧", "Waddle like a penguin"], ["🦩", "Stand on one leg like a flamingo"], ["🐱", "Stretch like a cat"], ["🐘", "Swing your arm like an elephant's trunk"], ["🐦", "Flap your arms like a bird"], ["🐻", "Stomp like a bear"], ["🌳", "Stand tall like a tree"], ["🐇", "Jump like a rabbit"], ["🦀", "Walk sideways like a crab"]];
function moveBreak(ctx, cfg) {
  const moves = sample(MOVES, cfg.n || 3), T = cfg.times || 5;
  let r = 0;
  (function round() {
    ctx.pips(r, moves.length);
    if (r >= moves.length) return ctx.done();
    const [icon, what] = moves[r], count = el("div", "mcount");
    let c = 0;
    const show = () => count.textContent = many("🟢", c) + many("⚪", T - c);
    const big = btn("mbig", icon, () => {
      if (c >= T) return;
      c++; show(); sfx.pop(); say(String(c)); big.classList.remove("popin"); void big.offsetWidth; big.classList.add("popin");
      if (c === T) { r++; sfx.good(); ctx.later(round, 1500); }
    }, what);
    show();
    ctx.stage.replaceChildren(big, count);
    ctx.prompt(`${what}! Do it ${T} times. Tap the picture each time.`);
  })();
}

/* ---------- set the clock ---------- */
function setClock(ctx, cfg) {
  const plan = cfg.plan, n = plan.length, step = plan.flat().some(m => m % 30) ? 15 : plan.flat().some(m => m) ? 30 : 60;
  let r = 0;
  const fmt = (h, m) => `${h}:${String(m).padStart(2, "0")}`;
  const words = (h, m) => m === 0 ? `${h} o'clock` : m === 30 ? `half past ${h}` : m === 15 ? `quarter past ${h}` : `quarter to ${h % 12 + 1}`;
  (function round() {
    ctx.pips(r, n);
    if (r >= n) return ctx.done();
    const th = rnd(1, 12), tm = pick(plan[r]);
    let h = th === 12 && tm === 0 ? 6 : 12, m = 0, busy = false;
    const face = el("div", "show clockset"), ctl = el("div", "row");
    const draw = () => face.innerHTML = clock(h, m);
    ctl.append(ib("🔴", "Hour", () => { if (busy) return; h = h % 12 + 1; draw(); sfx.pop(); }));
    if (step < 60) ctl.append(ib("🔵", "Minutes", () => { if (busy) return; m = (m + step) % 60; draw(); sfx.pop(); }));
    ctl.append(ib("✅", "Check", () => {
      if (busy) return;
      if (h !== th || m !== tm) { wrong(face); return say(h !== th ? "Look at the short red hand. Which hour does it point to?" : "Look at the long blue hand."); }
      busy = true; sfx.good(); say(`Yes! ${words(th, tm)}.`); r++; ctx.later(round, 2000);
    }, "pill go"));
    draw();
    ctx.stage.replaceChildren(el("div", "show text", fmt(th, tm)), face, ctl);
    ctx.prompt(`Set the clock to ${fmt(th, tm)}.`, `Set the clock to ${words(th, tm)}.`);
  })();
}

/* ---------- picture graph: count, then build the bars ---------- */
function graph(ctx, cfg) {
  const n = cfg.n || 3, H = cfg.max;
  let r = 0;
  (function round() {
    ctx.pips(r, n);
    if (r >= n) return ctx.done();
    const kinds = sample(["🚒", "🚜", "🚚", "🚗", "🚌", "🚂"], cfg.kinds), counts = sample(range(1, H), cfg.kinds), heights = kinds.map(() => 0);
    const pile = el("div", "gpile", shuffle(kinds.flatMap((k, i) => Array(counts[i]).fill(k))).map(e => `<span>${e}</span>`).join("")), chart = el("div", "gchart");
    chart.style.setProperty("--h", H);
    let stage2 = false, busy = false, tick = 0;
    const most = Math.random() < .5, target = counts.indexOf(most ? Math.max(...counts) : Math.min(...counts));
    const cols = kinds.map((k, i) => {
      const col = el("div", "gcol"), cells = range(1, H).reverse().map(v => { const c = btn("gcell", "", () => { if (stage2 || busy) return; heights[i] = heights[i] === v ? v - 1 : v; paint(); sfx.pop(); say(String(heights[i])); check(); }, `${v}`); c.dataset.v = v; return c; });
      const foot = btn("gfoot", k, () => {
        if (!stage2 || busy) return;
        if (i !== target) { wrong(foot); return say("Look at the bars again."); }
        busy = true; sfx.good(); say(`Yes! There ${counts[i] === 1 ? "is" : "are"} ${counts[i]}.`); r++; ctx.later(round, 2000);
      }, "Column");
      col.append(...cells, foot); chart.append(col);
      return cells;
    });
    function paint() { cols.forEach((cells, i) => cells.forEach(c => c.classList.toggle("on", +c.dataset.v <= heights[i]))); }
    function check() {
      if (heights.some((h, i) => h !== counts[i])) {
        /* every bar has been built but one is off: say so, and show which */
        const mine = ++tick;
        if (heights.every(h => h > 0)) ctx.later(() => { if (mine !== tick || stage2) return; const i = heights.findIndex((h, j) => h !== counts[j]); if (i < 0) return; wrong(cols[i][0].parentNode); say("Count this one again."); }, 2600);
        return;
      }
      stage2 = true; chart.classList.add("ask"); sfx.good();
      ctx.later(() => ctx.prompt(`Great graph! Which one has the ${most ? "most" : "fewest"}? Tap it.`), 900);
    }
    ctx.stage.replaceChildren(pile, chart);
    ctx.prompt("Count each kind. Tap the boxes to build a bar for each one.");
  })();
}

/* ---------- town map: follow the directions ---------- */
const PLACES = [["🏫", "school"], ["🚒", "fire station"], ["🌳", "park"], ["🏥", "hospital"], ["🏪", "shop"], ["🏠", "house"], ["📚", "library"], ["🚉", "train station"], ["🏗️", "building site"]];
const WAY = { up: [0, -1, "⬆️", "north"], down: [0, 1, "⬇️", "south"], left: [-1, 0, "⬅️", "west"], right: [1, 0, "➡️", "east"] };
const mapQ = (compass, hops) => ({ make: () => {
  const town = shuffle(PLACES);
  for (;;) {
    let c = rnd(0, 8);
    const start = c, moves = [];
    for (let k = 0; k < hops; k++) {
      const ok = Object.keys(WAY).filter(w => { const x = c % 3 + WAY[w][0], y = (c / 3 | 0) + WAY[w][1]; return x >= 0 && x < 3 && y >= 0 && y < 3 && y * 3 + x !== start; });
      const w = pick(ok); moves.push(w); c += WAY[w][0] + WAY[w][1] * 3;
    }
    if (c === start) continue;
    const word = w => compass ? WAY[w][3] : w, steps = moves.length === 2 && moves[0] === moves[1] ? `two steps ${word(moves[0])}` : moves.map(w => `one step ${word(w)}`).join(", then ");
    const map = `<div class="tmap">${compass ? '<span class="north">N ⬆️</span>' : ""}${town.map((p, i) => `<span class="${i === start ? "here" : ""}">${p[0]}</span>`).join("")}</div><div class="tsteps">${moves.map(w => compass ? `<b>${WAY[w][3][0].toUpperCase()}</b>` : WAY[w][2]).join(" ")}</div>`;
    return { say: `Start at the ${town[start][1]}. Go ${steps}. Where are you?`, show: map, cls: "text",
      opts: choices(town[c], town.filter((p, i) => i !== start), 3, p => ({ html: p[0], label: p[1], cls: "sm" })), yes: `Yes! The ${town[c][1]}.`, hint: "Follow the steps again from the yellow square." };
  }
} });

/* ---------- equal parts: halves and quarters ---------- */
const partPic = (shape, cuts) => pic((shape === "c" ? '<circle cx="50" cy="50" r="42" fill="#ffd89a" stroke="#2b2350" stroke-width="4"/>' : '<rect x="8" y="14" width="84" height="72" rx="6" fill="#f7c7a0" stroke="#2b2350" stroke-width="4"/>') +
  `<g stroke="#2b2350" stroke-width="4" stroke-linecap="round">${cuts.map(([d, at]) => { const lo = shape === "c" ? 50 - Math.sqrt(42 * 42 - (at - 50) ** 2) : d === "v" ? 14 : 8, hi = shape === "c" ? 100 - lo : d === "v" ? 86 : 92; return d === "v" ? `<path d="M${at} ${lo}V${hi}"/>` : `<path d="M${lo} ${at}H${hi}"/>`; }).join("")}</g>`);
const PARTS = { half: [["v", 50]], unHalf: [["v", 30]], quarter: [["v", 50], ["h", 50]], unQuarter: [["v", 30], ["h", 50]], whole: [] };
const partQ = quarters => ({ make: () => {
  const shape = pick(["c", "r"]), q = quarters && Math.random() < .55, food = shape === "c" ? "pizza" : "sandwich";
  /* sometimes turn it around: find the one that is NOT fair */
  if (Math.random() < .35) return { say: `Which ${food} is cut into parts that are not the same size?`, opts: shuffle(["unHalf", "half", quarters ? "quarter" : "whole"]).map(k => ({ html: partPic(shape, PARTS[k]), ok: k === "unHalf", label: "A " + food })), yes: "Yes! One part is bigger than the other.", hint: "Look for a big part and a small part." };
  const ask = rnd(0, 2), right = q ? "quarter" : "half", others = q ? ["unQuarter", "half", "unHalf"] : ask === 1 ? ["unHalf", "whole", "unQuarter"] : ["unHalf", "whole", "quarter"];
  return { say: [`Which ${food} is cut into ${q ? "4" : "2"} equal parts?`, `${q ? "Four" : "Two"} friends share a ${food}. Each gets one piece, all the same size. Which one shows it?`, `Find the ${q ? "quarters" : "halves"}.`][ask],
    opts: shuffle([right, ...sample(others, 2)]).map(k => ({ html: partPic(shape, PARTS[k]), ok: k === right, label: "A " + food })), yes: q ? "Yes! Four equal parts are called quarters." : "Yes! Two equal parts are called halves.", hint: "The parts must be the same size." };
} });

/* ---------- everyday skills that reuse the shelf engines ---------- */
const READY = [
  ["Time to brush your teeth. What comes first?", ["🪥", "😬", "🚰"], ["get the toothbrush", "brush", "rinse"]],
  ["Getting dressed for a cold day. What comes first?", ["👕", "🧥", "🧣"], ["shirt", "coat", "scarf"]],
  ["Getting ready to go out. What comes first?", ["🧦", "👟", "🚪"], ["socks", "shoes", "door"]],
  ["Bedtime. What comes first?", ["🛁", "📖", "🛏️"], ["bath", "story", "bed"]],
  ["Snack time. What comes first?", ["🧼", "🍎", "🗑️"], ["wash hands", "eat", "tidy up"]]
];
const TIDY2 = basket("Tidy up! Where does it go?", [["c", "👕", "Clothes drawer"], ["t", "🧸", "Toy box"]], [["🧦", "socks", "c"], ["👖", "pants", "c"], ["🧢", "cap", "c"], ["👗", "dress", "c"], ["⚽", "ball", "t"], ["🪀", "yo-yo", "t"], ["🧩", "puzzle", "t"], ["🪁", "kite", "t"]], 6);
const TIDY3 = basket("Tidy up! Where does it go?", [["c", "👕", "Clothes drawer"], ["t", "🧸", "Toy box"], ["k", "🍽️", "Kitchen"]], [["🧦", "socks", "c"], ["👖", "pants", "c"], ["🧢", "cap", "c"], ["🧤", "gloves", "c"], ["⚽", "ball", "t"], ["🪀", "yo-yo", "t"], ["🧩", "puzzle", "t"], ["🥄", "spoon", "k"], ["🥣", "bowl", "k"], ["🥛", "cup", "k"]], 8);
const PACK = [["We are going to the beach. What do we pack?", "🏖️", ["🩱", "swimsuit"], ["🧤", "🧣"]], ["It is raining. What do we take?", "🌧️", ["☂️", "umbrella"], ["🕶️", "🩴"]], ["We are going to school. What do we pack?", "🏫", ["✏️", "pencil"], ["🛁", "🛏️"]], ["It is snowing. What do we wear?", "❄️", ["🧤", "gloves"], ["🩳", "🩴"]], ["We are going on a picnic. What do we pack?", "🧺", ["🥪", "sandwich"], ["🪥", "🧦"]], ["Time for bed. What do we need?", "🌙", ["🛏️", "bed"], ["⚽", "🚲"]], ["It is very sunny. What do we wear?", "☀️", ["👒", "sun hat"], ["🧣", "🧥"]]];
const packQ = { make: () => { const [s, e, ok, no] = pick(PACK); return { say: s, show: e, opts: shuffle([{ html: ok[0], ok: true, label: ok[1] }, ...no.map(x => ({ html: x, ok: false }))]), yes: `Yes, the ${ok[1]}!` }; } };
const PLANT_NEEDS = basket("Does a plant need it to grow?", [["y", "🌱", "A plant needs it"], ["n", "✖️", "It does not"]], [["💧", "water", "y", "Plants drink water through their roots."], ["☀️", "sunlight", "y", "Leaves use sunlight to make food."], ["🌬️", "air", "y", "Plants need air, just like us."], ['<svg viewBox="0 0 100 100" style="width:1em;height:1em"><path d="M6 84Q50 14 94 84Z" fill="#7a4a21" stroke="#2b2350" stroke-width="4"/></svg>', "soil", "y", "Soil holds the roots and feeds the plant."], ["🍭", "candy", "n"], ["🧸", "a toy", "n"], ["👟", "shoes", "n"], ["📺", "a TV", "n"], ["🧢", "a cap", "n"]], 7);

/* ---------- tangram pictures: more shapes for the shape puzzle ---------- */
Object.assign(PUZZLES, {
  fish: [PZ("m", 62, 88, 136, 136, "#ff8c32"), PZ("w", 190, 108, 84, 96, "#e8433f"), PZ("t", 104, 52, 56, 48, "#ffd21f"), PZ("c", 92, 138, 20, 20, "#2b2b33")],
  sailboat: [PZ("d", 44, 206, 212, 62, "#91613c"), PZ("r", 144, 44, 10, 162, "#2b2b33"), PZ("a", 158, 52, 84, 140, "#e8433f"), PZ("b", 54, 96, 84, 96, "#ffd21f")],
  tree: [PZ("t", 100, 18, 100, 76, "#8fd14f"), PZ("t", 76, 80, 148, 90, "#43b05c"), PZ("t", 50, 156, 200, 102, "#2f8a4a"), PZ("r", 134, 256, 32, 36, "#91613c")],
  cat: [PZ("r", 92, 76, 116, 96, "#ff8c32"), PZ("t", 92, 36, 46, 42, "#ff8c32"), PZ("t", 162, 36, 46, 42, "#ff8c32"), PZ("t", 66, 172, 168, 112, "#ffd21f"), PZ("p", 222, 176, 62, 92, "#e8433f")]
});

/* ---------- onto the shelves ---------- */
const PLATE = ["🍽️", "plate"], CUP = ["🥛", "cup"], SPOON = ["🥄", "spoon"];
addTo(2,
  A("play", "🐶", "Take Care of Sprout", quiz, { ...petQ(4, 2, true), n: 4 }),
  A("play", "🐸", "Move Like an Animal", moveBreak, { n: 3, times: 3 }),
  A("life", "🧸", "Tidy Up", sorting, TIDY2),
  A("life", "🍽️", "Set the Table", setTable, { things: [PLATE], min: 2, max: 3, n: 2 }),
  A("sense", "👃", "Touch Your Nose", bodyTap, { parts: ["head", "eye", "nose", "mouth", "hand", "foot"], n: 4 }));
addTo(3,
  A("play", "🐶", "Take Care of Sprout", quiz, { ...petQ(6, 3, true), n: 5 }),
  A("stem", "🌱", "Grow a Garden", garden, { n: 2, hint: true }),
  A("play", "🛣️", "Build the Road", roadBuild, { kind: "line", gaps: 2, n: 3 }),
  A("play", "🚒", "Fire Truck Ladder", rescue, { ...rescueQ, floors: 3, n: 3 }),
  A("play", "🧩", "Jigsaw", jigsaw, { cols: 2, rows: 2, n: 2, ghost: true }),
  A("play", "🔍", "Spot the Difference", spotDiff, { cells: 6, diffs: 2, n: 3 }),
  A("play", "🦴", "Sprout's Maze", maze, { size: 3, pics: ["🐶", "🦴"], say: "Help Sprout get to her bone." }),
  A("play", "🐧", "Move Like an Animal", moveBreak, { n: 3, times: 5 }),
  A("life", "🪥", "Getting Ready", ordering, steps(READY)),
  A("life", "🎒", "What Do We Pack?", quiz, { ...packQ, n: 5 }),
  A("life", "🍽️", "Set the Table", setTable, { things: [PLATE, CUP], min: 2, max: 3, n: 2 }),
  A("sense", "👂", "Touch Your Nose", bodyTap, { parts: ["head", "eye", "ear", "nose", "mouth", "hand", "tummy", "knee", "foot"], n: 5 }));
addTo(4,
  A("play", "🐶", "Take Care of Sprout", quiz, { ...petQ(8, 4, false), n: 6 }),
  A("stem", "🌻", "Grow a Garden", garden, { n: 3 }),
  A("stem", "💧", "What Plants Need", sorting, PLANT_NEEDS),
  A("play", "🛣️", "Build the Bendy Road", roadBuild, { kind: "bends", gaps: 2, n: 3 }),
  A("play", "🚒", "Fire Truck Ladder", rescue, { ...rescueQ, floors: 5, n: 4, numbers: true }),
  A("play", "🧩", "Bigger Jigsaw", jigsaw, { cols: 3, rows: 2, n: 2, ghost: true }),
  A("play", "🔍", "Spot the Difference", spotDiff, { cells: 9, diffs: 3, n: 3 }),
  A("life", "🧸", "Tidy Up", sorting, TIDY3),
  A("life", "🍽️", "Set the Table", setTable, { things: [PLATE, CUP, SPOON], min: 3, max: 4, n: 2 }),
  A("sense", "💪", "Touch Your Elbow", bodyTap, { parts: Object.keys(BODYMAP), n: 6 }));
addTo(5,
  A("play", "🧩", "Jigsaw", jigsaw, { cols: 3, rows: 3, n: 2, ghost: true }),
  A("play", "🔍", "Spot the Difference", spotDiff, { cells: 12, diffs: 3, n: 3 }),
  A("play", "🚒", "Fire Truck Ladder: Sums", rescue, { ...rescueSumQ, floors: 6, n: 4, numbers: true }),
  A("play", "🛣️", "Build the Road", roadBuild, { kind: "bends", gaps: 3, n: 3 }),
  A("play", "🦩", "Move Your Body", moveBreak, { n: 3, times: 10 }),
  A("play", "🚜", "Digger Maze", maze, { size: 6, pics: ["🚜", "🪨"], say: "Drive the digger to the rocks." }),
  A("life", "🕐", "Set the Clock", setClock, { plan: [[0], [0], [30], [0], [30]] }),
  A("math", "🍕", "Equal Parts", quiz, { ...partQ(false), n: 6 }),
  A("math", "📊", "Picture Graph", graph, { kinds: 3, max: 5, n: 3 }),
  A("stem", "🌻", "Grow a Garden", garden, { n: 3, think: true }),
  A("stem", "💧", "What Plants Need", sorting, PLANT_NEEDS),
  A("stem", "🗺️", "Town Map", quiz, { ...mapQ(false, 1), n: 6 }),
  A("sense", "🐟", "Shape Builder", shapePuzzle, { sil: true, pics: ["fish", "sailboat", "tree"], n: 2 }));
addTo(6,
  A("play", "🧩", "Bigger Jigsaw", jigsaw, { cols: 4, rows: 3, n: 2, ghost: true }),
  A("play", "🔍", "Spot the Difference", spotDiff, { cells: 12, diffs: 4, n: 3 }),
  A("life", "🕜", "Set the Clock", setClock, { plan: [[30], [15], [15], [30], [15]] }),
  A("math", "🥪", "Halves and Quarters", quiz, { ...partQ(true), n: 6 }),
  A("math", "📊", "Picture Graph", graph, { kinds: 4, max: 7, n: 3 }),
  A("stem", "🧭", "Town Map: Compass", quiz, { ...mapQ(true, 1), n: 6 }),
  A("sense", "🐱", "Shape Builder", shapePuzzle, { sil: true, pics: ["cat", "fish", "sailboat", "tree"], n: 3 }));
addTo(7,
  A("play", "🧩", "Big Jigsaw", jigsaw, { cols: 4, rows: 4, n: 2, ghost: true }),
  A("life", "🕒", "Set the Clock", setClock, { plan: [[15], [45], [30], [45], [15, 45], [45]] }),
  A("math", "📊", "Picture Graph", graph, { kinds: 4, max: 9, n: 3 }),
  A("stem", "🧭", "Town Map: Two Steps", quiz, { ...mapQ(true, 2), n: 6 }));

/* ---- more mazes and more dot pictures ---- */
addTo(3,
  A("play", "🐥", "Chick Maze", maze, { size: 3, pics: ["🐥", "🐔"], say: "Help the chick find the hen." }),
  A("play", "🐱", "Kitten Maze", maze, { size: 3, pics: ["🐱", "🧶"], say: "Help the kitten find the yarn." }),
  A("play", "🚚", "Truck Maze", maze, { size: 4, pics: ["🚚", "🏗️"], say: "Drive the truck to the building site." }));
addTo(4,
  A("play", "🐴", "Farm Maze", maze, { size: 5, pics: ["🐴", "🍎"], say: "Help the horse find the apple." }),
  A("play", "🚒", "Fire Truck Maze", maze, { size: 5, pics: ["🚒", "🏠"], say: "Drive the fire truck back to the station." }),
  A("play", "⭐", "Star Maze", maze, { size: 5, stars: 2, pics: ["🐥", "🐔"], say: "Help the chick find the hen." }),
  A("play", "🐶", "Dot to Dot: Animals", dotToDot, { kind: "animal" }),
  A("play", "🚌", "Dot to Dot: Trucks and Rides", dotToDot, { kind: "ride" }));
addTo(5,
  A("play", "🐢", "Turtle Maze", maze, { size: 7, pics: ["🐢", "🌊"], say: "Help the turtle get to the water." }),
  A("play", "🚂", "Train Maze", maze, { size: 7, pics: ["🚂", "🚉"], say: "Drive the train to the station." }),
  A("play", "⭐", "Star Maze", maze, { size: 7, stars: 3, pics: ["🐱", "🧶"], say: "Help the kitten find the yarn." }),
  A("play", "🐻", "Dot to Dot: Animals", dotToDot, { kind: "animal" }),
  A("play", "🚂", "Dot to Dot: Trucks and Rides", dotToDot, { kind: "ride" }));
addTo(6,
  A("play", "🐿️", "Squirrel Maze", maze, { size: 9, pics: ["🐿️", "🌰"], say: "Help the squirrel find the acorn." }),
  A("play", "⛵", "Boat Maze", maze, { size: 9, pics: ["⛵", "🏝️"], say: "Sail the boat to the island." }),
  A("play", "⭐", "Star Maze", maze, { size: 9, stars: 4, pics: ["🚚", "🏗️"], say: "Drive the truck to the building site." }),
  A("play", "🧗", "Bigger Maze", maze, { size: 11, pics: ["🐴", "🍎"], say: "Help the horse find the apple." }),
  A("play", "✈️", "Skip-Count Dots: Rides", dotToDot, { by: 2, kind: "ride" }),
  A("play", "🦋", "Dot to Dot: Animals", dotToDot, { kind: "animal" }));
addTo(7,
  A("play", "🐧", "Penguin Maze", maze, { size: 12, pics: ["🐧", "🐟"], say: "Help the penguin find the fish." }),
  A("play", "🚗", "Car Maze", maze, { size: 12, pics: ["🚗", "⛽"], say: "Drive the car to the gas pump." }),
  A("play", "⭐", "Star Maze", maze, { size: 12, stars: 5, pics: ["🚒", "🏠"], say: "Drive the fire truck back to the station." }),
  A("play", "🏔️", "Giant Maze", maze, { size: 14, pics: ["🚂", "🚉"], say: "Drive the train to the station." }),
  A("play", "🐋", "Count by Tens Dots", dotToDot, { by: 10, kind: "animal" }),
  A("play", "🚛", "Count by Twos Dots: Rides", dotToDot, { by: 2, kind: "ride" }));
