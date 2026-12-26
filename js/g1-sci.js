"use strict";
/*g1-wrapped*/ const [G1_SCI, g1SciPic] = (() => {

/* The 7–8 room (first grade): the Science shelf.
   Every activity is a short run of rounds. In a round the child changes something and
   watches what happens, taps a part, or answers a question about what they saw.
   Each activity ends with the "here is why / try it at home" card (homeCard in lab.js).
   Loaded after lab.js. Everything here is prefixed g1; the export is G1_SCI at the end. */

/* test hook: the current round leaves a function here that plays it by real clicks */
let g1SciAuto = null;

/* ---------- small drawing helpers (bold outline style) ---------- */
const g1svg = (inner, vb = "0 0 320 180") => `<svg viewBox="${vb}" aria-hidden="true">${inner}</svg>`;
const g1P = (d, fill, sw = 3, more = "") => `<path d="${d}" fill="${fill}" stroke="#2b2350" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" ${more}/>`;
const g1R = (x, y, w, h, fill, rx = 4, sw = 3, more = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="#2b2350" stroke-width="${sw}" ${more}/>`;
const g1C = (x, y, r, fill, sw = 3, more = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="#2b2350" stroke-width="${sw}" ${more}/>`;
const g1E = (x, y, rx, ry, fill, sw = 3, more = "") => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="#2b2350" stroke-width="${sw}" ${more}/>`;
/* a line with a dark edge, for stems, branches and strings */
const g1L = (d, col, w = 5) => `<path d="${d}" fill="none" stroke="#2b2350" stroke-width="${w + 4}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const g1T = (x, y, text, size = 13, fill = "#2b2350", more = "") => `<text x="${x}" y="${y}" font-size="${size}" font-weight="800" text-anchor="middle" fill="${fill}" ${more}>${text}</text>`;
const g1N = n => Math.round(n * 10) / 10;
const g1W = (icon, word) => { const p = icon && icon.length < 14 && g1Pic(icon); return (icon ? `<span class="g1i${p ? " g1sa-ic" : ""}">${p || icon}</span>` : "") + `<span class="g1w">${word}</span>`; };
/* a picture card: a drawn picture from the library when there is one */
const g1Pic = k => G1_ZOO[k] ? g1Zoo(k) : G1_PIC[k] ? g1svg(G1_PIC[k](), "0 0 100 100") : k === "fire" || k === "dump" || k === "dozer" ? rig(k) : null;
const g1Card = (e, w) => { const p = g1Pic(e); return `<div class="g1scard"><span class="g1e${p ? " g1sa-pic" : ""}">${p || e}</span>${w ? `<b>${w}</b>` : ""}</div>`; };
const g1Cards = list => `<div class="g1cards">${list.map(c => g1Card(c[0], c[1])).join("")}</div>`;
const g1Cap = t => t.charAt(0).toUpperCase() + t.slice(1);
const g1Wait = t => Math.min(5200, 1300 + String(t || "").length * 45);

/* =====================================================================
   THE PICTURE LIBRARY
   Every picture is drawn the same way: a bold dark outline, a base color with a
   lighter and a darker shape on it, a few true details, and a soft shadow on the ground.
   ===================================================================== */
let g1Uid = 0;
const g1F = (d, fill, more = "") => `<path d="${d}" fill="${fill}" ${more}/>`;
const g1S = (d, col, w = 2, more = "") => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
const g1O = (x, y, r, fill, more = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
const g1Sh = (x, y, rx, ry, op = .2) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${g1N(ry || rx * .16)}" fill="#2b2350" opacity="${op}"/>`;
const g1Eye = (x, y, r = 2.6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#2b2350"/><circle cx="${g1N(x + r * .35)}" cy="${g1N(y - r * .4)}" r="${g1N(r * .4)}" fill="#fff"/>`;
const g1Grp = (tr, inner, more = "") => `<g transform="${tr}" ${more}>${inner}</g>`;
/* a picture drawn in a 100 by 100 box with its feet at (50, 92), set down anywhere */
const g1At = (art, x, y, s = 1, flip) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s}) translate(-50 -92)">${art}</g>`;
/* gradients get a fresh id each time, so two pictures on one page never share one */
const g1Grad = (cols, x2 = 0, y2 = 1) => { const id = "g1sa" + (++g1Uid);
  return [`<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${cols.map((c, i) => `<stop offset="${Array.isArray(c) ? c[0] : g1N(i / (cols.length - 1))}" stop-color="${Array.isArray(c) ? c[1] : c}"/>`).join("")}</linearGradient>`, `url(#${id})`]; };
const g1Fill = (cols, x, y, w, h, more = "") => { const [d, u] = g1Grad(cols); return `<defs>${d}</defs><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${u}" ${more}/>`; };
const g1Glow = (x, y, r, col, op = .8) => { const id = "g1sa" + (++g1Uid);
  return `<defs><radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${op}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient></defs><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id})"/>`; };
const g1Cl = (x, y, s = 1, op = 1, shade = "#d6e8f6") => `<g transform="translate(${x} ${y}) scale(${s})" opacity="${op}"><path d="M-30 8Q-43 8 -41 -3Q-39 -12 -27 -10Q-25 -24 -9 -22Q3 -33 16 -21Q32 -23 34 -9Q45 -7 41 3Q39 8 30 8Z" fill="#fff"/><path d="M-30 8Q-41 8 -41 -1Q-22 5 4 2Q26 -1 41 0Q41 8 30 8Z" fill="${shade}"/></g>`;
/* a hill: a soft dark edge, a base color and a lighter cap */
const g1Hill = (d, col, edge = "#2b2350", w = 2.5) => `<path d="${d}" fill="${col}" stroke="${edge}" stroke-width="${w}" stroke-linejoin="round"/>`;
const g1Tuft = (x, y, col = "#3f8f3a", s = 1) => `<path d="M${x} ${y}l${-4 * s} ${-8 * s}M${x} ${y}l${g1N(.5 * s)} ${-11 * s}M${x} ${y}l${5 * s} ${-7 * s}" stroke="${col}" stroke-width="${g1N(2.2 * s)}" stroke-linecap="round" fill="none"/>`;
const g1Bloom = (x, y, col, r = 4, stem = 9) => `<path d="M${x} ${y}v${-stem}" stroke="#2f8a43" stroke-width="2.2" stroke-linecap="round"/>` + [0, 72, 144, 216, 288].map(a => `<circle cx="${g1N(x + r * .9 * Math.cos(a * Math.PI / 180))}" cy="${g1N(y - stem - 2 + r * .9 * Math.sin(a * Math.PI / 180))}" r="${g1N(r * .62)}" fill="${col}" stroke="#2b2350" stroke-width="1.2"/>`).join("") + `<circle cx="${x}" cy="${y - stem - 2}" r="${g1N(r * .45)}" fill="#ffd21f" stroke="#2b2350" stroke-width="1"/>`;
/* stars: a four-point sparkle, a five-point star or a small dot */
const g1Spark = (x, y, r, col = "#fff6c9") => `<path d="M${x} ${g1N(y - r)}Q${x} ${y} ${g1N(x + r)} ${y}Q${x} ${y} ${x} ${g1N(y + r)}Q${x} ${y} ${g1N(x - r)} ${y}Q${x} ${y} ${x} ${g1N(y - r)}Z" fill="${col}"/>`;
const g1Star5 = (x, y, r, col = "#ffe98a") => `<path d="M${range(0, 9).map(i => { const a = (i * 36 - 90) * Math.PI / 180, q = i % 2 ? r * .45 : r; return g1N(x + q * Math.cos(a)) + " " + g1N(y + q * Math.sin(a)); }).join("L")}Z" fill="${col}" stroke="#2b2350" stroke-width="1" stroke-linejoin="round"/>`;
const G1_STARFIELD = [[30, 24, 5, 0], [62, 52, 1.6, 2], [96, 18, 3.4, 1], [128, 46, 4, 0], [150, 14, 1.4, 2], [188, 34, 4.4, 1], [214, 60, 1.8, 2], [236, 16, 5.5, 0], [262, 44, 1.5, 2], [296, 26, 3.6, 1], [282, 72, 3.4, 0], [44, 82, 3, 1], [110, 76, 1.5, 2], [200, 86, 2.6, 0],
  [14, 56, 1.2, 2], [78, 34, 1.2, 2], [170, 62, 1.3, 2], [248, 84, 1.2, 2], [306, 58, 1.4, 2], [142, 92, 1.1, 2], [20, 100, 1.3, 2], [226, 40, 1.1, 2], [70, 100, 2.4, 0], [300, 100, 1.2, 2]];
const g1StarSky = (op = 1, maxY = 200) => `<g opacity="${op}">${G1_STARFIELD.filter(p => p[1] < maxY).map(p => p[3] === 0 ? g1Spark(p[0], p[1], p[2]) : p[3] === 1 ? g1Star5(p[0], p[1], p[2]) : g1O(p[0], p[1], p[2], "#fff6c9")).join("")}</g>`;
const g1Moon = (x, y, r = 15) => g1Glow(x, y, r * 2.6, "#fff6c9", .55) + g1C(x, y, r, "#f6f2dc") + `<path d="M${g1N(x - r * .1)} ${g1N(y + r * .93)}A${r} ${r} 0 0 0 ${g1N(x + r * .93)} ${g1N(y - r * .1)}A${g1N(r * 1.25)} ${g1N(r * 1.25)} 0 0 1 ${g1N(x - r * .1)} ${g1N(y + r * .93)}Z" fill="#d6d1b4"/>`
  + g1O(g1N(x - r * .35), g1N(y - r * .3), g1N(r * .24), "#dcd7bc") + g1O(g1N(x + r * .3), g1N(y + r * .2), g1N(r * .17), "#cfc9aa") + g1O(g1N(x - r * .15), g1N(y + r * .45), g1N(r * .12), "#dcd7bc") + g1S(`M${g1N(x - r * .7)} ${g1N(y - r * .3)}A${g1N(r * .75)} ${g1N(r * .75)} 0 0 1 ${g1N(x - r * .2)} ${g1N(y - r * .72)}`, "#fff", 2);

/* ---------- animals: each fits a 100 by 100 box, faces right, feet at y = 92 ---------- */
const g1Foot = (x, y, col = "#ff9d2e") => g1L(`M${x} ${y}V89`, col, 2.4) + g1P(`M${x - 5} 92Q${x - 1} 86 ${x} 89Q${x + 3} 86 ${x + 8} 92Z`, col, 2);
/* a young one is the grown one made small, with a bigger head */
const g1Young = (body, head, hx, hy, s = .72, hs = 1.28) => g1Grp("translate(50 92) scale(" + s + ") translate(-50 -92)", body + g1Grp(`translate(${hx} ${hy}) scale(${hs}) translate(${-hx} ${-hy})`, head));
const g1Wool = (cx, cy, rx, ry, n, r, col) => range(0, n - 1).map(i => g1C(g1N(cx + rx * Math.cos(i / n * 6.283)), g1N(cy + ry * Math.sin(i / n * 6.283)), r, col)).join("") + `<ellipse cx="${cx}" cy="${cy}" rx="${rx + 2}" ry="${ry + 2}" fill="${col}"/>`;
const g1SheepArt = y => { const face = y ? "#ffe3d0" : "#4a4458", leg = y ? "#f3d2bd" : "#4a4458";
  const body = g1Sh(48, 92, 30) + [30, 40, 56, 66].map((x, i) => g1R(x, 68, 6.5, 22, i % 2 ? leg : (y ? "#e2bba3" : "#38334a"), 3, 2.5)).join("") + g1C(17, 54, 6.5, "#fff")
    + g1Wool(46, 56, 24, 15, 11, 9.5, "#fff") + g1F("M22 60Q32 76 48 76Q66 76 72 60Q62 70 48 70Q34 70 22 60Z", "#e2e5ef") + g1S("M32 50q4 -4 8 0M47 45q4 -4 8 0M38 60q4 -4 8 0M55 57q4 -4 8 0M24 56q3 -3 6 0", "#c3c8d8", 2);
  const head = g1E(72, 40, 7, 3.6, face, 2.4, 'transform="rotate(-24 72 40)"') + g1P("M73 36Q84 30 89 40Q93 52 87 60Q81 65 76 58Q71 48 73 36Z", face)
    + (y ? g1F("M83 56Q88 54 88 50Q90 56 86 60Z", "#f6b9a8") : g1F("M76 40Q80 34 86 38Q80 38 78 46Z", "#655d78")) + g1C(75, 33, 6, "#fff", 2.4) + g1C(83, 32, 5.5, "#fff", 2.4) + g1O(79, 34, 5, "#fff")
    + (y ? g1Eye(83, 45, 2.5) : g1O(83, 45, 3.2, "#fff") + g1O(83.6, 45, 1.8, "#2b2350")) + g1S("M86 55Q88 57 90 54", y ? "#2b2350" : "#fff", 1.5);
  return y ? g1Young(body, head, 76, 44, .74, 1.2) : body + head; };
const g1DeerArt = y => { const c = y ? "#cf9258" : "#b9793f", d = y ? "#a86f3c" : "#99602f", lt = "#f6e0c4";
  const legs = g1L("M33 64L31 87", d, 3.2) + g1L("M63 62L65 87", d, 3.2) + g1L("M40 64V87", c, 3.8) + g1L("M56 64V87", c, 3.8) + [28, 37, 53, 62].map(x => g1R(x, 85, 6.5, 6, "#3a3d46", 2, 2)).join("");
  const body = g1Sh(48, 92, 28) + legs + g1P("M21 50Q11 45 13 58Q18 59 23 56Z", "#fff", 2.5)
    + g1P("M19 56Q19 42 36 42Q52 40 62 45Q67 38 68 26L81 28Q82 46 73 58Q66 70 46 70Q23 72 19 56Z", c) + g1F("M24 63Q40 72 58 68Q68 63 73 54Q62 63 46 63Q34 65 24 63Z", lt)
    + g1F("M24 50Q30 44 40 45Q30 47 24 50Z", "#dba36a") + (y ? [[30, 52], [40, 49], [51, 50], [36, 57], [47, 57], [58, 54], [26, 58]].map(p => g1O(p[0], p[1], 2.3, "#fff")).join("") : "");
  const head = g1P("M70 20Q59 9 61 1Q72 5 77 18Z", c, 2.5) + g1F("M69 16Q63 9 64 5Q70 8 73 16Z", "#f4a9bd") + g1P("M78 18Q78 4 87 1Q90 12 85 21Z", c, 2.5) + g1F("M81 17Q81 8 86 5Q87 12 84 18Z", "#f4a9bd")
    + g1P("M66 24Q68 14 80 15Q90 16 96 25Q99 32 92 34Q80 37 72 34Q66 32 66 24Z", c) + g1F("M85 27Q93 25 96 29Q94 33 86 34Z", lt) + g1E(95.5, 28, 2.8, 2.3, "#2b2350", 0) + g1Eye(80, 23, 2.9) + g1S("M88 32Q91 33 93 31", "#2b2350", 1.3);
  return y ? g1Young(body, head, 72, 30, .74, 1.22) : body + head; };
const g1CatArt = y => { const c = "#f08c28", d = "#c9650f", lt = "#fff3e0";
  const body = g1Sh(48, 92, 26) + g1L("M32 84Q10 88 12 66Q14 56 23 59", c, 6) + g1S("M13 70l5 1M14 62l5 2", d, 2.2)
    + g1P("M30 89Q23 62 40 50Q54 44 64 54Q73 66 69 89Z", c) + g1F("M49 58Q60 60 62 74Q62 84 57 88H46Q44 70 49 58Z", lt) + g1S("M31 70Q35 68 38 72M30 78Q35 76 38 80M35 61Q39 59 42 63", d, 2.5)
    + g1P("M43 89Q43 80 49 80Q54 80 54 89Z", c, 2.5) + g1P("M56 89Q56 80 62 80Q67 80 67 89Z", c, 2.5) + g1S("M47 86v3M51 86v3M60 86v3M64 86v3", "#2b2350", 1.2);
  const head = g1P("M39 30L36 9L53 20Z", c) + g1F("M41 26L40 15L49 21Z", "#f9a8b8") + g1P("M62 20L78 9L76 30Z", c) + g1F("M66 21L75 15L74 26Z", "#f9a8b8")
    + g1E(57, 36, 20, 16.5, c) + g1F("M40 42Q46 52 57 52Q68 52 74 42Q68 48 57 48Q46 48 40 42Z", d, 'opacity=".45"') + `<ellipse cx="58" cy="43.5" rx="9" ry="6" fill="${lt}"/>` + g1S("M52 21v5M57 20v6M62 21v5", d, 2.5)
    + g1Eye(49, 35, 3.3) + g1Eye(66, 35, 3.3) + g1P("M55.5 40H60.5L58 43Z", "#f77fb0", 1.4) + g1S("M58 43Q58 46.5 55 46.5M58 43Q58 46.5 61 46.5", "#2b2350", 1.4) + g1S("M47 42L35 40M47 45L36 48M69 42L81 40M69 45L80 48", "#2b2350", 1.2);
  return y ? g1Young(body, head, 57, 44, .7, 1.26) : body + head; };
const G1_ZOO = {
  hen: () => g1Sh(50, 92, 28) + g1Foot(44, 80) + g1Foot(57, 80)
    + g1P("M28 60Q8 52 10 30Q19 33 23 42Q22 28 31 24Q37 36 38 50Z", "#fff") + g1S("M17 39Q22 47 27 53M28 33Q30 42 33 49", "#d4cdbd", 2)
    + g1P("M62 25Q59 13 66 17Q68 8 74 16Q81 12 79 25Z", "#e8433f", 2.5)
    + g1P("M26 60Q36 46 52 46Q58 40 60 32Q64 20 74 22Q84 26 80 38Q87 52 81 66Q72 84 50 84Q28 84 26 60Z", "#fff")
    + g1F("M30 70Q40 82 54 81Q70 80 79 66Q82 58 81 50Q78 70 56 74Q40 76 30 70Z", "#e6dfd0")
    + g1P("M36 61Q48 50 63 58Q59 74 43 73Q33 70 36 61Z", "#f4efe3", 2.5) + g1S("M45 62Q51 60 55 64M43 67Q49 66 52 69", "#cfc7b4", 2)
    + g1P("M80 29L92 34L80 39Z", "#ffb21f", 2.5) + g1P("M77 40Q84 49 76 51Q71 46 75 40Z", "#e8433f", 2.2) + g1Eye(73, 31),
  chick: () => g1Sh(50, 92, 18) + g1Foot(46, 82) + g1Foot(56, 82) + g1C(46, 70, 17, "#ffd84a") + g1F("M31 74Q38 87 50 86Q60 84 63 72Q56 82 46 82Q37 81 31 74Z", "#f2b61c")
    + g1C(60, 50, 14, "#ffd84a") + g1O(55, 44, 3.2, "#fff", 'opacity=".55"') + g1S("M57 37Q56 30 60 32M61 36Q63 29 66 33", "#2b2350", 2.4)
    + g1P("M35 68Q44 60 52 68Q46 78 36 75Z", "#f2b61c", 2.2) + g1P("M72 47L82 51.5L72 56Z", "#ff9d2e", 2.2) + g1Eye(65, 47) + g1O(62, 55, 3, "#ff9aa8", 'opacity=".6"'),
  duck: () => g1Sh(50, 92, 30) + g1Foot(44, 82) + g1Foot(58, 82)
    + g1P("M11 53Q22 62 34 58Q50 50 64 56Q68 48 66 38Q66 22 78 22Q90 23 89 36Q89 44 83 50Q88 68 70 80Q46 88 26 76Q13 66 11 53Z", "#bb8552")
    + g1F("M23 72Q44 85 68 79Q83 70 84 56Q78 70 62 74Q40 78 23 72Z", "#96643a") + g1F("M68 31Q70 24 78 24Q87 25 87 33Q78 27 68 31Z", "#8a5a34") + g1F("M72 52Q80 56 81 64Q74 60 72 52Z", "#d9aa78")
    + g1P("M30 62Q44 52 62 60Q58 76 40 76Q28 72 30 62Z", "#8a5a34", 2.5) + g1S("M40 64Q48 62 54 66M38 70Q46 69 50 72", "#6a4224", 2) + g1P("M51 71L60 66L58 74Z", "#3f9be8", 1.5)
    + g1P("M87 31H98Q102 37 97 40H86Z", "#ff9d2e", 2.5) + g1S("M89 36H97", "#c96d12", 1.3) + g1Eye(79, 31),
  duckling: () => g1Sh(48, 92, 19) + g1Foot(43, 84) + g1Foot(54, 84) + g1P("M29 70L19 61L33 64Z", "#ffd84a", 2.5) + g1E(45, 74, 19, 13, "#ffd84a")
    + g1F("M28 77Q36 88 48 87Q60 86 64 75Q56 83 46 83Q35 83 28 77Z", "#f2b61c") + g1C(62, 54, 13, "#ffd84a") + g1O(57, 48, 3, "#fff", 'opacity=".55"') + g1S("M58 42Q57 36 61 38M62 41Q64 35 67 39", "#2b2350", 2.3)
    + g1P("M36 72Q44 66 51 73Q45 80 37 78Z", "#f2b61c", 2.2) + g1P("M72 52H82Q85 56 81 58.5H72Z", "#ff9d2e", 2.2) + g1Eye(66, 51) + g1O(63, 59, 2.8, "#ff9aa8", 'opacity=".6"'),
  sheep: () => g1SheepArt(false), lamb: () => g1SheepArt(true),
  penguin: () => g1Sh(50, 92, 24) + g1P("M33 92Q35 83 43 85Q48 87 47 92Z", "#ff9d2e", 2.5) + g1P("M53 92Q52 87 57 85Q65 83 67 92Z", "#ff9d2e", 2.5)
    + g1P("M28 42Q13 60 21 80Q30 68 32 52Z", "#2f3350") + g1P("M72 42Q87 60 79 80Q70 68 68 52Z", "#2f3350")
    + g1P("M50 10Q68 11 70 33Q78 56 72 76Q66 90 50 90Q34 90 28 76Q22 56 30 33Q32 11 50 10Z", "#2f3350")
    + g1F("M50 33Q62 33 66 54Q68 74 60 84Q50 88 40 84Q32 74 34 54Q38 33 50 33Z", "#fff") + g1F("M40 84Q50 88 60 84Q66 76 66 62Q62 78 50 80Q42 80 40 84Z", "#e1e6f0") + g1F("M37 41Q50 31 63 41Q50 46 37 41Z", "#ffd54a")
    + g1S("M37 21Q41 15 48 14", "#5d638a", 2.6) + g1O(43, 24, 3.4, "#fff") + g1O(57, 24, 3.4, "#fff") + g1O(43.6, 24.4, 1.9, "#2b2350") + g1O(56.4, 24.4, 1.9, "#2b2350") + g1P("M45 28H55L50 37Z", "#ff9d2e", 2.2),
  penguinchick: () => g1Sh(50, 92, 18) + g1P("M38 92Q39 86 45 87Q48 88 48 92Z", "#4a4f6e", 2.2) + g1P("M52 92Q52 88 55 87Q61 86 62 92Z", "#4a4f6e", 2.2)
    + g1P("M31 62Q21 72 27 83Q34 77 35 67Z", "#a2a9b8", 2.5) + g1P("M69 62Q79 72 73 83Q66 77 65 67Z", "#a2a9b8", 2.5) + g1E(50, 70, 20, 20.5, "#b9bfcc")
    + `<ellipse cx="50" cy="74" rx="13" ry="14" fill="#e8ebf2"/>` + g1S("M37 62l3 3M61 60l-3 4M44 84l2 -4M56 84l-2 -4M50 62v4", "#8f97a8", 1.8)
    + g1C(50, 42, 15, "#2f3350") + g1F("M50 36Q58 31 60.5 42Q60 52 50 53.5Q40 52 39.5 42Q42 31 50 36Z", "#fff") + g1S("M40 34Q43 29 49 29", "#5d638a", 2.2) + g1Eye(44.5, 42, 2.3) + g1Eye(55.5, 42, 2.3) + g1P("M47 46H53L50 51Z", "#3a3d46", 1.6),
  deer: () => g1DeerArt(false), fawn: () => g1DeerArt(true),
  cat: () => g1CatArt(false), kitten: () => g1CatArt(true),
  rooster: () => g1Sh(50, 92, 28) + g1Foot(44, 80) + g1Foot(57, 80)
    + g1P("M30 58Q4 60 4 34Q12 38 16 46Q10 28 20 18Q28 28 28 42Q30 26 40 22Q42 38 40 52Z", "#2c8a6b") + g1S("M11 40Q16 50 24 54M21 26Q22 40 30 50M36 30Q35 40 37 50", "#1d5e52", 2) + g1S("M8 37Q10 40 12 43", "#7fd6b0", 2)
    + g1P("M60 25Q56 9 64 14Q66 3 73 13Q82 7 80 25Z", "#e8433f", 2.5)
    + g1P("M26 60Q36 46 52 46Q58 40 60 32Q64 20 74 22Q84 26 80 38Q87 52 81 66Q72 84 50 84Q28 84 26 60Z", "#c9622a")
    + g1F("M30 70Q40 82 54 81Q70 80 79 66Q82 58 81 50Q78 70 56 74Q40 76 30 70Z", "#9d4317") + g1F("M60 34Q64 24 72 24Q80 28 78 38Q84 50 80 60Q70 50 62 48Q58 42 60 34Z", "#f0a23a")
    + g1P("M36 61Q48 50 63 58Q59 74 43 73Q33 70 36 61Z", "#8a3b16", 2.5) + g1S("M45 62Q51 60 55 64M43 67Q49 66 52 69", "#5e2409", 2)
    + g1P("M80 29L92 34L80 39Z", "#ffb21f", 2.5) + g1P("M77 40Q86 52 76 54Q70 48 75 40Z", "#e8433f", 2.2) + g1Eye(73, 31),
  bird: () => g1Sh(50, 92, 20) + g1Foot(45, 78) + g1Foot(55, 78) + g1P("M27 64L5 76L9 58L24 53Z", "#2f7fe0") + g1S("M12 66L24 60", "#1c5cb0", 2)
    + g1P("M22 60Q23 40 46 38Q56 27 68 29Q80 33 78 46Q81 62 66 74Q48 85 32 76Q22 70 22 60Z", "#4aa3ec")
    + g1F("M42 76Q52 66 62 62Q72 56 75 44Q80 60 66 73Q54 81 42 76Z", "#ffb47a") + g1F("M52 34Q60 29 68 31Q60 32 56 38Z", "#8cc8f7")
    + g1P("M27 57Q41 44 58 54Q51 70 34 68Q26 64 27 57Z", "#2f7fe0", 2.5) + g1S("M36 58Q44 55 50 59M35 63Q41 62 45 65", "#1c5cb0", 2)
    + g1P("M78 37L91 41L78 45Z", "#ffb21f", 2.2) + g1Eye(70, 38, 2.7),
  owl: () => g1L("M8 86H92", "#91613c", 5) + g1S("M14 85H40M60 87H86", "#6d4526", 1.5) + g1P("M31 26L27 9L43 19Z", "#8a5a34") + g1P("M69 26L73 9L57 19Z", "#8a5a34")
    + g1P("M50 15Q72 15 74 44Q78 70 62 82Q50 87 38 82Q22 70 26 44Q28 15 50 15Z", "#9b6b43")
    + g1F("M50 46Q64 48 65 64Q63 80 50 83Q37 80 35 64Q36 48 50 46Z", "#edd5ad") + g1S("M41 58l4 3l4 -3M51 58l4 3l4 -3M46 66l4 3l4 -3M41 74l4 3l4 -3M51 74l4 3l4 -3", "#9b6b43", 2)
    + g1P("M27 44Q17 62 30 79Q37 64 35 48Z", "#7a4f2b") + g1P("M73 44Q83 62 70 79Q63 64 65 48Z", "#7a4f2b") + g1S("M27 58l4 4M73 58l-4 4", "#5b3718", 1.8)
    + g1C(40, 36, 11.5, "#f8ebd2", 2.5) + g1C(60, 36, 11.5, "#f8ebd2", 2.5) + g1C(40, 36, 6.5, "#ffcb2b", 2) + g1C(60, 36, 6.5, "#ffcb2b", 2) + g1Eye(40, 36, 3.6) + g1Eye(60, 36, 3.6)
    + g1P("M46 41H54L50 50Z", "#ff9d2e", 2.2) + [41, 46, 54, 59].map(x => g1E(x, 85, 2.8, 4, "#ff9d2e", 1.8)).join(""),
  squirrel: () => g1Sh(48, 92, 26) + g1P("M34 86Q6 86 9 56Q12 28 31 27Q46 28 43 45Q35 40 31 49Q27 60 40 72Z", "#c7702c") + g1F("M16 60Q15 38 30 33Q22 44 22 58Q22 70 29 79Q18 74 16 60Z", "#eaa262")
    + g1P("M36 89Q30 66 44 54Q56 48 64 58Q71 70 65 89Z", "#b9622a") + g1F("M52 60Q62 62 62 74Q62 84 58 88H48Q46 70 52 60Z", "#f6e0c4")
    + g1P("M37 89Q33 76 44 74Q54 74 54 89Z", "#b9622a", 2.5) + g1E(57, 89.5, 8, 3.2, "#9c4f1f", 2.3)
    + g1P("M49 35Q46 21 53 21Q58 25 57 35Z", "#b9622a", 2.5) + g1F("M51 32Q50 25 53 25Q55 28 55 33Z", "#f4a9bd") + g1E(60, 42, 14.5, 12, "#b9622a") + `<ellipse cx="67" cy="47" rx="7" ry="5" fill="#f6e0c4"/>`
    + g1Eye(63, 39, 2.9) + g1O(74.5, 43, 2, "#2b2350") + g1S("M72 47Q70 49 67 48", "#2b2350", 1.3)
    + g1E(73, 61, 5, 6, "#d9a860", 2) + g1P("M66.5 58Q73 50 79.5 58Z", "#7a4f2b", 2) + g1S("M73 52v-3", "#2b2350", 2) + g1P("M57 58Q66 55 70 62Q64 67 57 65Z", "#b9622a", 2.2),
  fox: () => g1Sh(48, 92, 26) + g1P("M34 86Q6 92 7 70Q9 53 25 51Q22 63 30 70Q37 75 39 81Z", "#ee7a22") + g1P("M7 71Q9 53 25 51Q21 59 20 66Q13 66 7 71Z", "#fff", 2.5)
    + g1P("M30 89Q24 62 40 52Q54 46 64 56Q72 68 68 89Z", "#ee7a22") + g1F("M48 56Q60 60 62 74Q62 84 57 88H46Q42 70 48 56Z", "#fff") + g1F("M31 74Q32 64 38 58Q34 70 36 86H32Z", "#c95f12")
    + g1P("M43 89Q43 80 49 80Q54 80 54 89Z", "#3a3040", 2.5) + g1P("M56 89Q56 80 62 80Q67 80 67 89Z", "#3a3040", 2.5)
    + g1P("M38 30L33 4L53 19Z", "#ee7a22") + g1F("M37 18L34.5 7L43 13Z", "#3a3040") + g1F("M41 25L40 17L47 21Z", "#f9c3d0") + g1P("M62 19L81 4L77 30Z", "#ee7a22") + g1F("M77.5 18L79.5 7L71 13Z", "#3a3040") + g1F("M73 25L74 17L67 21Z", "#f9c3d0")
    + g1P("M35 34Q40 19 57 19Q74 19 79 34Q72 46 63 50Q57 55 51 50Q42 46 35 34Z", "#ee7a22")
    + g1F("M37 36Q46 39 52 50Q42 46 37 36Z", "#fff") + g1F("M77 36Q68 39 62 50Q72 46 77 36Z", "#fff") + g1F("M51.5 42Q57 37 62.5 42Q63 50 57 53Q51 50 51.5 42Z", "#fff")
    + g1E(57, 48, 3.2, 2.4, "#2b2350", 0) + g1Eye(48, 33, 2.9) + g1Eye(66, 33, 2.9) + g1S("M57 50.5v2", "#2b2350", 1.3),
  bear: () => { const c = "#9a6a3f", d = "#77502d";
    return g1Sh(48, 92, 36, 5) + g1R(27, 60, 12, 30, d, 6) + g1R(62, 60, 12, 30, d, 6) + g1C(11, 54, 4.5, c)
      + g1P("M11 58Q10 38 34 34Q54 28 70 38Q84 46 82 62Q80 76 60 76H28Q12 76 11 58Z", c) + g1F("M18 68Q30 76 60 75Q76 74 81 62Q72 70 56 70H30Q22 70 18 68Z", d) + g1F("M24 42Q38 34 56 36Q40 38 28 46Z", "#b98452")
      + g1R(16, 60, 13, 30, c, 6) + g1R(50, 60, 13, 30, c, 6) + g1S("M19 88v-3M23 88v-3M26 88v-3M53 88v-3M57 88v-3M60 88v-3", "#2b2350", 1.3)
      + g1C(69, 29, 6, c) + g1O(69, 29, 2.8, "#e3b98a") + g1C(85, 30, 6, c) + g1O(85, 30, 2.8, "#e3b98a") + g1E(79, 44, 15, 13.5, c)
      + g1E(90, 50, 7.5, 6, "#e3b98a", 2.4) + g1E(95, 47.5, 2.8, 2.3, "#2b2350", 0) + g1S("M92 53Q89 55 86 53", "#2b2350", 1.4) + g1Eye(81, 40, 2.6); },
  whale: () => g1P("M94 54Q92 36 70 32Q46 30 30 44Q22 50 16 44Q14 34 5 30Q3 40 10 48Q3 56 8 66Q16 61 18 54Q30 72 60 72Q88 72 94 54Z", "#4a86d8")
    + g1F("M32 62Q48 72 66 71Q88 70 93 55Q84 64 62 64Q46 64 32 62Z", "#d5e7f8") + g1S("M56 68Q70 68 84 62M62 71Q74 70 82 66", "#9fbfe3", 1.6) + g1S("M48 37Q62 34 76 38", "#8fb8ee", 2.6)
    + g1P("M38 39Q40 30 47 35Z", "#3a6fbd", 2.5) + g1P("M58 62Q55 78 44 81Q46 68 50 62Z", "#3a6fbd", 2.5) + g1Eye(80, 50, 2.6) + g1S("M93 55Q86 59 76 57", "#2b2350", 2),
  dolphin: () => g1P("M44 33Q46 17 59 22Q55 28 57 35Z", "#6d87a8")
    + g1P("M93 46Q84 42 78 42Q66 28 44 32Q24 36 14 56Q10 51 3 53Q7 61 11 64Q9 70 14 77Q20 70 20 62Q34 50 54 54Q70 58 81 50Q88 50 93 46Z", "#8ba3c2")
    + g1F("M22 60Q36 49 56 51Q70 55 80 50Q70 59 54 56Q36 52 22 60Z", "#eaf1f8") + g1S("M40 37Q52 33 64 37", "#b9cbe0", 2.4)
    + g1P("M58 53Q59 65 50 69Q50 59 52 53Z", "#6d87a8", 2.5) + g1Eye(76, 44.5, 2.3) + g1S("M93 46Q87 49.5 80 48", "#2b2350", 1.6),
  octopus: () => { const c = "#f08ab8", d = "#d6609a";
    return ["M30 52Q14 50 8 60Q6 67 13 66", "M70 52Q86 50 92 60Q94 67 87 66", "M34 60Q20 66 14 80Q12 89 21 88", "M66 60Q80 66 86 80Q88 89 79 88", "M40 64Q32 74 30 86Q30 93 37 90", "M60 64Q68 74 70 86Q70 93 63 90", "M46 66Q43 78 46 90", "M54 66Q57 78 54 90"].map(p => g1L(p, d, 5.5)).join("")
      + g1P("M50 9Q77 9 77 40Q77 60 63 67H37Q23 60 23 40Q23 9 50 9Z", c) + g1F("M27 50Q32 62 40 64H60Q68 62 73 50Q64 58 50 58Q36 58 27 50Z", d) + g1F("M34 22Q40 14 50 14Q40 18 36 28Z", "#fbc0da")
      + g1O(64, 22, 2.6, d) + g1O(69, 31, 2, d) + g1O(58, 16, 1.8, d) + g1C(41, 42, 7, "#fff", 2.2) + g1C(59, 42, 7, "#fff", 2.2) + g1Eye(42.5, 43, 3.4) + g1Eye(57.5, 43, 3.4) + g1S("M44 54Q50 59 56 54", "#2b2350", 2)
      + [[14, 80], [86, 80], [30, 85], [70, 85], [9, 61], [91, 61]].map(p => g1O(p[0], p[1], 1.5, "#fbc0da")).join(""); },
  crab: () => { const c = "#e8433f", d = "#b92c24"; const side = g1L("M30 66L14 62L9 72", d, 3.2) + g1L("M30 72L16 74L13 84", d, 3.2) + g1L("M34 76L24 82L24 90", d, 3.2) + g1L("M31 58Q18 52 18 38", c, 4.5) + g1P("M18 40Q5 38 7 22Q15 23 18 30Q20 21 29 23Q31 38 18 40Z", c) + g1S("M11 28Q13 31 15 32", "#ff9a8f", 2);
    return g1Sh(50, 92, 32) + side + g1Grp("translate(100 0) scale(-1 1)", side) + g1L("M42 52V41", c, 2.6) + g1L("M58 52V41", c, 2.6)
      + g1E(50, 66, 26, 17, c) + g1F("M26 70Q34 83 50 83Q66 83 74 70Q64 78 50 78Q36 78 26 70Z", d) + g1F("M32 58Q40 51 52 51Q40 55 35 63Z", "#ff8f84") + g1O(62, 60, 2, d) + g1O(67, 66, 1.6, d) + g1O(38, 70, 1.6, d)
      + g1C(42, 37, 5.5, "#fff", 2.2) + g1C(58, 37, 5.5, "#fff", 2.2) + g1Eye(42.6, 37.5, 2.7) + g1Eye(57.4, 37.5, 2.7) + g1S("M44 70Q50 75 56 70", "#2b2350", 2); },
  reeffish: () => g1P("M20 50L4 34Q0 50 4 66Z", "#ff8c32") + g1S("M6 40Q4 50 6 60", "#2b2350", 2.2) + g1P("M36 31Q48 16 64 28Z", "#ff8c32") + g1P("M44 69Q50 80 60 70Z", "#ff8c32")
    + g1P("M16 50Q30 26 56 28Q80 30 91 50Q80 70 56 72Q30 74 16 50Z", "#ff8c32") + g1F("M22 56Q36 72 56 71Q78 69 89 52Q78 64 56 65Q36 66 22 56Z", "#e06a12")
    + g1P("M33 32Q26 50 33 68L42 70.5Q36 50 42 29Z", "#fff", 2.2) + g1P("M59 28Q53 50 59 72L68 70Q62 50 68 30Z", "#fff", 2.2) + g1F("M44 34Q52 30 58 31Q50 34 46 40Z", "#ffb061")
    + g1P("M47 50Q55 45 60 53Q54 60 47 56Z", "#ffb061", 2) + g1C(78, 45, 5, "#fff", 2) + g1Eye(79, 45.5, 2.6) + g1S("M89 54Q86 57 82 55", "#2b2350", 1.6),
  frog: () => { const c = "#58b85c", d = "#3c9549";
    return g1Sh(50, 92, 30) + g1P("M19 88Q13 70 30 64Q44 62 46 76Q46 86 38 89Z", d) + g1P("M10 92Q18 83 30 87L42 92Z", d, 2.5)
      + g1P("M24 78Q22 52 46 44Q70 40 80 56Q84 72 70 84Q46 92 24 78Z", c) + g1F("M40 84Q58 89 72 80Q81 70 79 60Q72 74 58 78Q48 81 40 84Z", "#eef4bd") + g1F("M30 62Q36 50 48 47Q38 54 34 66Z", "#8cd68a")
      + g1O(36, 70, 2.4, d) + g1O(44, 62, 2, d) + g1O(30, 76, 1.8, d) + g1L("M62 74Q59 84 66 89", d, 3.6) + g1S("M66 89l5 2M66 89l2 3M66 89l-3 3", "#2b2350", 2)
      + g1C(57, 42, 8.5, c) + g1C(76, 47, 8.5, c) + g1C(58, 41, 5.4, "#fff", 2) + g1C(77, 46, 5.4, "#fff", 2) + g1Eye(59, 41.5, 2.8) + g1Eye(78, 46.5, 2.8)
      + g1S("M54 62Q70 69 82 59", "#2b2350", 2.2) + g1O(74, 56, 1, "#2b2350") + g1O(79, 57, 1, "#2b2350"); },
  beaver: () => { const c = "#8b5a34", d = "#5b4636";
    return g1Sh(46, 92, 30) + g1P("M33 86Q14 93 6 85Q3 76 14 74Q26 74 35 80Z", d) + g1S("M10 78l6 9M16 76l6 10M22 76l5 8M8 85l13 -9M14 89l14 -10", "#3d2e22", 1.3)
      + g1P("M30 89Q24 60 42 50Q58 46 66 60Q72 74 66 89Z", c) + g1F("M50 60Q60 62 62 74Q62 84 58 88H48Q46 72 50 60Z", "#c99b6a") + g1F("M31 76Q32 64 38 57Q35 70 37 86H33Z", "#6f4423")
      + g1E(57, 89.5, 9, 3.2, d, 2.4) + g1C(52, 30, 4.5, c, 2.4) + g1E(62, 40, 15, 13, c) + g1F("M50 34Q54 28 62 28Q55 31 53 38Z", "#a8733f")
      + g1E(72, 46, 8.5, 6.5, "#dbb78c", 2.2) + g1E(77.5, 42.5, 3, 2.3, "#2b2350", 0) + g1R(70.5, 50, 5.5, 6.5, "#fff", 1, 1.5) + g1S("M73.2 50v6", "#2b2350", 1) + g1Eye(64, 36, 2.6)
      + g1L("M50 73L88 59", "#c48f51", 3) + g1P("M55 62Q64 59 68 66Q62 71 55 69Z", c, 2.2); },
  camel: () => { const c = "#dcae6c", d = "#b98a4e";
    return g1Sh(50, 92, 36, 5) + g1L("M30 60L28 85", d, 4) + g1L("M60 60L62 85", d, 4) + g1L("M17 50Q10 58 12 68", c, 2.2) + g1O(12, 70, 2.6, "#8a5a34")
      + g1L("M38 62V85", c, 4.6) + g1L("M54 62V85", c, 4.6) + [28, 38, 54, 62].map(x => g1E(x, 89, 5.2, 3, "#c49a5c", 2)).join("")
      + g1P("M60 54Q72 50 72 34L73 19L85 21Q85 40 80 54Q74 67 61 65Z", c)
      + g1P("M16 56Q14 44 26 42Q30 21 42 21Q54 21 56 40Q66 42 68 50Q70 62 60 66H26Q16 66 16 56Z", c) + g1F("M20 60Q30 66 60 65Q68 62 68 54Q60 60 48 60H30Q24 60 20 60Z", d) + g1F("M33 30Q37 24 43 24Q38 28 36 36Z", "#efc98f") + g1F("M61 55Q72 52 74 36L76 40Q76 52 70 60Z", d, 'opacity=".5"')
      + g1E(74, 11, 3, 4.6, c, 2.2) + g1P("M71 22Q71 11 82 11Q92 12 97 20Q99 27 92 28.5Q82 30 76 28Q71 26 71 22Z", c) + g1F("M88 22Q95 21 97 24Q95 28 89 28Z", "#efc98f")
      + g1Eye(82, 18, 2.4) + g1S("M79 14.5Q82 13 85 14.5", "#2b2350", 1.4) + g1O(95, 21.5, 1, "#2b2350") + g1S("M96 25Q92 26.5 89 25", "#2b2350", 1.3); },
  lizard: () => g1Sh(50, 92, 40, 4) + g1P("M8 92Q6 72 28 68Q58 60 84 70Q95 78 93 92Z", "#b9a88f") + g1F("M10 92Q10 82 22 80Q50 84 92 84V92Z", "#9a8a73") + g1S("M30 72Q44 68 58 69", "#d6c8b2", 2.4)
    + g1L("M12 66Q24 48 40 58", "#a8c463", 3.4) + g1L("M48 64L43 74L36 74", "#8eab4c", 3) + g1L("M66 60L72 70L79 69", "#8eab4c", 3)
    + g1P("M35 60Q50 46 66 51Q74 43 86 45Q95 49 91 56Q85 62 74 60Q62 70 46 68Q37 68 35 60Z", "#a8c463") + g1F("M40 64Q50 68 62 65Q70 62 76 58Q66 62 54 62Q46 63 40 64Z", "#e6edb4")
    + [[44, 57], [52, 54], [60, 55], [68, 53]].map(p => g1O(p[0], p[1], 2, "#6f8f3c")).join("") + g1Eye(84, 49.5, 2.2) + g1S("M91 55Q87 56 83 55", "#2b2350", 1.4),
  cactus: () => g1Sh(50, 92, 30) + g1P("M12 93Q50 80 88 93Z", "#e3c27a", 2.5) + g1L("M40 62H27Q20 62 20 54V40", "#43b05c", 9) + g1L("M60 52H74Q81 52 81 44V32", "#43b05c", 9)
    + g1R(38, 12, 24, 77, "#43b05c", 12) + g1F("M42 24Q42 16 48 15V84H42Z", "#74cc7e") + g1S("M50 20V84M56 22V84", "#2f8a43", 2) + g1S("M20 44V52M81 36V44", "#74cc7e", 2.5)
    + g1S("M38 30l-4 -2M38 46l-4 -2M38 74l-4 -2M62 26l4 -2M62 40l4 -2M62 66l4 -2M62 80l4 -2", "#2b2350", 1.6)
    + [0, 72, 144, 216, 288].map(a => g1C(g1N(50 + 5 * Math.cos(a * Math.PI / 180)), g1N(10 + 5 * Math.sin(a * Math.PI / 180)), 4, "#f77fb0", 1.6)).join("") + g1C(50, 10, 3, "#ffd21f", 1.4),
  rabbit: () => { const c = "#c9a27a", d = "#a67d56", lt = "#f3e3cf";
    return g1Sh(46, 92, 32) + g1C(15, 74, 7.5, "#fff") + g1P("M60 36Q50 10 60 3Q69 12 68 36Z", c) + g1F("M61.5 32Q57 15 61 9Q65 16 65 32Z", "#f4a9bd")
      + g1P("M14 76Q12 52 36 48Q56 46 66 58Q74 72 68 86Q52 92 30 90Q14 88 14 76Z", c) + g1F("M24 60Q32 52 44 51Q34 56 30 66Z", "#dcbb98") + g1F("M62 62Q71 64 71 74Q69 82 64 84Z", lt)
      + g1F("M24 84Q30 90 40 88Q48 84 49 78Q44 85 36 85Q28 86 24 84Z", d) + g1S("M23 74Q24 63 36 63Q48 64 50 77", "#2b2350", 2.5) + g1E(40, 89.5, 15, 3.8, d, 2.5)
      + g1R(58, 70, 8.5, 20, c, 4, 2.5) + g1E(64, 90, 7, 3, c, 2.3)
      + g1P("M71 36Q74 8 85 7Q90 22 80 39Z", c) + g1F("M74.5 33Q76 15 83 12.5Q85 22 79 35Z", "#f4a9bd")
      + g1E(72, 47, 15, 13, c) + `<ellipse cx="79" cy="52" rx="7" ry="5" fill="${lt}"/>` + g1F("M60 42Q64 36 72 35.5Q65 38 63 45Z", "#dcbb98") + g1Eye(75, 43, 3.2)
      + g1P("M84.5 47h4.6l-2.3 3.2Z", "#f77fb0", 1.3) + g1S("M86.8 50.5Q86 53 83 53", "#2b2350", 1.2) + g1S("M84 51.5L95 49.5M84 53.5L95 56", "#2b2350", 1); },
  lion: () => { const c = "#eeb85a", m = "#b4692a";
    return g1Sh(50, 92, 28) + g1L("M66 84Q84 86 85 70", c, 3) + g1C(85, 67, 4.5, m, 2.2) + g1P("M31 90Q27 66 44 58H58Q73 66 69 90Z", c) + g1F("M45 66Q50 62 55 66V88H45Z", "#f8dc9c")
      + g1P("M37 90Q37 81 43 81Q48 81 48 90Z", c, 2.5) + g1P("M52 90Q52 81 57 81Q63 81 63 90Z", c, 2.5)
      + g1Wool(50, 39, 23, 21, 13, 8, m) + g1S("M30 30q4 2 4 6M68 28q-4 3 -3 7M28 48q5 0 7 3M72 48q-5 0 -7 3M40 18q3 2 3 6M58 17q-2 3 -1 6", "#8a4a18", 2)
      + g1C(34, 24, 5.5, c, 2.4) + g1C(66, 24, 5.5, c, 2.4) + g1E(50, 41, 17, 16, c) + `<ellipse cx="50" cy="50" rx="9" ry="6.5" fill="#fff3e0"/>` + g1F("M40 30Q45 26 50 26Q44 29 42 34Z", "#f8dc9c")
      + g1P("M46 44H54L50 49.5Z", "#7a3b1a", 1.5) + g1S("M50 49.5Q50 53 46.5 53M50 49.5Q50 53 53.5 53", "#2b2350", 1.4) + g1Eye(42, 39, 2.8) + g1Eye(58, 39, 2.8) + g1O(44, 50, .9, "#2b2350") + g1O(56, 50, .9, "#2b2350"); },
  mouse: () => g1Sh(50, 92, 26) + g1L("M27 84Q7 88 8 72Q10 62 19 66", "#f4a9bd", 2.4) + g1C(46, 55, 9.5, "#9aa1b0") + g1O(46, 55, 5.5, "#f9c3d0")
    + g1P("M23 86Q19 64 44 60Q66 58 78 71Q87 80 90 84Q82 90 70 89H30Q23 89 23 86Z", "#aab0bd") + g1F("M28 86Q44 90 70 88Q80 88 86 84Q70 84 52 84Q36 84 28 86Z", "#e9ebf1") + g1F("M30 72Q36 64 46 63Q38 68 34 76Z", "#c6cbd6")
    + g1C(59, 57, 11, "#aab0bd") + g1O(59, 57, 6.5, "#f9c3d0") + g1Eye(73, 72, 2.7) + g1C(89.5, 83.5, 2.4, "#f77fb0", 1.5) + g1S("M82 80L94 74M83 83L96 80", "#2b2350", 1.1)
    + g1E(40, 89.5, 6, 2.8, "#f9c3d0", 2) + g1E(64, 89.5, 6, 2.8, "#f9c3d0", 2),
  cow: () => g1Sh(48, 92, 36, 5) + g1L("M12 44Q4 54 8 66", "#fff", 2) + g1O(8, 69, 3, "#3a3040") + g1R(26, 64, 8, 26, "#e3e0da", 3, 2.5) + g1R(60, 64, 8, 26, "#e3e0da", 3, 2.5)
    + g1P("M34 70Q36 81 46 79Q50 75 48 70Z", "#f9a8b8", 2.2) + g1P("M11 50Q11 35 28 35H62Q75 35 76 50V62Q76 73 64 73H24Q11 73 11 62Z", "#fff")
    + g1F("M22 37Q35 39 33 50Q25 57 16 49Q13 40 22 37Z", "#3a3040") + g1F("M46 52Q58 47 62 60Q57 71 47 70Q40 61 46 52Z", "#3a3040") + g1F("M60 37Q70 37 73 44Q66 46 60 37Z", "#3a3040") + g1F("M14 62Q20 72 40 72H24Q14 72 14 62Z", "#e3e0da")
    + g1R(16, 64, 8.5, 26, "#fff", 3, 2.5) + g1R(52, 64, 8.5, 26, "#fff", 3, 2.5) + [16, 26, 52, 60].map(x => g1R(x, 85, 8.5, 5.5, "#3a3040", 2, 2)).join("")
    + g1P("M72 22Q70 14 75 14Q77 18 77 23Z", "#f3e2bd", 2) + g1P("M88 22Q90 14 85 14Q83 18 83 23Z", "#f3e2bd", 2) + g1E(67, 27, 6.5, 3.6, "#fff", 2.2, 'transform="rotate(-20 67 27)"') + g1E(93, 27, 6.5, 3.6, "#fff", 2.2, 'transform="rotate(20 93 27)"')
    + g1P("M68 30Q69 20 80 20Q91 20 92 30Q94 46 88 54Q80 58 72 54Q66 46 68 30Z", "#fff") + g1F("M80 21Q91 21 91.5 32Q84 34 80 21Z", "#3a3040")
    + g1E(80, 49, 10, 7, "#f9c3d0", 2.2) + g1O(76, 48.5, 1.4, "#2b2350") + g1O(84, 48.5, 1.4, "#2b2350") + g1Eye(74, 34, 2.6) + g1O(86, 34, 3.2, "#fff") + g1Eye(86, 34, 2.6),
  butterfly: () => { const w = g1P("M50 50Q32 12 12 24Q4 44 26 55Q40 58 50 50Z", "#ff8c32") + g1P("M50 53Q30 56 22 70Q26 87 42 79Q50 68 50 53Z", "#ffb21f") + g1S("M46 48Q32 32 18 30M44 52Q30 46 16 44M46 58Q36 62 28 72", "#2b2350", 1.6)
      + [[14, 28], [11, 38], [18, 49], [25, 73], [33, 80]].map(p => g1O(p[0], p[1], 2, "#fff")).join("") + g1F("M30 26Q22 24 16 28Q24 28 30 34Z", "#ffb061");
    return w + g1Grp("translate(100 0) scale(-1 1)", w) + g1S("M48 34Q44 22 37 21M52 34Q56 22 63 21", "#2b2350", 2) + g1O(37, 21, 2, "#2b2350") + g1O(63, 21, 2, "#2b2350") + g1E(50, 56, 4.2, 17, "#3a3040", 2.2) + g1C(50, 37, 5, "#3a3040", 2.2) + g1S("M47 50h6M47 58h6M47.5 66h5", "#8a8098", 1.4); },
  puppy: () => { const c = "#dba268", d = "#9a5f2e", lt = "#fff7ea";
    return g1Sh(48, 92, 26) + g1L("M32 82Q18 80 15 64", c, 4.6) + g1P("M30 89Q25 64 40 54Q54 48 64 56Q72 68 68 89Z", c) + g1F("M48 58Q60 60 62 74Q62 84 57 88H46Q43 72 48 58Z", lt)
      + g1P("M43 89Q43 80 49 80Q54 80 54 89Z", lt, 2.5) + g1P("M56 89Q56 80 62 80Q67 80 67 89Z", lt, 2.5) + g1S("M47 86v3M51 86v3M60 86v3M64 86v3", "#2b2350", 1.2)
      + g1P("M43 54Q57 61 71 54L71 59Q57 66 43 59Z", "#e8433f", 2) + g1C(57, 64, 3.4, "#ffd21f", 1.6)
      + g1E(57, 36, 19, 17, c) + g1F("M57 19.500Q63 30 60.500 38H53.500Q51 30 57 19.500Z", lt) + `<ellipse cx="57" cy="44.500" rx="10.500" ry="7.500" fill="${lt}"/>`
      + g1P("M41 23Q27 25 29 44Q33 54 42 47Q45 34 45 25Z", d) + g1P("M73 23Q87 25 85 44Q81 54 72 47Q69 34 69 25Z", d) + g1S("M33 34Q33 42 37 46", "#7a4620", 1.8)
      + g1E(57, 41, 3.8, 2.9, "#2b2350", 0) + g1P("M54.500 47Q57 55 59.500 47Z", "#f77fb0", 1.3) + g1S("M57 44V47M52 47Q54.500 49 57 47Q59.500 49 62 47", "#2b2350", 1.4) + g1Eye(48, 34, 3.1) + g1Eye(66, 34, 3.1) + g1S("M45 28Q48 26 51 28M63 28Q66 26 69 28", "#7a4620", 1.6); }
};
const g1Zoo = (k, vb = "0 0 100 100") => g1svg(G1_ZOO[k](), vb);
/* ---------- things: each fits a 100 by 100 box ---------- */
const g1Petals = (x, y, r, pr, col, n = 5, sw = 1.6) => range(0, n - 1).map(i => g1C(g1N(x + r * Math.cos(i / n * 6.283 - 1.57)), g1N(y + r * Math.sin(i / n * 6.283 - 1.57)), pr, col, sw)).join("");
const g1Sneaker = (c, d) => g1P("M10 60Q10 46 22 46Q30 46 34 52Q46 62 62 64Q78 66 80 76V80H10Z", c) + g1F("M12 70Q40 74 78 74V79H12Z", d) + g1R(8, 78, 74, 8, "#fff", 4, 2.5) + g1S("M36 55l6 -5M43 59l6 -5M50 62l6 -5", "#fff", 2.4) + g1P("M10 60Q10 46 22 46Q26 46 29 48Q24 54 24 64Q16 64 10 60Z", "#fff", 2) + g1S("M64 70q6 0 10 4", "#fff", 2);
const g1Mitten = () => g1P("M30 34Q30 12 48 12Q66 12 66 34V58H30Z", "#e8433f") + g1P("M30 40Q16 34 14 46Q14 58 30 58Z", "#e8433f") + g1F("M56 16Q64 20 64 34V56H56Z", "#b92c24") + g1F("M36 20Q40 15 47 15Q41 18 39 26Z", "#ff8077") + g1R(27, 56, 42, 16, "#fff", 5, 2.5) + g1S("M35 59v10M42 59v10M49 59v10M56 59v10M63 59v10", "#c9cddb", 1.6) + g1Flake(48, 36, 7);
const g1Sock = (c, d) => g1P("M34 10H58V52L76 64Q84 70 80 78Q76 86 66 84L40 76Q32 72 34 62Z", c) + g1F("M66 84Q76 86 80 78Q84 70 76 64L70 60Q78 70 72 78Q70 82 66 84Z", d) + g1S("M35 30H57M35 40H57", "#fff", 4) + g1R(32, 8, 28, 11, "#fff", 4, 2.5) + g1S("M38 10v7M44 10v7M50 10v7M56 10v7", "#c9cddb", 1.5) + g1F("M36 62Q36 54 44 52Q38 58 40 68Z", "#fff", 'opacity=".4"');
const g1Scene = (sky, land, inner) => { const [d, u] = g1Grad(sky); return `<defs>${d}</defs><rect x="4" y="6" width="92" height="88" rx="18" fill="${u}"/><path d="M4 74Q30 66 54 72T96 68V76Q96 94 78 94H22Q4 94 4 76Z" fill="${land}"/>${inner}`; };
const g1KiteArt = () => g1S("M50 66Q40 78 52 84Q62 90 54 98", "#2b2350", 2) + [[45, 76, "#e8433f"], [56, 87, "#2f7fe0"]].map(p => g1P(`M${p[0]} ${p[1]}l-6 -4v8ZM${p[0]} ${p[1]}l6 -4v8Z`, p[2], 1.4)).join("")
  + g1P("M50 4L78 32L50 68L22 32Z", "#ffd21f") + g1F("M50 4L78 32H50Z", "#e8433f") + g1F("M50 32H78L50 68Z", "#2f7fe0") + g1F("M22 32H50V68Z", "#43b05c") + g1P("M50 4L78 32L50 68L22 32Z", "none") + g1S("M50 4V68M22 32H78", "#2b2350", 2) + g1F("M32 28L48 10V28Z", "#fff", 'opacity=".3"');
const g1TeddyArt = () => { const c = "#c98a52", d = "#9a5f2e", lt = "#f3d6ad";
  return g1Sh(50, 92, 28) + g1C(30, 20, 9, c) + g1O(30, 20, 4.5, lt) + g1C(70, 20, 9, c) + g1O(70, 20, 4.5, lt) + g1E(24, 60, 9, 13, c, 3, 'transform="rotate(24 24 60)"') + g1E(76, 60, 9, 13, c, 3, 'transform="rotate(-24 76 60)"')
    + g1E(34, 84, 12, 8, c) + g1O(34, 85, 5, lt) + g1E(66, 84, 12, 8, c) + g1O(66, 85, 5, lt) + g1E(50, 66, 22, 21, c) + `<ellipse cx="50" cy="69" rx="12" ry="13" fill="${lt}"/>` + g1F("M30 72Q36 86 50 86Q64 86 70 72Q62 82 50 82Q38 82 30 72Z", d, 'opacity=".5"')
    + g1C(50, 33, 21, c) + g1F("M33 28Q38 17 50 15Q41 20 38 30Z", "#dba268") + g1E(50, 40, 10, 7.5, lt, 2) + g1E(50, 36.5, 3.6, 2.8, "#2b2350", 0) + g1S("M50 39v3M46 43Q50 46 54 43", "#2b2350", 1.5) + g1Eye(41, 30, 2.8) + g1Eye(59, 30, 2.8)
    + g1P("M50 52L38 46V58Z", "#e8433f", 2) + g1P("M50 52L62 46V58Z", "#e8433f", 2) + g1C(50, 52, 3.4, "#b92c24", 1.8); };
const g1AppleArt = (x = 50, y = 54, s = 1) => g1Grp(`translate(${x} ${y}) scale(${s})`, g1S("M0 -24Q1 -34 8 -38", "#2b2350", 5) + g1S("M0 -24Q1 -34 8 -38", "#8a5a2b", 2.4) + g1P("M4 -30Q14 -42 26 -34Q16 -24 4 -30Z", "#43b05c", 2.2)
  + g1P("M0 -22Q-14 -34 -26 -22Q-36 -8 -28 14Q-20 34 -6 32Q0 30 6 32Q20 34 28 14Q36 -8 26 -22Q14 -34 0 -22Z", "#e8433f") + g1F("M6 32Q20 34 28 14Q33 0 30 -12Q28 14 6 26Q0 28 -8 26Q0 30 6 32Z", "#b92c24") + g1F("M-22 -8Q-22 -20 -12 -24Q-18 -14 -18 -2Q-22 -2 -22 -8Z", "#ff9a8f"));
const G1_PIC = {
  drum: () => g1Grp("translate(50 58) scale(.7) translate(-160 -127)", g1Drum(0)) + g1L("M12 14L40 34", "#e9bd84", 3) + g1C(41, 35, 3.5, "#f6e3b9", 2) + g1L("M88 14L60 34", "#e9bd84", 3) + g1C(59, 35, 3.5, "#f6e3b9", 2),
  train: () => g1Sh(50, 92, 44, 4) + g1S("M2 90H98", "#2b2350", 3) + g1C(67, 19, 5, "#fff", 1.6) + g1C(57, 12, 6.5, "#fff", 1.6) + g1C(43, 8, 7.5, "#fff", 1.6)
    + g1R(12, 34, 28, 42, "#e8433f", 4) + g1F("M32 38H38V74H32Z", "#b92c24") + g1R(18, 41, 15, 13, "#bfe6fb", 2, 2) + g1S("M21 44l4 5", "#fff", 1.6) + g1R(8, 29, 36, 8, "#b92c24", 3, 2.5)
    + g1R(38, 48, 44, 28, "#2f7fe0", 8) + g1F("M42 66H80V70Q80 74 76 74H42Z", "#1f5cb8") + g1F("M44 51H76Q78 51 78 53H44Z", "#6fb0f2") + g1S("M54 49v26M68 49v26", "#1f5cb8", 2)
    + g1P("M64 48V35H60L62 28H76L78 35H74V48Z", "#3a3d46", 2.5) + g1P("M45 48Q45 40 51 40Q57 40 57 48Z", "#ffd21f", 2.2) + g1P("M82 62L96 78H82Z", "#ffd21f", 2.5) + g1S("M84 70l6 7M84 76h8", "#2b2350", 1.4) + g1C(83, 55, 3.6, "#fff3a8", 2)
    + g1C(24, 78, 11, "#3a3d46") + g1C(24, 78, 4.5, "#e8433f", 2) + [48, 68].map(x => g1C(x, 81, 8, "#3a3d46", 2.6) + g1C(x, 81, 3.2, "#e8433f", 1.8)).join("") + g1L("M24 80H68", "#d5d9e0", 2),
  ship: () => g1C(56, 6, 5, "#fff", 1.6) + g1C(66, 3, 4, "#fff", 1.6) + g1R(42, 12, 13, 20, "#e8433f", 2) + g1F("M42.500 12.500H54.500V18H42.500Z", "#3a3d46") + g1R(32, 30, 34, 13, "#fff", 3) + [38, 46, 54].map(x => g1R(x, 33.500, 5, 5, "#7fc4f2", 1, 1.4)).join("")
    + g1R(22, 42, 54, 17, "#fff", 3) + g1F("M66 44H74V57H66Z", "#dfe5ee") + [28, 37, 46, 55, 64].map(x => g1C(x + 2, 50.500, 3, "#7fc4f2", 1.6)).join("")
    + g1P("M4 58H96L86 84H16Z", "#2b4a8c") + g1F("M7.500 64H93.500L91.500 70H10Z", "#e8433f") + g1F("M10 60H92L91 62H9Z", "#5374b8") + g1S("M80 62v-9M84 62v-9", "#2b2350", 2)
    + g1P("M0 80Q8 73 17 80T34 80T51 80T68 80T85 80T102 80V100H0Z", "#4aa3ec", 2.5) + g1S("M8 90q6 -4 12 0M40 92q6 -4 12 0M72 90q6 -4 12 0", "#d9f1ff", 2),
  leaf: () => g1S("M12 22q9 5 7 16M86 64q-9 6 -5 17M22 80q6 -8 16 -6", "#9aa0a8", 2.2, 'stroke-dasharray="3 5"') + g1Grp("rotate(24 50 50)", g1P("M50 12Q82 30 74 62Q66 82 50 86Q34 82 26 62Q18 30 50 12Z", "#ee8420") + g1F("M50 12Q82 30 74 62Q66 82 50 86Z", "#c8551a") + g1F("M34 36Q38 24 46 19Q42 30 40 44Z", "#ffbb4d") + g1S("M50 18V96M50 38L64 30M50 52L68 46M50 66L62 64M50 38L36 30M50 52L32 46M50 66L38 64", "#2b2350", 2)),
  leaves: () => g1Sh(50, 90, 36, 4) + g1LeafBit(32, 36, "#e8433f", -30, 3.6) + g1LeafBit(66, 50, "#ee8420", 20, 3.8) + g1LeafBit(38, 72, "#ffd21f", 50, 3.2) + g1LeafBit(74, 80, "#e8433f", -10, 2) + g1S("M10 16q8 4 6 14M88 20q-8 6 -4 14", "#9aa0a8", 2.2, 'stroke-dasharray="3 5"'),
  drop: () => `<ellipse cx="50" cy="90" rx="30" ry="5" fill="none" stroke="#7fc4f2" stroke-width="2.5"/><ellipse cx="50" cy="90" rx="17" ry="2.800" fill="none" stroke="#7fc4f2" stroke-width="2.500"/>` + g1P("M50 8Q74 42 74 58Q74 82 50 82Q26 82 26 58Q26 42 50 8Z", "#4aa3ec") + g1F("M50 82Q74 82 74 58Q74 50 70 42Q72 72 50 82Z", "#2f7fe0") + g1F("M37 50Q37 40 44 30Q42 44 42 56Q39 56 37 50Z", "#d9f1ff") + g1O(41, 62, 2.4, "#d9f1ff"),
  glass: () => g1Sh(50, 91, 24) + g1F("M33 42H67L64 82Q64 86 60 86H40Q36 86 36 82Z", "#7fc4f2") + g1F("M58 44H67L64 82Q64 86 60 86H56Z", "#4aa3ec") + `<ellipse cx="50" cy="42" rx="17" ry="3.500" fill="#b9e3fb"/>` + g1P("M29 16L35 84Q35 89 40 89H60Q65 89 65 84L71 16Z", "#eaf7ff", 3, 'fill-opacity=".3"') + g1S("M29 16Q50 22 71 16", "#2b2350", 2.2) + g1S("M37 26L40 70", "#fff", 3.2) + g1O(55, 62, 2, "#fff") + g1O(50, 72, 1.5, "#fff") + g1O(57, 52, 1.3, "#fff"),
  fizzy: () => g1Sh(50, 92, 24) + g1L("M57 28L66 4", "#e8433f", 3.4) + g1S("M59 22l3 -8", "#fff", 1.4) + g1P("M29 30H71L65 86Q65 90 61 90H39Q35 90 35 86Z", "#ff9d2e") + g1F("M60 32H70L64.500 86Q64 89 61 89H56Z", "#e07412") + g1F("M33 34H39L42 84H38Z", "#ffc27a") + [[46, 46, 2.2], [54, 58, 1.8], [44, 66, 2], [52, 76, 1.6], [57, 42, 1.4]].map(b => g1O(b[0], b[1], b[2], "#fff", 'opacity=".85"')).join("")
    + g1P("M32 54Q50 46 68 54L67 66Q50 58 33 66Z", "#fff", 2) + g1Star5(50, 58, 4.500, "#e8433f") + g1R(26, 24, 48, 9, "#fff", 4, 2.5) + g1S("M30 28.500h40", "#d5d9e0", 1.6),
  food: () => g1Sh(50, 92, 40, 4) + g1E(50, 80, 42, 11, "#fff") + `<ellipse cx="50" cy="79" rx="31" ry="6.500" fill="none" stroke="#d5d9e0" stroke-width="2"/>`
    + g1R(25, 50, 8, 22, "#8fcf6a", 3, 2.5) + g1C(20, 46, 9, "#43b05c", 2.5) + g1C(37, 46, 9, "#43b05c", 2.5) + g1C(29, 37, 10, "#43b05c", 2.5) + g1O(29, 45, 7, "#43b05c") + g1O(25, 36, 3, "#74cc7e") + g1O(18, 45, 2.4, "#74cc7e")
    + g1P("M52 36Q58 22 66 26Q62 34 60 40Z", "#43b05c", 2) + g1P("M58 38Q70 26 76 34Q68 40 62 42Z", "#5fbf6a", 2) + g1P("M20 80Q40 54 58 36Q68 38 66 48Q50 70 20 80Z", "#ff8c32") + g1F("M20 80Q50 70 66 48Q66 44 64 42Q52 64 26 76Z", "#e06a12") + g1S("M40 62l5 3M48 52l5 3M33 70l4 2", "#c8551a", 1.6)
    + g1AppleArt(72, 68, .5),
  apple: () => g1Sh(50, 91, 28) + g1AppleArt(50, 56, 1),
  sandwich: () => g1Sh(50, 92, 40, 4) + g1E(50, 84, 44, 8, "#fff") + g1R(14, 68, 72, 13, "#e9bd84", 6) + g1F("M18 75H82V77Q82 79 80 79H20Q18 79 18 77Z", "#c99a5c") + g1P("M10 68Q16 59 24 66T40 66T56 66T72 66T90 66V71H10Z", "#5fbf6a", 2.5)
    + g1R(16, 54, 68, 9, "#e8433f", 4, 2.5) + g1S("M22 58h8M40 58h10M62 58h10", "#ff9a8f", 1.8) + g1P("M12 50H88L80 58H70L64 64L58 58H20Z", "#ffcb2b", 2.5) + g1R(14, 30, 72, 22, "#f6e3b9", 9) + g1F("M18 44H82V46Q82 50 78 50H22Q18 50 18 46Z", "#e2c890") + g1S("M24 36Q50 31 76 36", "#fff9ea", 2.4) + g1S("M14 41H86", "#c99a5c", 0),
  cupcake: () => g1Sh(50, 92, 26) + g1P("M26 56H74L67 88Q67 90 64 90H36Q33 90 33 88Z", "#22b0a8") + g1S("M36 58l3 30M45 58l1.500 30M55 58l-1.500 30M64 58l-3 30", "#178a84", 2) + g1F("M66 58H72L66 88H62Z", "#178a84", 'opacity=".5"')
    + g1P("M22 56Q16 44 30 42Q28 30 42 30Q42 18 54 20Q66 20 62 32Q76 32 72 44Q84 46 78 56Z", "#ffc4da") + g1F("M30 54Q50 58 76 54Q80 50 74 46Q60 52 40 50Q30 50 30 54Z", "#f77fb0", 'opacity=".6"') + g1F("M34 40Q36 34 44 34Q38 38 38 44Z", "#fff") + g1S("M30 47Q50 52 72 45M40 34Q52 38 62 33", "#f77fb0", 1.8)
    + [[36, 46, "#ffd21f", 30], [52, 42, "#2f7fe0", -20], [64, 48, "#43b05c", 50], [46, 28, "#e8433f", 10]].map(p => g1S(`M${p[0]} ${p[1]}l4 2`, p[2], 2.6)).join("") + g1C(52, 14, 6.500, "#e8433f", 2.2) + g1O(50, 12, 1.6, "#fff") + g1S("M53 8Q56 2 61 2", "#2b2350", 1.8),
  candy: () => g1Sh(50, 86, 36, 4) + g1P("M30 50L8 34Q4 50 8 66Z", "#ffc4da") + g1S("M12 42L24 50L12 58", "#f77fb0", 2) + g1P("M70 50L92 34Q96 50 92 66Z", "#ffc4da") + g1S("M88 42L76 50L88 58", "#f77fb0", 2)
    + g1C(50, 50, 24, "#fff") + [0, 60, 120, 180, 240, 300].map(a => g1F("M50 50Q58 40 54 27Q64 30 68 36Q62 42 50 50Z", "#e8433f", `transform="rotate(${a} 50 50)"`)).join("") + g1C(50, 50, 24, "none") + g1F("M34 40Q38 31 47 29Q40 34 38 44Z", "#fff", 'opacity=".8"'),
  icecream: () => g1Sh(50, 94, 16, 3) + g1P("M32 52L50 94L68 52Z", "#e9bd84") + g1S("M38 56L56 80M46 54L61 72M62 56L44 80M54 54L39 72", "#b98452", 1.8) + g1F("M60 54H66L51 90L50 86Z", "#c99a5c", 'opacity=".6"')
    + g1C(50, 40, 19, "#ffc4da") + g1P("M30 46Q30 54 36 52Q40 58 46 52Q52 58 58 52Q64 56 70 46Z", "#ffc4da", 2.6) + g1F("M58 26Q68 32 68 44Q62 50 56 50Q64 42 58 26Z", "#f77fb0", 'opacity=".55"') + g1C(50, 20, 13, "#fff6e0") + g1F("M56 12Q62 16 62 24Q58 30 54 31Q59 24 56 12Z", "#e9d7a0") + g1O(44, 15, 3, "#fff") + g1O(40, 34, 3.400, "#fff", 'opacity=".8"')
    + g1C(52, 5, 4.500, "#e8433f", 2) + [[40, 44, "#2f7fe0"], [56, 40, "#43b05c"], [48, 36, "#ffd21f"]].map(p => g1S(`M${p[0]} ${p[1]}l3 2`, p[2], 2.4)).join(""),
  balloon: () => g1S("M50 66Q42 76 52 82Q60 88 50 98", "#2b2350", 2) + g1P("M50 64L45 70H55Z", "#b92c24", 2) + g1P("M50 6Q76 6 76 34Q76 54 50 64Q24 54 24 34Q24 6 50 6Z", "#e8433f") + g1F("M50 64Q76 54 76 34Q76 26 72 18Q74 46 50 60Z", "#b92c24") + g1F("M34 28Q34 16 44 12Q40 20 40 32Q36 32 34 28Z", "#ff9a8f"),
  kite: () => g1KiteArt(),
  yoyo: () => g1Sh(50, 92, 24) + g1S("M50 36V8", "#2b2350", 2) + `<circle cx="50" cy="6" r="4" fill="none" stroke="#2b2350" stroke-width="2"/>` + g1C(50, 62, 27, "#2f7fe0") + g1F("M50 89Q77 89 77 62Q77 54 74 48Q74 78 50 86Q40 88 32 82Q40 89 50 89Z", "#1f5cb8") + g1C(50, 62, 18, "#ffd21f", 2.5) + g1Star5(50, 62, 10, "#e8433f") + g1F("M30 52Q33 42 42 38Q36 46 35 56Z", "#8cc0f7"),
  teddy: () => g1TeddyArt(),
  bed: () => g1Sh(50, 92, 44, 4) + g1R(6, 30, 12, 58, "#8a5a2b", 4) + g1F("M8 34H12V84H8Z", "#ab7742") + g1R(84, 52, 10, 36, "#8a5a2b", 4) + g1R(14, 62, 74, 16, "#f6ecd6", 4) + g1E(30, 58, 13, 7, "#fff", 2.5) + g1F("M20 60Q30 66 42 60Q34 64 26 63Z", "#dfe5ee")
    + g1P("M40 56Q64 50 88 56V78H40Z", "#3f9be8") + g1F("M40 70H88V78H40Z", "#1f6fc8") + g1P("M40 56Q64 50 88 56V62Q64 56 40 62Z", "#fff", 2.2) + [[50, 68], [64, 66], [78, 69]].map(p => g1Star5(p[0], p[1], 3.600, "#ffd21f")).join("") + g1R(12, 76, 78, 7, "#8a5a2b", 3, 2.5),
  home: () => g1Scene(["#8fd3f7", "#e2f6ff"], "#8fd072", g1Cl(74, 24, .3, .95) + g1TreeArt(1, 82, 84, .34) + g1House(44, 86, 1.05) + g1Bloom(14, 88, "#f77fb0", 2.6, 5) + g1Bloom(72, 90, "#ffd21f", 2.6, 5)),
  coat: () => g1Sh(50, 93, 30) + g1P("M30 22L10 40L18 66L28 60V88H72V60L82 66L90 40L70 22Q60 30 50 30Q40 30 30 22Z", "#2f7fe0") + g1F("M62 34H72V86H62Z", "#1f5cb8", 'opacity=".6"') + g1F("M14 42L24 30L26 44L18 60Z", "#6fb0f2", 'opacity=".7"') + g1S("M28 46H72M28 60H72M28 74H72M28 60L18 66M72 60L82 66", "#1f5cb8", 2)
    + g1S("M50 30V88", "#2b2350", 2.5) + g1S("M50 34V86", "#d5d9e0", 1, 'stroke-dasharray="2 2"') + g1P("M28 22Q28 8 50 8Q72 8 72 22Q62 32 50 32Q38 32 28 22Z", "#fff6e0", 2.6) + g1S("M34 20q3 -4 6 0M44 24q3 -4 6 0M54 24q3 -4 6 0M62 19q3 -4 6 0", "#d9c9a4", 1.6) + g1R(32, 66, 12, 4, "#1f5cb8", 2, 1.6) + g1R(56, 66, 12, 4, "#1f5cb8", 2, 1.6) + g1R(26, 84, 48, 6, "#1f5cb8", 3, 2.2),
  air: () => g1Scene(["#8fd3f7", "#e9f8ff"], "#a5de7e", g1Cl(30, 30, .44, 1) + g1S("M12 52H58Q70 52 70 42Q70 34 62 34Q56 34 56 40", "#2b2350", 5) + g1S("M12 52H58Q70 52 70 42Q70 34 62 34Q56 34 56 40", "#fff", 2.400) + g1S("M20 64H74Q86 64 86 74Q86 82 78 82Q73 82 73 77", "#2b2350", 5) + g1S("M20 64H74Q86 64 86 74Q86 82 78 82Q73 82 73 77", "#fff", 2.400)
    + g1S("M30 42H46", "#2b2350", 5) + g1S("M30 42H46", "#fff", 2.400) + g1LeafBit(82, 50, "#43b05c", -30, 1.3) + g1LeafBit(52, 76, "#5fbf6a", 20, 1.1) + g1LeafBit(22, 78, "#43b05c", 50, 1)),
  shoes: () => g1Sh(50, 92, 42, 4) + g1Grp("translate(26 -8) scale(.8)", g1Sneaker("#3f9be8", "#1f6fc8")) + g1Grp("translate(2 6)", g1Sneaker("#3f9be8", "#1f6fc8")),
  mittens: () => g1Sh(50, 90, 40, 4) + g1S("M30 78Q50 98 70 78", "#2b2350", 2.2) + g1Grp("translate(-12 14) rotate(-10 48 40)", g1Mitten()) + g1Grp("translate(108 14) scale(-1 1) rotate(-10 48 40)", g1Mitten()),
  scarf: () => g1Sh(50, 92, 34, 4) + g1P("M22 22Q50 6 78 22Q88 34 78 44Q50 58 22 44Q12 34 22 22Z", "#e8433f") + `<ellipse cx="50" cy="31" rx="20" ry="8" fill="#fffdf6" stroke="#2b2350" stroke-width="2.500"/>` + g1F("M24 40Q50 54 76 40Q80 38 82 34Q76 48 50 52Q28 50 20 38Z", "#b92c24")
    + g1S("M30 20l4 22M44 14l2 34M58 14l-1 34M71 20l-4 23", "#ffd21f", 3.400) + g1P("M34 44L26 80H44L50 50Z", "#e8433f") + g1S("M31 58h16M29 68h16", "#ffd21f", 3.400) + g1S("M27 80v8M31.500 80v8M36 80v8M40.500 80v8", "#2b2350", 4) + g1S("M27 80v8M31.500 80v8M36 80v8M40.500 80v8", "#e8433f", 1.800)
    + g1P("M56 50L60 84H78L68 44Z", "#e8433f") + g1F("M70 50L78 84H72L64 48Z", "#b92c24") + g1S("M59 62h14M61 72h15", "#ffd21f", 3.400) + g1S("M62 84v8M66.500 84v8M71 84v8M75.500 84v8", "#2b2350", 4) + g1S("M62 84v8M66.500 84v8M71 84v8M75.500 84v8", "#e8433f", 1.800),
  sled: () => g1F("M0 84Q30 74 60 80T100 78V100H0Z", "#eaf1fa") + g1Sh(50, 86, 40, 4, .14) + g1S("M10 60Q4 60 4 68Q4 80 16 80H88", "#2b2350", 6.500) + g1S("M10 60Q4 60 4 68Q4 80 16 80H88", "#e8433f", 3) + g1L("M26 62V79M70 62V79", "#e8433f", 2.600)
    + g1P("M14 50H86Q90 50 90 55V60Q90 64 86 64H14Q8 64 8 58Q8 50 14 50Z", "#d9a860") + g1S("M14 54.500H88M14 59.500H88", "#a8733f", 1.800) + g1F("M12 52H86Q88 52 88 53H12Z", "#f1cf94") + g1S("M12 54Q-4 40 14 30", "#2b2350", 4.500) + g1S("M12 54Q-4 40 14 30", "#f6ecd6", 2) + g1Flake(72, 24, 6) + g1Flake(40, 16, 4.500) + g1O(88, 38, 2.400, "#fff") + g1O(24, 14, 2, "#fff"),
  shorts: () => g1Sh(50, 92, 32, 4) + g1P("M20 20H80L88 82H56L50 50L44 82H12Z", "#3f9be8") + g1F("M70 30H81L87 80H76Z", "#1f6fc8", 'opacity=".6"') + g1F("M24 30H30L24 78H16Z", "#8cc0f7", 'opacity=".7"') + g1R(18, 16, 64, 12, "#ffd21f", 4, 2.600) + g1S("M26 22h8M40 22h8M54 22h8M68 22h8", "#e0a800", 2)
    + g1S("M50 28V50", "#2b2350", 2.400) + g1S("M26 36Q36 44 28 52M74 36Q64 44 72 52", "#1f6fc8", 2.200) + g1S("M46 28Q42 40 46 44M54 28Q58 40 54 44", "#fff", 2.200) + g1S("M14 76H43M57 76H86", "#fff", 2.600),
  sandals: () => g1Sh(50, 92, 40, 4) + [[30, 0], [68, 6]].map(([x, dy], i) => g1Grp(`translate(${x} ${48 + dy}) rotate(${i ? 8 : -8})`, g1P("M-13 -30Q0 -44 13 -30Q18 -6 13 22Q9 38 0 38Q-9 38 -13 22Q-18 -6 -13 -30Z", "#e9bd84") + g1F("M-9 -28Q0 -38 9 -28Q13 -6 9 20Q6 32 0 32Q-6 32 -9 20Q-13 -6 -9 -28Z", "#c99a5c")
      + g1P("M-15 -12Q0 -26 15 -12L15 -2Q0 -16 -15 -2Z", "#e8433f", 2.400) + g1P("M-14 10Q0 2 14 10L14 19Q0 11 -14 19Z", "#e8433f", 2.400) + g1C(0, -14, 3, "#ffd21f", 1.600))).join(""),
  sunhat: () => g1Sh(50, 86, 44, 5) + g1E(50, 68, 46, 15, "#f1cf7f") + `<ellipse cx="50" cy="66" rx="36" ry="9.500" fill="#e2b85a"/>` + g1S("M10 70Q50 86 90 70", "#d6a84a", 2) + g1P("M24 64Q22 24 50 22Q78 24 76 64Q50 74 24 64Z", "#f1cf7f") + g1F("M64 30Q76 40 75 62Q68 66 62 67Q70 50 64 30Z", "#d6a84a") + g1S("M32 34Q50 28 68 34M28 46Q50 40 72 46", "#d6a84a", 1.800) + g1F("M32 40Q36 28 46 25Q40 32 38 44Z", "#fbe6ad")
    + g1P("M24 54Q50 64 76 54L76.500 64Q50 74 23.500 64Z", "#e8433f", 2.500) + g1P("M70 60L88 54L84 64L90 72L70 68Z", "#e8433f", 2.200),
  hatchling: () => g1Sh(50, 92, 42, 4) + g1Grp("translate(50 42) scale(.6) translate(-50 -50)", g1C(46, 60, 17, "#ffd84a") + g1C(54, 46, 15, "#ffd84a") + g1O(49, 40, 3.200, "#fff", 'opacity=".55"') + g1S("M51 32Q50 24 55 27M56 31Q59 24 62 29", "#2b2350", 3) + g1P("M67 43L80 48L67 53Z", "#ff9d2e", 2.600) + g1Eye(59, 43, 3) + g1O(56, 51, 3, "#ff9aa8", 'opacity=".6"'))
    + g1P("M34 62L38 50L43 56L48 48L53 56L58 49L62 56L66 52V66Q50 74 34 66Z", "#fff6e0", 2.400) + g1E(26, 62, 8, 10, "#cfeaf7", 2.400, 'transform="rotate(-14 26 62)"') + g1E(74, 62, 8, 10, "#cfeaf7", 2.400, 'transform="rotate(14 74 62)"') + g1O(24, 58, 2, "#fff")
    + g1P("M8 64Q10 90 50 90Q90 90 92 64Q72 76 50 76Q28 76 8 64Z", "#a8733f") + g1S("M12 70Q30 84 54 82M24 80Q50 90 78 78M40 78Q64 82 88 68M16 66Q40 80 70 76M58 86Q76 84 90 70", "#6d4526", 2) + g1S("M6 66L16 60M94 66L86 58M20 88l-6 4M82 88l6 3", "#8a5a2b", 2.400),
  tulip: () => g1Sh(50, 93, 30) + [[34, "#ffcb2b", "#e0a800", 44, .82], [62, "#e8433f", "#b92c24", 30, 1]].map(([x, c, d, y, s]) => g1L(`M${x} 92V${y + 22}`, "#3fae58", 3) + g1P(`M${x} 88Q${x - 18} 78 ${x - 16} 56Q${x - 4} 68 ${x} 88Z`, "#43b05c", 2.400) + g1P(`M${x} 88Q${x + 18} 76 ${x + 18} 58Q${x + 4} 68 ${x} 88Z`, "#5fbf6a", 2.400)
      + g1Grp(`translate(${x} ${y}) scale(${s})`, g1P("M-15 -4Q-16 -20 -10 -24Q-4 -18 0 -26Q4 -18 10 -24Q16 -20 15 -4Q14 16 0 20Q-14 16 -15 -4Z", c) + g1F("M4 -18Q10 -22 10 -24Q16 -20 15 -4Q14 16 0 20Q10 10 8 -6Z", d) + g1S("M-6 -16Q-9 0 -3 14", "#fff", 2, 'opacity=".6"'))).join(""),
  snowflake: () => g1C(50, 50, 42, "#3f9be8") + g1F("M50 92Q92 92 92 50Q92 40 88 30Q90 70 50 86Q30 90 16 76Q28 92 50 92Z", "#1f6fc8") + g1O(26, 28, 3, "#fff", 'opacity=".7"') + g1O(74, 70, 2.400, "#fff", 'opacity=".7"') + g1O(72, 26, 2, "#fff", 'opacity=".7"')
    + range(0, 5).map(i => g1S("M50 50V18M50 28l-7 -7M50 28l7 -7M50 38l-5 -5M50 38l5 -5", "#fff", 4, `transform="rotate(${i * 60} 50 50)"`)).join("") + g1O(50, 50, 4.500, "#fff"),
  ball: () => g1Scene(["#8fd3f7", "#e2f6ff"], "#7cc55c", g1S("M8 58h18M4 68h16M12 78h12", "#fff", 3) + g1Grp("translate(-2 36) scale(.5)", g1Sneaker("#e8433f", "#b92c24")) + g1Sh(64, 82, 20, 3) + g1C(64, 60, 21, "#fff") + g1F("M64 81Q85 81 85 60Q85 54 83 49Q82 72 64 78Q54 80 46 72Q52 81 64 81Z", "#d5d9e0")
      + g1P("M64 50L73 57L69.500 68H58.500L55 57Z", "#3a3040", 1.600) + g1F("M64 39L71 42L64 46L57 42Z", "#3a3040") + g1F("M83 52L85 60L80 66L76 58Z", "#3a3040") + g1F("M45 52L43 60L48 66L52 58Z", "#3a3040") + g1F("M56 79L64 81L72 79L68 73H60Z", "#3a3040") + g1S("M64 46V50M73 57L76 58M55 57L52 58M69.500 68L68 73M58.500 68L60 73", "#2b2350", 1.600)),
  cart: () => g1Sh(52, 92, 36, 4) + g1L("M6 20H18L28 66H80", "#8d929c", 3) + g1R(2, 16, 16, 7, "#e8433f", 3, 2.400) + g1R(36, 18, 14, 22, "#ffcb2b", 2, 2.200) + g1S("M39 24h8", "#e8433f", 2.400) + g1C(64, 30, 9, "#43b05c", 2.200) + g1R(70, 20, 12, 20, "#f77fb0", 2, 2.200) + g1P("M52 36Q50 20 56 14Q62 20 60 36Z", "#ff8c32", 2.200)
    + g1P("M20 32H88L80 60H27Z", "#dfe5ee", 3, 'fill-opacity=".55"') + g1S("M24 41.500H85M26 51H82.500M33 32L37 60M46 32L48 60M59 32L59 60M72 32L70 60", "#8d929c", 2) + g1L("M34 66L30 78M74 66L78 78", "#8d929c", 2.600) + [30, 78].map(x => g1C(x, 84, 6.500, "#3a3d46", 2.500) + g1O(x, 84, 2.400, "#d5d9e0")).join(""),
  doorbell: () => g1Fill(["#fdebc8", "#f7d7a2"], 4, 6, 92, 88, 'rx="18"') + g1R(18, 14, 34, 72, "#fff", 8) + g1F("M42 18H48V82H42Z", "#dfe5ee") + g1C(35, 38, 11, "#ffd21f") + g1C(35, 38, 5.500, "#ff8c32", 2) + g1S("M29 68h12M29 74h12", "#c9cddb", 2.400) + g1Glow(35, 38, 20, "#fff3a8", .7)
    + g1S("M58 20q6 4 6 12M64 12q10 8 9 22", "#2b2350", 2.600) + g1P("M48 40Q64 38 70 44H92V76H70Q58 76 58 66Q54 62 58 58Q54 52 60 50H46Q42 46 48 40Z", "#f1c9a5") + g1S("M60 50h10M59 58h10M60 66h9", "#b9875f", 1.800) + g1R(88, 40, 10, 40, "#3f9be8", 2, 2.400),
  dogrope: () => G1_ZOO.puppy() + g1L("M62 48Q78 50 98 40", "#f6ecd6", 3.600) + g1S("M68 47l3 4M76 46l3 4M84 44l3 4M91 42l3 4", "#c9a26e", 1.600) + g1C(64, 48, 4.500, "#f6ecd6", 2),
  socks: () => g1Sh(50, 92, 36, 4) + g1Grp("translate(-14 2) rotate(-6 50 50)", g1Sock("#8f6fe0", "#6a4cc0")) + g1Grp("translate(14 8) rotate(6 50 50)", g1Sock("#22b0a8", "#178a84")),
  bell: () => g1Sh(50, 92, 30) + g1S("M10 40q-6 10 0 20M90 40q6 10 0 20M2 34q-9 16 0 32M98 34q9 16 0 32", "#2b2350", 2.600) + g1R(44, 4, 12, 24, "#8a5a2b", 5) + g1F("M46 7H49V25H46Z", "#ab7742") + g1C(50, 84, 6, "#8d929c", 2.500)
    + g1P("M50 24Q72 26 74 58L82 76Q84 82 76 82H24Q16 82 18 76L26 58Q28 26 50 24Z", "#ffcb2b") + g1F("M60 28Q72 34 74 58L82 76Q83 80 78 81H66Q72 70 68 50Q66 34 60 28Z", "#e0a800") + g1F("M34 50Q36 36 44 31Q40 40 39 54Z", "#fff3a8") + g1S("M27 66H73", "#e0a800", 2.400) + g1R(40, 20, 20, 7, "#e0a800", 3, 2.400),
  potplant: () => g1Sh(50, 93, 26) + g1L("M50 62V40", "#3fae58", 3.400) + g1P("M50 46Q30 44 24 24Q44 22 50 46Z", "#43b05c") + g1S("M46 42Q38 34 30 28", "#2c8644", 1.800) + g1P("M50 40Q54 18 76 14Q76 36 50 40Z", "#5fbf6a") + g1S("M54 36Q62 26 72 18", "#2c8644", 1.800) + g1P("M50 56Q62 50 70 56Q62 64 50 56Z", "#74cc7e", 2.200)
    + g1E(50, 64, 20, 4.500, "#6d4526", 2.200) + g1P("M30 66H70L64 90H36Z", "#ee8420") + g1F("M60 68H69L63.500 89H57Z", "#c8631a") + g1R(26, 60, 48, 9, "#ffa24d", 4, 2.600) + g1F("M34 72H38L40 86H36Z", "#ffc78f"),
  heart: () => g1Sh(50, 92, 22, 3) + g1P("M50 86Q10 58 12 34Q14 14 32 14Q44 14 50 26Q56 14 68 14Q86 14 88 34Q90 58 50 86Z", "#e8433f") + g1F("M50 86Q90 58 88 34Q87 26 82 20Q86 50 50 78Z", "#b92c24") + g1F("M22 34Q22 22 32 20Q26 28 27 40Q23 40 22 34Z", "#ff9a8f"),
  star: () => g1Sh(50, 92, 22, 3) + `<path d="M${range(0, 9).map(i => { const a = (i * 36 - 90) * Math.PI / 180, q = i % 2 ? 19 : 42; return g1N(50 + q * Math.cos(a)) + " " + g1N(50 + q * Math.sin(a)); }).join("L")}Z" fill="#ffd21f" stroke="#2b2350" stroke-width="3" stroke-linejoin="round"/>` + g1F("M50 8L60 36H50Z", "#ffe98a") + g1F("M75 82L50 66L64 54L90 37L68 56Z", "#e0a800", 'opacity=".7"')
};


/* ---------- scenery: trees, a house, a fence, the land ---------- */
const g1Mix = (a, b, t) => "#" + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");
const G1_LEAF = [["#9ad66a", "#c5ee9c", "#6fb64c"], ["#43b05c", "#72d07c", "#2c8644"], ["#f08a24", "#ffbb4d", "#c8551a"]];
/* a tree through the year: 0 spring blossom, 1 summer green, 2 fall color, 3 bare winter branches with snow */
function g1TreeArt(k, x = 160, y = 150, sc = 1, shadow = true) {
  const trunk = g1P("M-9 0Q-5 -22 -7 -42L-20 -58L-14 -63L-3 -50L-3 -68H4L5 -49L15 -62L20 -57L8 -40Q6 -20 10 0Z", "#8a5a2b") + g1F("M-6 -3Q-3 -24 -5 -42L-2 -44Q-1 -22 -2 -3Z", "#ab7742") + g1S("M3 -8Q2 -22 4 -34M-1 -12v-8", "#5f3c1a", 1.6);
  let top;
  if (k < 0) top = "";
  else if (k === 3) top = g1L("M-17 -60L-30 -78M17 -60L31 -76M0 -66V-100M-24 -70L-38 -70M24 -68L38 -70M0 -80L-13 -94M0 -84L13 -96M-30 -78L-34 -90M31 -76L36 -88", "#8a5a2b", 3)
    + g1S("M-39 -72h7M-35 -91l4 3M-14 -96l5 4M-3 -102h6M10 -98l5 3M33 -90l5 2M32 -72h7M-28 -80l5 3M24 -78l5 -3", "#fff", 4.5) + g1S("M-12 -62L-5 -55M12 -61L6 -53", "#fff", 3.5);
  else {
    const [base, hi, lo] = G1_LEAF[k];
    top = [[-24, -62, 21], [24, -62, 21], [-14, -82, 20], [15, -84, 20], [0, -94, 17]].map(p => g1C(p[0], p[1], p[2], base)).join("") + g1O(0, -70, 26, base)
      + g1F("M-42 -56Q-30 -40 -8 -44Q16 -38 40 -52Q46 -62 44 -66Q30 -50 4 -54Q-24 -48 -42 -56Z", lo) + g1O(-13, -90, 9, hi) + g1O(-28, -68, 7, hi) + g1O(10, -80, 7, hi) + g1O(-4, -98, 5, hi)
      + g1S("M-8 -60q5 -5 10 0M14 -66q5 -5 10 0M-26 -52q4 -4 8 0", lo, 2)
      + (k === 0 ? [[-28, -72], [-10, -98], [14, -92], [30, -66], [-16, -60], [4, -76], [32, -82], [-34, -56], [16, -56]].map((p, i) => g1C(p[0], p[1], 4.2, i % 2 ? "#ffd3e2" : "#f77fb0", 1.4) + g1O(p[0], p[1], 1.3, "#ffd21f")).join("")
        : k === 2 ? [[-28, -72], [-10, -98], [14, -92], [30, -66], [-16, -60], [4, -76], [32, -82]].map((p, i) => g1E(p[0], p[1], 4.6, 2.8, i % 2 ? "#e8433f" : "#ffd21f", 1.3, `transform="rotate(${i * 50} ${p[0]} ${p[1]})"`)).join("") : "");
  }
  return `<g transform="translate(${x} ${y}) scale(${sc})">${shadow ? g1Sh(0, 1, 34, 5, .18) : ""}${trunk}${top}</g>`;
}
const g1Pine = (x, y, s = 1, snow) => `<g transform="translate(${x} ${y}) scale(${s})">${g1Sh(0, 1, 18, 3, .18)}${g1R(-4, -13, 8, 14, "#8a5a2b", 2, 2.5)}${[[-26, -12, -40], [-21, -30, -58], [-15, -48, -76]].map(([w, b, t]) => g1P(`M0 ${t}L${w} ${b}Q0 ${b + 7} ${-w} ${b}Z`, "#2f8a43", 2.5) + g1F(`M0 ${t + 5}L${w * .7} ${b - 2}Q${w * .5} ${b - 10} 0 ${t + 5}Z`, "#4fae58") + (snow ? g1F(`M0 ${t}L${w * .45} ${t + (b - t) * .45}Q${w * .2} ${t + (b - t) * .3} 0 ${t + (b - t) * .5}Q${-w * .2} ${t + (b - t) * .3} ${-w * .45} ${t + (b - t) * .45}Z`, "#fff") : "")).join("")}</g>`;
/* a small house: lit = the window glows at night; snow = a white roof */
const g1House = (x, y, s = 1, lit, snow) => `<g transform="translate(${x} ${y}) scale(${s})">${g1Sh(0, 1, 36, 5, .18)}${g1R(12, -62, 9, 20, "#b0553f", 1, 2.5)}${g1R(-26, -36, 52, 36, "#f6e3b9", 2)}${g1F("M12 -34H24V-2H12Z", "#e2c890")}
  ${g1P("M-33 -34L0 -62L33 -34Z", snow ? "#fff" : "#d8433b")}${snow ? g1F("M-22 -37L0 -56L22 -37Z", "#e3ebf5") : g1S("M-18 -40H18M-10 -48H10", "#a82c26", 1.8)}
  ${g1R(-7, -22, 14, 22, "#2f6fd0", 2, 2.5)}${g1O(3.500, -10, 1.500, "#ffd21f")}${g1R(-22, -28, 11, 11, lit ? "#ffe66b" : "#bfe6fb", 2, 2.2)}${g1R(11, -28, 11, 11, lit ? "#ffe66b" : "#bfe6fb", 2, 2.2)}${g1S("M-16.500 -28v11M-22 -22.500h11M16.500 -28v11M11 -22.500h11", "#2b2350", 1.2)}</g>`;
const g1Fnc = (x0, x1, y, step = 13) => g1L(`M${x0} ${y - 9}H${x1}M${x0} ${y - 4}H${x1}`, "#f3e2bd", 1.6) + range(0, Math.floor((x1 - x0) / step)).map(i => g1P(`M${x0 + i * step - 2.5} ${y}V${y - 12}L${x0 + i * step} ${y - 15}L${x0 + i * step + 2.5} ${y - 12}V${y}Z`, "#f3e2bd", 1.6)).join("");
/* The sun always has exactly seven beams. */
const g1Sun = (x, y, r = 14, glow = true) => (glow ? g1Glow(g1N(x), g1N(y), g1N(r * 3.4), "#fff3a8", .8) : "") + `<g transform="translate(${g1N(x)} ${g1N(y)})">${range(0, 6).map(k => `<path d="M${g1N(-r * .32)} ${g1N(-r * 1.2)}L0 ${g1N(-r * 1.98)}L${g1N(r * .32)} ${g1N(-r * 1.2)}Z" transform="rotate(${g1N(k * 360 / 7)})" fill="#ffb21f" stroke="#2b2350" stroke-width="2" stroke-linejoin="round"/>`).join("")}<circle r="${r}" fill="#ffc81f" stroke="#2b2350" stroke-width="3"/><circle cx="${g1N(-r * .12)}" cy="${g1N(-r * .12)}" r="${g1N(r * .68)}" fill="#ffe14d"/><path d="M${g1N(-r * .6)} ${g1N(-r * .2)}A${g1N(r * .62)} ${g1N(r * .62)} 0 0 1 ${g1N(-r * .1)} ${g1N(-r * .62)}" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/></g>`;
/* rolling land: far hills, then near ground, each with a lighter top */
const g1Land = (y, far, mid, near, nearLo) => g1Hill(`M-6 ${y + 6}Q50 ${y - 26} 120 ${y - 6}T250 ${y - 10}T330 ${y - 4}V200H-6Z`, far, "#2b2350", 0) + g1Hill(`M-6 ${y + 4}Q70 ${y - 10} 150 ${y + 2}T330 ${y - 12}V200H-6Z`, mid, "#2b2350", 0)
  + g1Fill([near, nearLo || near], 0, y, 320, 180 - y) + `<path d="M0 ${y}H320" stroke="#2b2350" stroke-width="3"/>`;

/* ---------- the engine: a run of rounds, then the why card ---------- */
function g1Lab(ctx, cfg) {
  const rounds = cfg.rounds();
  let r = 0;
  (function next() {
    if (!ctx.alive()) return;
    ctx.pips(r, rounds.length);
    if (r >= rounds.length) {
      homeCard(ctx, cfg.why, cfg.home);
      g1SciAuto = () => ctx.stage.querySelector(".pill.go").click();
      return;
    }
    rounds[r++](ctx, next);
  })();
}
/* picture on top (or at the left on a short wide screen), then a line of feedback and the buttons */
function g1Frame(ctx, pic) {
  const lab = el("div", "g1lab"), scene = el("div", "g1scene"), side = el("div", "g1side"), note = el("p", "g1snote"), ctl = el("div", "g1ctl");
  note.setAttribute("aria-live", "polite");
  side.append(note, ctl); lab.append(scene, side);
  ctx.stage.replaceChildren(lab);
  const f = { lab, scene, ctl, note,
    show(html) { scene.innerHTML = html; },
    tell(text, good) { note.textContent = text; note.className = "g1snote on" + (good ? " good" : ""); say(text); },
    quiet() { note.textContent = ""; note.className = "g1snote"; },
    extra(html) { side.append(el("div", "g1extra", html)); } };
  if (pic) f.show(pic);
  return f;
}

/* ---- a question with word answers; "pre" is one thing to do first (shine the light) ---- */
const g1Opt = (w, ok) => { const [icon, word, label] = Array.isArray(w) ? w : ["", w]; return { html: word ? g1W(icon, word) : `<span class="g1i pic">${icon}</span>`, label: label || word, ok, pic: !word }; };
const g1Ask = q => (ctx, next) => {
  const f = g1Frame(ctx, q.pic);
  let locked = false;
  if (q.extra) f.extra(q.extra);
  const opts = (q.keep ? q.opts : shuffle(q.opts)).map(o => {
    const b = btn("g1b" + (o.pic ? " picb" : ""), o.html, () => {
      if (locked) return;
      if (!o.ok) { wrong(b); b.classList.add("no"); return f.tell(q.hint || "Try another one."); }
      locked = true; b.classList.add("right"); sfx.good(); burst(b);
      if (q.picYes) f.show(q.picYes);
      const t = q.yes || "Yes!";
      f.tell(t, true); ctx.later(next, g1Wait(t));
    }, o.label);
    return { b, o };
  });
  const ask = () => {
    f.ctl.replaceChildren(...opts.map(x => x.b));
    ctx.prompt(q.say);
    g1SciAuto = () => { opts.filter(x => !x.o.ok).forEach(x => x.b.click()); opts.find(x => x.o.ok).b.click(); };
  };
  if (!q.pre) return ask();
  const pb = btn("g1b go", q.pre.html, () => { sfx.pop(); f.show(q.pre.pic); ask(); }, q.pre.label);
  f.ctl.append(pb);
  ctx.prompt(q.pre.say);
  g1SciAuto = () => pb.click();
};
const g1Q = (pic, say, right, wrongs, yes, hint, picYes, extra) => g1Ask({ pic, say, yes, hint, picYes, extra, opts: [g1Opt(right, true), ...wrongs.map(w => g1Opt(w, false))] });
/* the same baskets every time, kept in order */
const g1Sort = (pic, say, bins, k, yes, hint, picYes, extra) => g1Ask({ pic, say, yes, hint, picYes, extra, keep: true, opts: bins.map((b, i) => g1Opt(b, i === k)) });

/* ---- an experiment: pick settings, press go (or check), watch, try again ---- */
const g1Try = t => (ctx, next) => {
  const f = g1Frame(ctx), s = { ...t.init, run: 0 }, btns = {};
  let busy = false, triedBad = false, sl = null, act = null;
  const draw = () => {
    f.show(g1svg(t.draw(s)));
    Object.keys(btns).forEach(k => btns[k].forEach(x => x[0].classList.toggle("sel", s[k] === x[1])));
  };
  const win = () => {
    busy = true; g1SciAuto = null; sfx.good();
    const y = typeof t.yes === "function" ? t.yes(s) : t.yes;
    f.tell(y, true); ctx.later(next, g1Wait(y) + (t.go ? 300 : 0));
  };
  const arm = () => {
    g1SciAuto = () => {
      const p = !triedBad && t.bad ? t.bad : t.good;
      triedBad = true;
      Object.keys(p).forEach(k => {
        if (sl && t.slider.key === k) { sl.value = p[k]; sl.dispatchEvent(new Event("input")); }
        else btns[k].find(x => x[1] === p[k])[0].click();
      });
      if (act) act.click();
    };
  };
  const judge = () => {
    const c = t.check(s);
    if (c === true) return win();
    if (t.instant && !t.go) { sfx.soft(); f.tell(c); busy = false; return arm(); }
    wrong(f.scene); f.tell(c);
    if (!t.go) { busy = false; return arm(); }
    ctx.later(() => { busy = false; s.run = 0; if (t.resetAll) Object.assign(s, t.init); draw(); arm(); }, 2000);
  };
  const press = () => {
    if (busy) return;
    if (!t.go) return judge();
    busy = true; sfx.pop(); s.run = 1; draw();
    if (t.go.fx) t.go.fx(s);
    ctx.later(judge, t.go.ms(s));
  };
  (t.groups || []).forEach(g => {
    const row = el("div", "g1grp");
    btns[g.key] = g.opts.map(([html, label, val]) => {
      const b = btn("g1b", html, () => {
        if (busy) return;
        s[g.key] = val; sfx.pop(); f.quiet(); draw();
        if (t.act) t.act(s);
        if (t.instant) press();
      }, label);
      row.append(b);
      return [b, val];
    });
    f.ctl.append(row);
  });
  if (t.slider) {
    sl = slide(t.slider.min, t.slider.max, s[t.slider.key], v => { if (busy) { sl.value = s[t.slider.key]; return; } s[t.slider.key] = v; draw(); }, t.slider.label, t.slider.color);
    sl.classList.add("g1slide");
    f.ctl.append(sl);
  }
  if (!t.instant) { act = btn("g1b go", g1W(t.go ? t.go.icon : "✅", t.go ? t.go.label : "Check"), press, t.go ? t.go.label : "Check"); f.ctl.append(act); }
  draw();
  ctx.prompt(t.say);
  arm();
};

/* ---- tap the part: first meet every part, then find the one that does a job ---- */
const g1Zones = z => Object.keys(z).map(k => { const [x, y, w, h] = z[k][0]; return `<rect class="g1z" data-k="${k}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>`; }).join("");
const g1Click = n => n.dispatchEvent(new MouseEvent("click", { bubbles: true }));
const g1Explore = (art, zones, say) => (ctx, next) => {
  const f = g1Frame(ctx, g1svg(art + g1Zones(zones))), keys = Object.keys(zones), seen = new Set(), count = el("div", "g1count");
  const go = btn("g1b go", g1W("➡️", "Next"), () => { sfx.pop(); next(); }, "Next");
  const show = () => { count.textContent = `${seen.size} of ${keys.length} parts found`; };
  f.scene.addEventListener("click", ev => {
    const k = ev.target.dataset && ev.target.dataset.k;
    if (!k) return;
    f.scene.querySelectorAll(".hit").forEach(z => z.classList.remove("hit"));
    ev.target.classList.add("hit", "seen"); sfx.pop(); seen.add(k); show();
    f.tell(zones[k][2]);
    if (seen.size === keys.length && !go.isConnected) f.ctl.append(go);
  });
  f.ctl.append(count); show();
  ctx.prompt(say);
  g1SciAuto = () => { f.scene.querySelectorAll(".g1z").forEach(g1Click); go.click(); };
};
const g1Find = (art, zones, k, say, yes, extra) => (ctx, next) => {
  const f = g1Frame(ctx, g1svg(art + g1Zones(zones)));
  let locked = false;
  if (extra) f.extra(extra);
  f.scene.addEventListener("click", ev => {
    const k2 = ev.target.dataset && ev.target.dataset.k;
    if (!k2 || locked) return;
    if (k2 !== String(k)) { wrong(f.scene); return f.tell(`You tapped ${zones[k2][1]}. Try again.`); }
    locked = true; ev.target.classList.add("hit"); sfx.good(); burst(f.scene);
    f.tell(yes, true); ctx.later(next, g1Wait(yes));
  });
  ctx.prompt(say);
  g1SciAuto = () => { const z = k2 => f.scene.querySelector(`[data-k="${k2}"]`); g1Click(z(Object.keys(zones).find(x => x !== String(k)))); g1Click(z(k)); };
};
/* the match game from the younger rooms, as one round */
const g1Match = (pairs, say) => (ctx, next) => {
  matching({ ...ctx, pips() {}, done: next }, { rounds: 1, pairs: () => pairs, say });
  g1SciAuto = () => {
    const cols = ctx.stage.querySelectorAll(".col"), at = (c, k) => cols[c].querySelector(`[data-p="${k}"]`).closest("button");
    at(0, 0).click(); at(1, 1).click();
    pairs.forEach((_, k) => { at(0, k).click(); at(1, k).click(); });
  };
};

/* =====================================================================
   1. LIGHT AND SHADOWS
   ===================================================================== */
/* name, how much light gets through (2 all, 1 some, 0 none), drawing around (165, 92) */
const G1_THINGS = {
  window: ["glass window", 2, g1R(136, 52, 58, 80, "#e9bd84", 4, 3.5) + g1R(142, 58, 46, 68, "#bfe7fb", 2, 3, 'fill-opacity=".4"') + '<path d="M165 58V126M142 92H188" stroke="#2b2350" stroke-width="3"/><path d="M148 66L157 78M172 100L180 111M150 100L155 107" stroke="#fff" stroke-width="3" stroke-linecap="round"/>'],
  water: ["glass of water", 2, '<path d="M146 84H184V122Q184 126 180 126H150Q146 126 146 122Z" fill="#4aa3ec" opacity=".45"/><ellipse cx="165" cy="84" rx="19" ry="3.5" fill="#8fd0f7" opacity=".7"/>' + g1P("M144 58V122Q144 128 150 128H180Q186 128 186 122V58", "none", 3.5) + g1S("M144 58Q165 64 186 58", "#2b2350", 2) + '<path d="M152 66V80M152 92V112" stroke="#fff" stroke-width="3" stroke-linecap="round"/>' + g1O(174, 104, 2, "#fff", 'opacity=".8"') + g1O(170, 114, 1.4, "#fff", 'opacity=".8"')],
  box: ["clear plastic box", 2, g1R(138, 66, 54, 60, "#fff", 6, 3.5, 'fill-opacity=".25"') + g1R(134, 62, 62, 14, "#dff3ff", 5, 3, 'fill-opacity=".5"') + '<path d="M146 88V106M150 112h10" stroke="#fff" stroke-width="3" stroke-linecap="round"/>' + g1S("M184 84V118", "#b8dcf2", 2)],
  tissue: ["tissue paper", 1, g1P("M140 58Q152 52 165 58T190 58V126Q178 132 165 126T140 126Z", "#ffc4da", 3, 'fill-opacity=".85"') + g1F("M146 62Q154 58 162 62V122Q154 126 146 122Z", "#ffe1ec", 'opacity=".7"') + '<path d="M170 70Q180 76 172 86M176 96Q168 104 178 112M152 96Q158 102 152 110" fill="none" stroke="#f77fb0" stroke-width="2.5" stroke-linecap="round"/>'],
  curtain: ["thin curtain", 1, g1P("M140 58H190V122Q182 130 174 122T157 122T140 122Z", "#fff", 3, 'fill-opacity=".8"') + '<path d="M152 62V116M165 62V118M178 62V116" stroke="#b8c2d6" stroke-width="2.5" stroke-linecap="round"/><path d="M146 62V112M171 62V114" stroke="#eef1f7" stroke-width="4" stroke-linecap="round"/><path d="M132 56H198" stroke="#2b2350" stroke-width="7" stroke-linecap="round"/><path d="M132 56H198" stroke="#c48f51" stroke-width="3.5" stroke-linecap="round"/>' + [142, 153, 165, 177, 188].map(x => g1C(x, 59, 2.4, "#ffd21f", 1.4)).join("")],
  wax: ["wax paper", 1, g1P("M142 60H188V124H142Z", "#fff6d6", 3, 'fill-opacity=".85"') + g1F("M176 60H188V72Z", "#e9d7a0") + g1S("M176 60V72H188", "#2b2350", 2) + '<path d="M150 78H180M150 90H180M150 102H180M150 114H172" stroke="#e9d7a0" stroke-width="2.5" stroke-linecap="round"/>'],
  wood: ["wood board", 0, g1R(142, 54, 46, 76, "#c48f51") + g1F("M178 56H186V128H178Z", "#a8733f") + g1F("M145 57H150V127H145Z", "#dcae72") + '<path d="M156 60V122M166 62Q172 90 166 124" fill="none" stroke="#91613c" stroke-width="2.5" stroke-linecap="round"/>' + g1E(160, 100, 3, 5, "#91613c", 1.6)],
  carton: ["cardboard box", 0, g1R(138, 68, 54, 58, "#d9a860") + g1F("M178 70H190V124H178Z", "#bb8a48") + g1P("M138 68L148 56H182L192 68", "#e9bd84") + '<path d="M165 56V96" stroke="#2b2350" stroke-width="3"/>' + g1R(157, 92, 16, 8, "#f6e3b9", 1, 2) + g1S("M146 112h12M146 118h8", "#bb8a48", 2)],
  rock: ["rock", 0, g1P("M138 126Q130 100 148 78Q170 62 186 86Q200 110 192 126Z", "#9aa0a8") + g1F("M140 126Q150 116 170 118Q186 120 192 126Z", "#7d838c") + g1F("M146 96Q150 82 164 76Q154 86 152 100Z", "#c3c8d1") + '<path d="M162 98Q170 92 178 98M168 110Q176 106 182 112" fill="none" stroke="#7d838c" stroke-width="2.5" stroke-linecap="round"/>'],
  book: ["thick book", 0, g1R(144, 56, 42, 72, "#e8433f") + g1F("M176 58H184V126H176Z", "#b92c24") + '<path d="M153 56V128" stroke="#2b2350" stroke-width="3"/>' + g1F("M146 58H151V126H146Z", "#ff8077") + g1R(160, 70, 18, 14, "#fff", 2, 2.5) + g1S("M163 75h12M163 79h8", "#2b2350", 1.2) + g1S("M158 116h20", "#ffd21f", 2.5)]
};
/* a flashlight: a ridged handle with a switch, a wide head and a bright lens */
const G1_TORCH = g1R(10, 81, 34, 22, "#e8433f", 5) + g1F("M13 97H42V100Q42 101 40 101H15Q13 101 13 100Z", "#b92c24") + g1F("M14 84H40V86.5H14Z", "#ff8077") + g1S("M17 84v16M22 84v16M27 84v16", "#b92c24", 1.6) + g1R(31, 77, 9, 6, "#3a3d46", 2, 2)
  + g1P("M44 82L57 75Q62 75 62 80V104Q62 109 57 109L44 102Z", "#c3c8d1") + g1F("M46 99L57 105Q60 105 60 102V98Z", "#8d929c") + g1E(61, 92, 3, 14, "#fff3a8", 2);
const g1Beam = (d, op = .34) => { const [g, u] = g1Grad(["#fff6c0", "#ffe98a"], 1, 0); return `<defs>${g}</defs><path d="${d}" fill="${u}" opacity="${op}"/>`; };
/* a dim room at night: a wall with a shelf and a picture, and a table top along the bottom */
const g1DimRoom = (y = 150) => g1Fill(["#262b52", "#333a66"], 0, 0, 320, y) + g1R(84, 22, 34, 26, "#3b4272", 3, 2) + g1S("M90 40l8 -9l6 6l5 -4l5 7", "#565e96", 1.8) + g1R(196, 30, 64, 5, "#3b4272", 2, 2) + g1R(204, 14, 8, 16, "#454d80", 1, 1.6) + g1R(214, 18, 7, 12, "#4d5690", 1, 1.6) + g1C(244, 23, 7, "#454d80", 1.6)
  + g1Fill(["#5b5578", "#443f5e"], 0, y, 320, 180 - y) + `<path d="M0 ${y}H320" stroke="#2b2350" stroke-width="3"/>` + g1S(`M0 ${y + 3.5}H320`, "#746d96", 2) + g1S(`M30 ${y + 14}h60M150 ${y + 20}h80M250 ${y + 12}h50`, "#3a3552", 1.6);
function g1LightPic(key, on) {
  const [, kind, art] = G1_THINGS[key];
  const lit = on ? g1Beam("M62 80L286 4V176L62 104Z") + `<rect x="286" y="4" width="20" height="172" fill="#fff3a8"/>` : "";
  const behind = !on || kind === 2 ? "" : `<path d="M186 60L286 36V148L186 124Z" fill="#14162b" opacity="${kind ? .3 : .78}"/><rect x="286" y="36" width="20" height="112" fill="${kind ? "#b9b384" : "#2b2f4a"}"/>`;
  return g1svg(`${g1DimRoom(150)}${g1R(292, 150, 8, 26, "#3a3d55", 2, 2)}<rect x="286" y="4" width="20" height="172" fill="#8e90a8"/>${lit}${behind}
    <rect x="286" y="4" width="20" height="172" rx="3" fill="none" stroke="#2b2350" stroke-width="3"/>${g1Sh(165, 151, 34, 4, .3)}<g transform="translate(165 92) scale(.82) translate(-165 -92)">${art}</g>${g1Sh(36, 110, 30, 4, .25)}${g1R(18, 103, 20, 47, "#4a4f6e", 3, 2.5)}${G1_TORCH}${on ? g1Glow(62, 92, 16, "#fff6c0", .9) : ""}`);
}
const G1_BINS2 = [["💡", "Light goes through"], ["🚫", "Light is blocked"]], G1_BINS3 = [["💡", "All the light"], ["☁️", "Some light"], ["🚫", "No light"]];
const G1_LIGHT_YES = [n => `The ${n} blocks the light. It makes a dark shadow.`, n => `The ${n} lets some light through. The wall is dim.`, n => `The ${n} is see-through. The light goes right through.`];
const g1Shine = (key, three) => {
  const [name, kind] = G1_THINGS[key];
  return g1Ask({ pic: g1LightPic(key, false), keep: true,
    pre: { html: g1W("🔦", "Shine the light"), label: "Shine the light", say: `Shine the light at the ${name}.`, pic: g1LightPic(key, true) },
    say: three ? `How much light gets through the ${name}?` : `Does light go through the ${name}?`,
    opts: (three ? G1_BINS3 : G1_BINS2).map((b, i) => g1Opt(b, three ? i === 2 - kind : i === (kind ? 0 : 1))),
    yes: G1_LIGHT_YES[kind](name), hint: "Look at the wall. Is it bright, dim or dark behind it?" });
};
const g1Kind = k => Object.keys(G1_THINGS).filter(x => G1_THINGS[x][1] === k);

/* the dark room: three things, seen only where the light lands */
const G1_ROOM = {
  ball: ["ball", x => g1Sh(x, 158, 15, 3, .3) + g1C(x, 142, 15, "#e8433f") + g1F(`M${x - 12} 150Q${x} 160 ${x + 12} 150Q${x} 154 ${x - 12} 150Z`, "#b92c24") + `<path d="M${x - 13} 136Q${x} 146 ${x + 13} 136" fill="none" stroke="#fff" stroke-width="3"/>` + g1O(x - 6, 133, 2.6, "#fff", 'opacity=".8"')],
  plant: ["plant", x => g1Sh(x, 158, 15, 3, .3) + g1P(`M${x} 138Q${x - 20} 126 ${x - 16} 108Q${x - 2} 116 ${x} 138Q${x + 2} 112 ${x + 18} 106Q${x + 20} 126 ${x} 138Z`, "#43b05c") + g1S(`M${x - 2} 134Q${x - 10} 124 ${x - 13} 114M${x + 2} 134Q${x + 10} 122 ${x + 15} 112`, "#2c8644", 1.6) + g1P(`M${x - 4} 138Q${x - 6} 118 ${x} 112Q${x + 6} 118 ${x + 4} 138Z`, "#74cc7e", 2.2)
    + g1P(`M${x - 12} 140H${x + 12}L${x + 8} 157H${x - 8}Z`, "#ee8420") + g1F(`M${x + 4} 142H${x + 10}L${x + 7} 155H${x + 3}Z`, "#c8631a") + g1R(x - 14, 136, 28, 6, "#ffa24d", 2, 2.2)],
  truck: ["toy truck", x => g1Sh(x, 158, 26, 3, .3) + g1R(x - 24, 128, 30, 20, "#2f7fe0", 3) + g1F(`M${x - 22} 142H${x + 4}V146H${x - 22}Z`, "#1f5cb8") + g1S(`M${x - 16} 131v13M${x - 9} 131v13M${x - 2} 131v13`, "#6fb0f2", 1.8) + g1P(`M${x + 6} 148V132H${x + 16}L${x + 24} 141V148Z`, "#ffd21f") + g1P(`M${x + 9} 135H${x + 15}L${x + 19} 140H${x + 9}Z`, "#bfe6fb", 1.6)
    + [x - 13, x + 13].map(c => g1C(c, 151, 6.5, "#3a3d46", 2.5) + g1O(c, 151, 2.4, "#d5d9e0")).join("")]
};
const G1_SPOTS = [62, 160, 258];
const g1RoomPic = (s, order) => `${g1Fill(["#0f1128", "#181b38"], 0, 0, 320, 158)}${g1S("M30 60H96M30 60V158M96 60V158M230 40h60v46h-60ZM260 40v46M230 63h60", "#1e2246", 2)}<rect y="158" width="320" height="22" fill="${s.on ? "#2e3252" : "#191b33"}"/>${g1S("M0 158H320", "#262a50", 2)}
  ${g1R(14, -2, 292, 6, "#3a3d55", 2, 2)}
  ${s.on ? g1Beam(`M${s.lx - 8} 22H${s.lx + 8}L${s.lx + 42} 160H${s.lx - 42}Z`, .42) + `<ellipse cx="${s.lx}" cy="160" rx="44" ry="8" fill="#ffe98a" opacity=".5"/>` : ""}
  ${s.on ? order.map((k, i) => Math.abs(G1_SPOTS[i] - s.lx) <= 30 ? G1_ROOM[k][1](G1_SPOTS[i]) : "").join("") : ""}
  ${g1S(`M${s.lx} 2V8`, "#2b2350", 3)}${g1P(`M${s.lx - 7} 8H${s.lx + 7}L${s.lx + 14} 22H${s.lx - 14}Z`, "#e8433f")}${g1F(`M${s.lx + 3} 10H${s.lx + 6}L${s.lx + 11} 20H${s.lx + 7}Z`, "#b92c24")}${g1E(s.lx, 22, 14, 3.4, s.on ? "#fff3a8" : "#8d919c", 2.2)}${s.on ? g1Glow(s.lx, 24, 18, "#fff6c0", .8) : ""}`;
const g1DarkRoom = want => {
  const order = shuffle(Object.keys(G1_ROOM)), tx = G1_SPOTS[order.indexOf(want)], name = G1_ROOM[want][0];
  return g1Try({ init: { on: 0, lx: tx > 160 ? 40 : 280 }, draw: s => g1RoomPic(s, order),
    groups: [{ key: "on", opts: [[g1W("🌑", "Light off"), "Light off", 0], [g1W("🔦", "Light on"), "Light on", 1]] }],
    slider: { key: "lx", min: 30, max: 290, label: "Move the light", color: "#ffd21f" },
    say: `The room is dark. Find the ${name}. Turn the light on and slide it.`,
    check: s => {
      if (!s.on) return "The light is off, so nothing can be seen. Turn it on.";
      const seen = order.find((k, i) => Math.abs(G1_SPOTS[i] - s.lx) <= 30);
      return seen === want ? true : seen ? `That is the ${G1_ROOM[seen][0]}. Keep looking for the ${name}.` : `No light reaches the ${name} yet. Slide the light.`;
    },
    yes: `You found the ${name}! We can see it because light reaches it.`, bad: { lx: 110 }, good: { on: 1, lx: tx } });
};

/* near light, big shadow (the same sums as Shadow Play in the younger room) */
const g1ShadowTry = spot => {
  const T = shadowH(spot);
  return g1Try({ init: { lx: spot > 60 ? 24 : 100 },
    draw: s => { const H = shadowH(s.lx); return `${g1DimRoom(150)}
      ${g1Beam(`M${s.lx + 10} 146L290 ${g1N(150 - H)}V150Z`, .38)}${g1R(296, 150, 6, 26, "#3a3d55", 2, 2)}${g1R(290, 8, 18, 142, "#f1ecdc", 3)}${g1F("M303 10H306V148H303Z", "#d6d0bd")}
      <rect x="292" y="${g1N(150 - H)}" width="14" height="${g1N(H)}" rx="5" fill="#3a3d55"/>
      <path d="M278 ${g1N(150 - T)}H312" stroke="#e8433f" stroke-width="4" stroke-dasharray="6 4"/><path d="M266 ${g1N(143 - T)}L278 ${g1N(150 - T)}L266 ${g1N(157 - T)}Z" fill="#e8433f" stroke="#2b2350" stroke-width="2"/>
      ${g1Sh(158, 151, 16, 3, .3)}${g1TreeArt(1, 158, 150, .39, false)}
      ${g1Sh(s.lx - 6, 151, 20, 3, .3)}<g transform="translate(${s.lx - 28} 83) scale(.62)">${G1_TORCH}</g>${g1Glow(s.lx + 10, 140, 8, "#fff6c0", .9)}`; },
    slider: { key: "lx", min: 20, max: 104, label: "Move the light", color: "#ffd21f" },
    say: "Slide the light. Make the tree's shadow reach the red line.",
    check: s => { const H = shadowH(s.lx); return Math.abs(H - T) <= 4.6 ? true : H < T ? "The shadow is too small. Move the light closer to the tree." : "The shadow is too big. Move the light away from the tree."; },
    yes: s => s.lx > 62 ? "Yes! A close light makes a big shadow." : "Yes! A far light makes a small shadow.",
    bad: { lx: spot > 60 ? 30 : 96 }, good: { lx: spot } });
};
/* a mirror bounces light: it leaves at the same slant it came in */
const g1MirrorPic = (s, up) => {
  const a = s.tilt * 15 * Math.PI / 180, ex = 270 - Math.cos(2 * a) * 120, ey = 90 + Math.sin(2 * a) * 120, hit = s.tilt === (up ? -1 : 1);
  return `${g1Fill(["#262b52", "#333a66"], 0, 0, 320, 164)}${g1Fill(["#5b5578", "#443f5e"], 0, 164, 320, 16)}<path d="M0 164H320" stroke="#2b2350" stroke-width="3"/>${g1R(18, 103, 20, 61, "#4a4f6e", 3, 2.5)}
    ${hit ? g1Glow(166, up ? 30 : 150, 34, "#ffe98a", .85) : ""}
    ${g1R(126, 44, 80, 6, "#91613c", 2, 2.5)}${g1S("M136 50l-4 9M196 50l4 9", "#2b2350", 2.5)}${g1P("M166 32Q150 22 152 8Q164 14 166 32Q168 12 182 8Q182 24 166 32Z", "#43b05c")}${g1P("M163 33Q161 18 166 12Q171 18 169 33Z", "#74cc7e", 2)}${g1P("M157 34H175L172 44H160Z", "#ee8420")}${g1R(155, 30, 22, 5, "#ffa24d", 2, 2)}
    ${g1Sh(166, 163, 14, 2.6, .3)}${g1C(166, 150, 13, "#2f7fe0")}${g1F("M156 157Q166 165 176 157Q166 160 156 157Z", "#1f5cb8")}<path d="M155 145Q166 153 177 145" fill="none" stroke="#fff" stroke-width="3"/>${g1O(161, 142, 2.2, "#fff", 'opacity=".8"')}
    <path d="M62 90H270" stroke="#ffe98a" stroke-width="7" stroke-linecap="round" opacity=".85"/><path d="M270 ${s.tilt ? 90 : 97}L${g1N(s.tilt ? ex : 70)} ${g1N(s.tilt ? ey : 97)}" stroke="#ffe98a" stroke-width="7" stroke-linecap="round" opacity=".85"/>
    ${g1L("M278 92V160", "#8d929c", 3)}${g1E(278, 162, 14, 3.4, "#8d929c", 2.2)}
    <path d="M${g1N(270 + 30 * Math.sin(a))} ${g1N(90 + 30 * Math.cos(a))}L${g1N(270 - 30 * Math.sin(a))} ${g1N(90 - 30 * Math.cos(a))}" stroke="#2b2350" stroke-width="13" stroke-linecap="round"/><path d="M${g1N(270 + 28 * Math.sin(a))} ${g1N(90 + 28 * Math.cos(a))}L${g1N(270 - 28 * Math.sin(a))} ${g1N(90 - 28 * Math.cos(a))}" stroke="#cfeefc" stroke-width="6" stroke-linecap="round"/><path d="M${g1N(268.5 + 20 * Math.sin(a))} ${g1N(90 + 20 * Math.cos(a))}L${g1N(268.5 + 6 * Math.sin(a))} ${g1N(90 + 6 * Math.cos(a))}" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
    ${G1_TORCH}${g1Glow(62, 92, 14, "#fff6c0", .9)}`;
};
const g1MirrorTry = up => {
  const thing = up ? "plant" : "ball";
  return g1Try({ init: { tilt: 0 }, draw: s => g1MirrorPic(s, up), instant: true,
    groups: [{ key: "tilt", opts: [[g1W("↖️", "Tilt up"), "Tilt the mirror up", -1], [g1W("⬅️", "Flat"), "Hold the mirror flat", 0], [g1W("↙️", "Tilt down"), "Tilt the mirror down", 1]] }],
    say: `Tilt the mirror. Bounce the light onto the ${thing}.`,
    check: s => s.tilt === (up ? -1 : 1) ? true : s.tilt ? `The light bounced the other way. Tilt the mirror toward the ${thing}.` : "The light bounced straight back. Tilt the mirror.",
    yes: `Yes! The mirror bounces the light onto the ${thing}.`, bad: { tilt: up ? 1 : -1 }, good: { tilt: up ? -1 : 1 } });
};
const g1LightRounds = lv => () => {
  if (lv === 1) return [...shuffle([...sample(g1Kind(2), 3), ...sample(g1Kind(0), 3)]).map(k => g1Shine(k, false)),
    g1Q(g1LightPic("rock", true), "Where is the shadow?", "Behind the rock, where light cannot go", ["In front of the rock", "Inside the flashlight"], "Yes! A shadow is the dark place behind a thing that blocks light.")];
  if (lv === 2) {
    const [a, b] = sample(Object.keys(G1_ROOM), 2);
    return [...shuffle([...sample(g1Kind(1), 2), pick(g1Kind(2)), pick(g1Kind(0))]).map(k => g1Shine(k, true)), g1DarkRoom(a), g1DarkRoom(b),
      g1Q(g1svg(g1RoomPic({ on: 0, lx: 160 }, Object.keys(G1_ROOM))), "The light is off. Why can't we see the ball?", "No light reaches it", ["The ball rolled away", "The ball is too small"], "Yes! We only see things when light reaches them.")];
  }
  const [s1, s2] = sample([30, 46, 78, 94], 2), ups = shuffle([true, false]);
  return [g1ShadowTry(s1), g1ShadowTry(s2), g1MirrorTry(ups[0]), g1MirrorTry(ups[1]),
    g1Q(g1svg(g1MirrorPic({ tilt: -1 }, true)), "What does a mirror do to light?", "It bounces the light a new way", ["It soaks up the light", "It lets the light go through"], "Yes! Light bounces off a smooth, shiny mirror."),
    g1Q(g1LightPic("book", true), "How can you make a shadow bigger?", "Move the light closer", ["Move the light far away", "Turn the light off"], "Yes! The closer the light, the bigger the shadow.")];
};
const G1_LIGHT_WHY = {
  1: ["Light goes through clear things like glass. Things like wood and rock block the light. Behind them is a dark place called a shadow.", "Hold a flashlight behind a clear cup, a sheet of paper and a book. Which ones let the light through?"],
  2: ["We can only see a thing when light reaches it. Some things let all the light through, some let a little through, and some let none.", "With a grown-up, sit in a dark room. Turn on a flashlight and point it at one thing at a time. What can you see?"],
  3: ["A shadow gets bigger when the light moves closer. A mirror is smooth and shiny, so light bounces off it and goes a new way.", "Hold a small mirror in a sunbeam and bounce a spot of light onto a wall. Never shine light into anyone's eyes."]
};

/* =====================================================================
   2. SOUND LAB
   ===================================================================== */
/* the music room: a warm wall with a picture and a shelf, then a wood floor with a rug, or a table top */
const g1Note = (x, y, s = 1) => g1Grp(`translate(${x} ${y}) scale(${s})`, g1E(0, 0, 4.5, 3.4, "#2b2350", 0, 'transform="rotate(-20)"') + g1S("M4 -1V-16Q9 -14 10 -9", "#2b2350", 2));
const g1Wall = (shelf = true, frame = true) => g1Fill(["#fdebc8", "#f7d7a2"], 0, 0, 320, 132) + range(0, 7).map(i => g1F(`M${i * 46 + 10} 0h3V104h-3Z`, "#f3cf94", 'opacity=".5"')).join("") + g1R(-4, 104, 328, 80, "#e7bf84", 0, 2) + g1S("M0 110H320", "#f6dcae", 2)
  + (!frame ? "" : g1R(18, 18, 50, 40, "#8a5a2b", 4, 2.5) + g1R(23, 23, 40, 30, "#fffdf6", 2, 1.5) + g1S("M27 33h32M27 38h32M27 43h32", "#c9cddb", 1) + g1Note(36, 43, .8) + g1Note(50, 38, .8))
  + (!shelf ? "" : g1R(246, 50, 62, 6, "#8a5a2b", 2, 2.2) + g1S("M254 56l-4 8M300 56l4 8", "#2b2350", 2.2) + g1P("M256 50Q256 36 264 36Q272 36 272 50Z", "#ffcb2b", 2) + g1O(264, 34, 2, "#2b2350") + g1E(292, 44, 9, 6, "#22b0a8", 2) + g1E(292, 42, 9, 4, "#fff3d6", 1.6));
const g1MusicRoom = (rug, shelf) => g1Wall(shelf) + g1Fill(["#cfa066", "#a8773e"], 0, 130, 320, 50) + g1S("M0 146H320M0 164H320M40 130v16M150 130v16M250 130v16M96 146v18M210 146v18M30 164v16M170 164v16M284 164v16", "#8a5a2b", 1.4) + g1R(-4, 126, 328, 6, "#8a5a2b", 0, 2.2)
  + (rug ? g1E(rug, 162, 112, 14, "#e8635f", 2.5) + `<ellipse cx="${rug}" cy="162" rx="96" ry="10" fill="none" stroke="#ffd9a0" stroke-width="2.5" stroke-dasharray="7 6"/>` : "");
const g1TableRoom = (y = 116) => g1Wall() + g1Fill(["#d9a860", "#b98452"], 0, y, 320, 180 - y) + g1S(`M0 ${y + 14}Q80 ${y + 10} 160 ${y + 15}T320 ${y + 12}M20 ${y + 34}Q110 ${y + 28} 200 ${y + 35}T320 ${y + 30}M0 ${y + 52}Q90 ${y + 46} 180 ${y + 54}`, "#a8733f", 1.6) + `<path d="M0 ${y}H320" stroke="#2b2350" stroke-width="3"/>` + g1S(`M0 ${y + 3.500}H320`, "#efcb8c", 2.5);
const g1Rice = hop => `<g class="${hop ? "g1hop g1hop" + hop : ""}">${[[120, 90], [136, 95], [150, 88], [164, 96], [176, 89], [190, 94], [204, 90], [143, 100], [182, 100]].map((p, i) => `<ellipse class="g1rice" cx="${p[0]}" cy="${p[1]}" rx="5" ry="3" fill="#fff" stroke="#2b2350" stroke-width="2" style="animation-delay:${i * 53 % 160}ms"/>`).join("")}</g>`;
const g1Drum = hop => g1Sh(160, 168, 74, 7) + g1L("M110 150L102 170M210 150L218 170M160 158V172", "#c3c8d1", 3)
  + g1P("M96 94V142Q160 166 224 142V94", "#e8433f") + g1F("M198 103V152Q214 147 222.500 142V97Q212 101 198 103Z", "#b92c24") + g1F("M100 99V143Q106 146 113 148.500V102Q106 101 100 99Z", "#ff8077")
  + g1L("M98 108L112 146L128 112L144 152L160 114L176 152L192 112L208 146L222 108", "#ffd21f", 1.8)
  + [[112, 123], [144, 128], [176, 128], [208, 123]].map(p => g1R(p[0] - 3.500, p[1], 7, 11, "#ffd21f", 2, 1.8)).join("")
  + g1S("M96 140Q160 164 224 140", "#2b2350", 8) + g1S("M96 140Q160 164 224 140", "#c3c8d1", 4) + g1S("M104 141Q140 153 170 153", "#eef0f4", 1.4)
  + g1E(160, 94, 65.500, 16.500, "#c3c8d1") + g1F("M96 96Q104 108 160 110Q216 108 224 96Q224 104 160 112Q96 104 96 96Z", "#8d929c") + g1E(160, 93, 59, 12.500, "#fff3d6", 2.2) + g1F("M108 91Q124 83 152 82Q126 86 114 94Z", "#fffaf0") + g1Rice(hop);
const g1Stick = on => `<g class="${on ? "g1stap" : ""}">${g1L("M262 30L216 68", "#e9bd84", 4.5)}${g1S("M258 32L222 62", "#f8dcae", 1.4)}${g1E(213, 71, 6.500, 5.500, "#f6e3b9", 2.5, 'transform="rotate(-40 213 71)"')}</g>`;
const g1DrumPic = s => g1MusicRoom(160, false) + g1Drum(s.hit === 2 ? 3 : s.hit) + g1Stick(s.hit);
const g1DrumTry = loud => g1Try({ init: { hit: 0 }, draw: g1DrumPic, instant: true,
  groups: [{ key: "hit", opts: [[g1W("🪶", "Soft tap"), "Soft tap", 1], [g1W("💥", "Hard tap"), "Hard tap", 2]] }],
  act: s => tone(150, 0, .4, "triangle", s.hit === 2 ? .5 : .07),
  say: loud ? "Tap the drum. Make the rice jump high." : "Now make a soft sound on the drum.",
  check: s => (s.hit === 2) === loud ? true : loud ? "That was a soft sound. The rice jumped only a little. Try a hard tap." : "That was a loud sound! Try a soft tap.",
  yes: loud ? "Yes! A hard tap makes a loud sound. The drum skin shakes a lot, so the rice jumps high." : "Yes! A soft tap makes a soft sound. The drum skin shakes only a little.",
  bad: { hit: loud ? 1 : 2 }, good: { hit: loud ? 2 : 1 } });
/* a guitar lying on the table: tuning pegs, frets, a sound hole and a bridge; the bright string is the one to pluck */
const g1Guitar = () => g1Sh(170, 128, 140, 9) + g1P("M42 73H16Q7 73 7 81V88Q7 96 16 96H42Z", "#8a5a2b") + g1F("M14 76H40V80H12Q12 77 14 76Z", "#ab7742")
  + [[17, 68], [30, 68], [17, 101], [30, 101]].map(p => g1S(`M${p[0]} ${p[1] < 80 ? 73 : 96}V${p[1]}`, "#2b2350", 2.5) + g1E(p[0], p[1], 5, 3.4, "#d5d9e0", 1.8)).join("")
  + g1R(42, 75, 150, 19, "#5f3c1a", 2) + g1F("M44 77H190V80H44Z", "#7d5230") + range(0, 9).map(i => g1S(`M${58 + i * 14} 76V93`, "#d5d9e0", 1.6)).join("") + [86, 114, 142].map(x => g1O(x + 7, 84.500, 1.6, "#f6ecd6")).join("")
  + g1P("M184 84Q184 54 210 52Q228 52 237 62Q248 48 270 48Q306 50 306 84Q306 120 270 122Q248 122 237 108Q228 118 210 118Q184 116 184 84Z", "#e7ab58")
  + g1F("M190 96Q194 112 210 113Q228 113 237 102Q248 116 270 117Q298 114 302 94Q296 108 270 110Q250 110 238 94Q228 106 210 106Q196 106 190 96Z", "#c4843a") + g1F("M192 72Q196 58 210 57Q222 57 230 64Q218 60 208 62Q198 64 192 72Z", "#f6cd8c")
  + g1C(228, 84.500, 14, "#3a2a1c") + `<circle cx="228" cy="84.500" r="17.500" fill="none" stroke="#f6e3b9" stroke-width="2"/>` + g1R(272, 69, 9, 31, "#5f3c1a", 2, 2.2) + g1R(39, 74, 4.500, 21, "#f6ecd6", 1, 1.6)
  + g1S("M42 78H276M42 81H276M42 88H276M42 91H276", "#eef0f4", 1) ;
const g1StringTry = () => g1Try({ init: { hit: 0 }, instant: true,
  draw: s => `${g1TableRoom(116)}${g1Guitar()}
    ${s.hit ? `<ellipse class="g1vib" cx="158" cy="84.500" rx="112" ry="${s.hit === 2 ? 20 : 6}" fill="#ffd21f" opacity=".5"/>` : ""}<g class="${s.hit ? "g1jig" + s.hit : ""}">${g1L("M42 84.500H276", "#fff", 2.2)}</g>`,
  groups: [{ key: "hit", opts: [[g1W("🪶", "Soft pluck"), "Soft pluck", 1], [g1W("💥", "Hard pluck"), "Hard pluck", 2]] }],
  act: s => tone(330, 0, .8, "triangle", s.hit === 2 ? .45 : .06),
  say: "Pluck the string. Make a loud sound.",
  check: s => s.hit === 2 ? true : "That was soft. The string shook only a little. Try a hard pluck.",
  yes: "Yes! A hard pluck makes the string shake a lot. Big shakes make loud sounds.", bad: { hit: 1 }, good: { hit: 2 } });
const G1_LOUD = [["fire", "a fire truck siren", 0], ["lion", "a lion roaring", 0], ["drum", "a big drum", 0], ["train", "a train horn", 0], ["rooster", "a rooster crowing", 0],
  ["cat", "a cat purring", 1], ["leaf", "a leaf falling", 1], ["mouse", "a mouse walking", 1], ["drop", "one drop of water", 1], ["butterfly", "a butterfly flying", 1]];
const G1_HIGH = [["bird", "a little bird singing", 0], ["mouse", "a mouse squeaking", 0], ["kitten", "a kitten mewing", 0], ["chick", "a chick peeping", 0],
  ["cow", "a cow mooing", 1], ["dump", "a big truck engine", 1], ["lion", "a lion roaring", 1], ["ship", "a big ship horn", 1]];
const g1SoundSort = (list, bins, words) => [...sample(list.filter(x => !x[2]), 2), ...sample(list.filter(x => x[2]), 2)].sort(() => Math.random() - .5)
  .map(it => g1Sort(g1Card(it[0], it[1]), `Think of ${it[1]}. Is it ${words[0]} or ${words[1]}?`, bins, it[2], `Yes! ${g1Cap(it[1])} makes a ${words[it[2]]} sound.`, "Try the other one."));
/* four strings or four pipes: short ones sound high, long ones sound low */
const G1_BARCOL = [["red", "#e8433f"], ["blue", "#2f7fe0"], ["green", "#43b05c"], ["orange", "#ff8c32"]];
/* strings on a wooden sound board with tuning pegs; pipes tied side by side like a pan flute */
const g1Board = () => g1Wall(false, false) + g1Fill(["#cfa066", "#a8773e"], 0, 160, 320, 20) + g1R(-4, 156, 328, 6, "#8a5a2b", 0, 2.2) + g1Sh(160, 175, 128, 4) + g1R(38, 6, 244, 168, "#e7ab58", 12) + g1F("M44 150Q160 158 276 150V164Q276 170 268 170H52Q44 170 44 164Z", "#c4843a") + g1S("M52 40Q160 34 268 40M52 70Q160 62 268 72M52 104Q160 96 268 106M52 136Q160 128 268 138", "#d2954a", 1.6)
  + g1R(32, 8, 256, 18, "#8a5a2b", 6) + g1F("M38 11H282V15H38Z", "#ab7742");
const g1BarsTry = (pipe, high) => {
  const lens = sample([40, 52, 64, 76, 88, 100], 4), goal = high ? Math.min(...lens) : Math.max(...lens), what = pipe ? "pipe" : "string";
  return g1Try({ init: { pick: -1 },
    draw: s => (pipe ? `${g1TableRoom(150)}${g1S("M96 40L160 6L224 40", "#2b2350", 4)}${g1S("M96 40L160 6L224 40", "#f6ecd6", 2)}${g1C(160, 6, 4, "#8a5a2b", 2)}` : g1Board()) + lens.map((len, i) => { const x = pipe ? 106 + i * 36 : 70 + i * 60, L = g1N(len * 1.35), on = s.pick === i ? ` class="g1tw" style="animation-duration:${len * 2}ms"` : "";
      return pipe ? `<g${on}>${g1R(x - 15, 22, 30, L, G1_BARCOL[i][1], 7)}<rect x="${x - 11}" y="30" width="5" height="${g1N(L - 16)}" rx="2.500" fill="#fff" opacity=".4"/><rect x="${x + 6}" y="28" width="7" height="${g1N(L - 12)}" rx="3.500" fill="#2b2350" opacity=".16"/>${g1E(x, 26.500, 11, 4.200, "#3a2a1c", 2.2)}<path d="M${x - 7} 28Q${x} 31 ${x + 7} 28" fill="none" stroke="#8a6a4a" stroke-width="1.4"/>${g1S(`M${x - 13} ${g1N(18 + L)}h26`, "#2b2350", 1.6, 'opacity=".35"')}</g>`
        : `${g1S(`M${x} 17V8`, "#2b2350", 2.5)}${g1E(x, 6.500, 6, 3.600, "#d5d9e0", 1.8)}<g${on}>${g1L(`M${x} 22V${g1N(24 + L)}`, G1_BARCOL[i][1], 3.600)}</g>${g1R(x - 11, g1N(22 + L), 22, 9, "#5f3c1a", 3, 2.2)}${g1C(x, g1N(26.500 + L), 2.600, "#d5d9e0", 1.4)}`; }).join("")
      + (pipe ? g1R(84, 38, 152, 11, "#f6e3b9", 4, 2.2) + g1S("M92 43.500h136", "#c9a26e", 1.6, 'stroke-dasharray="5 4"') + g1R(84, 58, 152, 9, "#f6e3b9", 4, 2.2) + g1S("M92 62.500h136", "#c9a26e", 1.6, 'stroke-dasharray="5 4"') : ""),
    groups: [{ key: "pick", opts: G1_BARCOL.map((c, i) => [`<span class="g1dot" style="background:${c[1]}"></span>`, `The ${c[0]} ${what}`, i]) }],
    act: s => tone(30000 / lens[s.pick], 0, .7, pipe ? "sine" : "triangle", .28),
    say: `Tap each color to ${pipe ? "blow a pipe" : "pluck a string"}. Pick the ${high ? "highest" : "lowest"} sound. Then press Check.`,
    check: s => s.pick < 0 ? `Tap a color to ${pipe ? "blow a pipe" : "pluck a string"} first.` : lens[s.pick] === goal ? true : high ? `Listen again. A short ${what} sounds high.` : `Listen again. A long ${what} sounds low.`,
    yes: high ? `Yes! The shortest ${what} makes the highest sound.` : `Yes! The longest ${what} makes the lowest sound.`,
    bad: { pick: lens.findIndex(l => l !== goal) }, good: { pick: lens.indexOf(goal) } });
};
/* two paper cups and a string, each cup on its own small table */
const g1PaperCup = (c, d, lt) => g1Sh(46, 148, 44, 5) + g1R(2, 114, 88, 9, "#b98452", 4) + g1F("M6 116H86V118.500H6Z", "#d9a860") + g1L("M14 123V148M78 123V148", "#8a5a2b", 4)
  + g1P("M26 66L64 79V101L26 114Z", c) + g1F("M30 104L64 96.500V101L28 113Z", d) + g1F("M34 71L60 80V83L34 75Z", lt) + g1S("M40 72.500V107.500M52 76.500V103.500", "#fff", 2.6, 'opacity=".75"') + g1E(26, 90, 6.500, 24, d, 2.6) + g1E(26.500, 90, 3.500, 19, "#2b2350", 0, 'opacity=".35"') + g1O(64, 90, 2, "#2b2350");
const g1CupPic = s => {
  const mode = !s.run ? "" : !s.tight ? "loose" : s.clip ? "clip" : "full";
  return `${g1Wall()}${g1Fill(["#cfa066", "#a8773e"], 0, 130, 320, 50)}${g1S("M0 146H320M0 164H320M110 130v16M200 130v16M150 146v18M40 164v16M250 164v16", "#8a5a2b", 1.4)}${g1R(-4, 126, 328, 6, "#8a5a2b", 0, 2.2)}
    ${g1PaperCup("#f77fb0", "#d2558c", "#ffb3d1")}${g1Grp("translate(320 0) scale(-1 1)", g1PaperCup("#22b0a8", "#178a84", "#7fdcd6"))}${g1L(s.tight ? "M64 90H256" : "M64 90Q160 150 256 90", "#fff", 2.4)}
    ${s.clip ? g1R(152.500, 66, 6.500, 42, "#e9bd84", 2, 2) + g1R(161, 66, 6.500, 42, "#d9a860", 2, 2) + `<circle cx="160" cy="84" r="5" fill="none" stroke="#2b2350" stroke-width="4.500"/><circle cx="160" cy="84" r="5" fill="none" stroke="#c3c8d1" stroke-width="2"/>` : ""}
    ${mode ? `<path class="g1say" d="M16 76Q6 90 16 104M8 68Q-8 90 8 112" fill="none" stroke="#2b2350" stroke-width="3.5" stroke-linecap="round"/><circle class="g1pulse ${mode}" cx="64" cy="90" r="8" fill="#ffd21f" stroke="#2b2350" stroke-width="3"/>` : ""}
    ${mode === "full" ? '<path class="g1hear" d="M304 76Q314 90 304 104M312 68Q328 90 312 112" fill="none" stroke="#2b2350" stroke-width="3.5" stroke-linecap="round"/>' : ""}`;
};
const g1CupGo = { icon: "👆", label: "Tap the cup", ms: () => 1800, fx: () => tone(520, 0, .25, "triangle", .3) };
/* a radio with a round speaker, a tuning window, two knobs, a handle and an aerial */
const g1Radio = () => g1Sh(56, 166, 50, 6) + g1L("M30 86L20 52", "#c3c8d1", 2.6) + g1O(20, 51, 2.6, "#2b2350") + g1S("M32 86Q56 64 82 86", "#2b2350", 7) + g1S("M32 86Q56 64 82 86", "#8d929c", 3)
  + g1R(12, 84, 90, 78, "#2f7fe0", 12) + g1F("M16 146H98V152Q98 158 90 158H24Q16 158 16 152Z", "#1f5cb8") + g1F("M20 90H94Q96 90 96 93H18Q18 90 20 90Z", "#6fb0f2")
  + g1C(44, 126, 24, "#2b2f4a") + `<circle cx="44" cy="126" r="17" fill="none" stroke="#565c80" stroke-width="2.5" stroke-dasharray="3 3"/>` + g1C(44, 126, 9, "#8d929c", 2.5) + g1O(41, 123, 2.6, "#d5d9e0")
  + g1R(74, 96, 22, 13, "#fff6c9", 3, 2.2) + g1S("M78 99v7M83 99v7M88 99v7", "#2b2350", 1) + g1S("M85 97v11", "#e8433f", 1.8) + g1C(80, 124, 5.500, "#ffd21f", 2.2) + g1S("M80 124v-4", "#2b2350", 1.6) + g1C(91, 142, 5.500, "#fff", 2.2) + g1S("M91 142l3 -3", "#2b2350", 1.6);
const g1RadioPic = s => `${g1MusicRoom(190)}<g transform="translate(64 0)">${g1Drum(s.run ? s.vol : 0)}</g>${g1Radio()}
  ${s.run ? range(1, s.vol).map(k => `<path class="g1wave" d="M${104 + k * 12} ${104 - k * 8}Q${116 + k * 12} 116 ${104 + k * 12} ${128 + k * 8}" fill="none" stroke="#2b2350" stroke-width="3.5" stroke-linecap="round" style="animation-delay:${k * 120}ms"/>`).join("") : ""}`;
const g1SoundRounds = lv => () => {
  if (lv === 1) return [g1DrumTry(true), g1DrumTry(false), g1StringTry(), ...g1SoundSort(G1_LOUD, [["🔊", "Loud"], ["🔈", "Soft"]], ["loud", "soft"])];
  if (lv === 2) return [g1BarsTry(false, true), g1BarsTry(false, false), g1BarsTry(true, false), g1BarsTry(true, true),
    ...g1SoundSort(G1_HIGH, [["⬆️", "High"], ["⬇️", "Low"]], ["high", "low"]).slice(0, 3)];
  return [
    g1Try({ init: { tight: 0, clip: 0 }, draw: g1CupPic, go: g1CupGo,
      groups: [{ key: "tight", opts: [[g1W("〰️", "Loose string"), "Loose string", 0], [g1W("➖", "Tight string"), "Tight string", 1]] }],
      say: "Send a sound down the string to the far cup. Then tap the cup.",
      check: s => s.tight ? true : "The string is loose. The shake fades away. Pull it tight.",
      yes: "Yes! The tight string shakes and carries the sound to the far cup.", bad: {}, good: { tight: 1 } }),
    g1Try({ init: { tight: 1, clip: 0 }, draw: g1CupPic, go: g1CupGo,
      groups: [{ key: "clip", opts: [[g1W("➖", "No clip"), "No clip", 0], [g1W("📎", "Clip on"), "Clip on the string", 1]] }],
      say: "Now stop the sound before it gets to the far cup.",
      check: s => s.clip ? true : "The sound went all the way. Put the clip on the string.",
      yes: "Yes! The clip stops the string from shaking, so the sound stops too.", bad: {}, good: { clip: 1 } }),
    g1Q(g1svg(g1CupPic({ tight: 1, run: 0 })), "What carries the sound from cup to cup?", "The shaking string", ["The wind", "The color of the cups"], "Yes! Sound travels along the string as a tiny, fast shake."),
    g1Try({ init: { vol: 1 }, draw: g1RadioPic,
      go: { icon: "▶️", label: "Play", ms: () => 1900, fx: s => [392, 494, 587, 494].forEach((n, i) => tone(n, i * .22, .2, "triangle", [.05, .16, .45][s.vol - 1])) },
      groups: [{ key: "vol", opts: [[g1W("🔈", "Soft"), "Soft music", 1], [g1W("🔉", "Medium"), "Medium music", 2], [g1W("🔊", "Loud"), "Loud music", 3]] }],
      say: "Do not touch the drum! Use the music to make the rice jump high.",
      check: s => s.vol === 3 ? true : "The rice jumps only a little. Make the music louder.",
      yes: "Yes! Loud sound shakes the air. The air shakes the drum skin, and the rice jumps.", bad: {}, good: { vol: 3 } }),
    g1Q(g1svg(g1RadioPic({ vol: 1, run: 0 })), "The music stops. What does the rice do?", "It stays still", ["It jumps higher", "It rolls away"], "Yes! No sound, no shake. The rice stays still."),
    g1Q(g1Card("bell", "a bell"), "A bell rings. You touch it and the sound stops. Why?", "Your hand stops the shake", ["Your hand is warm", "The bell gets tired"], "Yes! When the shaking stops, the sound stops.")];
};
const G1_SOUND_WHY = {
  1: ["Sound comes from things that shake. A big shake makes a loud sound. A small shake makes a soft sound.", "Put a few grains of rice on a pot lid. Tap the lid softly, then harder, and watch the rice."],
  2: ["A short string shakes fast and sounds high. A long string shakes slowly and sounds low. Pipes work the same way: short is high, long is low.", "Stretch rubber bands of different sizes around an empty box and pluck them. Which sounds highest?"],
  3: ["Sound travels. A shake moves along a string or through the air. When it gets there, it makes other things shake too.", "Make a string phone with two paper cups and a long string. Pull it tight and talk into one cup."]
};

/* =====================================================================
   3. PUSHES AND PULLS
   ===================================================================== */
const G1_GROUND = [["road", "#8d919c", 3], ["grass", "#7cc55c", 2], ["sand", "#e3c27a", 1]];
/* the farm: sky, clouds, far hills and a fence, then the ground (0 road, 1 grass, 2 sand) */
const g1GroundArt = g => g1Fill(g === 0 ? ["#9ea3ad", "#787d88"] : g === 1 ? ["#86cc62", "#55a342"] : ["#ecd08e", "#cfa75c"], 0, 126, 320, 54) + `<path d="M0 126H320" stroke="#2b2350" stroke-width="3"/>`
  + (g === 0 ? g1S("M0 130H320", "#c3c8d1", 2) + range(0, 12).map(i => g1O(14 + i * 26, 172 + i * 5 % 6, 1.6, "#6a6f7a")).join("") + g1S("M6 147h22M52 147h22M98 147h22M144 147h22M190 147h22M236 147h22M282 147h22", "#f6e3b9", 2.2, 'opacity=".55"')
    : g === 1 ? range(0, 15).map(i => g1Tuft(10 + i * 21, 128 + (i % 2) * 2, "#3f8f3a", .85)).join("") + g1S("M0 132Q80 128 160 133T320 130", "#a5de7e", 2) + range(0, 9).map(i => g1Tuft(24 + i * 34, 174 + i * 3 % 5, "#3f8f3a", .7)).join("")
    : range(0, 30).map(i => g1O(6 + i * 10.4, 132 + i * 7 % 9, 1.8, "#b98a4e")).join("") + g1S("M10 146q20 -5 40 0M120 172q20 -5 40 0M230 146q20 -5 40 0M70 174q14 -4 28 0", "#f8e6b6", 2));
const g1Farm = (g, far = true) => g1Fill(["#7fcbf5", "#def4ff"], 0, 0, 320, 128) + g1Cl(60, 30, .6, .95) + g1Cl(190, 20, .44, .9) + g1Cl(280, 44, .5, .95)
  + g1Hill("M-6 128Q60 92 130 116T260 104T330 112V130H-6Z", "#b4e29a", "#2b2350", 0) + g1Hill("M-6 128Q90 108 170 122T330 110V130H-6Z", "#97d47a", "#2b2350", 0) + (far ? g1Fnc(0, 320, 126, 14) : "") + g1GroundArt(g);
const g1Wagon = g1Sh(0, 127, 26, 3) + g1P("M-22 99H22L19 117H-19Z", "#e8433f") + g1F("M-19.5 111H19.8L19 116H-19Z", "#b92c24") + g1S("M-10 103v9M0 103v9M10 103v9", "#b92c24", 1.8) + g1R(-24.5, 95.5, 49, 6, "#ff8077", 3, 2.4)
  + [-11, 11].map(x => g1C(x, 120, 6.5, "#3a3d46", 2.5) + g1O(x, 120, 2.6, "#d5d9e0") + g1O(x, 120, 1, "#3a3d46")).join("");
const g1CartX = d => 58 + d * 27;
const g1CartPic = (s, T, d) => `${g1Farm(s.ground || 0)}
  ${range(1, 9).map(n => `<path d="M${g1CartX(n)} 126v10" stroke="#2b2350" stroke-width="3"/>${g1T(g1CartX(n), 160, n, 17, s.ground === 0 || s.ground === undefined ? "#fff" : "#2b2350")}`).join("")}
  ${g1Sh(g1CartX(T), 127, 6, 2)}${g1L(`M${g1CartX(T)} 126V76`, "#f6ecd6", 2)}${g1C(g1CartX(T), 74, 3, "#ffd21f", 2)}${g1P(`M${g1CartX(T)} 78Q${g1CartX(T) + 10} 74 ${g1CartX(T) + 22} 84Q${g1CartX(T) + 11} 92 ${g1CartX(T)} 96Z`, "#e8433f")}${g1F(`M${g1CartX(T) + 2} 81Q${g1CartX(T) + 9} 79 ${g1CartX(T) + 15} 83Q${g1CartX(T) + 8} 83 ${g1CartX(T) + 2} 85Z`, "#ff8077")}
  <g transform="translate(58 0)">${range(1, s.push).map(k => g1P(`M-54 ${90 + k * 8}h${8 + s.push * 4}l-5 -5m5 5l-5 5`, "none", 3.5)).join("")}<g${s.run ? ` class="g1roll" style="--x:${d * 27}px;--t:${g1N(.3 + d * .16)}s"` : ""}>${g1Wagon}</g></g>`;
const g1PushOpts = [[g1W("🪶", "Gentle"), "Gentle push", 1], [g1W("👉", "Medium"), "Medium push", 2], [g1W("💥", "Hard"), "Hard push", 3]];
const g1CartTry = (T, rough) => {
  const dist = s => s.push * (rough ? G1_GROUND[s.ground][2] : 2);
  const init = rough ? (T === 6 ? { push: 1, ground: 0 } : { push: 2, ground: 0 }) : { push: T === 2 ? 3 : 1, ground: 0 };
  const good = rough ? [1, 2, 3].flatMap(p => [0, 1, 2].map(g => ({ push: p, ground: g }))).find(x => dist(x) === T) : { push: T / 2 };
  return g1Try({ init, draw: s => g1CartPic(s, T, dist(s)), go: { icon: "▶️", label: "Push", ms: s => 900 + dist(s) * 160 },
    groups: [{ key: "push", opts: g1PushOpts }, ...(rough ? [{ key: "ground", opts: G1_GROUND.map((g, i) => [`<span class="g1dot sq" style="background:${g[1]}"></span><span class="g1w">${g1Cap(g[0])}</span>`, g1Cap(g[0]), i]) }] : [])],
    say: rough ? `Stop the cart at the flag, ${T} ${T === 1 ? "step" : "steps"} away. Pick a push and a ground.` : `Stop the cart at the flag, ${T} steps away. Pick a push.`,
    check: s => { const d = dist(s); return d === T ? true : d > T ? (rough ? "Too far! Try a softer push or rougher ground." : "Too far! Try a softer push.") : rough ? "Not far enough. Try a harder push or smoother ground." : "Not far enough. Try a harder push."; },
    yes: `It stopped at the flag! ${T} ${T === 1 ? "step" : "steps"}.`, bad: {}, good });
};
/* a tractor pushes the cart away or pulls it along */
const g1Tractor = g1Sh(-4, 129, 36, 4) + g1R(5, 78, 4.5, 16, "#3a3d46", 2, 2) + g1R(3.5, 75, 7.5, 4, "#8d929c", 2, 1.8)
  + g1P("M-8 96H19Q24 96 24 101V115H-8Z", "#43b05c") + g1F("M-6 109H22V113H-6Z", "#2c8644") + g1F("M-4 98H18Q20 98 20 100H-4Z", "#74cc7e") + g1S("M19.5 102v8M16 102v8", "#2c8644", 1.6) + g1C(22.5, 104, 2.2, "#ffd21f", 1.4)
  + g1P("M-27 98V80Q-27 75 -22 75H-9Q-4 75 -4 80V98Z", "#2c8644") + g1R(-23, 79, 15, 13, "#bfe6fb", 2, 2) + g1S("M-20 82l4 5", "#fff", 1.8) + g1P("M-30 113Q-30 98 -14 98Q2 98 2 113Z", "#43b05c", 2.5)
  + g1C(-14, 116, 12, "#3a3d46") + `<circle cx="-14" cy="116" r="9.5" fill="none" stroke="#5a5d68" stroke-width="2" stroke-dasharray="2.5 2.5"/>` + g1C(-14, 116, 5, "#ffd21f", 2) + g1O(-14, 116, 1.6, "#2b2350")
  + g1C(14, 121, 7, "#3a3d46", 2.5) + g1C(14, 121, 3, "#ffd21f", 1.6);
const g1Barn = (x, y, s = 1) => g1Grp(`translate(${x} ${y}) scale(${s})`, g1Sh(0, 1, 32, 4) + g1R(-25, -36, 50, 36, "#d8433b", 2) + g1F("M17 -34H23V-2H17Z", "#a82c26") + g1S("M-15 -34V-2M-5 -34v10M5 -34v10M15 -34V-2", "#a82c26", 1.4)
  + g1P("M-30 -34L-20 -52L0 -62L20 -52L30 -34Z", "#b0352f") + g1S("M-27 -35L-18.5 -50L0 -59L18.5 -50L27 -35", "#fff", 2) + g1R(-5.5, -52, 11, 10, "#3a2a1c", 1, 2) + g1S("M-5.5 -47h11M0 -52v10", "#fff", 1.4)
  + g1R(-10, -24, 20, 24, "#fff", 1, 2.5) + g1F("M-8 -22H8V-2H-8Z", "#d8433b") + g1S("M-8 -22L8 -2M8 -22L-8 -2", "#fff", 2));
const g1TowPic = (s, side) => {
  const dir = s.act ? (s.act === 1 ? -side : side) : 0;
  return `${g1Farm(1, false)}${g1Fnc(70, 250, 126, 14)}${g1Barn(34, 127, 1.05)}
    ${g1TreeArt(1, 290, 128, .62)}${[[278, 86], [300, 90], [292, 72], [284, 100], [304, 76]].map(p => g1C(p[0], p[1], 4, "#e8433f", 1.6) + g1O(p[0] - 1.2, p[1] - 1.2, 1, "#fff")).join("")}
    <g transform="translate(160 0)"><g${s.run ? ` class="g1roll" style="--x:${dir * 72}px;--t:1.2s"` : ""}><path d="M0 108H${side * 48}" stroke="#2b2350" stroke-width="4"/><g transform="translate(${side * 52} 0)${side > 0 ? " scale(-1 1)" : ""}">${g1Tractor}</g>${g1Wagon}</g></g>`;
};
const g1TowTry = (side, target) => {
  const place = d => d < 0 ? "barn" : "apple tree", need = target === -side ? 1 : 2;
  return g1Try({ init: { act: 0 }, draw: s => g1TowPic(s, side), instant: true, resetAll: true, go: { ms: () => 1700 },
    groups: [{ key: "act", opts: [[g1W("", "Push"), "Push", 1], [g1W("", "Pull"), "Pull", 2]] }],
    say: `Take the cart to the ${place(target)}. Should the tractor push or pull?`,
    check: s => s.act === need ? true : `The cart went to the ${place(-target)}. Try the other one.`,
    yes: need === 1 ? "Yes! A push moves the cart away from the tractor." : "Yes! A pull moves the cart toward the tractor. The cart follows it.",
    bad: { act: 3 - need }, good: { act: need } });
};
const G1_PUSHPULL = [["ball", "You kick a ball.", 0], ["dozer", "A bulldozer moves dirt out of its way.", 0], ["cart", "You roll a shopping cart in front of you.", 0], ["doorbell", "You press a doorbell.", 0],
  ["train", "An engine at the front moves the train cars.", 1], ["kite", "You tug on a kite string.", 1], ["dogrope", "A dog tugs on a rope toy.", 1], ["socks", "You tug your socks on.", 1]];
const g1PushRounds = lv => () => {
  const still = `${g1Farm(0)}<g transform="translate(160 0)">${g1Wagon}</g>`;
  if (lv === 1) return [...shuffle([[-1, -1], [-1, 1], [1, -1], [1, 1]]).map(x => g1TowTry(x[0], x[1])),
    ...[...sample(G1_PUSHPULL.filter(x => !x[2]), 2), ...sample(G1_PUSHPULL.filter(x => x[2]), 1)].sort(() => Math.random() - .5)
      .map(it => g1Sort(g1Card(it[0]), `${it[1]} Is that a push or a pull?`, ["Push", "Pull"], it[2], it[2] ? "Yes! That is a pull." : "Yes! That is a push.", "Try the other one. A push moves a thing away. A pull brings it closer."))];
  if (lv === 2) return [...shuffle([2, 4, 6]).map(T => g1CartTry(T, false)),
    g1Q(g1svg(still), "You want the cart to roll far. What kind of push does it need?", "A hard push", ["A gentle push", "No push"], "Yes! A harder push makes the cart go faster and farther."),
    g1Q(g1svg(still), "The cart sits still. What will make it start to move?", "A push or a pull", ["Waiting", "Looking at it"], "Yes! A thing does not start to move by itself. It takes a push or a pull.")];
  return [...sample([1, 2, 3, 4, 6, 9], 4).map(T => g1CartTry(T, true)),
    g1Q(g1svg(still), "You give the same push each time. Where does the cart roll farthest?", "On the smooth road", ["On the grass", "On the sand"], "Yes! Smooth ground rubs less, so the cart rolls farther."),
    g1Q(g1svg(still), "The cart is rolling. What can make it stop?", "A push the other way", ["A push from behind", "Nothing can stop it"], "Yes! A push or a pull can speed a thing up, slow it down, stop it or turn it.")];
};
const G1_PUSH_WHY = {
  1: ["A push moves a thing away from you. A pull moves it toward you. Nothing starts to move until something pushes it or pulls it.", "Find three things at home that you push and three things that you pull. A door can be both!"],
  2: ["A bigger push makes a thing go faster and farther. A small push moves it only a little.", "Roll a ball on the floor with a gentle push, then a harder push. Mark where it stops each time."],
  3: ["Rough ground like sand and grass rubs on the wheels and slows the cart. A smooth road rubs less. That rubbing is called friction.", "Give a toy car the same push on a smooth floor, a rug and a towel. Where does it roll farthest?"]
};

/* =====================================================================
   4. SUN, MOON AND STARS
   ===================================================================== */
const G1_STARS = [[30, 24], [62, 52], [96, 18], [128, 46], [150, 14], [188, 34], [214, 60], [236, 16], [262, 44], [296, 26], [282, 72], [44, 82], [110, 76], [200, 86]];
const g1Arc = h => [g1N(160 - 130 * Math.cos(h / 12 * Math.PI)), g1N(140 - 112 * Math.sin(h / 12 * Math.PI))];
const g1DayName = t => { const h = t % 24; return h < 6 || h > 18 ? "Night" : h <= 10 ? "Morning" : h <= 13 ? "Noon" : h <= 16 ? "Afternoon" : "Evening"; };
const G1_SKYKEYS = [[4.5, ["#141a52", "#243478", "#3d4c92"]], [6, ["#4658a8", "#f2907a", "#ffd9a0"]], [8, ["#4fa8ea", "#a4d9f8", "#e6f6ff"]], [12, ["#3a95e6", "#8ccdf6", "#dcf2ff"]], [16, ["#4fa8ea", "#a4d9f8", "#e6f6ff"]], [17.6, ["#5f62b4", "#f47d6c", "#ffc56a"]], [18.6, ["#33367f", "#ab5a82", "#f0906a"]], [19.6, ["#141a52", "#243478", "#3d4c92"]]];
const g1SkyCols = h => { if (h <= 4.5 || h >= 19.6) return G1_SKYKEYS[0][1]; const i = G1_SKYKEYS.findIndex(k => k[0] > h), a = G1_SKYKEYS[i - 1], b = G1_SKYKEYS[i], t = (h - a[0]) / (b[0] - a[0]); return a[1].map((c, j) => g1Mix(c, b[1][j], t)); };
const g1Rock = (x, y, s = 1) => g1Grp(`translate(${x} ${y}) scale(${s})`, g1Sh(0, 1, 20, 3.5) + g1P("M-18 0Q-20 -14 -8 -19Q6 -22 14 -12Q20 -6 18 0Z", "#9aa0a8") + g1F("M-16 0Q-10 -6 2 -5Q12 -4 17 -1V0Z", "#7d838c") + g1F("M-12 -10Q-8 -16 0 -17Q-6 -13 -8 -7Z", "#c3c8d1") + g1S("M2 -12Q7 -11 9 -7", "#7d838c", 1.6));
const g1BigBloom = (x, y) => g1Sh(x, y + 1, 9, 2.4) + g1L(`M${x} ${y}V${y - 15}`, "#3fae58", 2) + g1P(`M${x} ${y - 5}Q${x + 8} ${y - 11} ${x + 11} ${y - 5}Q${x + 5} ${y - 1} ${x} ${y - 5}Z`, "#43b05c", 1.8) + [0, 72, 144, 216, 288].map(a => g1C(g1N(x + 7 * Math.cos(a * Math.PI / 180)), g1N(y - 20 + 7 * Math.sin(a * Math.PI / 180)), 5, "#f77fb0", 1.8)).join("") + g1C(x, y - 20, 4, "#ffd21f", 1.8);
function g1SkyPic(s, o = {}) {
  const t = s.t, h = t % 24, day = h >= 6 && h <= 18, off = Math.cos((h - 6) / 12 * Math.PI) * 118;
  const dark = h <= 4.5 || h >= 19.6 ? 1 : h < 6.5 ? (6.5 - h) / 2 : h > 17.6 ? (h - 17.6) / 2 : 0, low = day && Math.sin((h - 6) / 12 * Math.PI) < .45;
  const [sx, sy] = g1Arc(h - 6), moonUp = o.moon && t > 18 && t < 30, [mx, my] = moonUp ? g1Arc(t - 18) : [238, 40];
  const stars = G1_STARFIELD.filter(p => p[1] < 112 && !(p[0] > 112 && p[0] < 208 && p[1] > 44)).map(p => p[3] === 0 ? g1Spark(p[0], p[1], p[2]) : p[3] === 1 ? g1Star5(p[0], p[1], p[2]) : g1O(p[0], p[1], p[2], "#fff6c9")).join("");
  return `${g1Fill(g1SkyCols(h), 0, 0, 320, 150)}${day ? g1Sun(sx, sy, 15) : ""}
    <g opacity="${g1N(1 - dark * .85)}">${g1Cl(58, 60, .55, 1, low ? "#ffd0b0" : "#d6e8f6")}${g1Cl(246, 26, .46, .95, low ? "#ffd0b0" : "#d6e8f6")}${g1Cl(196, 62, .36, .9, low ? "#ffd0b0" : "#d6e8f6")}</g>
    ${g1Land(140, "#a9dd8d", "#8fd072", "#7cc55c", "#5aa945")}${[[22, 150], [118, 168], [206, 160], [300, 152], [76, 172], [246, 174]].map(p => g1Tuft(p[0], p[1], "#3f8f3a", .8)).join("")}
    ${g1House(92, 139, .5, !day)}${g1Fnc(214, 316, 140, 11)}
    ${day ? `<ellipse cx="${g1N(160 + off / 2)}" cy="147" rx="${g1N(Math.abs(off) / 2 + 13)}" ry="7" fill="#2b2350" opacity=".38"/>` : ""}
    ${g1TreeArt(1, 160, 146, .92, false)}
    ${o.marks ? g1Rock(57, 152, .95) + g1BigBloom(264, 153) : g1Bloom(40, 160, "#fff", 3.4, 7) + g1Bloom(286, 166, "#ffd21f", 3.4, 7) + g1Bloom(232, 158, "#f77fb0", 3.2, 6)}
    ${dark ? `<rect width="320" height="180" fill="#101648" opacity="${g1N(dark * .5)}"/>` : ""}
    ${dark > .3 ? `<g opacity="${g1N(Math.min(1, dark * 1.15))}">${stars}</g>` : ""}
    ${!day && !(o.moon && !moonUp) ? g1Moon(mx, my, 14) : ""}
    ${!day ? g1R(81, 125, 5.5, 5.5, "#ffe66b", 1, 1) + g1R(97.5, 125, 5.5, 5.5, "#ffe66b", 1, 1) + g1Glow(92, 128, 16, "#ffe66b", .35) : ""}
    ${o.ew ? g1R(4, 156, 50, 20, "#fff", 8, 2.5) + g1T(29, 171, "East", 14) + g1R(266, 156, 50, 20, "#fff", 8, 2.5) + g1T(291, 171, "West", 14) : ""}
    ${g1R(6, 6, 96, 24, "#fff", 10, 2.5)}${g1T(54, 24, g1DayName(t), 15)}`;
}
const g1SkyTry = (o, say, t0, ok, hint, yes, good, bad) => g1Try({ init: { t: t0 }, draw: s => g1SkyPic(s, o), slider: { key: "t", min: o.moon ? 5 : 4, max: o.moon ? 32 : 22, label: "Move the sun", color: "#ffd21f" },
  say, check: s => ok(s.t) ? true : hint(s.t), yes, good: { t: good }, bad: { t: bad } });
const g1IsNight = t => t % 24 < 6 || t % 24 > 18;
const g1Off = t => Math.cos((t % 24 - 6) / 12 * Math.PI) * 118;
const g1SunRounds = lv => () => {
  const sky = (t, o) => g1svg(g1SkyPic({ t }, o));
  if (lv === 1) return [
    g1SkyTry({}, "It is night. Slide the sun up to make it morning.", 4, t => t >= 6 && t <= 10, t => t < 6 ? "It is still night. Slide the sun up." : "That is too late in the day. Morning is when the sun has just come up.", "Good morning! The sun comes up and the sky gets light.", 7, 15),
    g1SkyTry({}, "Now make it noon. Put the sun at the top of the sky.", 7, t => t >= 11 && t <= 13, () => "Not yet. At noon the sun is at the very top.", "Yes! At noon the sun is at its highest.", 12, 9),
    g1SkyTry({}, "Now make it night.", 12, g1IsNight, () => "The sun is still up. Slide it all the way down.", "Yes! The sun has gone down. The sky is dark and we can see stars.", 21, 16),
    g1Q(sky(21), "What can we see in the sky tonight?", "Stars and the moon", ["The sun", "A blue sky"], "Yes! At night we can see stars. We often see the moon too."),
    g1Q(sky(12), "What gives us light in the day?", "The sun", ["The stars", "The tree"], "Yes! The sun lights up the day."),
    g1Q(sky(17), "The sun goes down. What comes next?", "Night", ["Morning", "Noon"], "Yes! When the sun goes down, night begins.")];
  const m = { marks: true };
  if (lv === 2) return [
    g1SkyTry(m, "Slide the sun. Make the tree's shadow very long.", 12, t => !g1IsNight(t) && Math.abs(g1Off(t)) >= 80, t => g1IsNight(t) ? "There is no sun now, so there is no shadow. Bring the sun up." : "The shadow is still short. Move the sun low in the sky.", "Yes! When the sun is low, shadows are long.", 7, 11),
    g1SkyTry(m, "Now make the shadow as short as you can.", 7, t => t >= 11 && t <= 13, t => g1IsNight(t) ? "There is no sun now, so there is no shadow. Bring the sun up." : "The shadow can get shorter. Move the sun to the top of the sky.", "Yes! At noon the sun is high, so the shadow is short.", 12, 8),
    ...shuffle([["flower", 1], ["rock", -1]]).map(([name, dir]) => g1SkyTry(m, `Make the shadow point at the ${name}.`, 12, t => !g1IsNight(t) && g1Off(t) * dir >= 40, t => g1IsNight(t) ? "There is no sun now, so there is no shadow. Bring the sun up." : g1Off(t) * dir > 0 ? "The shadow points the right way, but it is too short. Move the sun lower." : "A shadow points away from the sun. Move the sun to the other side.", `Yes! The sun is on one side, and the shadow points the other way, at the ${name}.`, dir > 0 ? 8 : 16, dir > 0 ? 16 : 8)),
    g1Q(sky(8, m), "The sun is on your left. Where is your shadow?", "On my right", ["On my left", "Under my feet"], "Yes! A shadow always points away from the sun."),
    g1Q(sky(17, m), "When are shadows longest?", "Early morning and late in the day", ["At noon", "At night"], "Yes! Shadows are long when the sun is low in the sky.")];
  const e = { ew: true, moon: true };
  return [
    g1SkyTry(e, "Slide to sunset. Where does the sun go down?", 8, t => t >= 17 && t <= 18, t => t < 17 ? "The sun is still high. Slide until it is just going down." : "Too far. It is night now. Slide back to when the sun is just going down.", "Yes! The sun sets in the west. It does that every day.", 18, 13),
    g1SkyTry(e, "Now keep going. Make the moon rise.", 18, t => t >= 19 && t <= 23, t => t < 19 ? "The moon is not up yet. Keep sliding." : "Too far. Slide back to when the moon is just coming up.", "Yes! Tonight the moon comes up in the east. The moon rises and sets, like the sun.", 20, 27),
    g1SkyTry(e, "Slide through the night to the next sunrise.", 21, t => t >= 30, () => "Keep sliding through the night until the sun comes up again.", "A new day! The sun rises in the east again, just like yesterday.", 31, 25),
    g1Q(sky(31, e), "Where will the sun rise tomorrow?", "In the east, the same as today", ["In the west", "Straight overhead"], "Yes! The sun rises in the east every day. It is a pattern."),
    g1Q(sky(12, e), "Where are the stars in the daytime?", "Still there, but the sun is too bright", ["They are all gone", "They are behind the tree"], "Yes! The stars are always there. The bright sun hides them in the day."),
    g1Q(sky(10, e), "The sun is a star. Why does it look so big and bright?", "It is much closer to us", ["It is the only star", "It is the newest star"], "Yes! The sun is the star closest to us. Other stars are very, very far away.")];
};
const G1_SUN_WHY = {
  1: ["The sun gives us light in the day. When the sun goes down it is night, and we can see stars. We often see the moon at night too.", "Look out of a window in the morning and again at bedtime. Draw what you see in the sky each time. Never look right at the sun."],
  2: ["A shadow points away from the sun. When the sun is low, shadows are long. At noon the sun is high, so shadows are short.", "On a sunny day, stand in the same spot in the morning, at noon and late in the day. Ask a grown-up to draw around your shadow with chalk."],
  3: ["Every day the sun rises in the east, crosses the sky and sets in the west. The moon rises and sets too. Stars are always there, but the bright sun hides them in the day.", "Watch where the sun sets from your home for a few evenings. Is it on the same side each time? Never look right at the sun."]
};

/* =====================================================================
   5. PARTS AND JOBS
   Each part: [tap box, name, what it does, question, a "which part helps" problem, the answer]
   ===================================================================== */
const g1Bee = (x, y, s = 1) => g1Grp(`translate(${x} ${y}) scale(${s})`, g1E(-2, -7, 5, 3.4, "#e6f6ff", 1.4, 'transform="rotate(-24 -2 -7)"') + g1E(4, -7, 5, 3.4, "#e6f6ff", 1.4, 'transform="rotate(24 4 -7)"') + g1E(0, 0, 8, 5.5, "#ffd21f", 1.8) + g1S("M-2 -5v10M2.500 -5v10", "#2b2350", 2) + g1O(6, -1, 1, "#2b2350") + g1S("M-8 0h-3", "#2b2350", 1.4));
const G1_PLANT = { art: `${g1Fill(["#7fcbf5", "#dcf4ff"], 0, 0, 320, 126)}${g1Sun(40, 36, 13)}${g1Cl(250, 30, .5, .95)}${g1Cl(96, 22, .34, .9)}
  ${g1Hill("M-6 126Q50 96 120 118T250 110T330 116V130H-6Z", "#a9dd8d", "#2b2350", 0)}${g1Fill(["#b9814f", "#8a5a34"], 0, 124, 320, 56)}${g1F("M0 124H320V131Q240 127 160 131T0 129Z", "#6fbf58")}<path d="M0 124H320" stroke="#2b2350" stroke-width="3"/>
  ${[[30, 150, 5], [62, 168, 3.5], [252, 146, 4.5], [288, 166, 5.5], [226, 172, 3], [84, 142, 2.6], [300, 140, 2.4]].map(p => g1E(p[0], p[1], p[2], p[2] * .7, "#c9b8a0", 1.6)).join("")}${g1S("M20 138h14M270 156h16M54 176h12M236 138h10", "#7a4d2a", 1.8)}${[[24, 124], [70, 124], [236, 124], [292, 124]].map(p => g1Tuft(p[0], p[1], "#3f8f3a", .9)).join("")}
  ${g1L("M160 124V152M160 130L138 152L122 158M160 130L182 152L198 160M160 142L146 168M160 142L176 170M138 152L132 166M182 152L190 168", "#f6e9c8", 3)}${g1S("M128 156l-6 6M192 157l7 6M150 160l-7 3M172 160l6 4M160 152v8", "#f6e9c8", 1.6)}
  ${g1L("M160 124V52", "#3fae58", 6)}${g1S("M158.500 120V58", "#7fd98c", 1.6)}${g1L("M160 114Q178 104 190 104", "#3fae58", 3)}
  ${g1P("M160 100Q130 74 106 90Q130 114 160 100Z", "#43b05c")}${g1F("M158 99Q134 80 111 90Q134 90 158 99Z", "#74cc7e")}${g1P("M160 84Q190 60 212 76Q190 98 160 84Z", "#43b05c")}${g1F("M162 83Q188 66 207 76Q186 76 162 83Z", "#74cc7e")}
  ${g1S("M154 98Q132 92 114 91M140 96l-6 -7M128 93l-5 -6M142 97l-4 6M166 83Q188 77 206 77M180 80l6 -7M192 78l5 -5M178 81l4 6", "#2c8644", 1.8)}
  ${g1C(192, 112, 11, "#e8433f")}${g1F("M184 116Q188 122 196 121Q202 118 202 110Q198 118 190 118Z", "#b92c24")}${g1O(188, 108, 2.6, "#fff", 'opacity=".7"')}${g1P("M185 103L189 106L192 101L195 106L199 103L196 108H188Z", "#2f8a43", 1.6)}
  ${[0, 60, 120, 180, 240, 300].map(a => g1C(g1N(160 + 14 * Math.cos(a * Math.PI / 180)), g1N(38 + 14 * Math.sin(a * Math.PI / 180)), 9.5, "#f77fb0", 2.5) + g1O(g1N(160 + 15 * Math.cos(a * Math.PI / 180) - 2), g1N(38 + 15 * Math.sin(a * Math.PI / 180) - 2), 4, "#ffb3d1")).join("")}${g1C(160, 38, 9, "#ffd21f", 2.5)}${g1O(157, 35, 1.2, "#c98a00")}${g1O(162, 37, 1.2, "#c98a00")}${g1O(158, 41, 1.2, "#c98a00")}${g1O(163, 42, 1.1, "#c98a00")}
  ${g1Bee(222, 34, 1)}${g1S("M232 40q6 6 2 12", "#2b2350", 1.2, 'stroke-dasharray="2 3"')}`,
  zones: {
    leaf: [[104, 60, 110, 46], "the leaves", "Leaves catch sunlight. They use it to make food for the plant.", "Which part makes food from sunlight?", "The sun is out. Which part catches the light to make food?", "Yes! The leaves make food from sunlight."],
    stem: [[142, 54, 36, 68], "the stem", "The stem holds the plant up. It carries water up to the leaves.", "Which part holds the plant up?", "The wind blows. Which part holds the plant up?", "Yes! The stem holds the plant up."],
    roots: [[112, 126, 96, 50], "the roots", "Roots hold the plant in the ground. They take in water.", "Which part takes in water from the ground?", "The soil is wet. Which part takes the water in?", "Yes! The roots take in water."],
    fruit: [[178, 97, 30, 28], "the fruit", "The fruit keeps the seeds safe inside.", "Which part has seeds inside?", "The plant has made seeds. Which part keeps them safe?", "Yes! The fruit has the seeds inside."],
    flower: [[134, 12, 52, 50], "the flower", "The flower makes seeds. Its bright color brings bees.", "Which part brings the bees?", "A bee flies by. Which part brings it to the plant?", "Yes! The bright flower brings the bees."] } };
const g1LeafOn = (x, y, rot, s = 1, col = "#43b05c") => g1Grp(`translate(${x} ${y}) rotate(${rot}) scale(${s})`, g1P("M0 0Q10 -12 26 -4Q14 8 0 0Z", col, 2) + g1S("M3 0Q12 -3 22 -4", "#2c8644", 1.2));
const G1_BIRD = { art: `${g1Fill(["#7fcbf5", "#e2f6ff"], 0, 0, 320, 180)}${g1Cl(60, 34, .6, .95)}${g1Cl(272, 60, .44, .9)}
  ${[[20, 20, 34], [300, 10, 40], [282, 150, 30], [10, 120, 26]].map(p => g1O(p[0], p[1], p[2], "#8fd89a", 'opacity=".55"')).join("")}${[[40, 6, 22], [316, 40, 24], [300, 170, 22]].map(p => g1O(p[0], p[1], p[2], "#5fbf6a", 'opacity=".6"')).join("")}
  ${g1L("M-6 160Q90 144 190 152T326 140", "#8a5a2b", 9)}${g1S("M10 156Q90 144 180 150", "#b98452", 2.4)}${g1S("M60 158h14M210 156h16M270 150h12", "#5f3c1a", 1.6)}${g1L("M250 148Q262 128 284 122", "#8a5a2b", 4)}${g1L("M44 154Q36 136 20 130", "#8a5a2b", 4)}
  ${g1LeafOn(284, 122, -30, 1.1)}${g1LeafOn(270, 130, -100, .9, "#5fbf6a")}${g1LeafOn(20, 130, 200, 1.1)}${g1LeafOn(30, 138, 120, .9, "#5fbf6a")}${g1LeafOn(226, 152, 40, .9)}${g1LeafOn(92, 150, 150, .8, "#5fbf6a")}
  ${[[296, 116], [12, 122]].map(p => [0, 72, 144, 216, 288].map(a => g1C(g1N(p[0] + 5 * Math.cos(a * Math.PI / 180)), g1N(p[1] + 5 * Math.sin(a * Math.PI / 180)), 3.6, "#ffd3e2", 1.3)).join("") + g1O(p[0], p[1], 2.2, "#ffd21f")).join("")}
  ${g1At(G1_ZOO.bird().replace(/<ellipse[^>]*opacity="\.2"\/>/, ""), 160, 152, 1.75)}`,
  zones: {
    wings: [[116, 62, 60, 52], "a wing", "Wings lift the bird so it can fly.", "Which part lifts the bird into the air?", "A cat is near. Which part helps the bird fly away?", "Yes! Wings lift the bird so it can fly."],
    feathers: [[177, 78, 36, 44], "the feathers", "Feathers keep the bird warm and dry.", "Which part keeps the bird warm and dry?", "It starts to rain. What keeps the bird dry?", "Yes! Feathers keep the bird warm and dry."],
    feet: [[138, 126, 50, 30], "the feet", "Its feet grip the branch so it does not fall.", "Which part holds on to the branch?", "The branch sways. Which part holds on tight?", "Yes! Its feet grip the branch."],
    tail: [[76, 78, 40, 48], "the tail", "The tail helps the bird steer in the air.", "Which part helps the bird steer?", "The bird wants to turn in the air. Which part helps it steer?", "Yes! The tail helps the bird steer."],
    beak: [[205, 46, 36, 30], "the beak", "A bird uses its beak to pick up food.", "Which part picks up food?", "The bird sees a seed. Which part picks it up?", "Yes! The beak picks up food."] } };
const G1_RABBIT = { art: `${g1Fill(["#7fcbf5", "#e2f6ff"], 0, 0, 320, 150)}${g1Cl(56, 30, .55, .95)}${g1Cl(270, 40, .44, .9)}${g1Land(146, "#bfe8a2", "#a5dc82", "#86cc62", "#5fab48")}
  ${g1P("M236 148Q240 116 268 114Q298 116 302 148Z", "#9c7446", 2.5)}${g1E(269, 138, 16, 12, "#3a2a1c", 2.2)}${g1F("M242 148Q246 124 268 120Q250 128 248 148Z", "#b98d5c")}${g1Tuft(240, 148)}${g1Tuft(300, 150)}
  ${[[30, 160], [64, 172], [226, 170], [292, 172], [18, 176]].map(p => g1Tuft(p[0], p[1], "#3f8f3a", .9)).join("")}${g1Bloom(44, 158, "#fff", 3.4, 7)}${g1Bloom(250, 172, "#fff", 3.2, 6)}${g1Bloom(70, 160, "#f77fb0", 3.2, 6)}${g1Bloom(214, 160, "#ffd21f", 3.2, 6)}
  ${[[232, 152], [238, 158], [226, 158]].map(p => g1C(p[0], p[1], 3.4, "#43b05c", 1.3)).join("")}
  ${g1At(G1_ZOO.rabbit(), 150, 160, 1.7)}`,
  zones: {
    fur: [[100, 80, 62, 30], "the fur", "Thick fur keeps the rabbit warm.", "What keeps the rabbit warm?", "It is a cold night. What keeps the rabbit warm?", "Yes! Thick fur keeps the rabbit warm."],
    legs: [[96, 112, 68, 50], "a back leg", "Strong back legs help the rabbit hop away fast.", "Which part helps it hop fast?", "The rabbit must get away. Which part helps it hop fast?", "Yes! Strong back legs help it hop away fast."],
    ears: [[156, 4, 62, 62], "the ears", "Long ears hear danger from far away.", "Which part hears danger?", "A fox is coming. Which part hears it first?", "Yes! Long ears hear danger from far away."],
    nose: [[200, 74, 32, 28], "the nose", "The nose smells food.", "Which part smells food?", "Fresh clover grows near. Which part smells it?", "Yes! The rabbit's nose smells food."] } };
const g1PartFind = (who, k, hard) => g1Find(who.art, who.zones, k, who.zones[k][hard ? 4 : 3] + " Tap it.", who.zones[k][5]);
const g1PartsRounds = lv => () => {
  const who = lv === 1 ? G1_PLANT : lv === 2 ? G1_BIRD : G1_RABBIT, name = lv === 1 ? "plant" : lv === 2 ? "bird" : "rabbit";
  const first = g1Explore(who.art, who.zones, `Tap every part of the ${name} to find out its job.`);
  if (lv < 3) return [first, ...sample(Object.keys(who.zones), 4).map(k => g1PartFind(who, k, false))];
  return [first, ...shuffle([G1_PLANT, G1_BIRD, G1_RABBIT].flatMap(w => sample(Object.keys(w.zones), 2).map(k => g1PartFind(w, k, true))))];
};
const G1_PARTS_WHY = {
  1: ["Each part of a plant has a job. Roots take in water, the stem carries it up, leaves make food from sunlight, and flowers make seeds.", "Look closely at a plant or a weed with its roots. Can you find the roots, the stem, the leaves and a flower?"],
  2: ["Animals have parts that help them live. A bird has wings to fly, a beak to eat, feathers to stay warm and feet to hold on.", "Watch a bird outside or in a picture. What is it doing with its beak, its wings and its feet?"],
  3: ["Plants and animals use their parts to get what they need and to stay safe. Ears and noses find food and danger. Fur and feathers keep bodies warm.", "Pick an animal you like. Name three of its parts and tell what each one helps it do."]
};

/* =====================================================================
   6. ANIMAL BABIES
   ===================================================================== */
const G1_ANIMALS = { hen: ["hen", "chick", "chick", 0], duck: ["duck", "duckling", "duckling", 1], sheep: ["sheep", "lamb", "lamb", 0], penguin: ["penguin", "penguin chick", "penguinchick", 2], deer: ["deer", "fawn", "fawn", 3], cat: ["cat", "kitten", "kitten", 4] };
/* each family stands in its own small place: farmyard, pond side, ice, forest edge, home */
const G1_YARD = [[["#9fd8f5", "#e6f7ff"], "#8fd072", "#6cb752"], [["#9fd8f5", "#e6f7ff"], "#7fc4ea", "#8fd072"], [["#a9c8ee", "#eaf4ff"], "#f4f8fd", "#d3e2f3"], [["#a8dcc0", "#e9f7df"], "#7cc55c", "#4f9c48"], [["#ffe2bd", "#fff6e6"], "#e9bd84", "#c99a5c"]];
const g1Animal = (k, young) => { const [sky, near, lo] = G1_YARD[G1_ANIMALS[k][3]], [d, u] = g1Grad(sky), yd = G1_ANIMALS[k][3];
  return g1svg(`<defs>${d}</defs><rect width="100" height="100" rx="16" fill="${u}"/><path d="M0 78Q30 70 55 76T100 72V84Q100 100 84 100H16Q0 100 0 84Z" fill="${near}"/><path d="M0 90Q40 84 100 90V84Q100 100 84 100H16Q0 100 0 84Z" fill="${lo}" opacity=".7"/>`
    + (yd === 0 ? g1Fnc(4, 96, 78, 13) : yd === 1 ? g1Reed(10, 80, 26) + g1Reed(90, 82, 22) : yd === 2 ? g1F("M4 76L18 52L30 76Z", "#dbe9f8") + g1F("M70 74L84 46L98 74Z", "#dbe9f8") + g1F("M18 52L22 62L14 66Z", "#fff") : yd === 3 ? g1Pine(12, 80, .42) + g1Pine(90, 78, .5) : g1R(8, 30, 22, 26, "#bfe6fb", 3, 2) + g1S("M19 30v26M8 43h22", "#2b2350", 1.4) + g1E(78, 86, 20, 5, "#e8433f", 1.6))
    + (young && yd < 3 && k !== "sheep" ? g1At(G1_ZOO[G1_ANIMALS[k][2]](), 50, 92, .84) : G1_ZOO[young ? G1_ANIMALS[k][2] : k]()), "0 0 100 100"); };
const g1An = (k, young, p) => `<span class="g1an" data-p="${p}">${g1Animal(k, young)}<b>${G1_ANIMALS[k][young ? 1 : 0]}</b></span>`;
const g1Family = k => `<div class="g1cards">${g1An(k, false, 0)}${g1An(k, true, 1)}</div>`;
const G1_ALIKE = {
  hen: ["How is the chick like its mother?", "It has a beak and two legs", ["It is white", "It has a red comb"], "Yes! Both have a beak and two legs. The chick is yellow and fluffy."],
  duck: ["How is the duckling like its mother?", "It has a flat bill", ["It is brown", "It is the same size"], "Yes! Both have a flat bill. The duckling is small and yellow."],
  sheep: ["The lamb is smaller. What is the same?", "Both have wool", ["Both are the same size", "Both have a dark face"], "Yes! The lamb and the sheep both have wool."],
  penguin: ["How is the penguin chick different?", "It is gray and fluffy", ["It has a beak", "It has two feet"], "Yes! The chick is gray and fluffy. Later it will be black and white."],
  deer: ["How is the fawn different from its mother?", "It has white spots", ["It has four legs", "It has two ears"], "Yes! A fawn has white spots. They fade as it grows up."],
  cat: ["What will the kitten grow up to be?", "A cat, like its parents", ["A duck", "A sheep"], "Yes! A baby grows up to be the same kind of animal as its parents."]
};
const G1_CARE = {
  hen: ["The chicks are cold. What does the hen do?", "She tucks them under her wings", ["She flies away", "She goes to sleep"], "Yes! A hen keeps her chicks warm under her wings."],
  duck: ["Ducklings follow their mother in a line. Why?", "To stay close and safe", ["To race her", "To hide from her"], "Yes! Staying close to their mother keeps ducklings safe."],
  sheep: ["The lamb calls, \"Baa!\" Why?", "To tell its mother it needs her", ["To scare the sheep", "To fall asleep"], "Yes! A lamb calls, and its mother comes to feed it."],
  penguin: ["Ice is very cold. How does a penguin keep its chick warm?", "The chick sits on its parent's feet", ["The chick swims far away", "The chick digs in the sand"], "Yes! A penguin chick stays warm on its parent's feet."],
  deer: ["The deer goes to find food. What does the fawn do?", "It lies still and hides", ["It runs and calls loudly", "It climbs a tree"], "Yes! A fawn lies still in the grass, where it is hard to see."],
  cat: ["How does a mother cat feed her new kittens?", "They drink her milk", ["She gives them grass", "They find food alone"], "Yes! New kittens drink their mother's milk."]
};
const g1BabyRounds = lv => () => {
  const keys = shuffle(Object.keys(G1_ANIMALS));
  if (lv === 1) return [0, 3].map(i => g1Match(keys.slice(i, i + 3).map((k, p) => [g1An(k, false, p), g1An(k, true, p)]), "Tap a parent. Then tap its baby.")).concat(
    keys.slice(0, 3).map(k => g1Q(`<div class="g1cards">${g1An(k, true, 0)}</div>`, `Who is this baby's parent?`, G1_ANIMALS[k][0], keys.filter(x => x !== k).slice(0, 2).map(x => G1_ANIMALS[x][0]), `Yes! A ${G1_ANIMALS[k][0]} is the parent of a ${G1_ANIMALS[k][1]}.`, "Look at its shape. Try another one.")));
  const src = lv === 2 ? G1_ALIKE : G1_CARE;
  return keys.slice(0, 5).map(k => g1Q(g1Family(k), src[k][0], src[k][1], src[k][2], src[k][3], lv === 2 ? "Look at both pictures. Try another one." : "Think about what keeps the baby safe. Try another one."));
};
const G1_BABY_WHY = {
  1: ["Baby animals look a lot like their parents, so we can match them. Many babies have their own names, like chick, lamb and kitten.", "Look at a picture of you as a baby. How are you the same now? How are you different?"],
  2: ["A baby animal is like its parents, but not exactly the same. It may be smaller, fluffier or a different color. It grows up to be the same kind of animal.", "Look at pictures of animal families. Tell one way the baby is like its parent and one way it is different."],
  3: ["Baby animals need help to live. Parents feed them, keep them warm and keep them safe. Babies help too, by calling out and staying close.", "Watch birds, ducks or pets with a grown-up. What do the parents do for their babies?"]
};

/* =====================================================================
   7. FOUR SEASONS
   ===================================================================== */
const G1_SEASONS = ["spring", "summer", "fall", "winter"];
const G1_SKY4 = [["#7fcbf5", "#d9f3ff"], ["#3792e6", "#bfe7fb"], ["#f3a55f", "#ffe9c6"], ["#a9b8d2", "#edf1f8"]];
const G1_LAND4 = [["#c4ecaa", "#aee28a", "#97d670", "#72bd53"], ["#84cd66", "#66bb4f", "#58af43", "#3d9237"], ["#ecd08e", "#e2bd6c", "#d6a956", "#b88540"], ["#e3eaf5", "#f2f5fb", "#ffffff", "#d9e3f1"]];
const G1_CLOUD4 = ["#d6e8f6", "#d6e8f6", "#ffd9b0", "#c3cede"];
const g1Flake = (x, y, r = 3) => `<path d="M${x - r} ${y}H${x + r}M${g1N(x - r * .5)} ${g1N(y - r * .87)}L${g1N(x + r * .5)} ${g1N(y + r * .87)}M${g1N(x + r * .5)} ${g1N(y - r * .87)}L${g1N(x - r * .5)} ${g1N(y + r * .87)}" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`;
const g1LeafBit = (x, y, col, rot = 0, s = 1) => g1Grp(`translate(${x} ${y}) rotate(${rot}) scale(${s})`, g1P("M-6 0Q0 -6 6 0Q0 6 -6 0Z", col, 1.4) + g1S("M-4 0H5", "#2b2350", .8));
function g1SeasonBack(k, y = 146, sun = true) {
  return g1Fill(G1_SKY4[k], 0, 0, 320, y + 6) + (k === 1 && sun ? g1Sun(56, 44, 16) : "")
    + (k === 3 ? g1Cl(70, 34, .9, .9, G1_CLOUD4[3]) + g1Cl(206, 24, .8, .9, G1_CLOUD4[3]) + g1Cl(282, 52, .6, .85, G1_CLOUD4[3]) : k === 1 ? g1Cl(246, 34, .5, .95) : g1Cl(58, 36, .6, 1, G1_CLOUD4[k]) + g1Cl(256, 28, .5, .95, G1_CLOUD4[k]))
    + g1Land(y, ...G1_LAND4[k]);
}
function g1SeasonPic(k, bare) {
  const fl = ["#f77fb0", "#ffd21f", "#8f6fe0", "#fff", "#ff8c32"];
  const bits = k === 0 ? [[60, 160], [250, 164], [96, 172], [214, 174], [118, 158], [290, 158], [24, 170]].map((p, i) => g1Bloom(p[0], p[1], fl[i % 4], 3.6, 8)).join("") + [[140, 170], [200, 160], [36, 156]].map(p => g1Tuft(p[0], p[1], "#4c9c3f", .8)).join("") + g1At(G1_ZOO.butterfly(), 108, 112, .17) + g1At(G1_ZOO.butterfly(), 226, 96, .14, true)
    : k === 1 ? [[40, 158], [96, 170], [130, 160], [206, 172], [236, 158], [294, 166]].map(p => g1Tuft(p[0], p[1], "#2c7a30", .95)).join("") + g1Bloom(70, 166, "#e8433f", 3.6, 8) + g1Bloom(262, 170, "#ffd21f", 3.6, 8) + g1Bloom(226, 162, "#fff", 3.2, 7) + g1At(G1_ZOO.butterfly(), 232, 118, .16)
    : k === 2 ? [[104, 108, "#ffd21f", 30], [226, 96, "#ee8420", -20], [212, 126, "#e8433f", 60], [122, 132, "#e8433f", -40], [92, 78, "#ee8420", 10]].map(p => g1LeafBit(p[0], p[1], p[2], p[3])).join("")
      + [[138, 152, "#e8433f", 10], [150, 155, "#ffd21f", -20], [172, 154, "#ee8420", 30], [184, 151, "#e8433f", -10], [162, 157, "#ee8420", 0], [70, 164, "#ffd21f", 40], [244, 166, "#e8433f", -30], [206, 172, "#ffd21f", 20], [110, 172, "#ee8420", -15], [280, 160, "#ee8420", 25]].map(p => g1LeafBit(p[0], p[1], p[2], p[3], 1.1)).join("") + [[36, 158], [296, 172]].map(p => g1Tuft(p[0], p[1], "#a8742e", .8)).join("")
    : g1F("M-4 160Q40 148 90 158Q60 164 -4 170Z", "#e4ecf7") + g1F("M210 166Q260 152 324 162V172Q260 164 210 166Z", "#e4ecf7") + [[40, 30], [84, 62], [120, 24], [232, 40], [270, 80], [292, 22], [60, 100], [250, 116], [196, 20], [100, 120], [222, 70], [20, 70], [304, 110]].map((p, i) => i % 3 ? g1O(p[0], p[1], 2.6, "#fff") : g1Flake(p[0], p[1], 4)).join("");
  return g1SeasonBack(k) + g1House(46, 147, .58, false, k === 3) + g1Pine(274, 149, .62, k === 3) + g1Pine(298, 151, .44, k === 3) + bits
    + (bare ? g1TreeArt(-1) + g1C(160, 70, 26, "#fff", 3, 'stroke-dasharray="6 5"') + g1T(160, 84, "?", 40) : g1TreeArt(k) + (k === 3 ? g1F("M128 152Q160 142 192 152Q160 156 128 152Z", "#fff") : ""));
}
const G1_TREE_LABEL = ["Tree with new leaves and pink blossoms", "Tree full of green leaves", "Tree with orange and red leaves", "Tree with bare branches"];
const G1_TREE_YES = ["Yes! In spring the tree grows new leaves and blossoms.", "Yes! In summer the tree is full of green leaves.", "Yes! In fall the leaves turn orange and red, and then they drop.", "Yes! In winter the branches are bare."];
const g1TreeOpts = () => G1_SEASONS.map((_, i) => [g1svg(g1SeasonPic(i), "84 36 152 124"), "", G1_TREE_LABEL[i]]);
const g1SeasonBins = ks => ks.map(k => [["🌷", "🍉", "🍂", "❄️"][k], g1Cap(G1_SEASONS[k])]);
const G1_WEAR = [["mittens", "Mittens.", 1, "Yes! Mittens keep hands warm in winter."], ["scarf", "A scarf.", 1, "Yes! A scarf keeps your neck warm in winter."], ["coat", "A thick coat.", 1, "Yes! A thick coat keeps you warm in winter."], ["sled", "A sled.", 1, "Yes! A sled slides on winter snow."],
  ["shorts", "Shorts.", 0, "Yes! Shorts keep you cool in summer."], ["sandals", "Sandals.", 0, "Yes! Sandals keep feet cool in summer."], ["sunhat", "A sun hat.", 0, "Yes! A sun hat gives you shade in summer."], ["icecream", "Ice cream.", 0, "Yes! Ice cream is a cool treat on a hot summer day."]];
const G1_SIGNS = [[["hatchling", "Baby birds hatch.", "Yes! Many baby animals are born in spring."], ["tulip", "Flowers start to bloom.", "Yes! Spring rain and sunshine wake up the flowers."]],
  [["icecream", "The days are hot.", "Yes! Summer is the hottest season."], ["shorts", "We wear shorts and sandals.", "Yes! Light clothes keep us cool in summer."]],
  [["leaves", "Leaves turn red and drop.", "Yes! In fall, leaves change color and drop."], ["squirrel", "Squirrels hide nuts.", "Yes! In fall, squirrels store food for winter."]],
  [["snowflake", "Snow may fall.", "Yes! Winter is the coldest season."], ["mittens", "We wear mittens.", "Yes! Mittens keep hands warm in winter."]]];
const G1_DAY = [12, 15, 12, 9], G1_PEAK = [56, 24, 56, 92];
const g1DayPic = s => { const k = s.k, p = G1_PEAK[k], w = (140 - p) * 1.15, d = G1_DAY[k] / 24 * 260;
  return `${g1SeasonBack(k, 140, false)}<path d="M${g1N(150 - w)} 140Q150 ${2 * p - 140} ${g1N(150 + w)} 140" fill="none" stroke="${k === 2 ? "#c8551a" : "#ee8420"}" stroke-width="4" stroke-dasharray="3 9" stroke-linecap="round"/>${g1Sun(150, p, 14)}${g1House(36, 141, .5, false, k === 3)}${g1TreeArt(k, 276, 143, .62)}
    ${g1R(30, 152, 260, 20, "#2b2f4a", 8)}${g1Spark(44, 162, 4)}${g1O(272, 158, 1.4, "#fff6c9")}${g1O(264, 166, 1.2, "#fff6c9")}${g1Spark(278, 165, 3)}${g1R(g1N(160 - d / 2), 152, g1N(d), 20, "#ffd21f", 8)}${g1T(160, 167, "day", 13)}${g1T(64, 166, "night", 11, "#fff")}`; };
const g1DayTry = (say, ok, hint, yes, good, bad, k0) => g1Try({ init: { k: k0 }, draw: g1DayPic, instant: true,
  groups: [{ key: "k", opts: g1SeasonBins([0, 1, 2, 3]).map((b, i) => [g1W(b[0], b[1]), b[1], i]) }], say, check: s => ok(s.k) ? true : hint, yes, good: { k: good }, bad: { k: bad } });
const g1SeasonRounds = lv => () => {
  const pick2 = (list, n) => sample(list, n);
  if (lv === 1) return [...shuffle([0, 1, 2, 3]).map(k => g1Ask({ pic: g1svg(g1SeasonPic(k, true)), picYes: g1svg(g1SeasonPic(k)), say: `It is ${G1_SEASONS[k]}. Which tree fits?`, keep: true,
    opts: g1TreeOpts().map((o, i) => g1Opt(o, i === k)), yes: G1_TREE_YES[k], hint: `Look again. What does a tree look like in ${G1_SEASONS[k]}?` })),
    ...shuffle([...pick2(G1_WEAR.filter(x => x[2]), 2), ...pick2(G1_WEAR.filter(x => !x[2]), 2)]).map(it => g1Sort(g1Card(it[0]), `${it[1]} Summer or winter?`, g1SeasonBins([1, 3]), it[2], it[3], "Try the other one."))];
  if (lv === 2) return [
    ...sample([0, 1, 2, 3], 3).map(k => { const a = G1_SEASONS[k], b = G1_SEASONS[(k + 1) % 4], c = (k + 2) % 4;
      return g1Sort(`<div class="g1strip">${g1svg(g1SeasonPic(k))}${g1svg(g1SeasonPic((k + 1) % 4))}<span class="g1what">?</span></div>`, `${g1Cap(a)}, ${b}, ... What comes next?`, g1SeasonBins([0, 1, 2, 3]), c, `Yes! ${g1Cap(G1_SEASONS[c])} comes after ${b}.`, "Say them in order: spring, summer, fall, winter. Then spring again."); }),
    g1Ask({ pic: g1svg(g1SeasonPic(1)), say: "The tree is full of green leaves. Which tree comes next?", keep: true, opts: g1TreeOpts().map((o, i) => g1Opt(o, i === 2)), yes: "Yes! After summer comes fall. The leaves turn orange and red.", hint: "Summer comes first. Which season is next?" }),
    ...shuffle([0, 1, 2, 3]).map(k => { const it = pick(G1_SIGNS[k]); return g1Sort(g1Card(it[0]), `${it[1]} Which season is it?`, g1SeasonBins([0, 1, 2, 3]), k, it[2], "Try another season."); })];
  return [
    g1DayTry("Tap each season and watch the sun. Find the longest day.", k => k === 1, "Look at the yellow bar. Another season has a longer day.", "Yes! In summer the sun is up for a long time. The days are long.", 1, 3, 0),
    g1DayTry("Now find the season with the shortest day.", k => k === 3, "Look at the yellow bar. Another season has a shorter day.", "Yes! In winter the sun sets early. The days are short.", 3, 1, 1),
    g1DayTry("Find a season when day and night are about the same.", k => k === 0 || k === 2, "Look for a yellow bar that fills about half.", "Yes! In spring and in fall, day and night are about the same.", 2, 1, 3),
    g1Q(g1svg(g1DayPic({ k: 3 })), "It is winter. When does it get dark?", "Early", ["Late", "It never gets dark"], "Yes! Winter days are short, so it gets dark early."),
    g1Q(g1svg(g1DayPic({ k: 0 })), "Winter is over. What happens to the days in spring?", "They get longer", ["They get shorter", "They stay the same"], "Yes! After winter, the days get longer and longer until summer."),
    g1Q(g1svg(g1DayPic({ k: 1 })), "Why can you play outside late in summer?", "The sun sets late", ["The sun sets early", "The moon is brighter"], "Yes! In summer the sun stays up late.")];
};
const G1_SEASON_WHY = {
  1: ["A year has four seasons: spring, summer, fall and winter. The weather changes, and so do the trees and the clothes we wear.", "Look out of a window. What season is it now? Draw a tree the way it looks today."],
  2: ["The seasons always come in the same order: spring, summer, fall, winter. Then spring comes again. It is a pattern that repeats every year.", "Make four drawings of the same tree, one for each season, and put them in order."],
  3: ["In summer the sun is up for a long time, so days are long. In winter the sun sets early, so days are short. In spring and fall, day and night are about the same.", "Notice if it is light or dark at dinner time tonight. Check again in a different season."]
};

/* =====================================================================
   8. ANIMAL HOMES
   ===================================================================== */
const g1EG = (x, y, rx, ry, cols, sw = 3) => { const [d, u] = g1Grad(cols); return `<defs>${d}</defs><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${u}" stroke="#2b2350" stroke-width="${sw}"/>`; };
const g1Reed = (x, y, h = 40) => g1S(`M${x} ${y}V${y - h}`, "#2f8a43", 3) + g1S(`M${x} ${y}Q${x + 10} ${y - h * .5} ${x + 14} ${y - h * .8}M${x} ${y}Q${x - 8} ${y - h * .4} ${x - 12} ${y - h * .6}`, "#4fae58", 2.4) + g1R(x - 3.500, y - h - 4, 7, 17, "#8a5a2b", 3.500, 2.2) + g1S(`M${x - 1} ${y - h - 1}v9`, "#b98452", 1.4);
const g1Pad = (x, y, s = 1) => g1Grp(`translate(${x} ${y}) scale(${s})`, g1P("M0 0L16 -4A16 9 0 1 0 12 6Z", "#43b05c", 2.2) + g1S("M0 0L-12 -3M0 0L-8 6M0 0L4 -8", "#2f8a43", 1.4) + g1F("M-12 -4Q-6 -8 2 -8Q-6 -6 -9 -1Z", "#74cc7e"));
const g1Lily = (x, y) => [-40, 0, 40].map(a => g1P("M0 0Q-5 -8 0 -14Q5 -8 0 0Z", "#ffd3e2", 1.5, `transform="translate(${x} ${y}) rotate(${a})"`)).join("") + g1O(x, y - 3, 2, "#ffd21f");
const g1Bubble = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" fill-opacity=".14" stroke="#d9f1ff" stroke-width="1.6"/>` + g1O(g1N(x - r * .3), g1N(y - r * .3), g1N(r * .22), "#fff");
const g1Mushroom = (x, y) => g1R(x - 2.500, y - 8, 5, 9, "#f6ecd6", 2, 1.8) + g1P(`M${x - 9} ${y - 7}Q${x} ${y - 20} ${x + 9} ${y - 7}Z`, "#b9793f", 2) + g1F(`M${x - 5} ${y - 10}Q${x - 2} ${y - 15} ${x + 2} ${y - 15}Q${x - 2} ${y - 13} ${x - 3} ${y - 9}Z`, "#d9a066");
const G1_HOMES = {
  forest: ["forest", `${g1Fill(["#8fd0f3", "#e2f5e2"], 0, 0, 320, 122)}${g1Cl(70, 26, .5, .95)}${g1Cl(236, 18, .42, .9)}
    ${range(0, 17).map(i => g1F(`M${i * 20 - 14} 120L${i * 20 - 2} ${64 + i * 37 % 22}L${i * 20 + 10} 120Z`, "#8cc7a3")).join("")}${range(0, 16).map(i => g1F(`M${i * 20 - 4} 122L${i * 20 + 9} ${78 + i * 53 % 20}L${i * 20 + 22} 122Z`, "#62ab80")).join("")}
    ${g1Fill(["#74c25a", "#3e8f40"], 0, 118, 320, 62)}<path d="M0 118H320" stroke="#2b2350" stroke-width="3"/>${[[150, 136, 44, 6], [228, 164, 36, 5], [70, 140, 26, 4]].map(p => `<ellipse cx="${p[0]}" cy="${p[1]}" rx="${p[2]}" ry="${p[3]}" fill="#b6e88c" opacity=".35"/>`).join("")}
    ${g1Pine(84, 124, .8)}${g1Pine(238, 124, .85)}${g1TreeArt(1, 126, 128, .72)}${g1TreeArt(1, 202, 127, .6)}${g1Pine(36, 134, 1.05)}${g1Pine(286, 136, 1.05)}
    ${g1Sh(66, 168, 38, 4)}${g1R(30, 150, 66, 17, "#8a5a2b", 8)}${g1F("M36 162H90Q94 162 95 158V164Q93 166 90 166H36Z", "#6d4526")}${g1S("M40 155H58M64 158H82", "#5f3c1a", 1.5)}${g1E(96, 158.500, 5.500, 8.500, "#e9bd84", 2.5)}${g1S("M96 155.500a2 3 0 1 0 .1 0", "#b98452", 1.2)}
    ${g1Mushroom(254, 170)}${g1Mushroom(266, 174)}${g1Tuft(18, 166)}${g1Tuft(122, 174)}${g1Tuft(214, 172)}${g1Tuft(302, 164)}${g1Bloom(232, 152, "#fff", 3, 6)}${g1Bloom(112, 152, "#8f6fe0", 3, 6)}`],
  pond: ["pond", `${g1Fill(["#8fd0f3", "#e6f7ff"], 0, 0, 320, 48)}${g1Cl(64, 20, .42, .95)}${g1Cl(250, 16, .36, .9)}${range(0, 9).map(i => g1O(i * 38 + 10, 44 - i * 31 % 8, 14, i % 2 ? "#62ab80" : "#7cbf8e")).join("")}
    ${g1Fill(["#a3dc7b", "#67b24e"], 0, 42, 320, 138)}<path d="M0 42H320" stroke="#2b2350" stroke-width="3"/>
    ${g1EG(160, 112, 124, 52, ["#7fd0f2", "#3f93e0"])}<ellipse cx="160" cy="108" rx="110" ry="40" fill="none" stroke="#bfe9fb" stroke-width="2" opacity=".6"/>${g1S("M84 96q10 -6 20 0M196 138q10 -6 20 0M222 92q8 -5 16 0M112 146q8 -5 16 0", "#fff", 2.6)}
    ${g1Pad(86, 126, 1)}${g1Pad(232, 112, 1.1)}${g1Lily(238, 110)}${g1Pad(206, 82, .7)}${g1Pad(118, 78, .6)}
    ${g1Reed(26, 140, 46)}${g1Reed(42, 128, 38)}${g1Reed(292, 136, 46)}${g1Reed(276, 122, 36)}${g1Reed(304, 150, 34)}${g1Rock(60, 164, .7)}${g1Rock(270, 168, .55)}
    ${g1Tuft(14, 170)}${g1Tuft(142, 176)}${g1Tuft(236, 174)}${g1Bloom(108, 174, "#ffd21f", 3, 6)}${g1Bloom(312, 172, "#fff", 3, 6)}`],
  desert: ["desert", `${g1Fill(["#6fbdf0", "#ffe6c0"], 0, 0, 320, 120)}${g1Sun(268, 36, 14)}${g1Cl(84, 24, .36, .8, "#ffe6c0")}
    ${g1P("M-6 120V88H28L34 70H80L86 92H124V120Z", "#dd9566", 2.5)}${g1F("M34 70H80L82 78H32Z", "#eeb086")}${g1S("M40 84H76M10 100H110M48 94H96", "#c0714a", 1.6)}${g1P("M196 120V96H224L229 82H282L288 100H326V120Z", "#d98a5a", 2.5)}${g1F("M229 82H282L284 89H227Z", "#eeb086")}${g1S("M236 96H278M206 108H316", "#c0714a", 1.6)}
    ${g1P("M-10 130Q70 100 150 124T330 110V190H-10Z", "#f0d08c", 2.5)}${g1S("M30 122Q70 108 110 118M190 124Q240 110 300 114", "#fbe6b6", 3)}${g1P("M-10 158Q90 136 190 156T330 148V190H-10Z", "#e3bb72", 2.5)}${g1S("M20 160Q80 146 140 156M220 162Q270 152 310 154M60 172Q110 164 160 170", "#c99c52", 1.8)}
    ${g1At(G1_ZOO.cactus(), 62, 150, .62)}${g1At(G1_ZOO.cactus(), 278, 136, .34)}${g1At(G1_ZOO.cactus(), 240, 132, .24, true)}${g1Rock(246, 164, .9)}${g1Rock(110, 170, .5)}
    ${g1S("M292 168l-6 -9M292 168l1 -11M292 168l7 -8M292 168l-10 -3M292 168l11 -3", "#a8742e", 1.8)}${g1S("M22 176l-5 -8M22 176l1 -9M22 176l6 -7", "#a8742e", 1.8)}`],
  ocean: ["ocean", `${g1Fill(["#8fdcf5", "#3f93e0", "#1f55a8"], 0, 0, 320, 180)}${g1F("M40 0L-10 180H50L96 0Z", "#fff", 'opacity=".09"')}${g1F("M150 0L130 180H186L196 0Z", "#fff", 'opacity=".08"')}${g1F("M250 0L262 180H330L296 0Z", "#fff", 'opacity=".08"')}
    ${g1F("M-10 0V8Q10 16 30 8T70 8T110 8T150 8T190 8T230 8T270 8T310 8T350 8V0Z", "#e6f8ff", 'opacity=".85"')}
    ${[[30, 60], [44, 66], [38, 74], [290, 46], [302, 54]].map(p => g1F(`M${p[0]} ${p[1]}q5 -4 10 0l4 -3v6l-4 -3q-5 4 -10 0Z`, "#1f55a8", 'opacity=".45"')).join("")}
    ${g1L("M54 162Q42 138 56 120Q68 102 56 84", "#43b05c", 4.5)}${g1L("M70 164Q80 146 70 130Q62 118 70 106", "#5fbf6a", 3.5)}${g1L("M274 160Q286 138 272 122Q262 108 272 92", "#43b05c", 4.5)}
    ${g1L("M232 164V140M232 150L220 136M232 146L244 130M220 136V126M244 130L250 120M244 130L238 122", "#f77fb0", 4)}${g1L("M102 166V148M102 156L92 144M102 152L112 140", "#ff8c32", 3.5)}
    ${g1P("M-10 160Q80 146 160 158T330 152V190H-10Z", "#edd494", 2.5)}${g1F("M-10 172Q80 160 160 170T330 166V190H-10Z", "#d9b96e")}${g1S("M30 164Q50 158 70 160M190 164Q220 158 250 158", "#f8ecc0", 2)}
    ${g1Star5(196, 170, 7, "#ff8c32")}${g1P("M132 174Q132 166 139 166Q146 166 146 174Z", "#ffd3e2", 1.6)}${g1S("M135 173v-4M139 173v-5M143 173v-4", "#e58aa6", 1)}${g1O(22, 170, 2, "#b8975a")}${g1O(290, 172, 2.4, "#b8975a")}${g1O(86, 176, 1.8, "#b8975a")}
    ${[[112, 80, 5], [120, 62, 3.5], [226, 96, 5], [236, 76, 3.5], [180, 50, 3], [70, 40, 2.5], [286, 110, 3]].map(b => g1Bubble(b[0], b[1], b[2])).join("")}`]
};
/* where each one sits in its home: [x, y, size, something drawn under it, something drawn over it] */
const G1_SPOT = {
  owl: [160, 135, .84, g1Sh(160, 160, 30, 4) + g1P("M138 160Q142 146 140 134H180Q178 146 182 160Z", "#8a5a2b") + g1E(160, 134, 20, 6, "#e9bd84", 2.5) + g1S("M152 134a8 2.5 0 1 0 .1 0", "#b98452", 1.2) + g1S("M148 144v10M170 142v12", "#5f3c1a", 1.5)],
  deer: [160, 166, 1.05], squirrel: [160, 166, .86], fox: [160, 166, .96], bear: [160, 166, 1.12],
  whale: [160, 150, 1.45], dolphin: [160, 142, 1.15], octopus: [160, 162, .92], crab: [160, 166, .8], reeffish: [156, 136, .9],
  frog: [160, 134, .76, g1Pad(160, 128, 2.4)], duck: [160, 130, .9, "", g1F("M120 122Q160 112 200 122Q200 134 160 134Q120 134 120 122Z", "#5fb0ea") + g1S("M126 122q8 -5 16 0M150 126q8 -5 16 0M176 122q8 -5 16 0", "#fff", 2.4)],
  beaver: [156, 128, .8, g1Sh(160, 132, 44, 6) + g1P("M118 132Q124 112 160 110Q196 112 202 132Z", "#8a5a2b") + g1S("M126 128L150 116M140 130L176 114M164 130L194 120M132 122L160 126M170 122L196 128", "#c48f51", 2.6) + g1S("M128 124L146 120M178 118L190 124", "#5f3c1a", 1.5)],
  camel: [166, 162, 1.16], lizard: [164, 166, 1], cactus: [160, 164, 1.05]
};
const g1HomePic = (h, key) => { const p = key && G1_SPOT[key]; return g1svg(G1_HOMES[h][1] + (p ? (p[3] || "") + g1At(G1_ZOO[key](), p[0], p[1], p[2]) + (p[4] || "") : "")); };
const g1HomeBins = hs => hs.map(h => [g1svg(G1_HOMES[h][1]), g1Cap(h)]);
const G1_LIVES = [["owl", "owl", "forest"], ["deer", "deer", "forest"], ["squirrel", "squirrel", "forest"], ["fox", "fox", "forest"], ["bear", "bear", "forest"],
  ["whale", "whale", "ocean"], ["dolphin", "dolphin", "ocean"], ["octopus", "octopus", "ocean"], ["crab", "crab", "ocean"], ["reeffish", "reef fish", "ocean"],
  ["frog", "frog", "pond"], ["duck", "duck", "pond"], ["beaver", "beaver", "pond"], ["camel", "camel", "desert"], ["lizard", "desert lizard", "desert"], ["cactus", "cactus", "desert"]];
const g1HomeSort = (it, hs) => g1Sort(g1Card(it[0], it[1]), `Where does the ${it[1]} ${it[1] === "cactus" ? "grow" : "live"}?`, g1HomeBins(hs), hs.indexOf(it[2]), `Yes! The ${it[1]} ${it[1] === "cactus" ? "grows" : "lives"} in the ${it[2]}.`, hs.length > 2 ? "Try another home." : "Try the other home.", g1HomePic(it[2], it[0]));
const g1HomeRounds = lv => () => {
  const from = h => G1_LIVES.filter(x => x[2] === h);
  if (lv === 1) return shuffle([...sample(from("forest"), 3), ...sample(from("ocean"), 3)]).map(it => g1HomeSort(it, ["forest", "ocean"]));
  const all = ["forest", "pond", "desert", "ocean"];
  if (lv === 2) return shuffle(all.flatMap(h => sample(from(h), 2))).map(it => g1HomeSort(it, all));
  return shuffle([
    g1Sort(g1Card("frog", "frog"), "A frog must keep its skin wet. Which home gives it water?", g1HomeBins(all), 1, "Yes! The pond gives a frog water, and bugs to eat.", "Which home has fresh water?", g1HomePic("pond", "frog")),
    g1Sort(g1Card("camel", "camel"), "A camel can go many days with no drink. Which home fits it?", g1HomeBins(all), 2, "Yes! A camel can live in the dry desert.", "Which home is very dry?", g1HomePic("desert", "camel")),
    g1Sort(g1Card("octopus", "octopus"), "An octopus needs deep, salty water. Which home is that?", g1HomeBins(all), 3, "Yes! The ocean is deep and salty.", "Which home is the biggest water of all?", g1HomePic("ocean", "octopus")),
    g1Q(g1HomePic("forest", "squirrel"), "What does the forest give a squirrel?", "Nuts to eat and trees to climb", ["Salt water to swim in", "Hot sand to dig in"], "Yes! The forest gives the squirrel food and a safe place."),
    g1Q(g1HomePic("forest", "owl"), "What does a tree give an owl?", "A safe place to nest", ["A place to swim", "Sand to dig in"], "Yes! An owl nests in a tree, safe and high up."),
    g1Q(g1HomePic("desert", "cactus"), "A cactus keeps water in its thick stem. Why does that help?", "It hardly ever rains in the desert", ["The desert is very wet", "The desert is dark"], "Yes! The cactus saves water for the long dry days."),
    g1Q(g1HomePic("pond", "duck"), "What does a pond give a duck?", "Water to swim in and plants to eat", ["Tall trees to climb", "Dry sand to hide in"], "Yes! The pond gives the duck water and food.")]).slice(0, 6);
};
const G1_HOME_WHY = {
  1: ["Animals live where they can find what they need. Forest animals find food and shelter among the trees. Ocean animals need salt water to live.", "Look for animal homes near you: a bird nest, a spider web, an ant hill. Look, but do not touch."],
  2: ["The forest, the pond, the desert and the ocean are four kinds of homes. Each animal's body fits the place where it lives.", "Pick one animal. Draw it in its home with the food it eats."],
  3: ["A home gives an animal what it needs: food, water, air and a safe place to rest. If a home cannot give those things, the animal cannot live there.", "Put out a shallow dish of water for birds and watch who visits."]
};

/* =====================================================================
   9. NEEDS AND WANTS
   ===================================================================== */
const G1_NEEDS = [["glass", "clean water", 0, "Yes! Your body needs water every day."], ["food", "healthy food", 0, "Yes! Food helps you grow and gives you energy."], ["home", "a home", 0, "Yes! A home keeps you safe, warm and dry."], ["coat", "warm clothes", 0, "Yes! Clothes keep your body warm and safe."], ["bed", "sleep", 0, "Yes! Your body needs sleep to grow and rest."], ["air", "air to breathe", 0, "Yes! People, animals and plants all need air."],
  ["teddy", "a new toy", 1, "Yes! A toy is fun, but you can live without it."], ["candy", "candy", 1, "Yes! Candy is a treat. Your body does not need it."], ["balloon", "a balloon", 1, "Yes! A balloon is fun, but you do not need it."], ["kite", "a kite", 1, "Yes! A kite is fun to have. It is a want."], ["icecream", "ice cream", 1, "Yes! Ice cream is a treat. It is a want."], ["yoyo", "a yo-yo", 1, "Yes! A yo-yo is a toy. It is a want."]];
const G1_NEEDPAIR = [[["sandwich", "a sandwich"], ["cupcake", "a cupcake"], "Yes! A sandwich is food that helps you grow. A cupcake is a treat."], [["coat", "a winter coat"], ["kite", "a kite"], "Yes! A coat keeps you warm. A kite is for fun."],
  [["glass", "water"], ["fizzy", "a fizzy drink"], "Yes! Your body needs water. A fizzy drink is a treat."], [["bed", "a bed"], ["teddy", "a toy bear"], "Yes! You need a place to sleep. A toy bear is nice to have."],
  [["shoes", "shoes"], ["balloon", "a balloon"], "Yes! Shoes keep your feet safe. A balloon is for fun."], [["apple", "an apple"], ["candy", "candy"], "Yes! An apple is healthy food. Candy is a treat."]];
const g1NeedRounds = lv => () => {
  const bins = [["❤️", "Need"], ["⭐", "Want"]];
  if (lv === 1) return shuffle([...sample(G1_NEEDS.filter(x => !x[2]), 3), ...sample(G1_NEEDS.filter(x => x[2]), 3)]).map(it => g1Sort(g1Card(it[0], it[1]), `${g1Cap(it[1])}. Is it a need or a want?`, bins, it[2], it[3], "Try the other one. A need is something you must have to live."));
  if (lv === 2) return sample(G1_NEEDPAIR, 5).map(p => { const flip = Math.random() < .5, two = flip ? [p[1], p[0]] : [p[0], p[1]];
    return g1Ask({ pic: g1Cards(two), say: "Which one is the need?", keep: true, opts: two.map(c => g1Opt([c[0], g1Cap(c[1])], c === p[0])), yes: p[2], hint: "That one is nice to have. Which one do you need to stay healthy and safe?" }); });
  return shuffle([
    g1Q(g1Cards([["shoes", "shoes"], ["teddy", "a toy"], ["candy", "candy"]]), "Your shoes have holes. You can buy one thing. What do you pick first?", "New shoes", ["A toy", "Candy"], "Yes! Take care of a need first. Wants can wait."),
    g1Q(g1Card("puppy", "a puppy"), "What does a puppy need to live?", "Food, water and a safe home", ["A ball, a bow and a bell", "Candy and cake"], "Yes! A pet has needs too: food, water, air and a safe place."),
    g1Q(g1Card("puppy", "a puppy"), "Which one is a want for a puppy?", "A squeaky toy", ["Fresh water", "Dog food"], "Yes! A squeaky toy is fun, but a puppy can live without it."),
    g1Q(g1Card("potplant", "a plant"), "What does a plant need to live?", "Water, light and air", ["A toy and a hat", "Milk and bread"], "Yes! Plants need water, light and air to grow."),
    g1Q(g1Cards([["food", "food"], ["glass", "water"], ["home", "a home"]]), "Who needs food, water and a home?", "All people", ["Only children", "Only grown-ups"], "Yes! All people have the same needs."),
    g1Q(g1Cards([["heart", "needs"], ["star", "wants"]]), "Why do we take care of needs first?", "We must have them to live and be safe", ["They are more fun", "They are bigger"], "Yes! Needs come first. Then we can choose a want.")]).slice(0, 5);
};
const G1_NEED_WHY = {
  1: ["A need is something you must have to live and stay healthy, like food, water, air, sleep and a home. A want is nice to have, but you can live without it.", "Look in a shopping bag at home. Sort what is inside: needs on one side, wants on the other."],
  2: ["Some things look alike. A sandwich and a cupcake are both food, but only one helps you grow strong. Needs keep you healthy and safe.", "At the store, help find three needs on the list before choosing one want."],
  3: ["People take care of needs first. Then they choose wants with what is left. Pets and plants have needs too: food, water, air and a safe place.", "Help care for a plant or a pet this week. Tell what it needs each day."]
};

/* =====================================================================
   10. MAP MAKER
   ===================================================================== */
const G1_PLACES = {
  pond: ["pond", (x, y) => g1E(x, y + 5, 26, 14, "#4aa3ec") + `<ellipse cx="${x - 2}" cy="${y + 3}" rx="19" ry="8" fill="#7fc4f2"/>` + g1S(`M${x - 12} ${y + 2}q6 -4 12 0M${x + 2} ${y + 10}q5 -3 10 0`, "#fff", 2.2) + g1S(`M${x + 22} ${y + 6}V${y - 10}M${x + 27} ${y + 8}V${y - 4}`, "#2f8a43", 2.4) + g1R(x + 20, y - 15, 4, 9, "#8a5a2b", 2, 1.6) + g1R(x + 25, y - 9, 4, 8, "#8a5a2b", 2, 1.6)],
  barn: ["barn", (x, y) => g1Barn(x, y + 19, .62)],
  forest: ["forest", (x, y) => g1Pine(x - 15, y + 18, .46) + g1Pine(x + 14, y + 18, .46) + g1Pine(x, y + 21, .56)],
  hill: ["hill", (x, y) => g1Sh(x, y + 19, 28, 3) + g1P(`M${x - 28} ${y + 18}Q${x} ${y - 36} ${x + 28} ${y + 18}Z`, "#b98a4e") + g1F(`M${x + 4} ${y - 4}Q${x + 18} ${y + 6} ${x + 25} ${y + 16}H${x + 8}Q${x + 10} ${y + 4} ${x + 4} ${y - 4}Z`, "#99703a") + g1P(`M${x - 9.5} ${y - 5}Q${x} ${y - 21} ${x + 9.5} ${y - 5}Q${x + 5} ${y - 9} ${x} ${y - 4}Q${x - 5} ${y - 9} ${x - 9.5} ${y - 5}Z`, "#fff", 2.2) + g1S(`M${x - 16} ${y + 10}q5 -4 9 0M${x - 4} ${y + 6}q4 -3 8 0`, "#d9ae72", 1.8)],
  garden: ["garden", (x, y) => g1R(x - 26, y + 9, 52, 10, "#a9744a", 4, 2.2) + g1S(`M${x - 20} ${y + 14}h6M${x + 6} ${y + 15}h8`, "#7a4d2a", 1.6) + [-16, 0, 16].map((d, i) => g1S(`M${x + d} ${y + 12}V${y}`, "#2f8a43", 3) + g1P(`M${x + d} ${y + 7}q6 -5 8 1q-5 3 -8 -1Z`, "#43b05c", 1.4) + [0, 72, 144, 216, 288].map(a => g1C(g1N(x + d + 5 * Math.cos(a * Math.PI / 180)), g1N(y - 5 + 5 * Math.sin(a * Math.PI / 180)), 3.6, ["#f77fb0", "#ffd21f", "#8f6fe0"][i], 1.5)).join("") + g1C(x + d, y - 5, 2.6, i === 1 ? "#ee8420" : "#ffd21f", 1.3)).join("")],
  house: ["house", (x, y) => g1House(x, y + 19, .62)]
};
const g1MapXY = i => [8 + (i % 3) * 76, 6 + (i / 3 | 0) * 56];
/* layout: nine cells, each a place key or null */
function g1Map(layout) {
  const art = `${g1Fill(["#fff8e6", "#f6e6c2"], 0, 0, 320, 180)}${g1S("M244 150q10 -6 20 0t20 0t20 0M244 160q10 -6 20 0t20 0t20 0", "#e3cf9f", 2)}${g1R(8, 6, 228, 168, "#bfe6a4", 10, 4)}${g1F("M12 130Q120 116 232 132V164Q232 170 226 170H18Q12 170 12 164Z", "#aadb8c")}
    ${[[22, 20], [60, 48], [100, 14], [140, 50], [178, 20], [218, 46], [30, 76], [66, 104], [106, 70], [142, 106], [182, 74], [222, 102], [22, 132], [62, 160], [104, 128], [140, 162], [184, 130], [220, 158]].map(p => g1Tuft(p[0], p[1], "#7cc55c", .6)).join("")}
    <path d="M84 8V172M160 8V172M10 62H234M10 118H234" stroke="#fff" stroke-width="3" stroke-dasharray="6 6"/>
    ${layout.map((k, i) => { const [x, y] = g1MapXY(i); return k ? G1_PLACES[k][1](x + 38, y + 30) : ""; }).join("")}
    <g transform="translate(280 64)">${g1C(0, 0, 17, "#fff6e0")}${[45, 135, 225, 315].map(a => g1P("M0 -15L3 0H-3Z", "#c9cddb", 1.4, `transform="rotate(${a})"`)).join("")}${g1P("M0 -23L5.5 0H-5.5Z", "#e8433f", 2.5)}${g1F("M0 -20L0 -2L4 -2Z", "#b92c24")}${g1P("M0 23L5.5 0H-5.5Z", "#fff", 2.5)}${g1P("M-23 0L0 -5.5V5.5Z", "#fff", 2.5)}${g1P("M23 0L0 -5.5V5.5Z", "#fff", 2.5)}${g1F("M0 2L0 20L-4 2Z", "#d5d9e0")}${g1C(0, 0, 3, "#ffd21f", 1.8)}</g>
    ${g1T(280, 36, "N", 17)}${g1T(280, 105, "S", 17)}${g1T(248, 70, "W", 17)}${g1T(312, 70, "E", 17)}`;
  const zones = {};
  layout.forEach((k, i) => { const [x, y] = g1MapXY(i); zones[i] = [[x, y, 76, 56], k ? "the " + G1_PLACES[k][0] : "the grass"]; });
  const key = `<div class="g1key">${layout.filter(Boolean).sort().map(k => `<span>${g1svg(G1_PLACES[k][1](0, 0), "-32 -28 64 52")}${G1_PLACES[k][0]}</span>`).join("")}</div>`;
  return { art, zones, key, at: k => layout.indexOf(k) };
}
const G1_WAYS = [["north", 0, -1], ["east", 1, 0], ["south", 0, 1], ["west", -1, 0]];
const g1MapRounds = lv => () => {
  const names = shuffle(Object.keys(G1_PLACES)), the = k => "the " + G1_PLACES[k][0];
  if (lv === 1) {
    const cells = sample(range(0, 8), 5), layout = range(0, 8).map(i => cells.includes(i) ? names[cells.indexOf(i)] : null), m = g1Map(layout);
    return sample(names.slice(0, 5), 4).map(k => g1Find(m.art, m.zones, m.at(k), `Find ${the(k)}. Use the key. Tap it on the map.`, `Yes! That picture stands for ${the(k)}.`, m.key));
  }
  if (lv === 2) {
    const layout = range(0, 8).map(i => i % 2 || i === 4 ? names[[1, 3, 4, 5, 7].indexOf(i)] : null), m = g1Map(layout), mid = layout[4];
    return shuffle(G1_WAYS).map(w => { const i = 4 + w[1] + w[2] * 3;
      return g1Find(m.art, m.zones, i, `What is ${w[0]} of ${the(mid)}? Tap it.`, `Yes! ${g1Cap(the(layout[i]))} is ${w[0]} of ${the(mid)}.`, m.key); });
  }
  const cells = sample(range(0, 8), 6), layout = range(0, 8).map(i => cells.includes(i) ? names[cells.indexOf(i)] : null), m = g1Map(layout);
  const pairs = shuffle(cells.flatMap(a => cells.filter(b => b !== a).map(b => [a, b, b % 3 - a % 3, (b / 3 | 0) - (a / 3 | 0)])));
  const lined = pairs.filter(p => !p[2] !== !p[3]).slice(0, 2), bent = pairs.filter(p => p[2] && p[3] && !lined.some(l => l[1] === p[1])).slice(0, 2);
  const steps = n => `${Math.abs(n)} ${Math.abs(n) === 1 ? "step" : "steps"}`;
  return [
    ...lined.map(([a, b, dx, dy]) => { const way = G1_WAYS.findIndex(w => w[1] === Math.sign(dx) && w[2] === Math.sign(dy));
      return g1Sort(g1svg(m.art), `Go from ${the(layout[a])} to ${the(layout[b])}. Which way do you go?`, G1_WAYS.map(w => g1Cap(w[0])), way, `Yes! ${g1Cap(the(layout[b]))} is ${G1_WAYS[way][0]} of ${the(layout[a])}.`, "Look at the compass. N is north, E is east, S is south and W is west.", null, m.key); }),
    ...bent.map(([a, b, dx, dy]) => g1Find(m.art, m.zones, b, `Start at ${the(layout[a])}. Go ${steps(dx)} ${dx > 0 ? "east" : "west"} and ${steps(dy)} ${dy > 0 ? "south" : "north"}. Where are you?`, `Yes! You are at ${the(layout[b])}.`, m.key)),
    g1Q(g1svg(m.art), "On this map, which way is up?", "North", ["South", "East"], "Yes! On most maps, north is at the top.", null, null, m.key)];
};
const G1_MAP_WHY = {
  1: ["A map is a picture of a place from above. The key tells what each little picture stands for.", "Draw a map of your bedroom from above. Make a key for the bed, the door and the window."],
  2: ["A compass rose shows the four directions: north, east, south and west. On most maps, north is at the top.", "Ask a grown-up which way is north at your home. What do you see when you face north?"],
  3: ["With a key and a compass rose, you can tell someone how to get from one place to another, step by step.", "Hide a toy. Give a friend directions in steps: two steps forward, one step left. Can they find it?"]
};

/* =====================================================================
   The shelf: every activity on all three levels, easiest first.
   ===================================================================== */
const g1SciAct = (icon, name, rounds, why) => lv => A("sci", icon, name, g1Lab, { lv, rounds: rounds(lv), why: why[lv][0], home: why[lv][1] });
const G1_SCI_LIST = [
  g1SciAct("🛒", "Pushes and Pulls", g1PushRounds, G1_PUSH_WHY),
  g1SciAct("🔦", "Light and Shadows", g1LightRounds, G1_LIGHT_WHY),
  g1SciAct("🥁", "Sound Lab", g1SoundRounds, G1_SOUND_WHY),
  g1SciAct("🌙", "Sun, Moon and Stars", g1SunRounds, G1_SUN_WHY),
  g1SciAct("🌱", "Parts and Jobs", g1PartsRounds, G1_PARTS_WHY),
  g1SciAct("🐣", "Animal Babies", g1BabyRounds, G1_BABY_WHY),
  g1SciAct("🍂", "Four Seasons", g1SeasonRounds, G1_SEASON_WHY),
  g1SciAct("🦉", "Animal Homes", g1HomeRounds, G1_HOME_WHY),
  g1SciAct("⚖️", "Needs and Wants", g1NeedRounds, G1_NEED_WHY),
  g1SciAct("🗺️", "Map Maker", g1MapRounds, G1_MAP_WHY)
];
const G1_SCI = { 1: G1_SCI_LIST.map(f => f(1)), 2: G1_SCI_LIST.map(f => f(2)), 3: G1_SCI_LIST.map(f => f(3)) };

/* test hook: lets a test page play the current round by real clicks */
window.g1SciTestAuto = () => g1SciAuto;

return [G1_SCI, g1Pic];
})();
