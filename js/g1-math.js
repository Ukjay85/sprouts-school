"use strict";
/*g1-wrapped*/ const [G1_MATH] = (() => {

/* First-grade room (levels 1 to 3): the Math shelf.
   G1MQ makes the questions (plain data, no page needed, so it can be checked on its own).
   g1mV shows them. g1Math runs the rounds. */

const g1mInk = "#2b2350";
const g1mPal = ["#f2685f", "#ee8420", "#f4b41a", "#5fb04a", "#22b0a8", "#3f9be8", "#8f6fe0", "#f77fb0"];
const g1mGap = '<span class="g1m-gap">?</span>';
const g1mPad = m => String(m).padStart(2, "0");
const g1mTO = (t, o) => `${t} ${t === 1 ? "ten" : "tens"} and ${o} ${o === 1 ? "one" : "ones"}`;
const g1mTime = (h, m) => m === 0 ? `${h} o'clock` : m === 30 ? `half past ${h}` : m === 15 ? `quarter past ${h}` : `quarter to ${h % 12 + 1}`;

/* The right number plus near misses, smallest first. Always one right answer. */
function g1mOpts(ans, cands, n = 4, min = 0) {
  const s = [ans];
  shuffle(cands).forEach(c => { if (s.length < n && Number.isInteger(c) && c >= min && !s.includes(c)) s.push(c); });
  for (let d = 1; s.length < n; d++) [ans + d, ans - d].forEach(c => { if (s.length < n && c >= min && !s.includes(c)) s.push(c); });
  return s.sort((a, b) => a - b).map(v => ({ html: String(v), label: String(v), v, ok: v === ans }));
}

/* ---------- pictures ---------- */
/* Two ten-frames. Adding: a red counters, then b blue ones. Taking away: a counters with the last b crossed out. */
function g1mFrames(a, b, sub) {
  const n = sub ? a : a + b;
  let s = "";
  for (let f = 0; f < 2; f++) {
    const x0 = 4 + f * 124;
    s += `<rect x="${x0}" y="4" width="112" height="46" rx="6" fill="#fff" stroke="${g1mInk}" stroke-width="3"/><path d="M${x0} 27H${x0 + 112}${range(1, 4).map(i => `M${x0 + i * 22.4} 4V50`).join("")}" stroke="${g1mInk}" stroke-width="1.2" opacity=".4"/>`;
  }
  for (let i = 0; i < n; i++) {
    const k = i % 10, x = 4 + (i / 10 | 0) * 124 + (k % 5) * 22.4 + 11.2, y = 4 + (k / 5 | 0) * 23 + 11.5;
    const gone = sub && i >= a - b, col = !sub && i >= a ? "#3f9be8" : "#f2685f";
    s += gone ? `<g><circle cx="${x}" cy="${y}" r="8.4" fill="#e9e6f2" stroke="#b9b3cf" stroke-width="1.6"/><path d="M${x - 5.5} ${y - 5.5}L${x + 5.5} ${y + 5.5}M${x + 5.5} ${y - 5.5}L${x - 5.5} ${y + 5.5}" stroke="#8c84ad" stroke-width="2.4" stroke-linecap="round"/></g>`
      : `<g class="g1m-c"><circle cx="${x}" cy="${y}" r="8.6" fill="${col}" stroke="${g1mInk}" stroke-width="1.8"/><text x="${x}" y="${y + 3.6}" font-size="10" font-weight="800" text-anchor="middle" fill="#fff"></text></g>`;
  }
  return `<svg viewBox="0 0 244 54" role="img" aria-label="counters to count">${s}</svg>`;
}
/* A number line from 0 to 20 with hops drawn from one number to another. */
function g1mLine(from, to) {
  const X = i => 20 + i * 20;
  let s = `<rect x="0" y="-8" width="440" height="60" rx="10" fill="#fff"/><path d="M8 22H432" stroke="${g1mInk}" stroke-width="3" stroke-linecap="round"/>`;
  for (let i = 0; i <= 20; i++) s += `<path d="M${X(i)} 15V29" stroke="${g1mInk}" stroke-width="2.4"/><text x="${X(i)}" y="44" font-size="12" font-weight="700" text-anchor="middle" fill="${g1mInk}">${i}</text>`;
  if (from != null && to != null) { const d = to > from ? 1 : -1; for (let i = from; i !== to; i += d) s += `<path d="M${X(i)} 13Q${X(i) + d * 10} -5 ${X(i + d)} 13" fill="none" stroke="#f2685f" stroke-width="2.2" stroke-linecap="round"/>`; }
  if (from != null) s += `<circle cx="${X(from)}" cy="22" r="6.5" fill="#f2685f" stroke="${g1mInk}" stroke-width="2"/>`;
  if (to != null) s += `<circle cx="${X(to)}" cy="22" r="6.5" fill="#5fb04a" stroke="${g1mInk}" stroke-width="2"/>`;
  return `<svg viewBox="0 -8 440 60" role="img" aria-label="number line">${s}</svg>`;
}
/* Ten-bars and single beads. Gold is the first number, blue is what is added, crossed bars are taken away.
   Single beads stack in tens, so ten of them stand as tall as a bar. */
function g1mBeadPic(t1, o1, t2 = 0, o2 = 0, cut = 0, W = 0) {
  const C = [["#f4b41a", "#b67a00"], ["#3f9be8", "#1f5fa8"]];
  const bead = (x, y, c) => `<circle cx="${x}" cy="${y}" r="4.6" fill="${C[c][0]}" stroke="${C[c][1]}" stroke-width="1.2"/>`;
  let s = "", x = 9;
  for (let i = 0; i < t1 + t2; i++, x += 14) {
    const c = i < t1 ? 0 : 1, gone = i < t1 && i >= t1 - cut;
    s += `<g${gone ? ' opacity=".3"' : ""}><rect x="${x - 3}" y="4" width="6" height="100" rx="3" fill="${C[c][1]}"/>${range(0, 9).map(k => bead(x, 9 + k * 10, c)).join("")}</g>`;
    if (gone) s += `<path d="M${x - 5} 12L${x + 5} 96" stroke="#e8433f" stroke-width="2.6" stroke-linecap="round"/>`;
  }
  if (t1 + t2 && o1 + o2) x += 10;
  [...Array(o1).fill(0), ...Array(o2).fill(1)].forEach((c, i) => { s += bead(x + (i / 10 | 0) * 14, 99 - (i % 10) * 10, c); });
  x += Math.max(o1 + o2 ? 1 : 0, Math.ceil((o1 + o2) / 10)) * 14 - (o1 + o2 ? 5 : t1 + t2 ? 5 : -10);
  return `<svg viewBox="0 0 ${W || x} 108" role="img" aria-label="beads">${s}</svg>`;
}
function g1mHouse(a, b, c) {
  const t = (x, y, v) => `<text x="${x}" y="${y}" font-size="26" font-weight="800" text-anchor="middle" fill="${v === "?" ? "#e8433f" : g1mInk}">${v}</text>`;
  return `<svg viewBox="0 0 200 168" role="img" aria-label="number house"><path d="M100 8L190 78H10Z" fill="#f2685f" stroke="${g1mInk}" stroke-width="5" stroke-linejoin="round"/><rect x="28" y="78" width="144" height="82" fill="#fff3c4" stroke="${g1mInk}" stroke-width="5"/><circle cx="100" cy="51" r="21" fill="#fff" stroke="${g1mInk}" stroke-width="4"/>${t(100, 60, c)}<rect x="38" y="94" width="54" height="48" rx="6" fill="#cfe8fd" stroke="${g1mInk}" stroke-width="4"/>${t(65, 127, a)}<rect x="108" y="94" width="54" height="48" rx="6" fill="#cfe8fd" stroke="${g1mInk}" stroke-width="4"/>${t(135, 127, b)}</svg>`;
}
function g1mScale(L, R) {
  const pan = (x, v) => `<path d="M${x} 34L${x - 36} 96M${x} 34L${x + 36} 96" stroke="${g1mInk}" stroke-width="2.4"/><path d="M${x - 48} 96H${x + 48}Q${x + 42} 116 ${x} 116Q${x - 42} 116 ${x - 48} 96Z" fill="#ffd34d" stroke="${g1mInk}" stroke-width="4" stroke-linejoin="round"/><rect x="${x - 44}" y="56" width="88" height="36" rx="10" fill="#fff" stroke="${g1mInk}" stroke-width="3"/><text x="${x}" y="82" font-size="22" font-weight="800" text-anchor="middle" fill="${g1mInk}">${v}</text>`;
  return `<svg class="g1m-scale" viewBox="0 0 320 172" role="img" aria-label="balance scale"><path d="M160 34V154" stroke="${g1mInk}" stroke-width="8" stroke-linecap="round"/><path d="M112 160H208" stroke="${g1mInk}" stroke-width="12" stroke-linecap="round"/><g class="g1m-beam"><path d="M64 34H256" stroke="${g1mInk}" stroke-width="8" stroke-linecap="round"/>${pan(64, L)}${pan(256, R)}</g><circle cx="160" cy="34" r="9" fill="#f2685f" stroke="${g1mInk}" stroke-width="4"/></svg>`;
}
const g1mCoins = { quarter: [25, "#b8bcc4", 22.5], dime: [10, "#dfe2e8", 15.5], nickel: [5, "#c3c7cf", 19.5], penny: [1, "#c97a45", 17.5] };
const g1mCoin = k => { const [v, c, r] = g1mCoins[k]; return `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="${r}" fill="${c}" stroke="${g1mInk}" stroke-width="2.4"/><circle cx="24" cy="24" r="${r - 3.2}" fill="none" stroke="${g1mInk}" stroke-width=".8" opacity=".35"/><text x="24" y="${24 + r * .26}" font-size="${r * .7}" font-weight="800" text-anchor="middle" fill="${g1mInk}">${v}¢</text></svg>`; };

/* Things to measure, drawn L units long (one unit is 22 wide). */
function g1mStick(kind, x, y, L) {
  const st = `stroke="${g1mInk}" stroke-width="1.8" stroke-linejoin="round"`;
  if (kind === "pencil") return `<rect x="${x}" y="${y}" width="${L - 11}" height="14" fill="#ffd21f" ${st}/><path d="M${x + L - 11} ${y}L${x + L} ${y + 7}L${x + L - 11} ${y + 14}Z" fill="#f6c9a0" ${st}/><path d="M${x + L - 4} ${y + 4.5}L${x + L} ${y + 7}L${x + L - 4} ${y + 9.5}Z" fill="${g1mInk}"/><rect x="${x}" y="${y}" width="7" height="14" fill="#f77fb0" ${st}/>`;
  if (kind === "crayon") return `<rect x="${x}" y="${y}" width="${L - 9}" height="14" rx="2" fill="#e8433f" ${st}/><path d="M${x + L - 9} ${y + 2}L${x + L} ${y + 5}V${y + 9}L${x + L - 9} ${y + 12}Z" fill="#e8433f" ${st}/><rect x="${x + 8}" y="${y}" width="${Math.max(8, L - 30)}" height="14" fill="#fff" opacity=".45"/>`;
  return `<rect x="${x}" y="${y + 3}" width="${L - 20}" height="8" rx="4" fill="#91613c" ${st}/><rect x="${x + L - 22}" y="${y + 1}" width="8" height="12" fill="#b8bcc4" ${st}/><path d="M${x + L - 14} ${y + 1}Q${x + L - 4} ${y} ${x + L} ${y + 7}Q${x + L - 4} ${y + 14} ${x + L - 14} ${y + 13}Z" fill="#3f9be8" ${st}/>`;
}
/* rows: { kind, len, n: blocks under it, gap, off }. An optional ruler goes under one row. */
function g1mMeasure(rows, ruler) {
  let s = "", y = 6;
  rows.forEach(r => {
    s += g1mStick(r.kind, 12, y, r.len * 22);
    y += 20;
    if (r.n != null) { for (let j = 0; j < r.n; j++) s += `<rect x="${12 + (r.off || 0) * 22 + j * (22 + (r.gap || 0))}" y="${y}" width="22" height="18" rx="2" fill="${j % 2 ? "#3f9be8" : "#22b0a8"}" stroke="${g1mInk}" stroke-width="1.6"/>`; y += 26; }
  });
  if (ruler) { s += `<rect x="4" y="${y}" width="236" height="26" rx="3" fill="#ffe9a8" stroke="${g1mInk}" stroke-width="1.8"/>` + range(0, 10).map(i => `<path d="M${12 + i * 22} ${y}v8" stroke="${g1mInk}" stroke-width="1.6"/><text x="${12 + i * 22}" y="${y + 20}" font-size="10" font-weight="700" text-anchor="middle" fill="${g1mInk}">${i}</text>`).join(""); y += 30; }
  return `<svg viewBox="0 0 244 ${y + 2}" role="img" aria-label="measuring">${s}</svg>`;
}
/* A shape cut into d parts, equal or not, with n parts colored. */
function g1mPart(sh, d, eq, n = 0) {
  const st = `stroke="${g1mInk}" stroke-width="3" stroke-linejoin="round"`, F = i => i < n ? "#ff8c32" : "#fff";
  if (sh === "circle") {
    if (eq) return pie(n, d);
    const ch = x => { const dy = Math.sqrt(44 * 44 - (x - 50) * (x - 50)); return `<path d="M${x} ${(50 - dy).toFixed(1)}V${(50 + dy).toFixed(1)}" ${st}/>`; };
    return `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44" fill="#fff" ${st}/>${(d === 2 ? [28] : [20, 36, 68]).map(ch).join("")}</svg>`;
  }
  const [x0, y0, w, h] = sh === "square" ? [10, 10, 80, 80] : [4, 24, 92, 52];
  if (sh === "square" && eq && d === 4) return `<svg viewBox="0 0 100 100" aria-hidden="true">${range(0, 3).map(i => `<rect x="${x0 + i % 2 * 40}" y="${y0 + (i / 2 | 0) * 40}" width="40" height="40" fill="${F(i)}" ${st}/>`).join("")}</svg>`;
  const e = [0, ...(eq ? range(1, d - 1).map(k => k / d) : d === 2 ? [.3] : [.14, .36, .62]), 1];
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${range(0, d - 1).map(i => `<rect x="${(x0 + e[i] * w).toFixed(1)}" y="${y0}" width="${((e[i + 1] - e[i]) * w).toFixed(1)}" height="${h}" fill="${F(i)}" ${st}/>`).join("")}</svg>`;
}
/* Flat and solid pieces for "build with shapes". Each sits in a 30 by 30 box. */
const g1mPc = {
  sq: (x, y) => `<rect x="${x}" y="${y}" width="30" height="30"/>`,
  ci: (x, y) => `<circle cx="${x + 15}" cy="${y + 15}" r="15"/>`,
  hl: (x, y) => `<path d="M${x + 22} ${y}A15 15 0 0 0 ${x + 22} ${y + 30}Z"/>`,
  hr: (x, y) => `<path d="M${x + 8} ${y}A15 15 0 0 1 ${x + 8} ${y + 30}Z"/>`,
  hu: (x, y) => `<path d="M${x} ${y + 24}A15 15 0 0 1 ${x + 30} ${y + 24}Z"/>`,
  ta: (x, y) => `<path d="M${x} ${y}V${y + 30}H${x + 30}Z"/>`,
  tb: (x, y) => `<path d="M${x} ${y}H${x + 30}V${y + 30}Z"/>`,
  it: (x, y) => `<path d="M${x} ${y + 28}H${x + 30}L${x + 15} ${y + 4}Z"/>`,
  ql: (x, y) => `<path d="M${x + 30} ${y + 30}H${x}A30 30 0 0 1 ${x + 30} ${y}Z"/>`,
  qr: (x, y) => `<path d="M${x} ${y + 30}V${y}A30 30 0 0 1 ${x + 30} ${y + 30}Z"/>`,
  cube: (x, y) => `<g transform="translate(${x - 3} ${y - 2}) scale(.34)" stroke-width="5">${SOLID.cube}</g>`,
  sphere: (x, y) => `<g transform="translate(${x - 2} ${y - 2}) scale(.34)" stroke-width="5">${SOLID.sphere}</g>`,
  cone: (x, y) => `<g transform="translate(${x - 2} ${y - 1}) scale(.34)" stroke-width="5">${SOLID.cone}</g>`,
  cyl: (x, y) => `<g transform="translate(${x - 2} ${y - 2}) scale(.34)" stroke-width="5">${SOLID.cylinder}</g>`
};
const g1mSolid = k => ["cube", "sphere", "cone", "cyl"].includes(k);
const g1mPieces = ks => `<svg viewBox="0 0 ${12 + ks.length * 40} 46" aria-hidden="true"><g stroke="${g1mInk}" stroke-width="2.4" stroke-linejoin="round">${ks.map((k, i) => `<g fill="${g1mPal[(i * 3 + 4) % 8]}">${g1mPc[k](11 + i * 40, 8)}</g>`).join("")}</g></svg>`;
const g1mWhole = inner => `<svg viewBox="0 0 120 84" role="img" aria-label="shape to make"><g fill="#8f6fe0" stroke="${g1mInk}" stroke-width="3.4" stroke-linejoin="round">${inner}</g></svg>`;
const G1MBUILD = [
  { k: "rect", whole: '<rect x="18" y="20" width="84" height="42"/>', ok: ["sq", "sq"], no: [["hl", "hr"], ["ci", "ci"]], yes: "Yes! Two squares make a rectangle." },
  { k: "square", whole: '<rect x="28" y="10" width="64" height="64"/>', ok: ["ta", "tb"], no: [["ql", "qr"], ["ci", "ci"]], yes: "Yes! Two triangles make a square." },
  { k: "circle", whole: '<circle cx="60" cy="42" r="34"/>', ok: ["hl", "hr"], no: [["sq", "sq"], ["ta", "tb"]], yes: "Yes! Two half circles make a circle." },
  { k: "house", whole: '<path d="M30 76V40L60 10L90 40V76Z"/>', ok: ["it", "sq"], no: [["hu", "sq"], ["it", "ci"]], yes: "Yes! A triangle on a square makes this shape." },
  { k: "half", whole: '<path d="M20 64A40 40 0 0 1 100 64Z"/>', ok: ["ql", "qr"], no: [["ta", "tb"], ["sq", "sq"]], yes: "Yes! Two quarter circles make a half circle." },
  { k: "square4", whole: '<rect x="28" y="10" width="64" height="64"/>', ok: ["sq", "sq", "sq", "sq"], no: [["ci", "ci", "ci", "ci"], ["hu", "hu", "hu", "hu"]], yes: "Yes! Four small squares make a big square." },
  { k: "tower", solid: 1, whole: `<g transform="translate(35 34) scale(.5)" stroke-width="6">${SOLID.cylinder}</g><g transform="translate(39 5.4) scale(.42)" stroke-width="7">${SOLID.cone}</g>`, ok: ["cone", "cyl"], no: [["cone", "cube"], ["sphere", "cyl"]], yes: "Yes! A cone on a cylinder makes a tower." },
  { k: "box", solid: 1, whole: `<g transform="translate(14 16) scale(.5)" stroke-width="6">${SOLID.cube}</g><g transform="translate(39 16) scale(.5)" stroke-width="6">${SOLID.cube}</g>`, ok: ["cube", "cube"], no: [["sphere", "sphere"], ["cone", "cone"]], yes: "Yes! Two cubes make a long box." }
];
/* Shapes for "what makes a shape that shape": [drawing, number of sides]. */
const G1MSH = {
  tri: ['<path d="M50 12L90 86H10Z"/>', 3], triR: ['<path d="M16 16V86H88Z"/>', 3], triS: ['<path d="M6 72L94 60L38 34Z"/>', 3],
  open: ['<path d="M30 49L50 12L90 86H10L19 69" fill="none" stroke-width="7" stroke-linecap="round"/>', -1],
  curve: ['<path d="M50 12L90 86Q50 56 10 86Z"/>', -1],
  quad: ['<path d="M22 18L84 26L90 84L12 78Z"/>', 4], square: ['<rect x="16" y="16" width="68" height="68"/>', 4],
  rect: ['<rect x="8" y="28" width="84" height="44"/>', 4], rectT: ['<rect x="30" y="8" width="40" height="84"/>', 4],
  openR: ['<path d="M56 28H8V72H92V28H76" fill="none" stroke-width="7" stroke-linecap="round"/>', -1],
  para: ['<path d="M28 26H96L72 74H4Z"/>', 4], trap: ['<path d="M32 26H68L92 76H8Z"/>', 4], rhomb: ['<path d="M50 6L76 50L50 94L24 50Z"/>', 4],
  pent: ['<path d="M50 6L95 39L78 92H22L5 39Z"/>', 5], hex: ['<path d="M27 10H73L96 50L73 90H27L4 50Z"/>', 6],
  circle: ['<circle cx="50" cy="50" r="40"/>', 0], oval: ['<ellipse cx="50" cy="50" rx="44" ry="27"/>', 0]
};
function g1mShape(kind, o = {}) {
  const s = o.s || 1, sw = (kind === "open" || kind === "openR" ? 7 : 4.5) / s;
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><g transform="rotate(${o.r || 0} 50 50) translate(50 50) scale(${s}) translate(-50 -50)" fill="${o.c || g1mPal[5]}" stroke="${g1mInk}" stroke-width="${sw.toFixed(1)}" stroke-linejoin="round">${G1MSH[kind][0].replace(/ stroke-width="7"/, "")}</g></svg>`;
}
const g1mLook = (rs = [0, 0, 90, 180, 35, 250], ss = [1, 1, .62]) => ({ r: pick(rs), s: pick(ss), c: pick(g1mPal) });
const G1MNOTTRI = { open: "It is open. A triangle is closed.", curve: "One side is curved. A triangle has straight sides.", quad: "It has 4 sides. A triangle has 3.", square: "It has 4 sides. A triangle has 3.", para: "It has 4 sides. A triangle has 3.", circle: "It has no straight sides.", pent: "It has 5 sides. A triangle has 3." };
const G1MNOTREC = { para: "Its corners are not square corners.", trap: "Its corners are not square corners.", rhomb: "Its corners are not square corners.", oval: "It has no straight sides.", tri: "It has 3 sides. A rectangle has 4.", openR: "It is open. A rectangle is closed." };
const G1MNOTSQ = { rect: "Its sides are not all the same length.", rectT: "Its sides are not all the same length.", trap: "Its sides are not all the same length.", rhomb: "Its corners are not square corners.", circle: "It has no straight sides.", tri: "It has 3 sides. A square has 4." };
const G1MVEH = [["🚒", "fire trucks"], ["🚜", "tractors"], ["🚚", "trucks"], ["🚗", "cars"], ["🚌", "buses"], ["🚂", "trains"]];
function g1mGraph(kinds, counts, max) {
  const W = 36 + kinds.length * 44, B = 10 + max * 13;
  let s = `<rect width="${W}" height="${B + 28}" rx="8" fill="#fff"/>`;
  for (let v = 0; v <= max; v++) { const y = B - v * 13; s += `<path d="M28 ${y}H${W - 4}" stroke="${g1mInk}" stroke-width="${v ? .8 : 2.6}" opacity="${v ? .3 : 1}"/><text x="23" y="${y + 3.4}" font-size="9.5" font-weight="700" text-anchor="end" fill="${g1mInk}">${v}</text>`; }
  kinds.forEach((k, i) => { const x = 36 + i * 44, h = counts[i] * 13; s += `<rect x="${x}" y="${B - h}" width="30" height="${h}" fill="${g1mPal[(i * 2 + 1) % 8]}" stroke="${g1mInk}" stroke-width="2.4"/><text x="${x + 15}" y="${B + 21}" font-size="17" text-anchor="middle">${k}</text>`; });
  return `<svg viewBox="0 0 ${W} ${B + 28}" role="img" aria-label="bar graph">${s}</svg>`;
}
function g1mBarAsk(kinds, names, counts, max, hard) {
  const vis = g1mGraph(kinds, counts, max), i = rnd(0, kinds.length - 1), type = pick(hard ? ["more", "fewer", "all"] : ["count", "most", "fewest"]);
  let j; do j = rnd(0, kinds.length - 1); while (j === i);
  const hi = counts[i] > counts[j] ? i : j, lo = hi === i ? j : i, d = counts[hi] - counts[lo], sum = counts[i] + counts[j];
  const base = { view: "pick", vis, key: type + kinds.join("") + counts.join() + i + j, hint: "Look at the bars again." };
  if (type === "count") return { ...base, say: `How many ${names[i]} are there?`, opts: g1mOpts(counts[i], [...counts, counts[i] + 1, counts[i] - 1], 4, 1), yes: `Yes! ${counts[i]} ${names[i]}.`, ans: counts[i] };
  if (type === "most" || type === "fewest") { const t = counts.indexOf(type === "most" ? Math.max(...counts) : Math.min(...counts)); return { ...base, say: `Which bar shows the ${type}?`, opts: kinds.map((k, x) => ({ html: k, label: names[x], ok: x === t })), yes: `Yes! The ${names[t]} have the ${type}.` }; }
  if (type === "all") return { ...base, say: `How many ${names[i]} and ${names[j]} are there in all?`, opts: g1mOpts(sum, [d, sum + 1, sum - 1, sum + 2, counts[i], counts[j]], 4, 1), yes: `${counts[i]} plus ${counts[j]} equals ${sum}.`, ans: sum };
  return { ...base, say: type === "more" ? `How many more ${names[hi]} than ${names[lo]} are there?` : `How many fewer ${names[lo]} than ${names[hi]} are there?`, opts: g1mOpts(d, [counts[hi], counts[lo], sum, d + 1, d - 1], 4, 1), yes: `${counts[hi]} take away ${counts[lo]} equals ${d}.`, ans: d };
}

/* ---------- the questions ---------- */
const G1MQ = {
  add(lv) {
    let a, b;
    if (lv === 1) { a = rnd(1, 9); b = rnd(1, Math.min(9, 12 - a)); }
    else { const s = rnd(lv === 2 ? 9 : 11, 20), hi = lv === 2 ? 10 : 12; a = rnd(Math.max(1, s - hi), Math.min(hi, s - 1)); b = s - a; }
    const s = a + b;
    return { view: "pick", key: `${a}+${b}`, say: lv === 3 ? "Add the numbers. Tap Help if you want dots to count." : "Add the numbers. You can tap the dots to count them.", vis: g1mFrames(a, b), help: lv === 3, eq: `${a} + ${b} = ${g1mGap}`, done: `${a} + ${b} = <b>${s}</b>`, opts: g1mOpts(s, [s - 1, s + 1, s - 2, s + 2, s + 10, s - 10], 4, 1), yes: `${a} plus ${b} equals ${s}.` };
  },
  sub(lv) {
    let c, b;
    if (lv === 1) { c = rnd(3, 12); b = rnd(1, Math.min(c - 1, 9)); }
    else if (lv === 2) { c = rnd(9, 20); b = rnd(Math.max(1, c - 10), Math.min(10, c - 1)); }
    else { c = rnd(11, 20); b = rnd(2, c - 2); }
    const d = c - b;
    return { view: "pick", key: `${c}-${b}`, say: lv === 3 ? "Take away. Tap Help if you want dots to count." : "Take away. Count the dots that are left.", vis: g1mFrames(c, b, true), help: lv === 3, eq: `${c} − ${b} = ${g1mGap}`, done: `${c} − ${b} = <b>${d}</b>`, opts: g1mOpts(d, [d - 1, d + 1, d - 2, d + 2, c + b, b]), yes: `${c} take away ${b} equals ${d}.` };
  },
  chart(lv, i) {
    const back = lv === 3 && i % 2 === 1;
    let cells, gaps;
    if (back) { const s = rnd(40, 120); cells = range(0, 9).map(k => s - k); gaps = sample(range(1, 9), 4); }
    else { const r0 = lv === 1 ? rnd(0, 2) : lv === 2 ? rnd(3, 7) : rnd(7, 9); cells = range(r0 * 10 + 1, r0 * 10 + 30); gaps = sample(range(0, 29), lv === 1 ? 4 : 5); }
    gaps.sort((a, b) => a - b);
    const miss = gaps.map(g => cells[g]), lo = Math.min(...cells), hi = Math.max(...cells), extra = [];
    while (extra.length < 2) { const v = pick([lo - rnd(1, 9), hi + rnd(1, 9)]); if (v > 0 && !extra.includes(v)) extra.push(v); }
    return { view: "chart", key: cells[0] + ":" + gaps.join(), cells, cols: 10, gaps, back, tray: shuffle([...miss, ...extra]), say: back ? "Count back. Tap the number that goes in the yellow box." : "Fill the gaps. Tap the number that goes in the yellow box.", hint: "Look at the numbers next to the yellow box.", yes: back ? "You counted back!" : "The chart is full!" };
  },
  tenmore(lv) {
    const less = lv === 2 || (lv === 3 && Math.random() < .5), d = less ? -10 : 10, w = less ? "less" : "more";
    if (lv === 3) { const n = rnd(11, 109), ans = n + d; return { view: "pick", key: n + w, say: `What is ten ${w} than ${n}?`, eq: `${n} ${less ? "−" : "+"} 10 = ${g1mGap}`, done: `${n} ${less ? "−" : "+"} 10 = <b>${ans}</b>`, opts: g1mOpts(ans, [n - 10, n + 10, n - 1, n + 1].filter(v => v !== ans)), yes: `Ten ${w} than ${n} is ${ans}.` }; }
    const n = rnd(11, 90), r = (n - 1) / 10 | 0;
    return { view: "tap", key: n + w, cells: range((r - 1) * 10 + 1, (r + 1) * 10 + 10), cols: 10, mark: n, ans: n + d, say: `Find ${n}. Tap the number that is ten ${w}.`, hint: less ? "Ten less is one row up." : "Ten more is one row down.", yes: `Ten ${w} than ${n} is ${n + d}.` };
  },
  tensones(lv, i) {
    if (lv < 3) { const goal = lv === 1 ? rnd(11, 50) : rnd(51, 99); return { view: "build", key: goal, goal, say: `Build ${goal} with ten-bars and ones. Then tap Check.`, yes: `${g1mTO(goal / 10 | 0, goal % 10)} make ${goal}.` }; }
    const kind = ["tens", "ones", "number"][i % 3], t = rnd(1, 9);
    let o; do o = rnd(0, 9); while (o === t);
    const n = t * 10 + o;
    if (kind === "number") return { view: "pick", key: "n" + n, say: `${g1mTO(t, o)}. What number is it?`, vis: g1mBeadPic(t, o), opts: g1mOpts(n, [o * 10 + t, t + o, n + 10, n - 10, n + 1], 4, 1), yes: `${g1mTO(t, o)} make ${n}.`, ans: n };
    const ans = kind === "tens" ? t : o;
    return { view: "pick", key: kind + n, say: `How many ${kind} are in ${n}?`, vis: g1mBeadPic(t, o), eq: String(n), opts: g1mOpts(ans, [kind === "tens" ? o : t, ans + 1, ans - 1, ans + 2]), yes: `${n} has ${g1mTO(t, o)}.`, ans };
  },
  bigsum(lv, i) {
    const mode = lv === 1 ? "ones" : lv === 2 ? "tens" : i % 2 ? "carry" : "minus";
    let t = rnd(1, 8), o = rnd(1, 8), n, x, ans, vis, cands, say, sign = "+", word = "plus";
    if (mode === "ones") { x = rnd(1, 9 - o); n = t * 10 + o; ans = n + x; vis = g1mBeadPic(t, o, 0, x); cands = [n + 10 * x, ans + 1, ans - 1, ans + 10, ans - 10]; say = "Add the ones. The blue beads are new."; }
    else if (mode === "tens") { t = rnd(1, 7); o = rnd(0, 9); const k = rnd(1, 9 - t); x = k * 10; n = t * 10 + o; ans = n + x; vis = g1mBeadPic(t, o, k, 0); cands = [n + k, ans + 10, ans - 10, ans + 1, ans - 1]; say = "Add the tens. Each blue bar is ten."; }
    else if (mode === "minus") { t = rnd(2, 9); o = rnd(0, 9); const k = rnd(1, t - 1); x = k * 10; n = t * 10 + o; ans = n - x; vis = g1mBeadPic(t, o, 0, 0, k); cands = [n - k, ans + 10, ans - 10, ans + 1, n + x]; say = "Take away tens. Each crossed bar is ten."; sign = "−"; word = "take away"; }
    else { t = rnd(1, 7); o = rnd(2, 9); x = rnd(10 - o, 9); n = t * 10 + o; ans = n + x; vis = g1mBeadPic(t, o, 0, x); cands = [ans - 10, ans + 10, ans + 1, ans - 1, ans - 2]; say = "Add. Ten single beads make a new ten."; }
    return { view: "pick", key: `${n}${sign}${x}`, say, vis, eq: `${n} ${sign} ${x} = ${g1mGap}`, done: `${n} ${sign} ${x} = <b>${ans}</b>`, opts: g1mOpts(ans, cands, 4, 1), yes: `${n} ${word} ${x} equals ${ans}.` };
  },
  family(lv) {
    let a, b;
    do { if (lv === 1 || (lv === 3 && Math.random() < .3)) { a = rnd(1, 8); b = rnd(1, 10 - a); } else { a = rnd(2, 10); b = rnd(Math.max(2, 11 - a), 10); } } while (a === b);
    if (a > b) [a, b] = [b, a];
    const c = a + b;
    if (lv < 3) return { view: "family", key: `${a},${b}`, a, b, c, say: "Tap the numbers to build two adding sums and two taking away sums.", yes: "You built the whole family!" };
    const hide = pick(["a", "b", "c"]), ans = { a, b, c }[hide], sh = k => k === hide ? "?" : { a, b, c }[k];
    const eq = hide === "c" ? `${a} + ${b} = ${g1mGap}<br>${g1mGap} − ${a} = ${b}` : hide === "a" ? `${g1mGap} + ${b} = ${c}<br>${c} − ${b} = ${g1mGap}` : `${a} + ${g1mGap} = ${c}<br>${c} − ${a} = ${g1mGap}`;
    return { view: "pick", key: `${a},${b},${hide}`, a, b, c, ans, say: "One of the family is missing. Which number is it?", vis: g1mHouse(sh("a"), sh("b"), sh("c")), visCls: "g1m-housev", eq, eqCls: "two", done: `${a} + ${b} = ${c}<br>${c} − ${a} = ${b}`, opts: g1mOpts(ans, hide === "c" ? [b - a, c + 1, c - 1, c + 2] : [c + (hide === "a" ? b : a), ans + 1, ans - 1, ans + 2], 4, 1), yes: `${a}, ${b} and ${c} are a family.` };
  },
  missing(lv) {
    const form = lv === 1 ? "a+?=c" : lv === 2 ? "c-?=b" : pick(["?+b=c", "a+?=c", "c-?=b", "?-b=a", "c=a+?"]);
    const c = rnd(lv === 1 ? 4 : 6, lv === 1 ? 12 : 20), a = rnd(Math.max(1, c - 10), Math.min(10, c - 1)), b = c - a;
    const F = { "a+?=c": [x => `${a} + ${x} = ${c}`, b, [a, c], a + c, `${a} plus ${b} equals ${c}.`], "?+b=c": [x => `${x} + ${b} = ${c}`, a, [b, c], b + c, `${a} plus ${b} equals ${c}.`], "c-?=b": [x => `${c} − ${x} = ${b}`, a, [c, b], c + b, `${c} take away ${a} equals ${b}.`], "?-b=a": [x => `${x} − ${b} = ${a}`, c, [null, null], Math.abs(a - b), `${c} take away ${b} equals ${a}.`], "c=a+?": [x => `${c} = ${a} + ${x}`, b, [a, c], a + c, `${c} equals ${a} plus ${b}.`] }[form];
    const [f, ans, ln, trap, yes] = F;
    return { view: "pick", key: form + a + "," + b, say: "What is the missing number?", vis: g1mLine(ln[0], ln[1]), eq: f(g1mGap), done: f(`<b>${ans}</b>`), opts: g1mOpts(ans, [trap, ans + 1, ans - 1, ans + 2, ans - 2], 4, 1), yes };
  },
  three(lv) {
    const max = lv === 1 ? 12 : 20, top = lv === 1 ? 6 : 9;
    let v;
    if (Math.random() < (lv === 1 ? .5 : .75)) { const x = rnd(1, 9); v = shuffle([x, 10 - x, rnd(1, lv === 1 ? 2 : 9)]); }
    else do v = [rnd(1, top), rnd(1, top), rnd(1, top)]; while (v[0] + v[1] + v[2] > max);
    const s = v[0] + v[1] + v[2], glow = lv < 3;
    return { view: "pick", key: v.join("+"), nums: v, live: glow ? "ten" : null, say: glow ? "Add all three. Tap two numbers that make ten and they will glow." : "Add all three numbers.", eqCls: "three", eq: (glow ? v.map(x => `<button type="button" class="g1m-t">${x}</button>`) : v).join(" + ") + ` = ${g1mGap}`, done: `${v.join(" + ")} = <b>${s}</b>`, opts: g1mOpts(s, [s - 1, s + 1, s - 2, s + 2, s + 10, s - 10], 4, 1), yes: `${v.join(" plus ")} equals ${s}.` };
  },
  truth(lv) {
    const T = Math.random() < .5;
    const expr = (total, diffOk, not) => {
      for (let tries = 0; ; tries++) {
        let txt;
        if (tries > 30) return { txt: String(total), val: total };   /* 10 + 10 has no other way to make 20 */
        if (total < 2 || (diffOk && total <= 12 && Math.random() < .3)) { const b = rnd(1, Math.min(8, 20 - total)); txt = `${total + b} − ${b}`; }
        else { const a = rnd(Math.max(1, total - 10), Math.min(10, total - 1)); txt = `${a} + ${total - a}`; }
        if (txt !== not) return { txt, val: total };
      }
    };
    const L = expr(lv === 1 ? rnd(3, 12) : rnd(5, 20), lv > 1), d = pick([-2, -1, 1, 2]), rv = T ? L.val : L.val + (L.val + d > 20 ? -d : d);
    const R = lv === 1 || (lv === 3 && Math.random() < .35) ? { txt: String(rv), val: rv } : expr(rv, true, L.txt);
    const [P, Q] = Math.random() < .5 ? [L, R] : [R, L], same = P.val === Q.val;
    return { view: "pick", key: P.txt + "=" + Q.txt, lv: P.val, rv: Q.val, vis: lv < 3 ? g1mScale(P.txt, Q.txt) : null, eq: `${P.txt} = ${Q.txt}`, eqCls: lv < 3 ? "sm" : "", live: lv < 3 ? "tilt" : null, tilt: same ? "g1m-lev" : P.val > Q.val ? "g1m-tl" : "g1m-tr", optCls: "g1m-two", opts: [{ html: "<b>=</b><small>True</small>", label: "True", ok: same }, { html: "<b>≠</b><small>Not true</small>", label: "Not true", ok: !same }], say: lv < 3 ? "Is it true? Will the scale stay level?" : "Is it true? Do both sides make the same number?", hint: "Work out each side.", yes: same ? `Yes! Both sides make ${P.val}.` : `Right! ${P.val} is not the same as ${Q.val}.` };
  },
  bigger(lv) {
    if (lv === 3) {
      const up = Math.random() < .65, v = sample(range(10, 120), 3), sorted = v.slice().sort((a, b) => up ? a - b : b - a);
      return { view: "order", key: v.join(), cls: "g1m-nums", items: v.map(x => ({ html: String(x), label: String(x), k: sorted.indexOf(x) })), trail: up ? " < " : " > ", say: up ? "Tap the numbers from smallest to biggest." : "Tap the numbers from biggest to smallest.", hint: up ? "Find the smallest one that is left." : "Find the biggest one that is left.", yes: sorted.join(", ") + "." };
    }
    const a = rnd(10, 99), r = Math.random();
    let b;
    if (lv === 2 && r < .15) b = a;
    else if (r < .4 && a % 10 && a % 11) b = a % 10 * 10 + (a / 10 | 0);
    else if (r < .65) do b = (a / 10 | 0) * 10 + rnd(0, 9); while (b === a);
    else do b = rnd(10, 99); while (b === a);
    const hi = Math.max(a, b), lo = Math.min(a, b);
    if (lv === 1) return { view: "pick", key: a + "," + b, a, b, optCls: "g1m-two", opts: [a, b].map(x => ({ html: String(x), label: String(x), ok: x === hi })), say: "Tap the bigger number.", hint: "Look at the tens first.", yes: `${hi} is greater than ${lo}.` };
    const sign = a > b ? ">" : a < b ? "<" : "=", W = { ">": "is greater than", "<": "is less than", "=": "equals" }, E = { ">": "&gt;", "<": "&lt;", "=": "=" };
    return { view: "pick", key: a + "," + b, a, b, eq: `${a} ${g1mGap} ${b}`, done: `${a} <b>${E[sign]}</b> ${b}`, sign, opts: [">", "<", "="].map(x => ({ html: E[x], label: W[x], ok: x === sign })), say: "Pick the sign. The open side faces the bigger number.", hint: "Look at the tens first.", yes: `${a} ${W[sign]} ${b}.` };
  },
  truck(lv, i) {
    const names = sample(["Ana", "Tom", "Sam", "Mia", "Ben"], 3), type = lv === 1 ? pick(["add1", "add2"]) : lv === 2 ? pick(["sub1", "sub2"]) : ["more", "three", "need", "three"][i % 4];
    let t, story;
    if (type === "add1" || type === "add2") { const a = rnd(2, 8), b = rnd(2, Math.min(8, 12 - a)); t = a + b; story = type === "add1" ? `A digger puts ${a} rocks in the truck. Then it puts in ${b} more. How many rocks are in the truck now?` : `${names[0]} loads ${a} rocks. ${names[1]} loads ${b} rocks. How many rocks do they load in all?`; }
    else if (type === "sub1" || type === "sub2") { const c = rnd(6, 15), b = rnd(Math.max(2, c - 12), c - 2); t = c - b; story = type === "sub1" ? `The truck had ${c} rocks. Then ${b} rocks fell out. How many rocks are left?` : `There are ${c} rocks on the ground. A digger takes ${b} away. How many rocks are left?`; }
    else if (type === "more") { const q = rnd(3, 9), d = rnd(2, 7); t = d; story = `The red truck has ${q + d} rocks. The blue truck has ${q} rocks. How many more rocks does the red truck have?`; }
    else if (type === "need") { const have = rnd(3, 9), d = rnd(2, 8); t = d; story = `${names[0]} needs ${have + d} rocks. ${names[0]} has ${have} rocks. How many more rocks are needed?`; }
    else { const a = rnd(2, 6), b = rnd(2, 6), c = rnd(2, 15 - a - b > 6 ? 6 : 15 - a - b); t = a + b + c; story = `${names[0]} loads ${a} rocks. ${names[1]} loads ${b} rocks. ${names[2]} loads ${c} rocks. How many rocks is that in all?`; }
    return { view: "truck", key: story.replace(/[A-Z][a-z]+ (loads|needs|has)/g, "$1"), t, story, type, yes: `${t}! Off it goes.` };
  },
  clock(lv, i) {
    const h = rnd(1, 12);
    if (lv !== 2) { const m = pick((lv === 1 ? [[0], [30], [0, 30], [30], [0, 30]] : [[30], [15], [45], [15, 45], [15, 45]])[i % 5]); return { view: "clockset", key: h + ":" + m, h, m, step: lv === 1 ? 30 : 15, say: `Set the clock to ${h}:${g1mPad(m)}.`, spoken: `Set the clock to ${g1mTime(h, m)}.`, yes: `Yes! ${g1mTime(h, m)}.` }; }
    const m = pick([0, 30]), nx = h % 12 + 1, pv = (h + 10) % 12 + 1, right = `${h}:${g1mPad(m)}`, o = [right];
    (m ? [`${nx}:30`, `${h}:00`, "6:00", `${nx}:00`, `${pv}:30`] : [`${h}:30`, "12:00", `${nx}:00`, `${pv}:00`, `${pv}:30`]).forEach(x => { if (o.length < 4 && !o.includes(x)) o.push(x); });
    return { view: "pick", key: right, h, m, vis: clock(h, m), visCls: "g1m-clock", say: "What time does the clock show?", hint: "The short hand shows the hour.", opts: shuffle(o).map(x => ({ html: x, label: x, ok: x === right, cls: "g1m-txt" })), yes: `Yes! ${g1mTime(h, m)}.` };
  },
  coins(lv) {
    const kinds = lv === 1 ? ["dime", "penny"] : lv === 2 ? ["dime", "nickel", "penny"] : ["quarter", "dime", "nickel", "penny"];
    const amt = lv === 1 ? rnd(1, 5) * 10 + rnd(0, 6) : lv === 2 ? rnd(8, 60) : rnd(26, 99);
    return { view: "coins", key: amt, kinds, amt, total: lv === 1, say: `Put ${amt} cents in the jar. Then tap Check.`, yes: `Yes! ${amt} cents.` };
  },
  skip(lv, i) {
    const by = lv === 1 ? 10 : lv === 2 ? 5 : 2, k0 = i === 0 ? 1 : i === 1 ? (lv === 1 ? 3 : 11) : rnd(2, lv === 1 ? 2 : 9);
    const seq = range(0, 9).map(k => (k0 + k) * by), dis = [];
    while (dis.length < 3) { const v = rnd(seq[0] + 1, seq[9] - 1); if (v % by && !dis.includes(v)) dis.push(v); }
    return { view: "order", key: by + ":" + seq[0], cls: "g1m-many", items: shuffle([...seq.map((v, k) => ({ html: String(v), label: String(v), k })), ...dis.map(v => ({ html: String(v), label: String(v), k: -1 }))]), trail: ", ", say: `Count by ${by}s. Start at ${seq[0]}. Tap each number in order.`, hint: `Add ${by} each time.`, no: `We skip that number when we count by ${by}s.`, yes: `You counted by ${by}s to ${seq[9]}!`, by, seq };
  },
  measure(lv, i) {
    const K = shuffle(["pencil", "crayon", "paintbrush"]);
    if (lv === 1) {
      const up = Math.random() < .6, lens = sample(range(3, 9), 3), sorted = lens.slice().sort((a, b) => up ? a - b : b - a), by = lens.map((_, x) => x).sort((x, y) => lens[x] - lens[y]);
      return { view: "order", key: lens.join() + up, cls: "g1m-wide", rank: true, lens, items: lens.map((L, x) => ({ html: `<svg viewBox="0 0 224 26" aria-hidden="true">${g1mStick(K[x], 6 + rnd(0, 9 - L) * 22, 6, L * 22)}</svg>`, label: K[x], k: sorted.indexOf(L) })), say: up ? "Tap the things from shortest to longest." : "Tap the things from longest to shortest.", hint: up ? "Find the shortest one that is left." : "Find the longest one that is left.", yes: `The ${K[by[2]]} is the longest. The ${K[by[0]]} is the shortest.` };
    }
    if (lv === 2) {
      const len = rnd(3, 9), kind = K[0];
      if (i > 0) return { view: "blocks", key: kind + len, kind, len, say: `How long is the ${kind}? Lay blocks end to end. Then tap Check.`, yes: `The ${kind} is ${len} blocks long.` };
      const L = rnd(4, 6), O = (r, ok) => ({ html: g1mMeasure([{ kind, len: L, ...r }]), label: ok ? "Blocks end to end" : "Blocks", ok, cls: "g1m-picw" });
      return { view: "pick", key: "way" + kind + L, optCls: "g1m-stack", opts: shuffle([O({ n: L }, true), O({ n: L - 1, gap: 22 / (L - 2) - .01 }, false), O({ n: L - 1, off: .5 }, false)]), say: `Which blocks measure the ${kind} the right way?`, hint: "The blocks must touch, from one end to the other.", yes: "Yes! The blocks touch, with no gaps, from end to end." };
    }
    if (i % 5 < 3) {
      const q = rnd(2, 6), p = q + rnd(1, 9 - q), d = p - q;
      return { view: "pick", key: `d${p},${q}`, ans: d, p, q, vis: g1mMeasure([{ kind: K[0], len: p, n: p }, { kind: K[1], len: q, n: q }]), say: `How many blocks longer is the ${K[0]} than the ${K[1]}?`, hint: "Count the blocks under each one.", opts: g1mOpts(d, [p, q, p + q, d + 1, d - 1], 4, 1), yes: `${p} take away ${q} equals ${d}. The ${K[0]} is ${d} longer.` };
    }
    const len = rnd(3, 9);
    return { view: "pick", key: "r" + K[0] + len, ans: len, vis: g1mMeasure([{ kind: K[0], len }], true), say: `Read the ruler. How long is the ${K[0]}?`, hint: "Look at the number under the tip.", opts: g1mOpts(len, [len + 1, len - 1, len + 2, len - 2], 4, 1), yes: `The ${K[0]} is ${len} long.` };
  },
  parts(lv, i) {
    const sh = pick(["circle", "square", "rect"]), ty = lv === 1 ? i % 2 : i % 3, O = (d, eq, n, ok, label) => ({ html: g1mPart(sh, d, eq, n), ok, label: label || "Shape", cls: "g1m-pic" });
    const base = { view: "pick", key: lv + sh + ty };
    if (lv === 1) return ty === 0
      ? { ...base, opts: shuffle([O(2, true, 0, true), O(2, false, 0, false), O(pick([3, 4]), true, 0, false)]), say: "Which shape is cut into halves?", hint: "Halves are two parts that are the same size.", yes: "Yes! Two equal parts are halves." }
      : { ...base, opts: shuffle([O(2, true, 1, true), O(4, true, 1, false), O(3, true, 1, false)]), say: "Which shape has one half colored?", hint: "Halves are two parts that are the same size.", yes: "Yes! One of two equal parts is one half." };
    if (lv === 2) {
      if (ty === 0) return { ...base, opts: shuffle([O(4, true, 0, true), O(4, false, 0, false), O(2, true, 0, false), O(3, true, 0, false)]), say: "Which shape is cut into quarters?", hint: "Quarters are four parts that are the same size.", yes: "Yes! Four equal parts are quarters." };
      if (ty === 1) return { ...base, opts: shuffle([O(4, true, 1, true), O(2, true, 1, false), O(3, true, 1, false)]), say: "Which shape has one quarter colored?", hint: "Quarters are four parts that are the same size.", yes: "Yes! One of four equal parts is one quarter." };
      const big = Math.random() < .5;
      return { ...base, key: base.key + big, optCls: "g1m-two", opts: shuffle([O(2, true, 1, big, "one half"), O(4, true, 1, !big, "one quarter")]), say: big ? "Which colored piece is bigger?" : "Which colored piece is smaller?", hint: "Look at how much is colored.", yes: big ? "Yes! One half is bigger than one quarter." : "Yes! One quarter is smaller than one half." };
    }
    const it = pick(G1MBUILD);
    return { view: "pick", key: it.k, vis: g1mWhole(it.whole), visCls: "g1m-wholev", optCls: "g1m-stack", opts: shuffle([{ html: g1mPieces(it.ok), ok: true, label: "Pieces", cls: "g1m-picw" }, ...it.no.map(n => ({ html: g1mPieces(n), ok: false, label: "Pieces", cls: "g1m-picw" }))]), say: it.solid ? "Which solid shapes fit together to make this?" : "Which shapes fit together to make this shape?", hint: "Look at the sides. Are they straight or round?", yes: it.yes };
  },
  shape(lv, i) {
    const T = (kind, ok, why, look) => ({ html: g1mShape(kind, look || g1mLook()), ok, why, label: "Shape", kind });
    if (lv === 1) {
      const isTri = Math.random() < .55, kind = isTri ? pick(["tri", "triR", "triS"]) : pick(Object.keys(G1MNOTTRI).filter(k => k !== "para")), look = g1mLook();
      return { view: "pick", key: kind + look.r + look.s + look.c, isTri, kind, vis: g1mShape(kind, look), visCls: "g1m-shapev", optCls: "g1m-two", opts: [{ html: "<b>Yes</b>", label: "Yes", ok: isTri, cls: "g1m-txt" }, { html: "<b>No</b>", label: "No", ok: !isTri, cls: "g1m-txt" }], say: "Is it a triangle?", hint: "Count the straight sides. Is it closed?", yes: !isTri ? "Right! " + G1MNOTTRI[kind] : look.r ? "Yes! It is turned, but it still has 3 straight sides." : look.s < 1 ? "Yes! Small or big, it has 3 straight sides." : "Yes! 3 straight sides and 3 corners." };
    }
    if (lv === 2) {
      const what = ["triangle", "rectangle", "square", "triangle"][i % 4];
      let items;
      if (what === "triangle") items = [...["tri", "triR", "triS"].map(k => T(k, true)), ...sample(Object.keys(G1MNOTTRI), 3).map(k => T(k, false, G1MNOTTRI[k]))];
      else if (what === "rectangle") items = [T("rect", true, "", { r: 0, s: 1, c: pick(g1mPal) }), T("rectT", true, "", { r: 0, s: .7, c: pick(g1mPal) }), T("rect", true, "", { r: 35, s: .85, c: pick(g1mPal) }), ...sample(Object.keys(G1MNOTREC), 3).map(k => T(k, false, G1MNOTREC[k]))];
      else items = [T("square", true, "", { r: 0, s: 1, c: pick(g1mPal) }), T("square", true, "", { r: 45, s: .8, c: pick(g1mPal) }), T("square", true, "", { r: 20, s: .55, c: pick(g1mPal) }), ...sample(Object.keys(G1MNOTSQ), 3).map(k => T(k, false, G1MNOTSQ[k]))];
      return { view: "all", key: what + items.map(x => x.kind).join(), what, items: shuffle(items), say: `Tap every ${what}.`, yes: what === "triangle" ? "Yes! Each one has 3 straight sides and 3 corners." : what === "rectangle" ? "Yes! Each one has 4 straight sides and 4 square corners." : "Yes! Each one has 4 equal sides and 4 square corners." };
    }
    const n = [4, 3, 0, 6, 5][i % 5], word = n === 0 || Math.random() < .5 ? "corners" : "sides";
    const pool = Object.keys(G1MSH).filter(k => G1MSH[k][1] >= 0), yesK = pool.filter(k => G1MSH[k][1] === n), noK = pool.filter(k => G1MSH[k][1] !== n);
    const oks = n === 5 || n === 6 ? [T(yesK[0], true, "", { r: 0, s: 1, c: pick(g1mPal) }), T(yesK[0], true, "", { r: n === 5 ? 36 : 30, s: .7, c: pick(g1mPal) })] : sample(yesK, Math.min(3, yesK.length)).map(k => T(k, true));
    const nos = sample(noK, 6 - oks.length).map(k => T(k, false, G1MSH[k][1] ? `That shape has ${G1MSH[k][1]} ${word}.` : word === "corners" ? "That shape has no corners." : "That shape has no straight sides."));
    return { view: "all", key: n + word + oks.concat(nos).map(x => x.kind).join(), n, items: shuffle([...oks, ...nos]), say: n ? `Tap every shape with ${n} ${word}.` : "Tap every shape with no corners.", yes: n ? `Yes! Each one has ${n} ${word}.` : "Yes! Round shapes have no corners." };
  },
  bars(lv) {
    const hard = lv === 3, nk = hard ? 4 : 3, max = hard ? 10 : 6, ks = sample(G1MVEH, nk), kinds = ks.map(k => k[0]), names = ks.map(k => k[1]), counts = sample(range(2, max), nk);
    const ask = g1mBarAsk(kinds, names, counts, max, hard);
    if (hard) return ask;
    return { view: "bars", key: ask.key, kinds, names, counts, max, ask, pile: shuffle(kinds.flatMap((k, x) => Array(counts[x]).fill(k))), say: "Count each kind. Tap ➕ to build each bar. Tap a bar to make it shorter.", spoken: "Count each kind. Tap plus to build each bar. Tap a bar to make it shorter." };
  }
};
const G1MN = { chart: 3, tensones: [4, 4, 6], family: [3, 3, 5], truth: 6, bigger: [6, 6, 4], truck: 4, coins: 4, skip: 3, measure: [4, 4, 5], shape: [8, 4, 5], bars: [3, 3, 5], parts: [6, 6, 5] };

/* ---------- how each kind of question is shown ---------- */
function g1mVis(html, cls) {
  const v = el("div", "g1m-vis " + (cls || ""), html), svg = v.querySelector("svg");
  if (svg) { const b = (svg.getAttribute("viewBox") || "0 0 1 1").split(/\s+/).map(Number); v.style.setProperty("--ar", (b[2] / b[3]).toFixed(3)); }
  /* counters can be tapped to count them one by one */
  let cnt = 0;
  v.querySelectorAll(".g1m-c").forEach(c => c.addEventListener("click", () => { if (c.classList.contains("on")) return; c.classList.add("on"); c.querySelector("text").textContent = ++cnt; sfx.pop(); say(String(cnt)); }));
  return v;
}
const g1mLive = {
  /* two numbers that make ten glow when the child finds them */
  ten(g, q, p) {
    let sel = [], found = false;
    const ts = [...p.eq.querySelectorAll(".g1m-t")];
    ts.forEach((t, i) => t.addEventListener("click", () => {
      if (found || sel.includes(i)) return;
      sel.push(i); t.classList.add("sel"); sfx.pop();
      if (sel.length < 2) return;
      const pair = sel.map(k => ts[k]);
      if (q.nums[sel[0]] + q.nums[sel[1]] === 10) { found = true; pair.forEach(x => { x.classList.remove("sel"); x.classList.add("glow"); }); const rest = q.nums.filter((_, k) => !sel.includes(k))[0]; p.top.append(el("div", "g1m-note popin", `10 + ${rest}`)); say(`${q.nums[sel[0]]} and ${q.nums[sel[1]]} make ten.`); }
      else { pair.forEach(x => { x.classList.remove("sel"); wrong(x); }); say("Those two do not make ten."); }
      sel = [];
    }));
  },
  /* the scale is held level until the child answers, then it shows which side is heavier */
  tilt(g, q, p) { return { answered() { const s = p.vis && p.vis.querySelector("svg"); if (s) s.classList.add(q.tilt); } }; }
};
const g1mV = {
  pick(g, q) {
    const top = el("div", "g1m-top"), bot = el("div", "g1m-bot g1m-opts " + (q.optCls || ""));
    let vis = null, eq = null, locked = false;
    if (q.vis) {
      vis = g1mVis(q.vis, q.visCls); top.append(vis);
      if (q.help) { vis.classList.add("g1m-hid"); const hb = btn("g1m-pill g1m-help", "💡 Help", () => { vis.classList.remove("g1m-hid"); hb.remove(); sfx.pop(); }, "Help: show dots"); top.append(hb); }
    }
    if (q.eq) { eq = el("div", "g1m-eq popin " + (q.eqCls || ""), q.eq); top.append(eq); }
    const live = q.live ? g1mLive[q.live](g, q, { top, vis, eq }) : null;
    q.opts.forEach(o => {
      const b = btn("g1m-b " + (o.cls || ""), o.html, () => {
        if (locked) return;
        if (live && live.answered) live.answered(o.ok);
        if (!o.ok) { b.classList.add("no"); wrong(b); say(q.hint || "Try another one."); return; }
        locked = true; b.classList.add("right");
        if (q.done && eq) eq.innerHTML = q.done;
        g.win(b, q.yes);
      }, o.label || "");
      b._ok = !!o.ok; bot.append(b);
    });
    if (top.children.length) g.box.append(top);
    g.box.append(bot);
    g.solve = () => [...bot.children].find(b => b._ok)?.click();
    g.miss = () => { const b = [...bot.children].find(x => !x._ok && !x.classList.contains("no")); if (b) b.click(); return !!b; };
  },
  /* tap things in order; they stay where they are and light up */
  order(g, q) {
    const top = el("div", "g1m-top"), bot = el("div", "g1m-bot g1m-tiles " + (q.cls || "")), trail = el("div", "g1m-trail", "&nbsp;"), got = [];
    const need = q.items.filter(it => it.k >= 0).length;
    let want = 0;
    if (q.trail) top.append(trail);
    const bs = q.items.map(it => {
      const b = btn("g1m-tile", it.html, () => {
        if (b.classList.contains("on") || want >= need) return;
        if (it.k !== want) { wrong(b); say(it.k < 0 && q.no ? q.no : q.hint || "Not that one yet."); return; }
        want++; b.classList.add("on"); sfx.pop();
        if (q.rank) b.append(el("i", "g1m-rank", String(want)));
        if (q.trail) { got.push(it.label); trail.textContent = got.join(q.trail); }
        if (want === need) g.win(b, q.yes);
      }, it.label || "");
      b._k = it.k; bot.append(b); return b;
    });
    if (q.trail) g.box.append(top);
    g.box.append(bot);
    g.solve = () => bs.find(b => b._k === want)?.click();
    g.miss = () => { const b = bs.find(x => x._k !== want && !x.classList.contains("on")); if (b) b.click(); return !!b; };
  },
  /* tap every one that fits */
  all(g, q) {
    const bot = el("div", "g1m-bot g1m-tiles g1m-shapes");
    let left = q.items.filter(it => it.ok).length;
    const bs = q.items.map(it => {
      const b = btn("g1m-tile", it.html, () => {
        if (b.classList.contains("on") || !left) return;
        if (!it.ok) { wrong(b); say(it.why || "Not that one."); return; }
        b.classList.add("on"); sfx.pop();
        if (--left === 0) g.win(b, q.yes);
      }, it.label || "");
      b._ok = it.ok; bot.append(b); return b;
    });
    g.box.append(bot);
    g.solve = () => bs.find(b => b._ok && !b.classList.contains("on"))?.click();
    g.miss = () => { bs.find(b => !b._ok).click(); return true; };
  },
  /* a number chart with gaps: tap the number that goes in the yellow box */
  chart(g, q) {
    const top = el("div", "g1m-top"), grid = el("div", "g1m-chart" + (q.back ? " back" : "")), bot = el("div", "g1m-bot g1m-opts g1m-tray");
    let cur = 0;
    grid.style.setProperty("--cols", q.cols);
    const cs = q.cells.map((v, i) => { const c = el("div", "g1m-cell" + (q.gaps.includes(i) ? " gap" : ""), q.gaps.includes(i) ? "" : String(v)); grid.append(c); return c; });
    const mark = () => cs.forEach((c, i) => c.classList.toggle("now", i === q.gaps[cur]));
    const bs = q.tray.map(v => {
      const b = btn("g1m-b g1m-num", String(v), () => {
        if (cur >= q.gaps.length || b.classList.contains("used")) return;
        const i = q.gaps[cur];
        if (v !== q.cells[i]) { wrong(b); say(q.hint); return; }
        cs[i].textContent = v; cs[i].classList.remove("gap"); cs[i].classList.add("fill");
        b.classList.add("used"); sfx.pop(); cur++; mark();
        if (cur === q.gaps.length) g.win(grid, q.yes);
      }, String(v));
      b._v = v; bot.append(b); return b;
    });
    mark(); top.append(grid); g.box.append(top, bot);
    g.solve = () => bs.find(b => b._v === q.cells[q.gaps[cur]])?.click();
    g.miss = () => { bs.find(b => b._v !== q.cells[q.gaps[cur]] && !b.classList.contains("used")).click(); return true; };
  },
  /* a number chart: tap the square that is ten more or ten less */
  tap(g, q) {
    const top = el("div", "g1m-top"), grid = el("div", "g1m-chart g1m-tap");
    let locked = false;
    grid.style.setProperty("--cols", q.cols);
    const bs = q.cells.map(v => {
      const b = btn("g1m-cell" + (v === q.mark ? " mark" : ""), String(v), () => {
        if (locked || v === q.mark) return;
        if (v !== q.ans) { wrong(b); say(q.hint); return; }
        locked = true; b.classList.add("fill"); g.win(b, q.yes);
      }, String(v));
      b._v = v; grid.append(b); return b;
    });
    top.append(grid); g.box.append(top);
    g.solve = () => bs.find(b => b._v === q.ans)?.click();
    g.miss = () => { bs.find(b => b._v !== q.ans && b._v !== q.mark).click(); return true; };
  },
  /* build a number with ten-bars and single beads */
  build(g, q) {
    const top = el("div", "g1m-top"), mat = el("div", "g1m-mat"), bot = el("div", "g1m-bot g1m-ctl"), cnt = { 10: 0, 1: 0 }, NAME = { 10: ["ten", "tens"], 1: ["one", "ones"] };
    let locked = false;
    const draw = () => mat.replaceChildren(...[10, 1].map(v => btn("g1m-col v" + v, `<span class="g1m-head"><b>${cnt[v]}</b> ${NAME[v][cnt[v] === 1 ? 0 : 1]}</span><span class="g1m-pile">${v === 10 ? g1mBeadPic(cnt[10], 0, 0, 0, 0, 130) : g1mBeadPic(0, cnt[1], 0, 0, 0, 22)}</span>`, () => { if (locked || !cnt[v]) return; cnt[v]--; sfx.soft(); draw(); }, `Take away one ${NAME[v][0]}`)));
    const add = v => btn("g1m-pill", v === 10 ? "➕ Ten" : "➕ One", () => { if (locked) return; if (cnt[v] >= 9) return wrong(mat); cnt[v]++; sfx.pop(); draw(); }, v === 10 ? "Add a ten-bar" : "Add a one");
    const check = btn("g1m-pill go", "✅ Check", () => {
      if (locked) return;
      const have = cnt[10] * 10 + cnt[1];
      if (have !== q.goal) { wrong(mat); return say(`You have ${have}. ${have < q.goal ? "Add some more." : "Take some away."}`); }
      locked = true; g.win(mat, q.yes);
    }, "Check");
    draw(); top.append(el("div", "g1m-eq sm", String(q.goal)), mat); bot.append(add(10), add(1), check); g.box.append(top, bot);
    g.solve = () => (cnt[10] < (q.goal / 10 | 0) ? bot.children[0] : cnt[1] < q.goal % 10 ? bot.children[1] : check)?.click();
    g.miss = () => { check.click(); return true; };
  },
  /* a number house: build the two adding sums and the two taking-away sums */
  family(g, q) {
    const top = el("div", "g1m-top"), bot = el("div", "g1m-bot g1m-fam"), lines = el("div", "g1m-sums"), tiles = el("div", "g1m-opts"), made = [], all3 = [q.a, q.b, q.c].sort((x, y) => x - y).join();
    let li = 0, slot = [], busy = false;
    const rows = range(0, 3).map(i => { const row = el("div", "g1m-sum", `<i></i><b>${i < 2 ? "+" : "−"}</b><i></i><b>=</b><i></i>`); lines.append(row); return row; });
    const mark = () => rows.forEach((r, i) => r.classList.toggle("now", i === li));
    const tb = [q.a, q.b, q.c].map(v => {
      const b = btn("g1m-b", String(v), () => {
        if (busy || li > 3) return;
        rows[li].querySelectorAll("i")[slot.length].textContent = v; slot.push(v); sfx.pop();
        if (slot.length < 3) return;
        const [x, y, z] = slot, fits = (li < 2 ? x + y === z : x - y === z) && slot.slice().sort((m, n) => m - n).join() === all3;
        if (fits && !made.includes(slot.join())) {
          made.push(slot.join()); rows[li].classList.add("ok"); slot = []; li++; mark();
          if (li === 4) g.win(lines, q.yes); else sfx.good();
          return;
        }
        busy = true; wrong(rows[li]);
        say(fits ? "You made that one. Try it the other way around." : li < 2 ? "Not quite. Add the two small numbers to make the big one." : "Not quite. Start with the biggest number.");
        g.ctx.later(() => { rows[li].querySelectorAll("i").forEach(c => { c.textContent = ""; }); slot = []; busy = false; }, 900);
      }, String(v));
      b._v = v; tiles.append(b); return b;
    });
    mark(); top.append(g1mVis(g1mHouse(q.a, q.b, q.c), "g1m-housev")); bot.append(lines, tiles); g.box.append(top, bot);
    g.solve = () => {
      if (busy) return;
      const opts = li < 2 ? [[q.a, q.b, q.c], [q.b, q.a, q.c]] : [[q.c, q.a, q.b], [q.c, q.b, q.a]], t = opts.find(o => !made.includes(o.join()));
      if (t) tb.find(b => b._v === t[slot.length]).click();
    };
    g.miss = () => { if (busy || slot.length) return false; tb[2].click(); tb[2].click(); tb[2].click(); return true; };
  },
  /* drop coins in a jar to make an amount */
  coins(g, q) {
    const top = el("div", "g1m-top"), jar = el("div", "g1m-jar"), bot = el("div", "g1m-bot g1m-ctl"), inJar = [];
    let locked = false;
    const tot = () => inJar.reduce((s, k) => s + g1mCoins[k][0], 0);
    const draw = () => {
      jar.replaceChildren(...inJar.map((k, i) => btn("g1m-coin g1m-j", g1mCoin(k), () => { if (locked) return; inJar.splice(i, 1); sfx.soft(); draw(); }, `Take out a ${k}`)));
      if (q.total) jar.append(el("b", "g1m-tot", tot() + "¢"));
    };
    const adds = q.kinds.map(k => { const b = btn("g1m-coin", g1mCoin(k) + `<span>${k}</span>`, () => { if (locked) return; if (inJar.length >= 14) { wrong(jar); return say("The jar is full. Take a coin out."); } inJar.push(k); sfx.pop(); draw(); }, `Add a ${k}`); b._k = k; bot.append(b); return b; });
    const check = btn("g1m-pill go", "✅ Check", () => {
      if (locked) return;
      const have = tot();
      if (have !== q.amt) { wrong(jar); return say(`You have ${have} cents. ${have < q.amt ? "Add some more." : "That is too much. Take some out."}`); }
      locked = true; g.win(jar, q.yes);
    }, "Check");
    draw(); bot.append(check); top.append(el("div", "g1m-eq sm", `${q.amt}¢`), jar); g.box.append(top, bot);
    g.solve = () => { const left = q.amt - tot(); (left ? adds.find(b => g1mCoins[b._k][0] <= left) : check)?.click(); };
    g.miss = () => { check.click(); return true; };
  },
  /* turn the hands to the time shown */
  clockset(g, q) {
    const top = el("div", "g1m-top"), bot = el("div", "g1m-bot g1m-ctl"), face = g1mVis(clock(12, 0), "g1m-clock");
    let h = q.h === 12 && q.m === 0 ? 6 : 12, m = 0, locked = false;
    const draw = () => { face.innerHTML = clock(h, m); };
    const hb = btn("g1m-pill", "🔴 Hour", () => { if (locked) return; h = h % 12 + 1; draw(); sfx.pop(); }, "Move the hour hand");
    const mb = btn("g1m-pill", "🔵 Minutes", () => { if (locked) return; m = (m + q.step) % 60; draw(); sfx.pop(); }, "Move the minute hand");
    const check = btn("g1m-pill go", "✅ Check", () => {
      if (locked) return;
      if (h !== q.h || m !== q.m) { wrong(face); return say(h !== q.h ? "Look at the short red hand. Which hour does it point to?" : "Look at the long blue hand."); }
      locked = true; g.win(face, q.yes);
    }, "Check");
    draw(); top.append(el("div", "g1m-eq sm", `${q.h}:${g1mPad(q.m)}`), face); bot.append(hb, mb, check); g.box.append(top, bot);
    g.solve = () => (h !== q.h ? hb : m !== q.m ? mb : check)?.click();
    g.miss = () => { if (h === q.h && m === q.m) return false; check.click(); return true; };
  },
  /* lay blocks end to end under a thing to measure it */
  blocks(g, q) {
    const top = el("div", "g1m-top"), bot = el("div", "g1m-bot g1m-ctl"), vis = g1mVis(g1mMeasure([{ kind: q.kind, len: q.len, n: 0 }]), "g1m-meas");
    let n = 0, locked = false;
    const draw = () => { vis.innerHTML = g1mMeasure([{ kind: q.kind, len: q.len, n }]); };
    const add = btn("g1m-pill", "➕ Block", () => { if (locked) return; if (n >= 10) return wrong(vis); n++; sfx.pop(); draw(); }, "Add a block");
    const del = btn("g1m-pill", "➖ Block", () => { if (locked || !n) return; n--; sfx.soft(); draw(); }, "Take a block away");
    const check = btn("g1m-pill go", "✅ Check", () => {
      if (locked) return;
      if (n !== q.len) { wrong(vis); return say(n < q.len ? "The blocks do not reach the end yet." : "Too many. The blocks go past the end."); }
      locked = true; g.win(vis, q.yes);
    }, "Check");
    top.append(vis); bot.append(add, del, check); g.box.append(top, bot);
    g.solve = () => (n < q.len ? add : n > q.len ? del : check)?.click();
    g.miss = () => { if (n === q.len) return false; check.click(); return true; };
  },
  /* count the pictures and build the bars, then answer a question about the graph */
  bars(g, q) {
    const top = el("div", "g1m-top"), pile = el("div", "g1m-heap", q.pile.map(e => `<span>${e}</span>`).join("")), chart = el("div", "g1m-bars"), heights = q.kinds.map(() => 0);
    let locked = false;
    chart.style.setProperty("--max", q.max);
    const cols = q.kinds.map((k, i) => {
      const col = el("div", "g1m-bcol"), bar = btn("g1m-bar", "", () => { if (locked || !heights[i]) return; heights[i]--; sfx.soft(); paint(); }, `Make the ${q.names[i]} bar shorter`);
      const plus = btn("g1m-plus", `<span>${k}</span>➕`, () => { if (locked || heights[i] >= q.max) return; heights[i]++; sfx.pop(); say(String(heights[i])); paint(); check(); }, `Add one to the ${q.names[i]} bar`);
      bar.style.setProperty("--c", g1mPal[(i * 2 + 1) % 8]);
      col.append(bar, plus); chart.append(col);
      return { bar, plus };
    });
    function paint() { cols.forEach((c, i) => { c.bar.style.setProperty("--h", heights[i]); c.bar.textContent = heights[i] || ""; }); }
    function check() {
      if (heights.some((h, i) => h !== q.counts[i])) return;
      locked = true; sfx.good(); burst(chart); say("Great graph!");
      g.ctx.later(() => { g.box.replaceChildren(); g1mV.pick(g, q.ask); g.ctx.prompt(q.ask.say); }, 1500);
    }
    paint(); top.append(pile, chart); g.box.append(top);
    g.solve = () => { if (locked) return; const i = heights.findIndex((h, x) => h < q.counts[x]); if (i >= 0) cols[i].plus.click(); };
    g.miss = () => false;
  }
};

/* ---------- the engine: one activity is a few rounds of one kind of question ---------- */
function g1Math(ctx, cfg) {
  const lv = cfg.lv, kind = cfg.kind, nn = G1MN[kind], n = cfg.n || (Array.isArray(nn) ? nn[lv - 1] : nn) || 5, seen = [];
  const fresh = i => { let q = G1MQ[kind](lv, i); for (let t = 0; t < 12 && seen.includes(q.key); t++) q = G1MQ[kind](lv, i); seen.push(q.key); return q; };
  if (kind === "truck") {
    /* the story goes on the sign; Sprout reads the story aloud when she is tapped */
    let cur = null;
    g1Math.cur = { solve() { const s = ctx.stage, c = s.querySelector(".bed").children.length; (c < cur.t ? s.querySelector(".lpile .rock") : s.querySelector(".lgo")).click(); }, miss: () => false };
    ctx.stage.classList.add("g1m-truck");
    ctx.onExit(() => ctx.stage.classList.remove("g1m-truck"));
    return loadTruck({ ...ctx, prompt: story => ctx.prompt("Read the story. Load that many rocks. Then press go.", story) }, { n, pile: lv === 3 ? 15 : 12, make: i => { cur = fresh(i); return { t: cur.t, say: cur.story, show: `<span class="g1m-story">${cur.story}</span>`, yes: cur.yes }; } });
  }
  const wrap = el("div", "g1m g1m-k-" + kind), box = el("div", "g1m-in");
  wrap.append(box); ctx.stage.replaceChildren(wrap);
  let r = 0, won = false;
  const g = g1Math.cur = {
    ctx, lv, box,
    win(node, yes) {
      if (won) return;
      won = true; sfx.good(); if (node) burst(node); if (yes) say(yes);
      r++; ctx.later(round, yes ? Math.max(1800, 700 + yes.length * 55) : 1000);
    }
  };
  function round() {
    ctx.pips(r, n);
    if (r >= n) return ctx.done();
    won = false; g.solve = g.miss = null;
    const q = g.q = fresh(r);
    box.replaceChildren(); box.className = "g1m-in g1m-v-" + q.view;
    g1mV[q.view](g, q);
    ctx.prompt(q.say, q.spoken);
  }
  round();
}

/* ---------- onto the Math shelf, easiest first ---------- */
const g1mMA = (icon, name, kind, lv) => A("math1", icon, name, g1Math, { kind, lv });
const g1mMathShelf = lv => [
  g1mMA("➕", "Sums to 20", "add", lv), g1mMA("➖", "Take Away to 20", "sub", lv), g1mMA("💯", "Count to 120", "chart", lv), g1mMA("📿", "Tens and Ones", "tensones", lv),
  g1mMA("🔟", "Ten More, Ten Less", "tenmore", lv), g1mMA("🐊", "Bigger Number", "bigger", lv), g1mMA("❓", "Missing Number", "missing", lv), g1mMA("🏠", "Fact Families", "family", lv),
  g1mMA("🧮", "Big Sums", "bigsum", lv), g1mMA("🍒", "Three Numbers", "three", lv), g1mMA("⚖️", "True or Not True", "truth", lv), g1mMA("🚚", "Truck Word Problems", "truck", lv),
  g1mMA("📏", "Measure and Compare", "measure", lv), g1mMA("🕧", "Half Past", "clock", lv), g1mMA("🔺", "Is It a Triangle?", "shape", lv), g1mMA("🍕", "Halves and Quarters", "parts", lv),
  g1mMA("🐸", "Skip Counting", "skip", lv), g1mMA("🪙", "Count the Coins", "coins", lv), ...(lv > 1 ? [g1mMA("📊", "Bar Graph", "bars", lv)] : [])
];
const G1_MATH = { 1: g1mMathShelf(1), 2: g1mMathShelf(2), 3: g1mMathShelf(3) };

return [G1_MATH];
})();
