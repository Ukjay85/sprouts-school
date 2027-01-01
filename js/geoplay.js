/* More geography games. State Puzzle and Which Way? (ages 5 to 6); Country Puzzle, Neighbors and Capital Cities (ages 7 to 8).
   They use the maps from usmap.js and geo.js. */
const gpThe = (R, n) => (R.lands[n].the ? "the " : "") + n, gpCap = t => t[0].toUpperCase() + t.slice(1);

/* ================= Map puzzle: some pieces are lifted out of the map. Drag each one back to its own place ================= */
function mapPuzzle(ctx, cfg) {
  const us = cfg.map === "us", R = us ? null : GEO[cfg.map], vb = us ? [-64, -8, 1160] : [0, 0, 1160];
  const shape = n => { if (us) return US_STATES[n]; const s = R.lands[n]; return s.ib ? { d: s.i, b: s.ib, c: s.c } : s; };
  const fits = n => { const b = shape(n).b, w = b[2] - b[0], h = b[3] - b[1]; return w * h >= (cfg.min || 1500) && h > 16 && n !== "Hawaii"; };
  const pool = shuffle((cfg.pool || (us ? US_NAMES : Object.keys(R.lands))).filter(fits)), total = Math.min(pool.length, cfg.rounds.reduce((a, b) => a + b, 0));
  const M = us ? usPut(ctx, {}, () => {}) : geoPut(ctx, cfg.map, {}, () => {}), svg = M.box.querySelector("svg"), tray = el("div", "gptray");
  let got = 0, r = 0, left = 0, ghost = null;
  ctx.onExit(() => { if (ghost) ghost.remove(); });
  M.box.classList.add("in", "gpmap"); ctx.stage.replaceChildren(M.box, tray); ctx.pips(0, total);
  ctx.prompt(us ? "Put the states back on the map." : "Put the countries back on the map.");
  const art = n => { const s = shape(n), [x0, y0, x1, y1] = s.b, c = US_COLORS[s.c]; return `<svg viewBox="${x0 - 5} ${y0 - 5} ${x1 - x0 + 10} ${y1 - y0 + 17}" aria-hidden="true"><path d="${s.d}" transform="translate(0 6)" fill="${c[1]}" stroke="${AN_INK}" stroke-width="3" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><path d="${s.d}" fill="${c[0]}" stroke="${AN_INK}" stroke-width="3" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`; };
  const scale = () => svg.getBoundingClientRect().width / vb[2];
  function chip(n) {
    const c = el("button", "gpchip popin", art(n)); c.dataset.s = n; c.setAttribute("aria-label", "Puzzle piece"); let miss = 0;
    const move = e => { if (ghost) { ghost.style.left = e.clientX + "px"; ghost.style.top = e.clientY + "px"; } };
    c.addEventListener("pointerdown", e => {
      if (ghost) return; e.preventDefault(); try { c.setPointerCapture(e.pointerId); } catch (x) {}
      const b = shape(n).b; ghost = el("div", "gpghost", art(n)); ghost.style.width = (b[2] - b[0] + 10) * scale() + "px"; document.body.append(ghost); c.classList.add("out"); sfx.pop(); move(e);
    });
    c.addEventListener("pointermove", move);
    const end = e => {
      if (!ghost || !c.classList.contains("out")) return; ghost.remove(); ghost = null; if (!ctx.alive()) return;
      const B = svg.getBoundingClientRect(), k = scale(), x = (e.clientX - B.left) / k + vb[0], y = (e.clientY - B.top) / k + vb[1], b = shape(n).b, t = 34;
      const on = e.clientX > B.left && e.clientX < B.right && e.clientY > B.top && e.clientY < B.bottom;
      /* on its own place, or close to it; a land drawn twice (on the map and in a zoom box) takes the piece in either spot */
      const hit = document.elementsFromPoint(e.clientX, e.clientY).some(g => g.closest && g.closest(".hole") && g.closest(".hole").dataset.s === n);
      if (e.type === "pointerup" && (hit || (x > b[0] - t && x < b[2] + t && y > b[1] - t && y < b[3] + t))) return place(n, c);
      c.classList.remove("out"); if (e.type === "pointerup" && on) { miss++; sfx.soft(); if (miss >= 2) M.glow(n); }
    };
    c.addEventListener("pointerup", end); c.addEventListener("pointercancel", end);
    return c;
  }
  function place(n, c) {
    c.remove(); M.of(n).forEach(g => g.classList.remove("hole")); M.glow(n, false); M.lift(n); M.name(n); sfx.good(); burst(M.at(n)); say(n + ".");
    got++; left--; ctx.pips(got, total);
    if (!left) anAfter(ctx, 1500, round);
  }
  function round() {
    M.drop();
    if (r >= cfg.rounds.length || !pool.length) { ctx.prompt("You built the map!"); return anAfter(ctx, 1600, () => ctx.done()); }
    const set = pool.splice(0, cfg.rounds[r++]); left = set.length;
    set.forEach(n => M.of(n).forEach(g => g.classList.add("hole")));
    tray.replaceChildren(...shuffle(set).map(chip));
  }
  round();
}

/* ================= Which Way? A little town seen from above. Drive the fire truck north, east, south or west ================= */
const WW_PLACES = {
  "fire station": o => `<path d="M-50 0V-58H50V0Z" fill="#d8433b" ${o}/><path d="M-50 -58H50V-46H-50Z" fill="#ffd21f" ${o}/><path d="M-38 0V-34H8V0Z" fill="#f4f1ea" ${o}/><path d="M-38 -23H8M-38 -12H8" stroke="${AN_INK}" stroke-width="2" fill="none"/><path d="M22 0V-28H40V0Z" fill="#7a4a2c" ${o}/><rect x="24" y="-42" width="14" height="10" rx="2" fill="#bfe6ff" ${o}/><path d="M28 -58V-82H46V-58Z" fill="#b8322c" ${o}/><path d="M24 -82H50L37 -96Z" fill="#8a4b2f" ${o}/>`,
  school: o => `<path d="M-52 0V-48H52V0Z" fill="#f0a030" ${o}/><path d="M-58 -48L0 -82L58 -48Z" fill="#a8533a" ${o}/><circle cx="0" cy="-60" r="9" fill="#fff" ${o}/><path d="M0 -66V-60H5" stroke="${AN_INK}" stroke-width="2.200" fill="none" stroke-linecap="round"/><path d="M-11 0V-26Q0 -36 11 -26V0Z" fill="#7a4a2c" ${o}/><rect x="-42" y="-38" width="20" height="18" rx="2" fill="#bfe6ff" ${o}/><rect x="22" y="-38" width="20" height="18" rx="2" fill="#bfe6ff" ${o}/><path d="M-32 -38V-20M32 -38V-20" stroke="${AN_INK}" stroke-width="2"/>`,
  park: o => `<ellipse cx="0" cy="-5" rx="56" ry="11" fill="#7ccf5a" ${o}/><path d="M-30 -6V-34" stroke="#7a4a2c" stroke-width="8" stroke-linecap="round"/><path d="M-30 -30C-54 -30 -56 -58 -40 -64C-40 -84 -14 -84 -14 -64C0 -58 -6 -30 -30 -30Z" fill="#3fa650" ${o}/><path d="M8 -6L20 -52H46L58 -6M20 -52L8 -6M46 -52L58 -6" fill="none" ${o}/><path d="M26 -52V-22M40 -52V-22" stroke="${AN_INK}" stroke-width="2.200"/><rect x="22" y="-24" width="22" height="6" rx="2" fill="#e2603a" ${o}/>`,
  store: o => `<path d="M-50 0V-60H50V0Z" fill="#ffe9b8" ${o}/><path d="M-56 -46H56L50 -28Q39 -20 30 -28Q20 -20 10 -28Q0 -20 -10 -28Q-20 -20 -30 -28Q-39 -20 -50 -28Z" fill="#e8574a" ${o}/><path d="M-30 -46V-28M-10 -46V-28M10 -46V-28M30 -46V-28" stroke="#fff" stroke-width="7"/><path d="M-56 -46H56L50 -28Q39 -20 30 -28Q20 -20 10 -28Q0 -20 -10 -28Q-20 -20 -30 -28Q-39 -20 -50 -28Z" fill="none" ${o}/><rect x="-42" y="-20" width="44" height="14" rx="2" fill="#bfe6ff" ${o}/><circle cx="-30" cy="-11" r="4" fill="#e8574a"/><circle cx="-20" cy="-11" r="4" fill="#f0a030"/><circle cx="-10" cy="-11" r="4" fill="#6cc04a"/><path d="M16 0V-20H38V0Z" fill="#4f9fd8" ${o}/><rect x="-26" y="-58" width="52" height="10" rx="3" fill="#fff" ${o}/>`,
  farm: o => `<path d="M-46 0V-40L-28 -64H14L32 -40V0Z" fill="#d8433b" ${o}/><path d="M-46 -40H32" stroke="${AN_INK}" stroke-width="2.600"/><path d="M-22 0V-28H8V0Z" fill="#fff" ${o}/><path d="M-22 -28L8 0M8 -28L-22 0" stroke="${AN_INK}" stroke-width="2.400"/><rect x="-14" y="-56" width="14" height="11" rx="2" fill="#fff" ${o}/><path d="M38 0V-58Q49 -74 60 -58V0Z" fill="#c9ccd6" ${o}/><path d="M38 -40H60M38 -20H60" stroke="${AN_INK}" stroke-width="2"/>`,
  library: o => `<path d="M-52 0V-10H52V0Z" fill="#cfc7b4" ${o}/><path d="M-46 -10V-48H46V-10Z" fill="#efe8d6" ${o}/><path d="M-54 -48L0 -78L54 -48Z" fill="#8f86b8" ${o}/>${[-36, -18, 18, 36].map(x => `<rect x="${x - 5}" y="-48" width="10" height="38" rx="2" fill="#fff" ${o}/>`).join("")}<path d="M-8 -10V-34H8V-10Z" fill="#4f67d8" ${o}/><path d="M-12 -58H12" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`
};
const WW_X = [100, 270, 440, 610], WW_Y = [150, 320, 490], WW_DIR = { north: [0, -1, -90], east: [1, 0, 0], south: [0, 1, 90], west: [-1, 0, 180] };
const wwCompass = (cx, cy, s = 1) => `<g transform="translate(${cx} ${cy}) scale(${s})"><circle r="48" fill="#fff8e6" stroke="${AN_INK}" stroke-width="4"/><circle r="38" fill="none" stroke="#e4d5ad" stroke-width="3" stroke-dasharray="3 7"/><path d="M0 -40L9 0H-9Z" fill="#e8574a" stroke="${AN_INK}" stroke-width="2.600" stroke-linejoin="round"/><path d="M0 40L9 0H-9Z" fill="#fff" stroke="${AN_INK}" stroke-width="2.600" stroke-linejoin="round"/><path d="M40 0L0 -8V8Z" fill="#c9ccd6" stroke="${AN_INK}" stroke-width="2.600" stroke-linejoin="round"/><path d="M-40 0L0 -8V8Z" fill="#c9ccd6" stroke="${AN_INK}" stroke-width="2.600" stroke-linejoin="round"/><circle r="6" fill="#ffd21f" stroke="${AN_INK}" stroke-width="2.600"/></g>`;
function whichWay(ctx, cfg) {
  const o = `stroke="${AN_INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`, kinds = Object.keys(WW_PLACES);
  /* six places on the corners of the roads; each one has at least two others along its own roads */
  let spots; for (let t = 0; t < 400; t++) { spots = sample([...Array(12).keys()], 6).map(i => [i % 4, i / 4 | 0]); if (spots.every(p => spots.filter(q => q !== p && (q[0] === p[0] || q[1] === p[1])).length >= 2)) break; }
  const town = shuffle(kinds).map((k, i) => ({ k, c: spots[i][0], r: spots[i][1] }));
  const grass = [185, 355, 525].flatMap(x => [112, 282, 452].map(y => [x, y]));
  const tree = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0V-16" stroke="#7a4a2c" stroke-width="7" stroke-linecap="round"/><path d="M0 -12C-22 -12 -24 -36 -10 -42C-10 -58 12 -58 12 -42C26 -36 22 -12 0 -12Z" fill="#3fa650" ${o}/></g>`;
  const pad = (d, x, y, a, w) => `<g class="wwpad" data-d="${d}" role="button" tabindex="0" aria-label="${gpCap(d)}" transform="translate(${x} ${y})"><rect x="${-w}" y="-38" width="${w * 2}" height="76" rx="18" fill="#a8744c" transform="translate(0 6)" ${o}/><rect class="wwface" x="${-w}" y="-38" width="${w * 2}" height="76" rx="18" fill="${d === "north" ? "#ff9d8f" : "#ffe08a"}" ${o}/><path d="M0 -30L15 -10H6V2H-6V-10H-15Z" transform="translate(0 -4) rotate(${a + 90} 0 -14)" fill="${AN_INK}"/><text y="28" text-anchor="middle" font-size="${w < 50 ? 20 : 22}" font-weight="800" fill="${AN_INK}">${gpCap(d)}</text></g>`;
  const box = el("div", "wmap wwmap", `<svg class="wmsvg" viewBox="0 0 1000 570"><rect width="1000" height="570" fill="#8fd46a"/>
  ${[[60, 40], [240, 90], [400, 40], [560, 100], [660, 380], [40, 260], [300, 540], [520, 300], [150, 440]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="60" ry="22" fill="#9ddc78" opacity=".8"/>`).join("")}
  <g stroke="#6b6f7d" stroke-width="50" stroke-linecap="round">${WW_Y.map(y => `<path d="M30 ${y}H690"/>`).join("")}${WW_X.map(x => `<path d="M${x} 80V545"/>`).join("")}</g>
  <g stroke="#8b8f9d" stroke-width="42" stroke-linecap="round">${WW_Y.map(y => `<path d="M30 ${y}H690"/>`).join("")}${WW_X.map(x => `<path d="M${x} 80V545"/>`).join("")}</g>
  <g stroke="#fff" stroke-width="3" stroke-dasharray="12 12" opacity=".9">${WW_Y.map(y => `<path d="M30 ${y}H690"/>`).join("")}${WW_X.map(x => `<path d="M${x} 80V545"/>`).join("")}</g>
  ${WW_X.flatMap(x => WW_Y.map(y => `<rect x="${x - 21}" y="${y - 21}" width="42" height="42" fill="#8b8f9d"/>`)).join("")}
  ${grass.map(([x, y], i) => tree(x, y, i % 2 ? .75 : .9) + `<circle cx="${x + 16}" cy="${y + 4}" r="4" fill="${i % 2 ? "#fff" : "#ffd21f"}" stroke="${AN_INK}" stroke-width="1.600"/><circle cx="${x - 15}" cy="${y + 6}" r="4" fill="${i % 3 ? "#ff9d8f" : "#fff"}" stroke="${AN_INK}" stroke-width="1.600"/>`).join("")}
  ${town.map(p => `<g class="wwplace" data-k="${p.k}" transform="translate(${WW_X[p.c]} ${WW_Y[p.r] - 26})">${WW_PLACES[p.k](o)}<rect x="${-p.k.length * 5.400 - 10}" y="58" width="${p.k.length * 10.800 + 20}" height="26" rx="13" fill="#fff" stroke="${AN_INK}" stroke-width="2.600"/><text y="77" text-anchor="middle" font-size="18" font-weight="800" fill="${AN_INK}">${p.k}</text></g>`).join("")}
  <g class="wwtruck"><g ${o}><rect x="-34" y="-17" width="68" height="34" rx="8" fill="#e23b32"/><rect x="12" y="-13" width="14" height="26" rx="4" fill="#bfe6ff"/><rect x="-28" y="-6" width="34" height="12" rx="2" fill="#d9dce6"/></g><path d="M-20 -6V6M-12 -6V6M-4 -6V6" stroke="${AN_INK}" stroke-width="2"/><circle cx="30" cy="-11" r="3" fill="#ffd21f"/><circle cx="30" cy="11" r="3" fill="#ffd21f"/></g>
  <rect x="722" y="14" width="264" height="542" rx="26" fill="#2f93d6" stroke="${AN_INK}" stroke-width="4"/><rect x="734" y="26" width="240" height="518" rx="18" fill="#58bdf0"/>
  ${wwCompass(854, 285, .75)}${pad("north", 854, 168, -90, 56)}${pad("south", 854, 402, 90, 56)}${pad("west", 776, 285, 180, 38)}${pad("east", 932, 285, 0, 38)}
  </svg>`);
  const truck = box.querySelector(".wwtruck"), pads = d => box.querySelector(`[data-d="${d}"]`), spot = k => town.find(p => p.k === k);
  let cur = spot("fire station"), prev = null, goal, dir, i = 0, miss = 0, busy = true;
  const park = (p, a) => { truck.style.transform = `translate(${WW_X[p.c]}px, ${WW_Y[p.r]}px) rotate(${a}deg)`; };
  park(cur, 0); voxWarm(["Yes!", "North.", "East.", "South.", "West.", "Try again."]);
  box.querySelectorAll(".wwpad").forEach(g => { const go = () => tap(g.dataset.d); g.addEventListener("click", go); g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } }); });
  ctx.stage.replaceChildren(box); ask();
  function ask() {
    ctx.pips(i, cfg.n); box.querySelectorAll(".glow").forEach(g => g.classList.remove("glow"));
    if (i >= cfg.n) { ctx.prompt("Great driving!"); return anAfter(ctx, 1600, () => ctx.done()); }
    const near = town.filter(p => p !== cur && (p.c === cur.c || p.r === cur.r)), pick = near.filter(p => p !== prev);
    goal = sample(pick.length ? pick : near, 1)[0]; dir = goal.c > cur.c ? "east" : goal.c < cur.c ? "west" : goal.r > cur.r ? "south" : "north";
    miss = 0; busy = false; box.dataset.want = dir; box.querySelector(`[data-k="${goal.k}"]`).classList.add("glow");
    ctx.prompt(i < cfg.teach ? `Drive ${dir} to the ${goal.k}.` : `Which way is the ${goal.k}?`);
  }
  function tap(d) {
    if (busy) return;
    if (d !== dir) { miss++; sfx.soft(); const g = pads(d); g.classList.remove("shake"); void g.getBoundingClientRect(); g.classList.add("shake"); say(i < cfg.teach ? `That is ${d}. Go ${dir}.` : `That is ${d}. Try again.`); if (miss >= 2) pads(dir).classList.add("glow"); return; }
    busy = true; box.dataset.want = ""; sfx.good(); burst(pads(d)); prev = cur; cur = goal; park(cur, WW_DIR[d][2]); i++; say(`Yes! ${gpCap(d)}.`); anAfter(ctx, 1500, ask);
  }
}

/* borders the map data misses (one country drawn inside or just beside another): never offered as a wrong answer */
const gpDot = s => s.endsWith(".") ? s : s + ".";
const GP_ALSO = [["Lesotho", "South Africa"], ["Morocco", "Mauritania"], ["Botswana", "Zambia"]], gpAlso = (a, b) => GP_ALSO.some(p => p.includes(a) && p.includes(b));
/* ================= Neighbors: which country touches this one? Three bright ones to pick from ================= */
function neighbors(ctx, cfg) {
  const key = cfg.map, R = GEO[key], S = R.lands, speck = n => S[n].dot || (S[n].ib && !R.insets[S[n].j].link && S[n].ib[2] - S[n].ib[0] < 14);
  const all = Object.keys(S).filter(n => !speck(n)), nbs = n => S[n].nb.filter(m => !speck(m)), list = shuffle(all.filter(n => nbs(n).length)).slice(0, cfg.n);
  let i = 0, miss = 0, busy = false, open = [], ans;
  const M = geoPut(ctx, key, { tags: true }, tap); M.box.classList.add("in", "few"); ctx.stage.replaceChildren(M.box); ask();
  function ask() {
    ctx.pips(i, list.length); M.box.querySelectorAll(".seen2, .ask, .lit").forEach(g => g.classList.remove("seen2", "ask", "lit"));
    if (i >= list.length) return ctx.done();
    const a = list[i]; ans = sample(nbs(a), 1)[0]; open = shuffle([ans, ...sample(all.filter(n => n !== a && !S[a].nb.includes(n) && !gpAlso(a, n)), 2)]); miss = 0; busy = false; M.box.dataset.want = ans;
    Object.keys(S).forEach(n => M.of(n).forEach(g => { g.classList.toggle("on", open.includes(n) || n === a); g.classList.remove("glow"); }));
    M.of(a).forEach(g => g.classList.add("ask")); M.box.dataset.ask = a; ctx.prompt(`Which country touches ${gpThe(R, a)}?`);
  }
  function tap(n) {
    if (busy || !open.includes(n)) return;
    const a = list[i];
    if (n !== ans) { miss++; sfx.soft(); M.shake(n); say(`That is ${gpThe(R, n)}. Which country touches ${gpThe(R, a)}?`); if (miss >= 2) M.glow(ans); return; }
    busy = true; M.glow(n, false); M.of(n).forEach(g => g.classList.add("lit", "seen2")); sfx.good(); burst(M.at(n)); i++;
    say(`Yes! ${gpCap(gpThe(R, n))} touches ${gpThe(R, a)}.`); anAfter(ctx, 2200, ask);
  }
}

/* ================= Capital Cities: first meet four capitals (tap each star), then pick the right city for each country ================= */
function capitals(ctx, cfg) {
  const key = cfg.map, R = GEO[key], S = R.lands, have = Object.keys(S).filter(n => S[n].cap), set = sample(have, cfg.n), quiz = shuffle(set), total = set.length * 2;
  const M = geoPut(ctx, key, { tags: true }, () => {}), row = el("div", "gcrow");
  M.box.classList.add("in", "gcmap"); M.box.querySelector(".usbig").insertAdjacentHTML("beforebegin", `<g class="gclayer"></g>`);
  const layer = M.box.querySelector(".gclayer"); let i = 0, miss = 0, busy = false;
  const star = n => { const [city, x, y] = S[n].cap, left = GEO_LOOK[key].capLeft ? GEO_LOOK[key].capLeft(x) : x > 880 || (x > 330 && x < 520);
    layer.insertAdjacentHTML("beforeend", `<g class="gcstar" data-c="${n}" role="button" tabindex="0" aria-label="Star" transform="translate(${x} ${y})"><circle r="26" fill="transparent"/><path class="gcs" d="M0 -15L4.400 -5.200 15 -4.600 6.800 2.200 9.400 12.600 0 6.800-9.400 12.600-6.800 2.200-15 -4.600-4.400 -5.200Z" fill="#ffd21f" stroke="${AN_INK}" stroke-width="2.800" stroke-linejoin="round"/><text class="gccity" x="${left ? -18 : 18}" y="6" text-anchor="${left ? "end" : "start"}" font-size="19" font-weight="800">${city}</text></g>`);
    return layer.lastElementChild; };
  ctx.stage.replaceChildren(M.box, row); voxWarm(["Tap the star.", "Try again.", "Yes!"]); meet();
  function meet() {
    ctx.pips(i, total);
    if (i >= set.length) { layer.querySelectorAll(".gcstar").forEach(g => g.classList.remove("named")); return ask(); }
    const n = set[i], g = star(n); busy = false; M.glow(n); g.classList.add("glow"); M.box.dataset.want = n;
    const go = () => { if (busy) return; busy = true; sfx.pop(); burst(g); g.classList.remove("glow"); g.classList.add("named"); M.glow(n, false); i++; anAfter(ctx, 900, meet); };
    g.addEventListener("click", go); g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
    ctx.prompt(`The capital of ${gpThe(R, n)} is ${gpDot(S[n].cap[0])} Tap the star.`);
  }
  function ask() {
    ctx.pips(i, total); const q = i - set.length;
    if (q >= quiz.length) { row.replaceChildren(); return ctx.done(); }
    const n = quiz[q], city = S[n].cap[0]; miss = 0; busy = false; M.glow(n); M.box.dataset.want = city;
    row.replaceChildren(...shuffle([city, ...sample(have.filter(m => m !== n).map(m => S[m].cap[0]), 2)]).map(c => btn("gcopt popin", c, e => {
      const b = e.currentTarget; if (busy) return;
      if (c !== city) { miss++; sfx.soft(); b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake"); say("Try again."); if (miss >= 2) [...row.children].find(x => x.textContent === city).classList.add("glow"); return; }
      busy = true; sfx.good(); burst(b); b.classList.add("right"); M.glow(n, false); layer.querySelector(`[data-c="${n}"]`).classList.add("named"); i++;
      say(`Yes! The capital of ${gpThe(R, n)} is ${gpDot(city)}`); anAfter(ctx, 2400, ask);
    })));
    ctx.prompt(`What is the capital of ${gpThe(R, n)}?`);
  }
}

/* ---------- on the Geography shelf ---------- */
const gpIcon = inner => `<svg class="animal wmicon" viewBox="0 0 320 264" aria-hidden="true">${inner}</svg>`;
const gpStar = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -15L4.400 -5.200 15 -4.600 6.800 2.200 9.400 12.600 0 6.800-9.400 12.600-6.800 2.200-15 -4.600-4.400 -5.200Z" fill="#ffd21f" stroke="${AN_INK}" stroke-width="2.400" stroke-linejoin="round"/>`;
const gpPiece = svg => svg.replace("</svg>", `<path d="M214 150h34q0 -22 16 -22t16 22h30v96h-96v-34q-22 0 -22 -14t22 -14z" fill="#fff" stroke="${AN_INK}" stroke-width="7" stroke-linejoin="round"/></svg>`);
AGES.find(a => a.age === 5).acts.push(A("maps", gpPiece(usIcon(["Texas", "Oklahoma", "New Mexico"])), "State Puzzle", mapPuzzle, { map: "us", rounds: [2, 3, 3], min: 5200 }),
  A("maps", gpIcon(wwCompass(160, 130, 2.300)), "Which Way?", whichWay, { n: 8, teach: 8 }));
AGES.find(a => a.age === 6).acts.push(A("maps", gpPiece(usIcon(["Colorado", "Kansas", "Nebraska", "Wyoming", "Utah"])), "State Puzzle", mapPuzzle, { map: "us", rounds: [3, 4, 5], min: 1500 }),
  A("maps", gpIcon(wwCompass(160, 130, 2.300)), "Which Way?", whichWay, { n: 8, teach: 2 }));
AGES.find(a => a.age === 8).acts.push(A("maps", gpPiece(geoIcon("northamerica", ["United States", "Mexico"])), "Country Puzzle: North America", mapPuzzle, { map: "northamerica", rounds: [3, 4, 5], min: 1200, pool: ["Canada", "United States", "Mexico", "Greenland", "Cuba", "Guatemala", "Belize", "Honduras", "El Salvador", "Nicaragua", "Costa Rica", "Panama"] }),
  A("maps", geoIcon("northamerica", ["Canada", "United States"]), "Neighbors: North America", neighbors, { map: "northamerica", n: 8 }),
  A("maps", geoIcon("northamerica").replace("</svg>", gpStar(196, 150, 3.400) + "</svg>"), "Capitals of North America", capitals, { map: "northamerica", n: 4 }));
/* the same five games for every other continent (Australia and Oceania has no countries that touch, so no Neighbors there) */
[["southamerica", 9, "South America", ["Brazil", "Argentina", "Chile", "Peru", "Colombia"], [3, 3, 4, 4, 6, 6, 0, 0], ["Brazil"], ["Argentina", "Chile"], ["Peru", "Bolivia"]],
  ["europe", 9, "Europe", ["France", "Spain", "Italy", "Germany", "United Kingdom", "Norway", "Russia"], [3, 3, 4, 4, 6, 6, 8, 8], ["Italy"], ["France", "Spain"], ["Germany", "Poland"]],
  ["africa", 10, "Africa", ["Egypt", "South Africa", "Madagascar", "Nigeria", "Kenya", "Algeria", "Morocco"], [3, 3, 4, 4, 6, 6, 8, 8], ["Madagascar"], ["Egypt", "Libya"], ["Kenya", "Tanzania"]],
  ["asia", 10, "Asia", ["China", "India", "Japan", "Russia", "Saudi Arabia", "Mongolia", "Indonesia"], [3, 3, 4, 4, 6, 6, 8, 8], ["India"], ["China", "Mongolia"], ["Thailand", "Vietnam"]],
  ["australia", 10, "Australia and Oceania", ["Australia", "New Zealand", "Papua New Guinea"], [3, 3, 4, 4, 6, 6, 0, 0], ["Australia"], ["Australia", "New Zealand"], null]
].forEach(([map, age, name, easy, steps, one, two, pair]) => AGES.find(a => a.age === age).acts.push(...[
  A("maps", geoIcon(map), "Countries of " + name, tapCountry, { map, n: 8 }),
  A("maps", geoIcon(map, one), "Find the Country: " + name, findCountry, { map, steps, easy, first: 3 }),
  A("maps", gpPiece(geoIcon(map, two)), "Country Puzzle: " + name, mapPuzzle, { map, rounds: [3, 4, 5], min: 1200 }),
  pair && A("maps", geoIcon(map, pair), "Neighbors: " + name, neighbors, { map, n: 8 }),
  A("maps", geoIcon(map).replace("</svg>", gpStar(170, 120, 3.400) + "</svg>"), "Capitals of " + name, capitals, { map, n: 4 })].filter(Boolean).map(a => Object.assign(a, { part: map }))));
/* each map gets a page of its own on the Geography trail */
AGES.find(a => a.age === 8).acts.forEach(a => { if (a.area === "maps") a.part = "northamerica"; });
