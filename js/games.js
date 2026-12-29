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
      d.style.width = p.w * k + "px"; d.style.height = p.h * k + "px"; if (Math.min(p.w, p.h) * k < 40) d.classList.add("thin");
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

/* the rinse sprayer and the dish towel, drawn to match the dishes */
const SPRAY_HEAD = '<path d="M30 30L50 10" stroke="#2b2350" stroke-width="13" stroke-linecap="round"/><path d="M30 30L50 10" stroke="#8f97a6" stroke-width="7" stroke-linecap="round"/><path d="M18 26L34 42L40 30L30 20Z" fill="#5cbdf0" stroke="#2b2350" stroke-width="3" stroke-linejoin="round"/><path d="M44 22l8 8" stroke="#2b2350" stroke-width="4" stroke-linecap="round"/>';
const SPRAY_ICON = `<svg viewBox="0 0 60 60" fill="none">${SPRAY_HEAD}<path d="M20 40L8 54M26 44L20 56M15 35L4 42" stroke="#3f9fe8" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="5 5"/></svg>`;
const SPRAY_TIP = `<svg viewBox="0 0 120 120" fill="none"><g transform="translate(52 0) scale(1.1)">${SPRAY_HEAD}</g><g class="jet" stroke-linecap="round"><path d="M76 40L8 114" stroke="#8fd0f7" stroke-width="9" opacity=".55"/><path d="M78 44L22 116M72 36L2 100M76 40L8 114M80 46L36 118M70 34L0 86" stroke="#3f9fe8" stroke-width="3.6" stroke-dasharray="9 9"/></g><g class="splash" stroke="#3f9fe8" stroke-width="3" stroke-linecap="round"><path d="M8 112l-7-9M12 114l2-12M16 116l10-6"/></g></svg>`;
const TOWEL_ICON = '<svg viewBox="0 0 60 60" fill="none" stroke="#2b2350" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M26 8Q30 2 34 8" stroke-width="3.4"/><path d="M12 10H48V46Q48 52 42 52H18Q12 52 12 46Z" fill="#fff"/><path d="M12 18H48M12 26H48" stroke="#22b0a8" stroke-width="5"/><path d="M12 44H48" stroke="#f77fb0" stroke-width="4"/><path d="M12 10H48V46Q48 52 42 52H18Q12 52 12 46Z"/><path d="M30 10V52" stroke-width="2" opacity=".35"/><path d="M18 52v4M24 52v4M30 52v4M36 52v4M42 52v4" stroke-width="2.4"/></svg>';

/* ---- wash the muddy truck (or the dirty dishes): rub off the mess, soap it up, rinse it clean;
   dishes for older children get one more job, drying with the towel ---- */
function truckWash(ctx, cfg) {
  /* a fire truck is always one of the trucks to wash */
  const dish = cfg.dishes, list = dish ? sample(Object.keys(DISHES), cfg.n || 3) : shuffle(["fire", ...sample(cfg.pics.filter(x => x !== "fire"), (cfg.n || 3) - 1)]);
  const STEPS = dish ? [["🧽", "What a mess! Scrub the food away."], ["🧴", "Now rub on the soapy bubbles."], [SPRAY_ICON, "Spray the bubbles off with water."]]
    : [["🧽", "So muddy! Rub the mud away."], ["🧴", "Now rub on the soapy bubbles."], [SPRAY_ICON, "Spray the bubbles off with water."]];
  if (cfg.dry) STEPS.push([TOWEL_ICON, "Wipe the water drops dry with the towel."]);
  let r = 0;
  (function round() {
    ctx.pips(r, list.length);
    if (r >= list.length) return ctx.done();
    const steps = el("div", "washsteps", STEPS.map(s => `<span>${s[0]}</span>`).join("")), tip = el("span", "washtip");
    const box = el("div", "wash", `<span class="veh">${dish ? DISHES[list[r]] : rig(list[r])}</span><canvas></canvas>`), cv = box.querySelector("canvas");
    box.append(tip);
    ctx.stage.replaceChildren(steps, box);
    const W = cv.width = box.clientWidth, H = cv.height = box.clientHeight, g = cv.getContext("2d", { willReadFrequently: true });
    if (dish) {
      /* food stuck to the dish: lumpy splats with seeds and crumbs, sauce smears and loose crumbs */
      const shade = (c, k) => "#" + [1, 3, 5].map(i => Math.max(0, Math.min(255, Math.round(parseInt(c.slice(i, i + 2), 16) * k))).toString(16).padStart(2, "0")).join("");
      const spot = () => [W * (.16 + .68 * Math.random()), H * (.22 + .58 * Math.random())];
      range(0, 5).forEach(() => { const [x, y] = spot(), c = pick(["#d8402f", "#e8a21c", "#c96a2b"]); g.strokeStyle = c; g.globalAlpha = .8; g.lineWidth = W * (.05 + .04 * Math.random()); g.lineCap = "round"; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + W * (.1 - .2 * Math.random()), y + H * (.1 - .2 * Math.random()), x + W * (.16 - .32 * Math.random()), y + H * (.12 - .24 * Math.random())); g.stroke(); g.globalAlpha = 1; });
      range(0, 30).forEach(() => {
        const [x, y] = spot(), q = W * (.04 + .035 * Math.random()), c = pick(["#d8402f", "#e8a21c", "#8a5f38", "#6aa53a", "#c96a2b"]);
        g.fillStyle = c; g.beginPath(); range(0, 5).forEach(() => { const a = Math.random() * 7, d = q * .6 * Math.random(); g.moveTo(x + d * Math.cos(a) + q * .7, y + d * Math.sin(a)); g.arc(x + d * Math.cos(a), y + d * Math.sin(a), q * (.5 + .4 * Math.random()), 0, 7); }); g.fill();
        g.fillStyle = shade(c, .68); range(0, 4).forEach(() => { g.beginPath(); g.arc(x + q * (Math.random() - .5) * 1.3, y + q * (Math.random() - .5) * 1.3, q * (.08 + .1 * Math.random()), 0, 7); g.fill(); });
        g.strokeStyle = "rgba(255,255,255,.45)"; g.lineWidth = q * .16; g.lineCap = "round"; g.beginPath(); g.arc(x - q * .15, y - q * .15, q * .55, 3.4, 4.6); g.stroke();
      });
      range(0, 70).forEach(() => { const [x, y] = spot(); g.fillStyle = pick(["#8a5f38", "#b98045", "#6b4526", "#e8c27a"]); g.beginPath(); g.arc(x, y, W * (.006 + .008 * Math.random()), 0, 7); g.fill(); });
    } else range(0, 46).forEach(() => { g.fillStyle = pick(["#7a5230", "#8a5f38", "#6b4526"]); g.beginPath(); g.arc(W * (.14 + .72 * Math.random()), H * (.2 + .62 * Math.random()), W * (.07 + .06 * Math.random()), 0, 7); g.fill(); });
    const paint = () => { const d = g.getImageData(0, 0, W, H).data; let c = 0; for (let i = 3; i < d.length; i += 64) if (d[i] > 40) c++; return c; };
    const COLS = 7, ROWS = 5, cells = new Set();
    let step = 0, base = paint(), down = null, busy = false;
    const show = () => { [...steps.children].forEach((e, i) => e.className = i === step ? "on" : i < step ? "did" : ""); tip.innerHTML = step === 2 ? SPRAY_TIP : STEPS[step][0]; tip.classList.toggle("spray", step === 2); ctx.prompt(STEPS[step][1]); };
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
  [["🍽️", "plate", "d"], ["🥣", "bowl", "d"], ["🥛", "glass", "c"], ["☕", "mug", "c"], ["🍵", "tea cup", "c"], ["🥤", "cup", "c"], ["🥄", "spoon", "s"], ["🍴", "fork", "s"], ["🥢", "chopsticks", "s"]]);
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
/* in the pan the food is loose pieces, scattered and mixed together: [how many, one piece] */
const PIECES = {
  rice: [60, () => '<ellipse rx="2.7" ry="1.25" fill="#fff" stroke-width=".8"/>'],
  egg: [12, i => `<path d="M-5.5 0C-6-4-1-6 3-4.5S7 1 4.5 4S-4.5 5-5.5 0Z" fill="${i % 3 ? "#ffd95a" : "#fff6dc"}"/><path d="M-3-1.5Q-1-3.5 2-2.5" stroke="#fff" stroke-width="1.1" opacity=".8"/>`],
  butter: [5, i => i ? '<path d="M-8 0C-9-5-2-7 3-6S10-1 7 4S-6 6-8 0Z" fill="rgba(255,232,120,.72)" stroke-width=".7"/><path d="M-4-2Q0-4 4-2" stroke="#fff" stroke-width="1.2" opacity=".8"/>' : '<rect x="-4.5" y="-3.5" width="9" height="7" rx="1.6" fill="#ffd84a"/><path d="M-3-1.5H2" stroke="#fff6c0" stroke-width="1.3"/>'],
  cheese: [14, () => '<path d="M-6 1Q0-4 6 1" stroke-width="3.8"/><path d="M-6 1Q0-4 6 1" stroke="#ffc531" stroke-width="2.1"/>'],
  tomato: [9, () => '<path d="M-6 2.5A6.2 6.2 0 0 1 6 2.5Z" fill="#e8433f"/><path d="M-3.6 1.4A3.8 3.8 0 0 1 3.6 1.4" stroke="#ff9d94" stroke-width="1.4"/><path d="M-1.4 0v1M1.4 0v1" stroke="#fff3c9" stroke-width="1"/>'],
  onion: [11, () => '<path d="M-5 2A5 5 0 0 1 5 2" stroke-width="4.2"/><path d="M-5 2A5 5 0 0 1 5 2" stroke="#ecd0f7" stroke-width="2.3"/>'],
  carrot: [10, () => '<circle r="4.7" fill="#ff8c32"/><circle r="2" fill="#ffb469" stroke-width=".8"/><path d="M-3.2-1.6Q-1.6-3.4 1-3.4" stroke="#ffd0a0" stroke-width="1"/>'],
  mushroom: [8, () => '<path d="M-2.2 0H2.2L2.8 6H-2.8Z" fill="#fff6e0"/><path d="M-6.5.5C-6.5-5-3-7 0-7S6.5-5 6.5.5Z" fill="#dcc39a"/><path d="M-4-2.5Q-2-5 1.5-5" stroke="#fff3dc" stroke-width="1.1"/>'],
  potato: [10, () => '<rect x="-4.2" y="-4.2" width="8.4" height="8.4" rx="1.6" fill="#e9c98f"/><path d="M-2.6 2.8H2.6M2.8-2V2" stroke="#b9853f" stroke-width="1.3"/>'],
  corn: [26, () => '<path d="M0-2.8C2.8-2.8 2.8 2.4 0 2.8C-2.8 2.4-2.8-2.8 0-2.8Z" fill="#ffd21f" stroke-width=".9"/>'],
  broccoli: [8, () => '<path d="M-1.6 2H1.6L2.2 7H-2.2Z" fill="#8fd36b"/><path d="M-5.6 2A3.2 3.2 0 0 1-5-3.4A3.8 3.8 0 0 1 0-6.4A3.8 3.8 0 0 1 5-3.4A3.2 3.2 0 0 1 5.6 2Z" fill="#3fae58"/><path d="M-2.5-2.5Q-1-4 1-3.5" stroke="#8fd36b" stroke-width="1"/>']
};
const scatter = g => { const q = 26 * Math.sqrt(Math.random()), a = Math.random() * 6.283; g.style.transform = `translate(${(q * Math.cos(a)).toFixed(1)}px,${(q * Math.sin(a)).toFixed(1)}px) rotate(${rnd(0, 359)}deg) scale(${(.7 + Math.random() * .25).toFixed(2)})`; };
const RECIPES = [
  ["cheesy eggs", ["egg", "butter", "cheese"], 2], ["tomato eggs", ["egg", "tomato", "onion"], 2], ["veggie rice", ["rice", "carrot", "corn"], 3],
  ["mushroom rice", ["rice", "mushroom", "onion"], 3], ["fried potatoes", ["potato", "butter", "onion"], 3], ["cheesy potatoes", ["potato", "cheese", "broccoli"], 2],
  ["buttery corn", ["corn", "butter"], 1], ["warm tomato sauce", ["tomato", "onion", "carrot"], 1], ["veggie mix", ["broccoli", "carrot", "mushroom"], 3], ["butter rice", ["rice", "butter"], 1]
];
const BIG_RECIPES = [["garden scramble", ["egg", "tomato", "onion", "mushroom"], 2], ["cheesy veggie rice", ["rice", "cheese", "broccoli", "corn"], 3], ["farm hash", ["potato", "egg", "onion", "carrot"], 3], ["harvest stir fry", ["broccoli", "carrot", "mushroom", "corn", "onion"], 3], ["veggie soup", ["potato", "carrot", "tomato", "onion", "corn"], 1], ["big breakfast", ["egg", "potato", "cheese", "tomato", "mushroom"], 2], ["golden rice", ["rice", "butter", "corn", "carrot"], 2], ["loaded potatoes", ["potato", "butter", "cheese", "broccoli", "corn"], 2]];
const HEAT = ["off", "low", "medium", "high"], HEAT_DOT = ["#17171c", "#7a1f1a", "#cc2b1c", "#ff4d1f"];
const PAN_SVG = '<svg viewBox="0 0 155 100"><rect x="88" y="40" width="64" height="20" rx="9" fill="#c9853f" stroke="#2b2350" stroke-width="4"/><circle cx="50" cy="50" r="46" fill="#3a3f48" stroke="#2b2350" stroke-width="4"/><circle cx="50" cy="50" r="35" fill="#6a7280"/><path d="M24 40Q32 24 50 20" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/></svg>';
const listOf = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
/* ---- getting food ready: chop it with a swipe, or crack the egg into a bowl. It covers the stove
   for a moment, then the pieces go in the pan ---- */
const ING_IN = k => '<g fill="none" stroke="#2b2350" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">' + INGREDIENTS[k].replace(/^<svg[^>]*>|<\/svg>$/g, "") + "</g>";
const CHOP = { tomato: "tomato", onion: "onion", carrot: "carrot", mushroom: "mushroom", potato: "potato", broccoli: "broccoli" };
const KNIFE = '<g class="knife" pointer-events="none"><g transform="rotate(180)"><path d="M9-74Q15-20 11 22H-3V-66Q0-78 9-74Z" fill="rgba(43,35,80,.2)" transform="translate(5 4)"/><path d="M5-78Q13-24 9 20H-5V-72Q-3-84 5-78Z" fill="#e8edf5" stroke="#2b2350" stroke-width="3" stroke-linejoin="round"/><path d="M-1-70V16" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M7-50Q9-20 6 14" stroke="#aeb8ca" stroke-width="2" fill="none"/><rect x="-7" y="18" width="18" height="8" rx="3" fill="#9aa3b5" stroke="#2b2350" stroke-width="2.6"/><path d="M-6 26H10L12 64Q2 72-8 64Z" fill="#b5532f" stroke="#2b2350" stroke-width="3" stroke-linejoin="round"/><circle cx="2" cy="38" r="2.4" fill="#ffe1b0"/><circle cx="2" cy="54" r="2.4" fill="#ffe1b0"/></g></g>';
const CUTBOARD = '<rect x="30" y="10" width="264" height="136" rx="18" fill="rgba(43,35,80,.22)"/><rect x="28" y="5" width="264" height="136" rx="18" fill="#e6b676" stroke="#2b2350" stroke-width="4"/><path d="M34 26Q34 12 48 11H270" stroke="#f7d7a4" stroke-width="4" fill="none" stroke-linecap="round"/><g fill="none" stroke="#c98f4c" stroke-width="2" stroke-linecap="round" opacity=".7"><path d="M44 46Q100 38 150 46T276 42M42 78Q90 86 160 78T278 82M44 112Q110 104 170 112T276 108"/><path d="M62 60Q74 54 86 60Q74 66 62 60Z"/></g><circle cx="274" cy="124" r="7" fill="#ffe2bd" stroke="#2b2350" stroke-width="3"/>';
function prepBox(top, html) { const b = el("div", "cprep popin", `<svg viewBox="0 0 320 150">${html}</svg>`); top.append(b); return b; }
function chopIt(ctx, top, k, then) {
  const X = 94, S = 2.2, W = 15, CUTS = 3; let done = 0, p = 0, from = null, moved = 0, busy = false;
  const box = prepBox(top, `<defs>${range(0, CUTS).map(i => `<clipPath id="chs${i}"><rect x="${i ? i * W : -6}" y="-6" width="${i && i < CUTS ? W : W + 6}" height="72"/></clipPath>`).join("")}</defs>${CUTBOARD}<ellipse cx="160" cy="132" rx="66" ry="7" fill="rgba(43,35,80,.18)"/><g class="slices">${range(0, CUTS).map(i => `<g class="slice"><g transform="translate(${X} 7) scale(${S})"><g clip-path="url(#chs${i})">${ING_IN(k)}</g></g></g>`).join("")}</g><g class="cuts">${range(1, CUTS).map(i => `<path class="cutln" d="M${X + i * W * S} 12V134"/>`).join("")}</g>${KNIFE}`);
  const slices = [...box.querySelectorAll(".slice")], lines = [...box.querySelectorAll(".cutln")], knife = box.querySelector(".knife");
  const at = () => X + (done + 1) * W * S;
  const show = () => {
    const push = i => (i - done / 2) * 9;
    slices.forEach((g, i) => { g.style.transform = `translate(${i <= done ? push(i) : push(done)}px, 0) rotate(0deg)`; });
    lines.forEach((l, i) => { l.classList.toggle("now", i === done); l.classList.toggle("off", i < done); l.style.transform = `translateX(${push(done)}px)`; });
    knife.style.transform = `translate(${at() + push(done)}px, ${-44 + p * 86}px)`;
  };
  function cut() {
    busy = true; p = 1; show(); from = null;
    ctx.later(() => {
      sfx.pop(); done++; p = 0; busy = false;
      if (done < CUTS) return show();
      busy = true; done = CUTS - 1; slices.forEach((g, i) => g.style.transform = `translate(${(i - 1.5) * 13}px, ${i % 2 ? 4 : -3}px)`); lines.forEach(l => l.remove()); knife.style.transform = "translate(258px, 30px)";
      ctx.later(() => {
        const [cnt, piece] = PIECES[k];
        box.querySelector(".slices").innerHTML = '<g fill="none" stroke="#2b2350" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round">' + range(1, Math.min(12, cnt + 2)).map(i => { const a = i * 2.4, q = 14 * Math.sqrt(i); return `<g transform="translate(${(150 + q * 1.5 * Math.cos(a)).toFixed(1)} ${(74 + q * Math.sin(a)).toFixed(1)}) rotate(${rnd(0, 359)}) scale(2.1)"><g class="bit">${piece(i)}</g></g>`; }).join("") + "</g>";
        sfx.good(); ctx.later(() => { box.remove(); then(); }, 900);
      }, 380);
    }, 170);
  }
  /* any swipe pushes the knife through; a plain tap makes the cut too */
  box.onpointerdown = ev => { if (busy) return; from = [ev.clientX, ev.clientY]; moved = 0; box.setPointerCapture(ev.pointerId); };
  box.onpointermove = ev => {
    if (!from || busy) return;
    const d = Math.hypot(ev.clientX - from[0], ev.clientY - from[1]); from = [ev.clientX, ev.clientY]; moved += d;
    p = Math.min(1, p + d / (box.clientHeight * .42)); show(); if (p >= 1) cut();
  };
  box.onpointerup = () => { if (from && !busy && moved < 12) cut(); from = null; };
  box.onpointercancel = () => { from = null; };
  show();
  ctx.prompt(`Chop the ${CHOP[k]}! Swipe the knife down the lines.`);
}
function crackEgg(ctx, top, then) {
  const zig = "L18 31L23 38L30 31L37 38L43 31L52 35", eggIn = ING_IN("egg"); let n = 0;
  const box = prepBox(top, `<defs><clipPath id="ega"><path d="M-6-6H66V35L52 35L43 31L37 38L30 31L23 38L18 31L-6 35Z"/></clipPath><clipPath id="egb"><path d="M-6 66H66V35L52 35L43 31L37 38L30 31L23 38L18 31L-6 35Z"/></clipPath></defs>${CUTBOARD}
    <ellipse cx="160" cy="136" rx="58" ry="7" fill="rgba(43,35,80,.2)"/><ellipse cx="160" cy="92" rx="72" ry="17" fill="#2f86c4" stroke="#2b2350" stroke-width="4"/>
    <g class="yolk"><path d="M112 92Q116 80 138 82Q160 76 182 82Q206 80 208 92Q202 103 178 101Q158 107 138 102Q114 103 112 92Z" fill="#fffaf0" stroke="#d9cdb4" stroke-width="1.6"/><ellipse cx="160" cy="90" rx="19" ry="10.5" fill="#ffb81f" stroke="#d98a0c" stroke-width="2"/><path d="M149 87Q154 82 162 82" stroke="#fff3c0" stroke-width="3.4" fill="none" stroke-linecap="round"/></g>
    <path d="M88 92Q92 136 132 140H188Q228 136 232 92Q226 109 160 109T88 92Z" fill="#5cbdf0" stroke="#2b2350" stroke-width="4" stroke-linejoin="round"/><path d="M102 112Q108 127 122 131" stroke="#d4efff" stroke-width="5" fill="none" stroke-linecap="round"/><g fill="#fff"><circle cx="146" cy="124" r="4"/><circle cx="172" cy="125" r="4"/><circle cx="198" cy="119" r="4"/></g>
    <g class="eggw"><g class="eggt"><g transform="translate(121 6) scale(1.3)"><g clip-path="url(#ega)">${eggIn}</g></g></g><g class="eggd"><g transform="translate(121 6) scale(1.3)"><g clip-path="url(#egb)">${eggIn}</g></g></g><g transform="translate(121 6) scale(1.3)"><path class="crk" pathLength="100" d="M10 35${zig.replace("L52 35", "L50 34")}" fill="none" stroke="#2b2350" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/></g></g>`);
  const egg = box.querySelector(".eggw");
  box.onpointerdown = () => {
    if (n > 2) return;
    n++; box.dataset.n = n; sfx[n < 3 ? "soft" : "pop"]();
    egg.classList.remove("hit"); void box.offsetWidth; if (n < 3) egg.classList.add("hit");
    if (n === 3) { ctx.later(() => sfx.good(), 420); ctx.later(() => { box.remove(); then(); }, 1500); }
  };
  ctx.prompt("Crack the egg! Tap it three times.");
}
const SHAKER = (cap, body, dots, l) => `<svg viewBox="0 0 44 70"><path d="M8 24H36L40 62Q40 67 35 67H9Q4 67 4 62Z" fill="#eaf6ff" stroke="#2b2350" stroke-width="3" stroke-linejoin="round"/><path d="M7 38H37L39 61Q39 65 35 65H9Q5 65 5 61Z" fill="${body}"/><path d="M8 24H36L40 62Q40 67 35 67H9Q4 67 4 62Z" fill="none" stroke="#2b2350" stroke-width="3" stroke-linejoin="round"/><path d="M7 24Q7 5 22 5T37 24Z" fill="${cap}" stroke="#2b2350" stroke-width="3" stroke-linejoin="round"/><g fill="#2b2350"><circle cx="16" cy="14" r="1.8"/><circle cx="22" cy="11" r="1.8"/><circle cx="28" cy="14" r="1.8"/><circle cx="22" cy="17" r="1.8"/></g><path d="M11 30V56" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/><text x="22" y="57" font-size="21" font-weight="800" text-anchor="middle" fill="${dots}">${l}</text></svg>`;
function stove(ctx, cfg) {
  const recs = sample(cfg.big ? BIG_RECIPES : RECIPES, cfg.n); let r = 0;
  (function round() {
    ctx.pips(r, cfg.n);
    if (r >= cfg.n) return homeCard(ctx, "Heat changes food. Low heat warms it slowly. High heat cooks it fast.", "Help a grown-up cook dinner. Stir, pour and wash. A grown-up always works the stove and the sharp knife.");
    const [name, need, target] = recs[r], want = cfg.free ? cfg.want || 3 : need.length;
    const card = el("div", "corder", cfg.free ? `<span>🧾</span><span class="ht">Pick ${want}</span><span class="ht">🔥 ${HEAT[target]}</span>` : `<span>🧾</span>${need.map(k => `<span>${INGREDIENTS[k]}</span>`).join("")}<span class="ht">🔥 ${HEAT[target]}</span>`);
    const top = el("div", "cstove", '<div class="cburner"></div><div class="cmeter"><b></b></div><div class="cplate"></div>');
    const pan = btn("cpan", PAN_SVG + '<span class="cfood"><svg class="mix" viewBox="-34 -34 68 68" fill="none" stroke="#2b2350" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round"><circle r="32" fill="rgba(255,214,110,.14)" stroke="none"/></svg></span><i class="csteam"></i><i class="csteam"></i><i class="csteam"></i>', onPan, "Pan"), food = pan.querySelector(".cfood"), plate = top.querySelector(".cplate"), bar = top.querySelector(".cmeter b"), mix = food.firstChild;
    const knobs = el("div", "cknobs"), knob = el("div", "cknob", "<i></i>"), shelf = el("div", "cshelf"), added = [];
    let phase = 0, lvl = 0, prog = 0, stirred = !cfg.stir, waitStir = false, nag = 0, prep = false;
    top.append(pan); top.dataset.heat = 0; knobs.append(knob);
    const pills = HEAT.map((h, i) => { const b = btn("pill cheat", `<i style="background:${HEAT_DOT[i]}"></i>${h[0].toUpperCase() + h.slice(1)}`, () => setHeat(i), h); knobs.append(b); return b; });
    /* in the first cooking games the pan pulses whenever it is the thing to tap */
    const tapMe = on => pan.classList.toggle("tap", !!cfg.hint && on);
    const mark = () => { pills.forEach((b, i) => { b.classList.toggle("picked", i === lvl); b.classList.toggle("hint", !!cfg.hint && ((phase === 1 && i === target) || (phase === 4 && i === 0))); }); knob.style.transform = `rotate(${lvl * 70 - 105}deg)`; top.dataset.heat = lvl; };
    function setHeat(i) {
      if (phase === 0) { wrong(pan); return say("Put the pan on the burner first."); }
      if (phase > 4 || prep) return;
      lvl = i; sfx.pop();
      if (phase === 1 && i === target) { phase = 2; ctx.prompt(cfg.free ? `The burner is hot. Pick ${want} things to cook.` : `Let's make ${name}. Add ${listOf(need)}.`); }
      else if (phase === 4 && i === 0) { phase = 4.5; season(); }
      mark();
    }
    /* the last touch: a shake of salt and a shake of pepper over the pan */
    function season() {
      let left = 2, going = false;
      const all = [["salt", SHAKER("#c3ccda", "#ffffff", "#2b2350", "S"), "#fff"], ["pepper", SHAKER("#8b93a6", "#5b4a45", "#ffffff", "P"), "#2b2350"]].map(([w, pic, col]) => {
        const b = btn("cshk " + w, pic, () => {
          if (going || b.classList.contains("used")) return;
          going = true; sfx.soft(); b.classList.add("go");
          range(0, 17).forEach(i => { const q = 27 * Math.sqrt(Math.random()), a = Math.random() * 6.283; mix.insertAdjacentHTML("beforeend", `<g class="speck" style="animation-delay:${450 + i * 45}ms"><circle cx="${(q * Math.cos(a)).toFixed(1)}" cy="${(q * Math.sin(a)).toFixed(1)}" r="${w === "salt" ? .95 : .85}" fill="${col}" stroke="${w === "salt" ? "#8d93a8" : "none"}" stroke-width=".3"/></g>`); });
          ctx.later(() => sfx.soft(), 500); ctx.later(() => sfx.soft(), 800);
          ctx.later(() => {
            b.classList.remove("go"); b.classList.add("used"); going = false;
            if (--left) return;
            phase = 5; all.forEach(x => x.remove()); plate.classList.add("show"); tapMe(true); sfx.good(); ctx.prompt("That smells good! Tap the pan to serve the food.");
          }, 1500);
        }, w);
        top.append(b); return b;
      });
      ctx.prompt("The stove is off. Now shake on some salt and pepper.");
    }
    function onPan() {
      if (phase === 0) { phase = 1; tapMe(false); pan.classList.add("on"); sfx.soft(); ctx.prompt(`Turn the knob to ${HEAT[target]}.`); return mark(); }
      if (phase === 3 && waitStir) { waitStir = false; stirred = true; tapMe(false); sfx.pop(); mix.querySelectorAll(".pw").forEach(scatter); pan.classList.add("stir"); ctx.later(() => pan.classList.remove("stir"), 600); return ctx.prompt("Sizzle! Watch it cook."); }
      if (phase === 5) {
        phase = 6; tapMe(false); plate.append(mix); food.className = "cfood"; sfx.good(); r++;
        say(cfg.free ? "Yum! Your own recipe!" : `Yum! ${name[0].toUpperCase() + name.slice(1)}!`);
        return void ctx.later(round, 2400);
      }
      wrong(top); if (phase === 4.5) say("Tap the salt and the pepper first.");
    }
    function tick() {
      if (!ctx.alive() || phase !== 3) return;
      if (!waitStir) prog += lvl / target * 100 / (cfg.secs || 5000);
      if (!stirred && !waitStir && prog >= .5) { waitStir = true; tapMe(true); sfx.soft(); ctx.prompt("Give it a stir! Tap the pan."); }
      food.classList.toggle("sizz", lvl > 0 && !waitStir); food.classList.toggle("cooked", prog >= .6);
      bar.style.width = Math.min(100, prog * 100) + "%";
      if (prog >= 1) { phase = 4; food.classList.remove("sizz"); sfx.good(); ctx.prompt("It is cooked! Turn the stove off."); return mark(); }
      if (lvl === 0 && Date.now() - nag > 6000) { nag = Date.now(); say("The stove is off. Turn the knob to cook."); }
      ctx.later(tick, 100);
    }
    Object.entries(INGREDIENTS).forEach(([k, pic]) => {
      const b = btn("cing", pic, () => {
        if (prep) return;
        if (phase !== 2 || added.includes(k)) return void (phase === 2 || wrong(b));
        if (!cfg.free && !need.includes(k)) { wrong(b); return say("That is not in this recipe."); }
        added.push(k); b.classList.add("used");
        if (k !== "egg" && !CHOP[k]) return intoPan(k);
        prep = true; sfx.pop(); shelf.classList.add("wait");
        const then = () => { prep = false; shelf.classList.remove("wait"); intoPan(k); if (phase === 2) ctx.prompt(cfg.free ? "What will you cook next?" : "What goes in next? Look at the card."); };
        if (k === "egg") crackEgg(ctx, top, then); else chopIt(ctx, top, k, then);
      }, k);
      shelf.append(b);
    });
    function intoPan(k) {
        /* drop the pieces in among what is already there, so everything ends up mixed */
        const [cnt, piece] = PIECES[k];
        range(0, cnt - 1).forEach(i => { const kids = mix.children, ref = kids[rnd(0, kids.length - 1)]; ref.insertAdjacentHTML("afterend", `<g class="pw"><g class="pc">${piece(i)}</g></g>`); scatter(ref.nextElementSibling); }); sfx.pop();
        if (added.length === want) { phase = 3; ctx.prompt("Sizzle! Watch it cook."); tick(); }
    }
    mark();
    ctx.stage.replaceChildren(card, top, knobs, shelf);
    tapMe(true);
    ctx.prompt("Put the pan on the burner. Tap the pan.");
  })();
}
const KITCHEN = [["Make a cheese sandwich. Put the steps in order.", ["🍞", "🧈", "🧀", "🥪"], ["bread", "butter", "cheese", "sandwich"]], ["Cook an egg. Put the steps in order.", ["🥚", "🍳", "🍽️", "😋"], ["egg", "cook in the pan", "put on a plate", "eat"]], ["From the field to the table. Put it in order.", ["🌾", "🥣", "🍞", "🥪"], ["wheat", "mix the dough", "bake the bread", "make a sandwich"]]];
addTo(5, A("kitchen", "🍳", "Cook on the Stove", stove, { n: 2, hint: true }), A("kitchen", "🧾", "Kitchen Steps", ordering, steps(KITCHEN)));
addTo(5, A("kitchen", "🍲", "Big Recipe", stove, { n: 1, big: true, hint: true }));
addTo(6, A("kitchen", "🍲", "Big Recipe", stove, { n: 2, big: true }));
addTo(7, A("kitchen", "🍲", "Big Recipe", stove, { n: 3, big: true, stir: true }), A("kitchen", "👩‍🍳", "My Big Recipe", stove, { n: 2, free: true, want: 5, stir: true }));
addTo(6, A("kitchen", "🍳", "Cook on the Stove", stove, { n: 3 }), A("kitchen", "🥘", "My Own Recipe", stove, { n: 2, free: true }), A("kitchen", "🧾", "Kitchen Steps", ordering, steps(KITCHEN)));
addTo(7, A("kitchen", "🍳", "Cook and Stir", stove, { n: 3, stir: true }), A("kitchen", "🥘", "My Own Recipe", stove, { n: 3, free: true, stir: true }));

/* ---- pizza builder: put the pizza together (sauce, cheese, toppings), then bake it in the oven ---- */
const PZS = "stroke-linecap='round' stroke-linejoin='round'";
const TOPS = {
  pepperoni: ["pepperoni", "<circle r='5.6' fill='#c4352b' stroke='#7d1f19' stroke-width='1'/><circle r='4.3' fill='none' stroke='#dd5a48' stroke-width='.7' stroke-dasharray='2 1.6'/><circle cx='-2' cy='-1.6' r='.8' fill='#8f231c'/><circle cx='1.9' cy='1.2' r='.9' fill='#8f231c'/><circle cx='1.4' cy='-2.6' r='.6' fill='#f0a08f'/><circle cx='-1.6' cy='2.4' r='.6' fill='#f0a08f'/>"],
  mushroom: ["mushrooms", "<path d='M-5.6 0Q-5.6-5.4 0-5.4Q5.6-5.4 5.6 0Q2.6 1.4 1.7 1.2V4.6Q0 5.8-1.7 4.6V1.2Q-2.6 1.4-5.6 0Z' fill='#efe3cf' stroke='#7a5a3c' stroke-width='1' " + PZS + "/><path d='M-3.8-.6Q0 1 3.8-.6M-2-2.6Q0-3.6 2-2.6' fill='none' stroke='#b89a78' stroke-width='.7' " + PZS + "/><path d='M-.5 2v2M.7 1.8v2' stroke='#cdb89a' stroke-width='.5'/>"],
  pepper: ["green peppers", "<path d='M-4.6-1.2Q-5-5 -1.6-4.6Q0-5.6 1.6-4.6Q5-5 4.6-1.2Q5.6 3 2 4.6Q0 3.8-2 4.6Q-5.6 3-4.6-1.2Z' fill='none' stroke='#2f8a43' stroke-width='2.6' " + PZS + "/><path d='M-4.6-1.2Q-5-5 -1.6-4.6Q0-5.6 1.6-4.6Q5-5 4.6-1.2Q5.6 3 2 4.6Q0 3.8-2 4.6Q-5.6 3-4.6-1.2Z' fill='none' stroke='#6fce6a' stroke-width='1' " + PZS + "/>"],
  olive: ["olives", "<circle r='3.9' fill='#2b2350' stroke='#15102e' stroke-width='.8'/><circle r='1.6' fill='#f3d98a' stroke='#15102e' stroke-width='.6'/><path d='M-2.6-1.6Q-1.6-3 0-3' fill='none' stroke='#6f68a8' stroke-width='.8' " + PZS + "/>"],
  tomato: ["tomatoes", "<circle r='5.4' fill='#ee5a4a' stroke='#a82c22' stroke-width='1'/><circle r='3.9' fill='#f47c66'/><path d='M0-3.6V3.6M-3.2-1.8L3.2 1.8M-3.2 1.8L3.2-1.8' stroke='#ee5a4a' stroke-width='1.1'/><g fill='#ffe7a3'><ellipse cx='-1.7' cy='-2.3' rx='.5' ry='.8'/><ellipse cx='1.7' cy='-2.3' rx='.5' ry='.8'/><ellipse cx='-2.8' cy='0' rx='.5' ry='.8'/><ellipse cx='2.8' cy='0' rx='.5' ry='.8'/><ellipse cx='-1.7' cy='2.3' rx='.5' ry='.8'/><ellipse cx='1.7' cy='2.3' rx='.5' ry='.8'/></g>"],
  onion: ["onions", "<circle r='5' fill='none' stroke='#8a4fb8' stroke-width='1.5'/><circle r='3.4' fill='none' stroke='#d9b8ee' stroke-width='1.3'/><circle r='1.8' fill='none' stroke='#8a4fb8' stroke-width='1'/>"],
  corn: ["corn", "<g fill='#ffd21f' stroke='#b98a10' stroke-width='.7'><rect x='-4.6' y='-3.6' width='3.6' height='3.4' rx='1.2'/><rect x='.6' y='-4.4' width='3.6' height='3.4' rx='1.2'/><rect x='-1.8' y='.8' width='3.6' height='3.4' rx='1.2'/></g><path d='M-3.8-2.6h1.4M1.4-3.4h1.4M-1 1.8h1.4' stroke='#fff3b0' stroke-width='.7' " + PZS + "/>"],
  pineapple: ["pineapple", "<path d='M-5 3.4Q0-7.4 5 3.4Q0 5.4-5 3.4Z' fill='#ffd84a' stroke='#b98a10' stroke-width='1' " + PZS + "/><path d='M-2.4 2.6L0-2.8L2.4 2.6M-3.6 1.2H3.6' fill='none' stroke='#e6ac1c' stroke-width='.7' " + PZS + "/>"],
  basil: ["basil", "<path d='M-5.6 2.6Q-3-5.6 5.6-3.4Q4 4.8-5.6 2.6Z' fill='#3f9a4a' stroke='#226b30' stroke-width='1' " + PZS + "/><path d='M-4.4 2Q0-.6 4.6-2.8M-1.6.6L-1.2-2.4M1 -.6L1.8 1.8' fill='none' stroke='#8fd68a' stroke-width='.7' " + PZS + "/>"],
};
const TOP_KEYS = Object.keys(TOPS), topIcon = k => `<svg class="ing" viewBox="-7.5 -7.5 15 15">${TOPS[k][1]}</svg>`;
const PIZZA_SVG = () => `<svg viewBox="-50 -50 100 100"><defs><clipPath id="pzclip"><circle r="39"/></clipPath></defs>
<ellipse cx="1" cy="3" rx="47" ry="46" fill="rgba(43,35,80,.18)"/>
<circle r="46" fill="#e9b872" stroke="#2b2350" stroke-width="3"/><circle r="40" fill="#f6dba6"/>
<g fill="none" stroke="#c98f48" stroke-width="1.4" ${PZS} opacity=".8">${range(0, 13).map(i => { const a = i * .449 + Math.random() * .2, q = 43; return `<path d="M${(q * Math.cos(a)).toFixed(1)} ${(q * Math.sin(a)).toFixed(1)}q${(2 * Math.cos(a + 1.5)).toFixed(1)} ${(2 * Math.sin(a + 1.5)).toFixed(1)} ${(3.4 * Math.cos(a + 1.57)).toFixed(1)} ${(3.4 * Math.sin(a + 1.57)).toFixed(1)}"/>`; }).join("")}</g>
<g fill="#f4cf94">${range(0, 8).map(i => { const a = i * .7 + .3; return `<circle cx="${(43 * Math.cos(a)).toFixed(1)}" cy="${(43 * Math.sin(a)).toFixed(1)}" r="${(1.2 + Math.random()).toFixed(1)}"/>`; }).join("")}</g>
<g class="bub" fill="#a8672c" opacity="0">${range(0, 9).map(i => { const a = i * .7 + .1; return `<ellipse cx="${(43.4 * Math.cos(a)).toFixed(1)}" cy="${(43.4 * Math.sin(a)).toFixed(1)}" rx="${(1.6 + Math.random() * 1.6).toFixed(1)}" ry="1.5"/>`; }).join("")}</g>
<g clip-path="url(#pzclip)"><g class="sauce"></g><g class="cheese"></g></g><g class="tops"></g></svg>`;
const PIZZA_NAMES = [["mushroom", "olive"], ["pepperoni", "mushroom"], ["tomato", "basil"], ["pepper", "onion"], ["corn", "pepper"], ["pineapple", "tomato"], ["pepperoni", "olive", "pepper"], ["mushroom", "onion", "tomato"], ["corn", "basil", "olive"], ["tomato", "mushroom", "pepper"]];
function pizza(ctx, cfg) {
  let r = 0;
  (function round() {
    ctx.pips(r, cfg.n);
    if (r >= cfg.n) return homeCard(ctx, "A recipe has steps in order. First you build the pizza. Then the hot oven bakes it.", "Make little pizzas together on bread or flatbread. A grown-up always works the oven.");
    const need = cfg.free ? [] : pick(PIZZA_NAMES.filter(p => p.length === (cfg.tops || 2))), cnt = {}, got = {};
    need.forEach(k => { cnt[k] = cfg.count ? rnd(cfg.count[0], cfg.count[1]) : 0; got[k] = 0; });
    const card = el("div", "corder", cfg.free ? '<span>🧾</span><span class="ht">Your own pizza</span>' : "<span>🧾</span>" + need.map(k => `<span class="pzneed" data-k="${k}">${topIcon(k)}${cfg.count ? `<b>${cnt[k]}</b>` : ""}</span>`).join(""));
    const row = el("div", "pzrow"), board = el("div", "pizb"), pz = el("div", "pz", PIZZA_SVG() + "<i class='csteam'></i><i class='csteam'></i><i class='csteam'></i>");
    const oven = el("div", "oven"), win = btn("owin", "<i></i>", tapOven, "Oven"), knob = btn("oknob", "<i></i>", tapKnob, "Oven knob"), bar = el("div", "pzbar", "<b></b>");
    const shelf = el("div", "cshelf pzshelf"), svg = pz.querySelector("svg"), sauce = svg.querySelector(".sauce"), cheese = svg.querySelector(".cheese"), tops = svg.querySelector(".tops");
    const NS = "http://www.w3.org/2000/svg", add = (g, html) => { const n = document.createElementNS(NS, "g"); n.innerHTML = html; g.append(n); return n; };
    let phase = -1, cells = new Set(), down = false, placed = [], busy = false;
    const CELLS = []; for (let x = -35; x <= 35; x += 10) for (let y = -35; y <= 35; y += 10) if (Math.hypot(x, y) < 37) CELLS.push(x + "," + y);
    board.append(pz); oven.append(knob, win, bar); row.append(board, oven);
    function rub(ev) {
      if (!down || phase > 1) return;
      if (phase < 0) return rollOut(ev);
      const b = svg.getBoundingClientRect(), x = (ev.clientX - b.left) / b.width * 100 - 50, y = (ev.clientY - b.top) / b.height * 100 - 50;
      if (Math.hypot(x, y) > 42) return;
      if (phase === 0) spoon.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`), spoon.classList.remove("idle");
      if (phase === 0) add(sauce, `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rnd(8, 11)}" fill="#d8402f"/><circle cx="${(x + rnd(-5, 5)).toFixed(1)}" cy="${(y + rnd(-5, 5)).toFixed(1)}" r="1" fill="#a82c22"/><path d="M${(x - 5).toFixed(1)} ${(y - 2).toFixed(1)}q5-4 9 0" fill="none" stroke="#ee6a55" stroke-width="1.2" ${PZS}/>`);
      else add(cheese, range(0, 3).map(() => `<rect x="${(x + rnd(-8, 8)).toFixed(1)}" y="${(y + rnd(-8, 8)).toFixed(1)}" width="${rnd(6, 10)}" height="2.2" rx="1.1" fill="${pick(["#ffe08a", "#ffd766", "#fff0b8"])}" stroke="#d9a528" stroke-width=".5" transform="rotate(${rnd(0, 179)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`).join(""));
      cells.add((Math.round((x + 35) / 10) * 10 - 35) + "," + (Math.round((y + 35) / 10) * 10 - 35));
      if (CELLS.filter(c => cells.has(c)).length < CELLS.length * .8) return;
      down = false; cells = new Set(); sfx.good();
      if (phase === 0) {
        sauce.insertAdjacentHTML("afterbegin", '<circle r="38" fill="#d8402f"/>');
        add(sauce, `<path d="M-26 0q8-22 26-18q20 4 14 22q-6 14-22 8q-10-6-2-14" fill="none" stroke="#b8301f" stroke-width="1.6" opacity=".6" ${PZS}/>` + range(0, 16).map(() => { const a = Math.random() * 6.3, q = 34 * Math.sqrt(Math.random()); return `<circle cx="${(q * Math.cos(a)).toFixed(1)}" cy="${(q * Math.sin(a)).toFixed(1)}" r=".9" fill="${pick(["#a82c22", "#3f9a4a", "#f2836e"])}"/>`; }).join(""));
        spoon.remove(); phase = 1; return ctx.prompt("Now sprinkle the cheese. Rub the pizza.");
      }
      cheese.insertAdjacentHTML("afterbegin", '<circle class="melt" r="36.5" fill="#ffe59a" opacity=".55"/>');
      add(cheese, `<g class="gold" opacity="0">${range(0, 13).map(() => { const a = Math.random() * 6.3, q = 32 * Math.sqrt(Math.random()); return `<ellipse cx="${(q * Math.cos(a)).toFixed(1)}" cy="${(q * Math.sin(a)).toFixed(1)}" rx="${rnd(2, 4)}" ry="${rnd(2, 3)}" fill="#cb7a1d" opacity=".72"/>`; }).join("")}</g>`);
      phase = 2; shelf.classList.remove("wait");
      ctx.prompt(cfg.free ? "Pick your toppings. Then turn the oven on." : cfg.count ? "Put on the toppings from the card. Count them out!" : "Put on the toppings from the card.");
    }
    /* first the dough: a ball that the rolling pin makes flat and wide. For the little ones any rubbing
       works; from age 5 it has to be rolled both ways to come out round. */
    const little = ctx.age <= 4, wide = [.4, .4]; let was = null, lean = 0, turned = false, spoon = null;
    const DOUGH = "M-3-46C14-49 34-38 42-22C50-5 47 18 34 32C20 47-8 49-24 40C-41 30-49 8-45-11C-41-31-22-44-3-46Z";
    const roller = add(svg, `<g fill="#fff" opacity=".85">${range(0, 25).map(i => { const a = i * 2.4, q = 20 + 27 * Math.random(); return `<circle cx="${(q * Math.cos(a)).toFixed(1)}" cy="${(q * Math.sin(a)).toFixed(1)}" r="${(.5 + Math.random()).toFixed(1)}"/>`; }).join("")}</g><circle class="ring" r="45" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="5 4"/><g class="dob"><path d="${DOUGH}" fill="rgba(43,35,80,.2)" transform="translate(2 4)"/><path d="${DOUGH}" fill="#f6dba6" stroke="#2b2350" stroke-width="3" vector-effect="non-scaling-stroke" class="dedge"/><path d="M-40 12C-34 34-8 44 18 36C32 30 40 16 41 2C34 22 14 30-6 29C-22 28-34 22-40 12Z" fill="#e3b873" opacity=".75" class="dshade"/><path d="M-32-14Q-24-34-4-37" fill="none" stroke="#fff6dc" stroke-width="7" stroke-linecap="round" class="dshade"/><g fill="none" stroke="#d9ab64" stroke-width="1.6" stroke-linecap="round" opacity=".8"><path d="M-18-4Q-12-8-7-4M10 12Q16 8 20 13M6-20Q11-23 15-19M-14 18Q-9 15-5 19"/></g></g><g class="pin"><g class="pinr"><rect x="-32" y="-3" width="68" height="16" rx="8" fill="rgba(43,35,80,.2)"/><rect x="-47" y="-3.6" width="94" height="7.200" rx="3.600" fill="#b5532f" stroke="#2b2350" stroke-width="2"/><rect x="-33" y="-8.500" width="66" height="17" rx="6" fill="#d9995a" stroke="#2b2350" stroke-width="2.4"/><path d="M-27-4.500H26" stroke="#f7d3a0" stroke-width="3" stroke-linecap="round"/><path d="M-26 1Q-8-1 6 1.500T27 1M-20 5Q0 3.500 22 5" fill="none" stroke="#b0733a" stroke-width="1.200" stroke-linecap="round"/></g></g>`);
    roller.setAttribute("class", "rollg"); pz.classList.add("rolling");
    const dob = roller.querySelector(".dob"), pin = roller.querySelector(".pin"), pinr = roller.querySelector(".pinr");
    const flat = () => { dob.setAttribute("transform", `scale(${wide[0].toFixed(3)} ${wide[1].toFixed(3)})`); roller.style.setProperty("--ball", Math.max(0, 1 - (Math.min(...wide) - .4) / .6)); };
    flat();
    function rollOut(ev) {
      const p = spot(ev), q = was || p, dx = Math.abs(p[0] - q[0]), dy = Math.abs(p[1] - q[1]), d = Math.hypot(dx, dy); was = p;
      lean = lean * .8 + (dy - dx) * .2; if (Math.abs(lean) > .15) pinr.style.transform = `rotate(${lean > 0 ? 0 : 90}deg)`;
      const lim = v => Math.max(-44, Math.min(44, v)); pin.setAttribute("transform", `translate(${lim(p[0]).toFixed(1)} ${lim(p[1]).toFixed(1)})`);
      if (little) { const g = d * .0026 + (d ? 0 : .06); wide[0] = Math.min(1, wide[0] + g); wide[1] = Math.min(1, wide[1] + g); }
      else { wide[0] = Math.min(1, wide[0] + dx * .003); wide[1] = Math.min(1, wide[1] + dy * .003); }
      flat();
      if (!little && !turned && Math.max(...wide) === 1 && Math.min(...wide) < .8) { turned = true; say(wide[1] === 1 ? "Now roll it side to side." : "Now roll it up and down."); }
      if (Math.min(...wide) < 1) return;
      phase = 0; down = false; sfx.good(); burst(pz); pz.classList.remove("rolling"); roller.remove();
      sauce.innerHTML = '<circle r="13" fill="#d8402f"/><circle cx="7" cy="6" r="7" fill="#d8402f"/><path d="M-7-4Q-1-10 6-6" fill="none" stroke="#ee6a55" stroke-width="2" stroke-linecap="round"/>';
      spoon = add(svg, '<g class="spin"><path d="M5-5L36-38" stroke="rgba(43,35,80,.2)" stroke-width="8" stroke-linecap="round" transform="translate(2 3)"/><path d="M5-5L36-38" stroke="#2b2350" stroke-width="9" stroke-linecap="round"/><path d="M5-5L36-38" stroke="#d9995a" stroke-width="5" stroke-linecap="round"/><path d="M10-12L34-37" stroke="#f7d3a0" stroke-width="1.500" stroke-linecap="round"/><ellipse rx="12" ry="9" transform="rotate(-46)" fill="#d9995a" stroke="#2b2350" stroke-width="2.200"/><ellipse rx="8.500" ry="5.800" transform="rotate(-46)" fill="#d8402f"/><path d="M-5 1Q-3-4 2-5" fill="none" stroke="#ff9d86" stroke-width="1.800" stroke-linecap="round"/></g>');
      spoon.setAttribute("class", "spoon idle"); spoon.style.pointerEvents = "none";
      ctx.prompt("Now spread the tomato sauce with the spoon.");
    }
    svg.onpointerdown = ev => { was = null; if (phase < 2) { down = true; svg.setPointerCapture(ev.pointerId); rub(ev); } else if (phase === 4) slideIn(); else if (phase === 6) tapOven(); else if (phase === 7 && glide) { svg.setPointerCapture(ev.pointerId); glide.down(ev); } else if (phase === 7) { cutFrom = spot(ev); svg.setPointerCapture(ev.pointerId); roll(ev); } };
    svg.onpointermove = ev => { rub(ev); if (glide) glide.move(ev); else roll(ev); }; svg.onpointerup = svg.onpointercancel = ev => { down = false; cutFrom = null; if (glide) glide.up(ev); };
    /* the last step: roll the pizza wheel across to cut the slices */
    let cutFrom = null, wheel = null, guides = [], slices = 4, glide = null;
    const spot = ev => { const b = svg.getBoundingClientRect(); return [(ev.clientX - b.left) / b.width * 100 - 50, (ev.clientY - b.top) / b.height * 100 - 50]; };
    const ends = a => { const q = a * Math.PI / 180, x = 41 * Math.cos(q), y = 41 * Math.sin(q); return `x1="${(-x).toFixed(1)}" y1="${(-y).toFixed(1)}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"`; };
    function startCut() {
      slices = cfg.slices || (ctx.age <= 4 ? 4 : pick(ctx.age === 5 ? [2, 4] : [2, 4, 8]));
      const nc = slices / 2, top = add(svg, "");
      guides = range(0, nc - 1).map(i => { const a = 90 + i * 180 / nc, n = add(top, `<line ${ends(a)} stroke="#fff" stroke-width="1.6" stroke-dasharray="4 3" stroke-linecap="round" opacity=".9"/>`); return { a, n, cut: false }; });
      wheel = add(svg, `<g class="pzwheel"><rect x="-3" y="5" width="6" height="17" rx="3" fill="#c9793a" stroke="#2b2350" stroke-width="1.4"/><rect x="-2" y="1" width="4" height="7" fill="#9aa3b5" stroke="#2b2350" stroke-width="1.2"/><circle r="7" fill="#e3e8f2" stroke="#2b2350" stroke-width="1.6"/><circle r="4.6" fill="none" stroke="#b6bfd0" stroke-width="1"/><circle r="1.6" fill="#2b2350"/></g>`);
      wheel.setAttribute("transform", "translate(0 -41) rotate(180)"); wheel.style.pointerEvents = "none";
      const words = { 2: "two", 4: "four", 8: "eight" };
      if (ctx.age <= 4) glide = easyCut();
      ctx.prompt(ctx.age <= 4 ? "Now cut the pizza. Roll the wheel across it." : `Now cut it into ${words[slices]} slices. Roll the wheel along the ${nc > 1 ? "lines" : "line"}.`);
    }
    /* For little hands the wheel rides along the dotted line by itself. Any rubbing moves it forward,
       it glides instead of jumping, wobbles do not turn it, and letting go never loses the cut so far. */
    function easyCut() {
      const R = 41, fingers = new Map(); let i = 0, dir = 1, at = 0, goal = 0, hop = 0, from = [0, -R, 180], last = 0;
      const line = () => { const q = guides[i].a * Math.PI / 180; return [Math.cos(q) * dir, Math.sin(q) * dir]; };
      const spotAt = t => { const [x, y] = line(); return [x * R * (2 * t - 1), y * R * (2 * t - 1), Math.atan2(y, x) * 180 / Math.PI + 90]; };
      let now = spotAt(0);
      const push = d => { goal = Math.min(1, goal + d); if (goal > .84) goal = 1; };
      const begin = () => { from = now; hop = 0; at = goal = 0; guides.forEach((g, j) => g.n.classList.toggle("pznow", j === i)); };
      const cutTo = t => { const [x, y] = line(), a = `x1="${(-x * R).toFixed(1)}" y1="${(-y * R).toFixed(1)}" x2="${(x * R * (2 * t - 1)).toFixed(1)}" y2="${(y * R * (2 * t - 1)).toFixed(1)}" stroke-linecap="round"`; guides[i].mark.innerHTML = t > .01 ? `<line ${a} stroke="#5a3414" stroke-width="3.2"/><line ${a} stroke="#f6e3b8" stroke-width="1.3"/>` : ""; };
      guides.forEach(g => { g.mark = add(g.n.parentNode, ""); });
      begin();
      requestAnimationFrame(function step(ms) {
        if (!ctx.alive() || phase !== 7) return;
        const dt = Math.min(50, last ? ms - last : 16); last = ms;
        hop = Math.min(1, hop + dt / 420);
        if (hop === 1) at += (goal - at) * (1 - Math.exp(-dt / 90));
        const to = spotAt(at), e = hop * hop * (3 - 2 * hop), turn = ((to[2] - from[2]) % 360 + 540) % 360 - 180;
        now = [from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e, from[2] + turn * e];
        wheel.setAttribute("transform", `translate(${now[0].toFixed(2)} ${now[1].toFixed(2)}) rotate(${now[2].toFixed(1)}) scale(1.35)`);
        cutTo(at);
        if (at > .992) {
          cutTo(1); guides[i].cut = true; guides[i].n.innerHTML = ""; sfx.pop();
          if (i === guides.length - 1) return allCut();
          i++; dir = 1; begin();
        }
        requestAnimationFrame(step);
      });
      return {
        down(ev) {
          const p = spot(ev), [x, y] = line(); fingers.set(ev.pointerId, p);
          /* start from whichever end the finger is nearer to */
          if (goal === 0 && p[0] * x + p[1] * y > 12) { dir = -dir; from = now; hop = 0; }
          /* a plain tap rolls it a little way too */
          push(.13);
        },
        move(ev) {
          const was = fingers.get(ev.pointerId); if (!was) return;
          const p = spot(ev), [x, y] = line(), dx = p[0] - was[0], dy = p[1] - was[1], along = Math.abs(dx * x + dy * y), side = Math.abs(dy * x - dx * y);
          fingers.set(ev.pointerId, p);
          if (hop < 1) return;
          const ahead = ((p[0] * x + p[1] * y) / R + 1) / 2 - goal;
          push((along * (ahead > .06 ? 1.7 : 1) + side * .4) / (2 * R));
        },
        up(ev) { fingers.delete(ev.pointerId); }
      };
    }
    function roll(ev) {
      if (phase !== 7 || !cutFrom || !wheel) return;
      const p = spot(ev), dx = p[0] - cutFrom[0], dy = p[1] - cutFrom[1], ang = Math.atan2(dy, dx) * 180 / Math.PI;
      /* the first tiny wobble of a finger does not turn the wheel */
      const far = Math.hypot(dx, dy) > 7; if (far) wheel.turn = ang + 90;
      wheel.setAttribute("transform", `translate(${p[0].toFixed(1)} ${p[1].toFixed(1)}) rotate(${(wheel.turn ?? 180).toFixed(0)})`);
      if (Math.hypot(dx, dy) < 42) return;
      const off = g => { const d = Math.abs(((ang - g.a) % 180 + 180) % 180); return Math.min(d, 180 - d); };
      const g = guides.filter(g => !g.cut).sort((a, b) => off(a) - off(b))[0];
      cutFrom = null;
      if (!g || (ctx.age > 4 && off(g) > 30)) return;
      g.cut = true; sfx.pop();
      g.n.innerHTML = `<line ${ends(g.a)} stroke="#5a3414" stroke-width="3.2" stroke-linecap="round"/><line ${ends(g.a)} stroke="#f6e3b8" stroke-width="1.3" stroke-linecap="round"/>`;
      if (!guides.some(g => !g.cut)) allCut();
    }
    function allCut() {
      phase = 8; sfx.good(); wheel.remove();
      const frac = { 2: "Two slices! Each one is one half.", 4: "Four slices! Each one is one quarter.", 8: "Eight slices! Each one is one eighth." };
      if (ctx.age <= 4) say(cfg.free ? "Yum! Your own pizza!" : `Yum! ${listOf(need.map(k => TOPS[k][0]))} pizza!`); else ctx.prompt(frac[slices]);
      r++; ctx.later(round, 3600);
    }
    function drop(k) {
      let x, y, t = 0;
      do { const a = Math.random() * 6.3, q = 31 * Math.sqrt(Math.random()); x = q * Math.cos(a); y = q * Math.sin(a); } while (++t < 30 && placed.some(p => Math.hypot(p[0] - x, p[1] - y) < 10));
      placed.push([x, y]);
      const n = add(tops, TOPS[k][1]); n.setAttribute("class", "pztop"); n.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${rnd(0, 359)}deg)`;
    }
    const ready = () => cfg.free ? placed.length > 0 : need.every(k => cfg.count ? got[k] === cnt[k] : got[k] > 0);
    TOP_KEYS.forEach(k => shelf.append(btn("cing", topIcon(k), function () {
      if (phase !== 2 || busy) return;
      if (!cfg.free && (!need.includes(k) || (cfg.count ? got[k] >= cnt[k] : got[k] > 0))) { wrong(this); return say(need.includes(k) ? `That is enough ${TOPS[k][0]}.` : "That one is not on the card."); }
      /* your own pizza: each topping has its own limit, so plenty of one never blocks the others */
      if (cfg.free) { got[k] = (got[k] || 0) + 1; if (got[k] > 4) { this.classList.add("used"); wrong(this); return say(`That is enough ${TOPS[k][0]}.`); } }
      sfx.pop(); if (cfg.count) drop(k); else range(0, cfg.free ? 3 : 5).forEach(() => drop(k));
      if (cfg.free) return hintKnob();
      got[k]++;
      const tag = card.querySelector(`[data-k="${k}"]`); if (cfg.count) tag.querySelector("b").textContent = cnt[k] - got[k] || "✓";
      if (!cfg.count || got[k] === cnt[k]) { tag.classList.add("ok"); this.classList.add("used"); }
      if (ready()) { phase = 3; sfx.good(); hintKnob(); ctx.prompt("The pizza is ready to bake. Turn the oven on. Tap the knob."); }
    }, TOPS[k][0])));
    /* on the first pizza levels the oven knob pulses once the pizza can be baked */
    function hintKnob() { knob.classList.toggle("tap", !!cfg.hint && (phase === 3 || phase === 2 && !!cfg.free && ready())); }
    function tapKnob() {
      if (busy) return;
      if (phase === 2 && cfg.free && ready()) phase = 3;
      if (phase !== 3) { wrong(knob); return say(phase < 3 ? "Build the pizza first. Then we bake it." : ""); }
      oven.classList.add("on"); sfx.pop(); phase = 4; hintKnob(); ctx.prompt("The oven is hot. Slide the pizza in. Tap the pizza.");
    }
    function slideIn() {
      const a = pz.getBoundingClientRect(), b = win.getBoundingClientRect();
      pz.style.transform = `translate(${(b.left + b.width / 2 - a.left - a.width / 2).toFixed(0)}px,${(b.top + b.height / 2 - a.top - a.height / 2).toFixed(0)}px) scale(${(b.height * .86 / a.height).toFixed(2)})`;
      phase = 5; busy = true; sfx.soft(); ctx.prompt("Baking! Watch the cheese melt.");
      const t0 = Date.now(), secs = cfg.secs || 5000;
      (function tick() {
        if (!ctx.alive()) return;
        const p = Math.min(1, (Date.now() - t0) / secs); bar.firstChild.style.width = p * 100 + "%";
        if (p > .45) pz.classList.add("baked");
        if (p < 1) return requestAnimationFrame(tick);
        busy = false; phase = 6; sfx.good(); oven.classList.add("ding"); ctx.prompt("Ding! The pizza is baked. Tap the oven to take it out.");
      })();
    }
    function tapOven() {
      if (phase === 4) return slideIn();
      if (phase !== 6) { if (phase < 4) { wrong(win); say("Build the pizza first. Then we bake it."); } return; }
      phase = 7; pz.style.transform = ""; pz.classList.add("hot"); oven.classList.remove("on", "ding"); sfx.win ? sfx.good() : 0;
      ctx.later(startCut, 900);
    }
    shelf.classList.add("wait");
    ctx.stage.replaceChildren(card, row, shelf);
    ctx.prompt(little ? "Roll the dough flat! Rub it up and down." : "Roll the dough flat. Go up and down, and side to side.");
    /* show the first move: a hand rolls the dough until the child touches the screen */
    const demo = el("div", "pzdemo roll", "👆");
    pz.parentNode.append(demo);
    ctx.stage.addEventListener("pointerdown", () => demo.remove(), { once: true, capture: true });
  })();
}
addTo(2, A("kitchen", "🍕", "Make a Pizza", pizza, { n: 1, free: true, hint: true }));
addTo(3, A("kitchen", "🍕", "Make a Pizza", pizza, { n: 1, free: true, hint: true }));
addTo(4, A("kitchen", "🍕", "Make a Pizza", pizza, { n: 2, free: true, hint: true }));
addTo(5, A("kitchen", "🍕", "Pizza Shop", pizza, { n: 2, tops: 2, hint: true }), A("kitchen", "🧑‍🍳", "My Own Pizza", pizza, { n: 1, free: true, hint: true }));
addTo(6, A("kitchen", "🍕", "Pizza Shop", pizza, { n: 3, tops: 2, count: [2, 5] }), A("kitchen", "🧑‍🍳", "My Own Pizza", pizza, { n: 2, free: true }));
addTo(7, A("kitchen", "🍕", "Pizza Shop", pizza, { n: 3, tops: 3, count: [3, 8] }), A("kitchen", "🧑‍🍳", "My Own Pizza", pizza, { n: 2, free: true }));
