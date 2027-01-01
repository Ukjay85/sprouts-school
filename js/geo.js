/* Countries of the world (ages 7 to 8): tap a country to hear its name, then find the countries.
   Real outlines from js/geodata.js, drawn like the world map and the map of the states. */
/* what is drawn on each map: name tags for the small lands (x, y), waves, little pictures, words on the land around */
const GEO_LOOK = {
  northamerica: { zoom: [21, 29], two: ["Dominican Republic", "Antigua and Barbuda"],
    tags: { "Belize": [300, 300], "El Salvador": [120, 480], "Puerto Rico": [104, 96], "Saint Kitts and Nevis": [170, 132], "Antigua and Barbuda": [436, 72], "Dominica": [440, 118], "Saint Lucia": [436, 150], "Barbados": [446, 184], "Saint Vincent and the Grenadines": [140, 180], "Grenada": [440, 222], "Trinidad and Tobago": [150, 236], "Bahamas": [1100, 384], "Cuba": [878, 474], "Haiti": [1106, 432, 1008, 521], "Dominican Republic": [1104, 520, 1042, 519], "Jamaica": [1098, 576] },
    waves: [[60, 60], [190, 170], [330, 40], [470, 150], [560, 250], [590, 420], [600, 560], [1010, 250], [1110, 200], [1080, 500], [870, 478], [1100, 60]],
    words: [["Pacific Ocean", 584, 252, 14, 1], ["Atlantic Ocean", 1082, 212, 16, 1], ["South America", 1104, 618, 13]],
    decor: B => B.pine(742, 262) + B.pine(790, 214, .7) + B.pine(930, 322, .7) + B.pine(968, 300, .6) + B.mt(700, 250, .7) + B.mt(630, 116, .7) + B.mt(748, 352, .7) + B.mt(764, 398, .6) + B.cactus(770, 478, .65) + B.cactus(812, 520, .6) + B.ice(968, 108, .6) + B.ice(902, 104, .6) + B.whale(590, 190, .6) },
  southamerica: { zoom: [30.800, 57.900], capLeft: x => x < 520,
    tags: { "Ecuador": [270, 150], "Chile": [350, 440, 484, 440], "Guyana": [640, 26, 574, 58], "Suriname": [740, 58, 602, 82], "Paraguay": [800, 420, 580, 334], "Uruguay": [760, 470, 598, 416] },
    waves: [[60, 70], [170, 230], [70, 380], [250, 300], [300, 540], [120, 560], [860, 90], [1000, 180], [900, 300], [1060, 380], [820, 540], [1000, 560], [700, 560], [1080, 60]],
    words: [["Pacific Ocean", 190, 330, 22, 1], ["Atlantic Ocean", 950, 250, 22, 1], ["Africa", 1118, 330, 14]],
    decor: B => B.mt(408, 196, .6) + B.mt(452, 262, .55) + B.mt(500, 372, .6) + B.mt(498, 500, .55) + B.palm(548, 172, .6) + B.palm(600, 196, .6) + B.palm(520, 190, .5) + B.palm(660, 170, .55) + B.palm(700, 300, .55) + B.whale(200, 470, .9) + B.boat(960, 440, .9) + B.boat(150, 160, .7) },
  /* the crowded continents: the map maker (art/maps/mkgeo.py) works out where their tags, waves and pictures go */
  europe: { zoom: [56, 21.400], capLeft: x => x > 860 }, africa: { zoom: [54.500, 44.900], capLeft: x => x > 860 }, asia: { zoom: [76, 24.600], capLeft: x => x > 860 }, australia: { zoom: [83.800, 70.200], capLeft: x => x > 860 }
};
const geoThe = (R, n) => (R.lands[n].the ? "the " : "") + n;
const geoBits = () => {
  const o = `stroke="${AN_INK}" stroke-width="2.400" stroke-linejoin="round" stroke-linecap="round"`, at = (x, y, s, h) => `<g transform="translate(${x} ${y}) scale(${s})" ${o}>${h}</g>`;
  return { mt: (x, y, s = .8) => at(x, y, s, `<path d="M-17 0L0 -26L17 0Z" fill="#9a8fb0"/><path d="M-7 -15L0 -26L7 -15L2 -12L-2 -16Z" fill="#fff"/>`),
    pine: (x, y, s = .8) => at(x, y, s, `<path d="M0 0V-6"/><path d="M-9 -5L0 -25L9 -5Z" fill="#3a9a5b"/>`),
    palm: (x, y, s = .8) => at(x, y, s, `<path d="M0 0Q4 -10 1 -18" fill="none" stroke-width="4"/><path d="M1 -18Q-10 -26 -14 -14Q-6 -18 1 -18Q0 -30 12 -28Q6 -22 1 -18Q14 -22 15 -11Q8 -17 1 -18Z" fill="#49b04f"/>`),
    cactus: (x, y, s = .8) => at(x, y, s, `<path d="M-4 0V-26Q0 -32 4 -26V-14H8V-20Q11 -24 14 -20V-10Q13 -7 10 -7H4V0ZM-4 -8H-9Q-12 -8 -12 -11V-19Q-9 -23 -6 -19V-14H-4Z" fill="#4fae57"/>`),
    ice: (x, y, s = .8) => at(x, y, s, `<path d="M-16 0L-8 -16L0 -8L8 -22L18 0Z" fill="#fff"/><path d="M-8 -16L-4 -6M8 -22L10 -8" fill="none" stroke-width="1.600" stroke="#9fc4e6"/>`),
    boat: (x, y, s = .8) => at(x, y, s, `<path d="M-24 0H24L16 13H-16Z" fill="#e8574a"/><path d="M0 -2V-38"/><path d="M3 -37L24 -6H3Z" fill="#fff"/><path d="M-3 -31L-18 -6H-3Z" fill="#ffd21f"/>`),
    whale: (x, y, s = .8) => at(x, y, s, `<path d="M-30 4C-28 -18 14 -22 26 -2C32 -4 34 -12 42 -14C44 -6 38 2 28 8C16 18 -26 18 -30 4Z" fill="#5a8fd8"/><path d="M-29 6C-14 16 8 16 24 9C8 20 -24 18 -29 6Z" fill="#d9ecff" stroke="none"/><circle cx="-18" cy="-1" r="2.500" fill="${AN_INK}" stroke="none"/><path d="M-8 -18Q-8 -30 -16 -30M-8 -18Q-8 -30 0 -30" fill="none" stroke="#fff" stroke-width="4"/>`) };
};
let geoId = 0;
/* opts.tags: the names show (Tap a Country). Without it the tags are plain, so they give nothing away */
const geoMap = (key, opts = {}) => {
  const id = "geo" + (++geoId), R = GEO[key], S = R.lands, names = Object.keys(S);
  const K = R.waves ? { tags: Object.fromEntries(names.filter(n => S[n].tag).map(n => [n, S[n].tag])), two: names.filter(n => S[n].two), waves: R.waves, words: R.words, decor: B => [...R.decor, ...R.boats].map(([k, x, y, s]) => B[k](x, y, s)).join("") } : GEO_LOOK[key];
  const wave = (x, y) => `<path d="M${x} ${y}q8 -8 16 0t16 0" fill="none" stroke="#dff5ff" stroke-width="4" stroke-linecap="round" opacity=".85"/>`;
  /* a small country gets an unseen rim around it, so a finger does not have to be exact */
  const wee = b => b && !K.tags[n0] && (Math.min(b[2] - b[0], b[3] - b[1]) < 36 || (b[2] - b[0]) * (b[3] - b[1]) < 5500); let n0 = "";
  const piece = (n, d, edge, b) => { const c = US_COLORS[S[n].c]; n0 = n; const pad = !S[n].dot && wee(b) ? `<path class="uspad" d="${d}" fill="none" stroke="transparent" stroke-width="13" stroke-linejoin="round" pointer-events="stroke"/>` : ""; return `<g class="uss" data-s="${n}" role="button" tabindex="0" aria-label="${opts.tags ? n : "Country"}"><path class="usedge" d="${d}" transform="translate(0 6)" fill="${c[1]}" stroke="${AN_INK}" stroke-width="2.600" stroke-linejoin="round"/><path class="wmland" d="${d}" fill="${c[0]}" stroke="${AN_INK}" stroke-width="${edge}" stroke-linejoin="round"/>${pad}</g>`; };
  const halves = n => { const w = n.split(" "), cut = w.map((q, i) => i).slice(1).sort((p, q) => Math.abs(w.slice(0, p).join(" ").length * 2 - n.length) - Math.abs(w.slice(0, q).join(" ").length * 2 - n.length))[0]; return [w.slice(0, cut).join(" "), w.slice(cut).join(" ")]; };
  const write = (n, [x, y, f0, k]) => { const f = Math.max(9, f0), w = n.split(" "), L = k < 2 ? [n] : R.waves ? halves(n) : w.length < 3 ? w : [w.slice(0, 2).join(" "), w.slice(2).join(" ")];
    return `<g class="usname" data-l="${n}">${L.map((q, i) => `<text x="${x}" y="${(y + f * (.36 + (i - (L.length - 1) / 2) * 1.050)).toFixed(1)}" text-anchor="middle" font-size="${f}" font-weight="800">${q}</text>`).join("")}</g>`; };
  const label = n => (K.tags[n] ? "" : write(n, S[n].t)) + (S[n].t2 ? write(n, S[n].t2) : "");
  const tag = ([n, [x, y, ax, ay]]) => { const s = S[n], W = n.split(" "), cut = W.map((q, i) => i).slice(1).sort((p, q) => Math.abs(W.slice(0, p).join(" ").length * 2 - n.length) - Math.abs(W.slice(0, q).join(" ").length * 2 - n.length))[0], two = opts.tags && cut && (R.waves ? !!s.two : n.length > 22 || (K.two || []).includes(n)), L = two ? [W.slice(0, cut).join(" "), W.slice(cut).join(" ")] : [n], h = two ? 50 : 32, w = opts.tags ? Math.max(...L.map(q => q.length)) * 9.200 + 20 : 34, c = US_COLORS[s.c], b = s.ib || s.b, speck = b[2] - b[0] < 14 && s.ib && !s.dot, a0 = ax === undefined ? (b[0] + b[2]) / 2 : ax, e0 = ay === undefined ? (b[1] + b[3]) / 2 : ay, far = Math.hypot(a0 - x, e0 - y) || 1, back = speck ? 9 : 0, a = +(a0 + (x - a0) / far * back).toFixed(1), e = +(e0 + (y - e0) / far * back).toFixed(1);
    return `<g class="ustag" data-s="${n}" role="button" tabindex="0" aria-label="${opts.tags ? n : "Country"}"><path d="M${x} ${y}L${a} ${e}" stroke="${AN_INK}" stroke-width="2.600" stroke-linecap="round"/>${speck ? "" : `<circle cx="${a}" cy="${e}" r="3.600" fill="#fff" stroke="${AN_INK}" stroke-width="2.200"/>`}<rect class="ushit" x="${x - w / 2 - 6}" y="${y - h / 2 - 4}" width="${w + 12}" height="${h + 8}" fill="transparent"/><rect class="uspill" x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="16" fill="${c[0]}" stroke="${AN_INK}" stroke-width="3"/>${opts.tags ? L.map((q, i) => `<text x="${x}" y="${y + 6 + (i - (L.length - 1) / 2) * 18}" text-anchor="middle" font-size="16.500" font-weight="800" fill="${AN_INK}">${q}</text>`).join("") : ""}</g>`; };
  const all = names.map(n => S[n].d).join("");
  /* a zoom box for the small lands: the dashed frame on the map shows where it is (a white one is joined to its box, a yellow one matches its box) */
  const box = (In, j) => { const [ix, iy, iw, ih] = In.rect, mine = names.filter(n => S[n].i && S[n].j === j), col = In.link ? "#fff" : "#ffd21f", top = In.at === "tr";
    return `<path d="M${In.src.map(p => p.join(" ")).join("L")}Z" fill="${R.waves ? "none" : "rgba(255,255,255,.18)"}" stroke="${col}" stroke-width="3" stroke-dasharray="7 6" stroke-linejoin="round" pointer-events="none"/>${In.link ? `<path d="M${In.src[0].join(" ")}L${ix + iw} ${iy + 10}M${In.src[3].join(" ")}L${ix + iw} ${iy + ih - 10}" stroke="#fff" stroke-width="3" stroke-dasharray="7 6" stroke-linecap="round" pointer-events="none"/>` : ""}
  <clipPath id="${id}c${j}"><rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" rx="12"/></clipPath><rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" rx="12" fill="#7fcdf5"/><g clip-path="url(#${id}c${j})"><path d="${In.near}" fill="#e9dcb6" stroke="${AN_INK}" stroke-width="2.400" stroke-opacity=".55" stroke-linejoin="round"/><path d="${mine.map(n => S[n].i).join("")}" transform="translate(0 ${In.link ? 7 : 4})" fill="#a8744c" stroke="${AN_INK}" stroke-width="3.400" stroke-linejoin="round" pointer-events="none"/><g class="usall">${mine.map(n => piece(n, S[n].i, In.link ? 2.800 : 2, S[n].ib)).join("")}</g></g>
  <rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" rx="12" fill="none" stroke="${col}" stroke-width="5" pointer-events="none"/><text class="geobox" x="${top ? ix + iw - 16 : ix + 16}" y="${top || In.at === "tl" ? iy + 30 : iy + ih - 16}" text-anchor="${top ? "end" : "start"}" font-size="19" font-weight="800" fill="#fff" stroke="#2f7fc0" stroke-width="4" paint-order="stroke" stroke-linejoin="round" pointer-events="none">${In.name}</text>`; };
  return `<svg class="wmsvg ussvg geosvg${opts.tags ? " names" : ""}" viewBox="0 0 1160 636"><defs><linearGradient id="${id}s" x2="0" y2="1"><stop stop-color="#58bdf0"/><stop offset="1" stop-color="#2f93d6"/></linearGradient></defs><rect width="1160" height="636" fill="url(#${id}s)"/>
  ${K.waves.map(p => wave(...p)).join("")}
  <path d="${R.near}" fill="#e9dcb6" stroke="${AN_INK}" stroke-width="2.400" stroke-opacity=".55" stroke-linejoin="round"/>
  <g class="usland" fill="#9b8455" font-weight="800" text-anchor="middle">${K.words.map(([t, x, y, f, sea]) => `<text x="${x}" y="${y}" font-size="${f || 18}"${sea ? ' fill="#dff3ff" font-style="italic"' : ""}>${t}</text>`).join("")}</g>
  <path d="${all}" transform="translate(0 6)" fill="#a8744c" stroke="${AN_INK}" stroke-width="3" stroke-linejoin="round" pointer-events="none"/>
  <g class="usall">${names.map(n => [piece(n, S[n].d, 2.200, S[n].i ? null : S[n].b), n]).sort((p, q) => p[0].includes("uspad") - q[0].includes("uspad")).map(p => p[0]).join("")}</g>
  <path d="${R.lakes}" fill="#4fb2ea" stroke="${AN_INK}" stroke-width="1.800" stroke-opacity=".6" stroke-linejoin="round" pointer-events="none"/>
  <g pointer-events="none" class="usdec">${K.decor(geoBits())}</g>
  ${(R.insets || []).map(box).join("")}
  <g class="usnames" pointer-events="none">${names.map(label).join("")}</g>
  ${Object.entries(K.tags).map(tag).join("")}
  <g class="usbig" pointer-events="none"></g></svg>`;
};
function geoPut(ctx, key, opts, tap) {
  const R = GEO[key], names = Object.keys(R.lands);
  voxWarm([`Find ${geoThe(R, names[0])}.`, `That is ${geoThe(R, names[names.length - 1])}.`]);
  const box = el("div", "wmap usmap", geoMap(key, opts)), big = box.querySelector(".usbig");
  const of = n => [...box.querySelectorAll(`[data-s="${n}"]`)], at = n => of(n).pop();
  const front = g => { if (g.classList.contains("uss") && g.nextSibling) g.parentNode.append(g); };
  box.querySelectorAll("[data-s]").forEach(g => { const go = () => tap(g.dataset.s); g.addEventListener("click", go); g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } }); });
  const name = n => { box.querySelectorAll(`[data-l="${n}"]`).forEach(l => l.classList.add("on")); of(n).forEach(g => g.classList.add("seen")); };
  const drop = () => { box.querySelectorAll(".up, .lit").forEach(g => g.classList.remove("up", "lit")); big.innerHTML = ""; };
  /* the country rises up and its name stands beside it in big letters */
  const lift = n => {
    drop(); of(n).forEach(g => { front(g); g.classList.add("lit"); if (g.classList.contains("uss")) g.classList.add("up"); });
    const s = R.lands[n], b = s.ib || s.b, In = s.ib && R.insets[s.j], speck = In && !In.link && !R.waves, fs = speck ? Math.min(35, 780 / n.length) : 35, w = n.length * fs * .54 + 44;
    /* a speck of an island: its name stands along the edge of the zoom box, clear of the island and its tag */
    const x = speck ? In.rect[0] + In.rect[2] / 2 : Math.max(8 + w / 2, Math.min(1152 - w / 2, (b[0] + b[2]) / 2)), y = speck ? (b[1] < In.rect[1] + 90 ? In.rect[1] + In.rect[3] - 30 : In.rect[1] + 30) : b[1] > 78 ? b[1] - 36 : Math.min(600, b[3] + 44);
    big.innerHTML = `<g class="usbn"><rect x="${x - w / 2}" y="${y - 26}" width="${w}" height="52" rx="26" fill="#fff" stroke="${AN_INK}" stroke-width="4.500"/><text x="${x}" y="${y + fs * .34}" text-anchor="middle" font-size="${fs}" font-weight="800" fill="${AN_INK}">${n}</text></g>`;
  };
  return { box, of, at, name, lift, drop, names, shake: n => of(n).forEach(g => { g.classList.remove("shake"); void g.getBoundingClientRect(); g.classList.add("shake"); }), glow: (n, on = true) => of(n).forEach(g => { g.classList.toggle("glow", on); if (on) front(g); }) };
}
/* every map opens on the world map: tap the continent and fly in */
function geoStart(ctx, key, total, then) {
  const R = GEO[key], K = GEO_LOOK[key]; let busy = false;
  const W = wmPut(ctx, { names: true }, k => {
    if (busy) return;
    if (k !== key) { sfx.soft(); W.shake(W.at(k)); return say(`That is ${WORLD[k].name}. Tap ${WORLD[key].name}.`); }
    busy = true; W.glow(k, false); sfx.pop(); W.box.style.setProperty("--zx", K.zoom[0] + "%"); W.box.style.setProperty("--zy", K.zoom[1] + "%"); W.box.classList.add("zoom"); ctx.later(then, 950);
  });
  W.glow(key); ctx.stage.replaceChildren(W.box); ctx.pips(0, total); ctx.prompt(`Let's visit ${R.name}. Tap ${WORLD[key].name}.`);
}

/* ================= Tap a Country: every name shows. No wrong answers. The ones already tapped turn white ================= */
function tapCountry(ctx, cfg) {
  const key = cfg.map, R = GEO[key], all = Object.keys(R.lands), want = cfg.n || 8;
  store.lands = store.lands || {};
  if (!Array.isArray(store.lands[key]) || all.every(n => store.lands[key].includes(n))) store.lands[key] = [];
  const seen = store.lands[key];
  geoStart(ctx, key, want, () => {
    const fresh = Math.min(want, all.length - seen.length); let got = 0, over = false;
    const M = geoPut(ctx, key, { tags: true }, n => {
      if (over) return;
      sfx.pop(); M.lift(n); M.name(n); say(n + ".");
      if (seen.includes(n)) return;
      seen.push(n); save(); got++; ctx.pips(got, fresh); burst(M.at(n));
      if (got < fresh) return;
      over = true;
      anAfter(ctx, 1700, () => { M.drop(); ctx.prompt(seen.length === all.length ? "You found every country on the map!" : "Look at all the countries you know!"); anAfter(ctx, 2200, () => ctx.done()); });
    });
    seen.forEach(M.name); M.box.classList.add("in"); ctx.stage.replaceChildren(M.box); ctx.pips(0, fresh);
    ctx.prompt(`This is ${R.name}. Tap a country to hear its name.`);
  });
}

/* ================= Find the Country: no names until a country is found. A few bright ones to pick from, then the whole map ================= */
function findCountry(ctx, cfg) {
  const key = cfg.map, R = GEO[key], all = Object.keys(R.lands), steps = cfg.steps;
  const easy = shuffle(cfg.easy), rest = shuffle(all.filter(n => !cfg.easy.includes(n)));
  const tiny = n => (R.lands[n].j === 1 && R.lands[n].ib) || R.lands[n].dot, take = k => { const i = k ? rest.length - 1 : rest.findLastIndex(n => !tiny(n)); return i < 0 ? easy.pop() || rest.pop() : rest.splice(i, 1)[0]; };
  const order = steps.map((k, i) => i < cfg.first && easy.length ? easy.pop() : take(k)).filter(Boolean);
  let i = 0, miss = 0, busy = false, open = [], M;
  geoStart(ctx, key, order.length, () => { M = geoPut(ctx, key, {}, tap); M.box.classList.add("in"); ctx.stage.replaceChildren(M.box); ask(); });
  function ask() {
    ctx.pips(i, order.length); M.drop();
    if (i >= order.length) return ctx.done();
    miss = 0; busy = false; const goal = order[i], k = steps[i];
    open = k ? [goal, ...sample(all.filter(n => n !== goal), k - 1)] : all;
    M.box.classList.toggle("few", !!k); all.forEach(n => M.of(n).forEach(g => g.classList.toggle("on", open.includes(n))));
    ctx.prompt(`Find ${geoThe(R, goal)}.`);
  }
  function tap(n) {
    if (busy || !open.includes(n)) return;
    const goal = order[i];
    if (n !== goal) { miss++; sfx.soft(); M.shake(n); say(`That is ${geoThe(R, n)}. Find ${geoThe(R, goal)}.`); if (miss >= 2) M.glow(goal); return; }
    busy = true; M.glow(n, false); M.lift(n); M.name(n); sfx.good(); burst(M.at(n)); i++;
    say(`Yes! That is ${geoThe(R, n)}.`); anAfter(ctx, 1900, ask);
  }
}

/* ---------- the Maps shelf of the 7–8 room ---------- */
const geoIcon = (key, pick) => { const S = GEO[key].lands, list = pick || Object.keys(S).filter(n => S[n].b[2] - S[n].b[0] > 60), d = list.map(n => S[n].d).join(""), X = list.flatMap(n => [S[n].b[0], S[n].b[2]]), Y = list.flatMap(n => [S[n].b[1], S[n].b[3]]);
  const x = Math.min(...X), y = Math.min(...Y), w = Math.max(...X) - x, h = Math.max(...Y) - y, k = Math.min(296 / w, 232 / h), sw = 8 / k;
  return `<svg class="animal wmicon" viewBox="0 0 320 264" aria-hidden="true"><g transform="translate(${160 - (x + w / 2) * k} ${126 - (y + h / 2) * k}) scale(${k})" stroke-linejoin="round"><path d="${d}" transform="translate(0 ${(pick ? 10 : 6) / k})" fill="${AN_INK}" stroke="${AN_INK}" stroke-width="${sw * (pick ? 1.600 : .55)}"/><path d="${d}" fill="none" stroke="${AN_INK}" stroke-width="${sw * (pick ? 1.600 : .55)}"/>${list.map(n => `<path d="${S[n].d}" fill="${US_COLORS[S[n].c][0]}" stroke="${AN_INK}" stroke-width="${sw * .4}"/>`).join("")}</g></svg>`; };
AGES.find(a => a.age === 8).acts.push(A("maps", geoIcon("northamerica"), "Countries of North America", tapCountry, { map: "northamerica", n: 8 }),
  A("maps", geoIcon("northamerica", ["Mexico"]), "Find the Country: North America", findCountry, { map: "northamerica", steps: [3, 3, 4, 4, 6, 6, 0, 0], easy: ["Canada", "United States", "Mexico", "Greenland", "Cuba"], first: 3 }));
