"use strict";
/*g1-wrapped*/ const [G1_MATH, G1M] = (() => {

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
let g1mUid = 0;
const g1mSh = "rgba(43,35,80,.16)";
const g1mK = (w = 3) => `stroke="${g1mInk}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const g1mF = v => (+v).toFixed(1);
/* a glossy round counter or bead: darker underside, main tone, white glint */
const g1mBall = (x, y, r, c, d, sw, ink) => `<circle cx="${g1mF(x)}" cy="${g1mF(y)}" r="${r}" fill="${d}" stroke="${ink || g1mInk}" stroke-width="${sw}"/><circle cx="${g1mF(x - r * .1)}" cy="${g1mF(y - r * .13)}" r="${g1mF(r * .78)}" fill="${c}"/><ellipse cx="${g1mF(x - r * .36)}" cy="${g1mF(y - r * .4)}" rx="${g1mF(r * .3)}" ry="${g1mF(r * .17)}" fill="#fff" opacity=".85" transform="rotate(-35 ${g1mF(x - r * .36)} ${g1mF(y - r * .4)})"/>`;
/* Two ten-frames, drawn as wooden trays. Adding: a red counters, then b blue ones. Taking away: a counters with the last b crossed out. */
function g1mFrames(a, b, sub) {
  const n = sub ? a : a + b, X0 = f => 4 + f * 124, CX = i => X0(i / 10 | 0) + 4 + (i % 5) * 22 + 11, CY = i => 8 + (i % 10 / 5 | 0) * 24 + 12;
  let s = "";
  for (let f = 0; f < 2; f++) {
    const x0 = X0(f);
    s += `<rect x="${x0 + 2}" y="9" width="118" height="56" rx="10" fill="${g1mSh}"/><rect x="${x0}" y="4" width="118" height="56" rx="10" fill="#c98a4b" ${g1mK(3)}/><path d="M${x0 + 9} 7.4H${x0 + 109}" stroke="#ecc08a" stroke-width="1.8" stroke-linecap="round"/><path d="M${x0 + 9} 57H${x0 + 109}" stroke="#a2672f" stroke-width="1.8" stroke-linecap="round"/>`;
    for (let k = 0; k < 10; k++) { const wx = x0 + 5 + (k % 5) * 22, wy = 9 + (k / 5 | 0) * 24; s += `<rect x="${wx}" y="${wy}" width="20" height="22" rx="6.5" fill="#fff4d6" stroke="#8a5626" stroke-width="1.3"/><path d="M${wx + 4} ${wy + 2.6}H${wx + 16}" stroke="#e2c88f" stroke-width="2.4" stroke-linecap="round"/>`; }
  }
  for (let i = 0; i < n; i++) {
    const x = CX(i), y = CY(i), gone = sub && i >= a - b, blue = !sub && i >= a;
    s += gone ? `<g><circle cx="${x}" cy="${y}" r="8" fill="#f1e2bd" stroke="#a89572" stroke-width="1.5" stroke-dasharray="2.6 2.2"/><path d="M${x - 5.2} ${y - 5.2}L${x + 5.2} ${y + 5.2}M${x + 5.2} ${y - 5.2}L${x - 5.2} ${y + 5.2}" stroke="#e8433f" stroke-width="2.8" stroke-linecap="round"/></g>`
      : `<g class="g1m-c">${g1mBall(x, y, 8.4, blue ? "#4da6f0" : "#f4746b", blue ? "#1f6fc0" : "#c9423f", 1.8)}<text x="${x}" y="${y + 3.6}" font-size="10" font-weight="800" text-anchor="middle" fill="#fff"></text></g>`;
  }
  return `<svg viewBox="0 0 250 68" role="img" aria-label="counters to count">${s}</svg>`;
}
/* a small green frog, sitting with its feet at (x, y) */
const g1mFrog = (x, y) => `<g transform="translate(${x} ${y - 11})"><ellipse cx="0" cy="11.5" rx="12" ry="2.2" fill="${g1mSh}"/><ellipse cx="-8.6" cy="6.5" rx="5.6" ry="4.2" fill="#3f9a3a" ${g1mK(1.4)}/><ellipse cx="8.6" cy="6.5" rx="5.6" ry="4.2" fill="#3f9a3a" ${g1mK(1.4)}/><ellipse cx="0" cy="2" rx="10" ry="8.6" fill="#62b84c" ${g1mK(1.6)}/><ellipse cx="0" cy="5.2" rx="6.2" ry="4.6" fill="#dff3ad"/><circle cx="-5.4" cy="-6.4" r="4.3" fill="#62b84c" ${g1mK(1.4)}/><circle cx="5.4" cy="-6.4" r="4.3" fill="#62b84c" ${g1mK(1.4)}/><circle cx="-5.4" cy="-6.6" r="2.7" fill="#fff"/><circle cx="5.4" cy="-6.6" r="2.7" fill="#fff"/><circle cx="-5" cy="-6.4" r="1.5" fill="${g1mInk}"/><circle cx="5.8" cy="-6.4" r="1.5" fill="${g1mInk}"/><circle cx="-5.5" cy="-7" r=".55" fill="#fff"/><circle cx="5.3" cy="-7" r=".55" fill="#fff"/><path d="M-4.6 -.6Q0 2.6 4.6 -.6" fill="none" ${g1mK(1.1)}/><circle cx="-6.6" cy="0" r="1.3" fill="#f7a8b8" opacity=".8"/><circle cx="6.6" cy="0" r="1.3" fill="#f7a8b8" opacity=".8"/><path d="M-6.4 10.6h3.4M3 10.6h3.4" stroke="#3f9a3a" stroke-width="2.6" stroke-linecap="round"/></g>`;
const g1mBloom = (x, y) => `<path d="M${x} ${y + 15}V${y + 3}" stroke="#3f9a3a" stroke-width="2.2" stroke-linecap="round"/><path d="M${x} ${y + 10}q5 -4 7 1q-4 2 -7 -1z" fill="#62b84c" ${g1mK(.9)}/>${[0, 72, 144, 216, 288].map(a => `<circle cx="${g1mF(x + 4.1 * Math.sin(a * Math.PI / 180))}" cy="${g1mF(y - 4.1 * Math.cos(a * Math.PI / 180))}" r="3.3" fill="#f77fb0" ${g1mK(1)}/>`).join("")}<circle cx="${x}" cy="${y}" r="2.6" fill="#ffd21f" ${g1mK(1)}/>`;
/* A number line from 0 to 20, drawn as a garden path of stepping stones. A frog hops from one number to another. */
function g1mLine(from, to) {
  const X = i => 20 + i * 20;
  let s = `<rect x="2" y="-40" width="436" height="94" rx="13" fill="#9fd676" ${g1mK(3)}/><path d="M3.6 -6Q90 -17 200 -9T436.4 -12V-27Q436.4 -38.4 425 -38.4H15Q3.6 -38.4 3.6 -27Z" fill="#c2e79b"/><path d="M3.6 6H436.4V42H3.6Z" fill="#edd5a3"/><path d="M3.6 6H436.4M3.6 42H436.4" stroke="#c7a164" stroke-width="2"/>`;
  [[30, -27], [96, -22], [168, -30], [246, -24], [322, -29], [398, -23]].forEach(([x, y], i) => { s += i % 2 ? `<path d="M${x - 5} ${y + 4}q1 -6 3 -7q0 4 2 7q1 -6 4 -8q-1 5 1 8z" fill="#62b84c"/>` : `<circle cx="${x}" cy="${y}" r="2.4" fill="#fff"/><circle cx="${x + 5}" cy="${y + 2}" r="2.4" fill="#fff"/><circle cx="${x + 2}" cy="${y + 5}" r="2.4" fill="#fff"/><circle cx="${x + 2.4}" cy="${y + 2.4}" r="1.5" fill="#ffd21f"/>`; });
  [[60, 47], [150, 48], [262, 47], [356, 48]].forEach(([x, y]) => { s += `<path d="M${x - 5} ${y + 3}q1 -6 3 -7q0 4 2 7q1 -6 4 -8q-1 5 1 8z" fill="#4da043"/>`; });
  for (let i = 0; i <= 20; i++) s += `<ellipse cx="${X(i)}" cy="26.6" rx="8.8" ry="8.4" fill="#b9a98c"/><ellipse cx="${X(i)}" cy="24" rx="8.8" ry="8.6" fill="${i === from ? "#ffcfc8" : i === to ? "#c9f2c0" : "#fdfaf2"}" ${g1mK(1.6)}/><text x="${X(i)}" y="28" font-size="11" font-weight="800" text-anchor="middle" fill="${g1mInk}">${i}</text>`;
  if (from != null && to != null) { const d = to > from ? 1 : -1; for (let i = from; i !== to; i += d) s += `<path d="M${X(i) + d * 2} 12Q${X(i) + d * 10} -9 ${X(i + d) - d * 2} 12" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/><path d="M${X(i) + d * 2} 12Q${X(i) + d * 10} -9 ${X(i + d) - d * 2} 12" fill="none" stroke="#e8433f" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="3.4 3"/>`; }
  if (to != null) s += g1mBloom(X(to), -4);
  if (from != null) s += g1mFrog(X(from), 14);
  return `<svg viewBox="0 -42 440 98" role="img" aria-label="number line">${s}</svg>`;
}
/* Ten-bars and single beads. Gold is the first number, blue is what is added, crossed bars are taken away.
   Single beads stack in tens, so ten of them stand as tall as a bar. */
function g1mBeadPic(t1, o1, t2 = 0, o2 = 0, cut = 0, W = 0) {
  const C = [["#f7bd24", "#a86c00", "#ffe590"], ["#4da6f0", "#1a559c", "#bfe0ff"]];
  const bead = (x, y, c) => `<circle cx="${x}" cy="${y}" r="4.7" fill="${C[c][0]}" stroke="${C[c][1]}" stroke-width="1.2"/><path d="M${x - 3.3} ${y + 1.6}A3.7 3.7 0 0 0 ${x + 3.3} ${y + 1.6}A4.6 4.6 0 0 1 ${x - 3.3} ${y + 1.6}Z" fill="${C[c][1]}" opacity=".45"/><ellipse cx="${x - 1.5}" cy="${y - 1.8}" rx="1.7" ry="1" fill="#fff" opacity=".9" transform="rotate(-30 ${x - 1.5} ${y - 1.8})"/>`;
  let s = "", x = 9;
  for (let i = 0; i < t1 + t2; i++, x += 14) {
    const c = i < t1 ? 0 : 1, gone = i < t1 && i >= t1 - cut;
    s += `<g${gone ? ' opacity=".38"' : ""}><rect x="${x - 1.6}" y="1.6" width="3.2" height="104.8" rx="1.6" fill="${C[c][1]}"/><circle cx="${x}" cy="2.6" r="2" fill="${C[c][2]}" stroke="${C[c][1]}" stroke-width="1"/><circle cx="${x}" cy="105.4" r="2" fill="${C[c][2]}" stroke="${C[c][1]}" stroke-width="1"/>${range(0, 9).map(k => bead(x, 9 + k * 10, c)).join("")}</g>`;
    if (gone) s += `<path d="M${x - 5} 12L${x + 5} 96" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M${x - 5} 12L${x + 5} 96" stroke="#e8433f" stroke-width="2.8" stroke-linecap="round"/>`;
  }
  if (t1 + t2 && o1 + o2) x += 10;
  [...Array(o1).fill(0), ...Array(o2).fill(1)].forEach((c, i) => { s += bead(x + (i / 10 | 0) * 14, 99 - (i % 10) * 10, c); });
  x += Math.max(o1 + o2 ? 1 : 0, Math.ceil((o1 + o2) / 10)) * 14 - (o1 + o2 ? 5 : t1 + t2 ? 5 : -10);
  return `<svg viewBox="0 0 ${W || x} 108" role="img" aria-label="beads">${s}</svg>`;
}
/* a round tree with two tones of leaf and a few red apples, its trunk standing at (x, y) */
const g1mTree = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><ellipse cx="0" cy="1" rx="20" ry="4" fill="${g1mSh}"/><path d="M-5 0Q-3 -16 -6 -30H6Q3 -16 5 0Z" fill="#9a6a3c" ${g1mK(2.6)}/><path d="M-1 -4Q0 -16 -2 -26" stroke="#7b4f27" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M0 -24C-26 -20 -34 -44 -22 -56C-24 -76 -4 -84 6 -74C22 -84 38 -66 28 -52C38 -36 22 -20 0 -24Z" fill="#4fa548" ${g1mK(3)}/><path d="M-4 -34C-22 -34 -26 -48 -17 -55C-18 -70 -3 -75 5 -67C16 -73 27 -62 21 -52C12 -58 -2 -52 -4 -34Z" fill="#74c55a"/>${[[-14, -40], [8, -34], [16, -56], [-4, -62]].map(([ax, ay]) => `<circle cx="${ax}" cy="${ay}" r="4.2" fill="#e8433f" ${g1mK(1.4)}/><circle cx="${ax - 1.3}" cy="${ay - 1.4}" r="1.1" fill="#fff" opacity=".8"/>`).join("")}</g>`;
const g1mCloud = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-22 8H22A9 9 0 0 0 20 -9A12 12 0 0 0 -3 -13A10 10 0 0 0 -20 -6A8 8 0 0 0 -22 8Z" fill="#fff"/><path d="M-22 8H22A9 9 0 0 0 27 2Q10 6 -26 3A8 8 0 0 0 -22 8Z" fill="#dcecf8"/></g>`;
/* The fact family house on its street: the big number lives in the attic, the two small ones behind the windows. */
function g1mHouse(a, b, c) {
  const id = "g1mh" + (++g1mUid);
  const t = (x, y, v) => `<text x="${x}" y="${y}" font-size="27" font-weight="800" text-anchor="middle" fill="${v === "?" ? "#e8433f" : g1mInk}">${v}</text>`;
  const win = (x, v) => `<rect x="${x - 4}" y="82" width="58" height="50" rx="4" fill="#fff" ${g1mK(3.4)}/><rect x="${x + 1}" y="87" width="48" height="40" rx="2" fill="#dff2ff"/><path d="M${x + 1} 87H${x + 49}V93H${x + 1}Z" fill="#bfe0f7"/>${t(x + 25, 117, v)}<path d="M${x - 8} 132H${x + 58}V139H${x - 8}Z" fill="#c98a4b" ${g1mK(2.6)}/>`;
  const pick = x => range(0, 4).map(i => `<path d="M${x + i * 11} 150V127L${x + i * 11 + 4} 122L${x + i * 11 + 8} 127V150Z" fill="#fff" ${g1mK(2)}/>`).join("") + `<path d="M${x - 2} 134H${x + 54}M${x - 2} 143H${x + 54}" stroke="#fff" stroke-width="4"/><path d="M${x - 2} 132H${x + 54}M${x - 2} 136H${x + 54}M${x - 2} 141H${x + 54}M${x - 2} 145H${x + 54}" stroke="${g1mInk}" stroke-width="1" opacity=".5"/>`;
  const roofRows = [34, 46, 58, 70].map(y => { const hw = (y - 6) * 1.32 - 6; return range(0, Math.floor(hw / 7)).map(i => `M${g1mF(150 - hw + i * 14)} ${y}q7 6 14 0`).join(""); }).join("");
  return `<svg viewBox="0 0 300 172" role="img" aria-label="number house"><defs><clipPath id="${id}"><rect x="2" y="2" width="296" height="168" rx="14"/></clipPath><clipPath id="${id}r"><path d="M150 6L240 76H60Z"/></clipPath></defs><g clip-path="url(#${id})">
  <rect width="300" height="172" fill="#bfe6fb"/><rect y="70" width="300" height="60" fill="#dff3fd"/>${g1mCloud(52, 26, .9)}${g1mCloud(252, 34, .7)}
  <path d="M0 112Q60 84 130 106T300 96V172H0Z" fill="#a9db85"/><path d="M0 128Q80 112 160 124T300 118V172H0Z" fill="#7cc25f"/>
  <g transform="translate(252 62)"><rect x="0" y="22" width="44" height="36" fill="#8fd0c8" ${g1mK(2.6)}/><path d="M-5 24L22 2L49 24Z" fill="#8f6fe0" ${g1mK(2.6)}/><rect x="8" y="32" width="12" height="12" fill="#fff6c9" ${g1mK(2)}/><rect x="27" y="36" width="10" height="22" fill="#c98a4b" ${g1mK(2)}/></g>
  ${g1mTree(30, 138, .92)}
  <rect x="0" y="150" width="300" height="8" fill="#e6dfd0"/><path d="M0 150H300" stroke="${g1mInk}" stroke-width="2"/><rect x="0" y="158" width="300" height="14" fill="#8f8aa6"/><path d="M0 158H300" stroke="${g1mInk}" stroke-width="2"/><path d="M10 165H290" stroke="#fff6c9" stroke-width="2.4" stroke-dasharray="16 12"/>
  ${pick(232)}
  <ellipse cx="150" cy="150" rx="88" ry="5" fill="${g1mSh}"/>
  <rect x="186" y="18" width="18" height="38" fill="#c9584f" ${g1mK(3.4)}/><path d="M186 30H204M186 42H204M195 18V30M192 30V42" stroke="#8e2f2b" stroke-width="1.4"/><rect x="182" y="12" width="26" height="8" rx="2" fill="#e9e2d0" ${g1mK(3)}/>
  <rect x="72" y="74" width="156" height="76" fill="#ffe7a3" ${g1mK(4.2)}/><rect x="212" y="76" width="14" height="72" fill="#f1cd76"/><path d="M76 96H210M76 112H210M76 128H210M76 142H210" stroke="#f1cd76" stroke-width="1.6"/>
  <path d="M150 6L240 76H60Z" fill="#e8554e" ${g1mK(4.2)}/><g clip-path="url(#${id}r)"><path d="${roofRows}" fill="none" stroke="#b93a37" stroke-width="2"/><path d="M150 6L60 76" stroke="#ff9488" stroke-width="9" opacity=".7"/></g><path d="M150 6L240 76H60Z" fill="none" ${g1mK(4.2)}/>
  <circle cx="150" cy="48" r="21" fill="#fffdf0" ${g1mK(3.6)}/><path d="M133.500 40A18 18 0 0 1 150 30.500" fill="none" stroke="#f1e3b4" stroke-width="3" stroke-linecap="round"/>${t(150, 58, c)}
  ${win(82, a)}${win(168, b)}
  <rect x="139" y="104" width="22" height="46" rx="3" fill="#3f9be8" ${g1mK(3)}/><rect x="143" y="109" width="14" height="14" rx="2" fill="#bfe0ff" ${g1mK(1.6)}/><rect x="143" y="128" width="14" height="16" rx="2" fill="none" stroke="#1f6fc0" stroke-width="1.6"/><circle cx="157" cy="127" r="1.8" fill="#ffd21f" ${g1mK(1)}/><rect x="134" y="148" width="32" height="5" rx="1.5" fill="#d7d0c0" ${g1mK(2)}/>
  <path d="M64 150q-2 -12 8 -12q2 -8 10 -4q8 -2 8 6q6 2 4 10z" fill="#4fa548" ${g1mK(2.4)}/><circle cx="74" cy="143" r="2.2" fill="#f77fb0"/><circle cx="84" cy="140" r="2.2" fill="#ffd21f"/>
  <path d="M206 150q-2 -10 6 -10q2 -8 10 -4q8 -2 8 6q6 2 4 8z" fill="#4fa548" ${g1mK(2.4)}/><circle cx="216" cy="143" r="2.2" fill="#ffd21f"/><circle cx="226" cy="141" r="2.2" fill="#f77fb0"/>
  </g><rect x="2" y="2" width="296" height="168" rx="14" fill="none" ${g1mK(4)}/></svg>`;
}
/* A balance scale on a table: brass beam, hanging pans, a card with a sum in each pan. */
function g1mScale(L, R) {
  const pan = (x, v) => `<path d="M${x} 34L${x - 40} 97M${x} 34L${x + 40} 97M${x} 34V56" stroke="${g1mInk}" stroke-width="3.4" stroke-linecap="round"/><path d="M${x} 34L${x - 40} 97M${x} 34L${x + 40} 97" stroke="#c9ccd6" stroke-width="1.4" stroke-linecap="round" stroke-dasharray="3 3"/><ellipse cx="${x}" cy="98" rx="50" ry="7" fill="#c98f14" ${g1mK(3.4)}/><rect x="${x - 43}" y="57" width="86" height="38" rx="9" fill="#fffdf3" ${g1mK(3)}/><path d="M${x - 37} 91H${x + 37}" stroke="#e7dfc6" stroke-width="3" stroke-linecap="round"/><text x="${x}" y="84" font-size="22" font-weight="800" text-anchor="middle" fill="${g1mInk}">${v}</text><path d="M${x - 50} 98Q${x - 44} 122 ${x} 122Q${x + 44} 122 ${x + 50} 98Q${x} 108 ${x - 50} 98Z" fill="#ffd34d" ${g1mK(3.4)}/><path d="M${x - 38} 108Q${x - 30} 116 ${x - 12} 117.500" fill="none" stroke="#fff1b0" stroke-width="3" stroke-linecap="round"/><path d="M${x + 14} 118Q${x + 36} 115 ${x + 43} 104" fill="none" stroke="#d99a1c" stroke-width="3" stroke-linecap="round"/><circle cx="${x}" cy="34" r="4.5" fill="#ffd34d" ${g1mK(2.4)}/>`;
  const id = "g1ms" + (++g1mUid);
  return `<svg class="g1m-scale" viewBox="0 0 320 176" role="img" aria-label="balance scale"><defs><clipPath id="${id}"><rect x="2" y="2" width="316" height="172" rx="14"/></clipPath></defs><g clip-path="url(#${id})"><rect width="320" height="176" fill="#e3f1f6"/><path d="${range(0, 7).map(i => `M${20 + i * 40} 0V152`).join("")}" stroke="#d3e7ee" stroke-width="10"/><rect y="150" width="320" height="26" fill="#d9a05c"/><path d="M0 150H320" stroke="${g1mInk}" stroke-width="3"/><path d="M0 156H320" stroke="#f0c488" stroke-width="3"/><path d="M30 166H120M170 170H290" stroke="#b97f40" stroke-width="2" stroke-linecap="round"/></g>
  <ellipse cx="160" cy="158" rx="70" ry="6" fill="${g1mSh}"/>
  <path d="M112 158Q112 146 126 146H194Q208 146 208 158Z" fill="#b9783f" ${g1mK(3.6)}/><path d="M124 150H180" stroke="#dba36a" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M152 146L155 40H165L168 146Z" fill="#f4b41a" ${g1mK(3.6)}/><path d="M157.500 140L159 46" stroke="#ffe590" stroke-width="2.6" stroke-linecap="round"/><path d="M164 140L163 60" stroke="#c98f14" stroke-width="2" stroke-linecap="round"/>
  <g class="g1m-beam"><rect x="56" y="28.500" width="208" height="11" rx="5.500" fill="#f4b41a" ${g1mK(3.4)}/><path d="M64 32H256" stroke="#ffe590" stroke-width="2.2" stroke-linecap="round"/>${pan(64, L)}${pan(256, R)}</g>
  <circle cx="160" cy="34" r="10" fill="#c9423f" ${g1mK(3.6)}/><circle cx="159" cy="33" r="6.500" fill="#f2685f"/><circle cx="156.500" cy="30.500" r="2" fill="#fff" opacity=".85"/>
  <rect x="2" y="2" width="316" height="172" rx="14" fill="none" ${g1mK(4)}/></svg>`;
}
/* Coins: [cents, face, light, dark, radius, ridged edge]. Plain rim, the value, and a small star. */
const g1mCoins = { quarter: [25, "#cfd3db", "#f4f6f9", "#8f95a3", 22.5, 1], dime: [10, "#dde1e8", "#f8f9fb", "#9aa0ad", 15.5, 1], nickel: [5, "#c3c7cf", "#eceef2", "#858b98", 19.5, 0], penny: [1, "#d68a52", "#f3b889", "#9c5527", 17.5, 0] };
const g1mStar = (x, y, r) => `M${range(0, 9).map(i => { const a = i * Math.PI / 5, q = i % 2 ? r * .45 : r; return g1mF(x + q * Math.sin(a)) + " " + g1mF(y - q * Math.cos(a)); }).join("L")}Z`;
const g1mCoin = k => {
  const [v, c, l, d, r, ridge] = g1mCoins[k];
  return `<svg viewBox="0 0 48 50" aria-hidden="true"><circle cx="24" cy="26.4" r="${r}" fill="${d}" ${g1mK(2.2)}/><circle cx="24" cy="24" r="${r}" fill="${c}" ${g1mK(2.2)}/>${ridge ? `<circle cx="24" cy="24" r="${r - 1.9}" fill="none" stroke="${d}" stroke-width="1.6" stroke-dasharray="1 1.5"/>` : ""}<circle cx="24" cy="24" r="${r - 3.4}" fill="none" stroke="${d}" stroke-width="1"/><path d="M${g1mF(24 - (r - 5.6) * .94)} ${g1mF(24 - (r - 5.6) * .34)}A${r - 5.6} ${r - 5.6} 0 0 1 ${g1mF(24 - (r - 5.6) * .1)} ${g1mF(24 - (r - 5.6) * .995)}" fill="none" stroke="${l}" stroke-width="1.8" stroke-linecap="round"/><text x="24" y="${g1mF(24 + r * .2)}" font-size="${g1mF(r * .64)}" font-weight="800" text-anchor="middle" fill="${g1mInk}">${v}¢</text><path d="${g1mStar(24, 24 + r * .56, r * .17)}" fill="${d}"/></svg>`;
};

/* Things to measure, drawn L long and 18 tall (one unit is 22 wide). */
function g1mStick(kind, x, y, L) {
  const k = g1mK(1.8), sh = `<rect x="${x + 2}" y="${y + 17}" width="${L - 4}" height="4" rx="2" fill="${g1mSh}"/>`, e = x + L;
  if (kind === "pencil") return `${sh}<rect x="${x}" y="${y + 1}" width="10" height="16" rx="4" fill="#f783ac" ${k}/><path d="M${x + 3} ${y + 4.500}H${x + 8}" stroke="#ffc2d9" stroke-width="2" stroke-linecap="round"/><rect x="${x + 8}" y="${y}" width="7" height="18" fill="#c9ccd6" ${k}/><path d="M${x + 10.400} ${y}V${y + 18}M${x + 12.800} ${y}V${y + 18}" stroke="#858b98" stroke-width="1"/><path d="M${x + 15} ${y}H${e - 16}V${y + 18}H${x + 15}Z" fill="#ffd21f" ${k}/><path d="M${x + 16} ${y + 3}H${e - 16}" stroke="#fff0a0" stroke-width="3.400"/><path d="M${x + 16} ${y + 14.500}H${e - 16}" stroke="#e0a800" stroke-width="4.600"/><path d="M${x + 16} ${y + 6}H${e - 16}M${x + 16} ${y + 12}H${e - 16}" stroke="#c99400" stroke-width=".8"/><path d="M${e - 16} ${y}L${e} ${y + 9}L${e - 16} ${y + 18}Q${e - 13} ${y + 13.500} ${e - 16} ${y + 9}Q${e - 13} ${y + 4.500} ${e - 16} ${y}Z" fill="#f6cfa6" ${k}/><path d="M${e - 5.400} ${y + 6}L${e} ${y + 9}L${e - 5.400} ${y + 12}Z" fill="${g1mInk}" ${g1mK(1)}/><path d="M${x + 15} ${y}H${e - 16}V${y + 18}H${x + 15}Z" fill="none" ${k}/>`;
  if (kind === "crayon") return `${sh}<path d="M${x + 3} ${y + 1}H${e - 12}V${y + 17}H${x + 3}Q${x} ${y + 17} ${x} ${y + 14}V${y + 4}Q${x} ${y + 1} ${x + 3} ${y + 1}Z" fill="#e8433f" ${k}/><path d="M${x + 2} ${y + 13.500}H${e - 12}V${y + 16.200}H${x + 2}Z" fill="#b82c2a"/><path d="M${x + 3} ${y + 3.800}H${e - 13}" stroke="#ff8a80" stroke-width="2.400" stroke-linecap="round"/><rect x="${x + 8}" y="${y + 1}" width="${Math.max(10, L - 30)}" height="16" fill="#ffd9d4" ${g1mK(1.400)}/><path d="M${x + 10.500} ${y + 1}V${y + 17}M${x + 5.500 + Math.max(10, L - 30)} ${y + 1}V${y + 17}" stroke="#e8433f" stroke-width="1.600"/><ellipse cx="${x + 8 + Math.max(10, L - 30) / 2}" cy="${y + 9}" rx="${Math.min(9, Math.max(3, (L - 40) / 3))}" ry="3.400" fill="none" stroke="#e8433f" stroke-width="1.400"/><path d="M${e - 12} ${y + 3}L${e - 9} ${y + 3}L${e - 1.500} ${y + 6.500}Q${e} ${y + 9} ${e - 1.500} ${y + 11.500}L${e - 9} ${y + 15}H${e - 12}Z" fill="#e8433f" ${k}/><path d="M${e - 10} ${y + 5.400}L${e - 3.500} ${y + 7.800}" stroke="#ff8a80" stroke-width="1.800" stroke-linecap="round"/>`;
  return `${sh}<path d="M${x + 4} ${y + 5}L${e - 30} ${y + 3.500}V${y + 14.500}L${x + 4} ${y + 13}Q${x} ${y + 9} ${x + 4} ${y + 5}Z" fill="#c98a4b" ${k}/><path d="M${x + 6} ${y + 7}L${e - 31} ${y + 5.800}" stroke="#ecc08a" stroke-width="1.800" stroke-linecap="round"/><path d="M${x + 6} ${y + 11.600}L${e - 31} ${y + 12.600}" stroke="#a2672f" stroke-width="1.600" stroke-linecap="round"/><circle cx="${x + 6.500}" cy="${y + 9}" r="1.500" fill="#fffdf3" ${g1mK(1)}/><rect x="${e - 31}" y="${y + 2}" width="12" height="14" rx="1.500" fill="#c9ccd6" ${k}/><path d="M${e - 29} ${y + 4.600}H${e - 21}" stroke="#f4f6f9" stroke-width="1.800" stroke-linecap="round"/><path d="M${e - 27.500} ${y + 8}V${y + 16}M${e - 23.500} ${y + 8}V${y + 16}" stroke="#858b98" stroke-width="1"/><path d="M${e - 19} ${y + 2.500}Q${e - 8} ${y + 1} ${e} ${y + 9}Q${e - 8} ${y + 17} ${e - 19} ${y + 15.500}Z" fill="#f3dfae" ${k}/><path d="M${e - 12} ${y + 3.400}Q${e - 6} ${y + 4.500} ${e} ${y + 9}Q${e - 6} ${y + 13.500} ${e - 12} ${y + 14.600}Q${e - 9.500} ${y + 9} ${e - 12} ${y + 3.400}Z" fill="#3f9be8" ${k}/><path d="M${e - 17} ${y + 6}H${e - 13}M${e - 17} ${y + 9}H${e - 12.500}M${e - 17} ${y + 12}H${e - 13}" stroke="#c9ab6a" stroke-width="1" stroke-linecap="round"/><path d="M${e - 9} ${y + 6}Q${e - 5.500} ${y + 6.800} ${e - 3.500} ${y + 8.400}" fill="none" stroke="#bfe0ff" stroke-width="1.400" stroke-linecap="round"/>`;
}
/* a wooden unit block, 22 wide and 19 tall */
const g1mBlock = (x, y, j) => { const [c, l, d] = j % 2 ? ["#4da6f0", "#a9d6fb", "#1f6fc0"] : ["#2cbdb4", "#9be6df", "#12847d"]; return `<rect x="${g1mF(x)}" y="${y}" width="22" height="19" rx="2.400" fill="${c}" ${g1mK(1.700)}/><path d="M${g1mF(x + 2.400)} ${y + 3.200}H${g1mF(x + 19.600)}" stroke="${l}" stroke-width="2.400" stroke-linecap="round"/><path d="M${g1mF(x + 1.400)} ${y + 16.200}H${g1mF(x + 20.600)}" stroke="${d}" stroke-width="2.600" opacity=".75"/><path d="M${g1mF(x + 5)} ${y + 8}q5 -2.500 11 0M${g1mF(x + 6)} ${y + 11.600}q5 -2 9 0" fill="none" stroke="${d}" stroke-width=".9" opacity=".55" stroke-linecap="round"/>`; };
/* rows: { kind, len, n: blocks under it, gap, off }. An optional ruler goes under one row. */
function g1mMeasure(rows, ruler) {
  let s = "", y = 5;
  rows.forEach(r => {
    s += g1mStick(r.kind, 12, y, r.len * 22);
    y += 25;
    if (r.n != null) { if (r.n) s += `<rect x="${g1mF(14 + (r.off || 0) * 22)}" y="${y + 17.500}" width="${g1mF(r.n * 22 + (r.n - 1) * (r.gap || 0))}" height="4.500" rx="2" fill="${g1mSh}"/>`; for (let j = 0; j < r.n; j++) s += g1mBlock(12 + (r.off || 0) * 22 + j * (22 + (r.gap || 0)), y, j); y += 28; }
  });
  if (ruler) {
    s += `<rect x="5" y="${y + 3}" width="236" height="27" rx="3.500" fill="${g1mSh}"/><rect x="4" y="${y}" width="236" height="27" rx="3.500" fill="#f8d98a" ${g1mK(1.800)}/><path d="M7 ${y + 23.800}H237" stroke="#e0b65a" stroke-width="3"/><path d="M40 ${y + 14}q30 -3 70 0M150 ${y + 15}q30 -3 60 0" fill="none" stroke="#e7c06a" stroke-width="1" stroke-linecap="round"/>`
      + range(0, 10).map(i => `<path d="M${12 + i * 22} ${y}v9" stroke="${g1mInk}" stroke-width="1.700"/>${i < 10 ? `<path d="M${23 + i * 22} ${y}v5" stroke="${g1mInk}" stroke-width="1" opacity=".7"/>` : ""}<text x="${12 + i * 22}" y="${y + 20.500}" font-size="10.500" font-weight="800" text-anchor="middle" fill="${g1mInk}">${i}</text>`).join("");
    y += 33;
  }
  return `<svg viewBox="0 0 244 ${y + 1}" role="img" aria-label="measuring">${s}</svg>`;
}
/* Food cut into d parts, equal or not, with n parts "colored" (given their topping). With n = 0 the whole thing is topped.
   A round pizza, a square of toast with jam, a long cake with pink icing. */
function g1mPart(sh, d, eq, n = 0) {
  const id = "g1mp" + (++g1mUid), k = g1mK(3);
  let base, top, parts = [], cuts = "";
  if (sh === "circle") {
    const p = a => `${g1mF(50 + 44 * Math.sin(a * 2 * Math.PI))} ${g1mF(50 - 44 * Math.cos(a * 2 * Math.PI))}`;
    base = `<ellipse cx="52" cy="54" rx="44" ry="43" fill="${g1mSh}"/><circle cx="50" cy="50" r="44" fill="#e2a85a" ${k}/><circle cx="50" cy="50" r="37.500" fill="#fbe8bf"/><path d="M14 44A37 37 0 0 1 40 14.500" fill="none" stroke="#f3c98a" stroke-width="3.400" stroke-linecap="round"/>${[[36, 36], [62, 30], [70, 58], [44, 68], [28, 54], [56, 48]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.300" fill="#ecd29a"/>`).join("")}`;
    top = `<circle cx="50" cy="50" r="38" fill="#d8432f"/><circle cx="50" cy="50" r="35" fill="#ffd257"/>${[[38, 30, 7, 4], [66, 40, 6, 5], [34, 62, 6, 4], [60, 70, 8, 4], [52, 50, 6, 5]].map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#ffe89a"/>`).join("")}${[[50, 26], [71, 38], [73, 62], [52, 74], [29, 63], [28, 38], [44, 46], [60, 54]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.200" fill="#b8301f" stroke="#7d1c12" stroke-width="1.200"/><circle cx="${x - 1.200}" cy="${y - 1.200}" r="2.800" fill="#d9503c"/>`).join("")}${[[40, 60], [62, 28], [38, 36], [66, 70], [56, 40]].map(([x, y], i) => `<path d="M${x} ${y}q3 -3 6 0q-3 3 -6 0z" fill="#3f9a3a" transform="rotate(${i * 50} ${x + 3} ${y})"/>`).join("")}`;
    if (eq) { parts = range(0, d - 1).map(i => `<path d="M50 50L${p(i / d)}A44 44 0 0 1 ${p((i + 1) / d)}Z"/>`); cuts = range(0, d - 1).map(i => `M50 50L${p(i / d)}`).join(""); }
    else cuts = (d === 2 ? [28] : [20, 36, 68]).map(x => { const dy = Math.sqrt(44 * 44 - (x - 50) * (x - 50)); return `M${x} ${g1mF(50 - dy)}V${g1mF(50 + dy)}`; }).join("");
  } else {
    const [x0, y0, w, h] = sh === "square" ? [10, 10, 80, 80] : [4, 24, 92, 52];
    if (sh === "square") {
      base = `<rect x="13" y="14" width="80" height="80" rx="7" fill="${g1mSh}"/><rect x="10" y="10" width="80" height="80" rx="7" fill="#c98a4b" ${k}/><rect x="15.500" y="15.500" width="69" height="69" rx="4" fill="#fbe8bf"/>${[[26, 28], [44, 24], [66, 30], [74, 48], [30, 50], [52, 46], [24, 70], [46, 74], [70, 70], [60, 60]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.800" ry="1.200" fill="#e9cf96"/>`).join("")}`;
      top = `<rect x="17" y="17" width="66" height="66" rx="8" fill="#c2255c"/><path d="M22 30Q24 21 36 21M50 21H62" fill="none" stroke="#f06595" stroke-width="3.400" stroke-linecap="round"/><path d="M24 76Q50 80 78 72" fill="none" stroke="#9c1c49" stroke-width="3" stroke-linecap="round"/>${[[30, 40], [46, 34], [64, 42], [72, 60], [38, 58], [54, 66], [28, 68], [58, 50]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.500" ry="2" fill="#ffd8a8"/>`).join("")}`;
    } else {
      base = `<rect x="7" y="28" width="92" height="52" rx="6" fill="${g1mSh}"/><rect x="4" y="24" width="92" height="52" rx="6" fill="#f0c87a" ${k}/><path d="M6 68H94V71Q94 74.500 90 74.500H10Q6 74.500 6 71Z" fill="#d9a550"/>${[[16, 36], [34, 44], [52, 34], [70, 46], [84, 36], [24, 58], [44, 60], [62, 58], [80, 62]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.300" fill="#dcae5c"/>`).join("")}`;
      top = `<rect x="7.500" y="27.500" width="85" height="41" rx="5" fill="#f783ac"/><path d="M12 33Q30 30 50 32" fill="none" stroke="#ffc9de" stroke-width="3" stroke-linecap="round"/><path d="M8 62Q40 68 92 62V66Q92 68.500 88 68.500H12Q8 68.500 8 66Z" fill="#e0578a"/>${[[16, 44, 20], [28, 54, -40], [40, 40, 70], [50, 56, 10], [60, 44, -30], [72, 54, 50], [82, 42, -10], [86, 58, 30], [22, 38, 60], [66, 36, 0]].map(([x, y, a], i) => `<path d="M${x - 2.400} ${y}h4.800" stroke="${["#fff", "#ffd21f", "#3f9be8", "#5fb04a"][i % 4]}" stroke-width="2.200" stroke-linecap="round" transform="rotate(${a} ${x} ${y})"/>`).join("")}`;
    }
    if (sh === "square" && eq && d === 4) { parts = range(0, 3).map(i => `<rect x="${x0 + i % 2 * 40}" y="${y0 + (i / 2 | 0) * 40}" width="40" height="40"/>`); cuts = "M50 10V90M10 50H90"; }
    else {
      const e = [0, ...(eq ? range(1, d - 1).map(q => q / d) : d === 2 ? [.3] : [.14, .36, .62]), 1];
      parts = range(0, d - 1).map(i => `<rect x="${g1mF(x0 + e[i] * w)}" y="${y0}" width="${g1mF((e[i + 1] - e[i]) * w)}" height="${h}"/>`);
      cuts = range(1, d - 1).map(i => `M${g1mF(x0 + e[i] * w)} ${y0}V${y0 + h}`).join("");
    }
  }
  const dressed = n > 0 ? `<clipPath id="${id}">${parts.slice(0, n).join("")}</clipPath><g clip-path="url(#${id})">${top}</g>` : top;
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${base}${dressed}<path d="${cuts}" fill="none" stroke="#fffdf3" stroke-width="6" stroke-linecap="round"/><path d="${cuts}" fill="none" ${k}/>${sh === "circle" ? `<circle cx="50" cy="50" r="44" fill="none" ${k}/>` : sh === "square" ? `<rect x="10" y="10" width="80" height="80" rx="7" fill="none" ${k}/>` : `<rect x="4" y="24" width="92" height="52" rx="6" fill="none" ${k}/>`}</svg>`;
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
/* paper cut-outs: a soft shadow under each piece and a sheen across it */
const g1mSheen = '<path d="M-40 60L60 -40H86L-40 86Z" fill="#fff" opacity=".2" stroke="none"/><path d="M40 140L140 40V70L70 140Z" fill="#2b2350" opacity=".08" stroke="none"/>';
const g1mPieces = ks => {
  const id = "g1mq" + (++g1mUid);
  return `<svg viewBox="0 0 ${12 + ks.length * 40} 48" aria-hidden="true"><g stroke="${g1mInk}" stroke-width="2.4" stroke-linejoin="round">${ks.map((k, i) => { const x = 11 + i * 40, c = g1mPal[(i * 3 + 4) % 8]; return g1mSolid(k) ? `<ellipse cx="${x + 15}" cy="40.500" rx="15" ry="3.400" fill="${g1mSh}" stroke="none"/>${g1mPc[k](x, 8)}` : `<g fill="${g1mSh}" stroke="none" transform="translate(2 3)">${g1mPc[k](x, 8)}</g><g fill="${c}">${g1mPc[k](x, 8)}</g><clipPath id="${id}${i}">${g1mPc[k](x, 8)}</clipPath><g clip-path="url(#${id}${i})"><g transform="translate(${x - 10} 0) scale(.5)">${g1mSheen}</g></g><g fill="none">${g1mPc[k](x, 8)}</g>`; }).join("")}</g></svg>`;
};
const g1mWhole = (inner, solid) => {
  const id = "g1mw" + (++g1mUid);
  return `<svg viewBox="0 0 120 88" role="img" aria-label="shape to make">${solid ? `<ellipse cx="60" cy="78" rx="40" ry="6" fill="${g1mSh}"/><g fill="#8f6fe0" stroke="${g1mInk}" stroke-width="3.4" stroke-linejoin="round">${inner}</g>` : `<g fill="${g1mSh}" transform="translate(3 4.500)">${inner}</g><g fill="#8f6fe0" stroke="${g1mInk}" stroke-width="3.4" stroke-linejoin="round">${inner}</g><clipPath id="${id}">${inner}</clipPath><g clip-path="url(#${id})">${g1mSheen}</g><g fill="none" stroke="${g1mInk}" stroke-width="3.4" stroke-linejoin="round">${inner}</g>`}</svg>`;
};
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
/* a shape cut from colored paper: the open ones are strips of paper */
function g1mShape(kind, o = {}) {
  const s = o.s || 1, open = kind === "open" || kind === "openR", sw = ((open ? 7 : 4.5) / s).toFixed(1), d = G1MSH[kind][0].replace(/ stroke-width="7"/, ""), id = "g1mc" + (++g1mUid), c = o.c || g1mPal[5];
  const tf = `rotate(${o.r || 0} 50 50) translate(50 50) scale(${s}) translate(-50 -50)`;
  if (open) return `<svg viewBox="0 0 100 100" aria-hidden="true"><g transform="translate(2.500 3.500)"><g transform="${tf}" stroke="${g1mSh}" stroke-width="${sw}" stroke-linejoin="round">${d}</g></g><g transform="${tf}" stroke="${g1mInk}" stroke-width="${sw}" stroke-linejoin="round">${d}</g><g transform="${tf}" stroke="${c}" stroke-width="${(sw * .5).toFixed(1)}" stroke-linejoin="round">${d}</g></svg>`;
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><g transform="translate(2.500 3.500)"><g transform="${tf}" fill="${g1mSh}">${d}</g></g><g transform="${tf}" fill="${c}" stroke="${g1mInk}" stroke-width="${sw}" stroke-linejoin="round">${d}</g><clipPath id="${id}" transform="${tf}">${d}</clipPath><g clip-path="url(#${id})">${g1mSheen}<g transform="${tf}" fill="none" stroke="#fff" stroke-opacity=".38" stroke-width="${(sw * 3.2).toFixed(1)}" stroke-linejoin="round">${d}</g></g><g transform="${tf}" fill="none" stroke="${g1mInk}" stroke-width="${sw}" stroke-linejoin="round">${d}</g></svg>`;
}
const g1mLook = (rs = [0, 0, 90, 180, 35, 250], ss = [1, 1, .62]) => ({ r: pick(rs), s: pick(ss), c: pick(g1mPal) });
const G1MNOTTRI = { open: "It is open. A triangle is closed.", curve: "One side is curved. A triangle has straight sides.", quad: "It has 4 sides. A triangle has 3.", square: "It has 4 sides. A triangle has 3.", para: "It has 4 sides. A triangle has 3.", circle: "It has no straight sides.", pent: "It has 5 sides. A triangle has 3." };
const G1MNOTREC = { para: "Its corners are not square corners.", trap: "Its corners are not square corners.", rhomb: "Its corners are not square corners.", oval: "It has no straight sides.", tri: "It has 3 sides. A rectangle has 4.", openR: "It is open. A rectangle is closed." };
const G1MNOTSQ = { rect: "Its sides are not all the same length.", rectT: "Its sides are not all the same length.", trap: "Its sides are not all the same length.", rhomb: "Its corners are not square corners.", circle: "It has no straight sides.", tri: "It has 3 sides. A square has 4." };
/* Small drawn vehicles for the graph, each in a 44 by 30 box, wheels on the line y = 26. */
const g1mWheel = (x, r = 4.6) => `<circle cx="${x}" cy="${g1mF(26.400 - r)}" r="${r}" fill="#26262b"/><circle cx="${x}" cy="${g1mF(26.400 - r)}" r="${g1mF(r * .48)}" fill="#c9ccd6"/><circle cx="${x}" cy="${g1mF(26.400 - r)}" r="${g1mF(r * .16)}" fill="#26262b"/>`;
const G1MVART = {
  fire: () => `<path d="M3 22V11H29V22Z" fill="#e8433f" ${g1mK(1.8)}/><path d="M29 22V7H36Q40.500 7 41 14V22Z" fill="#e8433f" ${g1mK(1.8)}/><path d="M32 10H36Q38 10.500 38.500 15H32Z" fill="#cfeaff" ${g1mK(1.2)}/><path d="M4 13H28" stroke="#ff8a80" stroke-width="1.6" stroke-linecap="round"/><path d="M3 18.500H41" stroke="#fff" stroke-width="2"/><path d="M4 6H27M4 9H27" stroke="${g1mInk}" stroke-width="2.6" stroke-linecap="round"/><path d="M4 6H27M4 9H27" stroke="#d5d9e0" stroke-width="1.2" stroke-linecap="round"/><path d="M8 6V9M13 6V9M18 6V9M23 6V9" stroke="${g1mInk}" stroke-width="1.2"/><rect x="32" y="4" width="5" height="3" rx="1" fill="#3f9be8" ${g1mK(1)}/>${g1mWheel(11)}${g1mWheel(33)}`,
  tractor: () => `<path d="M33 12V5" stroke="${g1mInk}" stroke-width="2.600" stroke-linecap="round"/><path d="M7 14V4H21V14" fill="#cfeaff" ${g1mK(1.8)}/><path d="M5 4H23" stroke="${g1mInk}" stroke-width="3" stroke-linecap="round"/><path d="M5 22V13H21V11H37Q40 11 40 14V20H26L22 22Z" fill="#5fb04a" ${g1mK(1.8)}/><path d="M23 13.500H37" stroke="#a5dc8f" stroke-width="1.6" stroke-linecap="round"/><path d="M26 17H38" stroke="#3f8a35" stroke-width="1.6" stroke-linecap="round"/><circle cx="12" cy="18.400" r="8" fill="#26262b"/><circle cx="12" cy="18.400" r="4.400" fill="#ffd21f" ${g1mK(1)}/><circle cx="12" cy="18.400" r="1.300" fill="#26262b"/><circle cx="34" cy="21.600" r="4.800" fill="#26262b"/><circle cx="34" cy="21.600" r="2.400" fill="#ffd21f"/>`,
  truck: () => `<path d="M3 8H25L23 20H5Z" fill="#ee8420" ${g1mK(1.8)}/><path d="M5 10.500H23" stroke="#ffc078" stroke-width="1.600" stroke-linecap="round"/><path d="M10 12V18M15 12V18M20 12V18" stroke="#b85f0c" stroke-width="1.400" stroke-linecap="round"/><path d="M5 8Q13 1 23 8Z" fill="#9a6a3c" ${g1mK(1.400)}/><path d="M26 22V9H34L40 15V22Z" fill="#f4b41a" ${g1mK(1.8)}/><path d="M29 11.500H33.500L37 15H29Z" fill="#cfeaff" ${g1mK(1.2)}/><path d="M3 20.500H41V23H3Z" fill="#3a3d46" ${g1mK(1.2)}/>${g1mWheel(11)}${g1mWheel(33)}`,
  car: () => `<path d="M3 22V17Q3 14 7 13.500L11 13L15 7Q16 5 19 5H27Q30 5 32 8L36 13Q41 14 41 18V22Z" fill="#3f9be8" ${g1mK(1.8)}/><path d="M16 8.500Q16.500 7.500 18 7.500H22V13H14Z" fill="#cfeaff" ${g1mK(1.2)}/><path d="M24.500 7.500H27Q29 7.500 30 9L33 13H24.500Z" fill="#cfeaff" ${g1mK(1.2)}/><path d="M6 16H38" stroke="#a9d6fb" stroke-width="1.600" stroke-linecap="round"/><path d="M5 20.500H39" stroke="#1f6fc0" stroke-width="1.800" stroke-linecap="round"/><rect x="38.500" y="15.500" width="2.500" height="3" rx="1" fill="#fff3a8" ${g1mK(.8)}/>${g1mWheel(12)}${g1mWheel(32)}`,
  bus: () => `<rect x="2.500" y="5" width="39" height="18" rx="3.500" fill="#ffcb2b" ${g1mK(1.8)}/><path d="M5 7.200H39" stroke="#fff0a0" stroke-width="1.400" stroke-linecap="round"/>${[5.500, 13, 20.500, 28].map(x => `<rect x="${x}" y="9" width="6" height="6" rx="1" fill="#cfeaff" ${g1mK(1.100)}/>`).join("")}<rect x="35" y="9" width="4.500" height="12" rx="1" fill="#cfeaff" ${g1mK(1.100)}/><path d="M3 18H34" stroke="#26262b" stroke-width="1.600"/><path d="M3 20.600H34" stroke="#e0a800" stroke-width="1.800"/>${g1mWheel(11)}${g1mWheel(30)}`,
  train: () => `<rect x="29" y="3" width="5.500" height="8" fill="#3a3d46" ${g1mK(1.500)}/><path d="M27.500 3H36" stroke="${g1mInk}" stroke-width="2.600" stroke-linecap="round"/><path d="M20 11q2 -4.500 4 0z" fill="#ffd21f" ${g1mK(1.200)}/><rect x="14" y="10.500" width="24" height="11" rx="4" fill="#2cbdb4" ${g1mK(1.8)}/><path d="M17 13H35" stroke="#9be6df" stroke-width="1.600" stroke-linecap="round"/><path d="M3 22V5H16V22Z" fill="#e8433f" ${g1mK(1.8)}/><path d="M1.500 5H17.500" stroke="${g1mInk}" stroke-width="2.800" stroke-linecap="round"/><rect x="6" y="8" width="7" height="6" rx="1" fill="#cfeaff" ${g1mK(1.200)}/><path d="M38 21.500L43 25.500H36Z" fill="#8d929c" ${g1mK(1.200)}/><path d="M3 21H39V23.400H3Z" fill="#3a3d46" ${g1mK(1)}/>${g1mWheel(9, 4.200)}${g1mWheel(20.500, 4.200)}${g1mWheel(31, 4.200)}<path d="M9 22.200H31" stroke="#d5d9e0" stroke-width="1.600" stroke-linecap="round"/>`
};
const g1mVeh = (k, at = "") => `<svg class="g1ma-veh" ${at} viewBox="0 0 44 30" aria-hidden="true"><ellipse cx="22" cy="27" rx="19" ry="1.800" fill="${g1mSh}"/>${G1MVART[k]()}</svg>`;
const G1MVEH = [["fire", "fire trucks"], ["tractor", "tractors"], ["truck", "trucks"], ["car", "cars"], ["bus", "buses"], ["train", "trains"]];
/* The finished bar graph: a paper chart pinned to a cork notice board. */
function g1mGraph(kinds, counts, max) {
  const W = 36 + kinds.length * 44, B = 14 + max * 13, H = B + 32, pin = (x, c) => `<circle cx="${x + .8}" cy="4.200" r="3.400" fill="${g1mSh}"/><circle cx="${x}" cy="3" r="3.400" fill="${c}" ${g1mK(1.300)}/><circle cx="${x - 1}" cy="2" r="1" fill="#fff" opacity=".8"/>`;
  let s = `<rect x="-11" y="-11" width="${W + 22}" height="${H + 22}" rx="7" fill="#b9783f" ${g1mK(3)}/><path d="M-6 -8.200H${W + 6}" stroke="#dba36a" stroke-width="2" stroke-linecap="round"/><rect x="-5.500" y="-5.500" width="${W + 11}" height="${H + 11}" rx="3" fill="#dcae72" ${g1mK(1.600)}/>${range(0, 13).map(i => `<circle cx="${g1mF(-3 + (i * 37 % (W + 6)))}" cy="${g1mF(-3 + (i * 53 % (H + 6)))}" r="1" fill="#c4935a"/>`).join("")}<rect x="2" y="2.500" width="${W}" height="${H}" rx="2" fill="${g1mSh}"/><rect width="${W}" height="${H}" rx="2" fill="#fffdf3" ${g1mK(1.600)}/>`;
  for (let v = 0; v <= max; v++) { const y = B - v * 13; s += `<path d="M28 ${y}H${W - 4}" stroke="${v ? "#7aa7d9" : g1mInk}" stroke-width="${v ? .9 : 2.6}" opacity="${v ? .55 : 1}"/><text x="23" y="${y + 3.4}" font-size="9.5" font-weight="800" text-anchor="end" fill="${g1mInk}">${v}</text>`; }
  kinds.forEach((k, i) => { const x = 36 + i * 44, h = counts[i] * 13; s += `<rect x="${x}" y="${B - h}" width="30" height="${h}" fill="${g1mPal[(i * 2 + 1) % 8]}" ${g1mK(2.4)}/><path d="M${x + 4.500} ${B - h + 3}V${B - 2}" stroke="#fff" stroke-width="3.400" opacity=".4"/><path d="M${x + 27} ${B - h + 2}V${B - 1.500}" stroke="${g1mInk}" stroke-width="3" opacity=".14"/>${g1mVeh(k, `x="${x - 1.500}" y="${B + 4}" width="33" height="22.500"`)}`; });
  return `<svg viewBox="-13 -13 ${W + 26} ${H + 26}" role="img" aria-label="bar graph">${s}${pin(8, "#e8433f")}${pin(W - 8, "#3f9be8")}</svg>`;
}
/* A wall clock in a room. The short red hand shows the hour, the long blue hand the minutes. */
function g1mClock(h, m) {
  const id = "g1mk" + (++g1mUid), pt = (deg, r) => `${g1mF(90 + r * Math.sin(deg * Math.PI / 180))} ${g1mF(54 - r * Math.cos(deg * Math.PI / 180))}`;
  const nums = range(1, 12).map(n => { const [x, y] = pt(n * 30, 31).split(" "); return `<text x="${x}" y="${+y + 3.4}" font-size="9.400" font-weight="800" text-anchor="middle" fill="${g1mInk}">${n}</text>`; }).join("");
  const ticks = range(0, 59).map(i => i % 5 ? `M${pt(i * 6, 38.500)}L${pt(i * 6, 40)}` : "").join(""), big = range(0, 11).map(i => `M${pt(i * 30, 37)}L${pt(i * 30, 40.200)}`).join("");
  return `<svg viewBox="0 0 180 108" role="img" aria-label="clock"><defs><clipPath id="${id}"><rect x="2" y="2" width="176" height="104" rx="12"/></clipPath></defs><g clip-path="url(#${id})"><rect width="180" height="108" fill="#fdebc8"/><path d="${range(0, 9).map(i => `M${9 + i * 18} 0V84`).join("")}" stroke="#f8dfb0" stroke-width="7"/><rect y="84" width="180" height="24" fill="#7fc4bc"/><path d="M0 84H180" stroke="${g1mInk}" stroke-width="2.400"/><path d="M0 88H180" stroke="#b5e3dd" stroke-width="2.400"/><path d="${range(0, 6).map(i => `M${15 + i * 30} 92V108`).join("")}" stroke="#5aa69d" stroke-width="1.600"/>
  <g transform="translate(22 30)"><rect x="-13" y="-15" width="26" height="30" rx="2" fill="#c98a4b" ${g1mK(2.200)}/><rect x="-9" y="-11" width="18" height="22" fill="#e3f4fd"/><path d="M-9 11V5q5 -5 9 -1q4 -5 9 -2v9z" fill="#7cc25f"/><circle cx="3" cy="-4" r="3" fill="#ffd21f"/><path d="M0 -15L0 -20" stroke="${g1mInk}" stroke-width="1.400"/></g>
  <g transform="translate(158 84)"><ellipse cx="0" cy="0" rx="13" ry="2.400" fill="${g1mSh}"/><path d="M0 -14C-12 -22 -12 -38 -3 -42C-2 -30 0 -24 0 -14Z" fill="#4fa548" ${g1mK(1.800)}/><path d="M0 -14C12 -20 14 -34 7 -40C3 -30 1 -24 0 -14Z" fill="#74c55a" ${g1mK(1.800)}/><path d="M0 -12C-2 -26 2 -40 2 -48C8 -38 6 -22 0 -12Z" fill="#5fb04a" ${g1mK(1.800)}/><path d="M-9 -15H9L7 0H-7Z" fill="#e2703a" ${g1mK(2.200)}/><path d="M-10 -16H10" stroke="${g1mInk}" stroke-width="4.400" stroke-linecap="round"/><path d="M-9.500 -16H9.500" stroke="#f39a66" stroke-width="2" stroke-linecap="round"/></g>
  </g><circle cx="93" cy="58" r="47" fill="${g1mSh}"/><path d="M90 6V2" stroke="${g1mInk}" stroke-width="2"/>
  <circle cx="90" cy="54" r="47" fill="#c9783a" ${g1mK(3.400)}/><path d="M${pt(-70, 43.500)}A43.500 43.500 0 0 1 ${pt(10, 43.500)}" fill="none" stroke="#eeb07a" stroke-width="3" stroke-linecap="round"/><path d="M${pt(110, 43.500)}A43.500 43.500 0 0 1 ${pt(200, 43.500)}" fill="none" stroke="#9a5522" stroke-width="3" stroke-linecap="round"/>
  <circle cx="90" cy="54" r="40.500" fill="#fffdf3" ${g1mK(2.400)}/><path d="M${pt(100, 38)}A38 38 0 0 1 ${pt(215, 38)}A44 44 0 0 0 ${pt(100, 38)}Z" fill="#f0e9d3"/><path d="${ticks}" stroke="${g1mInk}" stroke-width=".8" opacity=".6"/><path d="${big}" stroke="${g1mInk}" stroke-width="1.800" stroke-linecap="round"/>${nums}
  <path d="M90 54L${pt(h * 30 + m / 2, 18)}" stroke="${g1mInk}" stroke-width="7.400" stroke-linecap="round"/><path d="M90 54L${pt(h * 30 + m / 2, 18)}" stroke="#e8433f" stroke-width="4.600" stroke-linecap="round"/>
  <path d="M90 54L${pt(m * 6, 27.500)}" stroke="${g1mInk}" stroke-width="5.400" stroke-linecap="round"/><path d="M90 54L${pt(m * 6, 27.500)}" stroke="#2f7fe0" stroke-width="2.800" stroke-linecap="round"/>
  <circle cx="90" cy="54" r="3.600" fill="#ffd21f" ${g1mK(1.800)}/><path d="M${pt(-52, 36)}A36 36 0 0 1 ${pt(-22, 36)}" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round" opacity=".9"/>
  <rect x="2" y="2" width="176" height="104" rx="12" fill="none" ${g1mK(3.400)}/></svg>`;
}
/* A delivery truck carrying a number on its side. */
function g1mNumTruck(v, i = 0) {
  const [c, l, d] = [["#f2685f", "#ffaaa2", "#c9423f"], ["#3f9be8", "#a9d6fb", "#1f6fc0"], ["#5fb04a", "#a5dc8f", "#3f8a35"], ["#f4b41a", "#ffe590", "#c98f14"], ["#8f6fe0", "#c9b8f5", "#6a4bc0"]][i % 5], n = String(v);
  return `<svg class="g1ma-trk" viewBox="0 0 134 84" aria-hidden="true"><ellipse cx="67" cy="78.500" rx="60" ry="4" fill="${g1mSh}"/><rect x="4" y="6" width="86" height="56" rx="6" fill="#fffdf3" ${g1mK(3.200)}/><path d="M5.600 12Q5.600 7.600 10 7.600H84Q88.400 7.600 88.400 12V16H5.600Z" fill="${c}"/><path d="M5.600 52H88.400V56Q88.400 60.400 84 60.400H10Q5.600 60.400 5.600 56Z" fill="${c}"/><path d="M10 11.400H84" stroke="${l}" stroke-width="2" stroke-linecap="round"/><text x="47" y="46" font-size="${n.length > 2 ? 27 : 32}" font-weight="800" text-anchor="middle" fill="${g1mInk}">${n}</text><rect x="4" y="6" width="86" height="56" rx="6" fill="none" ${g1mK(3.200)}/><rect x="2" y="61" width="128" height="8" rx="2" fill="#3a3d46" ${g1mK(2.400)}/><path d="M93 62V28H110Q117 28 121 37L127 48Q129 50 129 54V62Z" fill="${c}" ${g1mK(3.200)}/><path d="M95 56H127" stroke="${d}" stroke-width="3"/><path d="M98 33H109Q113.500 33 116 38L120 46H98Z" fill="#cfeaff" ${g1mK(2.200)}/><path d="M102 36L107 44" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/><rect x="124.500" y="50" width="5" height="6" rx="1.500" fill="#fff3a8" ${g1mK(1.400)}/><path d="M14 69A12 12 0 0 1 40 69ZM46 69A12 12 0 0 1 72 69ZM96 69A12 12 0 0 1 122 69Z" fill="#26262b"/>${rigWheel(27, 70, 9.500)}${rigWheel(59, 70, 9.500)}${rigWheel(109, 70, 9.500)}</svg>`;
}
const g1mTwoTrucks = (a, b) => `<svg viewBox="0 0 300 84" role="img" aria-label="two trucks"><svg x="0" y="0" width="134" height="84" viewBox="0 0 134 84">${g1mNumTruck(a, 0)}</svg><svg x="166" y="0" width="134" height="84" viewBox="0 0 134 84">${g1mNumTruck(b, 1)}</svg></svg>`;
/* A red apple with a number on it, for skip counting in the apple tree. */
const g1mApple = v => { const n = String(v); return `<svg class="g1ma-apple" viewBox="0 0 60 58" aria-hidden="true"><path d="M30 17Q30 9 35 4" fill="none" stroke="${g1mInk}" stroke-width="5" stroke-linecap="round"/><path d="M30 17Q30 9 35 4" fill="none" stroke="#9a6a3c" stroke-width="2.400" stroke-linecap="round"/><path d="M33 11Q41 1 51 7Q43 16 33 11Z" fill="#62b84c" ${g1mK(2)}/><path d="M35 10Q42 6 49 7.500" fill="none" stroke="#3f8a35" stroke-width="1.200" stroke-linecap="round"/><path class="g1ma-ab" d="M30 17C22 9 5 12 5 31C5 47 18 57 30 52C42 57 55 47 55 31C55 12 38 9 30 17Z" ${g1mK(3)}/><path d="M45 20C52 26 52 42 41 50C52 49 56 36 53 27C51.500 23 49 21 45 20Z" fill="#2b2350" opacity=".16"/><ellipse cx="17" cy="25" rx="4" ry="6.500" fill="#fff" opacity=".6" transform="rotate(28 17 25)"/><text x="30" y="${n.length > 2 ? 41 : 42.500}" font-size="${n.length > 2 ? 17.500 : 22}" font-weight="800" text-anchor="middle" fill="#fff" stroke="${g1mInk}" stroke-width="3.600" stroke-linejoin="round" paint-order="stroke">${n}</text></svg>`; };
/* A glass jar standing on the desk, in two layers: the glass behind the coins (0), the shine, outline and rim in front (1). */
const G1MJAR = "M48 34V40C48 54 14 52 14 74V160Q14 180 34 180H166Q186 180 186 160V74C186 52 152 54 152 40V34Z";
const g1mJar = front => front
  ? `<svg class="g1ma-jarf" viewBox="0 0 200 192" aria-hidden="true"><path d="M27 82V146" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8"/><path d="M27 158V163" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8"/><path d="M39 80V112" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".55"/><path d="M27 68Q32 57 46 53" fill="none" stroke="#fff" stroke-width="4.500" stroke-linecap="round" opacity=".75"/><path d="M172 88V150" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".4"/><path d="${G1MJAR}" fill="none" ${g1mK(4.600)}/><rect x="38" y="12" width="124" height="23" rx="7" fill="#cfe9f8" ${g1mK(4.400)}/><path d="M42 26.500H158V29Q158 32.800 154 32.800H46Q42 32.800 42 29Z" fill="#9ccbe6"/><path d="M41 21.500H159M41 26.500H159" stroke="#7fb3d3" stroke-width="1.800"/><path d="M46 16.200H128" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/><path d="M136 16.200H142" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/><rect x="38" y="12" width="124" height="23" rx="7" fill="none" ${g1mK(4.400)}/></svg>`
  : `<svg class="g1ma-jarb" viewBox="0 0 200 192" aria-hidden="true"><ellipse cx="104" cy="181" rx="94" ry="9" fill="rgba(43,35,80,.2)"/><path d="${G1MJAR}" fill="#e4f4fd" fill-opacity=".78"/><path d="M152 40C152 54 186 52 186 74V160Q186 180 166 180H150Q170 178 170 160V78C170 60 146 56 144 40Z" fill="#a9d4ee" fill-opacity=".6"/><path d="M19 162Q20 175 34 175H166Q180 175 181 162Q170 169 100 169Q30 169 19 162Z" fill="#8cc3e4" fill-opacity=".85"/><path d="M30 172.500H150" stroke="#fff" stroke-width="2.400" stroke-linecap="round" opacity=".8"/><rect x="48" y="30" width="104" height="12" fill="#d6ecf9"/></svg>`;
/* The truck game's building site. Everything stands on the line where the sky meets the ground. */
const g1mSun7 = () => { const p = (a, r) => `${g1mF(50 + r * Math.sin(a))} ${g1mF(50 - r * Math.cos(a))}`; return `<svg class="g1mt-sun" viewBox="0 0 100 100">${range(0, 6).map(i => { const a = i * 2 * Math.PI / 7; return `<path d="M${p(a - .21, 30)}L${p(a, 47)}L${p(a + .21, 30)}Z" fill="#ffb21f" ${g1mK(3)}/>`; }).join("")}<circle cx="50" cy="50" r="24" fill="#ffd21f" ${g1mK(3)}/><path d="M33 46A18 18 0 0 1 47 33" fill="none" stroke="#fff6c2" stroke-width="4" stroke-linecap="round"/><path d="M68 55A19 19 0 0 1 54 68.500" fill="none" stroke="#f2a81a" stroke-width="4" stroke-linecap="round"/></svg>`; };
const g1mtCloud = cls => `<svg class="${cls}" viewBox="0 0 124 62"><path d="M24 52Q5 52 7 37Q9 25 24 26Q28 9 49 11Q62 2 75 15Q95 9 99 28Q118 27 116 42Q114 53 98 52Z" fill="#fff" ${g1mK(2.600)}/><path d="M14 44Q22 48 34 46Q48 51 62 46Q78 51 92 46Q104 48 112 43Q110 50.600 98 50.600H24Q16 50.600 14 44Z" fill="#d5e8f8"/><path d="M30 22Q34 15 45 15" fill="none" stroke="#eaf4fc" stroke-width="3" stroke-linecap="round"/></svg>`;
const g1mtCone = cls => `<svg class="${cls}" viewBox="0 0 40 46"><ellipse cx="21" cy="42" rx="18" ry="3.400" fill="rgba(43,35,80,.22)"/><rect x="3" y="36" width="34" height="6.500" rx="2.500" fill="#ee8420" ${g1mK(2.400)}/><path d="M10 37L17 6Q20 2.500 23 6L30 37Z" fill="#ff8f2e" ${g1mK(2.400)}/><path d="M14.300 18.500H25.700L27.600 26.500H12.400Z" fill="#fff"/><path d="M16.800 8.500Q20 6.500 23.200 8.500L24 12H16Z" fill="#fff"/><path d="M25 12L29 35" stroke="#c9600f" stroke-width="2.600" stroke-linecap="round" opacity=".7"/><path d="M10 37L17 6Q20 2.500 23 6L30 37Z" fill="none" ${g1mK(2.400)}/></svg>`;
function g1mSiteArt() {
  const zig = (x0, x1, y0, y1, n, flip) => "M" + range(0, n).map(i => flip ? `${i % 2 ? y1 : y0} ${g1mF(x0 + (x1 - x0) * i / n)}` : `${g1mF(x0 + (x1 - x0) * i / n)} ${i % 2 ? y0 : y1}`).join("L");
  const crane = `<svg class="g1mt-crane" viewBox="0 0 220 244" preserveAspectRatio="xMaxYMax meet"><path d="M158 13L26 41M158 13L204 41" stroke="${g1mInk}" stroke-width="1.800"/><rect x="150" y="60" width="16" height="174" fill="#f4b41a" ${g1mK(3)}/><path d="${zig(64, 232, 151.500, 164.500, 14, 1)}" fill="none" stroke="#c98f14" stroke-width="2" stroke-linejoin="round"/><path d="M153.500 64V230" stroke="#ffe590" stroke-width="2" stroke-linecap="round"/><path d="M8 51H150V40H24Z" fill="#f4b41a" ${g1mK(3)}/><path d="${zig(26, 148, 41.500, 49.500, 12)}" fill="none" stroke="#c98f14" stroke-width="2" stroke-linejoin="round"/><path d="M27 42.300H147" stroke="#ffe590" stroke-width="1.800" stroke-linecap="round"/><path d="M166 40H210V51H166Z" fill="#f4b41a" ${g1mK(3)}/><rect x="188" y="51" width="22" height="19" rx="2.500" fill="#9aa0ad" ${g1mK(3)}/><path d="M191 55H206" stroke="#d5d9e0" stroke-width="2" stroke-linecap="round"/><path d="M151 41L158 12L165 41Z" fill="#f4b41a" ${g1mK(3)}/><rect x="145" y="43" width="28" height="21" rx="3.500" fill="#ee8420" ${g1mK(3)}/><rect x="148.500" y="46.500" width="12" height="10" rx="1.500" fill="#cfeaff" ${g1mK(1.800)}/><path d="M147 60.500H171" stroke="#b85f0c" stroke-width="2"/><rect x="60" y="51" width="18" height="6.500" rx="2" fill="#3a3d46" ${g1mK(2.200)}/><path d="M69 57.500V102" stroke="${g1mInk}" stroke-width="1.800"/><rect x="63.500" y="102" width="11" height="9" rx="2" fill="#e8433f" ${g1mK(2.200)}/><path d="M69 111V117Q69 123.500 62.500 121.500" fill="none" stroke="${g1mInk}" stroke-width="2.800" stroke-linecap="round"/><path d="M136 242V231H180V242Z" fill="#b9bec9" ${g1mK(3)}/><path d="M139 234H177" stroke="#e3e6ec" stroke-width="2" stroke-linecap="round"/></svg>`;
  const bricks = range(0, 7).map(r => `M22 ${48 + r * 9}H100` + range(0, 6).map(c => `M${28 + c * 12 + (r % 2 ? 6 : 0)} ${48 + r * 9}v9`).join("")).join("");
  const build = `<svg class="g1mt-build" viewBox="0 0 124 116" preserveAspectRatio="xMaxYMax meet"><path d="M22 114V44H42V34H66V44H82V28H100V114Z" fill="#e58a5b" ${g1mK(3)}/><path d="${bricks}" fill="none" stroke="#b9603a" stroke-width="1.300"/><path d="M24.500 112V46.500H30V112Z" fill="#f6ad84" opacity=".7"/><rect x="36" y="56" width="18" height="20" fill="#7fb6dd" ${g1mK(2.600)}/><path d="M34 77.500H56" stroke="${g1mInk}" stroke-width="4.400" stroke-linecap="round"/><path d="M34.500 77.500H55.500" stroke="#f1e3c8" stroke-width="2" stroke-linecap="round"/><path d="M68 114V84Q68 80 72 80H84Q88 80 88 84V114Z" fill="#6d4a2a" ${g1mK(2.600)}/><path d="M22 114V44H42V34H66V44H82V28H100V114Z" fill="none" ${g1mK(3)}/><path d="M9 114V20M112 114V20" stroke="${g1mInk}" stroke-width="6" stroke-linecap="round"/><path d="M9 114V20M112 114V20" stroke="#c98a4b" stroke-width="3" stroke-linecap="round"/><path d="M9 62L22 46M112 62L100 46" stroke="${g1mInk}" stroke-width="2"/><rect x="3" y="24" width="118" height="6.500" rx="2" fill="#dba36a" ${g1mK(2.400)}/><path d="M6 26H118" stroke="#f1cf9f" stroke-width="1.600" stroke-linecap="round"/><path d="M0 114H124" stroke="${g1mInk}" stroke-width="3" stroke-linecap="round"/></svg>`;
  const dig = `<svg class="g1mt-dig" viewBox="0 0 252 132"><ellipse cx="88" cy="126" rx="78" ry="5" fill="rgba(43,35,80,.22)"/><path d="M170 128Q190 82 214 100Q236 88 250 128Z" fill="#a56a34" ${g1mK(3)}/><path d="M184 112Q194 94 208 104" fill="none" stroke="#c98f58" stroke-width="3.400" stroke-linecap="round"/><path d="M222 108Q232 104 240 120" fill="none" stroke="#7b4a20" stroke-width="2.600" stroke-linecap="round"/><circle cx="204" cy="118" r="3" fill="#7b4a20"/><circle cx="228" cy="121" r="2.200" fill="#c98f58"/><svg x="0" y="2" width="200" height="126" viewBox="0 0 200 126">${RIG_ART.digger[1]()}</svg></svg>`;
  const hills = `<svg class="g1mt-hills" viewBox="0 0 400 100" preserveAspectRatio="none"><path d="M0 58Q60 18 132 46T262 38T400 50V100H0Z" fill="#a9de86"/><path d="M40 40Q62 28 86 34" fill="none" stroke="#cdf0b0" stroke-width="4" stroke-linecap="round"/><path d="M238 36Q262 26 290 34" fill="none" stroke="#cdf0b0" stroke-width="4" stroke-linecap="round"/><path d="M0 80Q92 44 192 74T400 62V100H0Z" fill="#7fc85f"/><path d="M70 62Q96 54 124 60" fill="none" stroke="#a3de82" stroke-width="4" stroke-linecap="round"/><path d="M300 68Q336 58 372 62" fill="none" stroke="#a3de82" stroke-width="4" stroke-linecap="round"/><path d="M0 92Q100 80 200 90T400 84V100H0Z" fill="#62b24a"/></svg>`;
  const id = "g1mtp" + (++g1mUid);
  const ground = `<div class="g1mt-ground"><svg width="100%" height="100%"><defs><pattern id="${id}" width="190" height="96" patternUnits="userSpaceOnUse"><circle cx="64" cy="58" r="2.600" fill="#a8763f"/><circle cx="160" cy="22" r="3.200" fill="#a8763f"/><circle cx="92" cy="18" r="1.800" fill="#e9c48c"/><circle cx="36" cy="80" r="2" fill="#e9c48c"/><circle cx="172" cy="84" r="1.800" fill="#a8763f"/><circle cx="18" cy="30" r="2.200" fill="#e9c48c"/><circle cx="124" cy="74" r="2.400" fill="#a8763f"/><path d="M70 36h16M140 50h12M22 60h10M100 88h14" stroke="#b8834a" stroke-width="2.400" stroke-linecap="round"/></pattern></defs><rect width="100%" height="100%" fill="url(#${id})"/></svg></div>`;
  return `${g1mSun7()}${g1mtCloud("g1mt-c1")}${g1mtCloud("g1mt-c2")}${g1mtCloud("g1mt-c3")}${hills}${crane}${build}${ground}<i class="g1mt-trk"></i>${dig}${g1mtCone("g1mt-cone g1mt-k1")}${g1mtCone("g1mt-cone g1mt-k2")}`;
}
/* The story is a note above the scene and the Go button sits on the desk, so nothing in the scene is covered. */
function g1mSite(stage, big) {
  const site = stage.querySelector(".site"), wrap = el("div", "g1mt"), art = el("div", "g1mt-bg");
  art.setAttribute("aria-hidden", "true"); art.innerHTML = g1mSiteArt();
  site.querySelector(".sitebg").replaceWith(art);
  site.classList.add("g1mt-site"); if (big) site.classList.add("g1mt-big");
  wrap.append(site.querySelector(".lsign"), site, site.querySelector(".lgo"));
  stage.innerHTML = g1mDesk(); stage.append(wrap);
}
/* The desk the work sits on: a few school things at its corners. */
const g1mDesk = () => `<div class="g1ma-desk" aria-hidden="true"><svg class="g1ma-p1" viewBox="0 0 170 60"><g transform="rotate(-8 85 30)">${g1mStick("pencil", 8, 12, 150)}</g></svg><svg class="g1ma-p2" viewBox="0 0 64 44"><rect x="6" y="12" width="54" height="28" rx="6" fill="${g1mSh}"/><rect x="4" y="6" width="54" height="28" rx="6" fill="#f783ac" ${g1mK(3)}/><path d="M22 6V34" stroke="${g1mInk}" stroke-width="3"/><path d="M5.500 12Q5.500 7.500 10 7.500H20.500V32.500H10Q5.500 32.500 5.500 28Z" fill="#4da6f0"/><path d="M26 11H52" stroke="#ffc2d9" stroke-width="3" stroke-linecap="round"/><path d="M9 11H18" stroke="#a9d6fb" stroke-width="3" stroke-linecap="round"/></svg><svg class="g1ma-p3" viewBox="0 0 70 72"><ellipse cx="36" cy="64" rx="26" ry="5" fill="${g1mSh}"/><path d="M35 22Q35 12 41 6" fill="none" stroke="${g1mInk}" stroke-width="6" stroke-linecap="round"/><path d="M35 22Q35 12 41 6" fill="none" stroke="#9a6a3c" stroke-width="3" stroke-linecap="round"/><path d="M39 14Q49 2 61 9Q51 20 39 14Z" fill="#62b84c" ${g1mK(2.400)}/><path d="M35 22C26 12 6 16 6 38C6 56 21 68 35 62C49 68 64 56 64 38C64 16 44 12 35 22Z" fill="#e8433f" ${g1mK(3.400)}/><path d="M52 25C60 32 60 50 47 59C60 58 65 43 61 33C59.500 29 57 26 52 25Z" fill="#2b2350" opacity=".16"/><ellipse cx="20" cy="31" rx="4.500" ry="7.500" fill="#fff" opacity=".6" transform="rotate(28 20 31)"/></svg><svg class="g1ma-p4" viewBox="0 0 150 70"><g transform="rotate(14 75 35)">${g1mStick("crayon", 10, 10, 120)}</g><g transform="rotate(-6 75 35)"><g transform="translate(0 30)">${g1mStick("crayon", 24, 6, 110).replace(/#e8433f/g, "#3f9be8").replace(/#b82c2a/g, "#1f6fc0").replace(/#ff8a80/g, "#a9d6fb").replace(/#ffd9d4/g, "#dbeeff")}</g></g></svg></div>`;
function g1mBarAsk(kinds, names, counts, max, hard) {
  const vis = g1mGraph(kinds, counts, max), i = rnd(0, kinds.length - 1), type = pick(hard ? ["more", "fewer", "all"] : ["count", "most", "fewest"]);
  let j; do j = rnd(0, kinds.length - 1); while (j === i);
  const hi = counts[i] > counts[j] ? i : j, lo = hi === i ? j : i, d = counts[hi] - counts[lo], sum = counts[i] + counts[j];
  const base = { view: "pick", vis, key: type + kinds.join("") + counts.join() + i + j, hint: "Look at the bars again." };
  if (type === "count") return { ...base, say: `How many ${names[i]} are there?`, opts: g1mOpts(counts[i], [...counts, counts[i] + 1, counts[i] - 1], 4, 1), yes: `Yes! ${counts[i]} ${names[i]}.`, ans: counts[i] };
  if (type === "most" || type === "fewest") { const t = counts.indexOf(type === "most" ? Math.max(...counts) : Math.min(...counts)); return { ...base, say: `Which bar shows the ${type}?`, opts: kinds.map((k, x) => ({ html: g1mVeh(k), label: names[x], ok: x === t, cls: "g1ma-vb" })), yes: `Yes! The ${names[t]} have the ${type}.` }; }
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
      return { view: "order", key: v.join(), cls: "g1m-nums", items: v.map((x, n) => ({ html: g1mNumTruck(x, n + 2), label: String(x), k: sorted.indexOf(x) })), trail: up ? " < " : " > ", say: up ? "Tap the numbers from smallest to biggest." : "Tap the numbers from biggest to smallest.", hint: up ? "Find the smallest one that is left." : "Find the biggest one that is left.", yes: sorted.join(", ") + "." };
    }
    const a = rnd(10, 99), r = Math.random();
    let b;
    if (lv === 2 && r < .15) b = a;
    else if (r < .4 && a % 10 && a % 11) b = a % 10 * 10 + (a / 10 | 0);
    else if (r < .65) do b = (a / 10 | 0) * 10 + rnd(0, 9); while (b === a);
    else do b = rnd(10, 99); while (b === a);
    const hi = Math.max(a, b), lo = Math.min(a, b);
    if (lv === 1) return { view: "pick", key: a + "," + b, a, b, optCls: "g1m-two", opts: [a, b].map((x, n) => ({ html: g1mNumTruck(x, n), label: String(x), ok: x === hi, cls: "g1ma-tb" })), say: "Tap the bigger number.", hint: "Look at the tens first.", yes: `${hi} is greater than ${lo}.` };
    const sign = a > b ? ">" : a < b ? "<" : "=", W = { ">": "is greater than", "<": "is less than", "=": "equals" }, E = { ">": "&gt;", "<": "&lt;", "=": "=" };
    return { view: "pick", key: a + "," + b, a, b, vis: g1mTwoTrucks(a, b), visCls: "g1ma-trucksv", eq: `${a} ${g1mGap} ${b}`, done: `${a} <b>${E[sign]}</b> ${b}`, sign, opts: [">", "<", "="].map(x => ({ html: E[x], label: W[x], ok: x === sign })), say: "Pick the sign. The open side faces the bigger number.", hint: "Look at the tens first.", yes: `${a} ${W[sign]} ${b}.` };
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
    return { view: "pick", key: right, h, m, vis: g1mClock(h, m), visCls: "g1m-clock", say: "What time does the clock show?", hint: "The short hand shows the hour.", opts: shuffle(o).map(x => ({ html: x, label: x, ok: x === right, cls: "g1m-txt" })), yes: `Yes! ${g1mTime(h, m)}.` };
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
    return { view: "order", key: by + ":" + seq[0], cls: "g1m-many", items: shuffle([...seq.map((v, k) => ({ html: g1mApple(v), label: String(v), k })), ...dis.map(v => ({ html: g1mApple(v), label: String(v), k: -1 }))]), trail: ", ", say: `Count by ${by}s. Start at ${seq[0]}. Tap each number in order.`, hint: `Add ${by} each time.`, no: `We skip that number when we count by ${by}s.`, yes: `You counted by ${by}s to ${seq[9]}!`, by, seq };
  },
  measure(lv, i) {
    const K = shuffle(["pencil", "crayon", "paintbrush"]);
    if (lv === 1) {
      const up = Math.random() < .6, lens = sample(range(3, 9), 3), sorted = lens.slice().sort((a, b) => up ? a - b : b - a), by = lens.map((_, x) => x).sort((x, y) => lens[x] - lens[y]);
      return { view: "order", key: lens.join() + up, cls: "g1m-wide", rank: true, lens, items: lens.map((L, x) => ({ html: `<svg viewBox="0 0 224 31" aria-hidden="true">${g1mStick(K[x], 6 + rnd(0, 9 - L) * 22, 5, L * 22)}</svg>`, label: K[x], k: sorted.indexOf(L) })), say: up ? "Tap the things from shortest to longest." : "Tap the things from longest to shortest.", hint: up ? "Find the shortest one that is left." : "Find the longest one that is left.", yes: `The ${K[by[2]]} is the longest. The ${K[by[0]]} is the shortest.` };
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
    return { view: "pick", key: it.k, vis: g1mWhole(it.whole, it.solid), visCls: "g1m-wholev", optCls: "g1m-stack", opts: shuffle([{ html: g1mPieces(it.ok), ok: true, label: "Pieces", cls: "g1m-picw" }, ...it.no.map(n => ({ html: g1mPieces(n), ok: false, label: "Pieces", cls: "g1m-picw" }))]), say: it.solid ? "Which solid shapes fit together to make this?" : "Which shapes fit together to make this shape?", hint: "Look at the sides. Are they straight or round?", yes: it.yes };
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
    const top = el("div", "g1m-top"), box = el("div", "g1m-jarbox", g1mJar(0)), jar = el("div", "g1m-jar"), tag = q.total ? el("b", "g1m-tot") : null, bot = el("div", "g1m-bot g1m-ctl"), inJar = [];
    let locked = false;
    const tot = () => inJar.reduce((s, k) => s + g1mCoins[k][0], 0);
    const draw = () => {
      jar.replaceChildren(...inJar.map((k, i) => btn("g1m-coin g1m-j g1m-c-" + k, g1mCoin(k), () => { if (locked) return; inJar.splice(i, 1); sfx.soft(); draw(); }, `Take out a ${k}`)));
      if (tag) tag.textContent = tot() + "¢";
    };
    const adds = q.kinds.map(k => { const b = btn("g1m-coin", g1mCoin(k) + `<span>${k}</span>`, () => { if (locked) return; if (inJar.length >= 14) { wrong(box); return say("The jar is full. Take a coin out."); } inJar.push(k); sfx.pop(); draw(); }, `Add a ${k}`); b._k = k; bot.append(b); return b; });
    const check = btn("g1m-pill go", "✅ Check", () => {
      if (locked) return;
      const have = tot();
      if (have !== q.amt) { wrong(box); return say(`You have ${have} ${have === 1 ? "cent" : "cents"}. ${have < q.amt ? "Add some more." : "That is too much. Take some out."}`); }
      locked = true; g.win(box, q.yes);
    }, "Check");
    box.append(jar); box.insertAdjacentHTML("beforeend", g1mJar(1)); if (tag) box.append(tag);
    draw(); bot.append(check); top.append(el("div", "g1m-eq sm", `${q.amt}¢`), box); g.box.append(top, bot);
    g.solve = () => { const left = q.amt - tot(); (left ? adds.find(b => g1mCoins[b._k][0] <= left) : check)?.click(); };
    g.miss = () => { check.click(); return true; };
  },
  /* turn the hands to the time shown */
  clockset(g, q) {
    const top = el("div", "g1m-top"), bot = el("div", "g1m-bot g1m-ctl"), face = g1mVis(g1mClock(12, 0), "g1m-clock");
    let h = q.h === 12 && q.m === 0 ? 6 : 12, m = 0, locked = false;
    const draw = () => { face.innerHTML = g1mClock(h, m); };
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
    const top = el("div", "g1m-top"), pile = el("div", "g1m-heap", q.pile.map(e => `<span>${g1mVeh(e)}</span>`).join("")), chart = el("div", "g1m-bars"), heights = q.kinds.map(() => 0);
    let locked = false;
    chart.style.setProperty("--max", q.max);
    const cols = q.kinds.map((k, i) => {
      const col = el("div", "g1m-bcol"), bar = btn("g1m-bar", "", () => { if (locked || !heights[i]) return; heights[i]--; sfx.soft(); paint(); }, `Make the ${q.names[i]} bar shorter`);
      const plus = btn("g1m-plus", `<span>${g1mVeh(k)}</span>➕`, () => { if (locked || heights[i] >= q.max) return; heights[i]++; sfx.pop(); say(String(heights[i])); paint(); check(); }, `Add one to the ${q.names[i]} bar`);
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
    loadTruck({ ...ctx, prompt: story => ctx.prompt("Read the story. Load that many rocks. Then press go.", story) }, { n, pile: lv === 3 ? 15 : 12, make: i => { cur = fresh(i); return { t: cur.t, say: cur.story, show: `<span class="g1m-story">${cur.story}</span>`, yes: cur.yes }; } });
    return g1mSite(ctx.stage, lv === 3);
  }
  const wrap = el("div", "g1m g1m-k-" + kind), box = el("div", "g1m-in");
  wrap.append(box); ctx.stage.innerHTML = g1mDesk(); ctx.stage.append(wrap);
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
Object.defineProperty(G1_MATH, "dbg", { value: g1Math });   /* for scripted play-throughs; not listed with the levels */

/* the tool box the 2nd and 3rd grade math (g2-math.js) builds on */
return [G1_MATH, { Q: G1MQ, V: g1mV, N: G1MN, run: g1Math, opts: g1mOpts, K: g1mK, F: g1mF, ink: g1mInk, pal: g1mPal, gap: g1mGap, pad: g1mPad, sh: g1mSh, ball: g1mBall, clock: g1mClock, coin: g1mCoin, coins: g1mCoins, vis: g1mVis, vart: G1MVART, veh: g1mVeh, vehs: G1MVEH, part: g1mPart, tree: g1mTree, cloud: g1mCloud, frog: g1mFrog, bloom: g1mBloom, house: g1mHouse, stick: g1mStick, numTruck: g1mNumTruck, twoTrucks: g1mTwoTrucks }];
})();
