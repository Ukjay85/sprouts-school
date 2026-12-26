"use strict";
/* Fire Truck Math: drive to each building, add or take away to move the ladder, then spray the fire out.
   The ladder really moves by whatever card is tapped, so a wrong card shows itself: too high, or not high enough.
   Nobody is ever in danger: everyone is already safe outside. */
const FT_INK = "#2b2350", ftS = (w = 4) => `stroke="${FT_INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
/* lv 0: one floor at a time. moves: how many cards a good answer needs. step: how much each floor counts. */
const FT_LV = [
  { rows: 5, step: 1, moves: 0, stops: 3 },
  { rows: 10, step: 1, moves: 1, far: 4, cards: 3, stops: 3 },
  { rows: 10, step: 1, moves: 1, far: 9, cards: 4, stops: 3 },
  { rows: 10, step: 1, moves: 2, cards: 4, stops: 3 },
  { rows: 10, step: 2, moves: 1, far: 9, cards: 4, stops: 3 },
  { rows: 10, step: 10, moves: 2, cards: 4, stops: 3 },
  { rows: 10, step: 25, moves: 2, cards: 5, stops: 3 }
];
const FT_PLACES = [["Bakery", "#ffb45e", "#e8433f"], ["Library", "#6fb1f0", "#2459ac"], ["Toy Shop", "#f791b8", "#8d5bd0"], ["Flower Shop", "#8fd07a", "#e2603a"], ["Book Shop", "#b79af0", "#22a098"], ["Shoe Shop", "#f2816e", "#2f7fe0"]];
const ftTall = P => P.rows < 6 ? 345 : 390;
const FT_BASE = [62, 460], FT_TIP = 236, FT_ZERO = 440;
const ftFlame = `<g class="ftflame"><path d="M0 19C-15 19-21 8-17-3C-15-9-10-11-10-19C-4-16-2-12-1-8C1-16 0-23 6-29C7-18 19-12 18 3C17 13 11 19 0 19Z" fill="#ff7a2b" ${ftS(3)}/><path d="M0 16C-9 16-12 9-9 2C-7-2-4-4-3-10C2-7 3-3 4 0C6-2 6-5 7-8C12-1 12 15 0 16Z" fill="#ffcb2b"/><path d="M1 15C-4 15-5 10-3 6C-1 4 0 2 1-1C5 4 7 14 1 15Z" fill="#fff6c9"/></g>`;
const ftTree = (x, s = 1, c = "#4bb05a") => `<g transform="translate(${x} 520) scale(${s})"><rect x="-8" y="-62" width="16" height="64" rx="4" fill="#9a6236" ${ftS()}/><circle cx="0" cy="-98" r="46" fill="${c}" ${ftS()}/><path d="M-26 -110Q-22 -130 -4 -132" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".4"/></g>`;
const ftHome = (x, w, h, c, r) => `<g transform="translate(${x} 520)"><path d="M0 0V${-h}H${w}V0Z" fill="${c}" ${ftS()}/><path d="M-12 ${-h}L${w / 2} ${-h - 58}L${w + 12} ${-h}Z" fill="${r}" ${ftS()}/>${[0, 1].map(i => `<rect x="${w * (.16 + i * .42)}" y="${-h + 22}" width="${w * .26}" height="34" rx="4" fill="#cfeaff" ${ftS(3)}/>`).join("")}<path d="M${w * .38} 0V-46H${w * .62}V0Z" fill="#8a4a20" ${ftS(3)}/></g>`;
function ftBuilding([name, wall, trim], P, x) {
  const H = ftTall(P) / P.rows, top = FT_ZERO - ftTall(P) - H * .55 - 6, win = (cx, cy, w, h) => `<rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" rx="4" fill="#bfe3ff" ${ftS(3)}/><path d="M${cx - w / 2 + 5} ${cy + h / 2 - 7}L${cx - w / 2 + 13} ${cy - h / 2 + 5}" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>`;
  let s = `<rect x="262" y="${top}" width="196" height="${548 - top}" fill="${wall}" ${ftS(5)}/><rect x="440" y="${top + 3}" width="15" height="${543 - top}" fill="${FT_INK}" opacity=".12"/><rect x="250" y="${top - 13}" width="220" height="18" rx="6" fill="${trim}" ${ftS(5)}/><rect x="266" y="${top + 6}" width="42" height="${FT_ZERO + H * .5 - top - 6}" fill="#fffaf0"/>`;
  range(1, P.rows).forEach(k => {
    const y = FT_ZERO - k * H; s += `<path d="M262 ${y + H / 2}H458" stroke="${FT_INK}" stroke-width="2" opacity=".28"/>` + [331, 375, 419].map(c => win(c, y, 30, Math.min(H - 11, 40))).join("");
    s += `<g class="ftnum" data-k="${k}"><rect x="267" y="${y - 15}" width="40" height="30" rx="9"/><text x="287" y="${y + 8}">${k * P.step}</text></g>`;
  });
  s += `<rect x="318" y="462" width="126" height="28" rx="7" fill="${trim}" ${ftS()}/><text class="ftsign" x="381" y="483">${name}</text><path d="M330 548V498H372V548Z" fill="#8a4a20" ${ftS()}/><circle cx="364" cy="525" r="3" fill="#ffd34d"/><rect x="382" y="498" width="58" height="32" rx="4" fill="#fff3c4" ${ftS()}/><path d="M388 524L402 504" stroke="#fff" stroke-width="5" stroke-linecap="round"/><g class="ftnum" data-k="0"><rect x="267" y="${FT_ZERO - 10}" width="40" height="30" rx="9"/><text x="287" y="${FT_ZERO + 13}">0</text></g>`;
  const cols = ["#4bb05a", "#6cc05f", "#3f9d58"], hs = ["#ffd98a", "#f7b0c8", "#a9d8f7", "#c9b5f5", "#ffb59b"], rf = ["#e2603a", "#8d5bd0", "#2f7fe0", "#22a098"];
  let d = ""; [-840, -610, -390].forEach(a => d += ftHome(a, 120 + rnd(0, 40), 90 + rnd(0, 60), pick(hs), pick(rf))); [560, 790, 1010].forEach(a => d += ftHome(a, 120 + rnd(0, 40), 90 + rnd(0, 60), pick(hs), pick(rf)));
  [-890, -660, -440, -190, -110, 510, 745, 970, 1200].forEach(a => d += ftTree(a, .75 + Math.random() * .35, pick(cols)));
  return `<g class="ftb" transform="translate(${x} 0)">${d}${s}<g class="ftfx"></g></g>`;
}
/* cards for one climb: d is how many floors to go. One of them (or two together) is just right. */
function ftCards(P, at, goal) {
  if (!P.moves) return [1, -1];
  const d = goal - at, ok = new Set(); 
  if (P.moves === 1) ok.add(d);
  else {
    const two = []; range(-9, 9).forEach(a => { const b = d - a; if (a && b && a !== b && a !== d && Math.abs(b) < 10 && at + a >= 0 && at + a <= P.rows) two.push([a, b]); });
    /* now and then the smart way is to go past and come back */
    const mix = two.filter(([a, b]) => a * b < 0 && Math.abs(a) < 8), same = two.filter(([a, b]) => a * b > 0), use = same.length && Math.random() < .6 ? same : mix.length ? mix : two;
    pick(use).forEach(v => ok.add(v));
  }
  const spare = shuffle(range(-9, 9).filter(v => v && v !== d && !ok.has(v) && Math.abs(v) <= Math.max(5, Math.abs(d) + 2)));
  /* always at least one card of the other kind, so the child has to choose add or take away */
  const signs = [...ok].map(Math.sign); if (new Set(signs).size < 2) ok.add(spare.find(v => Math.sign(v) !== signs[0]));
  /* one move: a second card of the right kind too, so its color alone does not give the answer away */
  if (P.moves === 1) { const twin = spare.find(v => Math.sign(v) === Math.sign(d) && !ok.has(v)); if (twin) ok.add(twin); }
  while (ok.size < P.cards && spare.length) ok.add(spare.pop());
  return shuffle([...ok]);
}
function fireMath(ctx, cfg) {
  const P = FT_LV[cfg.lv], H = ftTall(P) / P.rows, places = sample(FT_PLACES, P.stops), sgn = v => v > 0 ? "+" : "−";
  const total = P.stops * 2; let stop = 0, solved = 0, taps = 0, best = 0, pos = 0, at = 0, goal = 0, busy = true, run = 0;
  const scene = el("div", "ftscene", `<svg viewBox="0 0 480 600" aria-hidden="true"><defs><linearGradient id="ftsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ed0fb"/><stop offset="1" stop-color="#e4f6ff"/></linearGradient></defs>
    <rect x="-3000" y="-600" width="6500" height="1200" fill="url(#ftsky)"/><g fill="#fff" opacity=".9"><path d="M-330 110q4-30 36-26q14-30 46-14q34-8 34 26q24 4 14 22h-126q-16-4-4-8z"/><path d="M60 78q3-24 28-21q11-24 37-11q27-6 27 21q19 3 11 17h-100q-13-3-3-6z"/><path d="M600 140q4-30 36-26q14-30 46-14q34-8 34 26q24 4 14 22h-126q-16-4-4-8z"/></g>
    <path d="M-3000 470Q-2600 380 -2200 460T-1400 450T-600 440T200 450T1000 440T1800 450T3500 440V620H-3000Z" fill="#a8dd8c"/><rect x="-3000" y="518" width="6500" height="700" fill="#7cc766"/>
    <g class="ftworld">${places.map((p, i) => ftBuilding(p, P, i * 1400)).join("")}<rect x="-3000" y="546" width="9000" height="16" fill="#d9d4e4" ${ftS()}/><rect x="-3000" y="562" width="9000" height="700" fill="#625c7a"/><path d="M-3000 588H6000" stroke="#ffe48a" stroke-width="6" stroke-dasharray="40 34"/></g>
    <g class="fttruck"><g class="ftladder"></g><g transform="translate(2 416) scale(1.18)">${RIG_ART.fire[1]().replace(/<rect x="62" y="46"[\s\S]*?(?=<path d="M24 100A20)/, "")}</g><g class="ftlight"><circle cx="190" cy="456" r="20" fill="#5aa9ff"/></g><path d="M44 480V466Q44 454 62 454Q80 454 80 466V480Z" fill="#c9d2e0" ${ftS()}/><circle cx="62" cy="463" r="5" fill="${FT_INK}"/></g><g class="ftbasket"></g><g class="ftwater"></g></svg>`);
  const $ = s => scene.querySelector(s), ladder = $(".ftladder"), basket = $(".ftbasket"), water = $(".ftwater"), world = $(".ftworld"), truck = $(".fttruck");
  const info = el("div", "ftinfo"), row = el("div", "ftcards"), ctl = el("div", "ftctl"), yOf = k => FT_ZERO - k * H, bld = () => scene.querySelectorAll(".ftb")[stop], fx = () => bld().querySelector(".ftfx");
  let fires = [], start = 0, last = "";
  function drawLadder() {
    const dx = FT_TIP - FT_BASE[0], dy = yOf(pos) - FT_BASE[1], L = Math.hypot(dx, dy), a = Math.atan2(dy, dx) * 180 / Math.PI, mid = L * .56, n = Math.floor(L / 17);
    const rails = (x0, x1, w, c, in_) => `<path d="M${x0} ${-w}H${x1}M${x0} ${w}H${x1}" stroke="${FT_INK}" stroke-width="9" stroke-linecap="round"/><path d="M${x0} ${-w}H${x1}M${x0} ${w}H${x1}" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`;
    ladder.innerHTML = `<g transform="translate(${FT_BASE.join(" ")}) rotate(${a})"><path d="${range(1, n).map(i => `M${i * 17} -8V8`).join("")}" stroke="${FT_INK}" stroke-width="5"/>${rails(mid - 20, L, 6.5, "#fff")}${rails(0, mid, 9.5, "#c9d2e0")}</g>`;
    basket.innerHTML = `<g transform="translate(${FT_TIP} ${yOf(pos)})"><path d="M-15 -7H13L10 14H-12Z" fill="#ffcb2b" ${ftS()}/><path d="M-14 1H12" ${ftS(2.5)}/><path d="M2 -8L18 -12" stroke="${FT_INK}" stroke-width="10" stroke-linecap="round"/><path d="M2 -8L18 -12" stroke="#e8433f" stroke-width="4.500" stroke-linecap="round"/></g>`;
    const near = Math.round(pos); if (bld()) bld().querySelectorAll(".ftnum").forEach(g => { g.classList.toggle("here", +g.dataset.k === near); g.classList.toggle("hot", !busyDrive && +g.dataset.k === goal); });
  }
  let busyDrive = true;
  /* the ladder goes one floor at a time, with a note for each floor: higher floors, higher notes */
  function climb(to, then) {
    const from = pos, n = Math.abs(to - from), me = ++run, ms = Math.max(1, n) * (n > 5 ? 190 : 250), t0 = performance.now(); let seen = Math.round(from);
    if (!n) return void ctx.later(then, 60);
    (function tick() {
      if (!ctx.alive() || run !== me) return; const f = Math.min(1, (performance.now() - t0) / ms); pos = from + (to - from) * f;
      const k = f < 1 ? (to > from ? Math.floor(pos + .001) : Math.ceil(pos - .001)) : to; if (k !== seen) { seen = k; tone(262 * Math.pow(2, k * 12 / P.rows / 12), 0, .2, "triangle", .2); }
      drawLadder(); if (f < 1) ctx.later(tick, 16); else then();
    })();
  }
  function face() {
    info.innerHTML = `<span class="ftchip">🪜 <b>${at * P.step}</b></span><span class="ftchip hot">🔥 <b>${goal * P.step}</b></span>${last ? `<span class="fteq">${last}</span>` : P.moves === 1 ? `<span class="fteq">${at * P.step} ${goal > at ? "+" : "−"} ? = ${goal * P.step}</span>` : ""}`;
  }
  function deal() {
    const set = ftCards(P, start, goal);
    row.replaceChildren(...set.map(v => {
      const b = btn("ftcard " + (v > 0 ? "up" : "dn"), `${sgn(v)}${Math.abs(v) * P.step}`, () => {
        if (busy) return; if (at + v < 0 || at + v > P.rows) { wrong(b); return say("The ladder can't go that far."); }
        const was = at; busy = true; taps++; at += v; tries++; last = `${was * P.step} ${sgn(v)} ${Math.abs(v) * P.step} = <b>${at * P.step}</b>`; b.classList.add("sel"); face();
        if (!P.moves) say(String(at));
        climb(at, () => {
          b.classList.remove("sel"); if (at === goal) return reached();
          busy = false; if (P.moves && tries >= P.moves) { sfx.soft(); say(at > goal ? "Too high! Take some away." : "Not high enough yet. Add more."); }
        });
      }, (v > 0 ? "Add " : "Take away ") + Math.abs(v) * P.step);
      return b;
    }), ...(P.moves ? [btn("ftback", "↩️", () => { if (busy || at === start) return; busy = true; at = start; tries = 0; last = ""; face(); sfx.soft(); climb(start, () => { busy = false; }); }, "Start over")] : []));
  }
  let tries = 0;
  function newFire() {
    goal = fires[0].k; start = at; tries = 0; last = ""; best += Math.max(1, P.moves || Math.abs(goal - at)); face(); deal(); drawLadder(); busy = false;
    ctx.prompt(`The ladder is at ${at * P.step}. The fire is at ${goal * P.step}.` + (P.moves < 2 ? goal > at ? " Add to go up." : " Take away to go down." : " Use two cards."));
  }
  function reached() {
    sfx.good(); say("You reached the fire! Spray the water!"); let left = 3; const F = fires[0], g = F.g;
    const spray = () => {
      if (!left || busySpray) return; busySpray = true; left--;
      const y = yOf(at), x0 = FT_TIP + 20, d = `M${x0} ${y - 13}Q${(x0 + F.x) / 2} ${y - 34} ${F.x} ${y}`;
      water.innerHTML = `<path d="${d}" fill="none" stroke="#2f7fe0" stroke-width="13" stroke-linecap="round" opacity=".55"/><path class="ftjet" d="${d}" fill="none" stroke="#9fdcff" stroke-width="8" stroke-linecap="round"/>${range(0, 6).map(i => `<circle class="ftdrop" cx="${F.x}" cy="${y}" r="4" style="--x:${rnd(-26, 26)}px;--y:${rnd(-24, 22)}px"/>`).join("")}`;
      if (store.sound) { const o = muOut(); muHiss(ac, o, ac.currentTime, .75, .16, "bandpass", 2400, .5, .08); }
      ctx.later(() => { g.querySelector(".ftsize").style.transform = `scale(${left * .33})`; }, 250);
      ctx.later(() => {
        water.innerHTML = ""; busySpray = false; if (left) return;
        g.innerHTML = [0, 1, 2].map(i => `<circle class="ftsteam" cx="${F.x - 9 + i * 9}" cy="${y - 4}" r="8" style="--d:${i * .16}s"/>`).join("") + `<g transform="translate(${F.x} ${y + Math.min(H - 11, 40) / 2})"><path d="M-9 -3H9L7 5H-7Z" fill="#e2603a" ${ftS(2)}/><circle cx="-5" cy="-7" r="4.500" fill="#ffcb2b" ${ftS(1.6)}/><circle cx="4" cy="-8" r="4.500" fill="#f77fb0" ${ftS(1.6)}/></g>`;
        fires.shift(); solved++; ctx.pips(solved, total); sfx.good(); burst(hose);
        if (fires.length) { say("Another fire! Move the ladder again."); return void ctx.later(newFire, 2100); }
        goal = -1; say("The fires are out! Great work, firefighter!"); row.replaceChildren(); info.innerHTML = ""; drawLadder(); at = 0;
        ctx.later(() => { climb(0, () => { stop++; if (stop >= P.stops) { if (P.moves) ctx.stars(taps <= best + 1 ? 3 : taps <= best * 1.7 ? 2 : 1); return ctx.done(); } drive(); }); }, 2300);
      }, 800);
    };
    let busySpray = false; const hose = btn("ftspray", "💧", spray, "Spray the water"); row.replaceChildren(hose); g.style.cursor = "pointer"; g.addEventListener("pointerdown", spray);
  }
  function drive() {
    busyDrive = true; goal = -1; const next = bld(), low = Math.ceil(P.rows * .55);
    /* the first fire is up high and the second one is lower: first add, then take away. Now and then the other way round. */
    const flip = P.moves && stop === 1, s0 = !P.moves ? 0 : flip ? rnd(Math.max(6, low), P.rows) : rnd(1, 3), far = P.far || 9, need = P.moves === 2 ? 3 : 1;
    const hop = (from, up) => { const c = range(1, P.rows).filter(k => (up ? k - from : from - k) >= need && Math.abs(k - from) <= far); return pick(c.length ? c : range(1, P.rows).filter(k => Math.abs(k - from) >= need && Math.abs(k - from) <= far)); };
    const k1 = P.moves ? hop(s0, !flip) : rnd(3, 5), k2 = P.moves ? hop(k1, flip) : rnd(1, k1 - 1);
    fires = [k1, k2].map(k => ({ k, x: pick([331, 375, 419]) }));
    fires.forEach(f => { const g = document.createElementNS("http://www.w3.org/2000/svg", "g"); g.innerHTML = `<g transform="translate(${f.x} ${yOf(f.k) + 1}) scale(${P.rows < 6 ? 1.25 : .86})"><g class="ftsize">${ftFlame}</g></g>`; next.querySelector(".ftfx").append(g); f.g = g; });
    row.replaceChildren(btn("ftspray horn", "🚨", () => [0, 1].forEach(i => { tone(440, i * .34, .17, "triangle", .14); tone(587, i * .34 + .17, .17, "triangle", .14); }), "Siren"));
    info.innerHTML = ""; truck.classList.add("go"); basket.classList.add("go"); if (stop) { world.style.transform = `translateX(${-1400 * stop}px)`; } else { world.animate([{ transform: "translateX(900px)" }, { transform: "translateX(0)" }], { duration: 2600, easing: "cubic-bezier(.3,.1,.3,1)" }); }
    ctx.prompt(stop ? "Off to the next building!" : "Everyone is safe outside. Off we go to put out the fires!");
    range(0, 2).forEach(i => { tone(440, i * .62 + .1, .3, "triangle", .07); tone(587, i * .62 + .41, .3, "triangle", .07); });
    ctx.later(() => { truck.classList.remove("go"); basket.classList.remove("go"); row.replaceChildren(); at = s0; climb(s0, () => { busyDrive = false; newFire(); }); }, stop ? 2900 : 3600);
  }
  ctl.append(info, row); const wrap = el("div", "ftwrap"); wrap.append(scene, ctl); ctx.stage.replaceChildren(wrap); ctx.pips(0, total); drawLadder(); drive();
}
[4, 5, 6, 7, 8, 9, 10].forEach((age, i) => addTo(age, A("play", "🚒", "Fire Truck Math", fireMath, { lv: i })));
