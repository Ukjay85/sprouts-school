"use strict";
/* The 2nd and 3rd grade math shelves of the 1st–3rd grade room.
   Built on the first-grade math engine in g1-math.js: the questions here are plain data,
   the views show them, and g1Math runs the rounds. */
const [G2_MATH, G3_MATH] = (() => {
const { Q, V, N, run, vis: mkVis, opts: nOpts, K, F, ink, pal, gap, pad, sh, ball, clock, coin, coins, vart, vehs, part, tree, cloud, frog, bloom, house, stick, numTruck, twoTrucks } = G1M;
let uid = 0;
const rep = n => n > 0 ? range(0, n - 1) : [];
const Cap = s => s[0].toUpperCase() + s.slice(1);
const T = (x, y, s, t, c = ink, more = "") => `<text x="${F(x)}" y="${F(y)}" font-size="${s}" font-weight="800" text-anchor="middle" fill="${c}" ${more}>${t}</text>`;
const TW = (x, y, s, t, c = ink) => T(x, y, s, t, c, 'stroke="#fffdf3" stroke-width="3.4" paint-order="stroke" stroke-linejoin="round"');
const inSvg = (x, y, w, h, vb, inner) => `<svg x="${F(x)}" y="${F(y)}" width="${F(w)}" height="${F(h)}" viewBox="${vb}" overflow="visible">${inner}</svg>`;

/* ---------- backgrounds: every picture sits in a framed scene ---------- */
const frame = (w, h, inner, label) => { const id = "g2c" + (++uid); return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label || "picture"}"><defs><clipPath id="${id}"><rect x="2" y="2" width="${w - 4}" height="${h - 4}" rx="12"/></clipPath></defs><g clip-path="url(#${id})">${inner}</g><rect x="2" y="2" width="${w - 4}" height="${h - 4}" rx="12" fill="none" ${K(3.4)}/></svg>`; };
const sky = (w, gy) => `<rect width="${w}" height="${gy}" fill="#cdeafb"/><rect width="${w}" height="${F(gy * .42)}" fill="#b6dff8"/>${cloud(w * .2, Math.max(14, gy * .3), .7)}${cloud(w * .74, Math.max(11, gy * .2), .55)}`;
const hills = (w, gy) => `<path d="M0 ${gy}V${gy - 10}Q${F(w * .18)} ${gy - 30} ${F(w * .4)} ${gy - 12}T${F(w * .78)} ${gy - 14}T${w} ${gy - 8}V${gy}Z" fill="#9bd27e"/>`;
const ground = (w, h, gy, c = "#7cc25f", l = "#a5dc8f", d = "#4f9a3c") => `<rect y="${gy}" width="${w}" height="${h - gy}" fill="${c}"/><path d="M0 ${gy}H${w}" stroke="${ink}" stroke-width="2.4"/><path d="M0 ${gy + 3.6}H${w}" stroke="${l}" stroke-width="2.4"/>${rep(Math.floor(w / 34) + 1).map(i => `<path d="M${8 + i * 34} ${F(gy + 13 + i % 3 * 6)}l3 -6l3 6" fill="none" stroke="${d}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`).join("")}`;
const field = (w, h, gy) => sky(w, gy) + hills(w, gy) + ground(w, h, gy);
const lawn = (w, h) => `<rect width="${w}" height="${h}" fill="#8fce72"/>${rep(Math.floor(w / 30) * Math.ceil(h / 40)).map(i => { const c = Math.floor(w / 30), x = 12 + i % c * 30 + (i / c | 0) % 2 * 13, y = 18 + (i / c | 0) * 40 + i % 3 * 5; return `<path d="M${x} ${y}l3 -6l3 6" fill="none" stroke="#5aa847" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`; }).join("")}`;
const wood = (w, h) => `<rect width="${w}" height="${h}" fill="#ecc98f"/>${rep(Math.ceil(h / 26) + 1).map(i => `<path d="M0 ${i * 26}H${w}" stroke="#d3a667" stroke-width="2"/><path d="M${(20 + i * 53) % (w - 60)} ${i * 26 + 9}h38M${(150 + i * 71) % (w - 40)} ${i * 26 + 17}h24" stroke="#deb579" stroke-width="2" stroke-linecap="round"/>`).join("")}`;
const dirt = (w, h, gy) => sky(w, gy) + `<path d="M0 ${gy}V${gy - 8}Q${F(w * .3)} ${gy - 24} ${F(w * .55)} ${gy - 10}T${w} ${gy - 12}V${gy}Z" fill="#e2c79b"/>` + ground(w, h, gy, "#cfa06a", "#e3bd8a", "#a97c48");
const lot = (w, h) => `<rect width="${w}" height="${h}" fill="#9097a8"/>${rep(40).map(i => `<circle cx="${(i * 37 + 9) % w}" cy="${22 + (i * 53) % (h - 26)}" r="1" fill="#7d8496"/>`).join("")}<rect width="${w}" height="17" fill="#7cc25f"/><path d="M0 17H${w}" stroke="${ink}" stroke-width="2.4"/>${rep(Math.floor(w / 46) + 1).map(i => `<circle cx="${20 + i * 46}" cy="9" r="7.5" fill="#4f9a3c" ${K(1.6)}/><circle cx="${18 + i * 46}" cy="6.500" r="2.400" fill="#8fd074"/>`).join("")}`;
const paper = (w, h) => `<rect width="${w}" height="${h}" fill="#fffdf3"/><path d="${range(1, Math.floor(w / 15)).map(i => `M${i * 15} 0V${h}`).join("")}${range(1, Math.floor(h / 15)).map(i => `M0 ${i * 15}H${w}`).join("")}" stroke="#e6edf8" stroke-width="1"/>`;
const kitchen = (w, h, gy) => `<rect width="${w}" height="${gy}" fill="#d9eef7"/><path d="${range(1, Math.floor(w / 24)).map(i => `M${i * 24} 0V${gy}`).join("")}${range(1, Math.floor(gy / 24)).map(i => `M0 ${i * 24}H${w}`).join("")}" stroke="#fff" stroke-width="2"/><rect y="${gy}" width="${w}" height="${h - gy}" fill="#c98a4b"/><path d="M0 ${gy}H${w}" stroke="${ink}" stroke-width="2.4"/><path d="M0 ${gy + 3.6}H${w}" stroke="#e3b07a" stroke-width="2.400"/>`;

/* ---------- base-ten blocks ---------- */
const B10 = { h: ["#4da6f0", "#a9d6fb", "#1f6fc0"], t: ["#5fb04a", "#a5dc8f", "#3f8a35"], o: ["#f4b41a", "#ffe590", "#c98f14"], x: ["#f2685f", "#ffaaa2", "#c9423f"], y: ["#f77fb0", "#ffc9de", "#d6336c"] };
const flat = (x, y, s, k = "h") => { const [c, l, d] = B10[k]; return `<rect x="${F(x + 1.5)}" y="${F(y + 2)}" width="${s}" height="${s}" rx="2" fill="${sh}"/><rect x="${F(x)}" y="${F(y)}" width="${s}" height="${s}" rx="2" fill="${c}" ${K(1.8)}/><path d="${range(1, 9).map(i => `M${F(x + i * s / 10)} ${F(y + 1)}V${F(y + s - 1)}M${F(x + 1)} ${F(y + i * s / 10)}H${F(x + s - 1)}`).join("")}" stroke="${d}" stroke-width=".7"/><path d="M${F(x + 2.5)} ${F(y + 2.4)}H${F(x + s - 2.5)}" stroke="${l}" stroke-width="1.6" stroke-linecap="round"/>`; };
const rod = (x, y, L, k = "t", wd = 6.5) => { const [c, l, d] = B10[k]; return `<rect x="${F(x)}" y="${F(y)}" width="${wd}" height="${L}" rx="1.6" fill="${c}" ${K(1.6)}/><path d="${range(1, 9).map(i => `M${F(x + .8)} ${F(y + i * L / 10)}H${F(x + wd - .8)}`).join("")}" stroke="${d}" stroke-width=".7"/><path d="M${F(x + 1.8)} ${F(y + 2)}V${F(y + L - 2)}" stroke="${l}" stroke-width="1.2" stroke-linecap="round"/>`; };
const unit = (x, y, k = "o", s = 7) => { const [c, l] = B10[k]; return `<rect x="${F(x)}" y="${F(y)}" width="${s}" height="${s}" rx="1.4" fill="${c}" ${K(1.5)}/><path d="M${F(x + 1.5)} ${F(y + 1.8)}h${F(s - 3)}" stroke="${l}" stroke-width="1.1" stroke-linecap="round"/>`; };
const blocksPic = (h, t, o) => frame(300, 120, wood(300, 120) + rep(h).map(i => flat(12 + i * 11, 28 + i * 3, 40)).join("") + rep(t).map(i => rod(164 + i * 9.5, 28, 64)).join("") + rep(o).map(i => unit(256 + (i / 5 | 0) * 12, 28 + i % 5 * 13, "o", 8.5)).join(""), "hundreds, tens and ones blocks");
const colPic = (k, n) => `<svg viewBox="0 0 100 100" aria-hidden="true">${k === "h" ? rep(n).map(i => flat(4 + i * 6.4, 6 + i * 5.6, 40)).join("") : k === "t" ? rep(n).map(i => rod(6 + i * 10, 8, 84, "t", 7.5)).join("") : rep(n).map(i => unit(12 + i % 3 * 28, 12 + (i / 3 | 0) * 28, "o", 20)).join("")}</svg>`;
/* two numbers as tens and ones: adding shows both, taking away shows one ten already traded for ten ones */
function tradePic(a, b, sub) {
  let s = wood(300, 120);
  if (!sub) [[a, "t", "o", 8], [b, "x", "x", 64]].forEach(([v, kt, ko, y]) => { s += rep(v / 10 | 0).map(i => rod(16 + i * 10.5, y, 46, kt)).join("") + rep(v % 10).map(i => unit(140 + i * 11, y + 19, ko, 8.5)).join("") + TW(262, y + 30, 17, v); });
  else {
    const tc = (a / 10 | 0) - 1, oc = a % 10 + 10, tb = b / 10 | 0, ob = b % 10, cut = (x, y, w, h) => `<path d="M${F(x - 1.5)} ${F(y + h + 1.5)}L${F(x + w + 1.5)} ${F(y - 1.5)}" stroke="#e03131" stroke-width="2.6" stroke-linecap="round"/>`;
    s += rep(tc).map(i => `<g${i >= tc - tb ? ' opacity=".5"' : ""}>${rod(16 + i * 10.5, 30, 60)}</g>${i >= tc - tb ? cut(16 + i * 10.5, 30, 6.5, 60) : ""}`).join("");
    s += `<rect x="134" y="26" width="116" height="17" rx="5" fill="#fff3c4" stroke="#ffb21f" stroke-width="1.6" stroke-dasharray="4 3"/>`;
    s += rep(oc).map(i => { const x = 140 + i % 10 * 11, y = i < 10 ? 30 : 56, gone = i >= oc - ob; return `<g${gone ? ' opacity=".5"' : ""}>${unit(x, y, i < 10 ? "o" : "o", 8.5)}</g>${gone ? cut(x, y, 8.5, 8.5) : ""}`; }).join("");
    s += TW(192, 20, 9.5, "one ten traded for ten ones", "#b06a00");
  }
  return frame(300, 120, s, "tens and ones blocks");
}

/* ---------- number line with a hopping frog ---------- */
function hopPic(a, b, back) {
  const end = back ? a - b : a + b, lo = Math.floor(Math.min(a, end) / 10) * 10, hi = Math.ceil((Math.max(a, end) + 1) / 10) * 10, u = 268 / (hi - lo), X = v => 16 + (v - lo) * u, y = 84, d = back ? -1 : 1;
  const arc = (from, to, lab, c) => { const x1 = X(from), x2 = X(to), hg = Math.min(30, Math.abs(x2 - x1) * .5 + 9); return `<path d="M${F(x1)} ${y - 8}Q${F((x1 + x2) / 2)} ${F(y - 8 - hg * 2)} ${F(x2)} ${y - 8}" fill="none" stroke="${c}" stroke-width="2.8" stroke-linecap="round" stroke-dasharray=".5 5.5"/>${TW((x1 + x2) / 2, y - 11 - hg, 9, lab, c)}`; };
  let at = a, arcs = "";
  rep(b / 10 | 0).forEach(() => { arcs += arc(at, at + d * 10, (back ? "−" : "+") + "10", "#c2255c"); at += d * 10; });
  if (b % 10) arcs += arc(at, end, (back ? "−" : "+") + b % 10, "#1864ab");
  const ticks = range(lo, hi).map(v => `M${F(X(v))} ${y - (v % 10 ? v % 5 ? 2.5 : 4 : 0)}V${y + (v % 10 ? v % 5 ? 2.5 : 4 : 8)}`).join("");
  const labels = range(lo / 10, hi / 10).map(k => TW(X(k * 10), y + 21, 11, k * 10)).join("");
  const flag = `<path d="M${F(X(end))} ${y}V${y - 26}" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/><rect x="${F(X(end) - 9)}" y="${y - 42}" width="18" height="17" rx="4" fill="#fff3c4" ${K(2)}/>${T(X(end), y - 29, 13, "?", "#d6336c")}`;
  return frame(300, 120, field(300, 120, y) + `<path d="${ticks}" stroke="${ink}" stroke-width="1.5" stroke-linecap="round"/>` + labels + arcs + flag + frog(X(a), y - 1) + TW(X(a) - d * 13, y - 25, 10.5, a, "#2f6b28"), "number line");
}

/* ---------- a garden planted in rows ---------- */
const PLANT = {
  lettuce: (x, y) => `<ellipse cx="${x}" cy="${y + 2}" rx="10" ry="3" fill="rgba(43,35,80,.22)"/><circle cx="${x}" cy="${y - 5}" r="9" fill="#4f9a3c" ${K(1.6)}/>${[[-5, -7], [5, -7], [0, -11], [-3, -1], [4, -2]].map(([p, q]) => `<circle cx="${x + p}" cy="${y + q}" r="4.200" fill="#8fd074"/>`).join("")}<circle cx="${x}" cy="${y - 6}" r="3" fill="#c5eeb0"/>`,
  carrot: (x, y) => `<ellipse cx="${x}" cy="${y + 2}" rx="8" ry="2.600" fill="rgba(43,35,80,.22)"/><path d="M${x} ${y - 2}q-9 -7 -7 -16q5 4 7 11q-1 -9 0 -16q3 7 1 16q3 -7 8 -10q1 8 -9 15z" fill="#5fb04a" ${K(1.4)}/><path d="M${x - 5.500} ${y}a5.500 4.500 0 0 1 11 0z" fill="#f08a24" ${K(1.4)}/><path d="M${x - 2.500} ${y - 2.600}h2" stroke="#ffc078" stroke-width="1.200" stroke-linecap="round"/>`,
  flower: (x, y) => `<ellipse cx="${x}" cy="${y + 2}" rx="7" ry="2.400" fill="rgba(43,35,80,.22)"/>${bloom(x, y - 15)}`
};
function gardenPic(r, c, kind) {
  const w = 300, rh = 38, h = 26 + r * rh, cw = Math.min(40, 260 / c), x0 = 150 - (c - 1) * cw / 2;
  let s = `<rect width="${w}" height="${h}" fill="#8fce72"/><rect x="10" y="9" width="${w - 20}" height="${h - 18}" rx="9" fill="#a9754a" ${K(2.4)}/>`;
  s += rep(r).map(i => `<rect x="15" y="${16 + i * rh}" width="${w - 30}" height="${rh - 6}" rx="8" fill="#8f5f3a"/><path d="M22 ${19.500 + i * rh}H${w - 22}" stroke="#b98a5e" stroke-width="2" stroke-linecap="round" stroke-dasharray="14 9"/>`).join("");
  s += rep(r * c).map(i => { const x = F(x0 + i % c * cw), y = 42 + (i / c | 0) * rh; return `<g class="g1m-c g2m-cnt"><g transform="translate(${x} ${y}) scale(1.45) translate(${-x} ${-y})">${PLANT[kind](+x, y)}</g><text x="${x}" y="${y - 3}" font-size="11" font-weight="800" text-anchor="middle" fill="#fff" stroke="${ink}" stroke-width="2.6" paint-order="stroke"></text></g>`; }).join("");
  return frame(w, h, s, "garden");
}

/* ---------- a parking lot: cars park in pairs ---------- */
function lotPic(n) {
  const cols = Math.ceil(n / 2), cw = Math.min(46, 284 / cols), x0 = 150 - cols * cw / 2, cwd = cw - 7, ch = cwd * 30 / 44;
  let s = lot(300, 120) + range(0, cols).map(i => `<path d="M${F(x0 + i * cw)} 24V112" stroke="#fffdf3" stroke-width="2" stroke-linecap="round"/>`).join("") + `<path d="M${F(x0)} 68H${F(x0 + cols * cw)}" stroke="#ffd21f" stroke-width="2" stroke-dasharray="7 6"/>`;
  s += rep(n).map(i => inSvg(x0 + (i / 2 | 0) * cw + 3.5, (i % 2 ? 92 : 48) - ch / 2 - 2, cwd, ch, "0 0 44 30", vart.car())).join("");
  if (n % 2) s += `<rect x="${F(x0 + (cols - 1) * cw + 4)}" y="76" width="${F(cw - 8)}" height="30" rx="5" fill="none" stroke="#fff3c4" stroke-width="2" stroke-dasharray="4 4"/>`;
  return frame(300, 120, s, "parking lot");
}

/* ---------- a road sign with a number, for skip counting ---------- */
const sign = v => `<svg class="g2m-sign" viewBox="0 0 60 58" aria-hidden="true"><ellipse cx="30" cy="55" rx="13" ry="2.400" fill="${sh}"/><rect x="27" y="32" width="6" height="23" fill="#aeb4c2" ${K(2)}/><rect x="4" y="4" width="52" height="33" rx="6" fill="#2f9e5a" ${K(3)}/><path d="M9 10Q9 8.500 11 8.500H40" fill="none" stroke="#8ce0ab" stroke-width="1.800" stroke-linecap="round"/><rect x="8" y="8" width="44" height="25" rx="3.500" fill="none" stroke="#fff" stroke-width="1.800"/><text x="30" y="${String(v).length > 2 ? 27 : 28}" font-size="${String(v).length > 2 ? 18 : 21}" font-weight="800" text-anchor="middle" fill="#fff">${v}</text></svg>`;

/* ---------- money and the farm stand ---------- */
const VAL = { five: 500, one: 100, quarter: 25, dime: 10, nickel: 5, penny: 1 };
const billIn = v => `<rect x="4" y="6" width="78" height="36" rx="4" fill="#3f8a35"/><rect x="2" y="2" width="78" height="36" rx="4" fill="#c4e6ae" ${K(2.2)}/><rect x="6" y="6" width="70" height="28" rx="2.500" fill="none" stroke="#4f9a3c" stroke-width="1.400"/><ellipse cx="41" cy="20" rx="13" ry="10.500" fill="#e8f6dc" stroke="#4f9a3c" stroke-width="1.400"/><text x="41" y="26" font-size="17" font-weight="800" text-anchor="middle" fill="#2f6b28">${v}</text><text x="13" y="17" font-size="8.500" font-weight="800" text-anchor="middle" fill="#2f6b28">${v}</text><text x="69" y="31" font-size="8.500" font-weight="800" text-anchor="middle" fill="#2f6b28">${v}</text><path d="M8 9H30" stroke="#fff" stroke-width="1.400" stroke-linecap="round" opacity=".8"/>`;
const bill = v => `<svg viewBox="0 0 84 44" aria-hidden="true">${billIn(v)}</svg>`;
const cash = k => k === "one" ? bill(1) : k === "five" ? bill(5) : coin(k);
const cashIn = (k, x, y, s = 1) => k === "one" || k === "five" ? inSvg(x, y, 50 * s, 26 * s, "0 0 84 44", billIn(k === "one" ? 1 : 5)) : inSvg(x, y, 27 * s, 28 * s, "0 0 48 50", coin(k).replace(/^<svg[^>]*>|<\/svg>$/g, ""));
const fmt = c => c < 100 ? `${c}¢` : `$${(c / 100).toFixed(2)}`;
const moneySay = c => { const d = c / 100 | 0, r = c % 100, D = `${d} ${d === 1 ? "dollar" : "dollars"}`, C = `${r} ${r === 1 ? "cent" : "cents"}`; return d && r ? `${D} and ${C}.` : d ? `${D}.` : `${C}.`; };
/* things sold at the farm stand, each drawn in a 60 by 60 box standing on y = 56 */
const ITEM = {
  apples: () => `<path d="M8 30H52L47 55H13Z" fill="#c98a4b" ${K(2.4)}/><path d="M11 38H49M13 46H47" stroke="#9a6a3c" stroke-width="1.600"/><path d="M18 31L21 55M30 31V55M42 31L39 55" stroke="#9a6a3c" stroke-width="1.400"/>${[[17, 25], [30, 22], [43, 25], [23, 17], [37, 17]].map(([x, y]) => ball(x, y, 7.5, "#f2685f", "#c9423f", 1.8)).join("")}<path d="M30 11q3 -5 7 -3" fill="none" stroke="#3f8a35" stroke-width="2" stroke-linecap="round"/>`,
  honey: () => `<rect x="14" y="20" width="32" height="36" rx="8" fill="#f4b41a" ${K(2.4)}/><path d="M17 44Q30 50 43 44V49Q43 53.500 38 53.500H22Q17 53.500 17 49Z" fill="#d8920c"/><rect x="18" y="30" width="24" height="15" rx="3" fill="#fffdf3" ${K(1.6)}/><path d="M26 34.500l4 -2.400l4 2.400v4.800l-4 2.400l-4 -2.400z" fill="#f4b41a" ${K(1.2)}/><rect x="12" y="11" width="36" height="11" rx="3.500" fill="#e8574a" ${K(2.4)}/><path d="M16 14.500H38" stroke="#ffaaa2" stroke-width="1.800" stroke-linecap="round"/><path d="M18 24V28" stroke="#ffe590" stroke-width="2.400" stroke-linecap="round"/>`,
  bread: () => `<ellipse cx="31" cy="55" rx="25" ry="3" fill="${sh}"/><path d="M6 42C2 26 14 18 30 18C46 18 58 26 54 42Q54 54 46 54H14Q6 54 6 42Z" fill="#d9964a" ${K(2.4)}/><path d="M10 44Q30 50 50 44Q50 51.500 45 51.500H15Q10 51.500 10 44Z" fill="#b8742e"/><path d="M17 26l6 9M28 23l6 10M40 25l5 9" stroke="#f5d6a0" stroke-width="3.400" stroke-linecap="round"/><path d="M12 30Q16 23 24 21.500" fill="none" stroke="#f0bb7a" stroke-width="2" stroke-linecap="round"/>`,
  carrots: () => `<ellipse cx="30" cy="55.500" rx="20" ry="2.600" fill="${sh}"/>${[[-13, -9], [0, 0], [13, 9]].map(([dx, r]) => `<g transform="translate(${30 + dx} 0) rotate(${r} 0 30)"><path d="M0 24q-7 -8 -5 -17q4 4 5 10q0 -9 1 -14q3 6 1 14q3 -6 6 -8q0 9 -8 15z" fill="#5fb04a" ${K(1.6)}/><path d="M-6 24Q0 20 6 24L1.500 53Q0 55.500 -1.500 53Z" fill="#f08a24" ${K(2.2)}/><path d="M-2.600 31h3.600M-1.800 39h3" stroke="#c9660f" stroke-width="1.400" stroke-linecap="round"/><path d="M-3.400 26.500V34" stroke="#ffc078" stroke-width="1.600" stroke-linecap="round"/></g>`).join("")}<path d="M12 27Q30 33 48 27" fill="none" stroke="#9a6a3c" stroke-width="3" stroke-linecap="round"/>`,
  milk: () => `<ellipse cx="30" cy="55.500" rx="15" ry="2.600" fill="${sh}"/><path d="M23 8H37V17Q44 23 44 31V50Q44 55 39 55H21Q16 55 16 50V31Q16 23 23 17Z" fill="#fffdf3" ${K(2.4)}/><path d="M18.500 34Q30 38 41.500 34V50Q41.500 52.500 39 52.500H21Q18.500 52.500 18.500 50Z" fill="#e3f0fb"/><rect x="21" y="5" width="18" height="6.500" rx="2" fill="#3f9be8" ${K(2.2)}/><rect x="20" y="33" width="20" height="13" rx="2.500" fill="#a9d6fb" ${K(1.5)}/><path d="M24 39.500h12" stroke="#1f6fc0" stroke-width="2" stroke-linecap="round"/><path d="M20.500 27V21.500" stroke="#fff" stroke-width="2.400" stroke-linecap="round"/>`,
  melon: () => `<ellipse cx="30" cy="55.500" rx="24" ry="3" fill="${sh}"/><ellipse cx="30" cy="36" rx="26" ry="20" fill="#3f8a35" ${K(2.4)}/><path d="M12 24Q8 36 12 48M21 18Q16 36 21 54M30 16V56M39 18Q44 36 39 54M48 24Q52 36 48 48" fill="none" stroke="#8fd074" stroke-width="2.600" stroke-linecap="round"/><path d="M9 30Q12 21 21 18" fill="none" stroke="#c5eeb0" stroke-width="2" stroke-linecap="round"/><path d="M30 16q1 -6 6 -7" fill="none" stroke="#6b4a2a" stroke-width="2.400" stroke-linecap="round"/>`,
  flour: () => `<ellipse cx="30" cy="55.500" rx="20" ry="2.600" fill="${sh}"/><path d="M13 16Q30 21 47 16L49 50Q49 55 44 55H16Q11 55 11 50Z" fill="#f3ead8" ${K(2.4)}/><path d="M13.500 44Q30 49 46.500 44L47 50Q47 53 44 53H16Q13 53 13 50Z" fill="#dccfb4"/><path d="M15 9H45L47 16Q30 21 13 16Z" fill="#fffdf3" ${K(2.4)}/><rect x="19" y="25" width="22" height="16" rx="3" fill="#f4b41a" ${K(1.6)}/><path d="M30 28v10M26 31q4 1 4 4M34 31q-4 1 -4 4" fill="none" stroke="#8a5a00" stroke-width="1.600" stroke-linecap="round"/>`
};
const ITEM_NAME = { apples: "basket of apples", honey: "jar of honey", bread: "loaf of bread", carrots: "bunch of carrots", milk: "bottle of milk", melon: "watermelon", flour: "bag of flour" };
function standPic(item, price, paid) {
  let s = field(300, 130, 96);
  s += `<path d="M34 40V100M266 40V100" stroke="${ink}" stroke-width="7" stroke-linecap="round"/><path d="M34 40V100M266 40V100" stroke="#c98a4b" stroke-width="3.600" stroke-linecap="round"/>`;
  s += `<path d="M20 14H280L292 38H8Z" fill="#fffdf3" ${K(2.6)}/>${rep(7).map(i => { const j = i * 2 + 1, tx = v => F(20 + v * 260 / 15), bx = v => F(8 + v * 284 / 15); return `<path d="M${tx(j)} 14H${tx(j + 1)}L${bx(j + 1)} 38H${bx(j)}Z" fill="#22b0a8"/>`; }).join("")}<path d="M8 38q11.800 12 23.600 0q11.800 12 23.600 0q11.800 12 23.600 0q11.800 12 23.600 0q11.800 12 23.600 0q11.800 12 23.600 0q11.800 12 23.600 0q11.800 12 23.600 0q11.800 12 23.600 0q11.800 12 23.600 0q11.800 12 23.600 0q11.800 12 23.600 0" fill="#fffdf3" ${K(2.2)}/><path d="M20 14H280L292 38H8Z" fill="none" ${K(2.6)}/>`;
  s += `<rect x="18" y="84" width="264" height="14" rx="3" fill="#e2a85a" ${K(2.6)}/><path d="M22 88H230" stroke="#f3cf95" stroke-width="2" stroke-linecap="round"/><rect x="26" y="98" width="248" height="34" fill="#c98a4b" ${K(2.6)}/><path d="M26 109H274M26 120H274" stroke="#9a6a3c" stroke-width="1.600"/>`;
  s += inSvg(paid ? 84 : 112, 22, 66, 66, "0 0 60 60", ITEM[item]());
  const tx = paid ? 176 : 206;
  s += `<path d="M${tx} 38V50" stroke="${ink}" stroke-width="1.600"/><g transform="rotate(-5 ${tx} 62)"><rect x="${tx - 31}" y="49" width="62" height="27" rx="5" fill="#fff3c4" ${K(2.2)}/><circle cx="${tx}" cy="54" r="2" fill="#fff" ${K(1.2)}/>${T(tx, 71, 17, fmt(price), "#c2255c")}</g>`;
  if (paid) s += inSvg(222, 56, 58, 30, "0 0 84 44", billIn(paid / 100));
  s += inSvg(32, 58, 30, 30, "0 0 60 60", ITEM[item === "carrots" ? "apples" : "carrots"]());
  return frame(300, 130, s, "farm stand");
}
function moneyPic(set) {
  const bills = set.filter(k => VAL[k] >= 100), cs = set.filter(k => VAL[k] < 100);
  let s = wood(300, 110), x = 14;
  bills.forEach((k, i) => { s += cashIn(k, x, 16 + i % 2 * 8); x += 56; });
  const per = Math.min(32, (286 - x) / Math.max(1, Math.ceil(cs.length / 2)));
  cs.forEach((k, i) => { s += cashIn(k, x + (i / 2 | 0) * per + (i % 2 ? per * .3 : 0), i % 2 ? 62 : 26, 1.15); });
  return frame(300, 110, s, "money on the table");
}

/* ---------- a ruler with something to measure ---------- */
function rulerPic(kind, len, inch, start) {
  const u = inch ? 44 : 17.6, z = inch ? 20 : 18, max = inch ? 6 : 15, y = 62;
  let s = wood(300, 112) + `<rect x="10" y="${y + 3}" width="282" height="34" rx="4" fill="${sh}"/><rect x="8" y="${y}" width="282" height="34" rx="4" fill="#ffd95a" ${K(2.4)}/><path d="M12 ${y + 29}H286" stroke="#e8b018" stroke-width="3"/>`;
  s += `<path d="${range(0, max * (inch ? 4 : 2)).map(i => { const per = inch ? 4 : 2, big = i % per === 0, mid = inch && i % 2 === 0; return `M${F(z + i * u / per)} ${y}v${big ? 11 : mid ? 7.5 : 5}`; }).join("")}" stroke="${ink}" stroke-width="1.400" stroke-linecap="round"/>`;
  s += range(0, max).map(i => T(z + i * u, y + 23, inch ? 12 : 9, i)).join("") + T(inch ? 272 : 276, y - 6, 9, inch ? "inches" : "cm", "#8a5a00");
  const x1 = z + start * u, x2 = x1 + len * u;
  s += `<path d="M${F(x1)} 50V${y}M${F(x2)} 50V${y}" stroke="#d6336c" stroke-width="1.600" stroke-dasharray="3 3"/>` + stick(kind, x1, 26, len * u);
  return frame(300, 112, s, "ruler");
}

/* ---------- fractions ---------- */
const FN = { 2: ["half", "halves"], 3: ["third", "thirds"], 4: ["fourth", "fourths"], 6: ["sixth", "sixths"], 8: ["eighth", "eighths"] }, NW = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const fname = (n, d) => `${NW[n]} ${FN[d][n === 1 ? 0 : 1]}`;
const fr = (n, d) => `<span class="g2m-fr"><b>${n}</b><b>${d}</b></span>`;
const FC = [["#f2685f", "#ffaaa2", "#c9423f"], ["#3f9be8", "#a9d6fb", "#1f6fc0"], ["#5fb04a", "#a5dc8f", "#3f8a35"], ["#f4b41a", "#ffe590", "#c98f14"]];
const fbarIn = (n, d, c = 0, w = 200, y = 0) => { const [m, l, dk] = FC[c % 4], sw = (w - 12) / d; return `<rect x="4" y="${y + 6}" width="${w - 6}" height="31" rx="6" fill="${sh}"/><rect x="2" y="${y + 3}" width="${w - 4}" height="31" rx="6" fill="#c98a4b" ${K(2.6)}/>${rep(d).map(i => `<rect x="${F(7 + i * sw)}" y="${y + 7}" width="${F(sw - 2)}" height="23" rx="3" fill="${i < n ? m : "#fbe8bf"}" stroke="${i < n ? dk : "#d9b98a"}" stroke-width="1.400"/>${i < n ? `<path d="M${F(10 + i * sw)} ${y + 10.500}h${F(Math.max(1, sw - 8))}" stroke="${l}" stroke-width="2" stroke-linecap="round"/>` : ""}`).join("")}`; };
const fbar = (n, d, c, w = 200) => `<svg viewBox="0 0 ${w} 40" aria-hidden="true">${fbarIn(n, d, c, w)}</svg>`;
const twoBars = (n1, d1, n2, d2) => `<svg viewBox="0 0 240 88" role="img" aria-label="two fraction bars">${fbarIn(n1, d1, 0, 240)}${fbarIn(n2, d2, 1, 240, 46)}</svg>`;
function flinePic(d, n, max) {
  const X = v => 24 + v * 252 / max, y = 74;
  let s = field(300, 112, y) + `<path d="M${X(0)} ${y}H${X(max)}" stroke="${ink}" stroke-width="3" stroke-linecap="round"/><path d="${range(0, d * max).map(i => `M${F(X(i / d))} ${y - (i % d ? 6 : 10)}V${y + (i % d ? 6 : 10)}`).join("")}" stroke="${ink}" stroke-width="2.200" stroke-linecap="round"/>`;
  s += range(0, max).map(i => TW(X(i), y + 27, 14, i)).join("");
  s += `<path d="M${F(X(n / d))} ${y}V${y - 34}" stroke="${ink}" stroke-width="2.400" stroke-linecap="round"/><path d="M${F(X(n / d))} ${y - 34}h20l-5 7l5 7h-20z" fill="#f2685f" ${K(2)}/><circle cx="${F(X(n / d))}" cy="${y}" r="4.500" fill="#ffd21f" ${K(2)}/>`;
  return frame(300, 112, s, "number line");
}

/* ---------- a hill for rounding: the car rolls to the nearest end ---------- */
function hillPic(n, lo, hi) {
  const t = (n - lo) / (hi - lo), P = k => [30 + 240 * k, (1 - k) * (1 - k) * 98 + 2 * k * (1 - k) * -6 + k * k * 98], [x, y] = P(t), ang = Math.atan2(208 * (2 * t - 1), 240) * 180 / Math.PI;
  let s = sky(300, 98) + `<path d="M30 98Q150 -6 270 98Z" fill="#8fce72"/><path d="M30 98Q150 -6 270 98" fill="none" stroke="${ink}" stroke-width="9" stroke-linecap="round"/><path d="M30 98Q150 -6 270 98" fill="none" stroke="#8d93a3" stroke-width="5.400" stroke-linecap="round"/><path d="M30 98Q150 -6 270 98" fill="none" stroke="#fff" stroke-width="1" stroke-dasharray="6 7"/>` + ground(300, 124, 98);
  s += range(0, 10).map(i => { const [a, b] = P(i / 10); return `<circle cx="${F(a)}" cy="${F(b)}" r="${i === 5 ? 3.4 : 2.2}" fill="${i === 5 ? "#ffd21f" : "#fffdf3"}" ${K(1.2)}/>`; }).join("");
  const post = (px, v) => `<path d="M${px} 98V110" stroke="${ink}" stroke-width="3" stroke-linecap="round"/><rect x="${px - 21}" y="100" width="42" height="19" rx="5" fill="#2f9e5a" ${K(2.2)}/>${T(px, 114.500, 13, v, "#fff")}`;
  s += post(30, lo) + post(270, hi) + TW(150, 62, 10, (lo + hi) / 2, "#8a5a00");
  s += `<g transform="translate(${F(x)} ${F(y)}) rotate(${F(ang)})">${inSvg(-17, -27, 34, 23.2, "0 0 44 30", vart.car())}</g>`;
  s += `<rect x="${F(Math.min(262, Math.max(38, x)) - 19)}" y="${F(Math.max(4, y - 53))}" width="38" height="19" rx="6" fill="#fff3c4" ${K(2)}/>${T(Math.min(262, Math.max(38, x)), Math.max(4, y - 53) + 14.5, 13, n, "#c2255c")}`;
  return frame(300, 124, s, "hill");
}

/* ---------- crates, apples and trucks ---------- */
const crate = (x, y, s = 14) => `<rect x="${F(x)}" y="${F(y)}" width="${s}" height="${s}" rx="${F(s * .12)}" fill="#d9a55a" ${K(Math.max(1.2, s * .11))}/><path d="M${F(x + 1)} ${F(y + s * .36)}H${F(x + s - 1)}M${F(x + 1)} ${F(y + s * .68)}H${F(x + s - 1)}" stroke="#a9773a" stroke-width="${F(Math.max(.8, s * .07))}"/><path d="M${F(x + s * .16)} ${F(y + s * .17)}H${F(x + s * .7)}" stroke="#f3cf95" stroke-width="${F(Math.max(.9, s * .09))}" stroke-linecap="round"/>`;
function groupsPic(a, b) {
  const cols = Math.min(a, 5), rows = Math.ceil(a / 5), h = 18 + rows * 56, x0 = 150 - cols * 29;
  const one = (x, y) => `<rect x="${x + 2}" y="${y + 36}" width="52" height="8" rx="3" fill="rgba(43,35,80,.2)"/><path d="M${x} ${y + 6}H${x + 54}L${x + 51} ${y + 40}H${x + 3}Z" fill="#d9a55a" ${K(2.2)}/><path d="M${x + 1} ${y + 28}H${x + 53}" stroke="#a9773a" stroke-width="1.600"/><rect x="${x + 3.500}" y="${y + 8.500}" width="47" height="17" rx="2" fill="#7a4f28"/>${rep(b).map(i => ball(x + 8 + i % 5 * 9.5, y + 13 + (i / 5 | 0) * 8, 4.3, "#f2685f", "#c9423f", 1.1)).join("")}<path d="M${x + 6} ${y + 33}H${x + 40}" stroke="#f3cf95" stroke-width="1.800" stroke-linecap="round"/>`;
  return frame(300, h, lawn(300, h) + rep(a).map(i => one(x0 + i % 5 * 58 + 2, 10 + (i / 5 | 0) * 56)).join(""), "crates of apples");
}
function dotsPic(r, c) {
  const u = Math.min(24, 250 / c, 150 / r), h = Math.round(r * u + 26), x0 = 150 - (c - 1) * u / 2;
  return frame(300, h, paper(300, h) + rep(r * c).map(i => ball(x0 + i % c * u, 13 + u / 2 + (i / c | 0) * u, u * .36, pal[(i / c | 0) % 2 ? 5 : 0], pal[(i / c | 0) % 2 ? 5 : 0], 1.4)).join(""), "rows of dots");
}
/* a flatbed truck from the side, carrying n crates */
const flatbed = (n, ci = 0) => { const [c, l, d] = [["#3f9be8", "#a9d6fb", "#1f6fc0"], ["#f2685f", "#ffaaa2", "#c9423f"], ["#5fb04a", "#a5dc8f", "#3f8a35"], ["#f4b41a", "#ffe590", "#c98f14"]][ci % 4]; return `<svg viewBox="0 0 124 74" aria-hidden="true"><ellipse cx="62" cy="69" rx="56" ry="3.400" fill="${sh}"/>${rep(n).map(i => crate(8 + i % 5 * 14.6, 37 - (i / 5 | 0) * 14.6, 13.6)).join("")}<rect x="4" y="51" width="78" height="7" rx="2" fill="#6b7080" ${K(2.2)}/><path d="M84 58V30H101Q108 30 112 38L118 48Q120 50 120 54V58Z" fill="${c}" ${K(2.6)}/><path d="M90 35H100Q104 35 106.500 40L109 46H90Z" fill="#e3f4fd" ${K(1.8)}/><path d="M86 53H119" stroke="${d}" stroke-width="2.400"/><path d="M87 33.500H99" stroke="${l}" stroke-width="1.800" stroke-linecap="round"/><rect x="4" y="57" width="116" height="5" rx="2" fill="#3a3d46" ${K(1.8)}/>${[24, 62, 102].map(x => `<circle cx="${x}" cy="62" r="8" fill="#26262b" ${K(2)}/><circle cx="${x}" cy="62" r="3.400" fill="#c9ccd6"/>`).join("")}</svg>`; };
function cratesPic(k, per) {
  const rh = Math.min(36, 176 / k), h = Math.round(k * rh + 20), cs = Math.min(rh - 7, 24, 222 / per - 6);
  let s = dirt(300, h, 8);
  s += rep(k).map(i => inSvg(12, 10 + i * rh + (rh - rh * .9) / 2, rh * 1.5, rh * .9, "0 0 124 74", flatbed(0, i).replace(/^<svg[^>]*>|<\/svg>$/g, "")) + rep(per).map(j => crate(12 + rh * 1.5 + 10 + j * (cs + 6), 10 + i * rh + (rh - cs) / 2, cs)).join("")).join("");
  return frame(300, h, s, "crates in rows");
}

/* ---------- two clocks side by side ---------- */
const twoClocks = (h1, m1, h2, m2) => `<svg viewBox="0 0 400 108" role="img" aria-label="two clocks">${inSvg(0, 0, 180, 108, "0 0 180 108", clock(h1, m1).replace(/^<svg[^>]*>|<\/svg>$/g, ""))}${inSvg(220, 0, 180, 108, "0 0 180 108", clock(h2, m2).replace(/^<svg[^>]*>|<\/svg>$/g, ""))}<path d="M186 54H210M203 46l8 8l-8 8" fill="none" stroke="${ink}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/* ---------- area: a tiled floor, a rug, an L-shaped patio ---------- */
const tile = (x, y, u, alt) => `<rect x="${F(x)}" y="${F(y)}" width="${F(u)}" height="${F(u)}" rx="${F(u * .1)}" fill="${alt ? "#e8875a" : "#f0a070"}" stroke="#a9502a" stroke-width="1.400"/><path d="M${F(x + u * .16)} ${F(y + u * .18)}H${F(x + u * .6)}" stroke="#ffd0b0" stroke-width="${F(Math.max(1, u * .07))}" stroke-linecap="round"/>`;
const sideLab = (x, y, v) => `<rect x="${F(x - 12)}" y="${F(y - 9)}" width="24" height="17" rx="5" fill="#fff3c4" ${K(1.8)}/>${T(x, y + 4.5, 12, v, "#c2255c")}`;
function areaPic(r, c, mode) {
  const u = Math.min(30, 230 / c, 120 / r), w = 300, h = Math.round(r * u + 52), x0 = 150 - c * u / 2 + 8, y0 = 34;
  let s = `<rect width="${w}" height="${h}" fill="#dfe6f3"/><path d="${range(1, Math.floor(w / 28)).map(i => `M${i * 28} 0V${h}`).join("")}" stroke="#cfd8ea" stroke-width="2"/>`;
  s += `<rect x="${F(x0 - 3)}" y="${y0 - 3}" width="${F(c * u + 6)}" height="${F(r * u + 6)}" rx="4" fill="#8a5a3a" ${K(2.2)}/>`;
  if (mode === "rug") s += `<rect x="${F(x0)}" y="${y0}" width="${F(c * u)}" height="${F(r * u)}" rx="3" fill="#3f9be8"/><rect x="${F(x0 + 6)}" y="${y0 + 6}" width="${F(c * u - 12)}" height="${F(r * u - 12)}" rx="3" fill="none" stroke="#a9d6fb" stroke-width="3" stroke-dasharray="9 6"/><path d="M${F(x0 + c * u * .2)} ${F(y0 + r * u / 2)}H${F(x0 + c * u * .8)}" stroke="#ffd21f" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 9"/>`;
  else s += rep(r * c).map(i => { const x = x0 + i % c * u, y = y0 + (i / c | 0) * u; return mode === "count" ? `<g class="g1m-c g2m-cnt">${tile(x, y, u, (i % c + (i / c | 0)) % 2)}<text x="${F(x + u / 2)}" y="${F(y + u / 2 + 4)}" font-size="${F(Math.min(12, u * .5))}" font-weight="800" text-anchor="middle" fill="#fff" stroke="${ink}" stroke-width="2.600" paint-order="stroke"></text></g>` : tile(x, y, u, (i % c + (i / c | 0)) % 2); }).join("");
  if (mode !== "count") s += sideLab(x0 + c * u / 2, y0 - 15, c) + sideLab(x0 - 19, y0 + r * u / 2, r);
  return frame(w, h, s, "floor");
}
function ellPic(a, b, c, d) {
  const u = Math.min(26, 210 / (b + d), 110 / a), w = 300, h = Math.round(a * u + 56), x0 = 150 - (b + d) * u / 2 + 10, y0 = 34, yb = y0 + a * u;
  let s = lawn(w, h) + rep(a * b).map(i => tile(x0 + i % b * u, y0 + (i / b | 0) * u, u, (i % b + (i / b | 0)) % 2)).join("") + rep(c * d).map(i => tile(x0 + b * u + i % d * u, yb - c * u + (i / d | 0) * u, u, (i % d + (i / d | 0) + 1) % 2)).join("");
  s += `<path d="M${F(x0)} ${y0}H${F(x0 + b * u)}V${F(yb - c * u)}H${F(x0 + (b + d) * u)}V${F(yb)}H${F(x0)}Z" fill="none" ${K(2.8)}/><path d="M${F(x0 + b * u)} ${F(yb - c * u)}V${F(yb)}" stroke="#fffdf3" stroke-width="3" stroke-dasharray="6 5"/>`;
  s += sideLab(x0 + b * u / 2, y0 - 15, b) + sideLab(x0 - 19, y0 + a * u / 2, a) + sideLab(x0 + b * u + d * u / 2, yb - c * u - 15, d) + sideLab(x0 + (b + d) * u + 19, yb - c * u / 2, c);
  return frame(w, h, s, "patio");
}

/* ---------- perimeter: a fenced field ---------- */
function fencePic(wd, ht, show, total) {
  const u = Math.min(22, 200 / wd, 84 / ht), w = 300, h = Math.round(ht * u + 66), x0 = 150 - wd * u / 2, y0 = 34, x1 = x0 + wd * u, y1 = y0 + ht * u;
  let s = lawn(w, h) + `<rect x="${F(x0)}" y="${y0}" width="${F(wd * u)}" height="${F(ht * u)}" fill="#a5dc8f"/>`;
  s += ht * u > 56 ? tree(x0 + Math.min(wd * u - 24, 26), y1 - 6, Math.min(.85, ht * u / 105)) : "";
  s += inSvg(x1 - Math.min(50, wd * u * .5) - 6, y1 - Math.min(34, ht * u * .6) - 4, Math.min(50, wd * u * .5), Math.min(34, ht * u * .6), "0 0 44 30", vart.tractor());
  s += `<rect x="${F(x0)}" y="${y0}" width="${F(wd * u)}" height="${F(ht * u)}" fill="none" stroke="${ink}" stroke-width="6.500"/><rect x="${F(x0)}" y="${y0}" width="${F(wd * u)}" height="${F(ht * u)}" fill="none" stroke="#e2a85a" stroke-width="3.400"/>`;
  const post = (x, y) => `<rect x="${F(x - 3)}" y="${F(y - 3)}" width="6" height="6" rx="1.500" fill="#9a6a3c" ${K(1.5)}/>`;
  s += range(0, wd).map(i => post(x0 + i * u, y0) + post(x0 + i * u, y1)).join("") + range(1, ht - 1).map(i => post(x0, y0 + i * u) + post(x1, y0 + i * u)).join("");
  s += sideLab((x0 + x1) / 2, y0 - 16, show.top) + sideLab(x1 + 19, (y0 + y1) / 2, show.right) + (show.bottom != null ? sideLab((x0 + x1) / 2, y1 + 17, show.bottom) : "") + (show.left != null ? sideLab(x0 - 19, (y0 + y1) / 2, show.left) : "");
  if (total) s += `<rect x="8" y="6" width="96" height="20" rx="6" fill="#2f9e5a" ${K(2)}/>${T(56, 20.500, 11, "all around: " + total, "#fff")}`;
  return frame(w, h, s, "fenced field");
}

/* ---------- graphs where one picture or one step stands for more than one ---------- */
function pgraphPic(kinds, counts, k) {
  const rh = 26, h = kinds.length * rh + 44, w = 300;
  let s = paper(w, h) + `<rect x="8" y="8" width="${w - 16}" height="${h - 38}" rx="6" fill="#fffdf3" ${K(2)}/><path d="M62 8V${h - 30}" stroke="${ink}" stroke-width="2"/>`;
  s += kinds.map((kd, i) => `${i ? `<path d="M8 ${8 + i * rh + 3}H${w - 8}" stroke="#d9dfec" stroke-width="1.500"/>` : ""}${inSvg(16, 12 + i * rh + 3, 38, 22, "0 0 44 30", vart[kd]())}${rep(counts[i]).map(j => `<circle cx="${80 + j * 34}" cy="${8 + i * rh + rh / 2 + 3}" r="10" fill="${pal[(i * 2 + 1) % 8]}" ${K(1.8)}/><path d="M${75 + j * 34} ${8 + i * rh + rh / 2}l3.500 4l6.500 -7" fill="none" stroke="#fff" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/>`).join("")}`).join("");
  s += `<rect x="70" y="${h - 25}" width="160" height="19" rx="6" fill="#fff3c4" ${K(1.8)}/><circle cx="86" cy="${h - 15.500}" r="6.500" fill="${pal[1]}" ${K(1.5)}/>${T(156, h - 11, 11, "each one stands for " + k)}`;
  return frame(w, h, s, "picture graph");
}
function sgraphPic(kinds, counts, k) {
  const max = Math.max(...counts) + 1, w = 300, h = 150, y0 = 118, uh = 100 / max, bw = Math.min(44, 220 / kinds.length), x0 = 52;
  let s = paper(w, h) + range(0, max).map(i => `<path d="M${x0 - 4} ${F(y0 - i * uh)}H${w - 12}" stroke="${i ? "#c9d3e6" : ink}" stroke-width="${i ? 1.2 : 2.4}"/>${T(x0 - 17, y0 - i * uh + 4, 10, i * k)}`).join("") + `<path d="M${x0} ${y0}V12" stroke="${ink}" stroke-width="2.400" stroke-linecap="round"/>`;
  s += kinds.map((kd, i) => { const x = x0 + 12 + i * (bw + 14), bh = counts[i] * uh, c = pal[(i * 2 + 1) % 8]; return `<rect x="${F(x)}" y="${F(y0 - bh)}" width="${F(bw)}" height="${F(bh)}" rx="3" fill="${c}" ${K(2.2)}/><path d="M${F(x + 4)} ${F(y0 - bh + 5)}V${F(y0 - 4)}" stroke="#fff" stroke-width="2.400" stroke-linecap="round" opacity=".5"/>${inSvg(x + bw / 2 - 17, y0 + 4, 34, 23, "0 0 44 30", vart[kd]())}`; }).join("");
  return frame(w, h, s, "bar graph");
}

/* ---------- a water tank and a kitchen scale ---------- */
function tankIn(L, x, c = 0) {
  const [m, l] = [["#3f9be8", "#a9d6fb"], ["#22b0a8", "#9be6df"]][c % 2], top = 16, bot = 108, uh = (bot - top - 6) / 10, wy = bot - L * uh;
  return `<ellipse cx="${x + 40}" cy="${bot + 3}" rx="44" ry="4" fill="${sh}"/><rect x="${x}" y="${top}" width="80" height="${bot - top}" rx="9" fill="#eef8fe" ${K(2.6)}/><path d="M${x + 2.500} ${F(wy)}H${x + 77.500}V${bot - 8}Q${x + 77.500} ${bot - 2.500} ${x + 71} ${bot - 2.500}H${x + 9}Q${x + 2.500} ${bot - 2.500} ${x + 2.500} ${bot - 8}Z" fill="${m}"/><path d="M${x + 2.500} ${F(wy)}H${x + 77.500}" stroke="${l}" stroke-width="3"/><path d="${range(1, 10).map(i => `M${x + 80} ${F(bot - i * uh)}h-${i % 5 ? 12 : 20}`).join("")}" stroke="${ink}" stroke-width="1.600" stroke-linecap="round"/>${range(1, 10).map(i => T(x + 94, bot - i * uh + 3.6, 9.5, i)).join("")}<rect x="${x}" y="${top}" width="80" height="${bot - top}" rx="9" fill="none" ${K(2.6)}/><path d="M${x + 9} ${top + 10}V${bot - 14}" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/><rect x="${x + 24}" y="${top - 9}" width="32" height="10" rx="3" fill="#6b7080" ${K(2.2)}/><path d="M${x + 34} ${bot - 12}h12v9h8" fill="none" stroke="${ink}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M${x + 34} ${bot - 12}h12v9h8" fill="none" stroke="#c9ccd6" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/>`;
}
const tankPic = (a, b) => b == null ? frame(220, 134, kitchen(220, 134, 112) + tankIn(a, 60) + T(194, 20, 10, "liters", "#1f6fc0"), "water tank") : frame(300, 134, kitchen(300, 134, 112) + tankIn(a, 28) + tankIn(b, 170, 1), "two water tanks");
function scalePic(v, max, item, grams) {
  const ang = -120 + v / max * 240, pt = (deg, r) => `${F(110 + r * Math.sin(deg * Math.PI / 180))} ${F(104 - r * Math.cos(deg * Math.PI / 180))}`;
  let s = kitchen(220, 160, 140);
  s += `<ellipse cx="110" cy="142" rx="64" ry="5" fill="${sh}"/><path d="M58 142Q52 70 110 64Q168 70 162 142Z" fill="#f2685f" ${K(2.8)}/><path d="M64 134Q62 84 96 71" fill="none" stroke="#ffaaa2" stroke-width="3" stroke-linecap="round"/><circle cx="110" cy="104" r="34" fill="#fffdf3" ${K(2.6)}/>`;
  s += `<path d="${range(0, 20).map(i => `M${pt(-120 + i * 12, 34)}L${pt(-120 + i * 12, i % 2 ? 30 : 27)}`).join("")}" stroke="${ink}" stroke-width="1.500" stroke-linecap="round"/><path d="M110 104L${pt(ang, 26)}" stroke="#e03131" stroke-width="3" stroke-linecap="round"/>`;
  s += range(0, 10).filter(i => !grams || i % 2 === 0).map(i => { const [x, y] = pt(-120 + i * 24, grams ? 18.5 : 20.5).split(" "); return TW(+x, +y + 3, grams ? 7 : 8.5, grams ? i * 100 : i); }).join("");
  s += `<circle cx="110" cy="104" r="4" fill="${ink}"/>${T(110, 126, 8, grams ? "grams" : "kg", "#8a5a00")}`;
  s += `<rect x="102" y="52" width="16" height="14" fill="#aeb4c2" ${K(2.2)}/><path d="M52 44H168L160 54H60Z" fill="#c9ccd6" ${K(2.6)}/><path d="M60 47.500H150" stroke="#fff" stroke-width="1.800" stroke-linecap="round"/>` + inSvg(82, -6, 56, 56, "0 0 60 60", ITEM[item]());
  return frame(220, 160, s, "kitchen scale");
}
const itemPic = item => frame(160, 120, kitchen(160, 120, 92) + inSvg(40, 22, 80, 80, "0 0 60 60", ITEM[item]()), ITEM_NAME[item]);
/* the building site strip above a story problem */
const sitePic = () => frame(300, 70, dirt(300, 70, 48) + inSvg(20, 14, 62, 42, "0 0 44 30", vart.truck()) + inSvg(204, 10, 70, 48, "0 0 44 30", vart.tractor()) + [110, 132, 154].map((x, i) => `<path d="M${x} 58l5 -17h4l5 17z" fill="#ee8420" ${K(1.8)}/><path d="M${x + 3} 50h8" stroke="#fff" stroke-width="2.400"/><rect x="${x - 3}" y="57" width="20" height="4" rx="1.500" fill="#ee8420" ${K(1.5)}/>`).join("") + [[176, 58, 5], [186, 60, 4], [96, 61, 3.5]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r + 1.5}" ry="${r}" fill="#9aa0ad" ${K(1.5)}/>`).join(""), "building site");

/* ---------- the questions ---------- */
const money4 = (ans, cands) => nOpts(ans, cands, 4, 1).map(o => ({ ...o, html: fmt(o.v), label: fmt(o.v), cls: "g1m-txt" }));
const unitOpts = (ans, cands, short, long, min = 1) => nOpts(ans, cands, 4, min).map(o => ({ ...o, html: `${o.v} ${short}`, label: `${o.v} ${long}`, cls: "g1m-txt g2m-u" }));
const hto = n => { const h = n / 100 | 0, t = (n / 10 | 0) % 10, o = n % 10; return `${h} ${h === 1 ? "hundred" : "hundreds"}, ${t} ${t === 1 ? "ten" : "tens"} and ${o} ${o === 1 ? "one" : "ones"}`; };
const SIGN = { ">": ["&gt;", "is greater than"], "<": ["&lt;", "is less than"], "=": ["=", "equals"] };
const FRACS = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4]];
let table = 2;

Object.assign(Q, {
  /* ===== 2nd grade ===== */
  hto(lv, i) {
    let h, t, o;
    do { h = rnd(1, lv === 1 ? 4 : 9); t = rnd(lv === 3 ? 1 : 0, 9); o = rnd(lv === 3 ? 1 : 0, 9); } while (lv === 3 && (h === t || t === o || h === o));
    const n = h * 100 + t * 10 + o;
    if (lv < 3) return { view: "build3", key: n, goal: n, say: "Build the number with hundreds, tens and ones. Then tap Check.", yes: `Yes! ${hto(n)}.` };
    const kind = ["number", "digit", "expand"][i % 3];
    if (kind === "number") return { view: "pick", key: "n" + n, ans: n, vis: blocksPic(h, t, o), visCls: "g2m-v40", say: "What number do the blocks show?", hint: "Count the hundreds first, then the tens, then the ones.", opts: nOpts(n, [h * 100 + o * 10 + t, t * 100 + h * 10 + o, n + 10, n - 10, n + 100], 4, 1), yes: `Yes! ${hto(n)}.` };
    if (kind === "digit") { const w = pick(["hundreds", "tens", "ones"]), ans = { hundreds: h, tens: t, ones: o }[w]; return { view: "pick", key: w + n, ans, eq: String(n), say: `How many ${w} are in the number?`, hint: "Hundreds come first, then tens, then ones.", opts: nOpts(ans, [h, t, o, ans + 1], 4, 0), yes: `${n} has ${hto(n)}.` }; }
    return { view: "pick", key: "e" + n, ans: n, eq: `${h * 100} + ${t * 10} + ${o} = ${gap}`, eqCls: "sm", done: `${h * 100} + ${t * 10} + ${o} = <b>${n}</b>`, say: "Add the parts. What number is it?", hint: "Hundreds come first, then tens, then ones.", opts: nOpts(n, [h * 100 + o * 10 + t, h * 10 + t * 10 + o, h * 100 + t + o, n + 100, n - 10], 4, 1), yes: `Yes! ${n}.` };
  },
  cmp3(lv) {
    if (lv === 3) {
      const up = Math.random() < .6, h = rnd(1, 8), v = [];
      while (v.length < 3) { const x = Math.random() < .6 ? h * 100 + rnd(1, 99) : rnd(101, 999); if (!v.includes(x) && x % 100) v.push(x); }
      const sorted = v.slice().sort((a, b) => up ? a - b : b - a);
      return { view: "order", key: v.join(), cls: "g1m-nums", items: v.map((x, n) => ({ html: numTruck(x, n + 2), label: String(x), k: sorted.indexOf(x) })), trail: up ? " < " : " > ", say: up ? "Tap the numbers from smallest to biggest." : "Tap the numbers from biggest to smallest.", hint: up ? "Find the smallest one that is left." : "Find the biggest one that is left.", yes: sorted.join(", ") + "." };
    }
    const a = rnd(101, 998), r = Math.random();
    let b;
    if (lv === 2 && r < .12) b = a;
    else if (r < .4) { const d = String(a).split(""); b = +(d[0] + d[2] + d[1]); if (b === a) b = +(d[1] + d[0] + d[2]); }
    else if (r < .7) b = (a / 100 | 0) * 100 + rnd(1, 99);
    else b = rnd(101, 998);
    if (b < 101 || b > 998 || (b === a && !(lv === 2 && r < .12))) b = a > 500 ? a - 37 : a + 37;
    const hi = Math.max(a, b), lo = Math.min(a, b);
    if (lv === 1) return { view: "pick", key: a + "," + b, a, b, optCls: "g1m-two", opts: [a, b].map((x, n) => ({ html: numTruck(x, n), label: String(x), ok: x === hi, cls: "g1ma-tb" })), say: "Tap the bigger number.", hint: "Look at the hundreds first.", yes: `${hi} is greater than ${lo}.` };
    const sg = a > b ? ">" : a < b ? "<" : "=";
    return { view: "pick", key: a + "," + b, a, b, sign: sg, vis: twoTrucks(a, b), visCls: "g1ma-trucksv", eq: `${a} ${gap} ${b}`, done: `${a} <b>${SIGN[sg][0]}</b> ${b}`, opts: [">", "<", "="].map(x => ({ html: SIGN[x][0], label: SIGN[x][1], ok: x === sg })), say: "Pick the sign. The open side faces the bigger number.", hint: "Look at the hundreds first.", yes: `${a} ${SIGN[sg][1]} ${b}.` };
  },
  skip2(lv, i) {
    const by = lv === 1 ? 5 : lv === 2 ? 10 : 100, s0 = lv === 1 ? rnd(12, 30) * 5 : lv === 2 ? rnd(10, 89) * 10 + (i === 2 ? rnd(1, 9) : 0) : i === 0 ? 100 : rnd(1, 99), len = lv === 3 && i === 0 ? 9 : 10;
    const seq = range(0, len - 1).map(k => s0 + k * by), dis = [];
    while (dis.length < 3) { const v = pick(seq) + pick(by === 5 ? [1, 2, 3, 4] : by === 10 ? [1, 5, 9, -1] : [10, 50, 1, -10, 110]); if (v > 0 && v < 1000 && !seq.includes(v) && !dis.includes(v)) dis.push(v); }
    return { view: "order", key: by + ":" + s0, cls: "g2m-signs", by, seq, items: shuffle([...seq.map((v, k) => ({ html: sign(v), label: String(v), k })), ...dis.map(v => ({ html: sign(v), label: String(v), k: -1 }))]), trail: ", ", say: `Count by ${by}s. Start at ${seq[0]}. Tap each number in order.`, hint: `Add ${by} each time.`, no: `We skip that number when we count by ${by}s.`, yes: `You counted by ${by}s to ${seq[len - 1]}!` };
  },
  even(lv) {
    const n = lv === 1 ? rnd(2, 12) : lv === 2 ? rnd(7, 20) : rnd(10, 99), ev = n % 2 === 0;
    const o = [{ html: "<b>Even</b>", label: "Even", ok: ev, cls: "g1m-txt" }, { html: "<b>Odd</b>", label: "Odd", ok: !ev, cls: "g1m-txt" }];
    if (lv < 3) return { view: "pick", key: n, n, vis: lotPic(n), visCls: "g2m-v44", eq: lv === 2 ? String(n) : "", eqCls: "sm", optCls: "g1m-two", opts: o, say: "Can every car have a partner? Is the number of cars even or odd?", hint: "Look for a car with no partner.", yes: ev ? "Even! Every car has a partner." : "Odd! One car has no partner." };
    return { view: "pick", key: n, n, eq: String(n), optCls: "g1m-two", opts: o, say: "Is the number even or odd?", hint: "Look at the ones. 0, 2, 4, 6 and 8 are even.", yes: `${ev ? "Even" : "Odd"}! ${n}.` };
  },
  add2(lv) {
    let a, b;
    if (lv < 3) do { a = rnd(12, 78); b = lv === 1 ? rnd(3, 9) : rnd(12, 79); } while (a % 10 + b % 10 < 10 || a + b > 99);
    else do { a = rnd(105, 689); b = rnd(25, 299); } while (a % 10 + b % 10 < 10 || a + b > 999 || a % 100 === 0 || b % 100 === 0);
    const s = a + b;
    return { view: "pick", key: `${a}+${b}`, a, b, ans: s, vis: lv < 3 ? tradePic(a, b) : null, visCls: "g2m-v40", help: lv === 2, eq: `${a} + ${b} = ${gap}`, eqCls: lv === 3 ? "sm" : "", done: `${a} + ${b} = <b>${s}</b>`, say: lv === 1 ? "Add. Ten ones trade for one ten." : lv === 2 ? "Add. Tap Help if you want blocks to count." : "Add the ones, then the tens, then the hundreds.", hint: "Add the ones first. Did you make a new ten?", opts: nOpts(s, [s - 10, s + 10, s - 1, s + 1, lv === 3 ? s - 100 : s + 2], 4, 1), yes: `${a} plus ${b} equals ${s}.` };
  },
  sub2(lv) {
    let c, b;
    if (lv < 3) do { c = rnd(21, 98); b = lv === 1 ? rnd(3, 9) : rnd(12, 79); } while (c % 10 >= b % 10 || c - b < 3);
    else do { c = rnd(201, 999); b = rnd(25, 499); } while (c % 10 >= b % 10 || c - b < 20 || c % 100 === 0 || b % 100 === 0 || (c - b) % 100 === 0);
    const d = c - b;
    return { view: "pick", key: `${c}-${b}`, c, b, ans: d, vis: lv < 3 ? tradePic(c, b, true) : null, visCls: "g2m-v40", help: lv === 2, eq: `${c} − ${b} = ${gap}`, eqCls: lv === 3 ? "sm" : "", done: `${c} − ${b} = <b>${d}</b>`, say: lv === 1 ? "Take away. One ten is traded for ten ones." : lv === 2 ? "Take away. Tap Help if you want blocks to count." : "Take away the ones, then the tens, then the hundreds.", hint: "There are not enough ones. Trade a ten for ten ones.", opts: nOpts(d, [d + 10, d - 10, d + 1, d - 1, d + 2, lv === 3 ? d + 100 : c + b], 4, 1), yes: `${c} take away ${b} equals ${d}.` };
  },
  hops(lv, i) {
    const back = lv === 3;
    let a, b;
    if (lv === 1) { a = rnd(11, 58); b = i % 2 ? rnd(1, 4) * 10 : rnd(3, 9); }
    else if (lv === 2) { a = rnd(12, 50); b = rnd(1, 4) * 10 + rnd(1, 8); }
    else { a = rnd(45, 95); b = rnd(1, 3) * 10 + rnd(1, 8); }
    const end = back ? a - b : a + b;
    return { view: "pick", key: `${a},${b}`, a, b, ans: end, vis: hopPic(a, b, back), visCls: "g2m-v44", eq: `${a} ${back ? "−" : "+"} ${b} = ${gap}`, done: `${a} ${back ? "−" : "+"} ${b} = <b>${end}</b>`, say: back ? "The frog hops back along the number line. Where does it land?" : "The frog hops along the number line. Where does it land?", hint: "A big hop is ten. Then count the small hop.", opts: nOpts(end, [end + 10, end - 10, end + 1, end - 1, back ? a + b : a - b], 4, 1), yes: `${a} ${back ? "take away" : "plus"} ${b} equals ${end}.` };
  },
  rows(lv) {
    const r = rnd(2, lv === 1 ? 4 : 5), c = rnd(2, 5), kind = pick(["lettuce", "carrot", "flower"]), tot = r * c, sum = (n, v) => Array(n).fill(v).join(" + ");
    const base = { view: "pick", key: `${r}x${c}` + lv, r, c, vis: gardenPic(r, c, kind), visCls: "g2m-v46", yes: `${r} rows of ${c} make ${tot}.` };
    if (lv === 2) {
      const o = [[r, c]];
      shuffle([[r + 1, c], [r, c + 1], [r - 1, c], [r, c - 1], [r + 1, c + 1]]).forEach(([n, v]) => { if (o.length < 3 && n > 1 && v > 1 && !(n === c && v === r)) o.push([n, v]); });
      return { ...base, optCls: "g1m-stack", opts: shuffle(o.map(([n, v], x) => ({ html: sum(n, v), label: sum(n, v), ok: x === 0, cls: "g1m-txt g2m-sumb" }))), say: "Which adding sentence matches the garden?", hint: "Count the rows. Then count how many are in one row." };
    }
    return { ...base, ans: tot, eq: `${sum(r, c)} = ${gap}`, eqCls: "sm", done: `${sum(r, c)} = <b>${tot}</b>`, opts: nOpts(tot, [tot + c, tot - c, r + c, tot + 1, tot - 1], 4, 1), say: lv === 1 ? "How many plants are in the garden? You can tap them to count." : "How many plants are in the garden? Add the rows.", hint: "Every row has the same number. Add the rows." };
  },
  clock5(lv, i) {
    const h = rnd(1, 12), m = lv === 3 ? pick([35, 40, 45, 50, 55, 5, 10]) : rnd(1, 11) * 5, t = `${h}:${pad(m)}`, yes = `Yes! ${m} minutes past ${h}.`;
    if (lv === 2 || (lv === 3 && i % 2)) return { view: "clockset", key: t, h, m, step: 5, say: `Set the clock to ${t}.`, spoken: "Set the clock to the time on the card.", yes };
    const o = [t];
    [`${m / 5}:${pad(h * 5 % 60)}`, `${h % 12 + 1}:${pad(m)}`, `${h}:${pad(m / 5)}`, `${(h + 10) % 12 + 1}:${pad(m)}`, `${h}:${pad((m + 30) % 60)}`].forEach(x => { if (o.length < 4 && !o.includes(x)) o.push(x); });
    return { view: "pick", key: t, h, m, vis: clock(h, m), visCls: "g1m-clock", say: "What time does the clock show?", hint: "The short hand shows the hour. Count by 5s for the long hand.", opts: shuffle(o).map(x => ({ html: x, label: x, ok: x === t, cls: "g1m-txt" })), yes };
  },
  money(lv, i) {
    const item = pick(["apples", "honey", "bread", "carrots", "milk"]);
    if (lv === 1) {
      const set = [];
      const add = (k, n) => rep(n).forEach(() => set.push(k));
      if (i % 2) add("one", rnd(1, 3));
      add("quarter", rnd(0, 3)); add("dime", rnd(0, 3)); add("nickel", rnd(0, 2)); add("penny", rnd(0, 4));
      if (set.length < 2) add("dime", 2);
      const amt = set.reduce((s, k) => s + VAL[k], 0);
      return { view: "pick", key: set.join(""), amt, vis: moneyPic(set), visCls: "g2m-v40", say: "How much money is on the table?", hint: "Start with the biggest ones. Then count on.", opts: money4(amt, [amt + 5, amt - 5, amt + 10, amt - 10, amt + 25, amt + 1]), yes: "Yes! " + moneySay(amt) };
    }
    if (lv === 2) { const amt = i < 2 ? rnd(21, 79) * 5 : rnd(105, 399); return { view: "pay", key: amt, item, amt, kinds: ["one", "quarter", "dime", "nickel", "penny"], say: "Pay for it. Put down the right money. Then tap Check.", yes: "Yes! " + moneySay(amt) }; }
    const big = i % 2 === 1, price = big ? rnd(3, 9) * 50 - pick([0, 25]) : rnd(7, 19) * 5, paid = big ? 500 : 100, ch = paid - price;
    return { view: "pick", key: price + "/" + paid, price, paid, ans: ch, vis: standPic(item, price, paid), visCls: "g2m-v46", say: "You pay with the bill on the counter. How much change do you get back?", hint: "Count up from the price to the money you paid.", opts: money4(ch, [ch + 10, ch - 10, ch + 5, ch - 5, price, ch + 100]), yes: "Yes! " + moneySay(ch) };
  },
  ruler(lv, i) {
    const inch = lv === 1 || (lv === 3 && i % 2 === 0), kind = pick(["pencil", "crayon", "paintbrush"]), len = inch ? rnd(2, lv === 3 ? 4 : 6) : rnd(4, lv === 3 ? 10 : 14), start = lv === 3 ? rnd(1, inch ? 2 : 4) : 0, u = inch ? "inches" : "centimeters";
    return { view: "pick", key: kind + len + u + start, len, inch, start, vis: rulerPic(kind, len, inch, start), visCls: "g2m-v40", say: `How long is the ${kind}? Read the ruler.`, hint: start ? "It does not start at zero. Count the spaces from one end to the other." : "Look at the number under the end.", opts: unitOpts(len, [len + start, len + 1, len - 1, len + 2], inch ? "in" : "cm", u), yes: `Yes! ${len} ${u}.` };
  },
  thirds(lv, i) {
    const shp = pick(["circle", "square", "rect"]), P = (d, eq, n, ok, label) => ({ html: part(shp, d, eq, n), ok, label: label || "Shape", cls: "g1m-pic" });
    if (lv === 1) {
      const d = pick([3, 4]), w = FN[d][1], one = FN[d][0], others = [2, 3, 4].filter(x => x !== d);
      return i % 2 === 0
        ? { view: "pick", key: "cut" + shp + d, opts: shuffle([P(d, true, 0, true), P(others[0], true, 0, false), P(others[1], true, 0, false), P(4, false, 0, false)]), say: `Which shape is cut into ${w}?`, hint: `${Cap(w)} are ${NW[d]} parts that are the same size.`, yes: `Yes! ${Cap(NW[d])} equal parts are ${w}.` }
        : { view: "pick", key: "one" + shp + d, opts: shuffle([P(d, true, 1, true), P(others[0], true, 1, false), P(others[1], true, 1, false)]), say: `Which shape has one ${one} colored?`, hint: `${Cap(w)} are ${NW[d]} parts that are the same size.`, yes: `Yes! One of ${NW[d]} equal parts is one ${one}.` };
    }
    if (lv === 2) {
      const [n, d] = pick(FRACS), o = [[n, d], ...sample(FRACS.filter(f => f[0] !== n || f[1] !== d), 3)];
      return { view: "pick", key: shp + n + d, n, d, vis: part(shp, d, true, n), visCls: "g2m-card g2m-v36", opts: shuffle(o.map(([p, q], x) => ({ html: `${fr(p, q)}<small>${fname(p, q)}</small>`, label: fname(p, q), ok: x === 0, cls: "g2m-frb" }))), say: "What part is colored?", hint: "Count the equal parts. Then count the colored ones.", yes: `Yes! ${Cap(fname(n, d))}.` };
    }
    if (i % 2) { const d = pick([2, 3, 4]); return { view: "pick", key: "whole" + shp + d, ans: d, vis: part(shp, d, true, d), visCls: "g2m-card g2m-v44", opts: nOpts(d, [2, 3, 4], 3, 2), say: `How many ${FN[d][1]} make one whole?`, hint: "Count the equal parts in the whole shape.", yes: `Yes! ${Cap(NW[d])} ${FN[d][1]} make one whole.` }; }
    const big = Math.random() < .5;
    return { view: "pick", key: "cmp" + shp + big, opts: shuffle([P(2, true, 1, big, "one half"), P(3, true, 1, false, "one third"), P(4, true, 1, !big, "one fourth")]), say: big ? "Which colored piece is the biggest?" : "Which colored piece is the smallest?", hint: "Look at how much is colored.", yes: big ? "Yes! One half is the biggest. Fewer parts make bigger pieces." : "Yes! One fourth is the smallest. More parts make smaller pieces." };
  },

  /* ===== 3rd grade ===== */
  times(lv, i) {
    if (i === 0) table = pick(lv === 1 ? [2, 5, 10] : lv === 2 ? [3, 4, 6] : [7, 8, 9]);
    const b = table, a = rnd(lv === 1 ? 1 : 2, 10), p = a * b, [x, y] = lv > 1 && Math.random() < .4 ? [b, a] : [a, b];
    return { view: "pick", key: `${a}x${b}`, a, b, ans: p, vis: lv === 1 ? groupsPic(a, b) : dotsPic(x, y), visCls: "g2m-v46", help: lv > 1, eq: `${x} × ${y} = ${gap}`, done: `${x} × ${y} = <b>${p}</b>`, say: lv === 1 ? "Every crate has the same number of apples. How many apples in all?" : "Multiply. Tap Help if you want dots to count.", hint: `Count by ${b}s.`, opts: nOpts(p, [p + b, p - b, p + a, p - a, p + 1, p + 10], 4, 0), yes: `${x} times ${y} equals ${p}.` };
  },
  share(lv, i) {
    if (lv === 1) { const k = rnd(2, 4), per = rnd(2, 5), n = k * per; return { view: "deal", key: n + "/" + k, n, k, per, say: "Share the crates fairly. Tap a truck to load one crate. Every truck gets the same number.", yes: `${n} divided by ${k} equals ${per}.` }; }
    const k = rnd(2, lv === 2 ? 5 : 9), per = rnd(2, lv === 2 ? 6 : 9), n = k * per;
    if (lv === 3 && i % 3 === 2) return { view: "pick", key: `?x${k}=${n}`, ans: per, eq: `${gap} × ${k} = ${n}`, done: `<b>${per}</b> × ${k} = ${n}`, say: "What is the missing number?", hint: "Think of the times fact that helps.", opts: nOpts(per, [per + 1, per - 1, per + 2, n - k], 4, 1), yes: `${per} times ${k} equals ${n}.` };
    return { view: "pick", key: `${n}/${k}`, n, k, ans: per, vis: cratesPic(k, per), visCls: "g2m-v50", help: lv === 3, eq: `${n} ÷ ${k} = ${gap}`, done: `${n} ÷ ${k} = <b>${per}</b>`, say: lv === 2 ? "The crates are in equal rows, one row for each truck. How many crates go on each truck?" : "Divide. Tap Help if you want a picture.", hint: "Think of the times fact that helps.", opts: nOpts(per, [per + 1, per - 1, k, per + 2, n - k], 4, 1), yes: `${n} divided by ${k} equals ${per}.` };
  },
  famx(lv) {
    const a = pick(lv === 1 ? [2, 5, 10] : lv === 2 ? [3, 4, 6] : [6, 7, 8, 9]);
    let b; do b = rnd(2, 10); while (b === a);
    const c = a * b, hide = pick(["a", "b", "c"]), ans = { a, b, c }[hide], shw = k => k === hide ? "?" : { a, b, c }[k];
    const eq = hide === "c" ? `${a} × ${b} = ${gap}<br>${gap} ÷ ${a} = ${b}` : hide === "a" ? `${gap} × ${b} = ${c}<br>${c} ÷ ${b} = ${gap}` : `${a} × ${gap} = ${c}<br>${c} ÷ ${a} = ${gap}`;
    return { view: "pick", key: `${a},${b},${hide}`, a, b, c, ans, vis: house(shw("a"), shw("b"), shw("c")), visCls: "g1m-housev", eq, eqCls: "two", done: `${a} × ${b} = ${c}<br>${c} ÷ ${a} = ${b}`, say: "One of the family is missing. Which number is it?", hint: "Use the times fact to help.", opts: nOpts(ans, hide === "c" ? [a + b, c + a, c - a, c + b] : [c - (hide === "a" ? b : a), ans + 1, ans - 1, ans + 2], 4, 1), yes: `${a} times ${b} equals ${c}. ${c} divided by ${a} equals ${b}.` };
  },
  round(lv) {
    const step = lv === 3 ? 100 : 10;
    let n; do n = lv === 1 ? rnd(11, 98) : lv === 2 ? rnd(101, 989) : rnd(101, 949); while (n % step === 0);
    const lo = Math.floor(n / step) * step, hi = lo + step, mid = n - lo === step / 2, ans = n - lo >= step / 2 ? hi : lo;
    return { view: "pick", key: n, n, ans, vis: hillPic(n, lo, hi), visCls: "g2m-v50", optCls: "g1m-two", opts: [lo, hi].map(v => ({ html: String(v), label: String(v), ok: v === ans, cls: "g1m-txt" })), say: lv === 3 ? "Round to the nearest hundred. Which way does the car roll?" : "Round to the nearest ten. Which way does the car roll?", hint: lv === 3 ? "Look at the tens. 5 or more rolls forward." : "Look at the ones. 5 or more rolls forward.", yes: `Yes! ${ans}. ${mid ? "When it is in the middle, we round up." : lv === 3 ? "That is the nearest hundred." : "That is the nearest ten."}` };
  },
  step2(lv, i) {
    const type = lv === 1 ? ["trips", "cones"][i % 2] : lv === 2 ? ["trips", "cones", "share"][i % 3] : ["share", "pool", "cones", "trips"][i % 4], small = [2, 5, 10], mid = [3, 4, 5, 6];
    let story, ans, work;
    if (type === "trips") { const a = pick(lv === 1 ? small : mid), b = rnd(2, lv === 1 ? 5 : 8), c = rnd(2, 9); ans = a * b + c; story = `A truck carries ${a} boxes on each trip. It makes ${b} trips. Then it carries ${c} more boxes. How many boxes is that in all?`; work = `${a} × ${b} = ${a * b}<br>${a * b} + ${c} = <b>${ans}</b>`; }
    else if (type === "cones") { const a = rnd(2, lv === 1 ? 5 : 8), b = pick(lv === 1 ? small : mid), c = rnd(2, Math.min(9, a * b - 1)); ans = a * b - c; story = `There are ${a} rows of ${b} cones. A worker takes ${c} cones away. How many cones are left?`; work = `${a} × ${b} = ${a * b}<br>${a * b} − ${c} = <b>${ans}</b>`; }
    else if (type === "share") { const k = rnd(2, 6), per = rnd(2, lv === 2 ? 5 : 8), c = rnd(2, 9); ans = per + c; story = `${k * per} rocks are shared by ${k} trucks. Each truck then gets ${c} more rocks. How many rocks are on each truck?`; work = `${k * per} ÷ ${k} = ${per}<br>${per} + ${c} = <b>${ans}</b>`; }
    else { const k = rnd(2, 6), per = rnd(4, 6), tot = k * per, a = rnd(Math.max(4, tot - 20), Math.min(20, tot - 4)), b = tot - a; ans = per; story = `A digger moves ${a} rocks in the morning and ${b} rocks in the afternoon. The rocks are shared by ${k} trucks. How many rocks go on each truck?`; work = `${a} + ${b} = ${tot}<br>${tot} ÷ ${k} = <b>${ans}</b>`; }
    return { view: "story", key: story, story, ans, work, say: "Read the story. Work it out in two steps.", spoken: story, hint: "Do one step at a time. What do you need to find first?", opts: nOpts(ans, [ans + 1, ans - 1, ans + 2, ans - 2, ans + 10, ans + 5], 4, 1), yes: `Yes! ${ans}.` };
  },
  fline(lv, i) {
    const d = pick(lv === 2 ? [4, 6, 8] : [2, 3, 4]), max = lv === 3 ? 2 : 1;
    let n; do n = rnd(1, d * max - 1); while (n === d || (lv === 3 && n < d && Math.random() < .7));
    const yes = `Yes! That is ${fname(n, d)}.`, hint = `Count the parts from zero. Each part is one ${FN[d][0]}.`;
    if (lv === 3 && i % 2) {
      const o = [[n, d]];
      shuffle([[n + 1, d], [n - 1, d], [d, n], [n, d + 1], [n + 2, d]]).forEach(([p, q]) => { if (o.length < 4 && p > 0 && q > 1 && p !== q && p * d !== n * q && !o.some(f => f[0] === p && f[1] === q)) o.push([p, q]); });
      return { view: "pick", key: "at" + n + "/" + d, n, d, vis: flinePic(d, n, max), visCls: "g2m-v40", opts: shuffle(o.map(([p, q], x) => ({ html: fr(p, q), label: `${p} over ${q}`, ok: x === 0, cls: "g2m-frb" }))), say: "Which fraction is at the flag?", hint, yes };
    }
    return { view: "line", key: n + "/" + d, d, n, max, bar: lv === 1, eq: fr(n, d), say: "Tap the place for the fraction on the number line.", hint, yes };
  },
  same(lv, i) {
    const PAIRS = [[1, 2, 2, 4], [1, 2, 3, 6], [1, 2, 4, 8], [1, 3, 2, 6], [2, 3, 4, 6], [1, 4, 2, 8], [3, 4, 6, 8]];
    if (lv < 3) {
      const [n, d, m, e] = pick(lv === 1 ? PAIRS.slice(0, 3) : PAIRS.slice(3)), [n1, d1, n2, d2] = lv === 2 && Math.random() < .4 ? [m, e, n, d] : [n, d, m, e], o = [[n2, d2]];
      shuffle([[n1, d2], [n2 + 1, d2], [n2 - 1, d2], [n2, d1], [n2 + 2, d2]]).forEach(([p, q]) => { if (o.length < 3 && p > 0 && p < q && p * d1 !== n1 * q && !o.some(f => f[0] === p && f[1] === q)) o.push([p, q]); });
      const yes = `Yes! ${Cap(fname(n1, d1))} is the same as ${fname(n2, d2)}.`;
      if (lv === 1) return { view: "pick", key: `${n1}/${d1}=${d2}`, vis: fbar(n1, d1, 0, 240), visCls: "g2m-v16", eq: fr(n1, d1), eqCls: "sm", optCls: "g1m-stack", opts: shuffle(o.map(([p, q], x) => ({ html: fbar(p, q, 1, 240), label: fname(p, q), ok: x === 0, cls: "g1m-picw g2m-barb" }))), say: "Which bar shows the same amount?", hint: "Line up the colored parts. Which one is just as long?", yes };
      return { view: "pick", key: `${n1}/${d1}=${d2}`, vis: twoBars(n1, d1, 0, d2), visCls: "g2m-v36", eq: `${fr(n1, d1)} = ${gap}`, eqCls: "sm", opts: shuffle(o.map(([p, q], x) => ({ html: fr(p, q), label: `${p} over ${q}`, ok: x === 0, cls: "g2m-frb" }))), say: "Which fraction is the same amount? Use the bottom bar to help.", hint: "How many parts of the bottom bar are as long as the colored part?", yes };
    }
    let n1, d1, n2, d2; const sameDen = i % 2 === 0;
    if (i === 4) [n1, d1, n2, d2] = pick(PAIRS);
    else if (sameDen) { d1 = d2 = pick([3, 4, 6, 8]); [n1, n2] = sample(range(1, d1 - 1), 2); }
    else { [d1, d2] = sample([2, 3, 4, 6, 8], 2); n1 = n2 = rnd(1, Math.min(d1, d2) - 1); }
    const v = n1 * d2 - n2 * d1, sg = v > 0 ? ">" : v < 0 ? "<" : "=";
    return { view: "pick", key: `${n1}/${d1}?${n2}/${d2}`, sign: sg, vis: twoBars(n1, d1, n2, d2), visCls: "g2m-v36", eq: `${fr(n1, d1)} ${gap} ${fr(n2, d2)}`, eqCls: "sm", done: `${fr(n1, d1)} <b>${SIGN[sg][0]}</b> ${fr(n2, d2)}`, opts: [">", "<", "="].map(x => ({ html: SIGN[x][0], label: SIGN[x][1], ok: x === sg })), say: "Which sign goes between the fractions? Look at the bars.", hint: sg === "=" ? "Line up the colored parts." : sameDen ? "The parts are the same size. Count the colored parts." : "The same number of parts are colored. Which parts are bigger?", yes: sg === ">" ? "Yes! The top bar has more colored. It is the greater fraction." : sg === "<" ? "Yes! The bottom bar has more colored. It is the greater fraction." : "Yes! They are the same amount." };
  },
  clock1(lv) {
    if (lv === 3) {
      const h = rnd(1, 11), m1 = rnd(0, 10) * 5, dur = rnd(2, 11) * 5, end = m1 + dur;
      return { view: "pick", key: `${h}:${m1}+${dur}`, ans: dur, vis: twoClocks(h, m1, h + (end >= 60 ? 1 : 0), end % 60), visCls: "g2m-v30", say: "Look at the two clocks. How many minutes went by?", hint: "Count by 5s from the first time to the second time.", opts: unitOpts(dur, [dur + 5, dur - 5, dur + 10, 60 - dur, dur + 15], "min", "minutes", 5), yes: `Yes! ${dur} minutes.` };
    }
    const h = rnd(1, 12);
    let m; do m = rnd(2, 59); while (m % 5 === 0);
    const t = `${h}:${pad(m)}`, yes = `Yes! ${m} minutes past ${h}.`;
    if (lv === 2) return { view: "clockfine", key: t, h, m, say: `Set the clock to ${t}.`, spoken: "Set the clock to the time on the card.", yes };
    const o = [t];
    [`${h}:${pad(m + (m % 5 < 3 ? 1 : -1))}`, `${h}:${pad(Math.round(m / 5) * 5 % 60)}`, `${h % 12 + 1}:${pad(m)}`, `${h}:${pad((m + 5) % 60)}`, `${(h + 10) % 12 + 1}:${pad(m)}`].forEach(x => { if (o.length < 4 && !o.includes(x)) o.push(x); });
    return { view: "pick", key: t, h, m, vis: clock(h, m), visCls: "g1m-clock", say: "What time does the clock show?", hint: "Count by 5s, then count on the little marks.", opts: shuffle(o).map(x => ({ html: x, label: x, ok: x === t, cls: "g1m-txt" })), yes };
  },
  area(lv, i) {
    if (lv === 3 && i % 2) {
      const a = rnd(3, 5), b = rnd(2, 4), c = rnd(1, a - 1), d = rnd(2, 4), ans = a * b + c * d;
      return { view: "pick", key: `L${a}${b}${c}${d}`, ans, vis: ellPic(a, b, c, d), visCls: "g2m-v50", eq: `${a} × ${b} + ${c} × ${d} = ${gap}`, eqCls: "sm", done: `${a * b} + ${c * d} = <b>${ans}</b>`, say: "Find the area. Split the shape into two rectangles.", hint: "Find the area of each rectangle. Then add them.", opts: nOpts(ans, [a * (b + d), ans + a, ans - c, ans + 2, a * b], 4, 1), yes: `${a * b} plus ${c * d} equals ${ans}. The area is ${ans}.` };
    }
    let r, c; do { r = rnd(2, lv === 1 ? 4 : 6); c = rnd(lv === 1 ? 2 : 3, lv === 1 ? 6 : 9); } while (r === c || r > c);
    const A = r * c, o = nOpts(A, [2 * (r + c), A + r, A - r, A + c, r + c], 4, 1);
    if (lv === 1) return { view: "pick", key: `${r}x${c}`, ans: A, vis: areaPic(r, c, "count"), visCls: "g2m-v50", opts: o, say: "How many square tiles cover the floor? That is its area.", hint: "Tap the tiles to count them.", yes: `${A}! That is the area.` };
    return { view: "pick", key: `${r}x${c}`, ans: A, vis: areaPic(r, c, lv === 2 ? "grid" : "rug"), visCls: "g2m-v50", eq: `${r} × ${c} = ${gap}`, done: `${r} × ${c} = <b>${A}</b>`, opts: o, say: lv === 2 ? "Find the area. Multiply the rows by the columns." : "Find the area of the rug. Multiply the two sides.", hint: "Area is the space inside. Multiply the two sides.", yes: `${r} times ${c} equals ${A}. The area is ${A}.` };
  },
  perim(lv) {
    let w, h; do { w = rnd(3, lv === 1 ? 7 : 12); h = rnd(2, lv === 1 ? 5 : 8); } while (w <= h);
    const P = 2 * (w + h);
    if (lv === 3) return { view: "pick", key: `m${w}x${h}`, ans: h, vis: fencePic(w, h, { top: w, right: "?", bottom: w, left: "?" }, P), visCls: "g2m-v50", eq: `${w} + ${gap} + ${w} + ${gap} = ${P}`, eqCls: "sm", done: `${w} + <b>${h}</b> + ${w} + <b>${h}</b> = ${P}`, say: "The sign tells how long the fence is all the way around. How long is each missing side?", hint: "Take away the two sides you know. Share what is left between the two missing sides.", opts: nOpts(h, [P - 2 * w, h + 1, h - 1, w, h + 2], 4, 1), yes: `Yes! ${h}. ${w} plus ${h} plus ${w} plus ${h} equals ${P}.` };
    return { view: "pick", key: `${w}x${h}`, ans: P, vis: fencePic(w, h, lv === 1 ? { top: w, right: h, bottom: w, left: h } : { top: w, right: h }), visCls: "g2m-v50", eq: lv === 1 ? `${w} + ${h} + ${w} + ${h} = ${gap}` : "", eqCls: "sm", done: `${w} + ${h} + ${w} + ${h} = <b>${P}</b>`, say: lv === 1 ? "How long is the fence all the way around? Add all four sides." : "Find the perimeter. The opposite sides are the same length.", hint: "Perimeter is the distance all the way around. Add all four sides.", opts: nOpts(P, [w + h, w * h, P + 2, P - 2, P + 4], 4, 1), yes: `The perimeter is ${P}.` };
  },
  graph(lv, i) {
    const k = lv === 1 ? 2 : pick([5, 10]), ks = sample(vehs, lv === 1 ? 3 : 4), kinds = ks.map(x => x[0]), names = ks.map(x => x[1]), counts = sample(range(1, lv === 1 ? 5 : 6), kinds.length);
    const a = rnd(0, kinds.length - 1); let b; do b = rnd(0, kinds.length - 1); while (b === a);
    const type = lv === 1 ? "count" : ["count", "more", "all"][i % 3], hi = counts[a] > counts[b] ? a : b, lo = hi === a ? b : a;
    const ans = type === "count" ? counts[a] * k : type === "more" ? (counts[hi] - counts[lo]) * k : (counts[a] + counts[b]) * k;
    const ask = type === "count" ? `How many ${names[a]} are there?` : type === "more" ? `How many more ${names[hi]} than ${names[lo]} are there?` : `How many ${names[a]} and ${names[b]} are there in all?`;
    return { view: "pick", key: type + kinds.join("") + counts.join() + a + b + k, ans, vis: lv === 3 ? sgraphPic(kinds, counts, k) : pgraphPic(kinds, counts, k), visCls: "g2m-v56", say: ask, hint: lv === 3 ? "Read the numbers on the side of the graph." : `Each one stands for ${k}. Count by ${k}s.`, opts: nOpts(ans, [ans / k, ans + k, ans - k, counts[a], ans + 2 * k], 4, 1), yes: `Yes! ${ans}.` };
  },
  weigh(lv, i) {
    if (lv === 1) { const L = rnd(1, 9); return { view: "pick", key: "L" + L, ans: L, vis: tankPic(L), visCls: "g2m-v50", say: "How many liters of water are in the tank?", hint: "Look at the line at the top of the water.", opts: unitOpts(L, [L + 1, L - 1, L + 2, 10 - L], "L", "liters"), yes: `Yes! ${L} ${L === 1 ? "liter" : "liters"}.` }; }
    if (lv === 2) {
      if (i % 2 === 0) { const v = rnd(1, 9), item = pick(["melon", "flour", "apples"]); return { view: "pick", key: item + v, ans: v, vis: scalePic(v, 10, item), visCls: "g2m-v50", say: "How many kilograms does it weigh?", hint: "Look at where the red hand points.", opts: unitOpts(v, [v + 1, v - 1, v + 2, 10 - v], "kg", "kilograms"), yes: `Yes! ${v} ${v === 1 ? "kilogram" : "kilograms"}.` }; }
      const v = rnd(1, 9) * 100, item = pick(["honey", "bread", "carrots"]);
      return { view: "pick", key: item + v, ans: v, vis: scalePic(v, 1000, item, true), visCls: "g2m-v50", say: "How many grams does it weigh?", hint: "Look at where the red hand points.", opts: unitOpts(v, [v + 100, v - 100, v + 200, 1000 - v], "g", "grams", 100), yes: `Yes! ${v} grams.` };
    }
    if (i % 3 === 2) { const light = Math.random() < .5, item = pick(light ? ["honey", "bread", "carrots"] : ["melon", "flour", "apples"]); return { view: "pick", key: "u" + item, vis: itemPic(item), visCls: "g2m-v50", optCls: "g1m-two", opts: [{ html: "<b>grams</b>", label: "grams", ok: light, cls: "g1m-txt" }, { html: "<b>kilograms</b>", label: "kilograms", ok: !light, cls: "g1m-txt" }], say: "Which is better for weighing this: grams or kilograms?", hint: "Is it light or heavy?", yes: light ? "Yes! Grams are for light things." : "Yes! Kilograms are for heavy things." }; }
    let a, b; do { a = rnd(2, 9); b = rnd(1, 8); } while (a <= b || a + b > 12);
    const all = i % 3 === 0, ans = all ? a + b : a - b;
    return { view: "pick", key: (all ? "all" : "more") + a + b, ans, vis: tankPic(a, b), visCls: "g2m-v40", eq: `${a} ${all ? "+" : "−"} ${b} = ${gap}`, eqCls: "sm", done: `${a} ${all ? "+" : "−"} ${b} = <b>${ans}</b>`, say: all ? "How many liters are in the two tanks in all?" : "How many more liters are in the first tank?", hint: "Read each tank first.", opts: unitOpts(ans, [all ? a - b : a + b, ans + 1, ans - 1, ans + 2], "L", "liters"), yes: `${a} ${all ? "plus" : "take away"} ${b} equals ${ans}.` };
  }
});
Object.assign(N, { hto: [4, 4, 6], cmp3: [6, 6, 4], skip2: 3, even: [6, 6, 8], add2: 5, sub2: 5, hops: 5, rows: 5, clock5: [5, 4, 6], money: [5, 4, 6], ruler: 5, thirds: [6, 6, 6], times: 6, share: [3, 5, 6], famx: 5, round: 6, step2: 4, fline: [5, 5, 6], same: 5, clock1: [5, 4, 5], area: [5, 5, 6], perim: 5, graph: [4, 6, 6], weigh: [5, 6, 6] });

/* ---------- new ways to show a question ---------- */
const HTO = { h: ["hundred", "hundreds"], t: ["ten", "tens"], o: ["one", "ones"] };
const LAB = { five: "$5", one: "$1", quarter: "25¢", dime: "10¢", nickel: "5¢", penny: "1¢" }, CASH = { five: "five dollar bill", one: "one dollar bill", quarter: "quarter", dime: "dime", nickel: "nickel", penny: "penny" };
Object.assign(V, {
  /* build a number with hundred-flats, ten-rods and ones */
  build3(g, q) {
    const top = el("div", "g1m-top"), mat = el("div", "g2m-mat"), bot = el("div", "g1m-bot g1m-ctl"), cnt = { h: 0, t: 0, o: 0 };
    let locked = false;
    const draw = () => mat.replaceChildren(...["h", "t", "o"].map(k => btn("g2m-col", `<span class="g1m-head"><b>${cnt[k]}</b> ${HTO[k][cnt[k] === 1 ? 0 : 1]}</span><span class="g1m-pile">${colPic(k, cnt[k])}</span>`, () => { if (locked || !cnt[k]) return; cnt[k]--; sfx.soft(); draw(); }, `Take away one ${HTO[k][0]}`)));
    const adds = ["h", "t", "o"].map(k => btn("g1m-pill", `➕ ${Cap(HTO[k][0])}`, () => { if (locked) return; if (cnt[k] >= 9) return wrong(mat); cnt[k]++; sfx.pop(); draw(); }, `Add one ${HTO[k][0]}`));
    const check = btn("g1m-pill go", "✅ Check", () => {
      if (locked) return;
      const have = cnt.h * 100 + cnt.t * 10 + cnt.o;
      if (have !== q.goal) { wrong(mat); return say(`You have ${have}. ${have < q.goal ? "Add some more." : "Take some away."}`); }
      locked = true; g.win(mat, q.yes);
    }, "Check");
    draw(); top.append(el("div", "g1m-eq sm", String(q.goal)), mat); bot.append(...adds, check); g.box.append(top, bot);
    g.solve = () => { const want = { h: q.goal / 100 | 0, t: (q.goal / 10 | 0) % 10, o: q.goal % 10 }, x = ["h", "t", "o"].findIndex(k => cnt[k] < want[k]); (x >= 0 ? adds[x] : check).click(); };
    g.miss = () => { check.click(); return true; };
  },
  /* pay at the farm stand: put bills and coins on the counter */
  pay(g, q) {
    const top = el("div", "g1m-top"), tray = el("div", "g2m-tray"), bot = el("div", "g1m-bot g1m-ctl g2m-cash"), put = [];
    let locked = false;
    const tot = () => put.reduce((s, k) => s + VAL[k], 0);
    const draw = () => tray.replaceChildren(...put.map((k, x) => btn("g2m-put g2m-" + (VAL[k] >= 100 ? "bill" : "coin"), cash(k), () => { if (locked) return; put.splice(x, 1); sfx.soft(); draw(); }, `Take back a ${CASH[k]}`)));
    const adds = q.kinds.map(k => { const b = btn("g2m-add g2m-" + (VAL[k] >= 100 ? "bill" : "coin"), cash(k) + `<span>${LAB[k]}</span>`, () => { if (locked) return; if (put.length >= 16) { wrong(tray); return say("That is a lot of money. Take some back."); } put.push(k); sfx.pop(); draw(); }, `Put down a ${CASH[k]}`); b._k = k; bot.append(b); return b; });
    const check = btn("g1m-pill go", "✅ Check", () => {
      if (locked) return;
      const have = tot();
      if (have !== q.amt) { wrong(tray); return say(!have ? "Tap the money to pay." : have > 999 ? "That is too much. Take some back." : `You have ${moneySay(have)} ${have < q.amt ? "Add some more." : "That is too much. Take some back."}`); }
      locked = true; g.win(tray, q.yes);
    }, "Check");
    draw(); bot.append(check); top.append(mkVis(standPic(q.item, q.amt), "g2m-v36"), tray); g.box.append(top, bot);
    g.solve = () => { const left = q.amt - tot(); (left > 0 ? adds.find(b => VAL[b._k] <= left) : left < 0 ? tray.firstChild : check)?.click(); };
    g.miss = () => { check.click(); return true; };
  },
  /* share crates between trucks, one at a time */
  deal(g, q) {
    const top = el("div", "g1m-top"), pile = el("div", "g2m-cpile"), row = el("div", "g1m-bot g2m-trucks"), on = Array(q.k).fill(0), eq = el("div", "g1m-eq sm", `${q.n} ÷ ${q.k} = ${gap}`);
    const one = `<svg viewBox="0 0 16 16" aria-hidden="true">${crate(1, 1, 14)}</svg>`;
    let left = q.n, locked = false;
    const tb = rep(q.k).map(x => { const b = btn("g2m-truck", "", () => { if (locked || !left) return; on[x]++; left--; sfx.pop(); draw(); if (!left) settle(); }, "Load one crate on this truck"); row.append(b); return b; });
    const draw = () => { pile.replaceChildren(...rep(left).map(() => el("i", "g2m-cr", one))); tb.forEach((b, x) => { b.innerHTML = flatbed(Math.min(on[x], 10), x) + `<b>${on[x]}</b>`; }); };
    const again = btn("g1m-pill", "↩️ Start again", () => { if (locked) return; on.fill(0); left = q.n; sfx.soft(); draw(); }, "Start again");
    function settle() {
      if (on.every(v => v === q.per)) { locked = true; eq.innerHTML = `${q.n} ÷ ${q.k} = <b>${q.per}</b>`; return g.win(row, q.yes); }
      wrong(row); say("Not fair yet. Every truck needs the same number. Tap Start again.");
    }
    draw(); top.append(eq, pile, again); g.box.append(top, row);
    g.solve = () => { if (locked) return; if (!left) return again.click(); tb[on.indexOf(Math.min(...on))].click(); };
    g.miss = () => false;
  },
  /* tap the right mark on a number line */
  line(g, q) {
    const top = el("div", "g1m-top"), box = el("div", "g2m-linebox"), rail = el("div", "g2m-rail"), tot = q.d * q.max;
    let locked = false;
    if (q.bar) box.append(el("div", "g2m-lbar", rep(q.d).map(() => "<i></i>").join("")));
    const ts = range(0, tot).map(x => {
      const whole = x % q.d === 0, b = btn("g2m-tick" + (whole ? " whole" : ""), `<i></i><span>${whole ? x / q.d : ""}</span>`, () => {
        if (locked) return;
        if (x !== q.n) { b.classList.add("no"); wrong(b); say(q.hint); return; }
        locked = true; b.classList.add("on"); g.win(b, q.yes);
      }, whole ? String(x / q.d) : "a mark");
      b.style.left = (x / tot * 100) + "%"; rail.append(b); return b;
    });
    box.append(rail); top.append(el("div", "g1m-eq", q.eq), box); g.box.append(top);
    g.solve = () => ts[q.n].click();
    g.miss = () => { const b = ts.find((t, x) => x !== q.n && !t.classList.contains("no")); if (b) b.click(); return !!b; };
  },
  /* a story problem on a card, with the two steps shown once it is solved */
  story(g, q) {
    const top = el("div", "g1m-top"), card = el("div", "g2m-story", `<div class="g2m-strip">${sitePic()}</div><p>${q.story}</p>`), bot = el("div", "g1m-bot g1m-opts");
    let locked = false;
    q.opts.forEach(o => {
      const b = btn("g1m-b", o.html, () => {
        if (locked) return;
        if (!o.ok) { b.classList.add("no"); wrong(b); say(q.hint); return; }
        locked = true; b.classList.add("right"); card.append(el("div", "g2m-work popin", q.work)); g.win(b, q.yes);
      }, o.label);
      b._ok = !!o.ok; bot.append(b);
    });
    top.append(card); g.box.append(top, bot);
    g.solve = () => [...bot.children].find(b => b._ok)?.click();
    g.miss = () => { const b = [...bot.children].find(x => !x._ok && !x.classList.contains("no")); if (b) b.click(); return !!b; };
  },
  /* set a clock to the minute: the minute hand moves by five or by one */
  clockfine(g, q) {
    const top = el("div", "g1m-top"), bot = el("div", "g1m-bot g1m-ctl"), face = mkVis(clock(12, 0), "g1m-clock");
    let h = q.h === 12 ? 6 : 12, m = 0, locked = false;
    const draw = () => { face.innerHTML = clock(h, m); };
    const mk = (label, name, fn) => btn("g1m-pill", label, () => { if (locked) return; fn(); draw(); sfx.pop(); }, name);
    const hb = mk("🔴 Hour", "Move the hour hand", () => { h = h % 12 + 1; }), m5 = mk("🔵 +5", "Move the minute hand five minutes", () => { m = (m + 5) % 60; }), m1 = mk("🔵 +1", "Move the minute hand one minute", () => { m = (m + 1) % 60; });
    const check = btn("g1m-pill go", "✅ Check", () => {
      if (locked) return;
      if (h !== q.h || m !== q.m) { wrong(face); return say(h !== q.h ? "Look at the short red hand. Which hour does it point to?" : "Look at the long blue hand."); }
      locked = true; g.win(face, q.yes);
    }, "Check");
    draw(); top.append(el("div", "g1m-eq sm", `${q.h}:${pad(q.m)}`), face); bot.append(hb, m5, m1, check); g.box.append(top, bot);
    g.solve = () => (h !== q.h ? hb : m === q.m ? check : (q.m - m + 60) % 60 >= 5 ? m5 : m1).click();
    g.miss = () => { if (h === q.h && m === q.m) return false; check.click(); return true; };
  }
});

/* ---------- onto the shelves, easiest first ---------- */
const MA = (area, icon, name, kind, lv) => A(area, icon, name, run, { kind, lv });
const shelf2 = lv => [
  MA("math2", "🧱", "Hundreds, Tens and Ones", "hto", lv), MA("math2", "🚛", "Bigger Number to 1,000", "cmp3", lv), MA("math2", "🛣️", "Count by 5s, 10s and 100s", "skip2", lv), MA("math2", "🚗", "Odd or Even", "even", lv),
  MA("math2", "➕", "Add with Trading", "add2", lv), MA("math2", "➖", "Take Away with Trading", "sub2", lv), MA("math2", "🐸", "Number Line Hops", "hops", lv), MA("math2", "🥕", "Rows and Columns", "rows", lv),
  MA("math2", "🕔", "Clock to Five Minutes", "clock5", lv), MA("math2", "💵", "Dollars and Cents", "money", lv), MA("math2", "📏", "Inches and Centimeters", "ruler", lv), MA("math2", "🥧", "Halves, Thirds and Fourths", "thirds", lv)
];
const shelf3 = lv => [
  MA("math3", "✖️", "Times Tables", "times", lv), MA("math3", "📦", "Share It Out", "share", lv), MA("math3", "🏠", "Times and Divide Families", "famx", lv), MA("math3", "⛰️", "Round It", "round", lv),
  MA("math3", "🚚", "Two-Step Problems", "step2", lv), MA("math3", "📍", "Fractions on a Line", "fline", lv), MA("math3", "🍫", "Same Fraction", "same", lv), MA("math3", "⏱️", "Clock to the Minute", "clock1", lv),
  MA("math3", "🔲", "Area", "area", lv), MA("math3", "🚧", "Perimeter", "perim", lv), MA("math3", "📊", "Scaled Graphs", "graph", lv), MA("math3", "⚖️", "Weigh and Pour", "weigh", lv)
];
return [{ 1: shelf2(1), 2: shelf2(2), 3: shelf2(3) }, { 1: shelf3(1), 2: shelf3(2), 3: shelf3(3) }];
})();
