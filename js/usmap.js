/* The United States (ages 5 to 7): tap a state to hear its name, then find the states.
   Real outlines from js/usdata.js, drawn like the world map in js/world.js. */
const US_COLORS = [["#ffa24a", "#dd7a22"], ["#ff94bd", "#df6394"], ["#6cc35f", "#459a3c"], ["#ffd84d", "#e0ac1c"], ["#b79af0", "#8a68cf"], ["#f2776b", "#cb4038"]];
const US_NAMES = Object.keys(US_STATES).filter(n => n !== "District of Columbia");
/* states too small for a finger get a name tag to tap: where the tag stands */
const US_TAGS = { "Vermont": [800, 52], "New Hampshire": [846, 14], "Massachusetts": [1012, 168], "Rhode Island": [1012, 208], "Connecticut": [1012, 248], "New Jersey": [1012, 288], "Delaware": [1012, 328], "Maryland": [1012, 368] };
/* big states with shapes that are easy to know */
const US_EASY = ["Texas", "Florida", "California", "Alaska", "Hawaii", "Washington", "Maine", "Montana", "New York", "Nevada", "Arizona", "Colorado", "Michigan", "Idaho"];
const usDecor = () => {
  const o = `stroke="${AN_INK}" stroke-width="2.400" stroke-linejoin="round" stroke-linecap="round"`, at = (x, y, s, h) => `<g transform="translate(${x} ${y}) scale(${s})" ${o}>${h}</g>`;
  const mt = (x, y, s = .8) => at(x, y, s, `<path d="M-17 0L0 -26L17 0Z" fill="#9a8fb0"/><path d="M-7 -15L0 -26L7 -15L2 -12L-2 -16Z" fill="#fff"/>`);
  const pine = (x, y, s = .8) => at(x, y, s, `<path d="M0 0V-6"/><path d="M-9 -5L0 -25L9 -5Z" fill="#3a9a5b"/>`);
  const palm = (x, y, s = .8) => at(x, y, s, `<path d="M0 0Q4 -10 1 -18" fill="none" stroke-width="4"/><path d="M1 -18Q-10 -26 -14 -14Q-6 -18 1 -18Q0 -30 12 -28Q6 -22 1 -18Q14 -22 15 -11Q8 -17 1 -18Z" fill="#49b04f"/>`);
  const cactus = (x, y, s = .8) => at(x, y, s, `<path d="M-4 0V-26Q0 -32 4 -26V-14H8V-20Q11 -24 14 -20V-10Q13 -7 10 -7H4V0ZM-4 -8H-9Q-12 -8 -12 -11V-19Q-9 -23 -6 -19V-14H-4Z" fill="#4fae57"/>`);
  const corn = (x, y, s = .8) => at(x, y, s, `<path d="M0 0Q-13 -6 -12 -20Q-3 -16 0 -4Q3 -16 12 -20Q13 -6 0 0Z" fill="#5bb757"/><path d="M0 -4Q-7 -16 0 -30Q7 -16 0 -4Z" fill="#ffd84d"/>`);
  const wheat = (x, y, s = .8) => at(x, y, s, `<path d="M0 0V-14" fill="none"/><path d="M0 -8Q-9 -10 -9 -18Q-1 -17 0 -8ZM0 -8Q9 -10 9 -18Q1 -17 0 -8ZM0 -15Q-6 -22 0 -31Q6 -22 0 -15Z" fill="#f3c24a"/>`);
  return mt(290, 268, .7) + mt(352, 270, .7) + mt(262, 88, .75) + mt(352, 90, .65) + mt(188, 128, .7) + mt(276, 178, .7) + mt(330, 180, .6) + pine(104, 88, .75) + pine(168, 50, .7) + pine(70, 168, .75) + pine(142, 168, .7) + pine(504, 108, .75) + pine(918, 72, .65) + mt(70, 262, .7) + palm(116, 398, .7) + palm(800, 566, .75) + cactus(178, 414, .75) + cactus(240, 372, .65) + cactus(346, 430, .65) + cactus(446, 548, .7) + corn(520, 214, .6) + corn(604, 254, .6) + wheat(402, 336, .7) + wheat(476, 336, .7) + mt(84, 494, .7) + mt(112, 490, .6);
};
let usId = 0;
/* opts.tags: name tags for the small states (in Find the State they are plain dots, so they give nothing away) */
const usMap = (opts = {}) => {
  const id = "us" + (++usId), S = US_STATES, all = US_NAMES.map(n => S[n].d).join(""), dc = S["District of Columbia"].at;
  const wave = (x, y) => `<path d="M${x} ${y}q8 -8 16 0t16 0" fill="none" stroke="#dff5ff" stroke-width="4" stroke-linecap="round" opacity=".85"/>`;
  const tagW = n => opts.tags ? n.length * 9.200 + 20 : 34;
  const small = n => { const s = S[n], [x, y, f0, k] = n === "Hawaii" ? [262, 598, 15, 1] : s.t, f = Math.max(9, f0), w = n.split(" "); if (US_TAGS[n]) return "";
    /* two lines: cut the name the way it fits best */
    const L = k < 2 ? [n] : w.length < 3 ? w : [w.slice(0, 2).join(" "), w.slice(2).join(" ")];
    return `<g class="usname" data-l="${n}">${L.map((q, i) => `<text x="${x}" y="${(y + f * (.36 + (i - (L.length - 1) / 2) * 1.050)).toFixed(1)}" text-anchor="middle" font-size="${f}" font-weight="800">${q}</text>`).join("")}</g>`; };
  return `<svg class="wmsvg ussvg${opts.tags ? " names" : ""}" viewBox="-64 -8 1160 636"><defs><linearGradient id="${id}s" x2="0" y2="1"><stop stop-color="#58bdf0"/><stop offset="1" stop-color="#2f93d6"/></linearGradient></defs><rect x="-64" y="-8" width="1160" height="636" fill="url(#${id}s)"/>
  ${[[-44, 150], [-30, 250], [0, 360], [880, 420], [960, 470], [870, 540], [1010, 560], [600, 560], [680, 590], [540, 600], [1040, 110]].map(p => wave(...p)).join("")}
  <path d="${US_NEAR}" fill="#e9dcb6" stroke="${AN_INK}" stroke-width="2.400" stroke-opacity=".55" stroke-linejoin="round"/><path d="${US_LAKES}" fill="#4fb2ea" stroke="${AN_INK}" stroke-width="2.400" stroke-opacity=".55" stroke-linejoin="round"/>
  <g class="usland" fill="#9b8455" font-weight="800" text-anchor="middle"><text x="440" y="26" font-size="24">Canada</text><text x="284" y="508" font-size="16">Mexico</text></g>
  <path class="usbox" d="M-52 438H112L218 520H352Q362 520 362 530V608Q362 618 352 618H-42Q-52 618 -52 608Z" fill="#7fcdf5" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>
  <path d="${all}" transform="translate(0 6)" fill="#a8744c" stroke="${AN_INK}" stroke-width="3" stroke-linejoin="round" pointer-events="none"/>
  <g class="usall">${US_NAMES.map(n => { const s = S[n], c = US_COLORS[s.c]; return `<g class="uss" data-s="${n}" role="button" tabindex="0" aria-label="${opts.tags ? n : "State"}">${n === "Hawaii" ? `<rect x="${s.b[0] - 8}" y="${s.b[1] - 8}" width="${s.b[2] - s.b[0] + 16}" height="${s.b[3] - s.b[1] + 16}" fill="transparent"/>` : ""}<path class="usedge" d="${s.d}" transform="translate(0 6)" fill="${c[1]}" stroke="${AN_INK}" stroke-width="2.600" stroke-linejoin="round"/><path class="wmland" d="${s.d}" fill="${c[0]}" stroke="${AN_INK}" stroke-width="2.200" stroke-linejoin="round"/></g>`; }).join("")}</g>
  <g pointer-events="none" class="usdec">${usDecor()}</g>
  <g class="usnames" pointer-events="none">${US_NAMES.map(small).join("")}</g>
  ${Object.entries(US_TAGS).map(([n, [x, y]]) => { const [a, b] = S[n].at, w = tagW(n), c = US_COLORS[S[n].c], low = y < 100, x1 = low ? x : x - w / 2; return `<g class="ustag" data-s="${n}" role="button" tabindex="0" aria-label="${opts.tags ? n : "State"}"><path d="M${x1} ${low ? y + 16 : y}L${a} ${b}" stroke="${AN_INK}" stroke-width="2.600" stroke-linecap="round"/><circle cx="${a}" cy="${b}" r="3.600" fill="#fff" stroke="${AN_INK}" stroke-width="2.200"/><rect class="ushit" x="${x - w / 2 - 6}" y="${y - 20}" width="${w + 12}" height="40" fill="transparent"/><rect class="uspill" x="${x - w / 2}" y="${y - 16}" width="${w}" height="32" rx="16" fill="${c[0]}" stroke="${AN_INK}" stroke-width="3"/>${opts.tags ? `<text x="${x}" y="${y + 6}" text-anchor="middle" font-size="16.500" font-weight="800" fill="${AN_INK}">${n}</text>` : ""}</g>`; }).join("")}
  <path d="M${dc[0]} ${dc[1] - 7}l2 4.600 5 .5-3.800 3.300 1.200 4.900-4.400-2.600-4.400 2.600 1.200-4.900-3.800-3.300 5-.5z" fill="#fff" stroke="${AN_INK}" stroke-width="1.600" stroke-linejoin="round" pointer-events="none"/>
  <g class="usbig" pointer-events="none"></g></svg>`;
};
function usPut(ctx, opts, tap) {
  voxWarm(["Texas.", "Find Texas.", "That is Texas.", "Wyoming.", "Find Wyoming.", "That is Wyoming."]);
  const box = el("div", "wmap usmap", usMap(opts)), top = box.querySelector(".usall"), big = box.querySelector(".usbig");
  const of = n => [...box.querySelectorAll(`[data-s="${n}"]`)], at = n => of(n)[0];
  const go = g => tap(g.dataset.s);
  box.querySelectorAll("[data-s]").forEach(g => { g.addEventListener("click", () => go(g)); g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(g); } }); });
  const name = n => { const l = box.querySelector(`[data-l="${n}"]`); if (l) l.classList.add("on"); of(n).forEach(g => g.classList.add("seen")); };
  /* the state rises up and its name stands beside it in big letters */
  const lift = n => {
    drop(); const g = at(n), s = US_STATES[n]; if (g.nextSibling) top.append(g); g.classList.add("up"); of(n).forEach(x => x.classList.add("lit"));
    const w = n.length * 19 + 44, x = Math.max(-52 + w / 2, Math.min(1084 - w / 2, (s.b[0] + s.b[2]) / 2)), high = s.b[1] > 74, y = high ? s.b[1] - 36 : s.b[3] + 44;
    big.innerHTML = `<g class="usbn"><rect x="${x - w / 2}" y="${y - 26}" width="${w}" height="52" rx="26" fill="#fff" stroke="${AN_INK}" stroke-width="4.500"/><text x="${x}" y="${y + 12}" text-anchor="middle" font-size="35" font-weight="800" fill="${AN_INK}">${n}</text></g>`;
  };
  const drop = () => { box.querySelectorAll(".up, .lit").forEach(g => g.classList.remove("up", "lit")); big.innerHTML = ""; };
  return { box, of, at, name, lift, drop, shake: n => of(n).forEach(g => { g.classList.remove("shake"); void g.getBoundingClientRect(); g.classList.add("shake"); }), glow: (n, on = true) => { of(n).forEach(g => g.classList.toggle("glow", on)); if (on && at(n).nextSibling) top.append(at(n)); } };
}

/* ================= Tap a State: from the world map to North America to the United States. No wrong answers ================= */
/* ten new states to a visit; every name shows; the ones already tapped turn white, from day to day, until all fifty are done */
function tapState(ctx, cfg) {
  const want = cfg.n || 10; let busy = false;
  if (!Array.isArray(store.states) || US_NAMES.every(n => store.states.includes(n))) store.states = [];
  const W = wmPut(ctx, { names: true }, k => {
    if (busy) return;
    if (k !== "northamerica") { sfx.soft(); W.shake(W.at(k)); return say(`That is ${WORLD[k].name}. Tap North America.`); }
    busy = true; W.glow(k, false); sfx.pop(); W.box.style.setProperty("--zx", "21%"); W.box.style.setProperty("--zy", "29%"); W.box.classList.add("zoom"); ctx.later(land, 950);
  });
  W.glow("northamerica"); ctx.stage.replaceChildren(W.box); ctx.pips(0, want); ctx.prompt("Let's visit the United States. Tap North America.");
  function land() {
    const fresh = Math.min(want, US_NAMES.length - store.states.length); let got = 0, over = false;
    const M = usPut(ctx, { tags: true }, n => {
      if (over) return;
      sfx.pop(); M.lift(n); M.name(n); say(n + ".");
      if (store.states.includes(n)) return;
      store.states.push(n); save(); got++; ctx.pips(got, fresh); burst(M.at(n));
      if (got < fresh) return;
      over = true;
      anAfter(ctx, 1700, () => { M.drop(); const all = store.states.length === US_NAMES.length; ctx.prompt(all ? "You found all fifty states!" : "Look at all the states you know!"); anAfter(ctx, 2200, () => ctx.done()); });
    });
    store.states.forEach(M.name); M.box.classList.add("in"); ctx.stage.replaceChildren(M.box); ctx.pips(0, fresh);
    ctx.prompt("This is the United States. Tap a state to hear its name.");
  }
}

/* ================= Find the State: Sprout names one. A few bright states to pick from, more as it goes on ================= */
function findState(ctx, cfg) {
  const steps = cfg.steps, easy = shuffle(US_EASY), rest = shuffle(US_NAMES.filter(n => !US_EASY.includes(n)));
  const order = steps.map((k, i) => i < cfg.easy ? easy.pop() : rest.pop());
  let i = 0, miss = 0, busy = false, open = [];
  const M = usPut(ctx, {}, tap); ctx.stage.replaceChildren(M.box); ask();
  function ask() {
    ctx.pips(i, order.length); M.drop();
    if (i >= order.length) return ctx.done();
    miss = 0; busy = false; const goal = order[i], k = steps[i];
    open = k ? [goal, ...sample((i < cfg.easy ? US_EASY : US_NAMES).filter(n => n !== goal), k - 1)] : US_NAMES;
    M.box.classList.toggle("few", !!k); US_NAMES.forEach(n => M.of(n).forEach(g => g.classList.toggle("on", open.includes(n))));
    ctx.prompt(`Find ${goal}.`);
  }
  function tap(n) {
    if (busy || !open.includes(n)) return;
    const goal = order[i];
    if (n !== goal) { miss++; sfx.soft(); M.shake(n); say(`That is ${n}. Find ${goal}.`); if (miss >= 2) M.glow(goal); return; }
    busy = true; M.glow(n, false); M.lift(n); M.name(n); sfx.good(); burst(M.at(n)); i++;
    say(`Yes! That is ${n}.`); anAfter(ctx, 1900, ask);
  }
}

/* ---------- the Maps shelf (ages 5 to 7) ---------- */
const usIcon = pick => { const S = US_STATES, list = pick || US_NAMES.filter(n => !["Alaska", "Hawaii"].includes(n)), d = list.map(n => S[n].d).join(""), X = list.flatMap(n => [S[n].b[0], S[n].b[2]]), Y = list.flatMap(n => [S[n].b[1], S[n].b[3]]);
  const x = Math.min(...X), y = Math.min(...Y), w = Math.max(...X) - x, h = Math.max(...Y) - y, k = Math.min(296 / w, 232 / h), sw = 8 / k;
  return `<svg class="animal wmicon" viewBox="0 0 320 264" aria-hidden="true"><g transform="translate(${160 - (x + w / 2) * k} ${126 - (y + h / 2) * k}) scale(${k})" stroke-linejoin="round"><path d="${d}" transform="translate(0 ${10 / k})" fill="${AN_INK}" stroke="${AN_INK}" stroke-width="${sw * 1.600}"/><path d="${d}" fill="none" stroke="${AN_INK}" stroke-width="${sw * 1.600}"/>${list.map(n => `<path d="${S[n].d}" fill="${US_COLORS[S[n].c][0]}" stroke="${AN_INK}" stroke-width="${sw * (pick ? .8 : .3)}"/>`).join("")}</g></svg>`; };
AGES.forEach(a => a.acts.forEach(x => { if (x.name === "Find the Continents") x.area = "maps"; }));
AGES.find(a => a.age === 5).acts.push(A("maps", usIcon(), "Tap a State", tapState, { n: 10 }));
AGES.find(a => a.age === 6).acts.push(A("maps", usIcon(["Texas"]), "Find the State", findState, { steps: [3, 3, 3, 4, 4, 5, 6, 6], easy: 8 }));
AGES.find(a => a.age === 7).acts.push(A("maps", usIcon(["Texas", "Oklahoma", "New Mexico", "Arkansas", "Louisiana"]), "Find the State", findState, { steps: [6, 8, 10, 12, 0, 0, 0, 0], easy: 3 }));
