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
    const name = names[r], parts = PUZZLES[name], board = el("div", "pzboard"), tray = el("div", "pztray"), fig = el("div", "pzfig");
    const move = { fish: "swim", sailboat: "sail", boat: "sail", truck: "drive", train: "drive", rocket: "fly", tree: "sway", flower: "sway" }[name] || "hop";
    board.classList.add("pz-" + (move === "swim" || move === "sail" ? "water" : move === "fly" ? "sky" : "land"));
    board.append(fig); if (cfg.sil) board.classList.add("sil");
    ctx.stage.replaceChildren(board, tray);
    ctx.prompt(`Build the ${name}! Drag each shape to its place.`);
    const S = board.clientWidth, k = S / 300;
    let left = parts.length;
    const slots = parts.map(p => { const s = el("div", "pzslot", pzSvg(p, true)); s.style.cssText = `left:${p.x * k}px;top:${p.y * k}px;width:${p.w * k}px;height:${p.h * k}px`; fig.append(s); return { p, s, full: false }; });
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
        hit.full = true; hit.s.innerHTML = pzSvg(hit.p); hit.s.classList.add("full", "popin"); d.remove(); sfx.pop(); left--; burst(hit.s);
        /* the finished picture comes alive: the fish swims, the boat sails, the rocket flies */
        if (!left) { r++; sfx.good(); say(`A ${name}!`); ctx.later(() => { board.classList.add("alive"); fig.classList.add("go-" + move); }, 500); ctx.later(round, 3400); }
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
        else { sfx.soft(); wrong(basket); if (got > 0) { got--; ctx.pips(got, n); } }
        return false;
      }
      if (it.y > H) { it.e.remove(); return false; }
      return true;
    });
    requestAnimationFrame(tick);
  })(0);
}

/* ---- dishes to wash: flat drawings with the same bold outline as the trucks ---- */
const DISH_SVG = b => `<svg class="rig" viewBox="0 0 240 180" fill="none" stroke="#2b2350" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${b}</svg>`;
const DISHES = {
  plate: DISH_SVG('<ellipse cx="120" cy="92" rx="100" ry="74" fill="#8fd0f7"/><ellipse cx="120" cy="92" rx="66" ry="48" fill="#d9f0ff"/><path d="M62 70Q84 44 120 40" stroke="#fff" stroke-width="7"/>'),
  bowl: DISH_SVG('<path d="M22 62H218Q214 136 150 150H90Q26 136 22 62Z" fill="#f77fb0"/><ellipse cx="120" cy="62" rx="98" ry="20" fill="#ffd3e4"/><path d="M92 152H148V164H92Z" fill="#e0568f"/><path d="M44 92Q54 124 84 136" stroke="#fff" stroke-width="7"/>'),
  mug: DISH_SVG('<path d="M166 66H190Q214 66 214 94T190 122H166" stroke-width="16" stroke="#2b2350"/><path d="M166 66H190Q214 66 214 94T190 122H166" stroke-width="7" stroke="#ffb020"/><path d="M44 36H170V132Q170 156 146 156H68Q44 156 44 132Z" fill="#ffcb2b"/><ellipse cx="107" cy="36" rx="63" ry="13" fill="#fff0b3"/><path d="M62 62V124" stroke="#fff" stroke-width="7"/>'),
  pot: DISH_SVG('<path d="M12 78H40M200 78H228" stroke-width="16"/><path d="M40 52H200V134Q200 156 178 156H62Q40 156 40 134Z" fill="#5cbdf0"/><ellipse cx="120" cy="52" rx="80" ry="15" fill="#c9e9fb"/><path d="M58 76V130" stroke="#fff" stroke-width="7"/>'),
  pan: DISH_SVG('<path d="M150 96L226 58" stroke-width="20"/><path d="M150 96L226 58" stroke="#c9853f" stroke-width="10"/><ellipse cx="92" cy="104" rx="80" ry="58" fill="#59616e"/><ellipse cx="92" cy="104" rx="58" ry="40" fill="#8f97a6"/><path d="M50 86Q66 66 92 64" stroke="#fff" stroke-width="6" opacity=".8"/>'),
  glass: DISH_SVG('<path d="M66 24H174L158 158H82Z" fill="#d9f0ff"/><path d="M72 70H168L158 158H82Z" fill="#8fd0f7" stroke="none"/><path d="M66 24H174L158 158H82Z"/><path d="M88 44L98 138" stroke="#fff" stroke-width="7"/>'),
  spoon: DISH_SVG('<path d="M70 96V164" stroke-width="18"/><path d="M70 96V164" stroke="#cfd6df" stroke-width="8"/><ellipse cx="70" cy="56" rx="30" ry="42" fill="#cfd6df"/><path d="M58 36Q54 56 60 72" stroke="#fff" stroke-width="6"/><path d="M170 92V164" stroke-width="18"/><path d="M170 92V164" stroke="#cfd6df" stroke-width="8"/><path d="M142 18V62Q142 92 170 92T198 62V18M161 18V60M179 18V60" fill="none" stroke-width="14"/><path d="M142 18V62Q142 92 170 92T198 62V18M161 18V60M179 18V60" stroke="#cfd6df" stroke-width="5"/>'),
  tray: DISH_SVG('<path d="M8 90H30M210 90H232" stroke-width="16"/><rect x="28" y="40" width="184" height="104" rx="18" fill="#b9c8dc"/><rect x="50" y="60" width="140" height="64" rx="10" fill="#e8eef6"/><path d="M62 74H110" stroke="#fff" stroke-width="7"/>')
};

/* ---- wash the muddy truck (or the dirty dishes): rub off the mess, soap it up, rinse it clean;
   dishes for older children get one more job, drying with the towel ---- */
function truckWash(ctx, cfg) {
  /* a fire truck is always one of the trucks to wash */
  const dish = cfg.dishes, list = dish ? sample(Object.keys(DISHES), cfg.n || 3) : shuffle(["fire", ...sample(cfg.pics.filter(x => x !== "fire"), (cfg.n || 3) - 1)]);
  const STEPS = dish ? [["🧽", "What a mess! Scrub the food away."], ["🧴", "Now rub on the soapy bubbles."], ["🚿", "Rinse the bubbles off with water."]]
    : [["🧽", "So muddy! Rub the mud away."], ["🧴", "Now rub on the soapy bubbles."], ["🚿", "Rinse the bubbles off with water."]];
  if (cfg.dry) STEPS.push(["🧻", "Wipe the water drops dry with the towel."]);
  let r = 0;
  (function round() {
    ctx.pips(r, list.length);
    if (r >= list.length) return ctx.done();
    const steps = el("div", "washsteps", STEPS.map(s => `<span>${s[0]}</span>`).join("")), tip = el("span", "washtip");
    const box = el("div", "wash", `<span class="veh">${dish ? DISHES[list[r]] : rig(list[r])}</span><canvas></canvas>`), cv = box.querySelector("canvas");
    box.append(tip);
    ctx.stage.replaceChildren(steps, box);
    const W = cv.width = box.clientWidth, H = cv.height = box.clientHeight, g = cv.getContext("2d", { willReadFrequently: true });
    range(0, 46).forEach(() => { g.fillStyle = pick(dish ? ["#d8402f", "#e8a21c", "#8a5f38", "#6aa53a", "#c96a2b"] : ["#7a5230", "#8a5f38", "#6b4526"]); g.beginPath(); g.arc(W * (.14 + .72 * Math.random()), H * (.2 + .62 * Math.random()), W * (dish ? .045 + .04 * Math.random() : .07 + .06 * Math.random()), 0, 7); g.fill(); });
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
      const ok = step === 1 ? cells.size >= COLS * ROWS * .8 : paint() <= base * .28;
      if (!ok) return;
      if (step !== 1) g.clearRect(0, 0, W, H);
      sfx.pop();
      if (step < STEPS.length - 1) {
        step++;
        if (step === 3) {
          /* water drops left behind for the towel */
          g.globalCompositeOperation = "source-over";
          range(0, 26).forEach(() => { const x = W * (.14 + .72 * Math.random()), y = H * (.2 + .62 * Math.random()), q = W * (.022 + .02 * Math.random()); g.beginPath(); g.moveTo(x, y - q * 1.7); g.quadraticCurveTo(x + q * 1.5, y + q * .4, x, y + q); g.quadraticCurveTo(x - q * 1.5, y + q * .4, x, y - q * 1.7); g.fillStyle = "rgba(92,189,240,.9)"; g.fill(); g.lineWidth = 2; g.strokeStyle = "#2f7fe0"; g.stroke(); });
        }
        if (step >= 2) base = paint();
        return show();
      }
      busy = true; tip.textContent = ""; steps.lastChild.className = "did"; box.classList.add("shine"); sfx.good(); say(cfg.dry ? "All clean and dry!" : "All clean and shiny!"); r++;
      ctx.later(round, 1800);
    }
    cv.onpointerdown = ev => { cv.setPointerCapture(ev.pointerId); down = at(ev); box.classList.add("rub"); rub(down, down); };
    cv.onpointermove = ev => { if (!down) return; const q = at(ev); rub(down, q); down = q; };
    cv.onpointerup = cv.onpointercancel = () => { down = null; box.classList.remove("rub"); check(); };
    show();
  })();
}

/* ---- load the truck: count out exactly the right number.
   A building site fills the screen. Tap a rock and it flies into the dump
   truck; tap it again to take it back out. The truck door shows the count. ---- */
const ROCK = k => `<svg viewBox="0 0 40 34" style="transform:scaleX(${k % 2 ? -1 : 1}) rotate(${k * 37 % 30 - 15}deg)"><path d="M6 28L2 18L9 6L22 2L34 8L38 20L32 30L14 32Z" fill="${["#9aa0a8", "#c9a27a", "#7f8fa6", "#b88a7a", "#a7adb6"][k % 5]}" stroke="#26262b" stroke-width="2" stroke-linejoin="round"/><path d="M9 6L16 14L22 2M16 14L12 24L2 18M16 14L30 16L34 8M30 16L32 30M12 24L14 32" stroke="#26262b" stroke-opacity=".28" stroke-width="1.4" fill="none"/><path d="M11 8L21 4" stroke="#fff" stroke-opacity=".65" stroke-width="2.2" stroke-linecap="round"/></svg>`;
const SITE_BG = `<svg class="sitebg" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <g fill="#fff" opacity=".9"><circle cx="60" cy="52" r="14"/><circle cx="80" cy="46" r="19"/><circle cx="102" cy="54" r="13"/><circle cx="286" cy="78" r="11"/><circle cx="302" cy="72" r="15"/><circle cx="320" cy="79" r="10"/></g>
  <path d="M0 196Q70 150 150 186T300 172T400 184V230H0Z" fill="#9fd67a"/><path d="M0 206Q90 178 190 204T400 196V230H0Z" fill="#7cc55c"/>
  <g stroke="#c9b68f" stroke-width="5" fill="none" stroke-linejoin="round" opacity=".75"><path d="M338 204V96M300 110H384M338 96L318 110M338 96L372 110"/><path d="M372 110V134" stroke-width="2"/></g>
  <rect y="216" width="400" height="84" fill="#c79a62"/><path d="M0 216H400" stroke="#a87b45" stroke-width="5"/>
  <path d="M0 262H400M0 276H400" stroke="#b58850" stroke-width="5" stroke-dasharray="14 9" opacity=".7"/>
  <g fill="#a87b45"><circle cx="34" cy="240" r="3"/><circle cx="128" cy="290" r="4"/><circle cx="226" cy="238" r="3"/><circle cx="312" cy="292" r="3"/><circle cx="372" cy="244" r="4"/></g>
  <g stroke="#26262b" stroke-width="1.6" stroke-linejoin="round"><path d="M12 238L20 208H26L34 238Z" fill="#ee8420"/><path d="M17 222H29" stroke="#fff" stroke-width="4"/><rect x="8" y="237" width="30" height="5" rx="2" fill="#ee8420"/></g>
</svg>`;
const LT_BACK = `<svg class="ltb" viewBox="0 0 300 152" aria-hidden="true"><rect x="14" y="116" width="264" height="10" fill="#3a3d46" ${RS}/><path d="M10 40H190L182 116H24Z" fill="${RC.yd}" ${RS}/><path d="M48 46L52 112M92 46L94 112M136 46L134 112" stroke="#26262b" stroke-opacity=".22" stroke-width="4" stroke-linecap="round"/></svg>`;
const LT_FRONT = `<svg class="ltf" viewBox="0 0 300 152" aria-hidden="true"><path d="M19 102H184L182 116H24Z" fill="${RC.y}" ${RS}/><path d="M24 106H180" stroke="${RC.yl}" stroke-width="3" stroke-linecap="round"/><path d="M10 40H190L182 116H24Z" fill="none" ${RS}/><path d="M188 40L202 28H216V37H204L198 44" fill="${RC.y}" ${RS}/>
  <path d="M198 124V62H240L262 90H280V124Z" fill="${RC.o}" ${RS}/>${rigGlass("M206 68H237L254 90H206Z")}${rigShine("M214 73L224 86")}<path d="M206 96H254" stroke="${RC.od}" stroke-width="2"/><rect x="272" y="96" width="9" height="10" rx="2" fill="#fff3a8" stroke="#26262b" stroke-width="1.4"/><rect x="268" y="116" width="20" height="10" rx="3" fill="#8d929c" ${RS}/><rect x="192" y="40" width="5" height="24" fill="#8d929c" stroke="#26262b" stroke-width="1.4"/>
  ${rigWheel(58, 130, 20)}${rigWheel(102, 130, 20)}${rigWheel(238, 130, 20)}</svg>`;
function loadTruck(ctx, cfg) {
  const n = cfg.n || 4;
  let r = 0, first = true;
  const site = el("div", "site", SITE_BG), sign = el("div", "lsign"), pile = el("div", "lpile"), lane = el("div", "llane");
  let press = () => {};
  site.append(sign, pile, lane, ib("▶️", "Go", () => press(), "pill go lgo"));
  ctx.stage.replaceChildren(site);
  (function round() {
    ctx.pips(r, n);
    if (r >= n) return ctx.done();
    const q = cfg.make(r), truck = el("div", "ltruck arrive", LT_BACK + '<div class="bed"></div>' + LT_FRONT + '<div class="lcount">0</div>'), bed = truck.querySelector(".bed"), count = truck.querySelector(".lcount");
    let busy = true;
    const tally = () => { const c = bed.children.length; count.textContent = c; count.classList.remove("bump"); void count.offsetWidth; count.classList.add("bump"); return c; };
    const fly = (b, to) => {
      const a = b.getBoundingClientRect(); to.append(b);
      const z = b.getBoundingClientRect(), dx = a.left - z.left, dy = a.top - z.top;
      if (b.animate) b.animate([{ transform: `translate(${dx}px,${dy}px) scale(${a.width / z.width})` }, { transform: `translate(${dx / 2}px,${Math.min(dy, 0) - 70}px) rotate(${dx < 0 ? 200 : -200}deg)`, offset: .55 }, { transform: "none" }], { duration: 430, easing: "ease-in-out" });
    };
    const rocks = range(1, cfg.pile || 10).map(k => {
      const b = btn("rock", ROCK(k), () => {
        if (busy) return;
        const into = b.parentNode === pile;
        sfx.pop(); fly(b, into ? bed : pile);
        const c = tally(); if (into) say(String(c));
      }, "Rock");
      return b;
    });
    pile.replaceChildren(...rocks);
    sign.innerHTML = `<b class="popin">${q.show}</b>`;
    press = () => {
      if (busy) return;
      const c = bed.children.length;
      if (c !== q.t) { wrong(truck); return say(c < q.t ? `That is ${c}. We need more.` : `That is ${c}. That is too many.`); }
      busy = true; sfx.good(); say(q.yes || `${q.t}!`); truck.classList.remove("arrive"); truck.classList.add("drive"); r++;
      ctx.later(round, 2100);
    };
    lane.replaceChildren(truck);
    ctx.later(() => { busy = false; }, first ? 300 : 900); first = false;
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

/* ---- washing the dishes, and putting them away ---- */
const DISH_AWAY = basket("Put the clean dishes away. Where does it go?", [["d", "🍽️", "Plates and bowls"], ["c", "🥛", "Cups"], ["s", "🥄", "Spoons and forks"]],
  [["🍽️", "plate", "d"], ["🥣", "bowl", "d"], ["🍲", "pot", "d"], ["🥛", "glass", "c"], ["☕", "mug", "c"], ["🍵", "tea cup", "c"], ["🥤", "cup", "c"], ["🥄", "spoon", "s"], ["🍴", "fork", "s"], ["🥢", "chopsticks", "s"]]);
addTo(2, A("kitchen", "🍽️", "Wash the Dishes", truckWash, { dishes: true, n: 2 }));
addTo(3, A("kitchen", "🥣", "Wash More Dishes", truckWash, { dishes: true, n: 3 }));
addTo(4, A("kitchen", "🧽", "Wash and Dry the Dishes", truckWash, { dishes: true, dry: true, n: 3 }), A("kitchen", "🥄", "Put Away the Dishes", sorting, DISH_AWAY));
addTo(5, A("kitchen", "🧽", "Wash and Dry the Dishes", truckWash, { dishes: true, dry: true, n: 4 }), A("kitchen", "🥄", "Put Away the Dishes", sorting, DISH_AWAY));

/* ---- cook on the stove: pan on the burner, turn the knob (the burner glows from black to red),
   add the ingredients, watch it cook, turn the stove off, serve ---- */
const ING = b => `<svg class="ing" viewBox="0 0 60 60" fill="none" stroke="#2b2350" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${b}</svg>`;
const INGREDIENTS = {
  egg: ING('<path d="M30 6C42 6 50 24 50 36A20 18 0 0 1 10 36C10 24 18 6 30 6Z" fill="#fff6e0"/><path d="M20 22Q22 14 28 12" stroke="#fff" stroke-width="4"/>'),
  butter: ING('<path d="M6 30L22 18H54L40 30Z" fill="#fff0a6"/><path d="M6 30H40V46H6Z" fill="#ffd84a"/><path d="M40 30L54 18V34L40 46Z" fill="#f0bd1e"/>'),
  cheese: ING('<path d="M6 40L50 14Q56 26 54 40Z" fill="#ffc531"/><path d="M6 40H54V50H6Z" fill="#f2a516"/><circle cx="40" cy="30" r="4" fill="#f2a516"/><circle cx="26" cy="36" r="2.6" fill="#f2a516"/><circle cx="46" cy="45" r="2.4" fill="#d98a0c"/>'),
  tomato: ING('<circle cx="30" cy="34" r="21" fill="#e8433f"/><path d="M30 16L24 10M30 16L38 11M30 16L30 7M30 16L20 17M30 16L41 18" stroke="#2f8f47" stroke-width="5"/><path d="M16 30Q18 22 24 20" stroke="#fff" stroke-width="4" opacity=".7"/>'),
  onion: ING('<path d="M30 12C30 12 52 22 52 38A22 16 0 0 1 8 38C8 22 30 12 30 12Z" fill="#b879d6"/><path d="M30 12V4M30 16C22 24 20 40 26 52M30 16C38 24 40 40 34 52" stroke-width="2.4"/>'),
  carrot: ING('<path d="M22 20L42 26L16 56Q8 56 8 48Z" fill="#ff8c32" transform="rotate(8 30 30)"/><path d="M34 22L38 6M36 22L48 10M38 24L54 20" stroke="#3fae58" stroke-width="5"/><path d="M22 34L28 36M17 42L22 44" stroke-width="2.4"/>'),
  mushroom: ING('<path d="M24 32H36L38 52H22Z" fill="#fff6e0"/><path d="M6 34C6 16 18 8 30 8S54 16 54 34Z" fill="#c9853f"/><circle cx="20" cy="22" r="3.4" fill="#fff6e0" stroke="none"/><circle cx="36" cy="18" r="4" fill="#fff6e0" stroke="none"/><circle cx="44" cy="27" r="2.6" fill="#fff6e0" stroke="none"/>'),
  potato: ING('<path d="M6 36C4 24 16 16 30 18S56 22 56 34S44 50 30 50S8 48 6 36Z" fill="#d9b278"/><path d="M18 28Q21 26 23 29M36 26Q39 25 40 28M28 40Q31 38 33 41M44 38Q46 36 48 39" stroke-width="2.2"/><path d="M12 30Q16 22 26 22" stroke="#fff" stroke-width="3.4" opacity=".55"/>'),
  rice: ING('<path d="M12 30C14 16 24 10 30 10S46 16 48 30Z" fill="#fff"/><path d="M6 30H54Q52 48 38 52H22Q8 48 6 30Z" fill="#5cbdf0"/><path d="M22 20L25 22M32 16L35 18M38 24L41 25M28 25L31 26" stroke-width="2"/>'),
  corn: ING('<path d="M30 4C40 4 44 20 44 34S38 54 30 54S16 48 16 34S20 4 30 4Z" fill="#ffd21f"/><path d="M23 12V46M30 8V50M37 12V46M18 22H42M17 32H43M19 42H41" stroke-width="1.6" opacity=".6"/><path d="M16 34C8 38 8 50 18 56Q26 56 30 54Q20 50 16 34ZM44 34C52 38 52 50 42 56Q34 56 30 54Q40 50 44 34Z" fill="#3fae58"/>'),
  broccoli: ING('<path d="M24 34H36L38 54H22Z" fill="#8fd36b"/><path d="M12 34A9 9 0 0 1 12 18A10 10 0 0 1 28 10A10 10 0 0 1 46 14A9 9 0 0 1 50 32A8 8 0 0 1 40 38H20A8 8 0 0 1 12 34Z" fill="#3fae58"/><path d="M22 20Q26 16 30 18M36 22Q40 20 42 24" stroke-width="2.2" opacity=".6"/>')
};
/* how each ingredient looks once it is in the pan: cracked, sliced, shredded or scooped */
const CHOPPED = {
  egg: ING('<path d="M10 32C6 20 16 10 28 12S44 8 52 20S56 40 46 48S28 54 18 50S13 42 10 32Z" fill="#fff"/><circle cx="31" cy="31" r="10" fill="#ffb81f"/><path d="M26 27Q28 24 31 24" stroke="#fff" stroke-width="2.6"/>'),
  butter: ING('<path d="M6 40C4 30 14 26 24 28S44 24 52 32S56 48 44 50S10 52 6 40Z" fill="#fff3b8" stroke-width="2.4"/><path d="M18 26L30 18H46L34 26Z" fill="#fff0a6"/><path d="M18 26H34V38H18Z" fill="#ffd84a"/><path d="M34 26L46 18V30L34 38Z" fill="#f0bd1e"/>'),
  cheese: ING('<path d="M8 20Q18 12 26 22" stroke-width="8"/><path d="M8 20Q18 12 26 22" stroke="#ffc531" stroke-width="4"/><path d="M30 12Q40 18 52 12" stroke-width="8"/><path d="M30 12Q40 18 52 12" stroke="#ffc531" stroke-width="4"/><path d="M10 38Q22 30 30 40" stroke-width="8"/><path d="M10 38Q22 30 30 40" stroke="#ffc531" stroke-width="4"/><path d="M34 30Q44 38 54 30" stroke-width="8"/><path d="M34 30Q44 38 54 30" stroke="#ffc531" stroke-width="4"/><path d="M16 52Q28 44 44 52" stroke-width="8"/><path d="M16 52Q28 44 44 52" stroke="#ffc531" stroke-width="4"/>'),
  tomato: ING('<circle cx="20" cy="20" r="12" fill="#e8433f"/><circle cx="20" cy="20" r="7.5" fill="#ff8f86" stroke-width="1.6"/><path d="M17 18v4M23 18v4" stroke="#fff3c9" stroke-width="2.2"/><circle cx="42" cy="26" r="12" fill="#e8433f"/><circle cx="42" cy="26" r="7.5" fill="#ff8f86" stroke-width="1.6"/><path d="M39 24v4M45 24v4" stroke="#fff3c9" stroke-width="2.2"/><circle cx="26" cy="44" r="12" fill="#e8433f"/><circle cx="26" cy="44" r="7.5" fill="#ff8f86" stroke-width="1.6"/><path d="M23 42v4M29 42v4" stroke="#fff3c9" stroke-width="2.2"/>'),
  onion: ING('<circle cx="20" cy="22" r="10" stroke-width="8.5"/><circle cx="20" cy="22" r="10" stroke="#d9a8ee" stroke-width="3.5"/><circle cx="40" cy="24" r="8" stroke-width="8.5"/><circle cx="40" cy="24" r="8" stroke="#d9a8ee" stroke-width="3.5"/><circle cx="30" cy="42" r="11" stroke-width="8.5"/><circle cx="30" cy="42" r="11" stroke="#d9a8ee" stroke-width="3.5"/>'),
  carrot: ING('<circle cx="18" cy="20" r="10" fill="#ff8c32"/><circle cx="18" cy="20" r="4.5" fill="#ffb469" stroke-width="1.6"/><circle cx="42" cy="20" r="10" fill="#ff8c32"/><circle cx="42" cy="20" r="4.5" fill="#ffb469" stroke-width="1.6"/><circle cx="30" cy="36" r="10" fill="#ff8c32"/><circle cx="30" cy="36" r="4.5" fill="#ffb469" stroke-width="1.6"/><circle cx="14" cy="44" r="10" fill="#ff8c32"/><circle cx="14" cy="44" r="4.5" fill="#ffb469" stroke-width="1.6"/><circle cx="46" cy="46" r="10" fill="#ff8c32"/><circle cx="46" cy="46" r="4.5" fill="#ffb469" stroke-width="1.6"/>'),
  mushroom: ING('<g transform="translate(18 22) rotate(-15)"><path d="M-4 0H4L5 11H-5Z" fill="#fff6e0"/><path d="M-12 1C-12 -8 -6 -12 0 -12S12 -8 12 1Z" fill="#e0c9a0"/></g><g transform="translate(42 22) rotate(18)"><path d="M-4 0H4L5 11H-5Z" fill="#fff6e0"/><path d="M-12 1C-12 -8 -6 -12 0 -12S12 -8 12 1Z" fill="#e0c9a0"/></g><g transform="translate(30 44) rotate(0)"><path d="M-4 0H4L5 11H-5Z" fill="#fff6e0"/><path d="M-12 1C-12 -8 -6 -12 0 -12S12 -8 12 1Z" fill="#e0c9a0"/></g>'),
  potato: ING('<rect x="10" y="10" width="16" height="16" rx="4" fill="#e6c48a" transform="rotate(10 18 18)"/><rect x="34" y="12" width="16" height="16" rx="4" fill="#e6c48a" transform="rotate(-12 42 20)"/><rect x="20" y="30" width="16" height="16" rx="4" fill="#e6c48a" transform="rotate(25 28 38)"/><rect x="40" y="36" width="16" height="16" rx="4" fill="#e6c48a" transform="rotate(5 48 44)"/><rect x="4" y="38" width="16" height="16" rx="4" fill="#e6c48a" transform="rotate(-8 12 46)"/>'),
  rice: ING('<path d="M6 44C8 26 20 16 30 16S52 26 54 44Q30 52 6 44Z" fill="#fff"/><path d="M18 30L22 32M30 24L34 26M40 32L44 33M26 38L30 39M36 42L40 42M14 40L18 41" stroke-width="2.2"/>'),
  corn: ING('<path d="M14 12C20 12 20 23 14 24C8 23 8 12 14 12Z" fill="#ffd21f" stroke-width="2.2" transform="rotate(20 14 18)"/><path d="M30 8C36 8 36 19 30 20C24 19 24 8 30 8Z" fill="#ffd21f" stroke-width="2.2" transform="rotate(-10 30 14)"/><path d="M46 14C52 14 52 25 46 26C40 25 40 14 46 14Z" fill="#ffd21f" stroke-width="2.2" transform="rotate(30 46 20)"/><path d="M20 28C26 28 26 39 20 40C14 39 14 28 20 28Z" fill="#ffd21f" stroke-width="2.2" transform="rotate(-25 20 34)"/><path d="M38 28C44 28 44 39 38 40C32 39 32 28 38 28Z" fill="#ffd21f" stroke-width="2.2" transform="rotate(10 38 34)"/><path d="M12 42C18 42 18 53 12 54C6 53 6 42 12 42Z" fill="#ffd21f" stroke-width="2.2" transform="rotate(5 12 48)"/><path d="M30 44C36 44 36 55 30 56C24 55 24 44 30 44Z" fill="#ffd21f" stroke-width="2.2" transform="rotate(-15 30 50)"/><path d="M48 42C54 42 54 53 48 54C42 53 42 42 48 42Z" fill="#ffd21f" stroke-width="2.2" transform="rotate(25 48 48)"/>'),
  broccoli: ING('<g transform="translate(18 22) scale(1.1)"><path d="M-3 4H3L4 13H-4Z" fill="#8fd36b"/><path d="M-9 4A5 5 0 0 1 -8 -5A6 6 0 0 1 0 -10A6 6 0 0 1 8 -5A5 5 0 0 1 9 4Z" fill="#3fae58"/></g><g transform="translate(42 22) scale(1.0)"><path d="M-3 4H3L4 13H-4Z" fill="#8fd36b"/><path d="M-9 4A5 5 0 0 1 -8 -5A6 6 0 0 1 0 -10A6 6 0 0 1 8 -5A5 5 0 0 1 9 4Z" fill="#3fae58"/></g><g transform="translate(30 44) scale(1.2)"><path d="M-3 4H3L4 13H-4Z" fill="#8fd36b"/><path d="M-9 4A5 5 0 0 1 -8 -5A6 6 0 0 1 0 -10A6 6 0 0 1 8 -5A5 5 0 0 1 9 4Z" fill="#3fae58"/></g>')
};
const RECIPES = [
  ["cheesy eggs", ["egg", "butter", "cheese"], 2], ["tomato eggs", ["egg", "tomato", "onion"], 2], ["veggie rice", ["rice", "carrot", "corn"], 3],
  ["mushroom rice", ["rice", "mushroom", "onion"], 3], ["fried potatoes", ["potato", "butter", "onion"], 3], ["cheesy potatoes", ["potato", "cheese", "broccoli"], 2],
  ["buttery corn", ["corn", "butter"], 1], ["warm tomato sauce", ["tomato", "onion", "carrot"], 1], ["veggie mix", ["broccoli", "carrot", "mushroom"], 3], ["butter rice", ["rice", "butter"], 1]
];
const HEAT = ["off", "low", "medium", "high"], HEAT_DOT = ["#17171c", "#7a1f1a", "#cc2b1c", "#ff4d1f"];
const PAN_SVG = '<svg viewBox="0 0 155 100"><rect x="88" y="40" width="64" height="20" rx="9" fill="#c9853f" stroke="#2b2350" stroke-width="4"/><circle cx="50" cy="50" r="46" fill="#3a3f48" stroke="#2b2350" stroke-width="4"/><circle cx="50" cy="50" r="35" fill="#6a7280"/><path d="M24 40Q32 24 50 20" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/></svg>';
const listOf = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
function stove(ctx, cfg) {
  const recs = sample(RECIPES, cfg.n); let r = 0;
  (function round() {
    ctx.pips(r, cfg.n);
    if (r >= cfg.n) return homeCard(ctx, "Heat changes food. Low heat warms it slowly. High heat cooks it fast.", "Help a grown-up cook dinner. Stir, pour and wash. A grown-up always works the stove.");
    const [name, need, target] = recs[r], want = cfg.free ? 3 : need.length;
    const card = el("div", "corder", cfg.free ? `<span>🧾</span><span class="ht">Pick ${want}</span><span class="ht">🔥 ${HEAT[target]}</span>` : `<span>🧾</span>${need.map(k => `<span>${INGREDIENTS[k]}</span>`).join("")}<span class="ht">🔥 ${HEAT[target]}</span>`);
    const top = el("div", "cstove", '<div class="cburner"></div><div class="cmeter"><b></b></div><div class="cplate"></div>');
    const pan = btn("cpan", PAN_SVG + '<span class="cfood"></span>', onPan, "Pan"), food = pan.querySelector(".cfood"), plate = top.querySelector(".cplate"), bar = top.querySelector(".cmeter b");
    const knobs = el("div", "cknobs"), knob = el("div", "cknob", "<i></i>"), shelf = el("div", "cshelf"), added = [];
    let phase = 0, lvl = 0, prog = 0, stirred = !cfg.stir, waitStir = false, nag = 0;
    top.append(pan); top.dataset.heat = 0; knobs.append(knob);
    const pills = HEAT.map((h, i) => { const b = btn("pill cheat", `<i style="background:${HEAT_DOT[i]}"></i>${h[0].toUpperCase() + h.slice(1)}`, () => setHeat(i), h); knobs.append(b); return b; });
    const mark = () => { pills.forEach((b, i) => { b.classList.toggle("picked", i === lvl); b.classList.toggle("hint", !!cfg.hint && ((phase === 1 && i === target) || (phase === 4 && i === 0))); }); knob.style.transform = `rotate(${lvl * 70 - 105}deg)`; top.dataset.heat = lvl; };
    function setHeat(i) {
      if (phase === 0) { wrong(pan); return say("Put the pan on the burner first."); }
      if (phase === 5) return;
      lvl = i; sfx.pop();
      if (phase === 1 && i === target) { phase = 2; ctx.prompt(cfg.free ? `The burner is hot. Pick ${want} things to cook.` : `Let's make ${name}. Add ${listOf(need)}.`); }
      else if (phase === 4 && i === 0) { phase = 5; plate.classList.add("show"); ctx.prompt("The stove is off. Tap the pan to serve the food."); }
      mark();
    }
    function onPan() {
      if (phase === 0) { phase = 1; pan.classList.add("on"); sfx.soft(); ctx.prompt(`Turn the knob to ${HEAT[target]}.`); return mark(); }
      if (phase === 3 && waitStir) { waitStir = false; stirred = true; sfx.pop(); pan.classList.add("stir"); ctx.later(() => pan.classList.remove("stir"), 600); return ctx.prompt("Sizzle! Watch it cook."); }
      if (phase === 5) {
        phase = 6; plate.append(...food.children); food.className = "cfood"; sfx.good(); r++;
        say(cfg.free ? "Yum! Your own recipe!" : `Yum! ${name[0].toUpperCase() + name.slice(1)}!`);
        return void ctx.later(round, 2400);
      }
      wrong(top);
    }
    function tick() {
      if (!ctx.alive() || phase !== 3) return;
      if (!waitStir) prog += lvl / target * 100 / (cfg.secs || 5000);
      if (!stirred && prog >= .5) { waitStir = true; ctx.prompt("Give it a stir! Tap the pan."); }
      food.classList.toggle("sizz", lvl > 0 && !waitStir); food.classList.toggle("cooked", prog >= .6);
      bar.style.width = Math.min(100, prog * 100) + "%";
      if (prog >= 1) { phase = 4; food.classList.remove("sizz"); sfx.good(); ctx.prompt("It is cooked! Turn the stove off."); return mark(); }
      if (lvl === 0 && Date.now() - nag > 6000) { nag = Date.now(); say("The stove is off. Turn the knob to cook."); }
      ctx.later(tick, 100);
    }
    Object.entries(INGREDIENTS).forEach(([k, pic]) => {
      const b = btn("cing", pic, () => {
        if (phase !== 2 || added.includes(k)) return void (phase === 2 || wrong(b));
        if (!cfg.free && !need.includes(k)) { wrong(b); return say("That is not in this recipe."); }
        added.push(k); b.classList.add("used"); food.append(el("span", "", CHOPPED[k])); sfx.pop();
        if (added.length === want) { phase = 3; ctx.prompt("Sizzle! Watch it cook."); tick(); }
      }, k);
      shelf.append(b);
    });
    mark();
    ctx.stage.replaceChildren(card, top, knobs, shelf);
    ctx.prompt("Put the pan on the burner. Tap the pan.");
  })();
}
const KITCHEN = [["Make a cheese sandwich. Put the steps in order.", ["🍞", "🧈", "🧀", "🥪"], ["bread", "butter", "cheese", "sandwich"]], ["Cook an egg. Put the steps in order.", ["🥚", "🍳", "🍽️", "😋"], ["egg", "cook in the pan", "put on a plate", "eat"]], ["From the field to the table. Put it in order.", ["🌾", "🥣", "🍞", "🥪"], ["wheat", "mix the dough", "bake the bread", "make a sandwich"]]];
addTo(5, A("kitchen", "🍳", "Cook on the Stove", stove, { n: 2, hint: true }), A("kitchen", "🧾", "Kitchen Steps", ordering, steps(KITCHEN)));
addTo(6, A("kitchen", "🍳", "Cook on the Stove", stove, { n: 3 }), A("kitchen", "🥘", "My Own Recipe", stove, { n: 2, free: true }), A("kitchen", "🧾", "Kitchen Steps", ordering, steps(KITCHEN)));
addTo(7, A("kitchen", "🍳", "Cook and Stir", stove, { n: 3, stir: true }), A("kitchen", "🥘", "My Own Recipe", stove, { n: 3, free: true, stir: true }));
