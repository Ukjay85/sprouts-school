"use strict";
/* Experiments for children heading into first grade. Each one follows the
   same path a real experiment does: guess, try it, see what happens, then hear
   why in one sentence. Each ends with something to try at home with real
   things. Loaded after play.js. */

function homeCard(ctx, why, home) {
  ctx.stage.replaceChildren(
    el("div", "labcard", `<p><span class="ic">💡</span>${why}</p><p class="athome"><span class="ic">🏠</span><b>Try it at home.</b> ${home}</p>`),
    ib("✅", "Done", () => ctx.done(), "pill go"));
  ctx.prompt("Here is why.", why);
}
function slide(min, max, val, fn, label, color) {
  const i = el("input", "lslide");
  i.type = "range"; i.min = min; i.max = max; i.value = val;
  i.setAttribute("aria-label", label);
  if (color) i.style.setProperty("--c", color);
  i.addEventListener("input", () => fn(+i.value));
  return i;
}

/* ---------- a two-choice race: ramp and floor, or wind and sail ---------- */
const slopeIcon = h => `<svg viewBox="0 0 40 40" style="width:38px;height:38px"><path d="M4 36V${36 - h * 10}L36 36Z" fill="#91613c" stroke="#2b2350" stroke-width="3" stroke-linejoin="round"/></svg>`;
const sailIcon = h => `<svg viewBox="0 0 40 40" style="width:38px;height:38px"><path d="M14 36V${34 - h * 10}L${16 + h * 7} 32H14" fill="#fff" stroke="#2b2350" stroke-width="3" stroke-linejoin="round"/><path d="M6 34H34" stroke="#91613c" stroke-width="5" stroke-linecap="round"/></svg>`;
const puff = k => `<span style="font-size:${.3 + k * .22}em">💨</span>`;
const RAMP = { cls: "", mover: "🚚", flip: true, slope: true,
  a: [[slopeIcon(1), "Low ramp"], [slopeIcon(2), "Middle ramp"], [slopeIcon(3), "High ramp"]],
  b: [["🛣️", "Smooth road", 3, "#8d919c"], ["🧶", "Carpet", 2, "#c9698b"], ["🏖️", "Sand", 1, "#e3c27a"]],
  ask: T => `Make the truck stop at the flag, ${T} ${T === 1 ? "step" : "steps"} away. Choose a ramp and a floor, then press go.`,
  far: "Too far! Try a lower ramp or a rougher floor.", near: "Not far enough. Try a higher ramp or a smoother floor.",
  why: "A higher ramp makes the truck go faster and farther. A rough floor like sand rubs on the wheels and slows it down. That rubbing is called friction.",
  home: "Lean a baking tray on some books and roll a toy car down it. Try a smooth floor, then a towel." };
const WIND = { cls: "wind", mover: "⛵", flip: false, slope: false,
  a: [[sailIcon(1), "Small sail"], [sailIcon(2), "Middle sail"], [sailIcon(3), "Big sail"]],
  b: [[puff(3), "Strong wind", 3, "#2f7fe0"], [puff(2), "Some wind", 2, "#2f7fe0"], [puff(1), "Gentle wind", 1, "#2f7fe0"]],
  ask: T => `Sail the boat to the flag, ${T} ${T === 1 ? "step" : "steps"} away. Choose a sail and a wind, then press go.`,
  far: "Too far! Try a smaller sail or a gentler wind.", near: "Not far enough. Try a bigger sail or a stronger wind.",
  why: "Moving air pushes on things. A bigger sail catches more wind, and a stronger wind pushes harder. Wind can even turn big windmills to make electricity.",
  home: "Float a paper boat in a sink or a tray of water and blow on it. Blow gently, then hard. Try a bigger paper sail." };
function raceLab(ctx, cfg) {
  const targets = sample([1, 2, 3, 4, 6, 9], cfg.n || 4);
  let r = 0;
  (function round() {
    ctx.pips(r, targets.length);
    if (r >= targets.length) return homeCard(ctx, cfg.why, cfg.home);
    const T = targets[r];
    let h = T === 2 ? 3 : 1, s = T === 2 ? 2 : T === 1 ? 0 : 2, busy = false;
    const scene = el("div", "ramp " + cfg.cls), slope = el("div", "rslope"), track = el("div", "rtrack"), car = el("div", "rcar" + (cfg.flip ? " flip" : ""), cfg.mover), flag = el("div", "rflag", "🚩"), nums = el("div", "rnums", range(1, 9).map(n => `<span>${n}</span>`).join(""));
    flag.style.left = 16 + T * 9 + "%";
    scene.append(slope, track, nums, flag, car);
    const hb = cfg.a.map((x, k) => btn("opt sm", x[0], () => { if (busy) return; h = k + 1; sfx.pop(); draw(); }, x[1]));
    const sb = cfg.b.map((x, k) => btn("opt sm", x[0], () => { if (busy) return; s = k; sfx.pop(); draw(); }, x[1]));
    function draw() {
      scene.style.setProperty("--h", h); track.style.background = cfg.b[s][3];
      hb.forEach((b, k) => b.classList.toggle("sel", k + 1 === h)); sb.forEach((b, k) => b.classList.toggle("sel", k === s));
      car.style.transition = "none"; car.style.left = cfg.slope ? "5%" : "16%"; car.style.bottom = cfg.slope ? `calc(26% + ${h} * 15%)` : "24%";
    }
    const go = ib("▶️", "Go", () => {
      if (busy) return;
      busy = true;
      const d = (h) * cfg.b[s][2], t0 = cfg.slope ? 460 : 0;
      if (cfg.slope) { car.style.transition = "left .45s ease-in, bottom .45s ease-in"; car.style.left = "16%"; car.style.bottom = "26%"; }
      ctx.later(() => { car.style.transition = `left ${.3 + d * .16}s ease-out`; car.style.left = 16 + d * 9 + "%"; }, t0 + 20);
      ctx.later(() => {
        if (d === T) { sfx.good(); say(`It stopped at the flag! ${d} steps.`); r++; return ctx.later(round, 2000); }
        sfx.soft(); say(`${d} ${d === 1 ? "step" : "steps"}. ${d > T ? cfg.far : cfg.near}`);
        ctx.later(() => { busy = false; draw(); }, 1700);
      }, t0 + 500 + d * 160);
    }, "pill go");
    const r1 = el("div", "row"), r2 = el("div", "row");
    r1.append(...hb); r2.append(...sb, go);
    ctx.stage.replaceChildren(scene, r1, r2);
    draw();
    ctx.prompt(cfg.ask(T));
  })();
}

/* ---------- shadow play: near light, big shadow ---------- */
const shadowH = lx => 30 * (280 - lx) / (150 - lx);
function shadowPlay(ctx, cfg) {
  const spots = sample([30, 46, 62, 78, 94], cfg.n || 3);
  let r = 0;
  (function round() {
    ctx.pips(r, spots.length);
    if (r >= spots.length) return homeCard(ctx, "A shadow is the dark place where light cannot get through. When the light is close, the shadow is big. When the light is far away, the shadow is small.", "In a dark room, shine a flashlight at a toy near a wall. Move the light closer, then farther away.");
    const T = shadowH(spots[r]), box = el("div", "shbox");
    let lx = spots[r] > 60 ? 22 : 100, busy = false;
    function draw() {
      const H = shadowH(lx);
      box.innerHTML = `<svg viewBox="0 0 300 160"><rect width="300" height="160" fill="#2b2f4a"/><rect y="140" width="300" height="20" fill="#4a4f6e"/><rect x="280" y="8" width="14" height="132" fill="#e9e4d4"/>
        <path d="M${lx} 138L280 ${140 - H}V140Z" fill="#ffe98a" opacity=".28"/>
        <rect x="280" y="${140 - H}" width="14" height="${H}" rx="4" fill="#3a3d55"/>
        <path d="M272 ${140 - T}H298" stroke="#e8433f" stroke-width="3" stroke-dasharray="5 3"/><path d="M262 ${140 - T - 6}L272 ${140 - T}L262 ${140 - T + 6}Z" fill="#e8433f"/>
        <rect x="147" y="124" width="6" height="16" fill="#91613c"/><circle cx="150" cy="119" r="9" fill="#43b05c"/>
        <circle cx="${lx}" cy="136" r="9" fill="#ffd21f" stroke="#fff3c4" stroke-width="3"/></svg>`;
    }
    const s = slide(20, 104, lx, v => { if (busy) return; lx = v; draw(); }, "Move the light");
    const check = ib("✅", "Check", () => {
      if (busy) return;
      const H = shadowH(lx);
      if (Math.abs(H - T) > 4.6) { wrong(box); return say(H < T ? "The shadow is too small. Move the light closer to the tree." : "The shadow is too big. Move the light away from the tree."); }
      busy = true; sfx.good(); say(lx > 62 ? "Yes! A close light makes a big shadow." : "Yes! A far light makes a small shadow."); r++; ctx.later(round, 2300);
    }, "pill go");
    draw();
    ctx.stage.replaceChildren(box, s, check);
    ctx.prompt("Slide the light. Make the tree's shadow reach the red line on the wall.");
  })();
}

/* ---------- plant test: water and light ---------- */
const PLANT_OUT = { 11: ["🌻", "tall", "It had water and light. It grew tall and strong."], 10: ["🌱", "pale", "It had water but no light. It is pale and weak."], 1: ["🥀", "dry", "It had light but no water. It dried out."], 0: ["🍂", "none", "It had no water and no light. It did not grow."] };
const plantWords = k => ({ 11: "water and light", 10: "water but no light", 1: "light but no water", 0: "no water and no light" }[k]);
function plantTest(ctx) {
  const kinds = shuffle([11, 10, 1, 0]), row = el("div", "prow"), day = el("div", "pday", "Day 1"), ctl = el("div", "row");
  let phase = 0, guess = -1, asks = [], q = 0;
  const pots = kinds.map((k, i) => {
    const b = btn("ppot", `<span class="pcond"><i class="${k >= 10 ? "" : "off"}">💧</i><i class="${k % 10 ? "" : "off"}">☀️</i></span><span class="pplant">🌱</span><span class="pbase"></span>`, () => tap(i), `Plant with ${plantWords(k)}`);
    row.append(b); return b;
  });
  function tap(i) {
    if (phase === 0) {
      guess = i; pots.forEach((p, j) => p.classList.toggle("sel", j === i)); sfx.pop();
      if (!ctl.firstChild) ctl.append(ib("⏩", "Wait 7 days", wait, "pill go"));
      ctx.prompt("Good guess! Now press the button to wait 7 days.");
    } else if (phase === 2) {
      if (kinds[i] !== asks[q]) { wrong(pots[i]); return say(`That one had ${plantWords(kinds[i])}. Look at the pictures above each plant.`); }
      phase = 3; sfx.good(); say(PLANT_OUT[kinds[i]][2]); pots[i].classList.add("right"); q++;
      ctx.later(() => { pots[i].classList.remove("right"); phase = 2; ask(); }, 2600);
    }
  }
  function wait() {
    if (phase) return;
    phase = 1; ctl.replaceChildren(); ctx.pips(1, 5);
    range(2, 7).forEach(d => ctx.later(() => { day.textContent = "Day " + d; sfx.pop(); pots.forEach((p, j) => p.style.setProperty("--g", (d - 1) / 6)); }, (d - 1) * 420));
    ctx.later(() => {
      pots.forEach((p, j) => { const o = PLANT_OUT[kinds[j]]; p.querySelector(".pplant").textContent = o[0]; p.classList.add(o[1], "popin"); });
      const best = kinds.indexOf(11);
      sfx.good(); ctx.prompt(guess === best ? "You were right! The plant with water and light grew best." : "Look! The plant with water and light grew best.");
      asks = sample([11, 10, 1, 0], 3);
      ctx.later(() => { phase = 2; ask(); }, 3200);
    }, 7 * 420);
  }
  function ask() {
    ctx.pips(2 + q, 5);
    if (q >= asks.length) return homeCard(ctx, "Plants need both water and light. Roots drink the water, and leaves use sunlight to make food for the plant.", "Plant two beans in cups. Keep one on a sunny windowsill and one in a dark cupboard. Water both and look every day.");
    ctx.prompt(`Tap the plant that had ${plantWords(asks[q])}.`);
  }
  ctx.stage.replaceChildren(day, row, ctl);
  ctx.pips(0, 5);
  ctx.prompt("Four little plants. A crossed-out picture means it gets none. Which one will grow best? Tap your guess.");
}

/* ---------- water cycle: tap each step, then answer ---------- */
const WC_STEPS = [
  ["sun", "The sun warms the sea. Tap the sun.", "The warm water turns into a gas you cannot see, and floats up. That is called evaporation.", "s1"],
  ["cloud", "High up, the air is cold. Tap the sky above the mountain.", "The gas cools into tiny drops and makes a cloud. That is called condensation.", "s2"],
  ["cloud", "The cloud is full and heavy. Tap the cloud.", "The drops fall as rain. That is called precipitation.", "s3"],
  ["river", "Tap the river to send the water home.", "The rain runs down the river and back to the sea. Then it all starts again.", "s4"]
];
const WC_Q = [
  ["What warms the water so it floats up?", "☀️", "the sun", ["🌙", "🧊"]],
  ["What do the tiny drops make in the sky?", "☁️", "a cloud", ["⭐", "🪨"]],
  ["How does the water come back down?", "🌧️", "as rain", ["🚚", "🎈"]],
  ["Where does the river take the rain?", "🌊", "back to the sea", ["🌙", "🏠"]]
];
function waterCycle(ctx) {
  const sc = el("div", "wc", '<div class="wsea"></div><div class="whill">⛰️</div><div class="wvap">♨️<br>♨️</div><div class="wrain">💧 💧<br>💧 💧</div>');
  const hot = { sun: btn("wsun", "☀️", () => tap("sun"), "Sun"), cloud: btn("wcloud", "☁️", () => tap("cloud"), "Cloud"), river: btn("wriver", "", () => tap("river"), "River") };
  sc.append(hot.sun, hot.cloud, hot.river);
  let s = 0, busy = false;
  function tap(k) {
    if (busy || s >= WC_STEPS.length) return;
    if (k !== WC_STEPS[s][0]) { wrong(hot[k]); return; }
    busy = true; sfx.good(); sc.classList.add(WC_STEPS[s][3]); ctx.prompt(WC_STEPS[s][2]); s++;
    ctx.later(() => { busy = false; step(); }, 5200);
  }
  function step() {
    ctx.pips(s, 7);
    Object.values(hot).forEach(b => b.classList.remove("nudge"));
    if (s >= WC_STEPS.length) {
      const qs = shuffle(WC_Q).slice(0, 3);
      return quiz({ ...ctx, done: () => homeCard(ctx, "Water goes round and round. The sun lifts it up, it makes clouds, it falls as rain, and rivers carry it back to the sea. This is the water cycle.", "Put a little warm water in a clear bowl, cover it with a plate, and leave it in the sun. Look for drops under the plate.") },
        { n: 3, from: 4, total: 7, make: i => { const [say, ok, word, no] = qs[i]; return { say, opts: shuffle([{ html: ok, ok: true, label: word }, ...no.map(x => ({ html: x, ok: false }))]), yes: `Yes, ${word}!` }; } });
    }
    hot[WC_STEPS[s][0]].classList.add("nudge");
    ctx.prompt(WC_STEPS[s][1]);
  }
  ctx.stage.replaceChildren(sc);
  step();
}

/* ---------- how a digger works: boom, arm, bucket ---------- */
const DIG = { p0: [112, 106], L: [78, 60, 22], dirt: [196, 150, 27], bed: [226, 290, 62, 132] };
function diggerTip(a) {
  const rad = d => d * Math.PI / 180, pts = [DIG.p0.slice()];
  let ang = 0;
  a.forEach((d, i) => { ang += d; const p = pts[i]; pts.push([p[0] + DIG.L[i] * Math.cos(rad(ang)), p[1] + DIG.L[i] * Math.sin(rad(ang))]); });
  return pts;
}
function digger(ctx, cfg) {
  const need = cfg.n || 3, a = [-48, 100, 20], box = el("div", "digbox"), told = new Set();
  let full = false, loads = 0, over = false;
  /* top level: each pile of dirt is in a new spot, so the arm has to reach a different way every time */
  const dx = () => cfg.move ? [196, 176, 206][loads % 3] : DIG.dirt[0];
  const NAMES = [["Boom", "This is the boom. It lifts the whole arm up and down.", "#f5b800"], ["Arm", "This is the arm. It reaches out and pulls back.", "#ff8c32"], ["Bucket", "This is the bucket. It curls to scoop.", "#e8433f"]];
  function draw() {
    const [p0, p1, p2, p3] = diggerTip(a), f = n => n.toFixed(1), pile = 1 - loads / (need + 1), bedFill = loads * 9;
    const ang = Math.atan2(p3[1] - p2[1], p3[0] - p2[0]) * 180 / Math.PI;
    const mid = (p, q, t, o = 0) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [p[0] + (q[0] - p[0]) * t + (q[1] - p[1]) / d * o, p[1] + (q[1] - p[1]) * t - (q[0] - p[0]) / d * o]; };
    box.innerHTML = `<svg viewBox="0 0 330 180">${rigDirt(dx(), 163, 30 * pile + 6, 27 * pile + 3)}
      ${rigDumpSmall(230, 122, loads * 4)}${rigDiggerBase(112, 106)}
      ${rigPiston([120, 130], mid(p0, p1, .5))}${rigLimb(p0, p1, 15, 10, "#f2b705")}${rigPiston(mid(p0, p1, .42, 8), mid(p1, p2, -.14, 3))}${rigLimb(mid(p1, p2, -.16), p2, 11, 7, "#ee8420")}
      ${rigBucket(p2, ang, "#d42a2a", full)}${rigPin(p0)}${rigPin(p1)}${rigPin(p2, 2.8)}</svg>`;
    if (over) return;
    const [x, y] = p3;
    if (!full && Math.hypot(x - dx(), y - DIG.dirt[1]) < DIG.dirt[2]) { full = true; sfx.pop(); ctx.prompt("Scooped! Now lift it up and carry it over the truck."); draw(); }
    else if (full && x > DIG.bed[0] && x < DIG.bed[1] && y > DIG.bed[2] && y < DIG.bed[3]) {
      full = false; loads++; sfx.good(); ctx.pips(loads, need);
      if (loads >= need) { over = true; ctx.prompt("The truck is full. Great digging!"); draw(); return ctx.later(() => homeCard(ctx, "A digger has three moving parts: the boom, the arm and the bucket. Each one is pushed by a piston full of oil. That pushing power is called hydraulics.", "Your arm works like a digger: shoulder, elbow and wrist. Scoop dry rice or sand with a big spoon and feel each joint move."), 2600); }
      ctx.prompt(cfg.move ? `Dumped! ${loads} of ${need}. The next pile is in a new spot.` : `Dumped! ${loads} of ${need}. Go back for more dirt.`); draw();
    }
  }
  const LIMITS = [[-80, 20], [10, 150], [-30, 110]], ctl = el("div", "digctl");
  NAMES.forEach(([name, tell, color], i) => {
    const lab = el("label", "diglab", `<span class="dot" style="background:${color}"></span><span class="tx">${name}</span>`);
    lab.append(slide(LIMITS[i][0], LIMITS[i][1], a[i], v => { if (over) return; a[i] = v; if (!told.has(i)) { told.add(i); say(tell); } draw(); }, name, color));
    ctl.append(lab);
  });
  ctx.stage.replaceChildren(box, ctl);
  ctx.pips(0, need);
  draw();
  ctx.prompt("Move the three sliders to work the digger. Scoop the dirt, then dump it in the truck.");
}

/* ---------- lever lift ---------- */
function leverLift(ctx, cfg) {
  const Ws = [4, 8, 12].slice(0, cfg.n || 3), F = 4;
  let r = 0;
  (function round() {
    ctx.pips(r, Ws.length);
    if (r >= Ws.length) return homeCard(ctx, "A lever is a bar that tips on a balance point. Put the balance point close to the heavy thing, and one small push can lift it.", "Lay a ruler across a pencil. Put a few coins on one end and press the other end with one finger. Move the pencil and feel the difference.");
    const W = Ws[r], box = el("div", "shbox");
    let f = 22, up = false, busy = false;
    function draw() {
      const px = 36 + f * 2.5, ang = up ? -9 : 7, size = 20 + W * 1.7;
      box.innerHTML = `<svg viewBox="0 0 320 170"><rect width="320" height="150" fill="#cfeefc"/><rect y="150" width="320" height="20" fill="#7dcf6a"/>
        <path d="M${px} 118L${px - 16} 150H${px + 16}Z" fill="#e8433f" stroke="#2b2350" stroke-width="3" stroke-linejoin="round"/>
        <g transform="rotate(${ang} ${px} 114)"><rect x="30" y="109" width="262" height="10" rx="4" fill="#91613c" stroke="#2b2350" stroke-width="3"/>
        <text x="268" y="107" font-size="${size}" text-anchor="middle">🪨</text><text x="268" y="${98 - size}" font-size="15" font-weight="800" text-anchor="middle" fill="#2b2350">${W}</text>
        <text x="46" y="104" font-size="26" text-anchor="middle">👇</text></g></svg>`;
    }
    const s = slide(12, 88, f, v => { if (busy) return; f = v; draw(); }, "Move the balance point", "#e8433f");
    const push = ib("👇", "Push", () => {
      if (busy) return;
      if (f < 100 * W / (W + F)) { wrong(box); return say("Too heavy from there. Slide the red balance point closer to the rock."); }
      busy = true; up = true; draw(); sfx.good(); say("Up it goes! A small push lifted a heavy rock."); r++; ctx.later(round, 2400);
    }, "pill go");
    draw();
    ctx.stage.replaceChildren(box, s, push);
    ctx.prompt(`This rock weighs ${W}. Slide the red balance point, then push to lift it.`);
  })();
}

/* ---------- pulleys share the load ---------- */
function pulley(ctx, cfg) {
  const Ws = sample([4, 8, 12, 16], cfg.n || 3).sort((a, b) => a - b), S = 4;
  let r = 0;
  (function round() {
    ctx.pips(r, Ws.length);
    if (r >= Ws.length) return homeCard(ctx, "Pulleys share a heavy load between ropes. More pulleys means less pull for you, but you have to pull more rope.", "Loop a string over a broom handle held between two chairs and tie it to a small toy bucket. Pull down to lift it up.");
    const W = Ws[r], box = el("div", "pulbox"), info = el("div", "show text");
    let n = W === 4 ? 2 : 1, up = false, busy = false;
    const nb = [1, 2, 3, 4].map(k => btn("opt sm", String(k), () => { if (busy) return; n = k; sfx.pop(); draw(); }, k + " pulleys"));
    function draw() {
      const y = up ? 66 : 128, each = W / n, xs = range(0, n - 1).map(i => 110 - (n - 1) * 11 + i * 22);
      box.innerHTML = `<svg viewBox="0 0 220 190"><rect width="220" height="170" fill="#cfeefc"/><rect y="170" width="220" height="20" fill="#b98a4e"/><rect x="20" y="10" width="180" height="12" rx="4" fill="#f5b800" stroke="#2b2350" stroke-width="3"/>
        ${xs.map(x => `<path d="M${x} 22V${y}" stroke="#2b2350" stroke-width="3"/><circle cx="${x}" cy="30" r="9" fill="#9aa0a8" stroke="#2b2350" stroke-width="3"/>`).join("")}
        <path d="M${xs[n - 1] + 9} 30H178V${up ? 150 : 96}" fill="none" stroke="#2b2350" stroke-width="3"/><text x="178" y="${up ? 168 : 116}" font-size="22" text-anchor="middle">✊</text>
        <rect x="70" y="${y}" width="80" height="40" rx="5" fill="#c0703a" stroke="#2b2350" stroke-width="3"/><text x="110" y="${y + 27}" font-size="20" font-weight="800" text-anchor="middle" fill="#fff">${W}</text></svg>`;
      info.textContent = Number.isInteger(each) ? `Each rope holds ${each}` : `Each rope holds more than ${Math.floor(each)}`;
      nb.forEach((b, k) => b.classList.toggle("sel", k + 1 === n));
    }
    const pull = ib("✊", "Pull", () => {
      if (busy) return;
      if (W / n > S) { wrong(box); return say(`Too heavy! Each rope holds more than ${S}. Add more pulleys to share the load.`); }
      busy = true; up = true; draw(); sfx.good(); say(`Up it goes! ${n} ${n === 1 ? "pulley" : "pulleys"} shared the load.`); r++; ctx.later(round, 2400);
    }, "pill go");
    const row = el("div", "row"); row.append(...nb, pull);
    draw();
    ctx.stage.replaceChildren(box, info, row);
    ctx.prompt(`The load weighs ${W}. You can pull ${S}. Choose how many pulleys, then pull.`);
  })();
}

/* ---------- gears: which way does the last one turn? ---------- */
const turnIcon = cw => `<svg viewBox="0 0 100 100"${cw ? "" : ' style="transform:scaleX(-1)"'}><path d="M24 62A30 30 0 1 1 62 78" fill="none" stroke="#2b2350" stroke-width="9" stroke-linecap="round"/><path d="M74 62L60 80L80 86Z" fill="#2b2350" stroke="#2b2350" stroke-width="6" stroke-linejoin="round"/></svg>`;
const gearQ = max => ({ make: () => {
  const n = rnd(2, max), cw = Math.random() < .5, last = n % 2 ? cw : !cw, cols = ["#e8433f", "#2f7fe0", "#43b05c", "#ff8c32", "#8f4fd0"];
  /* metal gears on a wooden board, small and big ones mixed (drawn by the gear train in g1-think.js) */
  const sizes = range(1, n).map(() => rnd(1, 2)); if (n > 2 && sizes.every(z => z === sizes[0])) sizes[1] = 3 - sizes[0];
  const vw = 32 + sizes.reduce((a, z) => a + z * 28, 0), Y = 82; let gx = 16;
  const mid = sizes.map(z => { const m = gx + z * 14; gx += z * 28; return m; }), lx = mid[n - 1];
  const gears = sizes.map((z, i) => g1GearSvg(mid[i], Y, z, cols[i], (i % 2 ? !cw : cw))).join("");
  const board = `<rect x="2" y="2" width="${vw - 4}" height="128" rx="14" fill="#e9c996" stroke="#2b2350" stroke-width="4"/><path d="M4 45H${vw - 4}M4 109H${vw - 4}" stroke="#b98045" stroke-width="1.6" opacity=".7"/><path d="M14 36q${vw / 6} -4 ${vw / 3} 0M${vw * .55} 20q${vw / 8} 4 ${vw / 4} 0M20 119q${vw / 6} -4 ${vw / 3} 0M${vw * .5} 58q${vw / 8} -3 ${vw / 3} 0" fill="none" stroke="#cfa66b" stroke-width="1.5" stroke-linecap="round"/><path d="M6 14Q6 6 14 6H${vw - 14}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2.4" stroke-linecap="round"/><rect x="9" y="${Y - 5.5}" width="${vw - 18}" height="11" rx="5.5" fill="url(#g1ta-steel)" stroke="#2b2350" stroke-width="2.2"/>`;
  return { say: `The first gear turns ${cw ? "this way" : "that way"}. Which way does the last gear turn?`, spoken: "Look at the arrow on the first gear. Which way does the last gear turn?",
    show: `<svg class="gearsvg" style="--w:${vw}" viewBox="0 0 ${vw} 132">${G1TA_DEFS}${board}${gears}${g1Turn(mid[0], 10, cw)}<circle cx="${lx}" cy="22.6" r="14" fill="#fff3a8" stroke="#2b2350" stroke-width="2.2"/><text x="${lx}" y="30" font-size="21" font-weight="800" text-anchor="middle" fill="#2b2350">?</text></svg>`,
    opts: [true, false].map(d => ({ html: turnIcon(d), ok: d === last, label: d ? "Clockwise" : "The other way" })), yes: "Yes! Each gear turns the opposite way to the gear it touches.", hint: "Each gear pushes its neighbor the opposite way. Follow them one by one." };
} });
const withHome = (engine, why, home) => (ctx, cfg) => engine({ ...ctx, done: () => homeCard(ctx, why, home) }, cfg);

/* ---------- melt and freeze ---------- */
const WATER_STATE = t => t <= 0 ? "ice" : t >= 100 ? "steam" : "water";
const STATE_SAY = { ice: ["🧊", "ice", "Brr! The water froze into ice. Ice is a solid.", "Not cold enough yet. Slide toward the blue end."], water: ["💧", "water", "Now it is water. Water is a liquid.", "Find the middle, not too hot and not too cold."], steam: ["♨️", "steam", "It is boiling! The water turned into steam. Steam is a gas.", "Not hot enough yet. Slide toward the red end."] };
function meltFreeze(ctx, cfg) {
  const n = cfg.n || 4, seq = [];
  let cur = "water", t = 30, r = 0, busy = false;
  while (seq.length < n) { const k = pick(Object.keys(STATE_SAY).filter(x => x !== (seq[seq.length - 1] || cur))); seq.push(k); }
  const box = el("div", "pulbox"), want = el("div", "show");
  function draw() {
    const st = WATER_STATE(t), th = Math.max(4, (t + 30) / 160 * 120), hue = 220 - Math.max(0, Math.min(1, (t + 30) / 160)) * 220;
    const inside = st === "ice" ? range(0, 5).map(i => `<rect x="${52 + i % 3 * 26}" y="${112 + (i / 3 | 0) * 26}" width="22" height="22" rx="4" fill="#d6f1ff" stroke="#7cc4ea" stroke-width="2.5"/>`).join("")
      : st === "water" ? '<rect x="44" y="96" width="92" height="70" fill="#4aa3ec"/>' : `<rect x="44" y="146" width="92" height="20" fill="#4aa3ec"/>${[58, 82, 106].map(x => `<path class="steamy" d="M${x} 136q-10 -12 0 -24t0 -24t0 -24" fill="none" stroke="#b8c2d6" stroke-width="6" stroke-linecap="round"/>`).join("")}`;
    const deg = Math.round(t * 9 / 5 + 32), mark = (y, lab) => `<path d="M196 ${y}h9" stroke="#2b2350" stroke-width="3" stroke-linecap="round"/><text x="209" y="${y + 5}" font-size="14" font-weight="800" fill="#2b2350">${lab}</text>`;
    box.innerHTML = `<svg viewBox="0 0 252 190">${inside}<text x="90" y="34" text-anchor="middle" font-size="28" font-weight="800" fill="hsl(${hue} 75% 40%)">${deg}°F</text>${mark(129.5, "32°")}${mark(54.5, "212°")}<path d="M40 50V160Q40 170 50 170H130Q140 170 140 160V50" fill="none" stroke="#2b2350" stroke-width="5" stroke-linecap="round"/>
      <rect x="176" y="30" width="18" height="128" rx="9" fill="#fff" stroke="#2b2350" stroke-width="4"/><rect x="181" y="${152 - th}" width="8" height="${th}" rx="4" fill="hsl(${hue} 80% 52%)"/><circle cx="185" cy="164" r="13" fill="hsl(${hue} 80% 52%)" stroke="#2b2350" stroke-width="4"/></svg>`;
  }
  const s = slide(-30, 130, t, v => { if (busy) return; t = v; draw(); }, "Heat");
  s.classList.add("heat");
  const check = ib("✅", "Check", () => {
    if (busy) return;
    const st = WATER_STATE(t), goal = seq[r];
    if (st !== goal) { wrong(box); return say(STATE_SAY[goal][3]); }
    busy = true; sfx.good(); say(STATE_SAY[goal][2]); r++; ctx.later(() => { busy = false; ask(); }, 2600);
  }, "pill go");
  function ask() {
    ctx.pips(r, n);
    if (r >= n) return homeCard(ctx, "Ice, water and steam are all the same stuff. Heat melts ice into water and boils water into steam. Cold turns it back again.", "Put one ice cube on a plate in the sun and one in the shade. Which melts first?");
    want.textContent = STATE_SAY[seq[r]][0];
    ctx.prompt(`Make ${STATE_SAY[seq[r]][1]}. Slide the heat, then check.`);
  }
  draw();
  ctx.stage.replaceChildren(want, box, s, check);
  ask();
}

/* ---------- fill it up: which glass holds more? ---------- */
function fillUp(ctx, cfg) {
  const n = cfg.n || 4;
  let r = 0;
  (function round() {
    ctx.pips(r, n);
    if (r >= n) return homeCard(ctx, "A tall thin glass can fool your eyes. A wide glass holds a lot of water even when it looks low. To know for sure, we measure.", "Fill a tall thin glass and a wide bowl. Guess which holds more, then pour each one into the same measuring jug.");
    const tall = { w: 2, h: rnd(4, 8), name: "tall glass" }, wide = { w: rnd(4, 5), h: rnd(2, 4), name: "wide glass" }, pair = shuffle([tall, wide]);
    pair.forEach(g => g.v = g.w * g.h);
    const best = tall.v === wide.v ? "same" : tall.v > wide.v ? tall : wide, row = el("div", "row frow"), out = el("div", "fout");
    let busy = false;
    const glass = g => `<svg viewBox="0 0 110 160" style="width:clamp(84px,20vw,130px);height:auto"><rect x="${55 - g.w * 9}" y="${150 - g.h * 16}" width="${g.w * 18}" height="${g.h * 16}" fill="#4aa3ec"/><path d="M${55 - g.w * 9} 12V150H${55 + g.w * 9}V12" fill="none" stroke="#2b2350" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    const guess = g => () => {
      if (busy) return;
      busy = true;
/* pour each glass into the same measuring jug, so the two can be compared fairly */
      row.classList.add("poured");
      out.innerHTML = pair.map(p => `<div class="fjug"><span><i></i></span><b>${p.v}</b></div>`).join('<div class="fgap"></div>');
      ctx.later(() => out.querySelectorAll("i").forEach((w, k) => w.style.height = pair[k].v * 5 + "%"), 60);
      const ok = g === best, tell = best === "same" ? `They are the same! Both hold ${tall.v} cups.` : `The ${best.name} holds more: ${best.v} cups. The other holds ${(best === tall ? wide : tall).v}.`;
      (ok ? sfx.good : sfx.soft)(); say(`${ok ? "Good guess!" : "Surprise!"} ${tell}`); r++; ctx.later(round, 5200);
    };
    row.append(btn("opt fglass", glass(pair[0]), guess(pair[0]), pair[0].name), btn("opt sm", "=", guess("same"), "The same"), btn("opt fglass", glass(pair[1]), guess(pair[1]), pair[1].name));
    ctx.stage.replaceChildren(row, out);
    ctx.prompt("Which glass holds more water? Tap your guess. Tap the equals sign if you think they are the same.");
  })();
}

/* ---------- what dissolves? ---------- */
const STIR = [["🧂", "salt", 1, "#fff"], ["🍬", "sugar", 1, "#fff"], ["🍯", "honey", 1, "#f5b800"], ["🏖️", "sand", 0, "#d9b36a"], ["🪨", "pebbles", 0, "#8d919c"], ["🍚", "rice", 0, "#fff"], ["🌰", "nuts", 0, "#91613c"]];
function dissolve(ctx, cfg) {
  const items = sample(STIR, cfg.n || 5);
  let r = 0;
  (function round() {
    ctx.pips(r, items.length);
    if (r >= items.length) return homeCard(ctx, "Some things break into bits too tiny to see and spread all through the water. That is called dissolving. They are still there. That is why salty water tastes salty.", "Stir a spoon of salt into one cup of water and a spoon of rice into another. Watch what happens to each.");
    const [icon, name, yes, color] = items[r], glass = el("div", "dglass", `<span class="dspoon">🥄</span>${range(0, 9).map(i => `<i style="left:${14 + i * 7.6}%;top:${34 + (i * 37 % 40)}%;background:${color}"></i>`).join("")}`), what = el("div", "show", icon), row = el("div", "row");
    let busy = false;
    const guess = g => () => {
      if (busy) return;
      busy = true; glass.classList.add("stir"); sfx.pop();
      ctx.later(() => {
        glass.classList.remove("stir"); glass.classList.add(yes ? "gone" : "sink");
        const ok = g === !!yes; (ok ? sfx.good : sfx.soft)();
        say(`${ok ? "Good guess!" : "Surprise!"} The ${name} ${yes ? "dissolved. It is still there, but too tiny to see." : "did not dissolve. You can still see it."}`);
        r++; ctx.later(round, 4200);
      }, 1700);
    };
    row.append(ib("✨", "It will disappear", guess(true)), ib("⬇️", "It will stay", guess(false)));
    ctx.stage.replaceChildren(what, glass, row);
    ctx.prompt(`We stir ${name} into water. Will it disappear, or stay? Tap your guess.`);
  })();
}

/* ---------- sound strings ---------- */
function strings(ctx, cfg) {
  const n = cfg.n || 4, cols = ["#e8433f", "#2f7fe0", "#43b05c", "#ff8c32"];
  let r = 0;
  (function round() {
    ctx.pips(r, n);
    if (r >= n) return homeCard(ctx, "Sound is a very fast shake called a vibration. A short string shakes fast and sounds high. A long string shakes slowly and sounds low.", "Stretch rubber bands of different sizes around an empty box and pluck them. Which sounds highest?");
    const lens = sample([40, 52, 64, 76, 88, 100], 4), high = r % 2 === 0, goal = high ? Math.min(...lens) : Math.max(...lens), harp = el("div", "shbox harpbox"), row = el("div", "row");
    let busy = false;
    /* a wooden string board: tuning pegs along the top, and a bridge peg where each string stops */
    harp.innerHTML = `<svg viewBox="0 0 640 346" role="img" aria-label="String board"><path d="M44 334H596" stroke="#2b2350" stroke-opacity=".18" stroke-width="16" stroke-linecap="round"/>
      <path d="M60 30Q30 30 28 60L18 290Q16 332 60 332H580Q624 332 622 290L612 60Q610 30 580 30Z" fill="#c98544" stroke="#2b2350" stroke-width="5" stroke-linejoin="round"/><path d="M66 58Q50 58 49 74L41 284Q40 310 66 310H574Q600 310 599 284L591 74Q590 58 574 58Z" fill="#eebf7c" stroke="#9a6536" stroke-width="3"/>
      <path d="M78 96q70 -7 160 0t170 0M70 150q50 5 90 0M430 138q60 6 140 0M64 236q90 -7 190 0t310 0M70 282q90 6 200 0t260 0M400 196q80 -5 160 0" fill="none" stroke="#d9a05b" stroke-width="3" stroke-linecap="round"/>
      <circle cx="320" cy="208" r="40" fill="#b57236" stroke="#2b2350" stroke-width="3"/><circle cx="320" cy="208" r="30" fill="#5b3414" stroke="#2b2350" stroke-width="3"/><path d="M298 200A24 24 0 0 1 330 187" stroke="#8a5528" stroke-width="4" stroke-linecap="round" fill="none"/>
      <rect x="66" y="50" width="508" height="22" rx="9" fill="#8f5a2b" stroke="#2b2350" stroke-width="4"/><path d="M78 56H562" stroke="#fff" stroke-opacity=".35" stroke-width="3" stroke-linecap="round"/><path d="M44 74L38 268" stroke="#fff" stroke-opacity=".35" stroke-width="5" stroke-linecap="round"/>
      ${lens.map((len, i) => { const x = 125 + i * 130, end = 72 + len * 2.2; return `<g class="hstr" role="button" tabindex="0" aria-label="Pluck string ${i + 1}" style="--sp:${(len / 1000).toFixed(3)}s">
        <rect x="${x - 26}" y="${end - 5}" width="52" height="17" rx="7" fill="#a86a34" stroke="#2b2350" stroke-width="3"/><g class="hs"><path d="M${x} 40V${end}" stroke="#2b2350" stroke-width="13" stroke-linecap="round"/><path d="M${x} 40V${end}" stroke="${cols[i]}" stroke-width="8" stroke-linecap="round"/><path d="M${x - 1.5} 76V${end - 6}" stroke="#fff" stroke-opacity=".6" stroke-width="2" stroke-linecap="round"/></g>
        <circle cx="${x}" cy="${end + 3}" r="6.5" fill="#f2c14e" stroke="#2b2350" stroke-width="2.6"/><rect x="${x - 9}" y="8" width="18" height="24" rx="7" fill="${cols[i]}" stroke="#2b2350" stroke-width="3"/><rect x="${x - 15}" y="30" width="30" height="14" rx="5" fill="#d5d9e0" stroke="#2b2350" stroke-width="3"/><path d="M${x - 4} 14V24" stroke="#fff" stroke-opacity=".7" stroke-width="3" stroke-linecap="round"/><rect x="${x - 60}" y="6" width="120" height="${Math.max(170, end + 14)}" fill="transparent"/></g>`; }).join("")}</svg>`;
    harp.querySelectorAll(".hstr").forEach((s, i) => { const pluck = () => { tone(30000 / lens[i], 0, .7, "triangle", .28); s.classList.remove("twang"); void s.getBoundingClientRect(); s.classList.add("twang"); }; s.addEventListener("click", pluck); s.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pluck(); } }); });
    lens.forEach((len, i) => {
      const b = btn("opt sm", `<svg class="hpick" viewBox="0 0 100 100"><path d="M50 92Q12 56 12 30Q14 10 50 10Q86 10 88 30Q88 56 50 92Z" fill="${cols[i]}" stroke="#2b2350" stroke-width="5" stroke-linejoin="round"/><path d="M26 32Q30 21 48 20" stroke="#fff" stroke-opacity=".7" stroke-width="6" stroke-linecap="round" fill="none"/></svg>`, () => {
        if (busy) return;
        if (len !== goal) { b.classList.add("no"); sfx.soft(); return say("Pluck them and listen again. Does a short string sound high or low?"); }
        busy = true; b.classList.add("right"); sfx.good(); say(high ? "Yes! The shortest string makes the highest sound." : "Yes! The longest string makes the lowest sound."); r++; ctx.later(round, 2600);
      }, "Answer " + (i + 1));
      row.append(b);
    });
    ctx.stage.replaceChildren(...(store.sound ? [] : [el("p", "hint", "🔇 Sound is off. Turn it on in Grown-ups to hear the strings.")]), harp, row);
    ctx.prompt(`Tap the strings to pluck them. Then tap the color of the string with the ${high ? "highest" : "lowest"} sound.`);
  })();
}

/* ---------- what do stems and roots do? ---------- */
const DYES = [["red", "#e8433f"], ["blue", "#2f7fe0"], ["purple", "#8f4fd0"], ["orange", "#ff8c32"], ["green", "#3fae58"], ["yellow", "#f5c400"]];
const DYE = Object.fromEntries(DYES.map(d => [d[0], d]));
const DYE_MIX = [["red", "yellow", "orange"], ["blue", "yellow", "green"], ["red", "blue", "purple"]];
function rootsDrink(ctx, cfg) {
  const n = cfg.n || 3, dyes = sample(DYES, n + 1), mixes = shuffle(DYE_MIX), mixFrom = cfg.mix ? n - cfg.mix : 99;
  let r = 0;
  const drop = c => `<svg viewBox="0 0 100 100"><path d="M50 8Q84 52 84 66A34 34 0 0 1 16 66Q16 52 50 8Z" fill="${c}" stroke="#2b2350" stroke-width="5" stroke-linejoin="round"/><path d="M28 64Q29 80 43 86" stroke="#fff" stroke-opacity=".75" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M68 56Q74 66 70 78" stroke="#2b2350" stroke-opacity=".18" stroke-width="7" stroke-linecap="round" fill="none"/></svg>`;
  (function round() {
    ctx.pips(r, n);
    if (r >= n) return homeCard(ctx, "A stem is like a drinking straw. It pulls water up from the bottom to every leaf and petal. Roots do the same job under the ground.", "Stand a white flower or a stick of celery in water with food coloring. Look again the next day.");
    const box = el("div", "pulbox flowerbox"), row = el("div", "row"), first = r === 0, mix = r >= mixFrom ? mixes[r - mixFrom] : null, dye = mix ? DYE[mix[2]] : dyes[r];
    let busy = false;
    /* a daisy in a glass on a sunny windowsill */
    const ring = (k, off, len, w) => range(0, k - 1).map(i => `<g transform="rotate(${(i * 360 / k + off).toFixed(1)} 160 66)"><path class="petal" d="M160 58Q${160 - w} ${58 - len * .55} ${160 - w * .55} ${58 - len}Q160 ${54 - len} ${160 + w * .55} ${58 - len}Q${160 + w} ${58 - len * .55} 160 58Z" stroke="#2b2350" stroke-width="2"/><path d="M160 ${50 - len * .2}V${62 - len}" stroke="#2b2350" stroke-opacity=".16" stroke-width="1.6" stroke-linecap="round"/></g>`).join("");
    const art = (c, c2) => `<svg viewBox="0 0 320 230" role="img" aria-label="White flower in a glass of water" style="--dye:${c || "#fff"}">
      <rect width="320" height="230" fill="#9fd6fa"/><rect y="70" width="320" height="130" fill="#c9eafd"/><path d="M34 34Q32 24 44 24Q48 12 62 17Q74 8 82 20Q96 20 94 32Q92 38 84 37H44Q35 38 34 34Z" fill="#fff" opacity=".95"/><path d="M226 54Q225 46 234 46Q238 37 248 41Q258 35 264 44Q275 44 273 53Q271 58 265 57H234Q227 58 226 54Z" fill="#fff" opacity=".95"/>
      <path d="M0 168Q50 122 116 156Q180 118 246 150Q290 132 320 146V206H0Z" fill="#8fd07a"/><path d="M0 188Q70 152 150 180Q230 154 320 180V206H0Z" fill="#6dbb5e"/><g fill="#4f9a49"><circle cx="40" cy="162" r="12"/><circle cx="54" cy="167" r="9"/><circle cx="272" cy="160" r="11"/><circle cx="286" cy="166" r="9"/></g>
      <path d="M0 0H46Q50 60 16 118Q10 160 14 204H0Z" fill="#f77fb0" stroke="#2b2350" stroke-width="3"/><path d="M320 0H274Q270 60 304 118Q310 160 306 204H320Z" fill="#f77fb0" stroke="#2b2350" stroke-width="3"/><path d="M14 4Q18 60 6 104M32 4Q34 50 14 96M306 4Q302 60 314 104M288 4Q286 50 306 96" stroke="#c94f86" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M4 116L18 114L16 124L4 126ZM316 116L302 114L304 124L316 126Z" fill="#ffd21f" stroke="#2b2350" stroke-width="2"/>
      <rect x="-4" y="200" width="328" height="34" fill="#fffdf6" stroke="#2b2350" stroke-width="3"/><path d="M0 214H320" stroke="#d9d3c2" stroke-width="3"/><ellipse cx="166" cy="211" rx="52" ry="5" fill="#2b2350" opacity=".18"/>
      <path d="M126 160L131 202Q132 209 140 209H180Q188 209 189 202L194 160Z" fill="${c || "#8fd3f7"}" opacity=".72"/>${c2 ? `<path d="M160 160Q170 170 160 180Q150 190 160 209H180Q188 209 189 202L194 160Z" fill="${c2}"/><path d="M160 160Q170 170 160 180Q150 190 160 209" stroke="#fff" stroke-opacity=".5" stroke-width="3" fill="none"/>` : ""}<ellipse cx="160" cy="160" rx="34" ry="5" fill="#fff" opacity=".45"/>
      <path d="M160 60Q154 116 162 200" stroke="#2b2350" stroke-width="12" stroke-linecap="round" fill="none"/><path d="M160 60Q154 116 162 200" stroke="#4db35f" stroke-width="8" stroke-linecap="round" fill="none"/>
      <path d="M157 136Q122 138 106 112Q142 104 157 136ZM158 128Q192 128 210 100Q172 94 158 128Z" fill="#5cc06c" stroke="#2b2350" stroke-width="2.6" stroke-linejoin="round"/><path d="M151 132Q132 124 116 115M164 123Q182 112 199 104" stroke="#2f8a44" stroke-width="2" stroke-linecap="round" fill="none"/>
      <path class="sap" pathLength="110" d="M162 200Q154 116 160 60" stroke="var(--dye)" stroke-width="4" stroke-linecap="round" fill="none"/>
      <g transform="translate(0 -10)">${ring(11, 16, 40, 9)}${ring(11, 0, 34, 9)}<circle cx="160" cy="66" r="13" fill="#ffc21f" stroke="#2b2350" stroke-width="2.6"/><g fill="#d98a00"><circle cx="156" cy="62" r="1.5"/><circle cx="163" cy="61" r="1.5"/><circle cx="167" cy="67" r="1.5"/><circle cx="160" cy="67" r="1.5"/><circle cx="154" cy="69" r="1.5"/><circle cx="162" cy="73" r="1.5"/></g></g>
      <path d="M123 142L131 202Q132 209 140 209H180Q188 209 189 202L197 142" fill="#fff" fill-opacity=".14" stroke="#2b2350" stroke-width="3.4" stroke-linejoin="round"/><ellipse cx="160" cy="142" rx="37" ry="5" fill="none" stroke="#2b2350" stroke-width="2.4"/><path d="M134 154L139 194" stroke="#fff" stroke-opacity=".8" stroke-width="5" stroke-linecap="round"/><path d="M186 180L188 158" stroke="#fff" stroke-opacity=".6" stroke-width="3" stroke-linecap="round"/></svg>`;
    const run = d => { busy = true; box.innerHTML = art(d[1]); void box.offsetWidth; box.classList.add("drink"); sfx.good(); say(`Look! The stem drinks the ${d[0]} water, and the petals turn ${d[0]}.`); r++; ctx.later(() => { box.classList.remove("drink"); round(); }, 5200); };
    box.innerHTML = mix ? art(DYE[mix[0]][1], DYE[mix[1]][1]) : art(first ? null : dye[1]);
    if (first) sample(DYES, 3).forEach(d => row.append(btn("opt sm", drop(d[1]), () => { if (!busy) run(d); }, d[0] + " water")));
    else shuffle(mix ? mix.map(k => DYE[k]) : [dye, ...sample(DYES.filter(d => d !== dye), 2)]).forEach(d => { const b = btn("opt sm", drop(d[1]), () => { if (busy) return; if (d !== dye) { b.classList.add("no"); sfx.soft(); return say(mix ? "Try again. The two colors mix together in the water." : "Try again. The flower drinks the water it is standing in."); } run(d); }, d[0]); row.append(b); });
    ctx.stage.replaceChildren(box, row);
    ctx.prompt(mix ? `Now ${mix[0]} water and ${mix[1]} water are mixed in the glass. What color will the white petals turn?` : first ? "This white flower stands in clear water. Pick a color to put in the water, then watch." : `Now the water is ${dye[0]}. What color will the white petals turn?`);
  })();
}

/* ---------- how a fire truck works ---------- */
const FT_PARTS = {
  cab: [[232, 62, 70, 66], "cab", "This is the cab. The firefighters ride here.", "Where do the firefighters ride?"],
  light: [[244, 44, 34, 18], "lights and siren", "The lights and siren tell cars to move out of the way.", "Which part tells cars to move out of the way?"],
  tank: [[26, 76, 86, 50], "water tank", "The tank holds the water.", "Which part holds the water?"],
  pump: [[116, 76, 52, 50], "pump", "The pump pushes the water out fast.", "Which part pushes the water out fast?"],
  hose: [[172, 76, 54, 50], "hose", "The hose carries the water to where it is needed.", "Which part carries the water to where it is needed?"],
  ladder: [[22, 46, 208, 22], "ladder", "The ladder reaches high places.", "Which part reaches high places?"]
};
const FT_ART = '<rect width="320" height="150" fill="#cfeefc"/><rect y="150" width="320" height="20" fill="#9aa0a8"/><path d="M0 150H320" stroke="#7d838c" stroke-width="2"/><g stroke="#26262b" stroke-width="2.4" stroke-linejoin="round">' +
  '<rect x="16" y="126" width="290" height="10" fill="#3a3d46"/><rect x="20" y="70" width="212" height="62" rx="4" fill="#d42a2a"/><path d="M24 74H228" stroke="#f0605a" stroke-width="3" stroke-linecap="round"/>' +
  '<path d="M232 132V62H278Q298 62 302 92V132Z" fill="#d42a2a"/><path d="M242 70H275Q288 71 291 94H242Z" fill="#a9d8f0"/><path d="M266 70V94" stroke-width="1.8"/><path d="M249 75L257 89" stroke="#fff" stroke-opacity=".75" stroke-linecap="round"/><path d="M242 102H296" stroke="#9c1717" stroke-width="1.8"/><rect x="282" y="106" width="8" height="3" rx="1" fill="#26262b" stroke="none"/>' +
  '<rect x="248" y="48" width="26" height="14" rx="4" fill="#2f7fe0"/><rect x="261" y="48" width="13" height="14" rx="4" fill="#e8433f"/><rect x="296" y="98" width="7" height="10" rx="2" fill="#fff3a8" stroke-width="1.4"/><rect x="292" y="124" width="18" height="10" rx="3" fill="#c3c8d1"/>' +
  '<rect x="30" y="80" width="78" height="42" rx="4" fill="#eaf6fd"/><path d="M32 96Q42 91 51 96T70 96T89 96T106 96V120H32Z" fill="#4aa3ec" stroke="none"/><path d="M36 86V116" stroke="#8d929c" stroke-width="1.6"/><path d="M34 90H39M34 100H39M34 110H39" stroke="#8d929c" stroke-width="1.4"/>' +
  '<rect x="120" y="80" width="44" height="42" rx="3" fill="#3a3d46"/><circle cx="132" cy="92" r="6.5" fill="#fff"/><circle cx="151" cy="92" r="6.5" fill="#fff"/><path d="M132 92L135 88M151 92L147 89" stroke="#d42a2a" stroke-width="1.6" stroke-linecap="round"/><circle cx="130" cy="111" r="5" fill="#d5d9e0"/><circle cx="142" cy="111" r="5" fill="#d5d9e0"/><circle cx="154" cy="111" r="5" fill="#d5d9e0"/>' +
  '<rect x="176" y="80" width="46" height="42" rx="3" fill="#5b5f6a"/><circle cx="199" cy="101" r="18" fill="#f2b705"/><circle cx="199" cy="101" r="13" fill="none" stroke="#c48a00" stroke-width="2"/><circle cx="199" cy="101" r="8" fill="none" stroke="#c48a00" stroke-width="2"/><circle cx="199" cy="101" r="4" fill="#d5d9e0"/><path d="M215 108Q224 112 222 120" fill="none" stroke="#f2b705" stroke-width="4" stroke-linecap="round"/><path d="M220 118l5 3" stroke="#d5d9e0" stroke-width="4" stroke-linecap="round"/>' +
  '<rect x="112" y="62" width="30" height="9" fill="#3a3d46"/><path d="M26 52H226M26 64H226" fill="none" stroke-width="5.4" stroke-linecap="round"/><path d="M26 52H226M26 64H226" fill="none" stroke="#d5d9e0" stroke-width="2.8" stroke-linecap="round"/><path d="M40 52V64M62 52V64M84 52V64M106 52V64M128 52V64M150 52V64M172 52V64M194 52V64M216 52V64" stroke-width="2.6"/>' +
  '<path d="M46 132A24 24 0 0 1 94 132ZM232 132A24 24 0 0 1 280 132Z" fill="#26262b" stroke="none"/></g>' + rigWheel(70, 134, 17) + rigWheel(256, 134, 17);
function fireTruck(ctx, cfg) {
  const keys = Object.keys(FT_PARTS), seen = new Set(), asks = sample(keys, cfg.n || 4), total = keys.length + asks.length;
  let phase = 0, q = 0, busy = false;
  const box = el("div", "shbox ftbox", `<svg viewBox="0 0 320 170">${FT_ART}${keys.map(k => { const [x, y, w, h] = FT_PARTS[k][0]; return `<rect class="fz" data-k="${k}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>`; }).join("")}</svg>`);
  const zone = k => box.querySelector(`[data-k="${k}"]`);
  box.addEventListener("click", ev => {
    const k = ev.target.dataset && ev.target.dataset.k;
    if (!k || busy) return;
    if (phase === 0) {
      box.querySelectorAll(".hit").forEach(z => z.classList.remove("hit")); zone(k).classList.add("hit", "seen"); sfx.pop(); seen.add(k); ctx.pips(seen.size, total);
      ctx.prompt(FT_PARTS[k][2]);
      if (seen.size === keys.length) { busy = true; ctx.later(() => { busy = false; phase = 1; box.querySelectorAll(".fz").forEach(z => z.classList.remove("hit", "seen")); ask(); }, 3600); }
    } else {
      if (k !== asks[q]) { wrong(box); return say(`That is the ${FT_PARTS[k][1]}. Try again.`); }
      busy = true; zone(k).classList.add("hit"); sfx.good(); say(`Yes! The ${FT_PARTS[k][1]}.`); q++;
      ctx.later(() => { zone(k).classList.remove("hit"); busy = false; ask(); }, 2000);
    }
  });
  function ask() {
    ctx.pips(keys.length + q, total);
    if (q >= asks.length) return homeCard(ctx, "A fire truck is a water pump on wheels. The tank holds the water, the pump pushes it, and the hose aims it where it is needed.", "Use a spray bottle outside. The bottle is the tank, the trigger is the pump, and the nozzle is the hose.");
    ctx.prompt(FT_PARTS[asks[q]][3] + " Tap it.");
  }
  ctx.stage.replaceChildren(box);
  ctx.pips(0, total);
  ctx.prompt("Tap every part of the fire truck to find out what it does.");
}

/* ---------- from farm to table ---------- */
const FARM = [
  ["How do we get bread? What comes first?", ["🌾", "⚙️", "🥣", "🍞"], ["wheat", "grind it into flour", "mix the dough", "bread"]],
  ["How do we get cheese? What comes first?", ["🐄", "🥛", "🧀"], ["cow", "milk", "cheese"]],
  ["How do we get apple juice? What comes first?", ["🌳", "🍎", "🧃"], ["apple tree", "apple", "juice"]],
  ["How do we get a fried egg? What comes first?", ["🐔", "🥚", "🍳"], ["hen", "egg", "fried egg"]],
  ["How do we get honey? What comes first?", ["🌸", "🐝", "🍯"], ["flower", "bee", "honey"]],
  ["How do we get a wool sweater? What comes first?", ["🐑", "🧶", "🧥"], ["sheep", "wool", "sweater"]]
];

/* ---------- spot the difference in a whole scene ---------- */
const SCENES = [
  ["building site", "linear-gradient(#bfe7fb 62%,#d9a05b 62%)", [["🏗️", 74, 36, .42], ["🚜", 26, 72, .3], ["🚚", 66, 80, .26], ["☀️", 14, 14, .17], ["☁️", 44, 12, .16], ["🪨", 46, 88, .13], ["🧱", 88, 86, .13], ["🌳", 10, 46, .2]]],
  ["fire station", "linear-gradient(#a5defa 60%,#9aa0a8 60%)", [["🏢", 22, 36, .4], ["🚒", 58, 74, .34], ["🌳", 86, 46, .26], ["☁️", 62, 12, .17], ["☀️", 88, 14, .16], ["🐶", 16, 84, .15], ["🚲", 88, 86, .16], ["🐦", 44, 26, .11]]],
  ["farm", "linear-gradient(#a5defa 52%,#7dcf6a 52%)", [["🏠", 74, 38, .36], ["🐄", 26, 70, .28], ["🐔", 60, 84, .15], ["🐖", 84, 78, .2], ["🌳", 16, 36, .28], ["☀️", 46, 12, .17], ["🌻", 44, 62, .15], ["🦆", 10, 90, .13]]],
  ["pond", "linear-gradient(#a5defa 38%,#7dcf6a 38%)", [["🌳", 82, 28, .34], ["🦆", 38, 62, .26], ["🐸", 70, 78, .2], ["🐢", 20, 86, .17], ["🌷", 90, 84, .15], ["☁️", 24, 12, .18], ["🦋", 54, 30, .13], ["🐞", 50, 90, .11]]],
  ["busy road", "linear-gradient(#a5defa 48%,#6b6f7a 48%)", [["🚌", 28, 66, .34], ["🚗", 72, 74, .24], ["🚒", 52, 90, .2], ["🏠", 74, 30, .3], ["🏪", 26, 30, .28], ["🌳", 50, 34, .2], ["☀️", 90, 10, .14], ["🚲", 90, 92, .13]]],
  ["garden", "linear-gradient(#bfe7fb 48%,#8ad16f 48%)", [["🌻", 20, 52, .36], ["🌷", 50, 66, .26], ["🌳", 84, 36, .32], ["🦋", 56, 24, .16], ["🐝", 30, 20, .12], ["🐞", 74, 86, .13], ["🐌", 16, 90, .13], ["🍓", 90, 76, .13]]]
];
const SWAPS = [..."🐱🐰🚁⛵🍎🎈⭐🌵🚂🐧🦊🍄"].filter(e => e !== "🍄");
function sceneDiff(ctx, cfg) {
  const scenes = sample(SCENES, cfg.n || 3), k = cfg.diffs;
  let r = 0;
  (function round() {
    ctx.pips(r, scenes.length);
    if (r >= scenes.length) return ctx.done();
    const SW = ctx.stage.clientWidth || innerWidth, [name, bg, things] = scenes[r], changed = new Set(sample(range(0, things.length - 1), k)), swaps = sample(SWAPS, k), wide = SW > innerHeight;
    const S = Math.round(Math.max(150, Math.min(wide ? (SW - 96) / 2 : SW - 36, wide ? innerHeight - 290 : (innerHeight - 350) / 2, 400)));
    let left = k, si = 0;
    const count = el("div", "spleft"), wrap = el("div", "spwrap");
    const show = () => count.textContent = many("⭕", k - left) + many("⚪", left);
    const panels = [0, 1].map(side => {
      const p = el("div", "scpanel");
      p.style.cssText = `width:${S}px;height:${S}px;font-size:${S}px;background:${bg}`;
      things.forEach(([e, x, y, f], i) => {
        const b = btn("scthing", side && changed.has(i) ? swaps[si++] : e, ev => {
          ev.stopPropagation();
          const both = panels.map(q => q.children[i]);
          if (both[0].classList.contains("found")) return;
          if (!changed.has(i)) return wrong(p);
          both.forEach(q => q.classList.add("found")); sfx.good(); left--; show();
          if (!left) { r++; say("You found them all!"); ctx.later(round, 1900); }
        }, "Picture");
        b.style.cssText = `left:${x}%;top:${y}%;font-size:${f}em`;
        p.append(b);
      });
      p.addEventListener("click", () => wrong(p));
      return p;
    });
    wrap.append(...panels); show();
    ctx.stage.replaceChildren(wrap, count);
    ctx.prompt(`Two pictures of the ${name}. Tap the ${k} things that are different.`);
  })();
}

/* ---------- onto the shelves ---------- */
AREAS.lab = ["🧪 Experiments", "#0f9bb5"];
HOME_IDEAS.lab = "Guess first, then test: does it roll farther, melt faster, sink or float?";
addTo(6,
  A("lab", "🛝", "Ramp Race", raceLab, { ...RAMP, n: 3 }),
  A("lab", "🔦", "Shadow Play", shadowPlay, { n: 3 }),
  A("lab", "🪴", "Plant Test", plantTest),
  A("lab", "🧊", "Melt and Freeze", meltFreeze, { n: 4 }),
  A("lab", "🥛", "Fill It Up", fillUp, { n: 4 }),
  A("lab", "🥄", "What Dissolves?", dissolve, { n: 5 }),
  A("lab", "🎸", "Sound Strings", strings, { n: 4 }),
  A("lab", "🌷", "Thirsty Flower", rootsDrink, { n: 4, mix: 2 }),
  A("lab", "🚜", "How a Digger Works", digger, { n: 2 }),
  A("lab", "🚒", "How a Fire Truck Works", fireTruck, { n: 4 }),
  A("lab", "🍞", "From Farm to Table", withHome(ordering, "Our food starts on a farm. Plants and animals give us wheat, milk, eggs and fruit, and people turn them into the food on our table.", "Next time you eat, pick one food and work out together where it came from."), steps(FARM)));
addTo(7,
  A("lab", "🛝", "Ramp Race", raceLab, { ...RAMP, n: 5 }),
  A("lab", "⛵", "Wind Power", raceLab, { ...WIND, n: 4 }),
  A("lab", "🌧️", "Water Cycle", waterCycle),
  A("lab", "⚖️", "Lever Lift", leverLift, { n: 3 }),
  A("lab", "🏗️", "Pulley Power", pulley, { n: 3 }),
  A("lab", "⚙️", "Gears", withHome(quiz, "Gears are wheels with teeth. When one turns, it pushes the next one the opposite way. Clocks, bikes and diggers all use gears.", "Look at the chain and gear wheels on a bicycle. Turn the pedals slowly by hand and watch what moves."), { ...gearQ(5), n: 6 }),
  A("lab", "🚜", "How a Digger Works", digger, { n: 3, move: true }));
addTo(3, A("play", "🔎", "Spot the Difference: Scenes", sceneDiff, { diffs: 2, n: 3 }));
addTo(4, A("play", "🔎", "Spot the Difference: Scenes", sceneDiff, { diffs: 3, n: 3 }));
addTo(5, A("play", "🔎", "Spot the Difference: Scenes", sceneDiff, { diffs: 4, n: 3 }));
