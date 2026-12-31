"use strict";
/*g1-wrapped*/ const [G1_READ, G1_WRITE] = (() => {
/* ================= First grade room: the Reading shelf, and two Writing games =================
   The child reads here. ctx.prompt() shows the instruction; say() is kept for single words
   (the word to spell, the word just made) and a few short rules. Everything sits on a
   notebook page: cream paper, blue lines, a red margin line and rings down the side. */

const g1Pal = ["#f2685f", "#ee8420", "#e0b400", "#5fb04a", "#22b0a8", "#3f9be8", "#8f6fe0", "#f77fb0"];
const g1Draw = {
  drum: '<svg viewBox="0 0 120 110" aria-hidden="true"><g stroke="#2b2350" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M12 36V78C12 92 34 102 60 102S108 92 108 78V36Z" fill="#f2685f"/><path d="M12 40L36 88L60 46L84 88L108 40" fill="none" stroke="#ffd21f" stroke-width="6"/><path d="M12 74C12 88 34 98 60 98S108 88 108 74" fill="none" stroke="#b9382f" stroke-width="4"/><ellipse cx="60" cy="34" rx="48" ry="20" fill="#fff6dc"/><path d="M84 6L64 30" stroke="#91613c" stroke-width="7"/><circle cx="62" cy="32" r="6" fill="#91613c"/></g></svg>',
  pad: '<svg viewBox="0 0 120 110" aria-hidden="true"><g stroke="#2b2350" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><ellipse cx="60" cy="66" rx="50" ry="34" fill="#1d8f88"/><ellipse cx="60" cy="54" rx="50" ry="34" fill="#22b0a8"/><ellipse cx="60" cy="52" rx="32" ry="20" fill="#8ee0d9"/><path d="M48 52h6l10-9v18l-10-9M72 44q7 8 0 16" fill="none" stroke-width="4"/></g></svg>',
  pencil: '<svg class="g1pencil" viewBox="0 0 250 34" aria-hidden="true"><g stroke="#2b2350" stroke-width="3" stroke-linejoin="round"><path d="M40 4H206V30H40Z" fill="#f2b705"/><path d="M40 13H206M40 21H206" stroke="#c48a00" stroke-width="2"/><path d="M206 4H226V30H206Z" fill="#c9ced6"/><path d="M226 5Q246 5 246 17Q246 29 226 29Z" fill="#f08a8a"/><path d="M40 4L6 17L40 30Z" fill="#f4d9b0"/><path d="M16 13L6 17L16 21Z" fill="#2b2350"/></g></svg>'
};

/* ================= the picture library =================
   Every picture is drawn in a 100 x 100 box, standing on the ground at y = 88, with dark outlines,
   a base tone, a lighter and a darker tone. g1Art holds [where it lives, the drawing]; g1Frame puts
   it in front of a small scene (sky and grass, a pond, a table, a street ...). */
const aK = "#2b2350", aN = 'stroke="none"', aGl = "#a9d8f0";
const aP = (d, f, x) => `<path d="${d}" fill="${f}"${x ? " " + x : ""}/>`;
const aT = (d, f, o) => `<path d="${d}" fill="${f}" stroke="none"${o ? ` opacity="${o}"` : ""}/>`;
const aL = (d, c, w) => `<path d="${d}" fill="none" stroke="${c || aK}" stroke-width="${w || 3}"/>`;
const aC = (x, y, r, f, x2) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${x2 ? " " + x2 : ""}/>`;
const aE = (x, y, rx, ry, f, x2) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"${x2 ? " " + x2 : ""}/>`;
const aEye = (x, y, r = 3) => aC(x, y, r, aK, aN) + aC(x - r * .3, y - r * .35, r * .4, "#fff", aN);
const aHi = (d, w) => `<path d="${d}" fill="none" stroke="#fff" stroke-opacity=".65" stroke-width="${w || 2.5}"/>`;
const aG = (body, sw) => `<g stroke="${aK}" stroke-width="${sw || 3.2}" stroke-linejoin="round" stroke-linecap="round">${body}</g>`;
const aFlip = body => `<g transform="matrix(-1 0 0 1 100 0)">${body}</g>`;
const aBoth = body => body + aFlip(body);
const aRot = (body, deg, x, y) => `<g transform="rotate(${deg} ${x} ${y})">${body}</g>`;
const aAt = (body, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
const aWheel = (x, y, r) => aC(x, y, r, "#26262b") + aC(x, y, r * .5, "#c3c8d1", 'stroke-width="1.6"') + aC(x, y, r * .16, "#3a3d46", aN);
const aDrop = (x, y, s, f) => aP(`M${x} ${y}q${-5 * s} ${8 * s} 0 ${11 * s}q${5 * s} ${-3 * s} 0 ${-11 * s}z`, f || "#4aa3ec");
/* a sun always has exactly seven beams */
const aSun = (cx, cy, r) => range(0, 6).map(i => { const a = -Math.PI / 2 + i * 2 * Math.PI / 7, f = (q, d) => `${(cx + Math.cos(a + d) * q).toFixed(1)} ${(cy + Math.sin(a + d) * q).toFixed(1)}`; return aP(`M${f(r * 1.78, 0)}L${f(r * 1.14, .22)}L${f(r * 1.14, -.22)}Z`, "#ffb21f"); }).join("") + aC(cx, cy, r, "#ffd21f") + aT(`M${cx - r * .8} ${cy + r * .3}A${r * .86} ${r * .86} 0 0 0 ${cx + r * .8} ${cy + r * .3}A${r} ${r} 0 0 1 ${cx - r * .8} ${cy + r * .3}Z`, "#f5a80f", .7) + aHi(`M${cx - r * .6} ${cy - r * .25}A${r * .66} ${r * .66} 0 0 1 ${cx - r * .1} ${cy - r * .64}`);
/* a rainbow always has all seven colors */
const aBowCols = ["#e8433f", "#f28a2e", "#ffd21f", "#5fb04a", "#3f9be8", "#4b4fc4", "#8f4fd0"];
const aBow = (cx, cy, r, w) => { const arc = q => `M${cx - q} ${cy}A${q} ${q} 0 0 1 ${cx + q} ${cy}`; const band = (q, c, sw) => `<path d="${arc(q)}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="butt"/>`; return band(r - w * 3, aK, w * 7 + 5) + aBowCols.map((c, i) => band(r - w * i, c, w + .3)).join(""); };
const aPetals = (cx, cy, n, rx, ry, off, f, turn) => range(0, n - 1).map(i => `<ellipse cx="${cx}" cy="${cy - off}" rx="${rx}" ry="${ry}" fill="${f}" transform="rotate(${(360 / n * i + (turn || 0)).toFixed(1)} ${cx} ${cy})"/>`).join("");
const aCloud = (x, y, k, f) => `<g transform="translate(${x} ${y}) scale(${k})" fill="${f || "#fff"}"><ellipse cx="0" cy="0" rx="23" ry="9"/><circle cx="-9" cy="-6" r="10"/><circle cx="7" cy="-8" r="12"/></g>`;
const aSpark = (x, y, r, f) => `<path d="M${x} ${y - r}Q${x + r * .18} ${y - r * .18} ${x + r} ${y}Q${x + r * .18} ${y + r * .18} ${x} ${y + r}Q${x - r * .18} ${y + r * .18} ${x - r} ${y}Q${x - r * .18} ${y - r * .18} ${x} ${y - r}Z" fill="${f || "#fff6c2"}"/>`;
const aStar = (cx, cy, r, f) => aP("M" + range(0, 9).map(i => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .46 : r; return `${(cx + Math.cos(a) * q).toFixed(1)} ${(cy + Math.sin(a) * q).toFixed(1)}`; }).join("L") + "Z", f);
const aGrad = (id, a, b) => `<linearGradient id="g1ra-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const aSky = (id, a, b) => `<defs>${aGrad(id, a, b)}</defs><rect width="100" height="100" fill="url(#g1ra-${id})"/>`;
const aTufts = (pts, c) => `<path d="${pts.map(([x, y]) => `M${x} ${y}l1.6-4.5l1.6 4.5M${x + 3} ${y}l1.4-3.4`).join("")}" fill="none" stroke="${c}" stroke-width="1.3" stroke-linecap="round"/>`;
const aDots = (pts, r, c) => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join("");
const aTable = y => `<rect y="${y}" width="100" height="${100 - y}" fill="#d9a76a"/><rect y="${y}" width="100" height="4" fill="#efca93"/><rect y="${y + 4}" width="100" height="1.6" fill="#b88d58"/><path d="M6 ${y + 12}h30M52 ${y + 10}h40M20 ${y + 20}h46M70 ${y + 24}h24M4 ${y + 27}h12" stroke="#c08d52" stroke-width="1.4" stroke-linecap="round" fill="none"/>`;
/* the small scenes behind a picture; soft, with no outlines, so the picture stands out */
const g1Bg = {
  o: aSky("o", "#7cc4f2", "#e6f6ff") + aCloud(22, 18, .55) + aCloud(80, 30, .42) + '<path d="M0 62Q20 48 44 58Q70 44 100 58V100H0Z" fill="#a9dc8c"/><path d="M0 70Q30 62 60 68Q80 64 100 68V100H0Z" fill="#7cc25f"/><path d="M0 91Q50 85 100 91V100H0Z" fill="#68b04e"/>' + aTufts([[8, 80], [26, 76], [72, 78], [88, 84], [48, 96]], "#4f9a3c") + aDots([[16, 88], [84, 74], [62, 95]], 1.5, "#fff") + aDots([[20, 73], [92, 92]], 1.5, "#ffd84a"),
  w: aSky("w", "#7cc4f2", "#e6f6ff") + aCloud(24, 16, .5) + aCloud(76, 26, .4) + `<defs>${aGrad("wat", "#5db4f0", "#2f86d6")}</defs><path d="M0 57Q30 45 58 54Q80 46 100 54V62H0Z" fill="#8fce78"/><rect y="58" width="100" height="42" fill="url(#g1ra-wat)"/><path d="M6 66h14M58 63h20M82 72h12M10 94h22M64 96h18" stroke="#fff" stroke-opacity=".6" stroke-width="1.6" stroke-linecap="round"/>`,
  u: aSky("u", "#6cc7f3", "#2a78c8") + '<path d="M10 0L30 0L8 70ZM46 0L62 0L52 80ZM78 0L96 0L98 60Z" fill="#fff" opacity=".12"/><path d="M0 91Q50 82 100 91V100H0Z" fill="#f0d9a0"/><path d="M8 92Q4 78 10 70Q8 82 13 91ZM88 92Q94 76 88 64Q96 76 93 92ZM82 92Q80 82 84 76Q84 86 86 92Z" fill="#3f9f6a"/>' + '<g fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.2"><circle cx="16" cy="30" r="3"/><circle cx="22" cy="18" r="2"/><circle cx="86" cy="24" r="2.6"/></g>',
  i: '<rect width="100" height="100" fill="#fdf0d6"/><path d="M12 0V70M36 0V70M60 0V70M84 0V70" stroke="#f7e2ba" stroke-width="9"/><rect y="60" width="100" height="3" fill="#ecd3a2"/>' + aTable(70),
  k: '<rect width="100" height="100" fill="#e6f3f5"/><path d="M0 18H100M0 36H100M0 54H100M20 0V70M40 0V70M60 0V70M80 0V70" stroke="#cfe4e9" stroke-width="1.6"/>' + aTable(70),
  fl: '<rect width="100" height="100" fill="#dff0ea"/><path d="M0 20H100M0 40H100M25 0V60M50 0V60M75 0V60" stroke="#cbe4db" stroke-width="1.6"/><rect y="60" width="100" height="5" fill="#fff"/><rect y="65" width="100" height="35" fill="#e2b77c"/><path d="M0 76H100M0 88H100M30 65V76M70 76V88M46 88V100M12 76V88" stroke="#c9995c" stroke-width="1.4"/>',
  n: aSky("n", "#18245e", "#5352ae") + aSpark(18, 16, 5) + aSpark(84, 34, 4) + aSpark(64, 10, 3) + aSpark(12, 50, 3) + aDots([[34, 28], [50, 8], [76, 20], [92, 12], [28, 44], [90, 54], [44, 40], [6, 30]], .9, "#fff") + '<path d="M0 78Q30 66 60 76Q80 70 100 76V100H0Z" fill="#274a78"/><path d="M0 88Q50 80 100 88V100H0Z" fill="#1b3358"/>',
  s: aSky("s", "#6fbcf0", "#e6f6ff") + aCloud(16, 30, .5) + aCloud(86, 18, .45) + aCloud(74, 70, .5) + '<path d="M0 92Q30 82 60 90Q80 84 100 90V100H0Z" fill="#a9dc8c"/>',
  r: aSky("r", "#7cc4f2", "#e6f6ff") + aCloud(26, 16, .5) + '<path d="M0 62Q30 46 60 58Q80 50 100 58V74H0Z" fill="#a9dc8c"/><path d="M62 70V52H72V46H82V70ZM8 70V56L16 50L24 56V70Z" fill="#f3e2bd"/><path d="M6 56L16 48L26 56Z" fill="#e0847a"/><path d="M65 56h4v4h-4zM75 50h4v4h-4zM75 60h4v4h-4z" fill="#a9d8f0"/><rect y="70" width="100" height="6" fill="#e4dccb"/><rect y="76" width="100" height="24" fill="#8d94a2"/><rect y="76" width="100" height="2" fill="#737a88"/><path d="M4 94h14M30 94h14M56 94h14M82 94h14" stroke="#fff6c2" stroke-width="2.2"/>',
  d: aSky("d", "#7cc4f2", "#e6f6ff") + aCloud(74, 18, .5) + '<path d="M0 64Q20 50 40 62Q64 46 100 62V100H0Z" fill="#dbb27a"/><path d="M0 74Q50 67 100 74V100H0Z" fill="#c08d52"/><path d="M0 92Q50 86 100 92V100H0Z" fill="#a87440"/>' + aDots([[10, 80], [30, 94], [86, 82], [64, 96], [94, 96]], 1.6, "#8f6234") + aDots([[20, 86], [76, 90]], 1.2, "#e2c08e"),
  snow: aSky("sn", "#bcd9f2", "#f3faff") + '<path d="M0 62Q24 50 48 60Q72 48 100 60V100H0Z" fill="#e3eef9"/><path d="M14 62l5-12l5 12zM78 58l5-13l5 13z" fill="#5f9f86"/><path d="M0 72Q40 64 100 72V100H0Z" fill="#fff"/><path d="M0 92Q50 86 100 92V100H0Z" fill="#e3eef9"/>' + aDots([[10, 14], [30, 30], [52, 12], [70, 34], [90, 18], [20, 46], [84, 48], [44, 44], [62, 54]], 1.5, "#fff"),
  b: aSky("b", "#7cc4f2", "#e6f6ff") + aCloud(22, 16, .5) + aCloud(80, 26, .4) + '<rect y="46" width="100" height="18" fill="#4aa3ec"/><path d="M0 50h18M40 53h24M76 49h20" stroke="#fff" stroke-opacity=".7" stroke-width="1.6" stroke-linecap="round"/><path d="M0 62Q50 55 100 62V100H0Z" fill="#f3dca0"/><path d="M0 62Q50 55 100 62" stroke="#fff" stroke-width="2" fill="none"/><path d="M0 92Q50 86 100 92V100H0Z" fill="#e6c880"/>' + aDots([[12, 76], [34, 90], [84, 74], [68, 94], [92, 88]], 1.1, "#cfae63"),
  f: aSky("f", "#7cc4f2", "#e6f6ff") + aCloud(70, 16, .5) + '<path d="M0 60Q24 48 50 58Q74 46 100 58V100H0Z" fill="#a9dc8c"/><path d="M8 66V44L20 34L32 44V66Z" fill="#d9534a"/><path d="M5 45L20 32L35 45" stroke="#f3e2bd" stroke-width="2.4" fill="none"/><path d="M15 66V54H25V66Z" fill="#f3e2bd"/><path d="M15 54L25 66M25 54L15 66" stroke="#d9534a" stroke-width="1.2"/><path d="M0 68Q30 61 60 66Q80 62 100 66V100H0Z" fill="#7cc25f"/><path d="M40 62H100M40 56H100" stroke="#f3e2bd" stroke-width="2"/><path d="M46 52V66M62 52V65M78 52V65M94 52V65" stroke="#f3e2bd" stroke-width="3" stroke-linecap="round"/><path d="M0 91Q50 85 100 91V100H0Z" fill="#68b04e"/>' + aTufts([[10, 82], [34, 78], [88, 86]], "#4f9a3c"),
  rain: aSky("rn", "#8ea4c0", "#d6e2ee") + aCloud(24, 16, .8, "#8794ab") + aCloud(74, 14, .9, "#96a3b8") + aCloud(50, 20, .6, "#a8b4c6") + '<path d="M12 30l-3 9M28 34l-3 9M44 30l-3 9M60 36l-3 9M76 30l-3 9M90 36l-3 9M20 48l-3 9M52 50l-3 9M84 52l-3 9M36 56l-3 8M68 58l-3 8" stroke="#5d8fd6" stroke-width="1.8" stroke-linecap="round"/><path d="M0 64Q24 54 50 62Q74 52 100 62V100H0Z" fill="#93c588"/><path d="M0 72Q40 66 100 72V100H0Z" fill="#6aa862"/><ellipse cx="72" cy="92" rx="22" ry="5" fill="#8fb9e6"/><path d="M60 91h10" stroke="#fff" stroke-opacity=".7" stroke-width="1.4" stroke-linecap="round"/>',
  p: '<rect width="100" height="100" fill="#fff0bf"/><circle cx="50" cy="50" r="46" fill="#ffe89a"/><circle cx="50" cy="50" r="34" fill="#fff3c4"/>'
};
const g1Art = {
  dog: ["o", aP("M25 58Q9 52 12 33Q22 38 30 50Z", "#b9773c") + aP("M33 66h9v19q0 3-4.5 3t-4.5-3z", "#a8682f") + aP("M61 66h9v19q0 3-4.5 3t-4.5-3z", "#a8682f") + aP("M22 58Q22 44 38 44H62Q76 44 76 60Q76 74 60 74H36Q22 74 22 58Z", "#c98a4b") + aT("M28 68Q48 76 70 66Q66 73 59 73H37Q31 73 28 68Z", "#ecc591") + aT("M36 45.5H54Q52 56 45 56Q38 55 36 45.5Z", "#a8682f") + aP("M25 64h10v21q0 3-5 3t-5-3z", "#c98a4b") + aP("M53 64h10v21q0 3-5 3t-5-3z", "#c98a4b") + aT("M26.5 83h7v2q0 1.5-3.5 1.5t-3.5-1.5zM54.5 83h7v2q0 1.5-3.5 1.5t-3.5-1.5z", "#f3dcb8") + aP("M60 50Q68 60 80 55L79 61Q68 65 58 56Z", "#e8433f") + aC(74, 38, 17, "#c98a4b") + aE(84, 45, 10, 8, "#f3d8ac") + aE(91, 41, 4, 3, aK) + aL("M83 50Q88 54 92 49", aK, 2.4) + aEye(76, 34, 3.3) + aP("M63 25Q52 25 54 44Q56 52 63 48Q68 40 67 28Z", "#8a5526") + aHi("M70 24Q77 21 83 26") + aC(69, 63, 3, "#ffd21f", 'stroke-width="2"')],
  cat: ["fl", aP("M31 80Q8 84 11 62Q13 55 19 59Q18 72 33 71Z", "#f0a04b") + aP("M30 88Q24 60 46 52H54Q72 58 68 88Z", "#f0a04b") + aT("M41 87Q39 68 50 60Q60 68 58 87Z", "#fde3bd") + aL("M30 70L36 70M30 77L35 77M68 70L62 71M68 77L63 77", "#c9702a", 2.4) + aE(43, 87, 6.5, 3.6, "#fde3bd") + aE(57, 87, 6.5, 3.6, "#fde3bd") + aP("M30 32L27 11L45 22Z", "#f0a04b") + aP("M70 32L73 11L55 22Z", "#f0a04b") + aT("M32 26L31 17L39 22.5ZM68 26L69 17L61 22.5Z", "#f7b7b0") + aE(50, 37, 23, 19, "#f0a04b") + aL("M50 19V26M43 20.5L45 26.5M57 20.5L55 26.5", "#c9702a", 2.6) + aE(50, 45, 10, 6.5, "#fde3bd", aN) + aEye(40, 35, 3.6) + aEye(60, 35, 3.6) + aT("M47 41h6l-3 3.6z", "#e8707a") + aL("M50 44.6Q47 48.5 43.5 46.5M50 44.6Q53 48.5 56.5 46.5", aK, 2) + aL("M33 43L22 41M33 46.5L23 49M67 43L78 41M67 46.5L77 49", aK, 1.4)],
  frog: ["w", aE(50, 88, 34, 6, "#5fb04a") + aT("M22 88Q50 80 78 88Q50 91 22 88Z", "#8fd072") + aP("M24 86Q8 72 24 60Q36 64 34 82Z", "#4c9a3c") + aP("M76 86Q92 72 76 60Q64 64 66 82Z", "#4c9a3c") + aE(50, 66, 26, 20, "#6cc04a") + aE(50, 72, 15, 12, "#dff2ae", aN) + aP("M36 82l-8 5h16zM64 82l8 5h-16z", "#6cc04a") + aC(34, 30, 10, "#6cc04a") + aC(66, 30, 10, "#6cc04a") + aE(50, 45, 27, 17, "#6cc04a") + aT("M30 36Q50 26 70 36Q50 31 30 36Z", "#8fd072") + aC(34, 29, 6, "#fff", 'stroke-width="2"') + aC(66, 29, 6, "#fff", 'stroke-width="2"') + aEye(35, 29, 3.2) + aEye(67, 29, 3.2) + aL("M33 48Q50 60 67 48", aK, 2.6) + aDots([[46, 41], [54, 41]], 1, aK) + aT("M26 50a4 3 0 1 0 8 0a4 3 0 1 0-8 0M66 50a4 3 0 1 0 8 0a4 3 0 1 0-8 0", "#f59aa0", .7) + aDots([[28, 62], [72, 64], [34, 72]], 2.6, "#4c9a3c")],
  fish: ["u", aP("M22 50L5 33Q12 50 5 67Z", "#f2812e") + aP("M42 32Q52 15 67 30Z", "#f2812e") + aP("M20 50Q40 22 70 34Q90 44 91 50Q84 66 62 70Q36 74 20 50Z", "#ff9f3a") + aT("M27 56Q50 70 82 57Q72 68 60 69Q40 72 27 56Z", "#ffd48a") + aL("M40 35Q35 50 42 66M55 31Q50 50 57 69", "#fff", 3.4) + aP("M52 52Q43 62 54 65Q61 58 58 52Z", "#f2812e") + aC(77, 44, 5.4, "#fff", 'stroke-width="2"') + aEye(78, 44, 3) + aL("M89 52Q85 55 82 51", aK, 2.2) + aL("M67 39Q63 50 67 61", "#d9731c", 2) + aHi("M38 34Q54 26 70 36")],
  bird: ["o", aP("M23 62L5 72L10 59L3 54L24 51Z", "#2f7fd0") + aL("M42 76V86M52 76V86M38 87H46M48 87H56", "#c9702a", 3) + aP("M20 56Q22 34 46 34Q70 36 70 58Q66 76 44 76Q24 74 20 56Z", "#4aa3ec") + aT("M36 74Q58 78 67 60Q68 52 65 47Q58 62 42 63Q32 66 36 74Z", "#f9b06a") + aC(62, 36, 15, "#4aa3ec") + aT("M54 46Q62 54 72 46Q70 56 62 58Q56 54 54 46Z", "#f9b06a") + aP("M28 52Q40 42 54 52Q50 66 36 66Q28 62 28 52Z", "#2f7fd0") + aL("M35 56Q42 60 48 56M34 61Q40 64 45 61", "#1f5fa8", 2) + aP("M76 33L89 38.5L76 43Z", "#f2b705") + aEye(66, 33, 3.2) + aHi("M54 26Q62 21 70 26")],
  chick: ["o", aL("M42 82V88M54 82V88M38 88H46M50 88H58", "#f2812e", 3) + aE(46, 64, 24, 21, "#ffd84a") + aT("M26 70Q46 88 68 70Q62 84 46 84Q32 84 26 70Z", "#f5b921") + aC(60, 38, 17, "#ffd84a") + aL("M55 22Q56 14 61 20Q65 13 66 22", aK, 2.6) + aP("M32 60Q44 54 52 64Q46 74 36 70Z", "#f5b921") + aP("M75 35L87 39.5L75 44Z", "#f2812e") + aEye(64, 34, 3.2) + aE(58, 44, 4, 2.6, "#f59aa0", aN + ' opacity=".7"') + aHi("M50 28Q54 23 60 22")],
  hen: ["f", aL("M40 80V88M52 80V88M36 88H44M48 88H56", "#f2a01e", 3) + aP("M22 62Q4 46 16 28Q24 40 32 46Z", "#b5632a") + aP("M16 62Q20 42 42 48Q56 50 60 38Q62 26 70 26Q80 28 79 44Q82 78 50 82Q22 82 16 62Z", "#e09a55") + aT("M22 70Q46 86 74 64Q70 80 50 81Q28 81 22 70Z", "#c47a36") + aP("M30 60Q44 52 56 64Q48 76 34 72Z", "#b5632a") + aL("M37 63Q43 66 48 63M36 68Q41 70 45 68", "#8a4a1c", 2) + aP("M62 26Q60 15 66 19Q68 10 72 18Q78 13 78 26Z", "#e8433f") + aP("M78 44Q83 53 76 53Q73 48 76 43Z", "#e8433f") + aP("M79 33L90 37.5L79 42Z", "#f2b705") + aEye(72, 33, 3) + aHi("M62 34Q62 30 66 28")],
  duck: ["w", aP("M10 64Q24 52 52 58Q58 50 58 40Q58 26 70 26Q82 28 80 42Q80 52 74 58Q78 72 62 80Q34 84 16 78Q8 72 10 64Z", "#fffdf5") + aT("M16 76Q40 84 64 78Q74 72 74 60Q68 74 44 76Q24 76 16 76Z", "#dfe6f0") + aP("M24 64Q38 58 52 66Q44 76 28 72Z", "#f1f3f6") + aL("M31 67Q38 70 45 67", "#b9c2d0", 2) + aP("M79 33Q93 33 93 38.5Q90 43 79 42Z", "#f2a01e") + aEye(72, 34, 3) + aL("M4 82Q12 78 20 82M30 86Q40 82 50 86Q60 82 70 86M78 82Q86 78 96 82", "#fff", 2.4) + aHi("M62 34Q64 30 68 29")],
  duckling: ["w", aP("M18 66Q28 58 50 62Q54 54 54 48Q54 34 66 34Q78 36 76 48Q76 56 70 62Q72 74 58 80Q36 82 22 78Q14 72 18 66Z", "#ffd84a") + aT("M22 76Q40 82 58 78Q68 72 68 64Q62 74 42 76Q28 76 22 76Z", "#f5b921") + aP("M30 66Q40 62 50 68Q44 75 33 72Z", "#f5b921") + aP("M75 41Q88 41 88 46Q85 50 75 49Z", "#f2812e") + aEye(68, 42, 3) + aL("M10 84Q18 80 26 84M36 86Q46 82 56 86M66 84Q76 80 86 84", "#fff", 2.4)],
  bee: ["s", aRot(aE(40, 34, 15, 10, "#e4f4ff"), -24, 40, 34) + aRot(aE(60, 32, 13, 9, "#f2faff"), 18, 60, 32) + aP("M27 56L17 58.5L27 61Z", aK) + aE(50, 56, 25, 17, "#ffd21f") + aT("M30 64Q50 76 72 62Q66 72 50 73Q36 73 30 64Z", "#f5a80f") + aP("M39 41Q35 56 39 71L47 72.6Q43 56 47 39.6Z", "#3a2f5a") + aP("M55 39.2Q59 56 55 72.8L62 71Q66 56 62 41Z", "#3a2f5a") + aC(77, 54, 11, "#ffd21f") + aEye(80, 51, 3.2) + aL("M76 58Q80 62 84 58", aK, 2) + aL("M78 44Q80 35 87 34M72 45Q71 36 64 34", aK, 2.2) + aDots([[87, 34], [64, 34]], 2.2, aK) + aHi("M38 44Q48 38 58 42")],
  caterpillar: ["o", aL("M22 82V88M36 78V88M50 82V88M64 78V88", aK, 2.6) + aC(20, 72, 11, "#5fb04a") + aC(35, 66, 12, "#8fd072") + aC(50, 71, 12, "#5fb04a") + aC(65, 66, 12, "#8fd072") + aL("M76 46Q76 36 70 34M84 46Q86 36 92 35", aK, 2.2) + aDots([[70, 34], [92, 35]], 2.2, "#e8433f") + aC(80, 58, 14, "#6cc04a") + aEye(84, 54, 3.2) + aL("M78 63Q83 68 89 63", aK, 2.2) + aE(76, 62, 3, 2, "#f59aa0", aN + ' opacity=".8"') + aHi("M28 60Q34 55 40 58M58 60Q64 55 70 58") + aDots([[20, 72], [50, 72]], 2.4, "#ffd84a")],
  snail: ["o", aL("M80 46L76 30M87 46L91 31", aK, 2.6) + aC(76, 29, 3.6, "#fff", 'stroke-width="2"') + aC(91, 30, 3.6, "#fff", 'stroke-width="2"') + aDots([[76.6, 29], [91.6, 30]], 1.5, aK) + aP("M10 86Q10 76 22 76H70Q76 76 76 62V50Q76 43 83 43Q91 43 91 52V70Q91 87 74 87H14Q10 87 10 86Z", "#f3d9a0") + aT("M14 85H74Q86 84 89 72Q84 82 72 82H16Z", "#dcb873") + aC(42, 54, 25, "#e9a04b") + aT("M22 66A25 25 0 0 0 64 66Q54 76 40 76Q28 74 22 66Z", "#c9772c") + aL("M42 56Q48 50 52 56Q55 66 44 68Q30 68 30 54Q32 40 48 40Q60 44 60 56", "#8a4a1c", 3) + aL("M84 60Q86 63 89 60", aK, 2) + aHi("M26 44Q32 34 44 33")],
  sheep: ["f", aP("M32 68h8v18h-8zM60 68h8v18h-8z", "#4a3f5e") + aP("M26 70h8v18h-8zM54 70h8v18h-8z", "#5b4a66") + aP("M20 58Q10 50 20 42Q20 30 34 34Q40 24 52 32Q62 26 68 36Q80 36 76 50Q84 58 74 66Q72 78 60 72Q52 80 42 72Q30 78 26 66Q18 66 20 58Z", "#fffdf5") + aT("M24 64Q30 74 42 70Q52 78 60 70Q72 74 74 64Q66 70 58 66Q50 72 42 66Q32 70 24 64Z", "#dfe3ec") + aL("M34 44Q38 40 42 44M50 50Q54 46 58 50M36 56Q40 52 44 56", "#c9cfdb", 2) + aP("M66 40L60 34Q64 30 70 36Z", "#5b4a66") + aP("M70 36Q70 28 80 30Q90 32 90 44Q90 58 82 60Q72 58 70 46Z", "#5b4a66") + aC(72, 34, 6, "#fffdf5") + aC(78, 31, 5, "#fffdf5") + aC(82, 43, 3, "#fff", aN) + aC(82.6, 43.4, 1.5, aK, aN) + aL("M83 53Q86 55 88 52", "#2b2350", 2)],
  butterfly: ["s", aBoth(aP("M50 46Q36 12 16 20Q6 40 26 52Q40 56 50 50Z", "#f77fb0") + aT("M44 40Q36 22 22 24Q32 28 38 42Z", "#fbb5d2") + aP("M50 52Q32 56 28 72Q36 88 48 70Z", "#8f6fe0") + aC(26, 34, 5, "#ffd84a", 'stroke-width="2"') + aC(36, 70, 3.4, "#fff", 'stroke-width="2"')) + aL("M48 32Q44 20 38 18M52 32Q56 20 62 18", aK, 2.2) + aDots([[38, 18], [62, 18]], 2, aK) + aE(50, 52, 4.6, 19, "#3a2f5a") + aC(50, 32, 5.4, "#3a2f5a")],
  apple: ["k", aP("M48 34Q48 24 54 15L59 18Q54 26 54 34Z", "#8a5a2b") + aP("M56 25Q66 9 82 17Q74 33 56 25Z", "#5fb04a") + aL("M58 24Q68 18 77 19", "#3f8a35", 2) + aP("M50 35Q30 22 20 40Q12 62 30 80Q40 90 50 84Q60 90 70 80Q88 62 80 40Q70 22 50 35Z", "#e8433f") + aT("M58 85Q78 76 81 48Q86 66 70 80Q64 86 58 85Z", "#b9282a") + aHi("M27 46Q29 36 38 33", 4)],
  tree: ["o", aP("M42 88Q46 70 44 54H56Q54 70 58 88Z", "#9a6a3c") + aT("M52 56Q52 72 56 87L57.4 87Q53.6 70 55.4 55Z", "#7a4f28") + aP("M22 50Q10 42 20 30Q20 14 38 16Q48 4 62 14Q80 12 80 30Q92 40 80 52Q70 62 56 56Q44 64 34 56Q26 56 22 50Z", "#5fb04a") + aT("M26 32Q28 20 40 21Q50 11 60 17Q46 20 40 28Q32 28 26 32Z", "#8fd072") + aT("M30 53Q44 60 56 53Q70 59 81 47Q76 58 60 55Q46 62 30 53Z", "#3f8f3c") + aL("M40 36Q44 32 48 36M58 30Q62 26 66 30M54 44Q58 40 62 44M30 42Q34 38 38 42", "#3f8f3c", 2)],
  house: ["o", aP("M63 20H73V40H63Z", "#b5632a") + aP("M22 50H78V88H22Z", "#ffe9b8") + aT("M66 51.6H76.4V86.4H66Z", "#f1d294") + aP("M12 53L50 19L88 53Z", "#e0564a") + aT("M50 23L82 51H66Z", "#b93c34") + aL("M30 42H70M38 34H62", "#b93c34", 1.8) + aP("M44 64H58V88H44Z", "#c9702a") + aC(54.5, 77, 1.4, "#ffd21f", aN) + aP("M27 58H39V70H27Z", aGl) + aL("M33 58V70M27 64H39", aK, 1.8) + aP("M63 58H73V70H63Z", aGl) + aL("M68 58V70M63 64H73", aK, 1.8) + aHi("M18 51L50 23")],
  sunflower: ["o", aP("M48 88Q46 70 48 52H53Q52 70 54 88Z", "#5fb04a") + aP("M50 72Q34 70 28 58Q44 56 51 68Z", "#6cc04a") + aP("M52 66Q64 60 74 64Q68 76 53 72Z", "#4c9a3c") + aG(aPetals(50, 34, 12, 5.6, 11, 17, "#ffd21f"), 2.4) + aC(50, 34, 13, "#8a5226") + aT("M39 38A13 13 0 0 0 61 38Q56 44 50 44Q43 44 39 38Z", "#6b3d18") + aDots([[46, 30], [52, 29], [55, 35], [49, 36], [44, 36], [51, 41]], 1.2, "#c98a4b")],
  flower: ["o", aP("M48 88Q46 72 48 56H53Q52 72 54 88Z", "#5fb04a") + aP("M50 76Q34 74 28 62Q44 60 51 72Z", "#6cc04a") + aP("M52 70Q64 64 74 68Q68 80 53 76Z", "#4c9a3c") + aPetals(50, 38, 5, 10, 13, 14, "#f77fb0") + aT("M44 22Q48 16 52 20Q48 22 46 27Z", "#fbb5d2") + aC(50, 38, 8, "#ffd21f") + aDots([[48, 36], [52, 39]], 1.1, "#e8890c")],
  sprout: ["o", aP("M16 89Q28 72 50 72Q72 72 84 89Z", "#8a5a2b") + aT("M22 88Q34 78 50 78Q40 82 34 88Z", "#a87440") + aDots([[62, 82], [70, 86], [44, 84]], 1.4, "#6b4420") + aP("M47 76Q45 58 49 44L54 44Q51 58 53 76Z", "#5fb04a") + aP("M50 47Q30 45 25 26Q46 24 53 44Z", "#6cc04a") + aL("M30 30Q40 34 49 44", "#3f8a35", 2) + aP("M52 45Q56 22 77 21Q78 42 53 47Z", "#8fd072") + aL("M73 25Q64 32 55 44", "#3f8a35", 2)],
  sun: ["s", aSun(50, 46, 20)],
  rain: ["rain", aP("M20 50Q7 48 11 36Q13 26 26 28Q30 13 46 15Q58 9 67 21Q83 17 87 32Q95 43 82 50Z", "#c3cddc") + aT("M18 47Q50 52 84 47Q88 44 88 40Q70 46 50 44Q30 46 14 40Q14 45 18 47Z", "#9aa7bc") + aHi("M28 30Q32 20 44 20") + aDrop(28, 58, 1) + aDrop(48, 62, 1) + aDrop(68, 58, 1) + aDrop(38, 74, .9) + aDrop(60, 76, .9)],
  cloud: ["s", aP("M18 62Q4 60 8 46Q10 34 24 36Q28 18 46 20Q60 12 70 26Q88 22 92 40Q100 54 84 62Z", "#fff") + aT("M16 59Q50 64 86 59Q92 54 92 48Q72 56 50 54Q30 56 10 50Q10 56 16 59Z", "#dfe8f3") + aHi("M26 38Q30 26 44 26")],
  snow: ["snow", range(0, 5).map(i => aRot(aL("M50 50V16M50 26L42 19M50 26L58 19M50 36L44 31M50 36L56 31", aK, 8), i * 60, 50, 50)).join("") + range(0, 5).map(i => aRot(aL("M50 50V16M50 26L42 19M50 26L58 19M50 36L44 31M50 36L56 31", "#dff1ff", 4), i * 60, 50, 50)).join("") + aC(50, 50, 6, "#fff", 'stroke-width="2.4"'), 1],
  rainbow: ["s", aBow(50, 76, 40, 4.2) + aAt(aP("M18 62Q4 60 8 46Q10 34 24 36Q28 18 46 20Q60 12 70 26Q88 22 92 40Q100 54 84 62Z", "#fff"), 0, 58, .36) + aAt(aP("M18 62Q4 60 8 46Q10 34 24 36Q28 18 46 20Q60 12 70 26Q88 22 92 40Q100 54 84 62Z", "#fff"), 64, 58, .36)],
  ear: ["p", aP("M38 80Q20 60 25 38Q30 14 52 14Q76 16 76 42Q76 56 63 63Q57 67 57 75Q55 88 44 86Q40 84 38 80Z", "#f6c9a0") + aT("M44 84Q54 86 55 74Q55 66 62 61Q72 55 74 44Q66 56 56 60Q50 64 50 74Q50 82 44 84Z", "#e0a878") + aL("M40 46Q39 28 52 27Q64 29 62 44Q60 52 52 55Q47 58 49 65", "#b9774a", 3.4) + aL("M82 32Q89 42 82 52M89 25Q99 42 89 59", "#3f9be8", 3.4)],
  bus: ["r", aP("M6 34Q6 28 12 28H70Q74 28 74 32V50H88Q94 50 94 58V78H6Z", "#f2b705") + aT("M7.6 62H92.4V76.4H7.6Z", "#d99e00") + aL("M6 57H94M6 62H94", aK, 2) + aP("M12 35H23V49H12ZM27 35H38V49H27ZM42 35H53V49H42ZM57 35H68V49H57Z", aGl) + aHi("M14 45L20 37M29 45L35 37M44 45L50 37M59 45L65 37", 1.8) + aP("M88 60H94V67H88Z", "#fff3a8", 'stroke-width="2"') + aP("M2 74H10V79H2Z", "#8d929c", 'stroke-width="2"') + aHi("M12 31.5H68") + aWheel(26, 80, 9) + aWheel(74, 80, 9)],
  truck: ["r", aP("M6 28H62V76H6Z", "#f7f3e8") + aT("M7.6 58H60.4V74.4H7.6Z", "#e3dccb") + aP("M6 46H62V56H6Z", "#3f9be8") + aHi("M10 32H58") + aP("M62 42H80L93 58V76H62Z", "#e8433f") + aT("M63.6 66H91.4V74.4H63.6Z", "#b9282a") + aP("M67 47H78L86 58H67Z", aGl) + aHi("M70 55L75 49", 1.8) + aP("M88 62H93V68H88Z", "#fff3a8", 'stroke-width="2"') + aWheel(24, 79, 9) + aWheel(76, 79, 9)],
  train: ["o", aL("M2 88H98", "#7a4a21", 3) + aC(86, 20, 5, "#fff", 'stroke-width="2"') + aC(78, 12, 7, "#fff", 'stroke-width="2"') + aP("M66 28H78L76 44H68Z", "#3a3d46") + aP("M36 44H82V70H36Z", "#e8433f") + aT("M37.6 60H80.4V68.4H37.6Z", "#b9282a") + aHi("M40 48H78") + aP("M48 44Q54 31 60 44Z", "#ffd21f") + aP("M10 28H40V70H10Z", "#3f9be8") + aT("M11.6 58H38.4V68.4H11.6Z", "#2a78c8") + aP("M6 24H44V31H6Z", "#2a5fa8") + aP("M17 37H33V51H17Z", aGl) + aHi("M20 48L27 40", 1.8) + aP("M82 60L95 76H82Z", "#8d929c") + aP("M8 70H86V76H8Z", "#3a3d46") + aWheel(25, 76, 11) + aWheel(52, 79, 8) + aWheel(72, 79, 8) + aL("M25 76H72", "#d5d9e0", 2.6)],
  sailboat: ["w", aP("M48 12H52V68H48Z", "#9a6a3c") + aP("M54 16L84 62H54Z", "#fff") + aT("M55.6 40L78 60.4H55.6Z", "#dfe8f3") + aP("M46 24L20 62H46Z", "#ffd84a") + aT("M44.4 44L28 60.4H44.4Z", "#f5b921") + aP("M52 12L66 16.5L52 21Z", "#e8433f") + aP("M12 66H88L76 84H26Z", "#e0564a") + aT("M22 78H80L76 82.4H26Z", "#b93c34") + aHi("M18 70H82") + aL("M2 86Q10 82 18 86M82 86Q90 82 98 86", "#fff", 2.4)],
  ship: ["w", aC(60, 8, 5, "#eef2f6", 'stroke-width="2"') + aC(68, 3, 3.6, "#eef2f6", 'stroke-width="2"') + aP("M46 16H58V34H46Z", "#e8433f") + aT("M46 16H58V21H46Z", "#3a3d46") + aP("M36 32H68V46H36Z", "#fff") + aP("M24 44H78V60H24Z", "#fff") + aT("M68 45.6H76.4V58H68Z", "#dfe8f3") + aDots([[34, 52], [46, 52], [58, 52]], 3.2, aGl) + aL("M42 39H62", aGl, 4) + aP("M4 60H96L84 84H18Z", "#2f4f8a") + aT("M14.4 77H87.6L84 82.4H18Z", "#e0564a") + aHi("M10 64H90") + aDots([[28, 70], [42, 70], [56, 70], [70, 70]], 1.8, "#ffd84a") + aL("M0 88Q8 84 16 88M86 88Q94 84 100 88", "#fff", 2.4)],
  kite: ["s", aP("M50 8L78 40H50Z", "#e8433f") + aP("M50 8L22 40H50Z", "#ffd21f") + aP("M22 40L50 80V40Z", "#3f9be8") + aP("M78 40L50 80V40Z", "#5fb04a") + aHi("M46 16L28 37") + aL("M50 80Q40 86 52 90Q62 93 54 99", aK, 2.2) + aP("M44 84L38 80L39 88Z", "#f77fb0", 'stroke-width="2"') + aP("M56 92L62 88L62 96Z", "#8f6fe0", 'stroke-width="2"')],
  egg: ["o", aE(50, 76, 38, 11, "#8a4a1c") + aP("M50 24Q68 26 70 54Q70 76 50 76Q30 76 30 54Q32 26 50 24Z", "#fff7e6") + aT("M56 74Q70 70 69 52Q68 40 64 34Q66 60 52 72Z", "#ecdcbd") + aHi("M40 38Q42 32 47 30", 3) + aP("M10 74Q30 84 50 84Q70 84 90 74Q88 92 50 92Q12 92 10 74Z", "#b5632a") + aL("M18 80L30 88M34 84L46 90M56 90L68 85M72 88L84 80M26 90L38 86M62 86L76 82", "#e0a060", 2) + aL("M22 86L32 82M48 86L60 84", "#7a3f14", 2)],
  tub: ["fl", aP("M78 44V24Q78 16 69 16H64V23H70V44Z", "#c3c8d1") + aC(38, 30, 9, "#fff", 'stroke-width="2.2"') + aC(52, 26, 11, "#f2faff", 'stroke-width="2.2"') + aC(28, 36, 6, "#f2faff", 'stroke-width="2.2"') + aC(62, 34, 6, "#fff", 'stroke-width="2.2"') + aP("M26 80l-5 8h11zM74 80l5 8h-11z", "#f2b705") + aP("M12 46H88Q88 76 72 81H28Q12 76 12 46Z", "#fdfdfd") + aT("M66 79Q84 72 86 48H78Q78 68 66 79Z", "#dfe6f0") + aP("M10 40H90Q95 40 95 44.5Q95 49 90 49H10Q5 49 5 44.5Q5 40 10 40Z", "#fff") + aHi("M20 56Q20 68 30 74", 3)],
  brush: ["i", aT("M8 82Q28 74 50 82Q62 86 72 82L72 90Q50 94 8 90Z", "#3f9be8") + aP("M60 46L84 14Q90 9 93 14Q94 20 68 54Z", "#e8433f") + aHi("M66 44L86 18") + aP("M50 50L58 42L68 52L60 60Z", "#c3c8d1") + aP("M50 50L60 60Q54 76 30 82Q20 84 20 78Q34 72 40 60Q44 52 50 50Z", "#8a5a2b") + aT("M22 79Q34 74 40 64Q44 76 30 81Q24 82 22 79Z", "#3f9be8")],
  beach: ["b", aL("M50 30L58 88", "#9a6a3c", 4) + aP("M14 46Q28 12 60 15Q88 21 90 50Q70 40 52 33Q34 34 14 46Z", "#e8433f") + aT("M32 37Q40 22 58 16Q50 26 52 33Q42 33 32 37ZM72 41Q72 26 60 15Q82 22 88 46Q80 43 72 41Z", "#fff") + aP("M16 70H38L35 88H19Z", "#ffd21f") + aL("M16 70Q27 54 38 70", aK, 2.4) + aT("M30 72H36L33.6 86H29Z", "#f5a80f") + aStar(76, 82, 9, "#f77fb0")],
  shell: ["b", aP("M40 78H60L57 90H43Z", "#f0a584") + aP("M50 84Q14 70 14 44Q22 20 50 18Q78 20 86 44Q86 70 50 84Z", "#ffc9a8") + aT("M50 82Q80 70 84 46Q84 40 82 36Q78 62 50 76Z", "#f0a584") + aL("M50 82V20M50 82L33 23M50 82L67 23M50 82L20 36M50 82L80 36", "#d9785a", 2.4) + aHi("M24 40Q30 28 42 24", 3)],
  sandwich: ["k", aE(50, 83, 42, 8, "#fff") + aT("M14 85Q50 92 86 85Q50 88 14 85Z", "#dfe6f0") + aP("M14 70H86Q88 81 80 81H20Q12 81 14 70Z", "#e9b56a") + aP("M10 66Q16 59 22 66Q28 59 34 66Q40 59 46 66Q52 59 58 66Q64 59 70 66Q76 59 82 66Q88 61 90 68L88 73H12Z", "#7cc25f") + aP("M12 58H88L80 67H20Z", "#ffd21f") + aP("M15 52H85V59H15Z", "#e8433f") + aP("M12 42Q10 36 18 36H82Q90 36 88 42V53H12Z", "#e9b56a") + aT("M18 38H70Q50 40 20 46Z", "#f6d59a")],
  peach: ["k", aP("M52 28Q62 10 80 16Q72 32 52 28Z", "#5fb04a") + aP("M50 30Q24 22 18 50Q16 78 50 84Q84 78 82 50Q76 22 50 30Z", "#ffb07a") + aT("M22 54Q22 76 50 82Q32 70 32 46Q24 46 22 54Z", "#f2776a", .75) + aL("M50 30Q42 54 50 83", "#d9684c", 2.5) + aHi("M60 38Q70 40 74 50", 3.4)],
  tooth: ["p", aP("M24 30Q24 14 40 16Q50 21 60 16Q76 14 76 30Q76 46 70 60Q66 84 60 84Q54 84 54 68Q52 58 50 58Q48 58 46 68Q46 84 40 84Q34 84 30 60Q24 46 24 30Z", "#fff") + aT("M62 82Q66 78 68 60Q74 46 74 32Q70 46 64 58Q60 70 62 82Z", "#dfe6f0") + aHi("M32 30Q32 22 40 22", 3.4) + aSpark(82, 20, 8, "#ffd21f")],
  block: ["d", aP("M14 34H86V86H14Z", "#f3e2bd") + aP("M16 36H40V50H16ZM44 36H68V50H44ZM72 36H84V50H72ZM16 54H26V68H16ZM30 54H54V68H30ZM58 54H84V68H58ZM16 72H40V84H16ZM44 72H68V84H44ZM72 72H84V84H72Z", "#e0694a", 'stroke-width="2.2"') + aT("M17.4 46H38.6V48.6H17.4ZM45.4 46H66.6V48.6H45.4ZM31.4 64H52.6V66.6H31.4ZM59.4 64H82.6V66.6H59.4ZM17.4 80H38.6V82.6H17.4ZM45.4 80H66.6V82.6H45.4Z", "#b9482c") + aHi("M19 39.5H36M47 39.5H64M33 57.5H50", 1.8)],
  splash: ["rain", aE(50, 84, 38, 7, "#4aa3ec") + aP("M20 82Q12 56 26 61Q23 36 38 53Q44 22 52 50Q62 27 65 54Q80 40 75 62Q90 58 80 82Z", "#8fd3fa") + aT("M30 80Q30 70 36 66Q40 78 50 80Q60 78 62 66Q70 72 70 80Z", "#4aa3ec") + aHi("M27 66Q27 72 30 76M40 52Q40 60 43 66", 2.4) + aDrop(14, 40, .9, "#8fd3fa") + aDrop(88, 34, .9, "#8fd3fa") + aDrop(70, 16, .8, "#8fd3fa")],
  note: ["i", aP("M22 14H70L80 24V86H22Z", "#fffdf5") + aT("M70 14L80 24H70Z", "#dfe6f0") + aL("M70 14V24H80", aK, 2.4) + aL("M30 32H68M30 42H72M30 52H72M30 62H58", "#8fb4dc", 2.6) + aRot(aP("M84 40H92V78L88 86L84 78Z", "#f2b705") + aP("M84 40H92V46H84Z", "#f08a8a") + aP("M86 82L88 86L90 82Z", aK), 24, 88, 62)],
  box: ["i", aP("M18 44H82V86H18Z", "#d9a76a") + aT("M66 45.6H80.4V84.4H66Z", "#b88d58") + aP("M18 44L8 30H44L50 44Z", "#ecc591") + aP("M82 44L92 30H56L50 44Z", "#ecc591") + aP("M44 44H56V60H44Z", "#f7ecd2") + aL("M26 76H36M26 70H32", "#b88d58", 2.4) + aHi("M22 48H42")]
};
/* ---- more animals, and people ---- */
const aTube = (d, c, w) => aL(d, aK, (w || 3.6) + 3.4) + aL(d, c, w || 3.6);
/* a four-legged animal seen from the side: far legs, body, near legs, hooves */
const aBeast = (c, c2, hoof) => aP("M32 64h8v24h-8zM60 64h8v24h-8z", c2) + aP("M20 56Q20 44 34 44H60Q74 44 74 58Q74 72 60 72H34Q20 72 20 56Z", c) + aT("M26 66Q46 74 70 64Q66 70.4 59 70.4H35Q29 70.4 26 66Z", c2) + aP("M24 64h9v24h-9zM52 64h9v24h-9z", c) + aP("M24 82h9v6h-9zM52 82h9v6h-9zM32 83h8v5h-8zM60 83h8v5h-8z", hoof, 'stroke-width="2.4"');
const aLongHead = (c, c2) => aP("M60 52L67 26Q71 18 79 21L93 35Q96 41 90 45L80 45Q77 54 73 61Z", c) + aT("M84 43.4L90 43.4Q93.6 40.6 91.6 36.4L88 33Q88 39 84 43.4Z", c2) + aEye(79, 31, 2.7) + aC(90, 39.4, 1, aK, aN);
const aSit = (c, light, stripe, ears, tail) => (tail || aP("M31 80Q8 84 11 62Q13 55 19 59Q18 72 33 71Z", c)) + aP("M30 88Q24 60 46 52H54Q72 58 68 88Z", c) + aT("M41 87Q39 68 50 60Q60 68 58 87Z", light) + aL("M30 70L36 70M30 77L35 77M68 70L62 71M68 77L63 77", stripe, 2.4) + aE(43, 87, 6.5, 3.6, light) + aE(57, 87, 6.5, 3.6, light) + ears;
const aBust = (skin, shirt, back, front, face) => aP("M18 94Q18 68 50 68Q82 68 82 94Z", shirt) + aP("M43 58H57V70Q50 76 43 70Z", skin) + (back || "") + aC(28, 44, 4.6, skin) + aC(72, 44, 4.6, skin) + aC(50, 42, 22, skin) + (front || "") + (face || aEye(42, 42, 3) + aEye(58, 42, 3) + aL("M42 52Q50 59 58 52", aK, 2.4)) + aT("M32 50a4 3 0 1 0 8 0a4 3 0 1 0-8 0M60 50a4 3 0 1 0 8 0a4 3 0 1 0-8 0", "#f2776a", .45);
const aHairShort = c => aP("M28 42Q24 16 50 16Q76 16 72 42Q66 28 50 28Q34 28 28 42Z", c);
const aSwatch = (c, d) => aP("M14 62Q8 44 26 40Q30 24 48 30Q62 20 72 34Q90 36 86 54Q94 68 76 74Q66 88 50 78Q32 88 24 74Q10 74 14 62Z", c) + aT("M24 70Q34 82 50 74Q64 82 74 70Q84 66 84 58Q76 68 64 66Q50 74 38 66Q28 68 20 60Q18 66 24 70Z", d) + aHi("M24 50Q28 42 36 42", 3.4) + aRot(aP("M60 6H72V40H60Z", c) + aP("M60 14H72V30H60Z", "#fff7e6") + aP("M60 40H72L66 52Z", c), 38, 66, 30);
Object.assign(g1Art, {
  goat: ["f", aP("M24 50Q14 46 17 37Q25 41 28 47Z", "#f3ead8") + aBeast("#f3ead8", "#d9c9a8", "#5b4a3a") + aP("M70 27Q64 14 71 8Q74 17 77 24ZM77 23Q74 12 81 8Q82 16 83 25Z", "#b9a58a", 'stroke-width="2.4"') + aLongHead("#f3ead8", "#d9c9a8") + aP("M68 31Q58 29 56 36Q63 40 69 37Z", "#d9c9a8") + aP("M83 45Q86 57 81 59Q79 52 79 45Z", "#d9c9a8", 'stroke-width="2.4"') + aT("M36 45.6H52Q50 54 44 54Q38 53 36 45.6Z", "#c9a878")],
  deer: ["o", aP("M24 52Q15 48 18 40Q25 43 28 48Z", "#fff7e6") + aBeast("#c98a4b", "#a8682f", "#3a2f2a") + aL("M72 24Q70 12 62 8M70 16Q66 14 64 16M78 22Q82 12 90 8M80 15Q84 14 87 17", aK, 5.4) + aL("M72 24Q70 12 62 8M70 16Q66 14 64 16M78 22Q82 12 90 8M80 15Q84 14 87 17", "#e9c79a", 2.4) + aLongHead("#c98a4b", "#ecc591") + aP("M68 31Q58 28 56 35Q63 40 69 37Z", "#a8682f") + aDots([[34, 52], [44, 50], [54, 53], [40, 58], [62, 56]], 2, "#fff7e6")],
  zebra: ["o", aL("M22 54Q12 58 14 70", aK, 3) + aBeast("#fffdf5", "#dfe3ec", "#26262b") + aL("M30 45V70M38 44.6V71M46 44.6V71M54 44.6V71M62 45V70M26 70V80M54 72V80", "#3a2f5a", 3.4) + aLongHead("#fffdf5", "#3a2f5a") + aL("M66 34L74 37M65 41L72 44M69 27L76 30", "#3a2f5a", 3) + aP("M61 50L67 27Q62 26 58 44Z", "#3a2f5a", 'stroke-width="2.4"') + aP("M70 25Q68 14 74 12Q77 18 76 25Z", "#fffdf5", 'stroke-width="2.4"')],
  cow: ["f", aL("M16 46Q8 52 10 66", aK, 3) + aC(10, 68, 3, "#3a2f5a") + aP("M24 62h10v26h-10zM54 62h10v26h-10z", "#fffdf5") + aP("M40 70Q46 80 54 70Z", "#f7b7b0") + aP("M14 54Q14 40 28 40H58Q70 40 70 54Q70 72 58 72H28Q14 72 14 54Z", "#fffdf5") + aT("M26 41.6H40Q42 54 32 56Q22 54 26 41.6ZM52 58Q60 54 66 60Q64 70.4 56 70.4Q50 66 52 58Z", "#3a2f5a") + aP("M24 82h10v6h-10zM54 82h10v6h-10z", "#3a2f5a", 'stroke-width="2.4"') + aP("M66 22Q60 14 62 10Q68 12 70 20ZM92 22Q98 14 96 10Q90 12 88 20Z", "#f3e2bd", 'stroke-width="2.4"') + aP("M62 30Q54 28 54 34Q60 38 64 36ZM96 30Q104 28 104 34Q98 38 94 36Z", "#3a2f5a", 'stroke-width="2.4"') + aP("M64 30Q64 20 74 20H84Q94 20 94 30V44Q94 58 79 58Q64 58 64 44Z", "#fffdf5") + aT("M65.6 30Q65.6 21.6 74 21.6H78Q76 34 66 36Z", "#3a2f5a") + aE(79, 49, 12, 8, "#f7b7b0") + aDots([[75, 49], [83, 49]], 1.6, aK) + aEye(72, 34, 2.8) + aEye(86, 34, 2.8)],
  mouse: ["fl", aL("M22 76Q4 78 7 60Q9 50 17 53", aK, 6) + aL("M22 76Q4 78 7 60Q9 50 17 53", "#f59aa0", 2.6) + aE(44, 70, 26, 17, "#b9bfca") + aT("M22 76Q44 90 68 76Q62 85.4 44 85.4Q28 85.4 22 76Z", "#9aa1b0") + aC(58, 42, 12, "#b9bfca") + aC(58, 42, 6.5, "#f7b7b0", aN) + aP("M58 60Q62 44 76 46Q90 50 95 63Q86 74 70 74Q58 72 58 60Z", "#b9bfca") + aC(74, 38, 10, "#b9bfca") + aC(74, 38, 5.4, "#f7b7b0", aN) + aEye(78, 57, 2.8) + aC(95, 63, 2.8, "#e8707a", 'stroke-width="1.6"') + aL("M88 66L96 72M87 68L92 76", aK, 1.3) + aE(36, 87, 7, 3, "#f7b7b0", 'stroke-width="2.4"') + aE(62, 87, 7, 3, "#f7b7b0", 'stroke-width="2.4"')],
  elephant: ["o", aL("M14 48Q6 54 8 66", aK, 3) + aP("M30 62h12v26h-12zM56 62h12v26h-12z", "#8496b2") + aP("M12 52Q12 30 36 30H58Q72 30 72 46V70H12Z", "#9fb0c8") + aP("M16 62h13v26h-13zM44 62h13v26h-13z", "#9fb0c8") + aL("M19 85h7M47 85h7", "#fff7e6", 2.4) + aP("M80 44Q93 48 91 68Q91 82 82 82Q77 82 79 75Q84 73 82 64Q80 56 70 56Z", "#9fb0c8") + aC(70, 40, 18, "#9fb0c8") + aP("M56 28Q40 28 42 48Q46 62 60 56Q65 44 63 31Z", "#8496b2") + aP("M75 56Q79 63 87 61Q83 57 80 54Z", "#fff7e6", 'stroke-width="2.4"') + aEye(76, 37, 2.8) + aHi("M62 26Q70 22 78 26") + aL("M82 68H89M82 74H88", "#8496b2", 1.8)],
  owl: ["n", aP("M4 80H96Q98 84 96 88H4Q2 84 4 80Z", "#8a5a2b") + aL("M42 80V84M46 80V84M54 80V84M58 80V84", "#f2a01e", 3) + aP("M30 30L27 13L43 23ZM70 30L73 13L57 23Z", "#8a5226") + aP("M26 50Q26 22 50 22Q74 22 74 50Q74 80 50 80Q26 80 26 50Z", "#b5793c") + aE(50, 62, 15, 16, "#f3d9a0", aN) + aL("M41 56l4.5 3l4.5-3l4.5 3l4.5-3M41 64l4.5 3l4.5-3l4.5 3l4.5-3M43 72l3.5 2.4l3.5-2.4l3.5 2.4l3.5-2.4", "#c9975a", 2) + aP("M27 46Q19 62 30 76Q35 62 33 48ZM73 46Q81 62 70 76Q65 62 67 48Z", "#8a5226") + aC(40, 40, 10.5, "#fff") + aC(60, 40, 10.5, "#fff") + aEye(41, 41, 4.8) + aEye(59, 41, 4.8) + aP("M46 46H54L50 55Z", "#f2a01e", 'stroke-width="2.4"')],
  whale: ["w", aL("M40 36V24M40 25Q32 14 26 21M40 25Q48 14 54 21", aK, 6.4) + aL("M40 36V24M40 25Q32 14 26 21M40 25Q48 14 54 21", "#bfe6fb", 3) + aP("M8 62Q10 40 40 38Q70 36 84 56Q92 52 95 40Q102 56 93 64Q97 71 91 73Q85 69 82 67Q64 84 36 82Q10 80 8 62Z", "#4a7fd0") + aT("M10 68Q30 82 56 78Q72 74 80 66Q64 80.4 36 80.4Q16 78 10 68Z", "#cfe3fa") + aP("M44 66Q48 80 60 78Q56 70 53 64Z", "#3a66b0") + aEye(26, 58, 3) + aL("M10 66Q18 71 27 67", aK, 2.4) + aHi("M24 46Q40 40 60 44") + aL("M0 86Q8 82 16 86M84 88Q92 84 100 88", "#fff", 2.4), 1],
  lion: ["o", aL("M68 82Q86 84 86 66", aK, 6) + aL("M68 82Q86 84 86 66", "#f2b85a", 2.8) + aP("M82 62Q92 60 88 70Q82 72 82 62Z", "#b5632a") + aP("M32 88Q28 64 50 62Q72 64 68 88Z", "#f2b85a") + aE(42, 87, 7, 3.6, "#f6d59a") + aE(58, 87, 7, 3.6, "#f6d59a") + aG(aPetals(50, 40, 11, 9, 11, 21, "#c9702a"), 2.8) + aC(50, 40, 22, "#c9702a") + aC(32, 24, 6, "#f2b85a") + aC(68, 24, 6, "#f2b85a") + aC(50, 42, 17.5, "#f2b85a") + aE(50, 50, 9, 6.4, "#fbe6bd", aN) + aEye(43, 38, 3) + aEye(57, 38, 3) + aT("M46 45h8l-4 4.4z", "#8a4a1c") + aL("M50 49.4Q47 54 43.6 51.6M50 49.4Q53 54 56.4 51.6", aK, 2)],
  cub: ["o", aC(33, 23, 7.5, "#a8703a") + aC(67, 23, 7.5, "#a8703a") + aDots([[33, 23], [67, 23]], 3.4, "#e9c79a") + aE(50, 68, 23, 20, "#a8703a") + aE(50, 72, 13, 13, "#e9c79a", aN) + aE(30, 64, 6, 10, "#a8703a") + aE(70, 64, 6, 10, "#a8703a") + aE(38, 86, 9, 4.4, "#8a5526") + aE(62, 86, 9, 4.4, "#8a5526") + aC(50, 38, 20, "#a8703a") + aE(50, 45, 9.5, 7.5, "#e9c79a") + aE(50, 41.6, 3.6, 2.6, aK, aN) + aL("M50 44V47Q47 50.6 44.6 48.6M50 47Q53 50.6 55.4 48.6", aK, 2) + aEye(41, 35, 3) + aEye(59, 35, 3) + aHi("M38 24Q46 19 56 21")],
  fox: ["o", aSit("#ee7f2e", "#fff7e6", "#c9601a", aP("M28 32L23 8L45 20Z", "#ee7f2e") + aP("M72 32L77 8L55 20Z", "#ee7f2e") + aT("M27.6 22L25 11L33 16ZM72.4 22L75 11L67 16Z", "#3a2f5a"), aP("M66 82Q94 86 91 58Q88 48 81 53Q84 70 66 72Z", "#ee7f2e") + aT("M89.4 62Q88 50 82 54Q84 60 83 66Q88 66 89.4 62Z", "#fff7e6")) + aP("M22 32Q50 10 78 32L60 54Q50 62 40 54Z", "#ee7f2e") + aT("M24 33L40 53Q46 58 50 57V46Q38 40 24 33ZM76 33L60 53Q54 58 50 57V46Q62 40 76 33Z", "#fff7e6") + aE(50, 56, 3.6, 2.8, aK, aN) + aEye(40, 35, 3.2) + aEye(60, 35, 3.2)],
  tiger: ["o", aSit("#f59a2e", "#fff7e6", "#3a2f5a", aC(31, 22, 7.5, "#f59a2e") + aC(69, 22, 7.5, "#f59a2e") + aDots([[31, 22], [69, 22]], 3.2, "#fff7e6")) + aE(50, 37, 23, 20, "#f59a2e") + aL("M50 17V25M42 19L44 26M58 19L56 26M27 34H34M27 41H33M73 34H66M73 41H67", "#3a2f5a", 2.8) + aE(50, 46, 11, 7.5, "#fff7e6", aN) + aEye(40, 35, 3.4) + aEye(60, 35, 3.4) + aT("M46 41h8l-4 4.4z", "#e8707a") + aL("M50 45.4Q47 50 43.4 47.6M50 45.4Q53 50 56.6 47.6", aK, 2)],
  rabbit: ["o", aC(22, 72, 7, "#fff") + aP("M54 32Q46 6 55 5Q64 7 62 32Z", "#d9cfc4") + aP("M62 30Q60 4 69 5Q76 9 70 32Z", "#e9e2d8") + aT("M64.6 27Q63.6 11 68 10Q71.6 14 68 28Z", "#f7b7b0") + aE(44, 66, 24, 20, "#e9e2d8") + aT("M24 74Q44 90 66 74Q60 84.4 44 84.4Q30 84.4 24 74Z", "#d0c5b8") + aE(54, 86, 13, 4.4, "#e9e2d8") + aC(64, 44, 16, "#e9e2d8") + aEye(69, 41, 3) + aC(80, 47, 2.4, "#e8707a", 'stroke-width="1.6"') + aL("M76 50L86 49M76 52L85 55", aK, 1.3) + aE(70, 50, 3.6, 2.4, "#f59aa0", aN + ' opacity=".7"') + aP("M52 64Q60 62 62 70Q58 76 52 72Z", "#e9e2d8", 'stroke-width="2.4"')],
  turtle: ["o", aP("M18 70L8 74L18 76Z", "#9fd07a") + aP("M24 70h13v13q-6.5 5-13 0zM62 70h13v13q-6.5 5-13 0z", "#9fd07a") + aP("M78 60Q93 50 96 61Q97 70 84 71Z", "#9fd07a") + aEye(89, 59, 2.6) + aL("M88 65Q91 67 94 64", aK, 1.8) + aP("M18 66Q20 32 50 32Q80 32 82 66Z", "#5fa84a") + aT("M24 58Q28 38 50 36Q36 42 32 60Z", "#8fd072") + aL("M40 34L36 48L22 54M60 34L64 48L78 54M36 48H64L70 66M36 48L30 66", "#3f7f35", 2.4) + aP("M14 64H86Q87 73 80 73H20Q13 73 14 64Z", "#c9a26a")],
  monkey: ["o", aL("M66 82Q90 82 87 62Q85 52 77 57", aK, 7) + aL("M66 82Q90 82 87 62Q85 52 77 57", "#9a6236", 3.6) + aP("M34 88Q30 62 50 58Q70 62 66 88Z", "#9a6236") + aE(50, 76, 11, 11, "#f1cfa0", aN) + aE(40, 87, 8, 3.8, "#f1cfa0") + aE(60, 87, 8, 3.8, "#f1cfa0") + aC(27, 37, 8.5, "#9a6236") + aC(73, 37, 8.5, "#9a6236") + aDots([[27, 37], [73, 37]], 4.2, "#f1cfa0") + aC(50, 36, 20, "#9a6236") + aP("M35 37Q35 25 44 27Q50 30 56 27Q65 25 65 37Q65 51 50 53Q35 51 35 37Z", "#f1cfa0", 'stroke-width="2.4"') + aEye(43, 35, 3) + aEye(57, 35, 3) + aDots([[48, 42], [52, 42]], .9, aK) + aL("M43 46Q50 51 57 46", aK, 2.2)],
  crab: ["b", aBoth(aL("M30 70L16 78M28 76L18 86M34 78L28 88", aK, 3.4) + aL("M30 58Q18 54 18 44", aK, 7) + aL("M30 58Q18 54 18 44", "#e8553f", 3.6) + aP("M14 44Q4 32 15 24Q19 31 26 26Q30 38 21 46Z", "#e8553f") + aL("M42 48L39 36", aK, 2.6) + aC(38.6, 33, 4.4, "#fff", 'stroke-width="2"') + aC(39, 33, 1.8, aK, aN)) + aE(50, 64, 27, 18, "#e8553f") + aT("M25 70Q50 84 75 70Q68 80.4 50 80.4Q32 80.4 25 70Z", "#b9382f") + aL("M42 68Q50 74 58 68", aK, 2.4) + aHi("M34 54Q44 48 56 50")],
  octopus: ["u", ["M32 56Q22 70 10 66", "M38 60Q34 78 22 84", "M47 60Q46 80 38 92", "M53 60Q54 80 62 92", "M62 60Q66 78 78 84", "M68 56Q78 70 90 66"].map(d => aL(d, aK, 10)).join("") + ["M32 56Q22 70 10 66", "M38 60Q34 78 22 84", "M47 60Q46 80 38 92", "M53 60Q54 80 62 92", "M62 60Q66 78 78 84", "M68 56Q78 70 90 66"].map(d => aL(d, "#b06ad8", 6)).join("") + aP("M25 44Q25 12 50 12Q75 12 75 44Q75 58 66 62H34Q25 58 25 44Z", "#b06ad8") + aT("M30 40Q30 20 46 17Q36 26 36 44Z", "#cf9aee") + aC(41, 42, 5.6, "#fff", 'stroke-width="2"') + aC(59, 42, 5.6, "#fff", 'stroke-width="2"') + aEye(42, 43, 3) + aEye(60, 43, 3) + aL("M44 52Q50 57 56 52", aK, 2.2) + aDots([[60, 22], [66, 30], [56, 28]], 2, "#8f4fc0")],
  ladybug: ["o", aL("M26 44L14 38M22 58H10M26 70L14 78M74 44L86 38M78 58H90M74 70L86 78", aK, 3) + aL("M44 20Q42 10 36 9M56 20Q58 10 64 9", aK, 2.4) + aP("M30 38Q33 16 50 16Q67 16 70 38Q50 30 30 38Z", "#3a2f5a") + aDots([[42, 25], [58, 25]], 2.6, "#fff") + aE(50, 58, 30, 28, "#e8433f") + aT("M24 68Q50 90 76 68Q68 84.4 50 84.4Q32 84.4 24 68Z", "#b9282a") + aL("M50 30V86", aK, 2.6) + aDots([[36, 46], [64, 46], [30, 62], [70, 62], [40, 76], [60, 76]], 5, "#3a2f5a") + aHi("M30 48Q34 38 44 35", 3)],
  fly: ["s", aL("M40 54L26 50M40 62L24 66M60 54L74 50M60 62L76 66M44 72L36 84M56 72L64 84", aK, 2.6) + aRot(aE(32, 50, 17, 9, "#e4f4ff", 'opacity=".9"'), 24, 32, 50) + aRot(aE(68, 50, 17, 9, "#e4f4ff", 'opacity=".9"'), -24, 68, 50) + aE(50, 60, 12, 18, "#5d6270") + aL("M40 58H60M41 66H59", "#3a3d46", 2.4) + aC(50, 36, 11, "#3a3d46") + aC(43, 34, 5.6, "#c9382f", 'stroke-width="2"') + aC(57, 34, 5.6, "#c9382f", 'stroke-width="2"') + aHi("M41 32Q43 30 45 31M55 32Q57 30 59 31", 1.6)],
  worm: ["d", aL("M12 80Q22 56 36 72Q48 88 60 68Q68 54 82 58", aK, 15) + aL("M12 80Q22 56 36 72Q48 88 60 68Q68 54 82 58", "#f08a9a", 9.6) + aL("M22 67L27 71M33 68L30 74M44 80L48 75M55 78L52 72M64 62L68 67M72 55L73 62", "#d9647a", 1.8) + aHi("M16 72Q22 62 28 64M62 62Q68 54 76 55", 2.2) + aEye(82, 56, 2.4) + aL("M82 61Q85 63 87 60", aK, 1.6)],
  hatch: ["o", aP("M12 86L22 76L30 84L20 90Z", "#fff7e6", 'stroke-width="2.6"') + aC(50, 42, 17, "#ffd84a") + aL("M45 26Q46 18 51 24Q55 17 56 26", aK, 2.6) + aEye(44, 40, 3) + aEye(57, 40, 3) + aP("M46 45H55L50.5 52Z", "#f2812e", 'stroke-width="2.4"') + aP("M24 60L32 52L41 62L50 52L59 62L68 52L76 60Q77 88 50 88Q23 88 24 60Z", "#fff7e6") + aT("M56 86.4Q74 84 74.4 62Q70 80 56 86.4Z", "#ecdcbd") + aL("M36 72l4 4l-3 4", "#d9c8a8", 2)],
  seal: ["b", aP("M16 86L3 79L7 91Z", "#6f7b90") + aP("M14 85Q30 80 44 64Q50 40 62 28Q70 17 81 23Q91 32 85 45Q77 53 75 66Q71 87 50 89H18Q12 89 14 85Z", "#8d99ad") + aT("M22 87H50Q69 85 73.4 66Q75 56 80 50Q66 58 64 72Q56 84 22 87Z", "#cfd6e2") + aP("M52 66Q39 74 41 85Q52 81 59 72Z", "#6f7b90") + aEye(75, 32, 3) + aE(86, 37, 2.8, 2.2, aK, aN) + aL("M82 41L92 42M82 43L90 47", aK, 1.3) + aHi("M56 38Q60 30 66 26")],
  alligator: ["w", aP("M30 76h10v10h-12zM56 76h10v10h-12z", "#4c8a3c") + aP("M26 62l5-8l5 8zM38 61l5-8l5 8zM50 61l5-8l5 8z", "#4c8a3c", 'stroke-width="2.4"') + aP("M2 76Q22 58 50 60H66V80H30Q12 82 2 76Z", "#5fa84a") + aT("M8 77Q30 81.4 64.4 78.4V72Q36 76 8 77Z", "#d6eaa0") + aP("M62 80H92Q97 76 94 70H62Z", "#d6eaa0") + aP("M62 60Q70 50 79 57H93Q99 59 96 66H62Z", "#5fa84a") + aP("M70 66l3 4.4l3-4.4l3 4.4l3-4.4l3 4.4l3-4.4z", "#fff", 'stroke-width="1.6"') + aC(71, 54, 5.4, "#5fa84a") + aEye(71.6, 54, 2.6) + aDots([[90, 60]], 1, aK) + aHi("M18 68Q32 62 48 63")],
  kangaroo: ["o", aP("M32 72Q10 78 3 89Q22 89 38 81Z", "#c9905a") + aP("M63 21Q58 6 65 4Q70 11 70 20ZM71 20Q72 6 79 7Q80 14 77 23Z", "#c9905a", 'stroke-width="2.6"') + aP("M30 78Q24 54 44 40Q56 34 62 44Q67 60 56 78Q46 87 30 78Z", "#c9905a") + aE(50, 62, 9, 13, "#ecc591", aN) + aP("M54 42L62 23Q70 15 79 22L88 31Q88 37 79 37L68 39Z", "#c9905a") + aEye(75, 27, 2.6) + aE(87, 32.4, 2.4, 2, aK, aN) + aP("M58 51L72 57L70 62L56 58Z", "#c9905a", 'stroke-width="2.6"') + aP("M34 66Q52 58 57 74L53 82H71Q76 88.4 68 88.4H40Q32 80 34 66Z", "#b9773c")],
  man: ["p", aBust("#f1c79a", "#3f9be8", "", aHairShort("#5a3a1e") + aT("M44 68L50 78L56 68L60 70L50 84L40 70Z", "#fff"))],
  woman: ["p", aBust("#c98d5e", "#f77fb0", aP("M26 72Q18 28 50 16Q82 28 74 72Q66 76 62 60H38Q34 76 26 72Z", "#3a2a1a"), aP("M28 42Q28 20 50 20Q72 20 72 42Q60 30 44 32Q34 34 28 42Z", "#3a2a1a"))],
  child: ["p", aBust("#f1c79a", "#5fb04a", "", aP("M28 42Q22 16 46 17Q54 8 58 17Q78 18 72 42Q64 28 50 30Q36 28 28 42Z", "#e9a04b") + aL("M22 80H78M20 88H80", "#fff", 3))],
  grin: ["p", aBust("#e0a878", "#ffd21f", "", aHairShort("#3a2a1a"), aEye(42, 40, 3) + aEye(58, 40, 3) + aP("M38 49H62Q61 62 50 62Q39 62 38 49Z", "#fff", 'stroke-width="2.4"') + aL("M39 54H61", aK, 1.4))],
  think: ["p", aC(74, 22, 8, "#fff", 'stroke-width="2.4"') + aC(86, 10, 5.4, "#fff", 'stroke-width="2.4"') + aBust("#f1c79a", "#8f6fe0", "", aHairShort("#8a5226"), aC(42, 41, 3, aK, aN) + aC(58, 41, 3, aK, aN) + aDots([[43, 39.6], [59, 39.6]], 1.2, "#fff") + aL("M38 34Q42 31 46 33M54 32Q58 29 62 32", aK, 2.2) + aL("M45 54H55", aK, 2.4)) + aP("M56 72Q54 60 60 58Q66 58 66 64L72 62Q76 64 74 70Q72 80 60 80Z", "#f1c79a", 'stroke-width="2.6"')],
  sleep: ["n", aP("M8 62Q8 48 22 48H70Q84 48 84 62V74H8Z", "#fff") + aT("M10 70Q40 76 82 70V72.4H10Z", "#dfe6f0") + aP("M22 58Q22 38 44 38Q66 38 66 58Q66 74 44 74Q22 74 22 58Z", "#f1c79a") + aP("M23 54Q22 36 44 36Q62 36 65 50Q54 42 40 44Q30 46 23 54Z", "#8a5226") + aL("M33 58Q37 61 41 58M49 58Q53 61 57 58", aK, 2.4) + aL("M42 66Q45 68 48 66", aK, 2) + aP("M2 78Q40 62 98 74V100H2Z", "#8f6fe0") + aT("M2 90Q50 80 98 88V100H2Z", "#7352c8") + aDots([[20, 84], [44, 78], [68, 80], [86, 86]], 2.4, "#ffd84a"), 1],
  strong: ["p", aP("M12 78Q10 62 28 60Q40 60 46 66Q52 50 50 36Q46 21 59 17Q73 15 75 30Q75 40 70 44Q81 60 70 76Q56 90 30 88Q15 88 12 78Z", "#f1c79a") + aT("M18 84Q40 90 62 80Q74 70 72 54Q66 74 46 80Q28 84 18 84Z", "#e0a878") + aL("M47 67Q57 55 68 62", "#c98a5e", 2.6) + aL("M56 30Q60 26 64 29Q68 26 72 30", "#c98a5e", 2.2) + aHi("M22 68Q30 64 38 66", 3)],
  mouth: ["p", aBust("#f1c79a", "#22b0a8", "", aHairShort("#3a2a1a"), aEye(41, 37, 3) + aEye(59, 37, 3) + aP("M36 46Q50 42 64 46Q63 62 50 62Q37 62 36 46Z", "#b9382f", 'stroke-width="2.6"') + aT("M39 47.6Q50 45 61 47.6L60.6 50H39.4Z", "#fff") + aT("M43 58Q50 53 57 58Q54 60.6 50 60.6Q46 60.6 43 58Z", "#f2776a"))],
  hand: ["p", aP("M30 90Q22 74 24 58V34Q24 28 29 28Q34 28 34 34V50H36V22Q36 16 41 16Q46 16 46 22V48H48V18Q48 12 53 12Q58 12 58 18V48H60V24Q60 18 65 18Q70 18 70 24V58L76 48Q80 42 85 45Q88 48 84 56L72 80Q68 90 62 90Z", "#f1c79a") + aT("M36 88.4H61Q67 88 70.6 80L82.6 56Q76 72 66 78Q52 84 36 88.4Z", "#e0a878") + aL("M34 64Q46 58 58 64M38 74Q48 70 60 72", "#c98a5e", 2)],
  foot: ["p", aP("M30 12H52V48Q56 61 74 66Q93 71 93 80Q93 89 82 89H30Q19 89 21 74Q25 60 30 48Z", "#f1c79a") + aT("M28 87.4H82Q90 87 91.4 81Q80 84 60 84Q36 84 22.6 78Q22 87 28 87.4Z", "#e0a878") + aL("M90 76Q86 78 86 85M84 73Q80 76 80 85", "#c98a5e", 2) + aL("M32 46Q40 50 50 46", "#c98a5e", 2)],
  feet: ["b", aAt(aRot(aE(0, 0, 11, 17, "#c9a063") + aDots([[-8, -22], [-2, -25], [4, -24], [9, -20]], 3, "#c9a063"), -12, 0, 0), 34, 62, 1) + aAt(aRot(aE(0, 0, 11, 17, "#c9a063") + aDots([[-9, -20], [-4, -24], [2, -25], [8, -22]], 3, "#c9a063"), 12, 0, 0), 66, 46, 1), 1]
});
/* ---- food and plants ---- */
const aPlate = y => aE(50, y, 42, 8, "#fff") + aT(`M14 ${y + 2}Q50 ${y + 9} 86 ${y + 2}Q50 ${y + 5} 14 ${y + 2}Z`, "#dfe6f0");
const aSteam = (c) => aL("M38 26Q33 18 39 11M52 26Q47 18 53 11", c || "#b9c4d6", 2.6);
const aLeaf = (c, c2, vein) => aP("M16 82Q12 40 50 22Q84 12 88 12Q90 50 62 72Q40 90 16 82Z", c) + aT("M22 80Q44 84.4 61 70.6Q86 50 86.4 16Q80 50 56 66Q40 78 22 80Z", c2) + aL("M17 81Q50 50 86 14M40 58L36 42M40 58L58 60M56 42L52 28M56 42L72 44", vein, 2.4);
Object.assign(g1Art, {
  carrot: ["k", aRot(aP("M50 31Q38 10 46 7Q52 14 50 31ZM50 31Q55 7 63 10Q60 21 50 31ZM50 31Q31 22 34 13Q45 16 50 31Z", "#5fb04a", 'stroke-width="2.6"') + aP("M39 31Q50 26 61 31Q59 66 50 92Q41 66 39 31Z", "#f28a2e") + aT("M52 88Q58 66 59.4 33Q55 30 52 30Q54 60 50 86Z", "#d96a14") + aL("M43 44H51M45 58H53M46 71H51", "#c9601a", 2) + aHi("M44 34V50"), 38, 50, 50)],
  bread: ["k", aP("M22 32Q12 18 30 16H70Q88 18 78 32V84H22Z", "#d9974e") + aP("M29 32Q24 23 33 22.6H67Q76 23 71 32V77H29Z", "#f8e3b4", 'stroke-width="2.2"') + aDots([[40, 40], [58, 46], [46, 58], [60, 66], [38, 68]], 1.6, "#e9c98c") + aHi("M30 20H56", 2.6)],
  leaf: ["o", aLeaf("#6cc04a", "#4c9a3c", "#3f8a35")],
  leaves: ["o", aAt(aRot(aLeaf("#e8553f", "#b9382f", "#8f2a22"), -20, 50, 50), 2, 30, .5) + aAt(aRot(aLeaf("#f2b705", "#d99000", "#b87400"), 30, 50, 50), 44, 36, .52) + aAt(aRot(aLeaf("#f28a2e", "#c9601a", "#9a4a12"), 80, 50, 50), 22, 2, .5) + aAt(aRot(aLeaf("#c9702a", "#9a4f18", "#7a3f14"), -70, 50, 50), 50, 0, .4), 1],
  bean: ["k", [[34, 62, -24, 1], [66, 66, 30, .86], [52, 38, 8, .8]].map(([x, y, r, k]) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">` + aP("M-22 0Q-22 -15 0 -15Q22 -15 22 0Q22 13 9 13Q4 6 0 6Q-4 6 -9 13Q-22 13 -22 0Z", "#b5482a") + aT("M10 11.4Q20.4 11 20.4 0Q20 -8 12 -12Q16 0 10 11.4Z", "#8a3018") + aHi("M-15 -3Q-12 -10 -2 -10", 3) + "</g>").join("")],
  chrysalis: ["o", aP("M10 10H90Q92 15 90 19H10Q8 15 10 10Z", "#8a5a2b") + aL("M50 19V28", aK, 3) + aP("M50 26Q63 34 61 56Q59 78 50 88Q41 78 39 56Q37 34 50 26Z", "#8fd072") + aT("M51 86Q59.4 76 59.4 56Q60 42 56 34Q56 60 51 86Z", "#5fa84a") + aL("M41 44Q50 48 59 44M40 56Q50 60 60 56M42 68Q50 72 58 68", "#3f8a35", 2) + aHi("M44 36Q43 46 44 54"), 1],
  glass: ["k", aP("M30 20H70L64 88H36Z", "#eaf6ff") + aP("M32 36H68L63.4 86.4H36.6Z", "#fff", 'stroke-width="2"') + aHi("M38 26L40.6 80", 3) + aT("M58 84.6L62 40H65.6L61.6 84.6Z", "#dfe6f0")],
  cup: ["k", aSteam() + aL("M66 46Q85 46 83 60Q81 73 66 70", aK, 10) + aL("M66 46Q85 46 83 60Q81 73 66 70", "#e8433f", 4) + aP("M22 36H68V74Q68 87 55 87H35Q22 87 22 74Z", "#e8433f") + aT("M54 85.4Q66.4 85 66.4 74V40H60V72Q60 82 54 85.4Z", "#b9282a") + aE(45, 36, 23, 5.4, "#7a4a21") + aHi("M28 46V70", 3)],
  tea: ["k", aSteam() + aE(48, 82, 38, 7, "#fff") + aL("M74 50Q90 50 88 60Q86 70 72 68", aK, 8.4) + aL("M74 50Q90 50 88 60Q86 70 72 68", "#fff", 3) + aP("M20 44H76Q76 80 48 80Q20 80 20 44Z", "#fff") + aT("M50 78.4Q73 78 74.4 50Q68 72 50 78.4Z", "#dfe6f0") + aL("M22 54Q48 62 74 54", "#3f9be8", 2.6) + aE(48, 44, 28, 5.4, "#b9d97a")],
  cake: ["k", aPlate(84) + aP("M16 48H84V84H16Z", "#f6dfae") + aT("M70 49.6H82.4V82.4H70Z", "#e3c58a") + aL("M17 68H83", "#e8707a", 4) + aP("M13 44Q13 33 26 33H74Q87 33 87 44V52Q81 61 75 52Q69 61 63 52Q57 61 51 52Q45 61 39 52Q33 61 27 52Q20 61 13 52Z", "#f77fb0") + aHi("M22 38H60", 3) + aC(32, 28, 6.4, "#e8433f") + aC(50, 26, 6.4, "#e8433f") + aC(68, 28, 6.4, "#e8433f") + aT("M30 22l2-4l2 4zM48 20l2-4l2 4zM66 22l2-4l2 4z", "#5fb04a")],
  cupcake: ["k", aP("M30 56H70L64 88H36Z", "#3f9be8") + aL("M40 58L42 86M50 58V86M60 58L58 86", "#2a78c8", 2.4) + aP("M24 57Q21 44 34 42Q33 30 46 30Q50 17 59 28Q71 28 68 42Q81 44 76 57Z", "#f77fb0") + aL("M32 47Q50 54 68 46M40 36Q52 42 62 34", "#d9588f", 2.4) + aHi("M30 48Q32 44 36 44", 2.6) + aC(52, 19, 5.6, "#e8433f") + aDots([[40, 50], [56, 44], [64, 52], [48, 38]], 1.5, "#ffd21f")],
  pancake: ["k", aPlate(84) + aP("M16 70Q16 64 24 64H76Q84 64 84 70V76Q84 82 76 82H24Q16 82 16 76Z", "#e9b56a") + aP("M18 58Q18 52 26 52H74Q82 52 82 58V64Q82 70 74 70H26Q18 70 18 64Z", "#f0c27a") + aP("M16 46Q16 40 24 40H76Q84 40 84 46V52Q84 58 76 58H24Q16 58 16 52Z", "#e9b56a") + aP("M22 40Q50 30 78 40Q80 48 72 50Q70 60 64 56Q62 48 54 50Q48 62 42 50Q30 52 26 48Q20 46 22 40Z", "#a8602f") + aP("M42 32H58V41H42Z", "#ffe27a") + aHi("M26 38Q38 34 46 34", 2.4)],
  butter: ["k", aPlate(82) + aP("M18 54L32 42H84V64L70 76H18Z", "#ffe27a") + aT("M70 55.6L82.4 45V63.4L70 74Z", "#f0c030") + aL("M18 54H70L84 42M70 54V76", aK, 2.8) + aHi("M24 58H60", 3)],
  cheese: ["k", aP("M10 72L70 30Q92 40 90 58V80H10Z", "#ffd21f") + aP("M10 72L70 30Q92 40 90 58Z", "#ffe27a") + aC(34, 76, 0, "none") + aE(30, 74, 5, 4, "#e8a80f", 'stroke-width="2"') + aE(56, 70, 7, 5.4, "#e8a80f", 'stroke-width="2"') + aE(78, 70, 4.4, 3.6, "#e8a80f", 'stroke-width="2"') + aE(64, 46, 5, 3, "#f5c93a", 'stroke-width="2"')],
  pie: ["k", aSteam() + aP("M14 60H86L76 86H24Z", "#c3c8d1") + aT("M70 62H84L75 84.4H62Z", "#9aa1b0") + aP("M8 58Q50 22 92 58Q92 66 84 66H16Q8 66 8 58Z", "#e9b56a") + aL("M30 44L44 62M46 36L62 62M62 38L76 58M70 44L56 62M54 36L38 62M38 40L24 58", "#c9853a", 2.6) + aHi("M20 54Q32 40 46 36", 2.6)],
  cookie: ["k", aPlate(84) + aC(50, 52, 31, "#d9974e") + aT("M22 62Q50 92 78 62Q70 81.4 50 81.4Q30 81.4 22 62Z", "#b9742c") + aDots([[38, 40], [58, 36], [64, 56], [44, 60], [30, 54], [54, 72]], 4.4, "#5a3a1e") + aHi("M28 40Q34 28 46 25", 3)],
  grape: ["k", aP("M48 26Q48 16 54 10L58 13Q54 20 54 26Z", "#8a5a2b") + aP("M54 20Q66 8 80 16Q72 30 54 20Z", "#5fb04a") + [[34, 36], [50, 34], [66, 36], [42, 48], [58, 48], [34, 60], [50, 60], [66, 60], [42, 72], [58, 72], [50, 84]].map(([x, y]) => aC(x, y, 9, "#8f4fd0") + aC(x - 3, y - 3, 2, "#cf9aee", aN)).join("")],
  bowl: ["k", aP("M72 30L90 14L94 19L78 36Z", "#c3c8d1") + aE(50, 50, 38, 9, "#fff7e6") + aG(aDots([[34, 49], [46, 52], [58, 48], [66, 52], [50, 46]], 3.4, "#e9a04b"), 2) + aP("M12 50Q50 62 88 50Q88 86 50 86Q12 86 12 50Z", "#3f9be8") + aT("M52 84.4Q84 84 86.4 56Q80 78 52 84.4Z", "#2a78c8") + aL("M16 62Q50 74 84 62", "#fff", 3)],
  lettuce: ["k", aP("M14 60Q4 44 18 36Q18 18 38 22Q50 8 62 22Q82 18 82 36Q96 44 86 60Q88 80 66 82Q50 92 34 82Q12 80 14 60Z", "#8fd072") + aT("M20 62Q24 78 36 80Q50 88 64 80Q82 78 82 62Q72 72 62 70Q50 78 38 70Q28 72 20 62Z", "#5fb04a") + aL("M50 84Q48 56 50 30M50 62Q36 56 28 42M50 56Q64 52 72 40M50 72Q38 72 30 62M50 70Q62 70 72 60", "#4c9a3c", 2.4) + aHi("M24 40Q28 30 38 28", 3)],
  salad: ["k", aP("M12 46Q20 30 32 38Q40 24 52 34Q64 22 72 36Q84 32 88 48Z", "#7cc25f") + aC(36, 40, 7, "#e8433f") + aC(64, 40, 6, "#e8433f") + aP("M46 30L58 42L54 46L42 34Z", "#f28a2e", 'stroke-width="2.4"') + aP("M10 48H90Q90 86 50 86Q10 86 10 48Z", "#d9a76a") + aT("M52 84.4Q86 84 88.4 54Q82 78 52 84.4Z", "#b88d58") + aL("M18 60Q50 70 82 60", "#b88d58", 2.4) + aHi("M18 54Q20 66 28 74", 3)],
  banana: ["k", aP("M16 30Q20 70 58 82Q80 88 90 76Q62 72 42 52Q30 38 28 24Q20 20 16 30Z", "#ffd84a") + aT("M24 52Q36 76 60 80.6Q80 86 88.6 76.6Q60 80 40 62Q30 52 24 52Z", "#e8b020") + aT("M16.6 30Q18 22 27 24.6L26 30Z", "#7a4a21") + aT("M84 80L89.6 76.4L88 82Z", "#7a4a21") + aHi("M24 32Q28 50 42 64", 3)],
  tomato: ["k", aE(50, 58, 33, 28, "#e8433f") + aT("M20 68Q50 94 80 68Q72 84.4 50 84.4Q28 84.4 20 68Z", "#b9282a") + aHi("M26 50Q30 40 40 36", 4) + aStar(50, 33, 13, "#5fb04a") + aP("M48 32Q48 24 52 20L55 22Q52 27 52 32Z", "#3f8a35", 'stroke-width="2.4"')],
  strawberry: ["k", aP("M50 90Q14 64 22 38Q34 24 50 30Q66 24 78 38Q86 64 50 90Z", "#e8433f") + aT("M52 87Q80 66 76.6 42Q78 62 52 87Z", "#b9282a") + aDots([[36, 46], [50, 50], [64, 46], [42, 60], [58, 62], [50, 74], [32, 58], [68, 58]], 1.5, "#ffe27a") + aP("M28 34L40 20L50 31L60 20L72 34Q50 44 28 34Z", "#5fb04a") + aP("M48 26Q48 18 52 14L55 16Q52 21 52 26Z", "#3f8a35", 'stroke-width="2.4"') + aHi("M28 44Q30 38 36 36", 3)],
  potato: ["k", aP("M14 56Q14 34 38 32Q60 26 78 38Q92 50 84 68Q74 86 48 84Q18 82 14 56Z", "#c9a26a") + aT("M20 68Q30 82 48 82.4Q72 84 82.4 68Q70 78 50 78Q32 78 20 68Z", "#a8834c") + aDots([[36, 48], [60, 44], [70, 60], [46, 66], [28, 60]], 1.8, "#8a6a3c") + aHi("M24 46Q30 38 42 37", 3)],
  watermelon: ["k", aP("M6 38H94Q94 88 50 88Q6 88 6 38Z", "#5fb04a") + aP("M13 39.6H87Q87 81 50 81Q13 81 13 39.6Z", "#eaf7d8", aN) + aP("M18 39.6H82Q82 76 50 76Q18 76 18 39.6Z", "#f2556a", aN) + aG(aDots([[34, 50], [50, 48], [66, 50], [42, 62], [58, 62], [50, 70]], 1.8, aK), 0) + aHi("M24 44H50", 2.6)],
  avocado: ["k", aP("M50 10Q69 12 75 44Q81 88 50 90Q19 88 25 44Q31 12 50 10Z", "#4c8a3c") + aP("M50 17Q64 19 69 45Q74 83 50 84Q26 83 31 45Q36 19 50 17Z", "#dff2ae", aN) + aC(50, 60, 14, "#8a5226") + aHi("M44 54Q46 50 50 49", 3) + aT("M56 82Q71 78 68 50Q68 70 56 82Z", "#c4e08a")],
  wheat: ["f", ["-14", "0", "14"].map(r => aRot(aL("M50 90V34", "#c9902a", 3) + [34, 44, 54].map(y => aE(44, y, 5, 8, "#f2c44a", `transform="rotate(-24 44 ${y})"`) + aE(56, y, 5, 8, "#f2c44a", `transform="rotate(24 56 ${y})"`)).join("") + aE(50, 24, 5, 9, "#f2c44a") + aL("M50 15V6M46 30L40 18M54 30L60 18", "#c9902a", 1.6), +r, 50, 90)).join("")],
  seed: ["d", aP("M12 90Q24 66 50 66Q76 66 88 90Z", "#8a5a2b") + aE(50, 72, 14, 5, "#5a3a1e") + aT("M20 88Q30 74 44 72Q34 78 30 88Z", "#a87440") + aRot(aP("M50 20Q62 30 60 44Q56 54 50 56Q44 54 40 44Q38 30 50 20Z", "#e9c08a") + aT("M51 54Q58.4 50 58.4 42Q58 34 54 28Q56 42 51 54Z", "#c9975a") + aHi("M45 32Q44 38 45 44"), 18, 50, 40) + aL("M50 60V66M46 62L50 66L54 62", "#fff", 2.6), 1],
  straw: ["k", aP("M53 30L60 4L67 6L61 30Z", "#5fb04a") + aL("M56.6 22L63 23.6M58.6 14L65 15.6", "#fff", 2.4) + aP("M30 36H70L64 88H36Z", "#f77fb0") + aT("M58 86.4L62.4 40H68L62.6 86.4Z", "#d9588f") + aL("M33 52H67M35 68H65", "#fff", 3.4) + aP("M25 28H75Q78 32 75 36H25Q22 32 25 28Z", "#fff") + aHi("M38 42L40.6 80", 3)],
  can: ["k", aP("M26 26V78Q26 87 50 87Q74 87 74 78V26Z", "#c3c8d1") + aP("M26 40V68Q50 77 74 68V40Q50 49 26 40Z", "#e8433f") + aC(50, 58, 8, "#ffe27a", 'stroke-width="2.2"') + aT("M64 84Q72.4 82 72.4 78V30Q68 32 64 33Z", "#2b2350", .16) + aE(50, 26, 24, 7.4, "#e6e9ee") + aE(50, 26, 17, 4.4, "#d5d9e0", 'stroke-width="1.8"') + aHi("M32 36V76", 3)],
  pan: ["k", aP("M68 52H96Q99 56 96 60H68Z", "#8a5a2b") + aP("M10 52H74V62Q74 78 60 80H24Q10 78 10 62Z", "#3a3d46") + aE(42, 52, 32, 10, "#5d6270") + aE(42, 53, 25, 6.4, "#3a3d46", 'stroke-width="2"') + aHi("M16 62Q18 72 26 75", 3) + aHi("M24 50Q32 46 44 46", 2)],
  dish: ["k", aE(50, 62, 42, 24, "#fff") + aT("M12 70Q50 92 88 70Q80 84.4 50 84.4Q20 84.4 12 70Z", "#dfe6f0") + `<ellipse cx="50" cy="60" rx="34" ry="18" fill="none" stroke="#3f9be8" stroke-width="2.6"/>` + aE(50, 60, 24, 12, "#f4f7fa", 'stroke-width="2"') + aHi("M22 54Q30 44 44 41", 3)],
  spoon: ["k", aRot(aP("M46 42H54L53.4 88Q50 93 46.6 88Z", "#c3c8d1") + aE(50, 27, 14, 19, "#d5d9e0") + aE(50, 28, 8.4, 12.6, "#b9bfca", aN) + aHi("M43 20Q44 14 48 12", 3), 32, 50, 50)]
});
/* ---- things ---- */
Object.assign(g1Art, {
  sock: ["fl", aP("M36 14H62V52Q62 60 70 64L82 70Q93 76 89 85Q84 92 72 89L44 82Q34 78 36 66Z", "#3f9be8") + aT("M44 80.4L72 87.4Q82 90 87.6 84Q80 86 70 82L48 74Q40 74 37.6 68Q36 78 44 80.4Z", "#2a78c8") + aT("M37.6 50H60.4V54Q60 58 62 60H37.6Z", "#e8433f") + aT("M78 70L82 71.6Q91 76.6 88 84Q84 76 78 70Z", "#e8433f") + aP("M33 10H65V24H33Z", "#fff") + aL("M41 11V23M49 11V23M57 11V23", "#cfd6e2", 2)],
  tent: ["o", aL("M50 18V10", aK, 3) + aP("M50 10L62 14L50 18Z", "#e8433f", 'stroke-width="2.4"') + aP("M8 86L50 18L92 86Z", "#f28a2e") + aT("M50 21L89 84.4H70Z", "#c9601a") + aP("M50 40L32 86H68Z", "#5a3a1e") + aP("M50 40L32 86H42Z", "#ffd84a") + aHi("M46 28L20 72")],
  recycle: ["o", aP("M6 88L8 70H24L26 88Z", "#c3c8d1", 'stroke-width="2.6"') + aL("M9 78H25", "#e8433f", 4) + aP("M76 88V72L82 66H92V88Z", "#fff7e6", 'stroke-width="2.6"') + aL("M80 76H88M80 81H88", "#8fb4dc", 1.8) + aP("M24 26H76Q79 30 76 35H24Q21 30 24 26Z", "#2a78c8") + aP("M26 35H74L68 88H32Z", "#3f9be8") + aT("M60 86.4L65.4 36.6H72.4L66.6 86.4Z", "#2a78c8") + aL("M50 46L61 66H39Z", "#fff", 4) + aT("M50 41l6 7h-12zM66 68l-9 2l5-9zM34 68l4-9l5 9z", "#fff") + aHi("M33 42L36 80", 3)],
  three: ["i", aC(22, 70, 15, "#e8433f") + aC(50, 70, 15, "#ffd21f") + aC(78, 70, 15, "#3f9be8") + aHi("M13 66Q15 60 21 58M41 66Q43 60 49 58M69 66Q71 60 77 58", 3) + `<text x="50" y="44" text-anchor="middle" font-size="44" font-weight="800" fill="#8f6fe0" stroke="#2b2350" stroke-width="2.6" paint-order="stroke" font-family="inherit">3</text>`],
  wheel: ["r", aC(50, 52, 37, "#26262b") + `<circle cx="50" cy="52" r="31" fill="none" stroke="#56565f" stroke-width="5" stroke-dasharray="5 4"/>` + aC(50, 52, 23, "#c3c8d1") + aC(50, 52, 16, "#8d929c", 'stroke-width="2"') + range(0, 4).map(i => aRot(aC(50, 41, 2.6, "#26262b", aN), i * 72, 50, 52)).join("") + aC(50, 52, 5, "#3a3d46") + aHi("M34 38Q40 31 50 30", 3)],
  stop: ["r", aP("M46 60H54V90H46Z", "#8d929c") + aP("M36 12H64L84 32V60L64 80H36L16 60V32Z", "#e8433f") + `<path d="M38 17H62L79 34V58L62 75H38L21 58V34Z" fill="none" stroke="#fff" stroke-width="2.4"/><text x="50" y="54" text-anchor="middle" font-size="19" font-weight="800" fill="#fff" stroke="none" font-family="inherit">STOP</text>`],
  flag: ["o", aP("M26 12H32V88H26Z", "#c3c8d1") + aC(29, 10, 4, "#ffd21f") + aP("M32 16Q46 8 60 16Q74 24 88 16V48Q74 56 60 48Q46 40 32 48Z", "#e8433f") + aT("M33.6 40Q46 33 60 41Q74 49 86.4 42V46.6Q74 54 60 46.4Q46 38.4 33.6 46Z", "#b9282a") + aHi("M38 20Q48 15 58 20", 3) + aP("M18 88Q29 78 40 88Z", "#8a5a2b")],
  green: ["i", aSwatch("#3fae4a", "#2a8a3a")],
  black: ["i", aSwatch("#3a3d46", "#1d1f26")],
  brown: ["i", aSwatch("#9a6236", "#74451f")],
  street: ["o", aP("M38 44H62L94 100H6Z", "#8d94a2", 'stroke-width="2.6"') + aL("M50 48V55M50 62V71M50 79V92", "#fff6c2", 3) + aAt(aP("M22 50H78V88H22Z", "#ffe9b8") + aP("M12 53L50 19L88 53Z", "#e0564a") + aP("M44 64H58V88H44Z", "#c9702a"), 4, 30, .3) + aAt(aP("M22 50H78V88H22Z", "#cfe6fa") + aP("M12 53L50 19L88 53Z", "#3f9be8") + aP("M44 64H58V88H44Z", "#c9702a"), 66, 32, .3) + aL("M80 84V58", aK, 4) + aL("M80 84V58", "#8d929c", 1.6) + aC(80, 54, 5, "#ffe27a", 'stroke-width="2.2"') + aAt(aP("M42 88Q46 70 44 54H56Q54 70 58 88Z", "#9a6a3c") + aP("M22 50Q10 42 20 30Q20 14 38 16Q48 4 62 14Q80 12 80 30Q92 40 80 52Q70 62 56 56Q44 64 34 56Q26 56 22 50Z", "#5fb04a"), 2, 54, .32), 1],
  mailbox: ["o", aP("M46 56H54V88H46Z", "#9a6a3c") + aP("M64 24V6H78V15H69V24", "#e8433f") + aP("M18 36Q18 22 32 22H70Q84 22 84 36V58H18Z", "#3f9be8") + aT("M46 56.4H82.4V50H50Z", "#2a78c8") + aP("M18 36Q18 22 31 22Q44 22 44 36V58H18Z", "#2a78c8") + aP("M23 38H39V50H23Z", "#fff", 'stroke-width="2.2"') + aL("M23 38L31 45L39 38", aK, 1.8) + aHi("M48 27H72", 3)],
  mail: ["i", aP("M10 28H90V78H10Z", "#fff") + aT("M11.6 76.4H88.4V66L50 60L11.6 66Z", "#dfe6f0") + aL("M10 78L40 52M90 78L60 52", aK, 2.4) + aP("M10 28L50 58L90 28Z", "#f4f7fa") + aP("M70 34H82V46H70Z", "#e8433f", 'stroke-width="2"') + aC(50, 56, 5, "#e8433f", 'stroke-width="2"')],
  paint: ["i", aP("M50 14Q88 14 90 46Q90 62 74 60Q62 58 62 68Q64 88 44 88Q10 84 10 50Q12 16 50 14Z", "#e2b77c") + aT("M46 86.4Q62 86 60.4 68Q60 76 50 80Q30 82 16 64Q22 84 46 86.4Z", "#c9995c") + aE(72, 46, 6, 5, "#fdf0d6") + aC(30, 38, 7, "#e8433f") + aC(48, 28, 7, "#ffd21f") + aC(68, 28, 6, "#5fb04a") + aC(26, 58, 7, "#3f9be8") + aC(40, 72, 6.4, "#8f6fe0") + aHi("M26 36Q27 33 30 32.6M44 26Q45 23 48 22.6", 1.8)],
  soap: ["fl", aC(22, 40, 7, "#fff", 'stroke-width="2.2"') + aC(34, 30, 10, "#f2faff", 'stroke-width="2.2"') + aC(74, 34, 6, "#fff", 'stroke-width="2.2"') + aC(64, 24, 4, "#f2faff", 'stroke-width="2.2"') + aP("M10 76H90L84 88H16Z", "#8fd3fa") + aP("M18 52Q18 44 28 44H72Q82 44 82 52V68Q82 76 72 76H28Q18 76 18 68Z", "#f9b7d2") + aT("M26 74.4H72Q80.4 74 80.4 68V60Q78 70 68 70H24Q22 74 26 74.4Z", "#e88ab0") + aP("M34 54H66V64H34Z", "#f9b7d2", 'stroke="#e88ab0" stroke-width="2"') + aHi("M24 52Q26 48 32 48", 3)],
  moon: ["n", aC(50, 48, 42, "#fff6c2", aN + ' opacity=".14"') + aC(50, 48, 34, "#fff6c2", aN + ' opacity=".16"') + aP("M60 16A34 34 0 1 0 84 62A27 27 0 1 1 60 16Z", "#ffe27a") + aT("M26 44a3.4 3.4 0 1 0 6.8 0a3.4 3.4 0 1 0-6.8 0M33 64a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0-5.2 0M24 58a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0-3.6 0", "#f0c030") + aHi("M27 36Q32 26 42 21", 3), 1],
  star: ["n", aC(50, 50, 44, "#fff6c2", aN + ' opacity=".16"') + aStar(50, 50, 36, "#ffd21f") + aT("M50 62L28 80L36 54Z", "#f0a80f", .7) + aHi("M41 44L46 36", 3), 1],
  book: ["i", aP("M6 34H94V88H6Z", "#e8433f") + aP("M10 30Q30 22 50 30V82Q30 74 10 82Z", "#fffdf5") + aP("M90 30Q70 22 50 30V82Q70 74 90 82Z", "#fffdf5") + aT("M50 31.6V80Q56 76 60 75V30Q54 30 50 31.6Z", "#dfe6f0") + aL("M17 40Q30 36 43 40M17 50Q30 46 43 50M17 60Q30 56 43 60M66 56Q74 54 83 57M66 66Q74 64 83 67", "#8fb4dc", 2.2) + aP("M64 34Q74 30 84 34V48Q74 44 64 48Z", "#ffd84a", 'stroke-width="2"')],
  window: ["fl", aP("M18 12H82V80H18Z", "#fff") + aP("M24 18H47V43H24ZM53 18H76V43H53ZM24 49H47V74H24ZM53 49H76V74H53Z", aGl, 'stroke-width="2.4"') + aHi("M28 38L40 22M57 38L69 22M28 69L36 58", 2.4) + aP("M12 80H88Q90 84 88 88H12Q10 84 12 80Z", "#e2b77c")],
  bike: ["o", [26, 76].map(x => `<circle cx="${x}" cy="68" r="17" fill="none" stroke-width="5.6"/><circle cx="${x}" cy="68" r="17" fill="none" stroke="#8d929c" stroke-width="1.6"/>` + aL(`M${x - 12} 68H${x + 12}M${x} 56V80M${x - 8.5} 59.5L${x + 8.5} 76.5M${x + 8.5} 59.5L${x - 8.5} 76.5`, "#8d929c", 1.2)).join("") + aTube("M26 68L42 42H66L76 68M42 42L52 68H26M52 68L66 42", "#e8433f") + aTube("M40 38L44 46M66 42L64 30", "#8d929c", 2.6) + aP("M32 34H48Q50 38 46 39H34Q30 38 32 34Z", "#3a2f5a") + aL("M58 28H70", aK, 5) + aC(52, 68, 4, "#c3c8d1", 'stroke-width="2.2"') + aC(26, 68, 2.6, "#c3c8d1", 'stroke-width="1.8"') + aC(76, 68, 2.6, "#c3c8d1", 'stroke-width="1.8"')],
  snowman: ["snow", aL("M32 48L14 36M14 36L10 28M14 36L6 38M68 48L86 36M86 36L90 28M86 36L94 38", "#7a4a21", 3) + aC(50, 70, 20, "#fff") + aT("M32 76Q50 94 68 76Q62 88.4 50 88.4Q38 88.4 32 76Z", "#dfe8f3") + aC(50, 44, 14.6, "#fff") + aC(50, 23, 11, "#fff") + aP("M36 32Q50 40 64 32L65 38Q50 46 35 38Z", "#e8433f") + aP("M60 36L66 52L59 52L56 38Z", "#e8433f", 'stroke-width="2.6"') + aP("M38 14H62V17H38ZM42 2H58V14H42Z", "#3a3d46") + aDots([[46, 21], [54, 21]], 1.6, aK) + aP("M50 24L60 27L50 29Z", "#f28a2e", 'stroke-width="2"') + aDots([[50, 44], [50, 52], [50, 66]], 1.8, aK)],
  mitten: ["snow", aP("M30 46Q14 36 12 50Q13 62 30 64Z", "#3f9be8") + aP("M30 40Q30 12 50 12Q70 12 70 40V70H30Z", "#3f9be8") + aT("M58 68.4H68.4V40Q68 26 62 20Q64 40 58 68.4Z", "#2a78c8") + range(0, 2).map(i => aRot(aL("M50 30V50M46 33L50 36L54 33M46 47L50 44L54 47", "#fff", 2.2), i * 60, 50, 40)).join("") + aP("M26 68H74V88H26Z", "#fff") + aL("M34 70V86M42 70V86M50 70V86M58 70V86M66 70V86", "#cfd6e2", 2) + aHi("M36 30Q37 22 43 18", 3)],
  lamp: ["i", aE(50, 60, 40, 12, "#fff6c2", aN + ' opacity=".7"') + aP("M47 50H53V80H47Z", "#8d929c") + aP("M32 80Q32 74 40 74H60Q68 74 68 80V88H32Z", "#8f6fe0") + aP("M32 16H68L82 52H18Z", "#ffd84a") + aT("M60 17.6H67L79.6 50.4H68Z", "#f0b420") + aHi("M36 22L27 46", 3) + aL("M56 52V62", aK, 1.8) + aC(56, 64, 2, "#ffd21f", 'stroke-width="1.6"')],
  drum: ["fl", aP("M18 40V72Q18 86 50 86Q82 86 82 72V40Z", "#e8433f") + aT("M60 84.4Q80.4 82 80.4 72V46Q74 50 68 51Z", "#b9282a") + aL("M18 44L34 80L50 50L66 80L82 44", "#ffd21f", 3.4) + aL("M18 68Q18 82 50 82Q82 82 82 68", "#b9282a", 2.4) + aE(50, 38, 32, 11, "#fff6dc") + aE(50, 38, 25, 7.4, "#f3e2bd", aN) + aL("M30 8L50 34M74 10L56 36", aK, 7) + aL("M30 8L50 34M74 10L56 36", "#b5793c", 3.4) + aC(50, 35, 4, "#b5793c") + aC(56, 37, 4, "#b5793c")],
  shop: ["r", aP("M14 40H86V88H14Z", "#fff3c4") + aP("M10 24H90L94 42Q86 50 78 42Q70 50 62 42Q54 50 46 42Q38 50 30 42Q22 50 14 42Q10 46 6 42Z", "#e8433f") + aT("M24 25.6H36L34 42Q30 46 26 44L22 42ZM50 25.6H62L62 42Q58 46 54 46Q50 46 46 42ZM76 25.6H88L92 41Q88 45 84 45Q80 44 78 42Z", "#fff") + aP("M56 54H76V88H56Z", "#3f9be8") + aC(60, 72, 1.6, "#ffd21f", aN) + aP("M20 54H48V74H20Z", aGl) + aC(28, 68, 4, "#e8433f", 'stroke-width="2"') + aC(38, 68, 4, "#ffd21f", 'stroke-width="2"') + aHi("M24 62L32 56", 2) + aP("M30 10H70V24H30Z", "#8f6fe0") + aL("M40 17H60", "#fff", 3)],
  chop: ["o", aP("M14 62V84Q14 90 38 90Q62 90 62 84V62Z", "#b5793c") + aL("M24 70V84M34 72V86M46 72V86M54 70V84", "#8a5226", 2) + aE(38, 62, 24, 8, "#ecc591") + `<ellipse cx="38" cy="62" rx="14" ry="4.4" fill="none" stroke="#c9975a" stroke-width="1.6"/>` + aP("M40 58L84 10L90 16L46 64Z", "#9a6a3c") + aP("M34 52L50 36Q60 44 64 56L48 70Q46 58 34 52Z", "#c3c8d1") + aT("M36 52.4L41 47.4Q52 54 52 64L48.6 67.6Q46 58 36 52.4Z", "#f4f7fa") + aP("M70 78L88 72L90 80L74 86Z", "#ecc591", 'stroke-width="2.6"')],
  chat: ["p", aP("M8 16H58Q64 16 64 22V44Q64 50 58 50H30L18 62V50H14Q8 50 8 44V22Q8 16 14 16Z", "#fff") + aL("M18 28H54M18 38H44", "#8fb4dc", 3) + aP("M42 46H86Q92 46 92 52V72Q92 78 86 78H82V90L70 78H42Q36 78 36 72V52Q36 46 42 46Z", "#bfe6fb") + aL("M46 58H82M46 68H70", "#3f9be8", 3)],
  chess: ["i", aP("M18 76H82L92 92H8Z", "#fff7e6", 'stroke-width="2.6"') + aT("M26 77.4H42L38 90.6H18ZM58 77.4H74L82 90.6H62Z", "#5a3a1e") + aP("M30 74H70Q72 80 70 86H30Q28 80 30 74Z", "#4a3f5e") + aP("M42 40Q44 60 34 74H66Q56 60 58 40Z", "#5b4a76") + aP("M36 34H64Q66 38 64 42H36Q34 38 36 34Z", "#4a3f5e") + aC(50, 23, 12, "#5b4a76") + aHi("M43 20Q45 15 50 14M44 48Q44 60 40 68", 2.6), 1],
  math: ["i", aP("M10 16H90V74H10Z", "#3f7f5a", 'stroke="#9a6a3c" stroke-width="6"') + `<path d="M10 16H90V74H10Z" fill="none" stroke-width="1.6" transform="translate(50 45) scale(1.09 1.14) translate(-50 -45)"/><text x="50" y="53" text-anchor="middle" font-size="15" font-weight="800" fill="#fff" stroke="none" font-family="inherit">2 + 3 = 5</text>` + aP("M20 78H44V86H20Z", "#fff", 'stroke-width="2.2"') + aP("M60 80H80V86H60Z", "#f77fb0", 'stroke-width="2.2"'), 1],
  trash: ["r", aP("M42 18H58V27H42Z", "#737a88") + aP("M26 34H74L68 88H32Z", "#9aa1b0") + aT("M60 86.4L65.4 35.6H72.4L66.6 86.4Z", "#737a88") + aL("M40 44L42 80M50 44V80M60 44L58 80", "#737a88", 3) + aP("M22 26H78Q81 30 78 35H22Q19 30 22 26Z", "#737a88") + aHi("M32 42L35 80", 3)],
  string: ["i", aL("M68 60Q92 58 86 76Q82 88 94 92", aK, 6) + aL("M68 60Q92 58 86 76Q82 88 94 92", "#e8433f", 2.6) + aP("M32 24H68V76H32Z", "#e8433f") + aL("M32 34L68 30M32 44L68 40M32 54L68 50M32 64L68 60M32 72L68 69", "#b9282a", 2) + aP("M24 14H76Q79 19 76 24H24Q21 19 24 14ZM24 76H76Q79 81 76 86H24Q21 81 24 76Z", "#e2b77c") + aHi("M38 28V72", 3)],
  sponge: ["k", aC(20, 34, 7, "#fff", 'stroke-width="2.2"') + aC(32, 24, 9, "#f2faff", 'stroke-width="2.2"') + aC(80, 30, 6, "#fff", 'stroke-width="2.2"') + aP("M14 44Q14 38 20 38H80Q86 38 86 44V52H14Z", "#5fb04a") + aP("M14 52H86V80Q86 86 80 86H20Q14 86 14 80Z", "#ffd84a") + aT("M22 84.4H80Q84.4 84 84.4 80V70Q80 78 70 78H20Q16 84 22 84.4Z", "#e8b020") + aDots([[28, 62], [44, 70], [58, 60], [72, 72], [38, 78], [66, 80]], 2.6, "#e8b020") + aHi("M20 58H40", 3)],
  screw: ["i", aRot(aP("M42 30H58L52 90Z", "#aab0bc") + aL("M43 40L57 36M44.6 50L56 46M46 60L54.6 56M47.6 70L53 67", "#737a88", 2.4) + aP("M28 14Q50 6 72 14L66 30H34Z", "#d5d9e0") + aL("M40 18H60", aK, 3.4) + aHi("M34 16Q42 13 48 13", 2), 24, 50, 50)],
  spray: ["k", aL("M78 22L93 13M79 30H96M78 38L93 47", "#8fd3fa", 3) + aDots([[88, 24], [92, 36], [86, 42]], 1.6, "#8fd3fa") + aP("M66 26H76V34H66Z", "#b9282a") + aP("M34 22H66V38H52L44 48H38V38H34Z", "#e8433f") + aP("M40 38H60V48H40Z", "#c3c8d1") + aP("M30 48H66Q70 48 70 54V82Q70 88 64 88H32Q26 88 26 82V54Q26 48 30 48Z", "#3f9be8") + aT("M58 86.4H64Q68.4 86 68.4 82V56Q64 60 60 61Z", "#2a78c8") + aP("M33 58H61V76H33Z", "#fff", 'stroke-width="2"') + aDrop(47, 61, .9) + aHi("M31 54V80", 2.6)],
  coat: ["fl", aP("M34 14L50 22L66 14L90 36L80 50L72 42V88H28V42L20 50L10 36Z", "#e8433f") + aT("M60 86.4H70.4V42L78 48Q70 36 64 34Z", "#b9282a") + aP("M34 14L50 22L44 34Z", "#b9282a", 'stroke-width="2.6"') + aP("M66 14L50 22L56 34Z", "#b9282a", 'stroke-width="2.6"') + aL("M50 24V88", aK, 2.4) + aDots([[55, 44], [55, 58], [55, 72]], 2.2, "#ffd21f") + aL("M32 66H42M60 66H68", "#b9282a", 2.6) + aHi("M24 34L32 26", 3)],
  boot: ["rain", aP("M30 82H92Q94 86 92 90H30Q28 86 30 82Z", "#8a5a2b") + aP("M34 12H60V54Q62 62 78 66Q91 70 91 82H34Z", "#ffd21f") + aT("M36 80.4H89.4Q88 72 78 68Q70 76 50 76H36Z", "#e8a80f") + aP("M32 10H62V20H32Z", "#f5b921") + aHi("M40 24V60", 3.4)],
  cane: ["fl", aL("M62 86V32Q62 14 47 14Q34 14 34 30", aK, 10) + aL("M62 86V32Q62 14 47 14Q34 14 34 30", "#9a6a3c", 5.4) + aHi("M59 82V34", 1.6) + aP("M57 82H67V90H57Z", "#3a3d46")],
  plane: ["s", aP("M12 46L6 24H20L32 42Z", "#e8433f") + aP("M8 52Q10 42 30 42H72Q92 44 95 52Q92 61 72 61H30Q12 61 8 52Z", "#fff") + aT("M12 56Q30 59.4 72 59.4Q88 59 93 54Q80 56 60 56Z", "#dfe6f0") + aL("M12 51H80", "#e8433f", 2.6) + aP("M76 46Q86 47 90 51H76Z", aGl, 'stroke-width="2.2"') + aDots([[36, 47], [46, 47], [56, 47], [66, 47]], 2.2, aGl) + aP("M46 54L30 80H44L66 54Z", "#3f9be8") + aHi("M30 45H60", 2)],
  kit: ["i", aL("M36 40V30Q36 24 42 24H58Q64 24 64 30V40", aK, 8) + aL("M36 40V30Q36 24 42 24H58Q64 24 64 30V40", "#8d929c", 3) + aP("M12 40H88V54H12Z", "#b9282a") + aP("M14 54H86V86H14Z", "#e8433f") + aT("M72 55.6H84.4V84.4H72Z", "#b9282a") + aP("M43 48H57V60H43Z", "#ffd21f") + aHi("M20 60H40", 3)],
  pin: ["i", aRot(aP("M48 54H52L50 92Z", "#c3c8d1", 'stroke-width="2.4"') + aP("M30 46H70Q72 50 70 55H30Q28 50 30 46Z", "#b9282a") + aP("M40 24H60L57 46H43Z", "#e8433f") + aE(50, 22, 17, 7.4, "#e8433f") + aHi("M38 20Q42 17 48 17M45 30L46 44", 2.4), 28, 50, 50)],
  pine: ["o", aP("M45 76H55V88H45Z", "#9a6a3c") + aP("M50 40L84 78H16Z", "#3f8f5a") + aP("M50 24L77 58H23Z", "#3f8f5a") + aP("M50 6L70 36H30Z", "#3f8f5a") + aT("M50 9L37 34.4H46ZM50 28L30 56.4H42ZM50 45L24 76.4H38Z", "#63b57a") + aT("M58 34.4H67L60 24ZM64 56.4H74L66 46ZM70 76.4H80.6L72 66Z", "#2a6f44")],
  rod: ["w", aL("M82 12V64", aK, 1.6) + aTube("M12 88L82 12", "#9a6a3c", 3.4) + aC(30, 70, 7, "#c3c8d1") + aC(30, 70, 2.4, "#3a3d46", aN) + aC(82, 68, 7, "#fff") + aT("M75.6 68A6.4 6.4 0 0 0 88.4 68Z", "#e8433f") + aL("M4 84Q12 80 20 84M60 82Q70 78 80 82Q90 78 98 82", "#fff", 2.4), 1],
  rode: ["o", [26, 76].map(x => `<circle cx="${x}" cy="72" r="15" fill="none" stroke-width="5"/>` + aC(x, 72, 2.4, "#c3c8d1", 'stroke-width="1.8"')).join("") + aTube("M26 72L42 50H64L76 72M42 50L52 72H26M52 72L64 50", "#3f9be8", 3) + aTube("M64 50L62 40H70", "#8d929c", 2.4) + aTube("M44 46L52 60L50 72", "#3a66b0", 5) + aP("M38 24Q50 16 58 30L48 48L38 44Z", "#e8433f") + aTube("M52 32L64 40", "#f1c79a", 4) + aC(56, 18, 9, "#f1c79a") + aP("M46 17Q48 6 58 7Q66 9 66 17Z", "#ffd21f") + aEye(59, 19, 2)],
  cube: ["k", aP("M50 14L86 32L50 50L14 32Z", "#eefaff") + aP("M14 32L50 50V90L14 72Z", "#bfe6fb") + aP("M86 32L50 50V90L86 72Z", "#8fd0f5") + aHi("M20 42V68M26 30L48 20", 3) + aL("M58 60L78 50M58 70L70 64", "#bfe6fb", 2)],
  cut: ["i", aP("M8 20H92V52H8Z", "#fffdf5") + aL("M14 36H44", aK, 1.8) + `<path d="M50 36H88" fill="none" stroke-width="1.8" stroke-dasharray="4 4"/>` + aP("M50 62L28 12Q23 17 26 26L44 66Z", "#d5d9e0") + aP("M50 62L72 12Q77 17 74 26L56 66Z", "#eef2f6") + aTube("M46 64L60 74M54 64L40 74", "#e8433f", 3.4) + `<circle cx="34" cy="80" r="9" fill="none" stroke-width="9.4"/><circle cx="34" cy="80" r="9" fill="none" stroke="#e8433f" stroke-width="4.4"/><circle cx="66" cy="80" r="9" fill="none" stroke-width="9.4"/><circle cx="66" cy="80" r="9" fill="none" stroke="#e8433f" stroke-width="4.4"/>` + aC(50, 62, 3, "#8d929c", 'stroke-width="1.8"'), 1],
  dress: ["fl", aP("M38 12L44 22H56L62 12L71 20L62 36L82 88H18L38 36L29 20Z", "#8f6fe0") + aT("M64 86.4H79.6L61 38H56Q64 60 64 86.4Z", "#7352c8") + aP("M38 33H62V41H38Z", "#ffd21f") + aDots([[34, 56], [48, 62], [58, 52], [40, 74], [56, 76], [68, 70], [28, 80]], 2, "#fff") + aHi("M36 46L26 78", 3)],
  watch: ["i", aP("M38 6H62L60 30H40ZM40 70H60L62 94H38Z", "#3f9be8") + aL("M44 12H56M44 88H56", "#2a78c8", 2.4) + aP("M74 46H80V54H74Z", "#c3c8d1") + aC(50, 50, 25, "#c3c8d1") + aC(50, 50, 19, "#fff", 'stroke-width="2.2"') + aL("M50 50V38M50 50L59 55", aK, 3) + aDots([[50, 34.6], [65.4, 50], [50, 65.4], [34.6, 50]], 1.4, aK) + aHi("M32 42Q36 32 46 29", 2.4), 1],
  bow: ["p", aBoth(aP("M46 56L32 90L44 84L52 62Z", "#d9588f") + aP("M50 50Q30 24 12 32Q6 50 12 68Q30 76 50 50Z", "#f77fb0") + aT("M14 64Q30 72 46 54Q30 64 14 60Z", "#d9588f") + aL("M22 42Q32 46 40 50", "#d9588f", 2.4) + aHi("M16 40Q20 34 28 33", 3)) + aP("M42 42Q50 38 58 42V58Q50 62 42 58Z", "#f77fb0"), 1],
  sea: ["s", aP("M0 92Q4 42 42 30Q72 24 82 46Q86 60 73 61Q66 59 68 52Q60 44 50 52Q40 64 60 78Q80 86 100 80V100H0Z", "#3f9be8") + aT("M0 100V94Q30 84 56 90Q80 96 100 88V100Z", "#2a78c8") + aP("M42 30Q72 24 82 46Q86 60 73 61Q66 59 68 52Q76 48 70 40Q58 30 42 30Z", "#fff", 'stroke-width="2.6"') + aHi("M10 70Q14 50 30 40M22 82Q26 66 38 56", 3) + aDots([[88, 62], [92, 52], [80, 66]], 2, "#fff"), 1],
  speedboat: ["w", aP("M64 44H76V62H64Z", "#3a3d46") + aP("M38 46H58L66 62H34Z", aGl) + aP("M4 60H82Q94 60 97 54L88 80H18Z", "#fff") + aT("M12 72H91L88 78.4H18Z", "#e8433f") + aL("M8 66H92", "#3f9be8", 2.6) + aHi("M12 63H60", 1.8) + aL("M0 86Q8 82 16 86M82 86Q90 82 100 86", "#fff", 2.4) + aL("M2 76Q-2 70 4 66", "#fff", 2.4), 1],
  ball: ["o", aC(50, 56, 31, "#e8433f") + aP("M20 50Q50 34 80 50Q82 60 80 64Q50 46 20 64Q18 58 20 50Z", "#fff", 'stroke-width="2.4"') + aT("M24 70Q50 96 76 70Q68 85.4 50 85.4Q32 85.4 24 70Z", "#b9282a") + aHi("M30 40Q36 30 46 27", 3.4)],
  football: ["o", aRot(aP("M10 54Q30 26 50 26Q70 26 90 54Q70 82 50 82Q30 82 10 54Z", "#a8602f") + aT("M16 60Q32 80.4 50 80.4Q68 80.4 84 60Q68 72 50 72Q32 72 16 60Z", "#7f4520") + aL("M38 48H62M42 44V52M50 44V52M58 44V52", "#fff", 2.6) + aL("M24 40Q22 54 24 68M76 40Q78 54 76 68", "#fff", 3) + aHi("M28 40Q38 31 50 30", 3), -22, 50, 54)],
  bell: ["i", aC(50, 82, 6.4, "#e8a80f") + aC(50, 13, 5, "#e8a80f") + aP("M50 16Q72 18 74 46Q76 64 88 70Q90 76 86 78H14Q10 76 12 70Q24 64 26 46Q28 18 50 16Z", "#ffd21f") + aT("M60 76.4H85Q88 75 86.6 71Q74 66 72.4 46Q72 30 62 22Q68 50 60 76.4Z", "#e8a80f") + aL("M24 62Q50 68 76 62", "#e8a80f", 2.6) + aHi("M36 28Q32 40 32 54", 3.4), 1],
  key: ["i", aP("M44 44H90V56H82V66H75V56H68V63H61V56H44Z", "#ffd21f") + aC(30, 50, 18, "#ffd21f") + aC(30, 50, 7, "#d9a76a") + aT("M17 58A18 18 0 0 0 47 56Q40 64.4 30 64.4Q22 64 17 58Z", "#e8a80f") + aHi("M18 44Q20 36 28 34", 3), 1],
  clock: ["i", aL("M30 80L24 90M70 80L76 90", aK, 5) + aC(28, 22, 10, "#e8433f") + aC(72, 22, 10, "#e8433f") + aP("M46 8H54V16H46Z", "#8d929c") + aC(50, 54, 32, "#e8433f") + aT("M22 68A32 32 0 0 0 78 68Q70 84.4 50 84.4Q30 84.4 22 68Z", "#b9282a") + aC(50, 54, 24, "#fff") + aL("M50 54V38M50 54L61 60", aK, 3.4) + aDots([[50, 34], [70, 54], [50, 74], [30, 54]], 1.6, aK) + aHi("M24 44Q28 32 40 26", 3)],
  wateringcan: ["o", aTube("M62 46Q86 40 84 62Q82 76 64 74", "#2a78c8", 4.4) + aP("M34 58L12 38L17 33L36 48Z", "#3f9be8") + aP("M6 36L16 26L22 32L12 42Z", "#2a78c8") + aP("M30 44H68V88H30Z", "#3f9be8") + aT("M58 86.4H66.4V45.6H60Z", "#2a78c8") + aP("M27 38H71V46H27Z", "#2a78c8") + aHi("M36 52V80", 3) + aDrop(6, 48, .8) + aDrop(14, 58, .8) + aDrop(4, 64, .7) + aPetals(49, 66, 5, 4, 5.4, 6, "#fff") + aC(49, 66, 3, "#ffd21f", 'stroke-width="1.8"')],
  up: ["s", aP("M50 8L84 46H64V90H36V46H16Z", "#5fb04a") + aT("M52 88.4H62.4V46H52Z", "#3f8f3c") + aT("M54 14L80.6 44.4H66Z", "#3f8f3c") + aHi("M46 18L26 40M41 50V84", 3)],
  pencil: ["i", aRot(aP("M40 34H60V80L50 96L40 80Z", "#f4d9b0") + aP("M46.4 90L50 96L53.6 90Z", aK) + aP("M40 12H60V80H40Z", "#f2b705") + aL("M46.6 22V78M53.4 22V78", "#c48a00", 2) + aP("M40 12H60V22H40Z", "#c9ced6") + aP("M40 12Q40 2 50 2Q60 2 60 12Z", "#f08a8a") + aHi("M43.4 26V74", 1.8), 40, 50, 50)],
  umbrella: ["rain", aTube("M50 46V80Q50 91 42 91Q35 91 35 84", "#9a6a3c", 3.6) + aL("M50 14V8", aK, 3.4) + aP("M6 52Q8 16 50 13Q92 16 94 52Q83 43 72 52Q61 43 50 52Q39 43 28 52Q17 43 6 52Z", "#8f6fe0") + aT("M72 50Q72 28 50 14.6Q88 18 92.4 49Q82 42 72 50Z", "#7352c8") + aL("M50 14Q30 28 28 50M50 14Q70 28 72 50M50 14V50", "#5a3aa8", 2) + aHi("M16 38Q22 24 36 19", 3)],
  helicopter: ["s", aL("M30 76H70M38 68V76M60 68V76", aK, 3.4) + aP("M26 46H6V38H2V58H6V54H28Z", "#e8433f") + aC(4, 48, 0, "none") + aP("M20 50Q20 32 44 32H58Q78 34 80 54Q78 69 58 69H38Q20 67 20 50Z", "#e8433f") + aT("M24 58Q40 67.4 58 67.4Q76 67 78.4 56Q70 64 54 63Q36 63 24 58Z", "#b9282a") + aP("M52 38H62Q73 40 75 54H52Z", aGl) + aHi("M56 50L62 42", 2) + aL("M46 32V24", aK, 4) + aP("M8 20H88Q91 23 88 26H8Q5 23 8 20Z", "#3a3d46") + aL("M26 52H44", "#fff", 3)],
  toothbrush: ["fl", aRot(aP("M44 30H56V84Q56 92 50 92Q44 92 44 84Z", "#3f9be8") + aT("M52 90Q54.4 88 54.4 84V32H52Z", "#2a78c8") + aP("M41 8H59V30H41Z", "#fff") + aL("M41 14H59M41 20H59M41 26H59", "#cfd6e2", 1.8) + aP("M42 6Q46 0 52 4Q58 2 58 8Q54 12 48 10Q44 10 42 6Z", "#8fd3fa", 'stroke-width="2.2"') + aHi("M47 36V80", 2), 40, 50, 50)],
  suncloud: ["s", aSun(60, 36, 17) + aAt(aP("M18 62Q4 60 8 46Q10 34 24 36Q28 18 46 20Q60 12 70 26Q88 22 92 40Q100 54 84 62Z", "#fff") + aT("M16 59Q50 64 86 59Q92 54 92 48Q72 56 50 54Q30 56 10 50Q10 56 16 59Z", "#dfe8f3"), 4, 30, .7)],
  crane: ["d", aP("M40 28H52V88H40Z", "#f2b705") + aL("M40 40L52 52L40 64L52 76L40 88M52 40L40 52L52 64L40 76", "#c48a00", 2) + aP("M32 84H60V90H32Z", "#8d929c") + aP("M8 20H94V28H8Z", "#f2b705") + aL("M14 20L20 28L26 20L32 28M58 20L64 28L70 20L76 28L82 20L88 28", "#c48a00", 2) + aP("M46 20L60 6H46Z", "#f2b705", 'stroke-width="2.6"') + aP("M8 28H24V40H8Z", "#8d929c") + aP("M40 28H56V42H40Z", "#ee8420") + aP("M44 31H53V38H44Z", aGl, 'stroke-width="2"') + aL("M80 28V52", aK, 1.8) + aL("M76 56Q80 50 84 56", aK, 2) + aP("M62 56H98V63H62Z", "#e8433f", 'stroke-width="2.6"')],
  slide: ["o", aL("M22 34V88M36 34V88M22 46H36M22 58H36M22 70H36M22 82H36", aK, 7) + aL("M22 34V88M36 34V88M22 46H36M22 58H36M22 70H36M22 82H36", "#3f9be8", 3) + aP("M16 26H44V36H16Z", "#ffd21f") + aTube("M18 26V14H42V26", "#ffd21f", 3) + aP("M40 28Q62 30 72 62Q78 80 94 80V88H80Q66 88 60 68Q52 44 40 40Z", "#e8433f") + aT("M42 38.4Q56 44 62 66Q68 86.4 80 86.4H92.4V84H82Q70 84 64 66Q58 46 42 36Z", "#b9282a") + aHi("M48 32Q62 38 70 58", 2.6)],
  bridge: ["w", aL("M0 40Q14 44 26 18M26 18Q50 62 74 18M74 18Q86 44 100 40", aK, 5) + aL("M0 40Q14 44 26 18M26 18Q50 62 74 18M74 18Q86 44 100 40", "#e8433f", 2) + aL("M36 34V58M44 40V58M56 40V58M64 34V58M14 38V58M86 38V58", "#b9282a", 1.6) + aP("M22 14H30V84H22ZM70 14H78V84H70Z", "#e8433f") + aT("M27 15.6H28.4V82.4H27ZM75 15.6H76.4V82.4H75Z", "#b9282a") + aP("M0 56H100V64H0Z", "#c3c8d1") + aL("M0 60H100", "#8d929c", 1.6) + aAt(aP("M6 60H94L84 84H18Z", "#fff") + aP("M30 44H70V60H30Z", "#3f9be8"), 38, 66, .24), 1]
});
g1Art.rooster = ["f", aP("M22 60Q-2 52 6 22Q18 32 30 44Z", "#2f8f6a") + aP("M24 56Q8 36 20 14Q28 30 34 44Z", "#2a5fa8") + aP("M28 54Q20 34 32 20Q38 34 40 46Z", "#e8433f") + g1Art.hen[1].replace("M62 26Q60 15 66 19Q68 10 72 18Q78 13 78 26Z", "M60 27Q56 12 64 17Q66 5 72 15Q80 8 80 27Z")];
g1Art.muddydog = ["d", g1Art.dog[1] + aT("M28 70Q24 62 32 62Q38 56 42 64Q48 68 40 72Q32 76 28 70ZM54 82Q52 76 58 76Q64 78 62 84Q56 88 54 82ZM60 50Q58 44 64 46Q68 50 64 54Q60 54 60 50Z", "#7a4a21") + aDots([[20, 80], [46, 80], [72, 70], [80, 52]], 2.2, "#7a4a21")];
g1Art.cleandog = ["o", g1Art.dog[1] + aSpark(22, 26, 9, "#fff") + aSpark(44, 18, 6, "#fff") + aSpark(92, 62, 7, "#fff") + aSpark(10, 62, 5, "#fff")];
g1Art.falltree = ["o", g1Art.tree[1].replace(/#5fb04a/g, "#f28a2e").replace(/#8fd072/g, "#ffc44a").replace(/#3f8f3c/g, "#c9501a")];

/* ================= small illustrated scenes for the stories and fact pages =================
   Each one is built from the picture library, standing in a background, with a few props. */
const aU = (key, x, y, s, flip, air) => (air ? "" : `<ellipse cx="${x}" cy="${y + .6}" rx="${30 * s}" ry="${4.4 * s}" fill="#2b2350" opacity=".2"/>`) + `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s}) translate(-50 -88)">${aG(g1Art[key][1], Math.min(6.4, 3.2 * (.55 + .45 / s)))}</g>`;
const aS = body => aG(body, 2.4);
const aFenceBg = '<path d="M0 63H100M0 57H100" stroke="#f3e2bd" stroke-width="2"/><path d="M6 53V67M22 53V66M38 53V66M54 53V66M70 53V66M86 53V67" stroke="#f3e2bd" stroke-width="3" stroke-linecap="round"/>';
const aPickets = (x0, x1, y) => range(0, Math.floor((x1 - x0) / 8)).map(i => aP(`M${x0 + i * 8} ${y}V${y - 20}l3-4l3 4V${y}Z`, "#f7f3e8")).join("") + aL(`M${x0 - 1} ${y - 6}H${x1 + 5}M${x0 - 1} ${y - 15}H${x1 + 5}`, aK, 1.6);
const aReeds = (x, y) => aS(aL(`M${x} ${y}V${y - 26}M${x + 6} ${y}V${y - 19}M${x - 4} ${y}Q${x - 8} ${y - 10} ${x - 10} ${y - 16}`, "#3f8a35", 2.2) + aE(x, y - 28, 2.6, 6, "#8a5226") + aE(x + 6, y - 21, 2.2, 5, "#8a5226"));
const aSoil = y => aS(aP(`M-4 ${y}Q50 ${y - 6} 104 ${y}V104H-4Z`, "#8a5a2b")) + `<path d="M6 ${y + 8}Q30 ${y + 3} 54 ${y + 7}M40 ${y + 16}Q66 ${y + 11} 96 ${y + 15}M4 ${y + 22}Q20 ${y + 19} 34 ${y + 22}" stroke="#a87440" stroke-width="1.6" fill="none" stroke-linecap="round"/>` + aDots([[16, y + 14], [62, y + 6], [84, y + 22], [48, y + 24]], 1.3, "#6b4420");
const aBeanPlant = (x, y) => aL(`M${x} ${y}V${y - 42}`, "#c9975a", 2.6) + aL(`M${x} ${y}Q${x - 6} ${y - 10} ${x} ${y - 19}Q${x + 6} ${y - 28} ${x} ${y - 38}`, "#3f8a35", 2.2) + aP(`M${x} ${y - 12}q-9-5-12 2q6 6 12-2z`, "#6cc04a") + aP(`M${x} ${y - 23}q9-6 13 1q-6 6-13-1z`, "#8fd072") + aP(`M${x} ${y - 33}q-8-6-12 0q5 6 12 0z`, "#6cc04a") + aP(`M${x + 3} ${y - 16}q5 2 4 10q-4-3-4-10z`, "#5fb04a") + aP(`M${x - 3} ${y - 27}q-5 2-4 10q4-3 4-10z`, "#5fb04a");
const aBasket = (x, y, top) => `<ellipse cx="${x + 26}" cy="${y + 27}" rx="27" ry="3.6" fill="#2b2350" opacity=".2"/>` + aS(aL(`M${x + 6} ${y}Q${x + 26} ${y - 30} ${x + 46} ${y}`, aK, 6) + aL(`M${x + 6} ${y}Q${x + 26} ${y - 30} ${x + 46} ${y}`, "#b5793c", 2.6) + top + aP(`M${x} ${y}H${x + 52}L${x + 46} ${y + 26}H${x + 6}Z`, "#d9a25c") + aT(`M${x + 38} ${y + 24.6}H${x + 44.8}L${x + 50} ${y + 1.4}H${x + 42}Z`, "#b5793c") + aL(`M${x + 2} ${y + 8}H${x + 50}M${x + 4} ${y + 17}H${x + 48}M${x + 13} ${y + 1}L${x + 16} ${y + 25}M${x + 26} ${y + 1}V${y + 25}M${x + 39} ${y + 1}L${x + 36} ${y + 25}`, "#a8703a", 1.6) + aP(`M${x - 2} ${y - 2}H${x + 54}V${y + 3}H${x - 2}Z`, "#b5793c"));
const aBin = (x, y, s, c, d) => `<g transform="translate(${x} ${y}) scale(${s}) translate(-50 -88)">` + aG(aP("M24 26H76Q79 30 76 35H24Q21 30 24 26Z", d) + aP("M26 35H74L68 88H32Z", c) + aT("M60 86.4L65.4 36.6H72.4L66.6 86.4Z", d) + aL("M50 46L61 66H39Z", "#fff", 4) + aT("M50 41l6 7h-12zM66 68l-9 2l5-9zM34 68l4-9l5 9z", "#fff") + aHi("M33 42L36 80", 3), 4.6) + "</g>";
const aGround = (y, c, c2) => `<rect y="${y}" width="100" height="${100 - y}" fill="${c}"/><rect y="${y}" width="100" height="1.6" fill="${c2}"/>`;
const aCutaway = sun => aSky("cut", "#7cc4f2", "#e6f6ff") + aCloud(74, 14, .5) + (sun ? aG(aSun(16, 16, 8), 1.8) : "") + '<rect y="44" width="100" height="56" fill="#8a5a2b"/><path d="M0 44Q25 40 50 44Q75 40 100 44V50H0Z" fill="#7cc25f"/><path d="M0 76Q50 70 100 76V100H0Z" fill="#74491f"/>' + aDots([[8, 60], [30, 70], [64, 58], [90, 68], [46, 90], [18, 86], [80, 88]], 1.4, "#5a3a1e") + aDots([[20, 54], [72, 80], [94, 54]], 1.1, "#b58a55");
const aSeedling = (x, k) => aS((k > 0 ? aL(`M${x} 62Q${x - 2} 72 ${x + 1} ${k > 1 ? 88 : 76}` + (k > 1 ? `M${x} 72Q${x - 8} 76 ${x - 10} 84M${x} 78Q${x + 7} 82 ${x + 9} 90` : ""), "#fff7e6", 2.2) : "") + (k > 1 ? aP(`M${x - 1.6} 58Q${x - 3} 44 ${x} 30L${x + 3} 30Q${x + 1} 44 ${x + 2} 58Z`, "#5fb04a") + aP(`M${x} 33Q${x - 14} 32 ${x - 17} 19Q${x - 3} 18 ${x + 1} 31Z`, "#6cc04a") + aP(`M${x + 2} 32Q${x + 5} 17 ${x + 19} 17Q${x + 19} 30 ${x + 2} 33Z`, "#8fd072") : "") + aE(x, 60, 6.4, 4.6, "#e9c08a", `transform="rotate(-18 ${x} 60)"`) + aHi(`M${x - 3} 58Q${x - 1} 56.6 ${x + 1} 57`, 1.4));
const g1Scenes = {
  pup_yard: () => g1Bg.o + aFenceBg + aS(aE(80, 89, 15, 4.4, "#4a2f16") + aC(80, 86, 5.4, "#e8433f") + aHi("M77 84Q78 82.4 80 82", 1.4) + aP("M66 91Q64 84 71 86L74 91ZM90 91Q94 80 100 88V92Z", "#8a5a2b")) + aDots([[64, 70], [70, 62], [60, 78], [74, 74]], 1.5, "#8a5a2b") + aU("dog", 34, 90, .64),
  pup_ball: () => g1Bg.o + aU("house", 22, 70, .4) + aU("dog", 48, 91, .76) + aU("ball", 88, 93, .2),
  pup_bowl: () => g1Bg.fl + '<ellipse cx="50" cy="91" rx="46" ry="7.4" fill="#f7b7b0"/><ellipse cx="50" cy="91" rx="38" ry="5" fill="#fbd3cc"/>' + aS(aP("M62 72H98L93 90H67Z", "#3f9be8") + aT("M88 88.6H92L96.4 73.4H91Z", "#2a78c8") + aE(80, 72, 18, 4.6, "#bfe6fb") + aP("M73 72A7 7 0 0 1 87 72Z", "#e8433f") + aL("M68 80H90", "#fff", 2)) + aDots([[60, 66], [96, 62]], 1.4, "#8fd3fa") + aU("dog", 32, 91, .6),
  pup_mitten: () => g1Bg.fl + '<ellipse cx="50" cy="91" rx="46" ry="7.4" fill="#c9b8f0"/><ellipse cx="50" cy="91" rx="38" ry="5" fill="#dfd3f8"/>' + aU("dog", 42, 91, .74) + `<g transform="translate(66 50) scale(.24) rotate(160 50 50)">${aG(g1Art.mitten[1], 6)}</g>`,
  socks_basket: () => g1Bg.fl + aBasket(46, 62, aP("M56 62V46Q56 42 61 42Q66 42 66 46V62ZM72 62V50Q72 46 77 46Q82 46 82 50V62ZM84 62L88 50Q90 46 94 48Q97 50 96 54L94 62Z", "#e8433f") + aT("M57.2 47H64.8V51H57.2Z", "#fff") + aP("M72 62V50Q72 46 77 46Q82 46 82 50V62Z", "#ffd21f")) + aU("dog", 28, 91, .56) + `<g transform="translate(40 44) scale(.2) rotate(30 50 50)">${aG(g1Art.sock[1], 6)}</g>`,
  garden_beans: () => g1Bg.o + aFenceBg + aSoil(76) + aS([18, 42, 66, 90].map(x => aBeanPlant(x, 80)).join("")) + aU("wateringcan", 80, 98, .3, 1),
  garden_worm: () => g1Bg.o + aFenceBg + aSoil(74) + aU("sprout", 20, 82, .36) + aU("sprout", 50, 80, .42) + aU("sprout", 80, 82, .36) + aU("worm", 38, 99, .34, 0, 1) + aU("wateringcan", 86, 99, .26, 1),
  carrots_cut: () => aCutaway(1) + aS([[22, 30], [50, 36], [78, 28]].map(([x, h]) => aP(`M${x} 46Q${x - 8} 28 ${x - 3} 24Q${x + 1} 30 ${x} 46ZM${x} 46Q${x + 3} 22 ${x + 9} 26Q${x + 7} 36 ${x} 46ZM${x} 46Q${x - 14} 38 ${x - 12} 30Q${x - 4} 34 ${x} 46Z`, "#5fb04a") + aP(`M${x - 8} 47Q${x} 43 ${x + 8} 47Q${x + 6} ${47 + h * .7} ${x} ${48 + h}Q${x - 6} ${47 + h * .7} ${x - 8} 47Z`, "#f28a2e") + aL(`M${x - 4} 56H${x + 2}M${x - 3} 64H${x + 3}`, "#c9601a", 1.6) + aHi(`M${x - 4} 50V${50 + h * .4}`, 1.6)).join("")),
  fire_station: () => aSky("fs", "#7cc4f2", "#e6f6ff") + aCloud(20, 10, .4) + aGround(72, "#c3c8d1", "#aab0bc") + aS(aP("M4 20H96V72H4Z", "#d9614a") + aL("M4 30H22M78 30H96M4 40H22M78 40H96M4 50H22M78 50H96M4 60H22M78 60H96M12 20V30M14 40V50M86 30V40M88 50V60", "#b9482c", 1.4) + aP("M0 14H100V22H0Z", "#8d929c") + aP("M22 32H78V72H22Z", "#3a3d46") + aT("M24 34H76V40H24Z", "#56565f") + aP("M34 22H66V31H34Z", "#fff7e6") + aL("M40 26.6H60", "#e8433f", 2.6)) + `<g transform="translate(80 15) scale(.14)">${aG(g1Art.bell[1], 20)}</g>` + aRig("fire", 12, 44, 76),
  fire_school: () => aSky("fsc", "#7cc4f2", "#e6f6ff") + aCloud(18, 12, .44) + aCloud(84, 20, .36) + aGround(72, "#c3c8d1", "#aab0bc") + aS(aP("M42 8H58V26H42Z", "#ffe9b8") + aP("M38 4H62L58 10H42Z", "#e0564a") + aC(50, 17, 3.6, "#ffd21f") + aP("M8 30H92V72H8Z", "#ffe9b8") + aP("M4 23H96V32H4Z", "#e0564a") + aP("M43 50H57V72H43Z", "#3f9be8") + aP("M14 40H26V52H14ZM30 40H38V52H30ZM62 40H70V52H62ZM74 40H86V52H74Z", aGl) + aL("M92 30V6", aK, 1.8) + aP("M92 6L82 9.4L92 13Z", "#e8433f")) + aRig("fire", 16, 47, 74),
  fire_road: () => g1Bg.r + aRig("fire", 3, 35, 94),
  fire_tools: () => g1Bg.r + aS(aL("M12 80Q20 96 34 88", aK, 5) + aL("M12 80Q20 96 34 88", "#f3e2bd", 2.4)) + aRig("fire", 16, 36, 84) + '<ellipse cx="11" cy="89" rx="8" ry="1.8" fill="#2b2350" opacity=".2"/>' + aS(aP("M6 72H16V88H6Z", "#ffd21f") + aP("M4 68H18V73H4ZM3 86H19V90H3Z", "#e8a80f") + aP("M8 62Q11 58 14 62V68H8Z", "#ffd21f") + aP("M16 76H20V82H16Z", "#e8a80f") + aHi("M8.6 75V85", 1.4)),
  cat_tree: () => g1Bg.o + aU("tree", 24, 91, 1) + aU("cat", 26, 44, .27, 0, 1) + aS(aL("M52 74L36 34M60 74L44 34", aK, 3.6) + aL("M52 74L36 34M60 74L44 34M50 66H57M47 58H54M44 50H51M41 42H48", "#d5d9e0", 1.6)) + aRig("fire", 42, 60, 58),
  rainy_boots: () => g1Bg.rain + aS(aPickets(2, 30, 76) + aP("M38 78V50H43V78Z", "#e2b77c") + aPickets(46, 62, 74)) + '<ellipse cx="58" cy="92" rx="34" ry="6" fill="#8fb9e6"/><path d="M36 91h14M70 94h12" stroke="#fff" stroke-opacity=".7" stroke-width="1.4" stroke-linecap="round"/>' + aU("boot", 48, 92, .4, 0, 1) + aU("boot", 70, 93, .4, 0, 1) + aS(aDrop(30, 74, .7, "#8fd3fa") + aDrop(90, 72, .7, "#8fd3fa") + aDrop(82, 60, .6, "#8fd3fa")),
  rain_bike: () => g1Bg.rain + '<circle cx="84" cy="16" r="20" fill="#fff6c2" opacity=".5"/>' + aG(aSun(84, 16, 8), 1.8) + aU("bike", 44, 91, .72) + '<ellipse cx="84" cy="90" rx="11" ry="2" fill="#2b2350" opacity=".2"/>' + aS(aP("M73 89Q73 76 84 76Q95 76 95 89Z", "#e8433f") + aL("M78 79Q77 84 78 88M84 77V88M90 79Q91 84 90 88", "#fff", 1.6) + aP("M72 88H96V91H72Z", "#b9282a")),
  digger_dump: () => g1Bg.d + aRig("digger", -3, 27, 66) + aRig("dump", 47, 52, 54),
  digger_big: () => g1Bg.d + aS(aP("M70 90Q80 70 92 84Q98 88 100 92Z", "#8a5a2b")) + aRig("digger", 1, 26, 96),
  building_site: () => g1Bg.d + aU("crane", 34, 91, .84) + aRig("mixer", 46, 57, 54),
  road_roller: () => aSky("rr", "#7cc4f2", "#e6f6ff") + aCloud(22, 14, .5) + '<path d="M0 58Q30 44 60 54Q80 46 100 54V72H0Z" fill="#a9dc8c"/><rect y="70" width="100" height="30" fill="#c9a26a"/><path d="M0 76H100V100H0Z" fill="#3a3d46"/><path d="M0 76H100V78H0Z" fill="#26262b"/><path d="M4 95h12M26 95h12" stroke="#56565f" stroke-width="1.6"/>' + aRig("roller", 20, 37, 70) + aS([[6, 90], [92, 92]].map(([x, y]) => aP(`M${x - 5} ${y}L${x - 1.6} ${y - 14}H${x + 1.6}L${x + 5} ${y}Z`, "#f28a2e") + aL(`M${x - 3} ${y - 6}H${x + 3}`, "#fff", 2) + aP(`M${x - 7} ${y}H${x + 7}V${y + 2.4}H${x - 7}Z`, "#f28a2e")).join("")),
  farm_hens: () => g1Bg.f + aS(aP("M80 66H98L95 84H83Z", "#3f9be8") + aE(89, 66, 9, 2.6, "#ffd21f") + aL("M80 66Q89 54 98 66", aK, 1.8)) + aG(aDots([[44, 90], [50, 94], [56, 88], [40, 96], [60, 95], [52, 84], [66, 90]], 1.3, "#ffd21f"), 1) + aU("hen", 24, 88, .5) + aU("hen", 70, 97, .42, 1) + aU("chick", 48, 80, .2),
  eggs_basket: () => g1Bg.f + aU("hen", 78, 80, .42, 1) + aBasket(8, 62, aE(22, 60, 7, 9, "#fff7e6") + aE(36, 58, 7, 9, "#fdf1d8") + aE(49, 60, 7, 9, "#fff7e6") + aHi("M19 55Q20 52 22 51.6M33 53Q34 50 36 49.6", 1.4)),
  goat_gate: () => g1Bg.o + aS(aPickets(0, 22, 70) + aP("M30 72V44H35V72Z", "#e2b77c") + `<g transform="translate(35 0) skewY(-16)">${aPickets(1, 18, 73)}</g>` + aP("M94 72V44H99V72Z", "#e2b77c")) + aSoil(86) + aU("goat", 64, 90, .58) + aU("lettuce", 20, 97, .22) + aU("lettuce", 38, 99, .18),
  farm_morning: () => g1Bg.f + '<circle cx="80" cy="22" r="20" fill="#fff6c2" opacity=".5"/>' + aG(aSun(80, 22, 9), 1.8) + aU("cow", 64, 92, .46) + aS(aP("M16 90V60H24V90Z", "#e2b77c") + aL("M4 70H16M4 80H16M24 70H36M24 80H36", aK, 4.4) + aL("M4 70H16M4 80H16M24 70H36M24 80H36", "#f3e2bd", 2.2)) + aU("rooster", 20, 61, .36, 0, 1) + aU("hen", 40, 97, .26),
  duck_pond: () => g1Bg.w + aReeds(8, 74) + aReeds(92, 70) + [8, 18, 28, 38, 48, 58].map((x, i) => aU("duckling", x, 86 + (i % 2) * 3, .2, 0, 1)).join("") + aU("duck", 80, 86, .46, 0, 1),
  pond_log: () => g1Bg.w + aReeds(92, 70) + aS(aP("M2 76H46Q52 82 46 88H2Z", "#9a6a3c") + aE(46, 82, 4.4, 6, "#ecc591") + aL("M8 80H30M14 85H36", "#7a4f28", 1.6)) + aU("frog", 22, 79, .36, 0, 1) + aU("duck", 72, 88, .5, 0, 1),
  frog_pond: () => g1Bg.w + aReeds(8, 72) + aReeds(90, 76) + aU("frog", 42, 93, .72, 0, 1) + aU("fly", 82, 52, .2, 0, 1) + '<path d="M70 44Q64 40 66 34" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="1.2" stroke-dasharray="2 2.4"/>',
  bees: () => g1Bg.o + aU("sunflower", 24, 94, .74) + aU("flower", 56, 96, .46) + '<ellipse cx="84" cy="90" rx="13" ry="2.2" fill="#2b2350" opacity=".2"/>' + aS(aP("M70 90Q68 60 84 54Q100 60 98 90Z", "#f2b84a") + aL("M71 80Q84 84 97 80M71.6 70Q84 74 96.4 70M75 61Q84 64 93 61", "#c9872a", 1.8) + aE(84, 84, 4, 4.6, "#5a3a1e") + aHi("M75 66Q77 60 82 58", 1.8)) + aU("bee", 46, 36, .28, 0, 1) + aU("bee", 78, 34, .2, 1, 1) + '<path d="M54 44Q60 52 56 58" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="1.2" stroke-dasharray="2 2.4"/>',
  seed_cut: () => aCutaway(1) + aS(aDrop(34, 20, .6) + aDrop(42, 30, .6) + aDrop(28, 32, .5)) + `<g transform="translate(-26 -14) scale(1.5)">${aSeedling(50, 2)}</g>`,
  seed_stages: () => aCutaway(1) + aSeedling(18, 0) + aSeedling(48, 1) + aSeedling(80, 2) + '<path d="M28 60h8l-3-2.4M36 60l-3 2.4M60 60h8l-3-2.4M68 60l-3 2.4" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>',
  recycle_bins: () => g1Bg.o + aU("tree", 86, 72, .4) + '<ellipse cx="50" cy="91" rx="46" ry="3.4" fill="#2b2350" opacity=".18"/>' + aBin(20, 90, .52, "#3f9be8", "#2a78c8") + aBin(50, 91, .52, "#5fb04a", "#3f8f3c") + aBin(80, 90, .52, "#ffd21f", "#e8a80f") + aU("can", 34, 98, .16) + aU("note", 66, 99, .16),
  can_back: () => g1Bg.i.replace(aTable(70), aTable(78)) + aS(aP("M38 46H100V52H38Z", "#e2b77c") + aL("M46 52V58M92 52V58", aK, 2.4)) + aU("can", 52, 47, .34, 0, 1) + aU("can", 70, 47, .34, 0, 1) + aU("can", 88, 47, .34, 0, 1) + aG(aSpark(44, 16, 5, "#fff") + aSpark(98, 22, 4, "#fff"), 1.4) + aBin(22, 96, .56, "#3f9be8", "#2a78c8") + aS(`<g transform="rotate(-30 22 36)">${aP("M17 30H27V44H17Z", "#c3c8d1") + aL("M17 34H27M17 40H27", "#e8433f", 2)}</g>`) + '<path d="M30 30Q38 20 46 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><path d="M47 24.6l-5.6-3.6l.6 6z" fill="#fff"/>',
  water_cycle: () => aSky("wc", "#7cc4f2", "#e6f6ff") + '<path d="M40 100V62L62 30L78 52L88 40L100 56V100Z" fill="#9ab58c"/><path d="M62 30L68 38L62 42L56 38ZM88 40L92 46L88 49L84 46Z" fill="#fff"/><path d="M44 100V70Q70 60 100 68V100Z" fill="#7cc25f"/><path d="M0 100V74Q24 68 50 76Q56 90 40 100Z" fill="#3f9be8"/><path d="M6 82h14M20 90h14M4 96h10" stroke="#fff" stroke-opacity=".6" stroke-width="1.4" stroke-linecap="round"/><path d="M66 44Q60 56 68 66Q74 76 56 84Q50 86 46 82" fill="none" stroke="#3f9be8" stroke-width="3" stroke-linecap="round"/>' + aG(aSun(16, 16, 9), 1.8) + aS(aAt(g1Art.rain[1], 46, 2, .5)) + '<g fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><path d="M12 68Q8 60 14 54Q18 48 14 42"/><path d="M26 68Q22 60 28 54Q32 48 28 42"/></g><path d="M14 37l-4 6h8zM28 37l-4 6h8z" fill="#fff"/>',
  fall_tree: () => g1Bg.o.replace("#a9dc8c", "#d9d08a").replace("#7cc25f", "#b9c26a").replace("#68b04e", "#a3ad55") + aU("falltree", 44, 91, 1) + [[78, 40, 30, "#e8553f"], [86, 62, -40, "#f2b705"], [14, 70, 70, "#f28a2e"], [72, 90, 10, "#e8553f"], [22, 92, -20, "#f2b705"], [88, 86, 100, "#c9702a"]].map(([x, y, r, c]) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(.14) translate(-50 -50)">${aG(aP("M16 82Q12 40 50 22Q84 12 88 12Q90 50 62 72Q40 90 16 82Z", c) + aL("M17 81Q50 50 86 14", aK, 5), 9)}</g>`).join(""),
  fort: () => g1Bg.fl + aS(aP("M3 60V24H21V60ZM79 60V24H97V60Z", "#b5793c") + aL("M9 28V44M15 28V44M85 28V44M91 28V44", "#8a5226", 1.8) + aP("M6 40Q50 14 94 40L98 90H74Q74 60 50 60Q26 60 26 90H2Z", "#8f6fe0") + aT("M60 30Q80 34 92.6 41L96.4 88.6H90Q88 50 60 30Z", "#7352c8") + aP("M26 90Q26 60 50 60Q74 60 74 90Z", "#ffe9a8") + aP("M18 44L24 56L12 54ZM78 42L86 52L74 54Z", "#ffd84a", 'stroke-width="1.8"') + aC(40, 36, 4, "#f77fb0") + aC(62, 34, 4, "#5fb04a") + aP("M56 78H68V84H56Z", "#8d929c") + aP("M52 76H57V86H52Z", "#ffd21f") + aT("M52 78L34 72V90L52 84Z", "#fff", .7)) + aU("book", 40, 91, .2, 0, 1) + aU("apple", 66, 92, .1, 0, 1),
  playground: () => g1Bg.o + aS(aTube("M52 90L60 40H94L100 90", "#8f6fe0", 3) + aL("M68 40V72M78 40V72M84 40V66M92 40V66", aK, 1.4) + aP("M66 72H80V76H66Z", "#ffd21f") + aP("M82 66H94V70H82Z", "#e8433f")) + aU("slide", 28, 92, .72),
  bridge_build: () => g1Bg.w + aG(g1Art.bridge[1].replace(/<g transform="translate\(38 66\)[^]*$/, "")) + aS(aP("M0 64H14V100H0Z", "#c08d52")) + aU("crane", 18, 58, .4, 0, 1)
};
function g1SceneSvg(key) {
  return `<svg class="g1ra-art g1ra-scene" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" role="img" aria-label="picture">${g1Scenes[key]()}</svg>`;
}

/* which picture stands for which emoji in the word lists */
const g1Emo = {
  "🐐": "goat", "🦌": "deer", "🦓": "zebra", "🐮": "cow", "🐭": "mouse", "🐘": "elephant", "🦉": "owl", "🐳": "whale", "🦁": "lion", "🐻": "cub", "🦊": "fox", "🐯": "tiger", "🐰": "rabbit", "🐢": "turtle", "🐵": "monkey", "🦀": "crab", "🐙": "octopus", "🐞": "ladybug", "🪰": "fly", "🪱": "worm", "🐣": "hatch", "🦭": "seal", "🐊": "alligator", "🦘": "kangaroo", "🐓": "rooster",
  "👨": "man", "👩": "woman", "🧒": "child", "😁": "grin", "🤔": "think", "😴": "sleep", "💪": "strong", "👄": "mouth", "✋": "hand", "🦶": "foot", "👣": "feet", "✨": "cleandog",
  "🥕": "carrot", "🍞": "bread", "🍃": "leaf", "🍂": "leaves", "🫘": "bean", "🥛": "glass", "☕": "cup", "🍵": "tea", "🎂": "cake", "🧁": "cupcake", "🥞": "pancake", "🧈": "butter", "🧀": "cheese", "🥧": "pie", "🍪": "cookie", "🍇": "grape", "🥣": "bowl", "🥬": "lettuce", "🥗": "salad", "🍌": "banana", "🍅": "tomato", "🍓": "strawberry", "🥔": "potato", "🍉": "watermelon", "🥑": "avocado", "🌾": "wheat", "🌰": "seed", "🥤": "straw", "🥫": "can", "🍳": "pan", "🍽️": "dish", "🥄": "spoon",
  "🧦": "sock", "⛺": "tent", "♻️": "recycle", "3️⃣": "three", "🛞": "wheel", "🛑": "stop", "🚩": "flag", "🟢": "green", "⚫": "black", "🟤": "brown", "🛣️": "street", "📬": "mailbox", "✉️": "mail", "🎨": "paint", "🧼": "soap", "🌙": "moon", "⭐": "star", "📖": "book", "🪟": "window", "🚲": "bike", "⛄": "snowman", "🧤": "mitten", "💡": "lamp", "🥁": "drum", "🛒": "shop", "🪓": "chop", "💬": "chat", "♟️": "chess", "➕": "math", "🗑️": "trash", "🧵": "string", "🧽": "sponge", "🔩": "screw", "🚿": "spray", "🧥": "coat", "🥾": "boot", "🦯": "cane", "✈️": "plane", "🧰": "kit", "📌": "pin", "🌲": "pine", "🚫": "not", "🎣": "rod", "🚴": "rode", "🧊": "cube", "🧪": "tube", "✂️": "cut", "👗": "dress", "⌚": "watch", "🎀": "bow", "🌊": "sea", "🚤": "speedboat", "⚽": "ball", "🏈": "football", "🔔": "bell", "🔑": "key", "⏰": "clock", "💧": "wateringcan", "⬆️": "up", "✏️": "pencil", "☂️": "umbrella", "🚁": "helicopter", "🪥": "toothbrush", "⛅": "suncloud", "🏗️": "crane", "🛝": "slide", "🌉": "bridge",
  "🐶": "dog", "🐕": "muddydog", "🐱": "cat", "🐸": "frog", "🐟": "fish", "🐦": "bird", "🐥": "chick", "🐔": "hen", "🦆": "duck", "🐝": "bee", "🐛": "caterpillar", "🐌": "snail", "🐑": "sheep", "🦋": "butterfly",
  "🍎": "apple", "🌳": "tree", "🏠": "house", "🌻": "sunflower", "🌸": "flower", "🌱": "sprout", "☀️": "sun", "🌧️": "rain", "☁️": "cloud", "❄️": "snow", "🌈": "rainbow", "👂": "ear",
  "🚌": "bus", "🚚": "truck", "🚂": "train", "⛵": "sailboat", "🚢": "ship", "🪁": "kite", "🥚": "egg", "🛁": "tub", "🖌️": "brush", "🏖️": "beach", "🐚": "shell", "🥪": "sandwich", "🍑": "peach", "🦷": "tooth", "🧱": "block", "💦": "splash", "📝": "note", "📦": "box"
};
const g1Shadow = '<ellipse cx="50" cy="89" rx="31" ry="4.6" fill="#2b2350" opacity=".2"/>';
/* a picture in its scene (for a frame), or bare (for a tile) */
function g1Svg(key, bare) {
  const [bg, body, fly] = g1Art[key], air = fly || "su".includes(bg) || bg === "rain" && key === "rain";
  return `<svg class="g1ra-art${bare ? " g1ra-bare" : ""}" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${key}">${bare ? "" : g1Bg[bg]}${air ? "" : g1Shadow}${aG(body)}</svg>`;
}
/* a drawn truck from rigs.js, parked in a scene */
const aRig = (k, x, y, w) => `<ellipse cx="${x + w / 2}" cy="${y + w * .6}" rx="${w * .46}" ry="${w * .035}" fill="#2b2350" opacity=".22"/>` + rig(k).replace('<svg class="rig"', `<svg x="${x}" y="${y}" width="${w}" height="${w * .63}"`);
function g1Look(p, bare) {
  if (/^rig:/.test(p)) return bare ? rig(p.slice(4)) : `<svg class="g1ra-art" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${RIG_ART[p.slice(4)][0]}">${g1Bg[p === "rig:fire" ? "r" : "d"]}${aRig(p.slice(4), 5, 32, 90)}</svg>`;
  if (/^sc:/.test(p)) return g1SceneSvg(p.slice(3));
  if (/^art:/.test(p)) return g1Svg(p.slice(4), bare);
  if (/^word:/.test(p)) return `<svg class="g1ra-art" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${p.slice(5)}"><image href="assets/scenes/word-${p.slice(5)}.webp" width="100" height="100" preserveAspectRatio="xMidYMid slice"/></svg>`;
  return g1Emo[p] ? g1Svg(g1Emo[p], bare) : real(p);
}

Object.assign(g1Art, {
  plant: ["i", aP("M50 54Q28 42 32 12Q52 24 50 54Z", "#5fb04a") + aP("M50 54Q72 42 70 8Q50 22 50 54Z", "#6cc04a") + aP("M48 56Q20 52 10 30Q38 30 48 56Z", "#4c9a3c") + aP("M52 56Q80 52 92 32Q62 30 52 56Z", "#8fd072") + aL("M36 20Q44 34 49 50M66 16Q56 32 51 50M18 34Q34 40 46 54M84 36Q66 40 54 54", "#3f8a35", 1.8) + aP("M30 60H70L64 88H36Z", "#e0694a") + aT("M58 86.4H62.6L68 61.6H61Z", "#b9482c") + aP("M26 50H74Q76 55 74 61H26Q24 55 26 50Z", "#c9502f") + aHi("M36 66L38 82", 3)],
  eraser: ["i", aP("M12 62L30 44H88L70 62Z", "#fbc0cf") + aP("M12 62H70V80H12Z", "#f08aa5") + aP("M70 62L88 44V62L70 80Z", "#d9708c") + aP("M32 62L50 44H74L56 62Z", "#fff") + aP("M32 62H56V80H32Z", "#eef2f6") + aL("M38 68H50M38 74H46", "#3f9be8", 2)]
});
g1Draw.drum = `<svg viewBox="0 0 120 112" aria-hidden="true"><ellipse cx="60" cy="104" rx="50" ry="6" fill="#2b2350" opacity=".2"/><g stroke="#2b2350" stroke-width="4.4" stroke-linejoin="round" stroke-linecap="round"><path d="M12 36V78C12 92 34 102 60 102S108 92 108 78V36Z" fill="#f2685f"/><path d="M84 97.6Q105.8 91 105.8 78V44Q98 50 88 53Z" fill="#c9443c" stroke="none"/><path d="M12 42L36 90L60 48L84 90L108 42" fill="none" stroke="#ffd21f" stroke-width="5"/><path d="M12 70C12 84 34 94 60 94S108 84 108 70" fill="none" stroke="#fff6dc" stroke-width="5"/><path d="M18 46V78" stroke="#fff" stroke-opacity=".6" stroke-width="4" fill="none"/><ellipse cx="60" cy="34" rx="48" ry="20" fill="#fff6dc"/><ellipse cx="60" cy="34" rx="39" ry="14.4" fill="#f3e2bd" stroke="none"/><path d="M30 30Q44 22 62 22" stroke="#fff" stroke-width="3" fill="none"/>${[[14, 38], [37, 47], [60, 50], [83, 47], [106, 38]].map(([x, y]) => `<rect x="${x - 3.4}" y="${y}" width="6.8" height="10" rx="2" fill="#d5d9e0" stroke-width="2.2"/>`).join("")}<path d="M90 4L66 30" stroke-width="10.4"/><path d="M90 4L66 30" stroke="#b5793c" stroke-width="6"/><path d="M88 7L70 27" stroke="#e2b77c" stroke-width="1.6"/><circle cx="64" cy="32" r="6.4" fill="#b5793c"/></g></svg>`;
g1Draw.pad = `<svg viewBox="0 0 120 112" aria-hidden="true"><ellipse cx="60" cy="102" rx="50" ry="7" fill="#2b2350" opacity=".2"/><g stroke="#2b2350" stroke-width="4.4" stroke-linejoin="round" stroke-linecap="round"><ellipse cx="60" cy="66" rx="50" ry="34" fill="#1d8f88"/><ellipse cx="60" cy="54" rx="50" ry="34" fill="#22b0a8"/><path d="M16 62Q30 84 60 86Q90 84 104 62Q92 76 60 77Q28 76 16 62Z" fill="#178d86" stroke="none"/><ellipse cx="60" cy="51" rx="33" ry="21" fill="#8ee0d9"/><ellipse cx="60" cy="49" rx="26" ry="15" fill="#b9efe9" stroke="none"/><path d="M22 44Q30 28 52 23" stroke="#fff" stroke-opacity=".7" stroke-width="4" fill="none"/><path d="M47 52h7l10-9v18l-10-9zM71 44q7 8 0 16" fill="#fff" stroke-width="3.4"/></g></svg>`;
Object.assign(g1Art, {
  /* a name tag on a string */
  tag: ["p", aL("M70 30Q84 12 92 26", "#b5793c", 3) + aP("M20 62L60 18H82V40L42 86Z", "#ffd21f") + aT("M42 83.600L80.400 40.400V32L38 80Z", "#f0b400") + aC(72, 28, 4.6, "#fff") + aL("M34 60L52 40M42 68L56 52", aK, 3) + aHi("M30 56L58 24", 2.6)],
  /* a child running */
  run: ["p", aL("M52 44L44 62L28 72M44 62L58 74L54 90", aK, 13) + aL("M52 44L44 62L28 72M44 62L58 74L54 90", "#3f6fd0", 7) + aL("M54 40L46 60", aK, 17) + aL("M54 40L46 60", "#e8433f", 11) + aL("M56 40L72 46L80 36M52 42L36 40L30 50", aK, 10.4) + aL("M56 40L72 46L80 36M52 42L36 40L30 50", "#f1c79a", 4.8) + aP("M22 68L32 74L27 82L17 76Z", "#fff") + aP("M48 86H60V93H48Z", "#fff") + aC(62, 24, 11, "#f1c79a") + aP("M52 22Q52 11 64 12Q74 13 73 22Q66 17 60 22Q56 19 52 22Z", "#7a4a25") + aEye(66, 25, 2) + aL("M64 30Q67 32 70 29", aK, 1.8) + aL("M6 40H20M2 54H16M8 66H14", "#9aa6b8", 3)]
});
g1Art.doghouse = ["o", aP("M20 46H80V88H20Z", "#e2b77c") + aT("M68 47.600H78.400V86.400H68Z", "#c9995c") + aL("M22 60H34M66 60H78M22 74H32M68 74H78", "#b5793c", 1.8) + aP("M10 50L50 14L90 50L82 56L50 28L18 56Z", "#e8433f") + aT("M50 28L82 56L86.400 52.600L50 20Z", "#b9282a") + aP("M34 88V64Q34 48 50 48Q66 48 66 64V88Z", "#4a3a5e") + aP("M37 70Q33 58 41 60Q45 62 45 68Z", "#8a5226") + aP("M63 70Q67 58 59 60Q55 62 55 68Z", "#8a5226") + aP("M38 76Q38 62 50 62Q62 62 62 76Q62 88 50 88Q38 88 38 76Z", "#c98a4b") + aT("M44 80Q44 73 50 73Q56 73 56 80Q56 86.400 50 86.400Q44 86.400 44 80Z", "#fdf0d6") + aEye(45, 71, 2.2) + aEye(55, 71, 2.2) + aE(50, 78, 2.6, 1.9, aK, aN) + aL("M46.500 82Q50 85 53.500 82", aK, 1.6) + aP("M40 34H60V42H40Z", "#fdf0d6", 'stroke-width="2.4"') + aL("M45 38H55", "#e8433f", 2.4)];
Object.assign(g1Emo, { "🐶🏠": "doghouse", "🤗": "hug", "🏷️": "tag", "🏃": "run" });
/* ---- pictures that show their own word (not a stand-in): used as "art:name" in the word lists ---- */
const aLetter = (x, y, ch, size, f) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="800" fill="${f}" stroke="none" font-family="inherit">${ch}</text>`;
const aToyBlock = (x, y, s, c, c2, c3, ch) => aP(`M${x} ${y}l${s * .3} ${-s * .26}h${s}l${-s * .3} ${s * .26}z`, c2) + aP(`M${x + s} ${y}l${s * .3} ${-s * .26}v${s}l${-s * .3} ${s * .26}z`, c3) + aP(`M${x} ${y}h${s}v${s}h${-s}z`, c) + aP(`M${x + s * .16} ${y + s * .16}h${s * .68}v${s * .68}h${-s * .68}z`, "#fff7e6", 'stroke-width="1.8"') + aLetter(x + s * .5, y + s * .73, ch, s * .56, c) + aHi(`M${x + s * .34} ${y - s * .13}h${s * .5}`, 1.8);
const aSmall = (key, x, s, flip) => `<g transform="translate(${x} ${88 - 88 * s}) scale(${s})">` + aG(flip ? aFlip(g1Art[key][1]) : g1Art[key][1], Math.min(6, 3.2 * (.5 + .5 / s))) + "</g>";
Object.assign(g1Art, {
  /* a shiny green beetle walking on six legs */
  bug: ["o", aL("M30 66L20 74L16 87M46 70L42 78L38 88M60 68L66 78L70 88", aK, 6.6) + aL("M30 66L20 74L16 87M46 70L42 78L38 88M60 68L66 78L70 88", "#4a3f6e", 2.6) + aL("M82 44Q84 28 76 22M88 46Q94 32 90 22", aK, 2.6) + aDots([[76, 22], [90, 22]], 2.6, "#3a2f5a") + aP("M62 46Q74 40 80 50Q84 60 78 70Q70 74 62 70Z", "#17806e") + aC(84, 58, 12, "#3a2f5a") + aC(87, 54, 5.4, "#fff", 'stroke-width="2"') + aEye(88.4, 54.6, 2.8) + aL("M82 64Q87 68.4 92 63", "#fff", 2.2) + aP("M10 68Q10 30 42 30Q68 30 70 68Q70 73 64 73H16Q10 73 10 68Z", "#1fa98f") + aT("M12.4 68Q30 73 68 67Q68 71.4 64 71.4H16Q12.4 71.4 12.4 68Z", "#17806e") + aT("M52 34Q66 42 67 64Q60 44 52 34Z", "#17806e") + aL("M40 31Q52 46 50 72", aK, 2.4) + aL("M22 44Q16 54 17 66M32 36Q25 50 27 70M60 42Q63 54 61 70", "#8ee0d0", 2.6) + aHi("M18 46Q24 36 36 34", 3.4)],
  /* a tube of toothpaste: crimped end, cap off, a curl of paste squeezed out */
  tube: ["fl", aRot(aL("M86 49Q96 48 96 57Q96 65 88 64Q82 63 84 58", aK, 10.4) + aL("M86 49Q96 48 96 57Q96 65 88 64Q82 63 84 58", "#7fe0d0", 6) + aL("M86 47.6Q94.6 46.6 96.6 53", "#fff", 1.8) + aP("M74 44H86V54H74Z", "#e6e9ee") + aL("M78 44V54M82 44V54", "#9aa1b0", 1.8) + aP("M62 36L74 43V55L62 62Z", "#c3c8d1") + aP("M12 28L62 36Q66 49 62 62L12 70Z", "#fff") + aT("M13.6 60L61 56Q60 60 60.6 60.6L13.6 68.4Z", "#dfe6f0") + aT("M26 30.4L52 34.4V63.6L26 67.6Z", "#3f9be8") + aT("M26 44Q39 38 52 46V52Q39 44 26 52Z", "#e8433f") + aC(39, 56.6, 4, "#fff", aN) + aP("M5 26H13V72H5Z", "#c3c8d1") + aL("M9 30V68", "#9aa1b0", 1.8) + aHi("M18 33L58 39.6", 2.6), -16, 38, 62) + aP("M68 78H86L83.6 89H70.4Z", "#e8433f") + aT("M79 79.6H84L82.4 87.4H78Z", "#b9282a") + aL("M73 80L74 87M77.6 80V87", "#b9282a", 1.6) + aE(77, 78, 9, 2.6, "#f2685f")],
  /* "not": a child shakes their head with arms crossed, beside a crossed-out circle */
  not: ["p", aL("M19 30Q13 42 19 54M81 34Q87 44 81 54", "#c9a25a", 2.6) + aBust("#e0a878", "#22b0a8", "", aHairShort("#3a2a1a"), aEye(42, 42, 3) + aEye(58, 42, 3) + aL("M38 35Q42 33 46 35M54 35Q58 33 62 35", aK, 2.2) + aL("M45 53.4H55", aK, 2.4)) + aTube("M24 95L62 73", "#e0a878", 8.6) + aTube("M76 95L38 73", "#e0a878", 8.6) + aC(64, 72, 6, "#e0a878") + aC(36, 72, 6, "#e0a878") + aC(82, 19, 14, "#e8433f") + aC(82, 19, 9, "#fff") + aRot(aP("M70 16.4H94V21.6H70Z", "#e8433f", 'stroke-width="2.4"') + aT("M71.4 17.600H92.6V20.4H71.4Z", "#e8433f"), 45, 82, 19), 1],
  /* a child with both arms wrapped round a puppy, cheek to cheek */
  hug: ["p", aP("M6 97Q6 60 38 58Q70 60 72 97Z", "#3f9be8") + aT("M52 95.4Q66 80 66 68Q70.4 80 70.4 95.4Z", "#2a78c8") + aP("M30 50H44V62Q37 67 30 62Z", "#f1c79a") + aP("M44 97Q40 70 60 64Q84 66 84 97Z", "#e2b77c") + aT("M54 95.4Q52 80 62 72Q74 78 74 95.4Z", "#fdf0d6") + aC(15, 36, 4.4, "#f1c79a") + aC(36, 34, 21, "#f1c79a") + aP("M15 36Q10 10 34 11Q42 3 46 11Q62 13 58 32Q50 22 38 23Q24 22 15 36Z", "#7a4a25") + aL("M24 36Q28 32 32 36M41 37Q45 33 49 37", aK, 2.6) + aL("M27 44Q35 51 43 45", aK, 2.4) + aT("M19 42a4 3 0 1 0 8 0a4 3 0 1 0-8 0", "#f2776a", .5) + aP("M52 40Q44 46 47 62Q50 68 56 62Q58 50 58 42Z", "#b5793c") + aP("M84 40Q94 46 91 62Q88 68 82 62Q80 50 80 42Z", "#b5793c") + aC(69, 50, 16.6, "#e2b77c") + aE(69, 57, 9.4, 7.4, "#fdf0d6", 'stroke-width="2.2"') + aE(69, 53, 3.6, 2.6, aK, aN) + aL("M69 55.6V58Q66 61.6 63.6 59.4M69 58Q72 61.6 74.4 59.4", aK, 2) + aT("M66.4 60.6h5.2v3q0 2.6-2.6 2.6t-2.6-2.6z", "#f2776a") + aL("M60 46Q62.6 43 65.2 46M72.8 46Q75.4 43 78 46", aK, 2.4) + aT("M56 42Q60 35 68 34", "none") + aHi("M58 42Q62 36 70 35", 2.6) + aTube("M10 72Q22 92 56 84", "#f1c79a", 9) + aTube("M88 70Q92 86 76 90", "#f1c79a", 8.6) + aP("M2 70Q4 58 16 60L20 74Q12 80 4 78Z", "#3f9be8") + aE(58, 84, 6.4, 5.4, "#f1c79a") + aE(75, 90, 6.4, 5, "#f1c79a") + aE(50, 76, 5, 3.6, "#fdf0d6", 'stroke-width="2.2"') + aE(80, 80, 5, 3.6, "#fdf0d6", 'stroke-width="2.2"'), 1],
  /* a building plan: a blueprint with a house drawn on it */
  plan: ["i", aP("M8 24H88V82H8Z", "#3f7fd0") + aL("M8 38H88M8 52H88M8 66H88M24 24V82M40 24V82M56 24V82M72 24V82", "#6a9ee6", 1.2) + aL("M26 70V48L44 34L62 48V70ZM38 70V58H48V70M52 52H58V58H52Z", "#fff", 2.6) + aL("M20 76H68M20 73.6V78.4M68 73.6V78.4M70 48V70M67.6 48H72.4M67.6 70H72.4", "#cfe3ff", 1.6) + aP("M84 22Q94 24 94 53Q94 82 84 84Q80 53 84 22Z", "#2a5fb0") + aHi("M12 28H36", 2.4) + aAt(aRot(aP("M84 40H92V78L88 86L84 78Z", "#f2b705") + aP("M84 40H92V46H84Z", "#f08a8a") + aP("M86 82L88 86L90 82Z", aK), 62, 88, 63), -24, 26, 1), 1],
  /* toy blocks with letters */
  toyblock: ["fl", aToyBlock(8, 56, 32, "#e8433f", "#f59a8a", "#b9282a", "A") + aToyBlock(50, 56, 32, "#3f9be8", "#9fd0f8", "#2a78c8", "B") + aToyBlock(28, 24, 32, "#f2b705", "#ffe27a", "#c98f00", "C")],
  /* a foot takes a step up the stairs */
  step: ["fl", aP("M4 88V68H34V48H64V28H100V88Z", "#e2b77c") + aT("M5.6 86.4V80H98.4V86.4Z", "#c9995c") + aP("M2 64H36V70H2ZM32 44H66V50H32ZM62 24H102V30H62Z", "#f3d9a6") + aL("M34 70V86M64 50V86", "#b88d58", 2.4) + aHi("M6 66H24M36 46H54M66 26H90", 1.8) + aRot(aP("M42 -6H58V30H42Z", "#3a66b0") + aT("M52 -4H56.4V28.400H52Z", "#2a4f96") + aP("M43 26H57V32H43Z", "#fff") + aP("M40 31H58Q70 32 74 40Q75 44 70 44H40Z", "#e8433f") + aP("M39 40H72Q76 41 74 45H39Z", "#fff", 'stroke-width="2.4"') + aL("M54 32L60 37M58 32L64 37", "#fff", 2) + aHi("M43 34H50", 2), -8, 50, 30) + aL("M80 16V4M75 9L80 3L85 9", "#5fb04a", 4), 1],
  /* two slices of toast pop up from the toaster */
  toast: ["k", aP("M24 44V22Q19 12 30 10H40Q51 12 46 22V44Z", "#b9742c") + aP("M28 44V22Q25 15 31 14.4H39Q45 15 42 22V44Z", "#eab765", 'stroke-width="2"') + aP("M54 40V16Q49 6 60 4H70Q81 6 76 16V40Z", "#b9742c") + aP("M58 40V16Q55 9 61 8.4H69Q75 9 72 16V40Z", "#eab765", 'stroke-width="2"') + aT("M31 22Q35 19 39 23Q38 30 34 31Q30 28 31 22ZM61 16Q66 13 69 18Q69 26 64 26Q60 23 61 16Z", "#c98a3c", .7) + aP("M88 52H96V60H88Z", "#3a3d46") + aP("M12 46Q12 36 22 36H78Q88 36 88 46V78Q88 86 80 86H20Q12 86 12 78Z", "#e8433f") + aT("M20 84.4H80Q86.4 84 86.4 78V66Q80 76 66 78H16Q14 84 20 84.4Z", "#b9282a") + aP("M20 36H48V41H20ZM52 36H80V41H52Z", "#3a3d46", 'stroke-width="2"') + aC(72, 66, 6.4, "#fff7e6", 'stroke-width="2.4"') + aL("M72 66V62", aK, 2.4) + aP("M18 86H28V90H18ZM72 86H82V90H72Z", "#3a3d46", 'stroke-width="2"') + aHi("M18 48V70M24 41.6H40", 3) + aL("M20 16Q16 12 20 7M82 12Q86 8 82 3", "#b9c4d6", 2.4)],
  /* a snack: a glass of milk and a cookie on a plate */
  snack: ["k", aSmall("glass", 0, .66) + aSmall("cookie", 34, .66) + aAt(aC(0, 0, 9, "#e8433f") + aT("M-7 3Q0 11 7 3Q4 7.600 0 7.600Q-4 7.600 -7 3Z", "#b9282a") + aP("M-1 -9Q-1 -14 2 -16L4 -14.6Q2 -12 2 -9Z", "#7a4a21", 'stroke-width="1.8"') + aP("M2 -11Q8 -17 13 -12Q8 -7 2 -11Z", "#5fb04a", 'stroke-width="1.8"') + aHi("M-5 -3Q-4 -6 -1 -6.600", 2), 42, 79, 1)],
  /* huge: an elephant next to a tiny mouse */
  huge: ["o", aAt(g1Art.elephant[1], -6, -2, 1.02) + aSmall("mouse", 79, .2, 1)],
  /* a sail: one big sail on its mast */
  sail: ["w", aP("M10 80H90L84 96H16Z", "#9a6a3c") + aL("M12 85H88", "#7a4a21", 2) + aP("M44 6H50V82H44Z", "#b5793c") + aP("M52 10Q88 36 92 74H52Z", "#fff") + aT("M53.6 62H89.6Q90 68 90.4 72.4H53.6ZM53.6 38H76Q80 44 83 50H53.6ZM53.6 14Q60 19 66 26H53.6Z", "#e8433f") + aT("M53.6 72.4V16Q62 44 53.6 72.4Z", "#2b2350", .1) + aL("M42 14L10 76H42Z", aK, 0) + aP("M42 16Q22 44 10 76H42Z", "#ffd84a") + aT("M40.4 50Q30 62 16 74.4H40.4Z", "#f5b921") + aL("M92 74L86 82M10 76L16 82", "#f3e2bd", 1.8) + aP("M50 6L64 10.5L50 15Z", "#3f9be8", 'stroke-width="2.4"') + aHi("M58 22Q72 36 80 54", 3), 1],
  /* a bath: a child in the tub with bubbles and a toy duck */
  bath: ["fl", aP("M82 44V20Q82 12 73 12H68V19H74V44Z", "#c3c8d1") + aL("M64 24V30M68 26V33M60 26V31", "#4aa3ec", 2) + aP("M26 80l-5 8h11zM74 80l5 8h-11z", "#f2b705") + aC(27, 27, 4, "#f1c79a") + aC(61, 27, 4, "#f1c79a") + aC(44, 25, 17.6, "#f1c79a") + aP("M27 24Q24 3 44 4Q64 3 61 24Q54 14 44 15Q34 14 27 24Z", "#e9a04b") + aEye(38, 25, 2.8) + aEye(50, 25, 2.8) + aL("M37 32Q44 38 51 32", aK, 2.4) + aT("M29 31a3.4 2.6 0 1 0 6.8 0a3.4 2.6 0 1 0-6.8 0M52 31a3.4 2.6 0 1 0 6.8 0a3.4 2.6 0 1 0-6.8 0", "#f2776a", .5) + aC(19, 33, 7.4, "#fff", 'stroke-width="2.2"') + aC(29, 39, 5.4, "#f2faff", 'stroke-width="2.2"') + aC(11, 39, 4.4, "#f2faff", 'stroke-width="2.2"') + aC(57, 40, 4.6, "#fff", 'stroke-width="2.2"') + aC(10, 20, 3.4, "#f2faff", 'stroke-width="2"') + aC(92, 30, 3.4, "#f2faff", 'stroke-width="2"') + aAt(aP("M62 40Q62 32 69 33Q74 34 73 39L78 38Q77 45 70 45H64Q62 44 62 40Z", "#ffd21f", 'stroke-width="2.4"') + aP("M61.6 36L57 37.6L61.6 39.6Z", "#f28a2e", 'stroke-width="1.6"') + aC(65.4, 37, 1.2, aK, aN), -3, -3, 1) + aP("M12 46H88Q88 76 72 81H28Q12 76 12 46Z", "#fdfdfd") + aT("M66 79Q84 72 86 48H78Q78 68 66 79Z", "#dfe6f0") + aP("M10 40H90Q95 40 95 44.5Q95 49 90 49H10Q5 49 5 44.5Q5 40 10 40Z", "#fff") + aHi("M20 56Q20 68 30 74", 3)],
  /* teeth: a big smile showing two rows of teeth */
  teeth: ["p", aC(11, 54, 6, "#f1c79a") + aC(89, 54, 6, "#f1c79a") + aC(50, 54, 38, "#f1c79a") + aP("M12 50Q6 10 50 9Q94 10 88 50Q78 27 50 29Q22 27 12 50Z", "#7a4a25") + aHi("M24 24Q34 16 46 15", 2.6) + aL("M28 47Q35 39 42 47M58 47Q65 39 72 47", aK, 3.4) + aT("M16 63a6.4 4.6 0 1 0 12.8 0a6.4 4.6 0 1 0-12.8 0M71.200 63a6.4 4.6 0 1 0 12.8 0a6.4 4.6 0 1 0-12.8 0", "#f2776a", .5) + aP("M31 60Q50 64 69 60Q68 81 50 81Q32 81 31 60Z", "#7a2433") + aE(50, 76.6, 8.4, 3.2, "#f2776a", aN) + aP("M33.4 61.4Q50 65 66.6 61.4Q66.4 70.4 50 71.4Q33.6 70.4 33.4 61.4Z", "#fff", 'stroke-width="2.2"') + aL("M39 63.2V69.8M44.5 64V70.6M50 64.2V71M55.5 64V70.6M61 63.2V69.8", aK, 1.5) + aSpark(90, 14, 7, "#ffd21f"), 1],
});
/* the notebook lies on a wooden desk, with a lamp, a plant, a mug, a pencil and an eraser around it */
function g1Put(ctx, book) {
  const desk = el("div", "g1ra-desk", ["lamp", "plant", "cup", "eraser"].map(k => `<span class="g1ra-prop g1ra-${k}">${g1Svg(k, true)}</span>`).join("") + `<span class="g1ra-prop g1ra-pen">${g1Draw.pencil}</span>`);
  desk.setAttribute("aria-hidden", "true");
  ctx.stage.replaceChildren(desk, book);
}

/* ---- shared pieces ---- */
function g1Pic(p, cls) {
  return el("div", "g1pic " + (cls || ""), g1Look(p));
}
/* a notebook page with a left part (what to read) and a right part (what to do) */
function g1Book(cls) {
  const book = el("div", "g1book popin " + (cls || "")), left = el("div", "g1left"), right = el("div", "g1right");
  book.append(left, right);
  return { book, left, right };
}
const g1Ear = word => btn("g1ear", "🔊", () => say(word), "Hear the word");
const g1Blank = html => String(html).replace("___", '<b class="g1blank">&nbsp;</b>');
/* answer buttons: a wrong one wobbles and dims, the right one turns green */
function g1Answers(opts, onRight) {
  const box = el("div", "g1ans");
  let locked = false;
  opts.forEach(o => {
    const b = btn("g1opt", o.t, () => {
      if (locked || b.classList.contains("no")) return;
      if (!o.ok) { wrong(b); b.classList.add("no"); if (o.bad) o.bad(); return; }
      locked = true; b.classList.add("right"); sfx.good(); burst(b);
      onRight(b);
    });
    if (o.ok) b.dataset.ok = 1;
    box.append(b);
  });
  if (opts.every(o => String(o.t).length <= 12)) box.classList.add("short");
  return box;
}
const g1Opts = (ok, no) => shuffle([{ t: ok, ok: true }, ...no.map(t => ({ t }))]);
/* runs n rounds, each drawn by round(item, i, next) */
function g1Rounds(ctx, items, round) {
  let i = 0;
  (function next() {
    ctx.pips(i, items.length);
    if (i >= items.length) return ctx.done();
    round(items[i], i, () => { i++; next(); });
  })();
}

/* ---- pick the answer, on the page ---- */
function g1PickRound(ctx, q, cfg, done) {
  const { book, left, right } = g1Book("g1pick " + (cfg.cls || ""));
  if (q.head) left.append(el("h2", "g1head", q.head));
  const top = el("div", "g1top");
  if (q.pic) top.append(g1Pic(q.pic));
  if (q.hear) top.append(g1Ear(q.hear));
  if (top.children.length) left.append(top);
  let text;
  if (q.t) { text = el("div", "g1lines" + (q.big ? " g1big" : ""), g1Blank(q.t)); left.append(text); }
  if (q.q) right.append(el("div", "g1q", q.q));
  right.append(g1Answers(q.opts || g1Opts(q.ok, q.no), () => {
    const blank = book.querySelector(".g1blank");
    if (blank) { blank.textContent = q.ok; blank.classList.add("full"); }
    if (q.reveal) { if (!text) { text = el("div", "g1lines g1big"); left.append(text); } text.innerHTML = q.reveal; text.classList.add("popin"); }
    if (q.yes) say(q.yes);
    ctx.later(done, q.yes ? 1900 : 1200);
  }));
  g1Put(ctx, book);
  ctx.prompt(q.say || cfg.say);
  if (q.hear) ctx.hear(q.hear);
}
function g1Pick(ctx, cfg) {
  const items = cfg.make ? range(1, cfg.n).map(() => null) : sample(cfg.items, Math.min(cfg.n || 6, cfg.items.length)), seen = [];
  g1Rounds(ctx, items, (q, i, next) => {
    if (!q) { for (let t = 0; t < 12; t++) { q = cfg.make(i); if (!seen.includes(q.key || q.t)) break; } seen.push(q.key || q.t); }
    g1PickRound(ctx, q, cfg, next);
  });
}

/* ---- read a story, then answer three questions; the story stays on the page ---- */
function g1Story(ctx, cfg) {
  const stories = sample(cfg.items, Math.min(cfg.n || 2, cfg.items.length)), total = stories.reduce((s, x) => s + x.qs.length, 0);
  let si = 0, qi = 0, doneQ = 0;
  let parts;
  function page() {
    const s = stories[si];
    parts = g1Book("g1story" + (s.head ? " g1fact" : ""));
    if (s.head) parts.left.append(el("h2", "g1head", s.head));
    const body = el("div", "g1lines g1text");
    body.append(g1Pic(s.pic, "g1float"));
    body.insertAdjacentHTML("beforeend", s.text);
    parts.left.append(body);
    g1Put(ctx, parts.book);
    ask();
  }
  function ask() {
    ctx.pips(doneQ, total);
    const s = stories[si], [q, ok, ...no] = s.qs[qi];
    const qEl = el("div", "g1q popin", q);
    parts.right.replaceChildren(qEl, g1Answers(g1Opts(ok, no), () => {
      doneQ++; qi++;
      ctx.pips(doneQ, total);
      ctx.later(() => {
        if (qi < s.qs.length) return ask();
        qi = 0; si++;
        if (si >= stories.length) return ctx.done();
        page();
      }, 1300);
    }));
    ctx.prompt(qi ? "Read the question. Look back at the page." : s.head ? "Read the page. Then answer." : "Read the story. Then answer.", q);
  }
  page();
}

/* ---- tiles into slots: sentences, letter tiles, word cards, story strips ----
   q: { kind, pic, hear, show, slots: [{ fixed } | { want }], bank: [text | { t, html }], alts, end, joiner, say, yes } */
function g1TilesRound(ctx, q, done) {
  const { book, left, right } = g1Book("g1tiles g1k-" + q.kind);
  const top = el("div", "g1top");
  if (q.pic) top.append(g1Pic(q.pic));
  if (q.hear) top.append(g1Ear(q.hear));
  if (q.show) top.append(el("div", "g1show", q.show));
  if (top.children.length) left.append(top);
  const line = el("div", "g1line"), bank = el("div", "g1bank");
  const holes = [], wants = [];
  let over = false;
  q.slots.forEach((s, k) => {
    if (k && q.joiner) line.append(el("span", "g1join", q.joiner));
    if (s.fixed !== undefined) return line.append(el("span", "g1fixed", s.fixed));
    const e = el("div", "g1slot", q.kind === "strip" || q.kind === "card" ? `<i>${holes.length + 1}</i>` : "");
    e.dataset.want = s.want;
    holes.push({ e, tile: null }); wants.push(s.want);
    line.append(e);
  });
  if (q.end) line.append(el("span", "g1end", q.end));
  const tiles = shuffle(q.bank.map(b => typeof b === "string" ? { t: b, html: b } : b));
  /* never deal them already in order */
  if (tiles.length > 1 && tiles.length === wants.length && tiles.every((t, k) => t.t === wants[k])) tiles.push(tiles.shift());
  const targets = [wants, ...(q.alts || [])];
  function check() {
    if (holes.some(h => !h.tile)) return;
    const got = holes.map(h => h.tile.t);
    const best = targets.map(t => t.filter((w, k) => w === got[k]).length), top = Math.max(...best), target = targets[best.indexOf(top)];
    if (top === got.length) {
      over = true; sfx.good(); line.classList.add("win"); burst(line);
      if (q.win) return q.win(line, done);
      if (q.yes) say(q.yes);
      return ctx.later(done, q.wait || 1900);
    }
    const bad = holes.filter((h, k) => h.tile.t !== target[k]);
    bad.forEach(h => wrong(h.e.firstElementChild || h.e));
    over = true;
    ctx.later(() => { bad.forEach(h => lift(h)); over = false; }, 650);
  }
  function lift(h) {
    if (!h.tile) return;
    h.tile.b.classList.remove("used"); h.tile = null;
    h.e.classList.remove("full");
    h.e.querySelector(".g1tile")?.remove();
  }
  function place(tile, h) {
    if (over || tile.b.classList.contains("used")) return;
    h = h && !h.tile ? h : holes.find(x => !x.tile);
    if (!h) return;
    const from = tile.b.getBoundingClientRect();
    const put = btn("g1tile set", tile.html, () => { if (!over) { sfx.soft(); lift(h); } }, "Take it back");
    put.style.setProperty("--k", tile.b.style.getPropertyValue("--k"));
    put.dataset.t = tile.t;
    h.tile = tile; h.e.classList.add("full"); h.e.append(put);
    tile.b.classList.add("used"); if (q.put) q.put(tile.t); else sfx.pop();
    const to = put.getBoundingClientRect();
    put.animate?.([{ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)` }, { transform: "none" }], { duration: 240, easing: "cubic-bezier(.3,1.2,.5,1)" });
    check();
  }
  tiles.forEach((tile, k) => {
    const b = tile.b = btn("g1tile", tile.html, () => { if (b._drag) { b._drag = false; return; } place(tile); });
    b.dataset.t = tile.t;
    b.style.setProperty("--k", g1Pal[(k * 3 + (q.hue || 0)) % g1Pal.length]);
    /* drag it onto a slot, or just tap it */
    let sx, sy, moved = false;
    b.onpointerdown = ev => { b._drag = false; if (over || b.classList.contains("used")) return; sx = ev.clientX; sy = ev.clientY; moved = false; try { b.setPointerCapture(ev.pointerId); } catch (e) {} };
    b.onpointermove = ev => {
      if (sx === undefined) return;
      const dx = ev.clientX - sx, dy = ev.clientY - sy;
      if (!moved && Math.hypot(dx, dy) < 10) return;
      moved = true; b.classList.add("drag"); b.style.transform = `translate(${dx}px,${dy}px)`;
    };
    b.onpointerup = b.onpointercancel = ev => {
      if (sx === undefined) return;
      sx = undefined; b.classList.remove("drag"); b.style.transform = "";
      if (!moved) return;
      b._drag = true;
      const inside = r => ev.clientX > r.left - 8 && ev.clientX < r.right + 8 && ev.clientY > r.top - 8 && ev.clientY < r.bottom + 8;
      const hit = holes.find(h => inside(h.e.getBoundingClientRect()));
      if (hit) place(tile, hit); else if (inside(line.getBoundingClientRect())) place(tile);
    };
    bank.append(b);
  });
  left.append(line);
  right.append(bank);
  g1Put(ctx, book);
  ctx.prompt(q.say);
  if (q.hear) ctx.hear(q.hear);
}

/* Sentence Builder: items are [picture, sentence, ...other right orders] */
function g1Sentence(ctx, cfg) {
  g1Rounds(ctx, sample(cfg.items, Math.min(cfg.n || 5, cfg.items.length)), ([pic, s, ...alts], i, next) => {
    const split = x => x.slice(0, -1).split(" ");
    g1TilesRound(ctx, { kind: "word", pic, slots: split(s).map(want => ({ want })), bank: split(s), alts: alts.map(split), end: s.slice(-1), say: cfg.say, hue: i, wait: 2100 }, next);
  });
}
/* Build a word from sound tiles. Items are ["sh|i|p", picture]; a * marks the only piece to fill in. */
function g1Build(ctx, cfg) {
  g1Rounds(ctx, sample(cfg.items, Math.min(cfg.n || 5, cfg.items.length)), ([w, pic], i, next) => {
    const parts = w.split("|"), word = w.replace(/[|*]/g, ""), team = parts.some(p => p[0] === "*");
    const slots = parts.map(p => team && p[0] !== "*" ? { fixed: p } : { want: p.replace("*", "") });
    const need = slots.filter(s => s.want).map(s => s.want);
    const bank = team ? cfg.bank.slice() : [...need, ...sample(cfg.extra.filter(x => !need.includes(x)), cfg.more || 2)];
    g1TilesRound(ctx, { kind: "letter", pic, hear: word, show: store.voice ? "" : word, slots, bank, say: cfg.say, yes: word, hue: i }, next);
  });
}
/* Put cards or strips in order. Items: { say, pic, show, parts: [in order], extra: [], joiner } */
function g1Order(ctx, cfg) {
  g1Rounds(ctx, cfg.make ? range(1, cfg.n).map(cfg.make) : sample(cfg.items, Math.min(cfg.n || 3, cfg.items.length)), (it, i, next) => {
    const tile = p => typeof p === "string" ? p : { t: p[1], html: `<span class="g1tp">${g1Look(p[0], true)}</span><span>${p[1]}</span>` };
    const key = p => typeof p === "string" ? p : p[1];
    g1TilesRound(ctx, { kind: cfg.kind || "card", pic: it.pic, show: it.show, joiner: it.joiner, slots: it.parts.map(p => ({ want: key(p) })), bank: [...it.parts, ...(it.extra || [])].map(tile), say: it.say || cfg.say, yes: it.yes, hue: i, wait: cfg.kind === "strip" ? 2600 : 1900 }, next);
  });
}

/* ---- Fix the Sentence: items are [wrong, right]; the mistakes are worked out from the two ---- */
const g1Days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const g1Rules = {
  cap: "A sentence starts with a capital letter.",
  end: "A telling sentence ends with a period.",
  ask: "An asking sentence ends with a question mark.",
  name: "A name starts with a capital letter.",
  date: "Days and months start with a capital letter.",
  me: "The word I is always a capital letter.",
  comma: "Use commas between the things in a list.",
  spell: "Now it is spelled right."
};
function g1Tokens(s) {
  const m = /^(.*?)([.?!]?)$/.exec(s);
  return [...m[1].split(" "), m[2]];
}
function g1Kind(bad, good, k, last) {
  if (last) return good === "?" ? "ask" : "end";
  if (good === bad + ",") return "comma";
  if (good.toLowerCase() !== bad.toLowerCase()) return "spell";
  if (k === 0) return "cap";
  if (good === "I") return "me";
  return g1Days.includes(good.replace(/\W/g, "")) ? "date" : "name";
}
function g1Fix(ctx, cfg) {
  g1Rounds(ctx, sample(cfg.items, Math.min(cfg.n || 6, cfg.items.length)), ([wrongS, rightS], i, next) => {
    const bad = g1Tokens(wrongS), good = g1Tokens(rightS), { book, left, right } = g1Book("g1fix");
    const line = el("div", "g1lines g1sent");
    let left2 = bad.filter((t, k) => t !== good[k]).length;
    const total = left2, note = el("div", "g1note", ""), tail = el("span", "g1glue g1tail");
    bad.forEach((t, k) => {
      const last = k === bad.length - 1;
      const b = btn("g1tok" + (last ? " g1endtok" : ""), t || "&nbsp;", () => {
        if (b.classList.contains("fixed") || !left2) return;
        if (t === good[k]) return wrong(b);
        const kind = g1Kind(t, good[k], k, last);
        b.textContent = good[k]; b.classList.add("fixed", "popin"); sfx.good(); burst(b);
        note.textContent = g1Rules[kind]; note.classList.add("on");
        say(g1Rules[kind]);
        if (--left2) return;
        line.classList.add("win");
        ctx.later(next, 3400);
      }, last ? "the end of the sentence" : t);
      if (t !== good[k]) b.dataset.ok = 1;
      /* the end mark stays on the same line as the last word */
      if (k === bad.length - 2) { tail.append(b); line.append(tail); } else if (last) tail.append(b); else line.append(b);
    });
    left.append(line);
    right.append(note, el("div", "g1pen", g1Draw.pencil));
    g1Put(ctx, book);
    ctx.prompt(total > 1 ? `Find ${total} mistakes. Tap each one.` : cfg.say);
  });
}

/* ---- Silent E: put the e on the end, and the word and its picture change ---- */
function g1SilentE(ctx, cfg) {
  g1Rounds(ctx, sample(cfg.items, Math.min(cfg.n || 5, cfg.items.length)), ([w1, p1, w2, p2], i, next) => {
    const { book, left, right } = g1Book("g1tiles g1k-letter g1sile");
    const pic = g1Pic(p1), top = el("div", "g1top"), ear = btn("g1ear", "🔊", () => say(cur), "Hear the word");
    let cur = w1, placed = false;
    top.append(pic, ear);
    const line = el("div", "g1line");
    [...w1].forEach(c => line.append(el("span", "g1fixed" + ("aeiou".includes(c) ? " g1vow" : ""), c)));
    const slot = el("div", "g1slot");
    line.append(slot);
    const e = btn("g1tile g1etile", "e", () => {
      if (placed) return;
      placed = true; sfx.good();
      const from = e.getBoundingClientRect(), put = el("div", "g1tile set g1etile", "e");
      slot.classList.add("full"); slot.append(put); e.classList.add("used");
      const to = put.getBoundingClientRect();
      put.animate?.([{ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)` }, { transform: "none" }], { duration: 320, easing: "cubic-bezier(.3,1.2,.5,1)" });
      cur = w2;
      const pic2 = g1Pic(p2); pic2.classList.add("popin"); pic.replaceWith(pic2);
      line.classList.add("win", "g1long"); burst(pic2);
      right.replaceChildren(el("div", "g1note on", `<b>${w1}</b> ➜ <b>${w2}</b>`));
      say(w2);
      ctx.later(next, 2300);
    }, "the letter e");
    e.style.setProperty("--k", g1Pal[3]);
    left.append(top, line);
    right.append(el("div", "g1bank", ""));
    right.firstChild.append(e);
    g1Put(ctx, book);
    ctx.prompt(cfg.say);
    ctx.hear(w1);
  });
}

/* ---- tap once for each part (a drum) or each sound (a pad), then check ---- */
function g1TapRound(ctx, q, cfg, done) {
  const { book, left, right } = g1Book("g1tap");
  const top = el("div", "g1top"), dots = el("div", "g1dots"), n = q.parts.split("·").length;
  top.append(g1Pic(q.pic), g1Ear(q.w));
  const word = el("div", "g1lines g1big", cfg.sounds && store.voice ? "&nbsp;" : q.w);
  left.append(top, word, dots);
  let count = 0, over = false;
  const draw = () => dots.replaceChildren(...range(1, count).map(k => { const d = el("i", "popin"); d.style.background = g1Pal[(k * 2) % g1Pal.length]; return d; }));
  const drum = btn("g1drum", cfg.sounds ? g1Draw.pad : g1Draw.drum, () => {
    if (over || count >= 6) return;
    count++; sfx.pop(); draw();
    drum.animate?.([{ transform: "scale(1)" }, { transform: "scale(.92)" }, { transform: "scale(1)" }], 160);
  }, cfg.sounds ? "Tap for one sound" : "Tap the drum");
  const ok = ib("✅", "Check", () => {
    if (over) return;
    if (count !== n) { wrong(drum); count = 0; ctx.later(draw, 350); return; }
    over = true; sfx.good(); burst(dots);
    word.innerHTML = q.parts.split("·").map((p, k) => `<span class="g1part" style="--k:${g1Pal[(k * 2 + 2) % g1Pal.length]}">${p}</span>`).join("");
    word.classList.add("popin");
    say(q.w);
    ctx.later(done, 2100);
  }, "pill go g1check");
  drum.dataset.n = n;
  right.append(drum, ok);
  g1Put(ctx, book);
  ctx.prompt(q.say || cfg.say);
  ctx.hear(q.w);
}
function g1Tap(ctx, cfg) {
  g1Rounds(ctx, sample(cfg.items, Math.min(cfg.n || 6, cfg.items.length)).map(([pic, w, parts]) => ({ pic, w, parts })), (q, i, next) => g1TapRound(ctx, q, cfg, next));
}
/* Sound Detective: by ear. Is the vowel long or short? Then tap out each sound. */
function g1Detective(ctx, cfg) {
  const a = sample(cfg.vowels, cfg.n), b = sample(cfg.sounds, cfg.n), items = [];
  a.forEach((x, k) => { items.push({ v: x }); if (b[k]) items.push({ s: b[k] }); });
  g1Rounds(ctx, items.slice(0, cfg.n * 2), (it, i, next) => {
    if (it.s) return g1TapRound(ctx, { pic: it.s[0], w: it.s[1], parts: it.s[2] }, { sounds: true, say: "Tap one time for each sound you hear. Then tap Check." }, next);
    const [w, v, long] = it.v;
    g1PickRound(ctx, { pic: "👂", hear: w, t: store.voice ? "A long vowel says its name." : `<b>${w}</b>`, q: "Is the vowel long or short?", ok: long ? "long" : "short", no: [long ? "short" : "long"], reveal: `<b>${w}</b> has a ${long ? "long" : "short"} <b>${v}</b>.` }, { say: "Listen to the word. Is the vowel long or short?" }, next);
  });
}

/* ---- sort word cards into baskets: tap a basket, or drag the card to it ---- */
function g1Sort(ctx, cfg) {
  const items = sample(cfg.items, Math.min(cfg.n || 8, cfg.items.length));
  const { book, left, right } = g1Book("g1sort");
  const hold = el("div", "g1hold"), bins = el("div", "g1bins");
  let cur = null, i = 0, busy = false;
  const binEls = cfg.bins.map(([k, icon, name, hint], n) => {
    const e = btn("g1bin", `<span class="ic">${g1Look(icon, true)}</span><b>${name}</b><small>${hint}</small><span class="in"></span>`, () => drop(k, e), name);
    e.style.setProperty("--k", g1Pal[[5, 0, 3][n]]);
    bins.append(e);
    return e;
  });
  function drop(k, e) {
    if (busy || !cur) return;
    const [w, right2] = items[i];
    if (cur) cur.style.transform = "";
    if (k !== right2) return wrong(e);
    busy = true; sfx.good(); burst(e);
    e.querySelector(".in").append(el("span", "", w));
    cur.remove(); cur = null; i++;
    ctx.later(next, 500);
  }
  function next() {
    busy = false;
    ctx.pips(i, items.length);
    if (i >= items.length) return ctx.done();
    const me = cur = el("div", "g1card popin", items[i][0]);
    hold.replaceChildren(me);
    binEls.forEach((b, k) => b.toggleAttribute("data-ok", cfg.bins[k][0] === items[i][1]));
    let sx, sy;
    me.onpointerdown = ev => { sx = ev.clientX; sy = ev.clientY; try { me.setPointerCapture(ev.pointerId); } catch (e) {} me.classList.remove("popin"); };
    me.onpointermove = ev => { if (sx !== undefined) me.style.transform = `translate(${ev.clientX - sx}px,${ev.clientY - sy}px)`; };
    me.onpointerup = me.onpointercancel = ev => {
      if (sx === undefined) return;
      sx = undefined;
      const hit = binEls.findIndex(b => { const r = b.getBoundingClientRect(); return ev.clientX > r.left && ev.clientX < r.right && ev.clientY > r.top && ev.clientY < r.bottom; });
      if (hit >= 0) drop(cfg.bins[hit][0], binEls[hit]); else me.style.transform = "";
    };
  }
  left.append(hold);
  right.append(bins);
  g1Put(ctx, book);
  ctx.prompt(cfg.say);
  next();
}

/* ---- Read Aloud: read to a grown-up, then once more, smoother. The app cannot hear it. ---- */
function g1Aloud(ctx, cfg) {
  const p = pick(cfg.items), { book, left, right } = g1Book("g1story g1aloud");
  left.append(el("h2", "g1head", p.head));
  const body = el("div", "g1lines g1text");
  body.append(g1Pic(p.pic, "g1float"));
  body.insertAdjacentHTML("beforeend", p.text);
  left.append(body);
  const stars = el("div", "g1reads", "<i>1</i><i>2</i>");
  let go = 0;
  const b = ib("📖", "I read it!", () => {
    if (go >= 2) return;
    sfx.good(); burst(b);
    stars.children[go].classList.add("on");
    go++; ctx.pips(go, 2);
    if (go === 2) return ctx.later(() => ctx.done(), 900);
    b.querySelector(".tx").textContent = "I read it again!";
    ctx.prompt("Now read it again. Make it smooth, like talking.");
  }, "pill go g1check");
  right.append(stars, b);
  g1Put(ctx, book);
  ctx.pips(0, 2);
  ctx.prompt("Read this out loud to a grown-up.");
}

/* ---- Write About It: sentence starters and tiles. The child chooses, so every finished piece is right. ----
   A piece is { say, head, end, steps: [{ pre, say, opts | from(picks) }] }. */
function g1Write(ctx, cfg) {
  const pieces = sample(cfg.items, Math.min(cfg.n || 1, cfg.items.length)), total = pieces.reduce((s, p) => s + p.steps.length, 0);
  let made = 0;
  g1Rounds(ctx, pieces, (p, pi, next) => {
    const { book, left, right } = g1Book("g1write");
    const picks = [], text = el("div", "g1lines g1text g1mine"), bank = el("div", "g1bank");
    if (p.head) left.append(el("h2", "g1head", p.head));
    left.append(text);
    function draw() {
      ctx.pips(made + picks.length, total);
      text.replaceChildren();
      let open = false, glue = null;
      p.steps.forEach((s, k) => {
        if (open) return;
        /* a full stop or comma stays glued to the words before it */
        const lead = /^[.,!?]/.test(s.pre || "") && glue ? s.pre[0] : "";
        if (lead) glue.append(lead);
        if (s.pre) text.append(el("span", "", s.pre.slice(lead.length)));
        if (k < picks.length) {
          const w = btn("g1wrote", picks[k], () => { sfx.soft(); picks.length = k; draw(); }, "Change it");
          glue = el("span", "g1glue");
          glue.append(w); text.append(glue);
        } else { text.append(el("b", "g1blank", "&nbsp;")); open = true; }
      });
      if (picks.length === p.steps.length && glue) glue.append(p.end === undefined ? "." : p.end);
      bank.replaceChildren(); delete bank.dataset.done;
      if (picks.length === p.steps.length) {
        bank.dataset.done = 1;
        text.classList.add("win"); sfx.good(); burst(text);
        bank.append(ib("➡️", pi === pieces.length - 1 ? "All done" : "Next", () => { made += picks.length; next(); }, "pill go g1check"));
        ctx.prompt(p.read || "You wrote it! Read it out loud.");
        return;
      }
      text.classList.remove("win");
      const s = p.steps[picks.length], opts = s.from ? s.from(picks) : s.opts;
      opts.forEach((o, k) => {
        const b = btn("g1tile", o, () => { sfx.pop(); picks.push(o); draw(); });
        b.style.setProperty("--k", g1Pal[(k * 3 + picks.length) % g1Pal.length]);
        bank.append(b);
      });
      ctx.prompt(s.say || p.say);
    }
    right.append(bank);
    g1Put(ctx, book);
    draw();
  });
}

/* ================= the words, sentences and stories ================= */

/* ---- Sentence Builder: [picture, sentence, other right orders] ---- */
const g1Sent = {
  1: [["🐶", "The dog can run."], ["🐸", "A frog can hop."], ["☀️", "The sun is hot."], ["rig:fire", "The truck is red."], ["🐟", "Fish can swim."], ["🐦", "The bird sings."], ["🍎", "I like apples."], ["🌧️", "It is raining."], ["🚌", "The bus is big."], ["🐱", "My cat is soft."], ["🐥", "The chick is little."], ["🌳", "We see a tree."]],
  2: [["🐱", "My cat naps under the bed."], ["🐸", "A frog sat on the log."], ["🍎", "We like apples and plums.", "We like plums and apples."], ["🐦", "The bird is in its nest."], ["rig:dump", "The truck is full of sand."], ["🌧️", "It is wet but we play."], ["🐶", "She wags because she is happy.", "She is happy because she wags."], ["⛅", "The sun is behind a cloud."], ["🐟", "Two fish swim in the pond."], ["🌱", "A seed is in the soil."], ["rig:fire", "A hose is on the truck."], ["🐔", "The hen and her chicks eat."]],
  3: [["🐶", "Where is the little dog?"], ["🚲", "Can Ana ride a bike?"], ["🐸", "Did Tom see the frog?"], ["🍎", "Do you like red apples?"], ["🏠", "Does Mia live in Texas?"], ["rig:fire", "Who drives the fire truck?"], ["🐱", "Is Max under the bed?"], ["🌱", "When will the seeds grow?"], ["🐦", "What does a bird eat?"], ["🚌", "Will Ben ride the bus?"], ["🏖️", "Did Mia go to Florida?"], ["🐥", "How many chicks are there?"]]
};

/* ---- Read and Answer: { pic, text, qs: [[question, right, wrong, wrong]] } ---- */
const g1Stories = {
  1: [
    { pic: "sc:pup_yard", text: "Pip is a little puppy. She digs a hole in the yard. She hides her red ball in it.", qs: [["Who is Pip?", "a puppy", "a kitten", "a duck"], ["What does Pip hide?", "a ball", "a bone", "a shoe"], ["Where does Pip dig?", "in the yard", "in the park", "in the house"]] },
    { pic: "sc:garden_beans", text: "Ana has a garden. She plants beans in the soil. She waters them every day.", qs: [["Who has a garden?", "Ana", "Tom", "Pip"], ["What does Ana plant?", "beans", "corn", "plums"], ["Where does she plant them?", "in the soil", "in a cup", "in the sand"]] },
    { pic: "sc:fire_station", text: "The fire truck is big and red. It has a long hose. It parks at the fire station.", qs: [["What color is the fire truck?", "red", "blue", "green"], ["What does the fire truck have?", "a long hose", "a small bed", "a big sail"], ["Where does it park?", "at the fire station", "at the farm", "at the pond"]] },
    { pic: "sc:rainy_boots", text: "It is a rainy day. Tom puts on his yellow boots. He jumps in a puddle by the gate.", qs: [["Who puts on boots?", "Tom", "Ana", "Max"], ["What does Tom put on?", "yellow boots", "a red hat", "blue socks"], ["Where is the puddle?", "by the gate", "by the bed", "by the bus"]] },
    { pic: "sc:digger_dump", text: "Sam drives the digger. He scoops up a lot of dirt. He puts it in a dump truck.", qs: [["Who drives the digger?", "Sam", "Ben", "Mia"], ["What does Sam scoop up?", "dirt", "snow", "hay"], ["Where does he put it?", "in a dump truck", "in a pond", "in a box"]] },
    { pic: "sc:farm_hens", text: "Mia is on the farm. She feeds the hens some corn. The hens run to her.", qs: [["Where is Mia?", "on the farm", "at the store", "on the bus"], ["What does Mia feed the hens?", "corn", "fish", "cake"], ["Who runs to Mia?", "the hens", "the pigs", "the cows"]] },
    { pic: "sc:duck_pond", text: "A duck swims on the pond. She has six ducklings. They swim in a line behind her.", qs: [["Where does the duck swim?", "on the pond", "in the tub", "in the sea"], ["How many ducklings are there?", "six", "two", "ten"], ["Who swims behind the duck?", "the ducklings", "the frogs", "the fish"]] }
  ],
  2: [
    { pic: "sc:pup_bowl", text: "Pip the puppy cannot find her ball. She looks under the bed. She looks behind the chair. Then she sees it in her water bowl! Pip wags her tail.", qs: [["What is Pip looking for?", "her ball", "her bone", "her bed"], ["Where does Pip find it?", "in her water bowl", "under the bed", "behind the chair"], ["How does Pip feel at the end?", "happy", "sad", "sleepy"]] },
    { pic: "sc:garden_worm", text: "Ben and his grandpa work in the garden. They pull the weeds and water the plants. A fat worm wiggles in the dirt. Ben laughs. He likes to help.", qs: [["Where does the story happen?", "in the garden", "at the store", "in the kitchen"], ["Who works with Ben?", "his grandpa", "his sister", "his friend"], ["How does Ben feel?", "happy", "mad", "grumpy"]] },
    { pic: "sc:fire_school", text: "Today a fire truck came to our school. A firefighter let us sit in the big seat. She showed us the long ladder. We all cheered when she rang the bell. It was the best day!", qs: [["Where does the story happen?", "at school", "at the zoo", "at the beach"], ["What did the firefighter show the kids?", "the long ladder", "a new book", "her lunch"], ["How did the kids feel?", "excited", "bored", "sad"]] },
    { pic: "sc:rain_bike", text: "Rain tapped on the window all morning. Mia wanted to ride her bike. She sat by the door and sighed. Then the sun came out. Mia grabbed her helmet and ran outside.", qs: [["How does Mia feel when it rains?", "sad", "glad", "silly"], ["What does Mia want to do?", "ride her bike", "read a book", "bake a cake"], ["What happens at the end?", "The sun comes out.", "It starts to snow.", "Mia takes a nap."]] },
    { pic: "sc:building_site", text: "Sam and his dad stop to watch the building site. A crane lifts a long beam high in the air. A cement mixer pours gray cement. Sam claps his hands. He wants to build things one day too.", qs: [["Where does the story happen?", "at a building site", "at a farm", "at a lake"], ["What does the crane lift?", "a long beam", "a red car", "a big rock"], ["How does Sam feel?", "excited", "sleepy", "grumpy"]] },
    { pic: "sc:eggs_basket", text: "It is early morning on the farm. Ana helps collect the eggs. She puts them in a basket very gently. One egg is still warm. Ana smiles and shows her mom.", qs: [["Where does the story happen?", "on a farm", "in a city", "at a pool"], ["What does Ana collect?", "eggs", "apples", "sticks"], ["How does Ana feel?", "happy", "angry", "bored"]] }
  ],
  3: [
    { pic: "sc:socks_basket", text: "Pip the puppy wanted to play, but Tom had to clean his room first. Pip picked up a sock and dropped it in the basket. Then she picked up another one. Tom laughed and cleaned faster. Soon the room was neat, and they ran outside to play.", qs: [["Why did Tom have to wait to play?", "He had to clean his room.", "He was sick.", "It was raining."], ["How did Pip help?", "She put socks in the basket.", "She barked at the door.", "She hid the toys."], ["What is the lesson?", "Working together makes a job go faster.", "Puppies should not play.", "Socks belong outside."]] },
    { pic: "sc:carrots_cut", text: "Mia planted carrot seeds in the spring. She wanted carrots right away, but nothing came up. Her grandma said, \"Good things take time.\" So Mia watered the seeds every day and waited. At last, green tops poked out of the soil. In the summer, Mia pulled up sweet orange carrots.", qs: [["Why did nothing come up at first?", "Seeds need time to grow.", "Mia forgot to plant them.", "A bird ate the seeds."], ["What did Mia do while she waited?", "She watered the seeds.", "She dug them up.", "She planted beans."], ["What is the lesson?", "Good things take time.", "Carrots grow in one day.", "Never plant seeds."]] },
    { pic: "sc:cat_tree", text: "The bell rang at the fire station. A cat was stuck high in a tree, and a little boy was crying. The firefighters drove over and raised the long ladder. One firefighter climbed up slowly and spoke softly to the cat. She carried it down safely. The boy hugged his cat and said thank you.", qs: [["Why was the boy crying?", "His cat was stuck in a tree.", "He lost his shoe.", "He fell off his bike."], ["Why did the firefighter speak softly?", "to keep the cat calm", "to let the boy sleep", "because she was tired"], ["What is the lesson?", "Helpers come when we need them.", "Cats should live in trees.", "Ladders are too tall."]] },
    { pic: "sc:fort", text: "Ben was grumpy because the rain stopped his soccer game. His sister Ana said, \"Let's make a fort!\" They put blankets over the chairs and read books inside with a flashlight. They ate apple slices and told jokes. Ben forgot all about the game. A rainy day can be fun after all.", qs: [["Why was Ben grumpy?", "The rain stopped his game.", "He lost his book.", "Ana took his ball."], ["Why did Ben forget about the game?", "He was having fun.", "He fell asleep.", "He went to school."], ["What is the lesson?", "You can make a bad day better.", "Rain is always bad.", "Never play soccer."]] },
    { pic: "sc:playground", text: "The crew was building a new playground. Sam the builder measured each board two times before he cut it. A new helper asked, \"Why do you measure twice?\" Sam said, \"If I cut it wrong, I waste the wood.\" When they finished, every board fit just right. The slide and the swings were strong and safe.", qs: [["Why does Sam measure two times?", "so he does not waste wood", "so he can go home early", "because he forgot the number"], ["What was the crew building?", "a playground", "a bridge", "a barn"], ["What is the lesson?", "Careful work turns out right.", "Fast work is always best.", "Wood is hard to find."]] },
    { pic: "sc:goat_gate", text: "Tom's job on the farm was to close the gate. One day he was in a hurry and left it open. The goats walked out and ate the lettuce in the garden! Tom helped his dad bring the goats back. Then he helped plant new lettuce. Now Tom checks the gate every time.", qs: [["Why did the goats get out?", "Tom left the gate open.", "The fence fell down.", "The goats jumped over."], ["What did the goats eat?", "the lettuce", "the corn", "the hay"], ["What is the lesson?", "Do your job with care.", "Goats are bad pets.", "Gates should stay open."]] }
  ]
};

/* ---- True Stories: fact pages with a heading ---- */
const g1Facts = {
  1: [
    { head: "Fire Trucks", pic: "sc:fire_road", text: "A fire truck carries water and hoses. It has a tall ladder. Its siren tells cars to move over.", qs: [["What is this page about?", "fire trucks", "farm animals", "rainy days"], ["What does the siren do?", "It tells cars to move over.", "It sprays water.", "It lifts the ladder."], ["What does the picture show?", "a fire truck", "a bus", "a boat"]] },
    { head: "A Seed Grows", pic: "sc:seed_cut", text: "A seed needs soil, water, and sun. First a root grows down. Then a stem grows up.", qs: [["What is this page about?", "how a seed grows", "how to bake bread", "how birds fly"], ["What does a seed need?", "soil, water, and sun", "milk and bread", "sand and rocks"], ["What grows first?", "a root", "a flower", "a leaf"]] },
    { head: "Diggers", pic: "sc:digger_big", text: "A digger has a long arm. A bucket at the end scoops up dirt. The driver sits in the cab.", qs: [["What is this page about?", "diggers", "ducks", "trains"], ["What scoops up the dirt?", "the bucket", "the cab", "the driver"], ["Where does the driver sit?", "in the cab", "in the bucket", "on the arm"]] },
    { head: "Frogs", pic: "sc:frog_pond", text: "Frogs live near water. They have strong back legs for jumping. They catch bugs with a sticky tongue.", qs: [["What is this page about?", "frogs", "fish", "birds"], ["What helps a frog jump?", "strong back legs", "a long tail", "big ears"], ["What do frogs catch?", "bugs", "apples", "fish"]] },
    { head: "Why We Recycle", pic: "sc:recycle_bins", text: "We recycle cans, paper, and glass. Old things are made into new things. This makes less trash.", qs: [["What is this page about?", "recycling", "cooking", "sleeping"], ["What do we recycle?", "cans, paper, and glass", "socks, shoes, and hats", "rocks, sand, and mud"], ["What happens to the old things?", "They are made into new things.", "They are put in a pond.", "They are lost."]] }
  ],
  2: [
    { head: "How a Fire Truck Helps", pic: "sc:fire_road", text: "A fire truck is like a tool box on wheels. It carries hoses, ladders, and a big tank of water. A pump pushes the water through the hose. Firefighters ride in the front. Lights and a siren tell other drivers to make room.", qs: [["What does the heading tell you?", "what the page is about", "who wrote the page", "how many pages there are"], ["What pushes the water through the hose?", "a pump", "a ladder", "a siren"], ["Why does the truck have a siren?", "to tell drivers to make room", "to wake up the crew", "to play music"]] },
    { head: "From Seed to Plant", pic: "sc:seed_stages", text: "A seed has a tiny plant inside. When the seed gets water, it swells and cracks open. A root grows down to drink water. A stem grows up to find light. Then green leaves open and make food for the plant.", qs: [["What is this page mostly about?", "how a seed becomes a plant", "how to cook beans", "how rain falls"], ["Why does the stem grow up?", "to find light", "to drink water", "to hide"], ["What do the leaves do?", "make food for the plant", "hold the plant down", "keep bugs away"]] },
    { head: "What a Digger Does", pic: "sc:digger_dump", text: "A digger is a machine that moves dirt. Its long arm bends like your arm. The bucket has teeth to break hard ground. The digger turns and drops the dirt into a dump truck. One digger can do the work of many shovels.", qs: [["What does the heading tell you?", "The page is about diggers.", "The page is about dogs.", "The page is a story."], ["Why does the bucket have teeth?", "to break hard ground", "to chew food", "to hold the driver"], ["What does the picture show?", "a digger", "a fire truck", "a shovel"]] },
    { head: "Why We Recycle", pic: "sc:recycle_bins", text: "Trash does not just go away. It fills up big holes in the ground called landfills. When we recycle, old cans and paper are made into new things. That means less trash and fewer trees cut down. Recycling helps keep the Earth clean.", qs: [["What is this page mostly about?", "why we recycle", "how to plant a tree", "where rain comes from"], ["What is a landfill?", "a big hole filled with trash", "a kind of truck", "a new can"], ["How does recycling help?", "It makes less trash.", "It makes more trash.", "It makes rain."]] },
    { head: "Busy Bees", pic: "sc:bees", text: "Bees fly from flower to flower. They drink sweet nectar and carry yellow pollen on their legs. Back at the hive, they turn nectar into honey. Bees help plants make seeds and fruit. Without bees, we would have fewer apples and berries.", qs: [["What is this page mostly about?", "what bees do", "how to make jam", "where bears sleep"], ["What do bees make from nectar?", "honey", "milk", "juice"], ["Why do we need bees?", "They help plants make fruit.", "They keep flowers dry.", "They eat weeds."]] }
  ],
  3: [
    { head: "Water Goes Around", pic: "sc:water_cycle", text: "The sun warms the water in lakes and seas. Some of the water rises into the air as a gas you cannot see. High in the cold sky, it turns into tiny drops and makes clouds. When the drops get heavy, they fall as rain. The rain runs into streams and back to the lakes and seas. Then it all starts again.", qs: [["What is this page mostly about?", "how water moves around the Earth", "how fish swim", "how to stay dry"], ["Why does rain fall?", "The drops get too heavy.", "The sun pushes it down.", "The clouds get too warm."], ["What kind of page is this?", "facts about real things", "a made-up story", "a poem that rhymes"]] },
    { head: "Tools on a Fire Truck", pic: "sc:fire_tools", text: "A fire truck carries many tools. The ladder helps firefighters reach high places. Hoses carry water from the tank or from a hydrant on the street. Air tanks help firefighters breathe where the air is smoky. Each tool has its own spot so the crew can find it fast.", qs: [["What does the heading tell you?", "The page is about fire truck tools.", "The page is a story about a dog.", "The page tells how to drive."], ["Why does each tool have its own spot?", "so the crew can find it fast", "so the truck looks nice", "so the tools stay dry"], ["What helps firefighters reach high places?", "the ladder", "the hose", "the air tank"]] },
    { head: "Building a Road", pic: "sc:road_roller", text: "Building a road takes many machines. First, a bulldozer pushes the dirt flat. Next, dump trucks bring loads of small rocks. Then a paver lays down hot, black asphalt. Last, a road roller drives over it to press it smooth. When the road cools, it is hard enough for cars.", qs: [["What is this page mostly about?", "how a road is built", "how cars are fixed", "how rocks are made"], ["Why does the roller drive over the road?", "to press it smooth", "to cool it off", "to paint the lines"], ["Which machine works first?", "the bulldozer", "the road roller", "the dump truck"]] },
    { head: "Why Leaves Change Color", pic: "sc:fall_tree", text: "In summer, leaves are full of a green color that helps them make food from sunlight. In fall, the days get shorter and cooler. The tree stops making the green color. Then the yellow and orange that were hiding can show. At last the leaves fall, and the tree rests for the winter.", qs: [["What does the heading tell you?", "what the page will explain", "who took the picture", "where the tree lives"], ["Why can we see yellow and orange in fall?", "The green color goes away.", "The rain paints the leaves.", "The leaves get wet."], ["What kind of page is this?", "facts about real things", "a made-up story", "a list of rules"]] },
    { head: "A Can Comes Back", pic: "sc:can_back", text: "What happens to a can after you recycle it? A truck takes it to a recycling center. There, machines sort the cans from the paper and glass. The cans are crushed, melted, and rolled into thin sheets of metal. The sheets are made into new cans. Soon a new can is back on a store shelf!", qs: [["What is this page mostly about?", "what happens to a recycled can", "how to open a can", "how glass is made"], ["Why are the cans melted?", "to make new cans from them", "to throw them away", "to turn them into glass"], ["What happens first?", "A truck takes the can away.", "The can is melted.", "The can goes to a store."]] }
  ]
};

/* ---- Fix the Sentence: [as written, as it should be] ---- */
const g1Mend = {
  1: [["the dog runs fast.", "The dog runs fast."], ["my cat is soft.", "My cat is soft."], ["we like to play.", "We like to play."], ["the sun is hot.", "The sun is hot."], ["i see a red truck.", "I see a red truck."], ["she has a big hat.", "She has a big hat."], ["trucks are very strong.", "Trucks are very strong."], ["it is a rainy day.", "It is a rainy day."], ["he can ride a bike.", "He can ride a bike."], ["frogs hop in the pond.", "Frogs hop in the pond."]],
  2: [["The cat sat on the mat", "The cat sat on the mat."], ["We went to the park", "We went to the park."], ["I like red apples", "I like red apples."], ["The bus is yellow", "The bus is yellow."], ["My dog can jump high", "My dog can jump high."], ["The digger dug a big hole", "The digger dug a big hole."], ["It is time for lunch", "It is time for lunch."], ["Birds make nests in trees", "Birds make nests in trees."], ["the fire truck is red.", "The fire truck is red."], ["we plant seeds in spring.", "We plant seeds in spring."], ["my boots are wet.", "My boots are wet."]],
  3: [["the frog can hop", "The frog can hop."], ["Where is my hat.", "Where is my hat?"], ["Can you see the bird.", "Can you see the bird?"], ["what is your name", "What is your name?"], ["My friend ana has a dog.", "My friend Ana has a dog."], ["We saw tom at the park.", "We saw Tom at the park."], ["I have a cat a dog and a fish.", "I have a cat, a dog, and a fish."], ["We need eggs milk and bread.", "We need eggs, milk, and bread."], ["I see red blue and green kites.", "I see red, blue, and green kites."], ["School starts on monday.", "School starts on Monday."], ["It is hot in july.", "It is hot in July."], ["I lik my bike.", "I like my bike."], ["She haz a red hat.", "She has a red hat."], ["do you like plums", "Do you like plums?"], ["sam and i like trucks.", "Sam and I like trucks."]]
};

/* ---- word building: ["sound|tiles", picture] ---- */
const g1Pairs = {
  1: [["sh|i|p", "🚢"], ["sh|o|p", "🛒"], ["sh|e|l|l", "🐚"], ["ch|o|p", "🪓"], ["ch|i|c|k", "🐥"], ["ch|a|t", "💬"], ["ch|e|s|s", "♟️"]],
  2: [["th|r|ee", "3️⃣"], ["th|i|n|k", "🤔"], ["wh|a|l|e", "🐳"], ["wh|ee|l", "🛞"], ["wh|ea|t", "🌾"], ["th|i|s", "👂"], ["th|a|t", "👂"], ["th|e|n", "👂"], ["wh|e|n", "👂"], ["th|e|m", "👂"]],
  3: [["f|i|sh", "🐟"], ["d|i|sh", "🍽️"], ["b|a|th", "art:bath"], ["b|r|u|sh", "🖌️"], ["l|u|n|ch", "🥪"], ["p|ea|ch", "🍑"], ["b|ea|ch", "🏖️"], ["t|ee|th", "art:teeth"], ["m|a|th", "➕"], ["t|r|a|sh", "🗑️"]]
};
const g1Blends = {
  1: [["st|o|p", "🛑"], ["st|a|r", "⭐"], ["st|e|p", "art:step"], ["bl|o|c|k", "art:toyblock"], ["bl|a|c|k", "⚫"], ["fl|a|g", "🚩"], ["fl|y", "🪰"]],
  2: [["tr|ee", "🌳"], ["tr|u|c|k", "🚚"], ["tr|ai|n", "🚂"], ["gr|a|p|e", "🍇"], ["gr|ee|n", "🟢"], ["gr|i|n", "😁"], ["sn|ai|l", "🐌"], ["sn|a|c|k", "art:snack"], ["sn|ow", "❄️"]],
  3: [["str|i|n|g", "🧵"], ["str|ee|t", "🛣️"], ["str|aw", "🥤"], ["str|o|n|g", "💪"], ["str|i|p|e", "🦓"], ["spl|a|sh", "💦"], ["scr|u|b", "🧽"], ["scr|ew", "🔩"], ["spr|ay", "🚿"]]
};
const g1Teams = {
  1: [["r|*ai|n", "🌧️"], ["tr|*ai|n", "🚂"], ["sn|*ai|l", "🐌"], ["m|*ai|l", "✉️"], ["p|*ai|nt", "🎨"], ["s|*ai|l", "art:sail"], ["b|*ee", "🐝"], ["tr|*ee", "🌳"], ["f|*ee|t", "👣"], ["sh|*ee|p", "🐑"], ["wh|*ee|l", "🛞"], ["thr|*ee", "3️⃣"]],
  2: [["b|*oa|t", "⛵"], ["g|*oa|t", "🐐"], ["s|*oa|p", "🧼"], ["c|*oa|t", "🧥"], ["t|*oa|st", "art:toast"], ["l|*ea|f", "🍃"], ["s|*ea|l", "🦭"], ["b|*ea|n", "🫘"], ["p|*ea|ch", "🍑"], ["t|*ea", "🍵"], ["b|*ea|ch", "🏖️"]],
  3: [["m|*oo|n", "🌙"], ["sp|*oo|n", "🥄"], ["b|*oo|t", "🥾"], ["b|*oo|k", "📖"], ["h|*ou|se", "🏠"], ["m|*ou|se", "🐭"], ["cl|*ou|d", "☁️"], ["m|*ou|th", "👄"], ["c|*ow", "🐮"], ["*ow|l", "🦉"], ["sn|*ow", "❄️"], ["br|*ow|n", "🟤"]]
};

/* ---- Silent E: [word, picture, word with e, picture] ---- */
const g1E = {
  1: [["can", "🥫", "cane", "🦯"], ["man", "👨", "mane", "🦁"], ["pan", "🍳", "pane", "🪟"], ["plan", "art:plan", "plane", "✈️"], ["kit", "🧰", "kite", "🪁"], ["pin", "📌", "pine", "🌲"]],
  2: [["not", "🚫", "note", "📝"], ["rod", "🎣", "rode", "🚴"], ["cub", "🐻", "cube", "🧊"], ["tub", "🛁", "tube", "🧪"], ["cut", "✂️", "cute", "🐥"], ["hug", "🤗", "huge", "art:huge"]]
};
const g1EPick = [...g1E[1], ...g1E[2]].flatMap(([a, pa, b, pb]) => [{ pic: pa, ok: a, no: [b], t: "___" }, { pic: pb, ok: b, no: [a], t: "___" }]).map(q => ({ ...q, big: true, yes: q.ok }));

/* ---- Word Endings: [sentence, right, wrong, wrong] ---- */
const g1Ends = {
  1: [["The dog ___ fast.", "runs", "run", "running"], ["I ___ to school.", "walk", "walks", "walking"], ["She ___ the ball.", "kicks", "kick", "kicking"], ["We ___ in the pool.", "swim", "swims", "swimming"], ["The bird ___ a song.", "sings", "sing", "singing"], ["They ___ with blocks.", "play", "plays", "playing"], ["He ___ his dog.", "pets", "pet", "petting"], ["The frogs ___ in the pond.", "jump", "jumps", "jumping"], ["My cat ___ on my bed.", "sleeps", "sleep", "sleeping"], ["The sun ___ on us.", "shines", "shine", "shining"]],
  2: [["The dog is ___ fast.", "running", "run", "runs"], ["We are ___ a song.", "singing", "sing", "sings"], ["The baby is ___.", "sleeping", "sleep", "sleeps"], ["I am ___ a book.", "reading", "read", "reads"], ["The ducks are ___.", "swimming", "swim", "swims"], ["She is ___ a cake.", "baking", "bake", "bakes"], ["The rain is ___.", "falling", "fall", "falls"], ["He is ___ the ball.", "kicking", "kick", "kicks"], ["They are ___ a tower.", "building", "build", "builds"], ["The digger is ___ a hole.", "digging", "dig", "digs"]],
  3: [["Yesterday I ___ to the park.", "walked", "walk", "walking"], ["Last night it ___ a lot.", "rained", "rain", "raining"], ["We ___ a tree last week.", "planted", "plant", "planting"], ["Yesterday the dog ___ over the log.", "jumped", "jump", "jumping"], ["Last week she ___ her room.", "painted", "paint", "painting"], ["He ___ me fix my bike yesterday.", "helped", "help", "helping"], ["Yesterday the truck ___ the dirt.", "dumped", "dump", "dumping"], ["Last night Mom ___ the door for us.", "opened", "open", "opening"], ["We ___ at the stars last night.", "looked", "look", "looking"], ["Yesterday the crew ___ the fire truck.", "washed", "wash", "washing"]]
};

/* ---- One or Many: [picture, one, many, wrong spellings] ---- */
const g1Many = {
  1: [["🐱", "cat", "cats", "cates"], ["🐶", "dog", "dogs", "doges"], ["🚚", "truck", "trucks", "truckes"], ["🌳", "tree", "trees", "treees"], ["🐦", "bird", "birds", "birdes"], ["🍎", "apple", "apples", "appls"], ["🐸", "frog", "frogs", "froges"], ["🐔", "hen", "hens", "henes"], ["art:bug", "bug", "bugs", "buges"], ["🌸", "flower", "flowers", "floweres"]],
  2: [["📦", "box", "boxes", "boxs"], ["🦊", "fox", "foxes", "foxs"], ["🚌", "bus", "buses", "buss"], ["🍽️", "dish", "dishes", "dishs"], ["🍑", "peach", "peaches", "peachs"], ["🥛", "glass", "glasses", "glasss"], ["🖌️", "brush", "brushes", "brushs"], ["👗", "dress", "dresses", "dresss"], ["⌚", "watch", "watches", "watchs"], ["🥪", "sandwich", "sandwiches", "sandwichs"]],
  3: [["🦶", "foot", "feet", "foots", "feets"], ["🦷", "tooth", "teeth", "tooths", "teeths"], ["🐭", "mouse", "mice", "mouses", "mices"], ["👨", "man", "men", "mans", "mens"], ["👩", "woman", "women", "womans", "womens"], ["🧒", "child", "children", "childs", "childrens"], ["🐑", "sheep", "sheep", "sheeps", "sheepes"], ["🐟", "fish", "fish", "fishs", "fishies"], ["🍃", "leaf", "leaves", "leafs", "leafes"], ["🦌", "deer", "deer", "deers", "deeres"]]
};
const g1Count = ["", "one", "two", "three", "four"];
const g1ManyQ = lv => ({ n: 6, say: "One or many? Pick the word that fits.", make: () => {
  const [pic, one, many2, ...bad] = pick(g1Many[lv]), k = Math.random() < .3 ? 1 : rnd(2, 4), ok = k === 1 ? one : many2;
  const no = [...new Set([one, many2, ...bad])].filter(x => x !== ok).slice(0, 2);
  return { key: one + k, pic: `<span class="g1many">${many(g1Look(pic, true), k)}</span>`, t: `I see ${g1Count[k]} ___.`, ok, no };
} });

/* ---- Sight Words ---- */
const g1Sight1 = ["said", "was", "they", "have", "with", "what", "were", "there", "when", "your", "come", "some", "here", "want", "of", "has", "his", "her", "him", "had"];
const g1SightHear = { n: 8, say: "Listen. Tap the word you hear.", make: () => { const w = pick(g1Sight1); return { key: w, pic: "👂", hear: w, t: store.voice ? "" : w, big: true, ok: w, no: sample(g1Sight1.filter(x => x !== w), 3) }; } };
const g1Sight = {
  2: [["We play ___ school.", "after", "again", "any"], ["Please read it ___.", "again", "after", "every"], ["I do not have ___ pets.", "any", "by", "how"], ["I will ___ my mom.", "ask", "old", "any"], ["The dog sat ___ the door.", "by", "how", "any"], ["She ___ not find her hat.", "could", "going", "every"], ["I brush my teeth ___ day.", "every", "over", "again"], ["This card is ___ my friend.", "from", "going", "put"], ["Please ___ me the ball.", "give", "going", "know"], ["We are ___ to the park.", "going", "give", "again"], ["___ do you make a kite?", "How", "Any", "Over"], ["I ___ got a new bike.", "just", "old", "how"], ["I ___ how to ride a bike.", "know", "old", "from"], ["Please ___ the dog in.", "let", "live", "old"], ["Fish ___ in water.", "live", "let", "give"], ["My shoes are too ___.", "old", "once", "any"], ["I fed a goat ___.", "once", "old", "every"], ["Please ___ the door.", "open", "over", "old"], ["The frog jumped ___ the log.", "over", "open", "every"], ["I ___ my hat on.", "put", "by", "how"]],
  3: [["A ball is ___.", "round", "thank", "where"], ["Cars ___ at a red light.", "stop", "them", "very"], ["Please ___ your coat with you.", "take", "thank", "then"], ["I ___ you for the gift.", "thank", "think", "then"], ["The ducks are hungry, so we feed ___.", "them", "then", "their"], ["First we wash our hands. ___ we eat.", "Then", "Them", "Their"], ["I ___ it will rain today.", "think", "thank", "then"], ["We ___ to school.", "walk", "which", "where"], ["Birds can ___ high.", "fly", "may", "very"], ["___ I have a drink, please?", "May", "Many", "Very"], ["I wear a coat ___ it is cold.", "because", "would", "people"], ["I ___ like some milk, please.", "would", "where", "which"], ["You ___ look both ways.", "should", "people", "their"], ["___ is my other shoe?", "Where", "Would", "Many"], ["The kids put on ___ boots.", "their", "them", "then"], ["Many ___ ride the bus.", "people", "should", "because"], ["How ___ apples do you have?", "many", "very", "may"], ["Wash your hands ___ you eat.", "before", "their", "which"], ["An elephant is ___ big.", "very", "many", "may"], ["___ book do you want to read?", "Which", "Where", "Very"]]
};
const g1Rows = (rows, more) => rows.map(([t, ok, ...no]) => ({ t, ok, no, ...more }));

/* ---- Naming, Doing, Describing ---- */
const g1BinN = ["n", "🏷️", "Naming", "a person, place or thing"], g1BinD = ["d", "🏃", "Doing", "something you do"], g1BinA = ["a", "🎨", "Describing", "tells what it is like"];
const g1Nouns = ["dog", "truck", "tree", "apple", "ball", "bird", "house", "boat", "flower", "farmer", "pond", "school"].map(w => [w, "n"]);
const g1Verbs = ["run", "jump", "eat", "dig", "sing", "swim", "read", "hop", "sleep", "climb", "kick", "draw"].map(w => [w, "d"]);
const g1Adjs = ["big", "red", "soft", "tall", "wet", "happy", "round", "little", "loud", "sweet", "fuzzy", "tiny"].map(w => [w, "a"]);
const g1InSent = [["The <mark>dog</mark> barks.", "naming word"], ["Birds <mark>fly</mark> south.", "doing word"], ["I have a <mark>red</mark> kite.", "describing word"], ["The <mark>tall</mark> crane lifts a beam.", "describing word"], ["A frog <mark>jumps</mark> in.", "doing word"], ["The <mark>truck</mark> is loud.", "naming word"], ["We <mark>plant</mark> seeds.", "doing word"], ["My <mark>soft</mark> kitten naps.", "describing word"], ["The <mark>farmer</mark> feeds the hens.", "naming word"], ["Rain <mark>falls</mark> on the roof.", "doing word"], ["I ate a <mark>sweet</mark> plum.", "describing word"], ["The <mark>pond</mark> is deep.", "naming word"]]
  .map(([t, ok]) => ({ t, ok, no: ["naming word", "doing word", "describing word"].filter(x => x !== ok) }));

/* ---- Two-Part Words: [first, picture, second, picture, picture of the whole word] ---- */
const g1Two = [["sun", "☀️", "flower", "🌸", "🌻"], ["rain", "🌧️", "bow", "🎀", "🌈"], ["cup", "☕", "cake", "🎂", "🧁"], ["butter", "🧈", "fly", "🪰", "🦋"], ["pan", "🍳", "cake", "🎂", "🥞"], ["sea", "🌊", "shell", "🐚", "🐚"], ["dog", "🐶", "house", "🏠", "🐶🏠"], ["tooth", "🦷", "brush", "🖌️", "🪥"], ["lady", "👩", "bug", "art:bug", "🐞"], ["mail", "✉️", "box", "📦", "📬"], ["bath", "art:bath", "tub", "🛁", "🛁"], ["sail", "art:sail", "boat", "🚤", "⛵"], ["foot", "🦶", "ball", "⚽", "🏈"], ["snow", "❄️", "man", "👨", "⛄"]];
const g1TwoItems = pics => g1Two.map(([a, pa, b, pb, whole], k) => {
  const other = g1Two[(k + 3) % g1Two.length], x = [[other[1], other[0]], [other[3], other[2]]].filter(p => p[1] !== a && p[1] !== b);
  return pics ? { pic: whole, parts: [[pa, a], [pb, b]], extra: x, joiner: "+", yes: a + b } : { show: a + b, parts: [a, b], extra: x.map(p => p[1]), joiner: "+", yes: a + b };
});
const g1TwoReal = [["sunflower", "sunbox", "flowersun"], ["rainbow", "rainfish", "bowrain"], ["cupcake", "cupbug", "cakecup"], ["starfish", "starboat", "fishstar"], ["butterfly", "butterbox", "flybutter"], ["pancake", "panbrush", "cakepan"], ["seashell", "seatub", "shellsea"], ["doghouse", "dogcake", "housedog"], ["toothbrush", "toothbow", "brushtooth"], ["ladybug", "ladyfish", "buglady"], ["mailbox", "mailshell", "boxmail"], ["bathtub", "bathbow", "tubbath"], ["sailboat", "sailbug", "boatsail"], ["football", "footcake", "ballfoot"], ["snowman", "snowtub", "mansnow"]].map(([ok, ...no]) => ({ t: "Two little words can join to make one real word.", ok, no }));

/* ---- Story Order ---- */
const g1Tales = {
  1: [
    [["🌰", "We plant a seed."], ["🌱", "A sprout comes up."], ["🌻", "A flower blooms."]],
    [["☁️", "Dark clouds come."], ["🌧️", "Rain falls."], ["🌈", "A rainbow shines."]],
    [["🥚", "An egg sits in the nest."], ["🐣", "The egg cracks."], ["🐥", "The chick walks."]],
    [["🍞", "Get the bread."], ["🧀", "Put cheese on it."], ["🥪", "Eat the sandwich."]],
    [["🐕", "The dog is muddy."], ["🛁", "The dog gets a bath."], ["✨", "The dog is clean."]],
    [["🌳", "An apple grows on the tree."], ["🍎", "We pick the apple."], ["🥧", "We bake a pie."]]
  ],
  2: [
    [["🔔", "The bell rings at the station."], ["rig:fire", "The fire truck drives out."], ["💦", "The crew sprays water."], ["🏠", "The truck drives back home."]],
    [["rig:digger", "The digger digs a hole."], ["🧱", "The crew lays the bricks."], ["🏠", "The roof goes on top."], ["🔑", "A family moves in."]],
    [["🥚", "A tiny egg sits on a leaf."], ["🐛", "A caterpillar hatches and eats."], ["art:chrysalis", "It rests inside a chrysalis."], ["🦋", "A butterfly flies away."]],
    [["⏰", "I wake up."], ["🥣", "I eat breakfast."], ["🪥", "I brush my teeth."], ["🚌", "I ride the bus to school."]],
    [["🌱", "We plant lettuce seeds."], ["💧", "We water them each day."], ["🥬", "We pick the big leaves."], ["🥗", "We eat a salad."]],
    [["❄️", "Snow falls all night."], ["🧤", "We put on warm mittens."], ["⛄", "We build a snowman."], ["☕", "We drink warm cocoa inside."]]
  ],
  3: [
    ["First, Sam gets a pot of soil.", "Next, he pokes a seed into the soil.", "Then he waters it every day.", "At last, a green sprout pops up."],
    ["The puppy sees a mud puddle.", "She jumps right in.", "Now she is brown from nose to tail.", "So Ana gives her a warm bath."],
    ["First, the dump truck backs up to the digger.", "Next, the digger fills it with dirt.", "Then the dump truck drives to the road.", "Last, it tips the dirt out."],
    ["Mia wants to make a card for Gran.", "First, she folds a sheet of paper.", "Next, she draws a big red flower.", "Last, she writes her name inside."],
    ["Dark clouds fill the sky.", "Soon, raindrops begin to fall.", "Then the sun comes back out.", "Now a rainbow is in the sky."],
    ["The hen sits on her eggs.", "One day, the eggs begin to crack.", "Soon, six wet chicks peek out.", "Now the fluffy chicks follow the hen."]
  ]
};

/* ---- Word Meanings ---- */
const g1Mean = {
  1: g1Rows([["red, blue, green, ___", "yellow", "apple", "run"], ["dog, cat, cow, ___", "pig", "tree", "hat"], ["apple, pear, plum, ___", "grape", "spoon", "sock"], ["car, bus, truck, ___", "van", "bed", "leaf"], ["hat, sock, coat, ___", "shoe", "fork", "bird"], ["one, two, three, ___", "four", "big", "more"], ["rose, tulip, daisy, ___", "sunflower", "carrot", "robin"], ["hammer, saw, drill, ___", "wrench", "pillow", "bread"], ["happy, sad, shy, ___", "mad", "soft", "nine"], ["rain, snow, wind, ___", "fog", "rock", "lamp"]], { q: "Which word belongs in this group?" }),
  2: [["The <mark>enormous</mark> truck could not fit in the garage.", "very big", "very small", "very fast"], ["The puppy was <mark>drenched</mark> after her walk in the rain.", "very wet", "very dry", "very sleepy"], ["Ben was <mark>famished</mark>, so he ate two bowls of soup.", "very hungry", "very tired", "very cold"], ["The kitten was <mark>timid</mark> and hid under the bed.", "shy", "loud", "hungry"], ["We heard the <mark>faint</mark> sound of a bird far away.", "hard to hear", "very loud", "very fast"], ["The snail was <mark>sluggish</mark>. It took all day to cross the path.", "slow", "fast", "loud"], ["Be <mark>cautious</mark> when you cross the street. Look both ways.", "careful", "quick", "silly"], ["The glass is <mark>fragile</mark>, so hold it with two hands.", "easy to break", "very heavy", "very old"], ["The sun was so <mark>brilliant</mark> that we wore hats and sunglasses.", "very bright", "very dark", "very cold"], ["Dad was <mark>weary</mark> after digging all day, so he sat down to rest.", "tired", "happy", "hungry"]].map(([t, ok, ...no]) => ({ t, ok, no, q: `What does ${/<mark>(\w+)/.exec(t)[1]} mean?` })),
  3: [["to look for a long time", "stare", "peek", "blink"], ["to take a quick little look", "peek", "stare", "glare"], ["a little bit wet", "damp", "soaked", "dry"], ["very, very big", "huge", "small", "tall"], ["to run as fast as you can", "sprint", "jog", "stroll"], ["to talk very softly", "whisper", "shout", "sing"], ["to talk very loudly", "shout", "whisper", "hum"], ["very, very cold", "freezing", "cool", "warm"], ["very, very happy", "thrilled", "calm", "grumpy"], ["to eat in tiny bites", "nibble", "gulp", "sip"], ["a very light rain", "drizzle", "storm", "flood"], ["to move very slowly", "crawl", "dash", "hop"]].map(([m, ok, ...no]) => ({ t: m, big: true, q: "Which word means this?", ok, no }))
};

/* ---- Sound Detective: [word, vowel, is it long?] and [picture, word, sounds] ---- */
const g1Vowels = {
  1: [["cap", "a", 0], ["cape", "a", 1], ["mad", "a", 0], ["made", "a", 1], ["tap", "a", 0], ["tape", "a", 1], ["cat", "a", 0], ["cake", "a", 1], ["map", "a", 0], ["gate", "a", 1], ["pin", "i", 0], ["pine", "i", 1], ["kit", "i", 0], ["kite", "i", 1], ["lip", "i", 0], ["bike", "i", 1]],
  2: [["hop", "o", 0], ["hope", "o", 1], ["not", "o", 0], ["note", "o", 1], ["mop", "o", 0], ["bone", "o", 1], ["cub", "u", 0], ["cube", "u", 1], ["tub", "u", 0], ["tube", "u", 1], ["sun", "u", 0], ["mule", "u", 1], ["bed", "e", 0], ["bee", "e", 1], ["pet", "e", 0], ["feet", "e", 1], ["hen", "e", 0], ["seed", "e", 1]],
  3: [["rain", "a", 1], ["ran", "a", 0], ["boat", "o", 1], ["box", "o", 0], ["sheep", "e", 1], ["shell", "e", 0], ["coat", "o", 1], ["clock", "o", 0], ["snail", "a", 1], ["snack", "a", 0], ["light", "i", 1], ["lick", "i", 0], ["team", "e", 1], ["ten", "e", 0], ["June", "u", 1], ["jump", "u", 0]]
};
const g1Sounds = {
  1: [["⬆️", "up", "u·p"], ["🐝", "bee", "b·ee"], ["🥚", "egg", "e·gg"], ["🐱", "cat", "c·a·t"], ["☀️", "sun", "s·u·n"], ["🚢", "ship", "sh·i·p"], ["🐟", "fish", "f·i·sh"], ["🌙", "moon", "m·oo·n"], ["🚌", "bus", "b·u·s"], ["🐶", "dog", "d·o·g"], ["🐮", "cow", "c·ow"], ["🧦", "sock", "s·o·ck"]],
  2: [["🐸", "frog", "f·r·o·g"], ["🚩", "flag", "f·l·a·g"], ["🛑", "stop", "s·t·o·p"], ["💡", "lamp", "l·a·m·p"], ["🥛", "milk", "m·i·l·k"], ["✋", "hand", "h·a·n·d"], ["⛺", "tent", "t·e·n·t"], ["⛵", "boat", "b·oa·t"], ["🌧️", "rain", "r·ai·n"], ["🐑", "sheep", "sh·ee·p"], ["❄️", "snow", "s·n·ow"], ["🦆", "duck", "d·u·ck"]],
  3: [["🌱", "plant", "p·l·a·n·t"], ["🚚", "truck", "t·r·u·ck"], ["🐌", "snail", "s·n·ai·l"], ["🟢", "green", "g·r·ee·n"], ["🚂", "train", "t·r·ai·n"], ["☁️", "cloud", "c·l·ou·d"], ["🖌️", "brush", "b·r·u·sh"], ["🦀", "crab", "c·r·a·b"], ["🥁", "drum", "d·r·u·m"], ["💦", "splash", "s·p·l·a·sh"], ["🛣️", "street", "s·t·r·ee·t"], ["😴", "sleep", "s·l·ee·p"]]
};

/* ---- Clap the Parts: [picture, word, parts] ---- */
const g1Claps1 = [["🐱", "cat", "cat"], ["🐶", "dog", "dog"], ["☀️", "sun", "sun"], ["🐸", "frog", "frog"], ["🚚", "truck", "truck"], ["🌳", "tree", "tree"], ["🐯", "tiger", "ti·ger"], ["🍎", "apple", "ap·ple"], ["🐰", "rabbit", "rab·bit"], ["🐶", "puppy", "pup·py"], ["🌸", "flower", "flow·er"], ["rig:digger", "digger", "dig·ger"], ["🐢", "turtle", "tur·tle"], ["🐵", "monkey", "mon·key"], ["🥕", "carrot", "car·rot"], ["✏️", "pencil", "pen·cil"], ["🪟", "window", "win·dow"], ["🌈", "rainbow", "rain·bow"]];
const g1Claps3 = [["🍌", "banana", "ba·na·na"], ["🐘", "elephant", "el·e·phant"], ["🦋", "butterfly", "but·ter·fly"], ["🍅", "tomato", "to·ma·to"], ["☂️", "umbrella", "um·brel·la"], ["🍓", "strawberry", "straw·ber·ry"], ["rig:dozer", "bulldozer", "bull·doz·er"], ["🦘", "kangaroo", "kan·ga·roo"], ["🐙", "octopus", "oc·to·pus"], ["🥔", "potato", "po·ta·to"], ["🚲", "bicycle", "bi·cy·cle"], ["🌻", "sunflower", "sun·flow·er"]];
const g1Claps4 = [["🍉", "watermelon", "wa·ter·mel·on"], ["🐛", "caterpillar", "cat·er·pil·lar"], ["🚁", "helicopter", "hel·i·cop·ter"], ["🐊", "alligator", "al·li·ga·tor"], ["🥑", "avocado", "av·o·ca·do"]];

/* ---- Read Aloud ---- */
const g1Passages = {
  1: [
    { head: "My Dog", pic: "sc:pup_ball", text: "I have a dog. My dog is big. He can run fast. I love my dog." },
    { head: "The Pond", pic: "sc:pond_log", text: "I see a pond. A duck swims on it. A frog sits on a log. It is a nice day." },
    { head: "The Red Truck", pic: "sc:fire_station", text: "Look at the red truck. It is a fire truck. It has a bell. Ding, ding, ding!" }
  ],
  2: [
    { head: "A Rainy Day", pic: "sc:rainy_boots", text: "Drip, drop! Rain falls on the roof. Ana puts on her coat and her boots. She runs out to the yard. Splash! She jumps in a puddle. Rainy days are fun." },
    { head: "The Garden", pic: "sc:garden_beans", text: "Tom has a little garden. He plants seeds in a row. He gives them water each day. Soon green leaves pop up. Tom can't wait to pick his beans." },
    { head: "At the Site", pic: "sc:digger_dump", text: "The digger is hard at work. It scoops up a load of dirt. Then it turns and drops it in the truck. The truck drives away. Soon there will be a new road." }
  ],
  3: [
    { head: "The Lost Mitten", pic: "sc:pup_mitten", text: "Mia looked all over for her blue mitten. It was not in her coat pocket. It was not under her bed. \"Where can it be?\" she asked. Just then, her puppy trotted in with something blue in her mouth. \"You found it!\" Mia laughed. She gave the puppy a big hug." },
    { head: "Morning on the Farm", pic: "sc:farm_morning", text: "The sun peeks over the hill, and the farm wakes up. The rooster crows from the fence. Cows walk slowly to the barn to be milked. Hens peck at the corn on the ground. Ben fills the water tubs and waves to his dad on the tractor. It will be a busy day." },
    { head: "The Bridge Builders", pic: "sc:bridge_build", text: "A new bridge is going up over the river. Big trucks bring steel beams to the site. A tall crane lifts each beam into place. Workers in hard hats bolt the beams together. Day by day, the bridge grows longer. One day soon, cars will drive across it." }
  ]
};

/* ---- ABC Order ---- */
const g1AbcWords = ["ant", "bee", "cat", "dog", "egg", "fox", "goat", "hen", "jam", "kite", "leaf", "moon", "nest", "owl", "pig", "rain", "sun", "tree", "van", "web", "yak", "zoo"];
const g1AbcSame = [["bag", "bed", "big", "box", "bus"], ["sand", "seed", "sit", "sock", "sun"], ["pan", "pen", "pig", "pot", "pup"], ["tap", "ten", "tip", "top", "tub"], ["hat", "hen", "hill", "hop", "hug"], ["map", "met", "mix", "mop", "mud"], ["dad", "den", "dig", "dog", "duck"], ["fan", "fed", "fin", "fox", "fun"], ["lap", "leg", "lip", "log", "lunch"]];
const g1AbcStrip = '<span class="g1abc">a b c d e f g h i j k l m n o p q r s t u v w x y z</span>';
const g1Abc = lv => ({ n: 4, kind: "card", make: () => ({ show: g1AbcStrip, parts: (lv === 3 ? sample(pick(g1AbcSame), 4) : sample(g1AbcWords, lv + 2)).sort(), say: lv === 3 ? "These start the same. Look at the next letter. Put them in ABC order." : "Put the words in ABC order." }) });

/* ---- Write About It ---- */
const g1Why = {
  dogs: ["they are playful", "they are soft", "they wag their tails"], apples: ["they are sweet", "they are crunchy", "they are good for me"], trains: ["they are fast", "they are long", "they go far"],
  summer: ["it is warm", "I can swim", "the days are long"], winter: ["I like snow", "I wear my warm hat", "I drink cocoa"], spring: ["flowers bloom", "baby birds hatch", "I can plant seeds"], fall: ["the leaves change color", "apples are ripe", "the air is cool"],
  cat: ["it purrs", "it is soft", "it naps on my lap"], dog: ["it plays fetch", "it is a good friend", "it loves walks"], fish: ["it is calm", "it has pretty colors", "it is fun to watch"],
  "the park": ["I can swing", "I can run", "my friends are there"], "the pond": ["I see ducks", "frogs live there", "I like the water"], "the farm": ["I can feed the hens", "I see big tractors", "the baby goats are cute"]
};
const g1Opinion = (head, pre, topics) => ({ head, say: "What do you think? Pick a tile.", end: ".", steps: [{ pre, opts: topics }, { pre: " because ", say: "Why? Pick your reason.", from: p => g1Why[p[0]] }] });
const g1Know = {
  frogs: ["Frogs can jump far.", "Frogs live near water.", "Frogs eat bugs.", "Baby frogs are tadpoles."],
  "fire trucks": ["Fire trucks carry water.", "Fire trucks have long ladders.", "Fire trucks have loud sirens.", "Firefighters ride in them."],
  "apple trees": ["Apple trees grow from seeds.", "They bloom in spring.", "Apples grow on the branches.", "We pick apples in the fall."],
  bees: ["Bees have six legs.", "Bees make honey.", "Bees live in a hive.", "Bees visit flowers."]
};
const g1FactStep = { pre: " ", say: "Pick a fact to add.", from: p => g1Know[p[0]].filter(f => !p.includes(f)) };
const g1FactPage = { head: "My Fact Page", end: "", read: "You wrote a fact page! Read it out loud.", steps: [{ pre: "I know about ", say: "Pick what to write about.", opts: Object.keys(g1Know) }, { ...g1FactStep, pre: ". " }, g1FactStep, g1FactStep] };
const g1Tale = [
  { head: "My Story", end: ".", read: "You wrote a story! Read it out loud.", steps: [{ pre: "One day, ", say: "Start your story. Who is it about?", opts: ["a puppy", "a kitten", "a duckling"] }, { pre: " went to ", say: "Where does she go?", opts: ["the park", "the pond", "the farm"] }, { pre: ". First, she ", say: "What happens first?", opts: ["met a new friend", "splashed in a puddle", "chased a butterfly"] }, { pre: ". Then she ", say: "What happens next?", opts: ["rolled in the grass", "found a shiny rock", "sniffed the flowers"] }, { pre: ". At the end, she ", say: "How does your story end?", opts: ["ran home for dinner", "fell asleep in the sun", "curled up in her bed"] }] },
  { head: "My Story", end: ".", read: "You wrote a story! Read it out loud.", steps: [{ pre: "Early in the morning, ", say: "Start your story. What is it about?", opts: ["a dump truck", "a digger", "a cement mixer"] }, { pre: " drove to ", say: "Where does it go?", opts: ["the building site", "the new road", "the farm"] }, { pre: ". First, it ", say: "What happens first?", opts: ["waited for the crew", "beeped its horn", "rolled through the mud"] }, { pre: ". Then it ", say: "What happens next?", opts: ["worked hard all day", "helped the crew", "got very dusty"] }, { pre: ". At the end, it ", say: "How does your story end?", opts: ["got a good wash", "parked for the night", "drove back home"] }] }
];

/* ================= Sprout's Reading Path =================
   Small steps, each with four stops: hear the sound, build words, read words, read a little book.
   A book only uses sounds from its own step and earlier ones, plus a few "just know" words.
   The single sounds are recordings in Sprout's voice, listed in the voice index as "~name". */
const rpSwap = (key, ...pairs) => pairs.reduce((s, [a, b]) => s.replace(a, b), g1Art[key][1]);
const rpPigHead = eyes => aP("M30 26Q22 10 36 14L46 22Z", "#f08aa5") + aP("M70 26Q78 10 64 14L54 22Z", "#f08aa5") + aE(50, 37, 25, 20, "#f9b4c3") + aT("M28 44Q50 62 72 44Q68 56 50 56.400Q32 56 28 44Z", "#f08aa5", .55) + aE(50, 43, 10, 7, "#f28fa8") + aE(46.4, 43, 1.7, 2.6, "#b9506c", aN) + aE(53.6, 43, 1.7, 2.6, "#b9506c", aN) + eyes + aL("M44 52Q50 56 56 52", aK, 2) + aHi("M34 27Q40 21 48 20.600");
const rpPigSit = eyes => aL("M74 76Q84 78 82 70Q78 66 77 72Q79 80 88 74", "#e0708e", 3) + aP("M28 88Q20 58 44 52H56Q80 58 72 88Z", "#f9b4c3") + aT("M60 86.400Q74 76 68 60Q78 70 70.600 86.400Z", "#f08aa5", .6) + aE(50, 74, 13, 12, "#fdd3dc", aN) + aE(41, 87, 7.4, 4, "#f08aa5") + aE(59, 87, 7.4, 4, "#f08aa5") + aL("M41 84.600V88M59 84.600V88", aK, 1.6) + rpPigHead(eyes);
const rpNap = (y, d) => aL(`M${50 - d - 4} ${y}Q${50 - d} ${y + 4} ${50 - d + 4} ${y}M${50 + d - 4} ${y}Q${50 + d} ${y + 4} ${50 + d + 4} ${y}`, aK, 2.4);
Object.assign(g1Art, {
  pig: ["f", aL("M16 56Q4 54 7 46Q13 42 13 50Q10 58 3 58", "#e0708e", 3) + aP("M28 70h9v18h-9zM60 70h9v18h-9z", "#e0809a") + aP("M14 60Q14 40 40 40H58Q76 42 76 62Q74 80 54 80H34Q16 78 14 60Z", "#f9b4c3") + aT("M18 68Q40 78 72 68Q68 78.400 54 78.400H34Q22 78 18 68Z", "#f08aa5", .7) + aP("M20 70h9v18h-9zM52 70h9v18h-9z", "#f9b4c3") + aP("M20 84h9v4h-9zM52 84h9v4h-9zM28.500 84h8.500v4h-8.500zM60.500 84h8.500v4h-8.500z", "#8a4a5e", 'stroke-width="2"') + aP("M62 34Q58 18 70 24L76 32Z", "#f08aa5") + aC(74, 46, 17, "#f9b4c3") + aP("M74 31Q80 16 87 26L86 36Z", "#f08aa5") + aE(89, 50, 6.4, 7.4, "#f28fa8") + aE(87.600, 50, 1.3, 2.2, "#b9506c", aN) + aE(91.600, 50, 1.3, 2.2, "#b9506c", aN) + aEye(77, 42, 3.3) + aL("M78 57Q83 60 87 58.500", aK, 2.2) + aHi("M28 47Q40 43 52 44")],
  pigsit: ["f", rpPigSit(aEye(38, 33, 3.4) + aEye(62, 33, 3.4))],
  pignap: ["f", rpPigSit(rpNap(33, 12))],
  catnap: ["fl", rpSwap("cat", [aEye(40, 35, 3.6), rpNap(35, 10)], [aEye(60, 35, 3.6), ""])],
  catsad: ["fl", rpSwap("cat", ["M50 44.6Q47 48.5 43.5 46.5M50 44.6Q53 48.5 56.5 46.5", "M50 44.6V46.4M44.4 50Q50 45.600 55.600 50"]) + aL("M33.500 29.500L42 26M66.500 29.500L58 26", aK, 2.2)],
  map: ["i", aP("M10 30L36 22L64 30L90 22V74L64 82L36 74L10 82Z", "#e9f3d0") + aT("M36 23.600L62.500 31V80L36 72.500Z", "#cfe4a8") + aT("M66 60Q76 50 88.400 56V73L66 80Z", "#7cc8f2") + aL("M36 22V74M64 30V82", aK, 2) + '<path d="M18 68Q24 50 34 56T54 46T76 36" fill="none" stroke="#e8433f" stroke-width="3" stroke-dasharray="5 4.500" stroke-linecap="round"/>' + aL("M72 31L80 40M80 31L72 40", "#e8433f", 4) + aP("M20 44l5-10l5 10z", "#5fb04a", 'stroke-width="2"') + aP("M46 68l5-10l5 10z", "#5fb04a", 'stroke-width="2"') + aC(18, 70, 3.4, "#3f9be8", 'stroke-width="2"')],
  hat: ["i", aE(50, 74, 44, 12, "#f2c85b") + aT("M10 78Q50 94 90 78Q82 85 50 85Q18 85 10 78Z", "#d9a02e") + aP("M24 72Q22 30 50 28Q78 30 76 72Q50 82 24 72Z", "#f7d674") + aT("M62 32Q74 46 72 73L66 75Q70 50 62 32Z", "#e3b03a") + aP("M23.600 62Q50 72 76.400 62V72Q50 82 23.600 72Z", "#e8433f") + aL("M34 38V58M44 34V62M56 34V62", "#d9a02e", 1.6) + aP("M70 64L84 58V72L70 70L80 80L68 76Z", "#e8433f", 'stroke-width="2.4"') + aHi("M32 44Q36 36 42 34")],
  bag: ["i", aL("M36 36Q36 14 50 14Q64 14 64 36", aK, 7) + aL("M36 36Q36 14 50 14Q64 14 64 36", "#f2b705", 3) + aP("M20 34H80L84 88H16Z", "#22b0a8") + aT("M66 35.600H78.500L82.400 86.400H64Z", "#178d86") + aP("M19.600 34H80.400L81 42H19Z", "#8ee0d9") + aC(50, 64, 13, "#fff7e6") + aPetals(50, 64, 5, 3.4, 4.600, 5.4, "#f77fb0") + aC(50, 64, 2.8, "#ffd21f", 'stroke-width="1.6"') + aHi("M26 50L24.500 78")],
  van: ["r", aP("M6 34Q6 28 12 28H62Q70 28 75 36L83 50L92 54Q95 56 95 60V76H6Z", "#3f9be8") + aT("M7.600 62H93.400V74.400H7.600Z", "#2a78c8") + aL("M6 60H95", "#fff", 3) + aP("M12 34H34V48H12Z", aGl) + aP("M58 34H66Q70 34 73 39L79 50H58Z", aGl) + aL("M38 30V74M55 30V74", aK, 2) + aL("M50 54H53", aK, 2.6) + aHi("M15 45L22 37M62 47L67 39", 1.8) + aP("M89 60H95V66H89Z", "#fff3a8", 'stroke-width="2"') + aP("M2 73H12V78H2ZM88 73H98V78H88Z", "#8d929c", 'stroke-width="2"') + aWheel(25, 78, 10) + aWheel(76, 78, 10)],
  six: ["p", aLetter(28, 70, "6", 58, "#e8433f") + [[58, 28], [80, 28], [58, 50], [80, 50], [58, 72], [80, 72]].map(([x, y], i) => aC(x, y, 8.4, ["#3f9be8", "#ffd21f", "#5fb04a", "#f28a2e", "#8f6fe0", "#f77fb0"][i]) + aHi(`M${x - 4} ${y - 2}Q${x - 3} ${y - 5} ${x} ${y - 5}`, 1.8)).join(""), 1],
  bed: ["i", aP("M6 26H16V88H6Z", "#b5793c") + aP("M86 46H96V88H86Z", "#b5793c") + aP("M14 66H88V78H14Z", "#9a6a3c") + aP("M14 54H88V68H14Z", "#fff") + aP("M16 44Q16 40 22 40H38Q44 40 44 46V56H16Z", "#fff7e6") + aP("M40 50Q64 44 90 50V72H40Z", "#8f6fe0") + aT("M42 64Q66 60 88.400 64V70.400H42Z", "#7352c8") + aP("M40 50Q64 44 90 50V56Q64 50 40 56Z", "#ffd84a") + [[52, 62], [66, 60], [80, 62]].map(([x, y]) => aStar(x, y, 4, "#ffd84a").replace("/>", ' stroke-width="1.2"/>')).join("") + aHi("M20 45H36M9 32V60", 2)],
  net: ["o", aRot(aL("M50 46V92", aK, 7) + aL("M50 46V92", "#c98a4b", 3.4) + aP("M24 26Q30 74 50 76Q70 74 76 26Z", "#eaf6ff", 'fill-opacity=".8"') + aL("M34 30Q38 60 48 74M50 30V75M66 30Q62 60 52 74M27 42Q50 50 73 42M30 55Q50 62 70 55", "#8fb4dc", 1.6) + aE(50, 26, 26, 8, "#fff", 'fill-opacity=".5"') + aL("M24 26A26 8 0 1 0 76 26A26 8 0 1 0 24 26", "#e8433f", 3), 28, 50, 50), 1],
  pot: ["k", aP("M6 50H18V60H6ZM82 50H94V60H82Z", "#3a3d46") + aP("M16 42H84V74Q84 88 70 88H30Q16 88 16 74Z", "#e8433f") + aT("M66 86.400Q82.400 84 82.400 72V44H74Q76 76 66 86.400Z", "#b9282a") + aP("M12 38Q50 30 88 38V45H12Z", "#c3c8d1") + aP("M18 37Q24 24 50 24Q76 24 82 37Q50 31 18 37Z", "#dfe6f0") + aC(50, 20, 5, "#3a3d46") + aHi("M24 52V72", 3.4) + aL("M34 14Q30 9 34 4M66 14Q62 9 66 4", "#b9c4d6", 2.4)],
  chin: ["p", aBust("#e0a878", "#ffd21f", "", aHairShort("#3a2a1a"), aEye(42, 38, 3) + aEye(58, 38, 3) + aL("M43 47Q50 52 57 47", aK, 2.4)) + aL("M42 57Q50 63 58 57", "#e8433f", 3.4) + aP("M92 76L66 65L70 73L88 84Z", "#e8433f") + aP("M70 74L60 60L78 62Z", "#e8433f"), 1],
  chip: ["k", aP("M12 58Q10 26 42 22Q80 16 90 46Q94 74 62 82Q20 90 12 58Z", "#f7cf62") + aT("M20 70Q50 82 88 52Q88 74 62 80.400Q32 86 20 70Z", "#e8b23c") + aL("M22 46Q34 28 50 34T80 34M20 60Q34 44 52 50T84 48M32 74Q46 60 60 66T80 62", "#d99a2b", 3.4) + aDots([[34, 40], [62, 42], [44, 58], [70, 56], [52, 74]], 1.5, "#c9822a") + aHi("M24 38Q30 29 40 27", 3.4)],
  chips: ["k", [[30, 40, -20], [50, 34, 8], [70, 40, 24], [40, 50, 6], [61, 50, -12]].map(([x, y, a]) => aRot(aP(`M${x - 14} ${y}Q${x - 12} ${y - 11} ${x} ${y - 11}Q${x + 14} ${y - 10} ${x + 14} ${y}Q${x + 12} ${y + 10} ${x} ${y + 10}Q${x - 13} ${y + 9} ${x - 14} ${y}Z`, "#f7cf62") + aL(`M${x - 8} ${y - 3}Q${x - 2} ${y - 8} ${x + 6} ${y - 4}M${x - 6} ${y + 4}Q${x + 1} ${y - 1} ${x + 9} ${y + 3}`, "#d99a2b", 1.8), a, x, y)).join("") + aP("M10 54H90Q86 86 62 88H38Q14 86 10 54Z", "#3f9be8") + aT("M62 86.400Q84 84 88 56H78Q76 78 62 86.400Z", "#2a78c8") + aL("M14 64Q50 72 86 64", "#fff", 3) + aHi("M20 60Q22 72 30 79", 3)],
  josh: ["p", aBust("#c98d5e", "#5fb04a", "", aP("M36 70L40 74H60L64 70V94H36Z", "#fff7e6") + aP("M42 82H58V94H42Z", "#f3e2bd", 'stroke-width="2"') + aP("M29 34Q26 12 50 11Q74 12 71 34Q50 25 29 34Z", "#e8433f") + aT("M58 13Q70 17 69 31L62 29Q64 19 58 13Z", "#b9282a") + aP("M29 34Q50 24 71 34L84 36Q78 41 66 38Q50 32 34 38Q28 38 29 34Z", "#b9282a"), aEye(42, 43, 3) + aEye(58, 43, 3) + aL("M41 51Q50 59 59 51", aK, 2.6)), 1]
});
/* ---- the places in the books ---- */
const rpRoom = (door) => '<rect width="100" height="64" fill="#bfe3df"/>' + range(0, 9).map(i => `<rect x="${i * 11}" width="5" height="64" fill="#aed8d3"/>`).join("") + '<rect y="60" width="100" height="40" fill="#e2b77c"/><path d="M0 70H100M0 80H100M0 90H100M24 60V70M66 60V70M44 70V80M88 70V80M12 80V90M60 80V90M36 90V100M84 90V100" stroke="#c9995c" stroke-width="1.2"/><rect y="57" width="100" height="5" fill="#fff"/>' +
  aS((door ? aP("M4 12H30V62H4Z", "#fff") + aP("M7 15H27V62H7Z", "#8fd0f5") + aT("M7 46Q17 40 27 46V61H7Z", "#7cc25f") + aP("M27 15L36 20V68L27 62Z", "#c9702a") + aC(33, 43, 1.4, "#ffd21f", 'stroke-width="1.2"')
    : aP("M8 10H36V40H8Z", "#fff") + aP("M11 13H33V37H11Z", "#8fd0f5") + aT("M11 31Q20 25 33 31V36H11Z", "#7cc25f") + aL("M22 13V37M11 25H33", "#fff", 2.6) + aP("M5 8H14Q14 28 6 42H5ZM39 8H30Q30 28 38 42H39Z", "#f2685f") + aL("M3 8H41", "#b5793c", 3)) +
    aP("M58 12H78V30H58Z", "#ffd84a") + aP("M61 15H75V27H61Z", "#fff") + aT("M62 26L67 19L70 23L72 21L74.400 26Z", "#5fb04a") + aP("M84 58L87 34H93L96 58Z", "#e0694a") + aP("M90 36Q78 30 80 18Q90 20 90 34Q92 16 100 16V30Q98 34 90 36Z", "#5fb04a"));
const rpMat = (x, y, w) => `<ellipse cx="${x}" cy="${y + 1.6}" rx="${w}" ry="${w * .27}" fill="#2b2350" opacity=".18"/>` + aS(aE(x, y, w, w * .26, "#e8433f") + aE(x, y, w * .8, w * .2, "#fff3d6", 'stroke-width="1.4"') + aE(x, y, w * .6, w * .15, "#3f9be8", 'stroke-width="1.4"') + aE(x, y, w * .36, w * .09, "#ffd84a", 'stroke-width="1.4"'));
const rpZ = (x, y) => [[0, 0, 7], [7, -8, 9], [16, -18, 12]].map(([a, b, s]) => aLetter(x + a, y + b, "z", s, "#5a6fd0")).join("");
/* a head looking out of a window: the same animal, cropped */
const rpHead = { dog: "50 14 48 42", hen: "56 8 38 36", fox: "20 6 60 54" };
const rpBus = (x, y, w, who, tilt) => `<ellipse cx="${x + w / 2}" cy="${y + w * .6}" rx="${w * .47}" ry="${w * .035}" fill="#2b2350" opacity=".25"/><svg x="${x}" y="${y}" width="${w}" height="${w * .62}" viewBox="0 0 100 62" overflow="visible"><g transform="rotate(${tilt || 0} 50 50)">` +
  aG(aP("M3 12Q3 3 12 3H84Q93 3 95 12L98 34V50H3Z", "#e8433f") + aT("M4.600 38H96.400V48.400H4.600Z", "#b9282a") + aL("M3 35H97.600", "#fff", 3) + aP("M80 10H89Q92 10 93 16L95 30H80Z", aGl) + aHi("M10 7H74", 2), 2.4) +
  [8, 32, 56].map((wx, i) => `<rect x="${wx}" y="9" width="20" height="21" rx="3" fill="${aGl}"/>` + (who[i] ? `<svg x="${wx}" y="9" width="20" height="21" viewBox="${rpHead[who[i]]}" preserveAspectRatio="xMidYMid slice">${aG(g1Art[who[i]][1])}</svg>` : `<path d="M${wx + 4} 26l8-12" stroke="#fff" stroke-width="2" stroke-opacity=".8" stroke-linecap="round"/>`) + `<rect x="${wx}" y="9" width="20" height="21" rx="3" fill="none" stroke="${aK}" stroke-width="2.4"/>`).join("") +
  aG(aP("M92 38H98V44H92Z", "#fff3a8", 'stroke-width="1.8"') + aP("M1 46H8V51H1ZM94 46H100V51H94Z", "#8d929c", 'stroke-width="1.8"') + aWheel(24, 51, 9) + aWheel(76, 51, 9), 2.4) + "</g></svg>";
const rpStop = (x, y) => aS(aL(`M${x} ${y}V${y - 34}`, aK, 4) + aL(`M${x} ${y}V${y - 34}`, "#c3c8d1", 1.8) + aP(`M${x - 8} ${y - 48}H${x + 8}V${y - 33}H${x - 8}Z`, "#3f9be8") + aP(`M${x - 5} ${y - 45}H${x + 5}V${y - 38}H${x - 5}Z`, "#fff", 'stroke-width="1.2"') + aC(x - 3, y - 37, 1.2, "#fff", aN) + aC(x + 3, y - 37, 1.2, "#fff", aN));
const rpMudBg = g1Bg.o + '<path d="M0 74Q50 68 100 74V100H0Z" fill="#c9995c"/><path d="M0 74Q50 68 100 74" stroke="#a87440" stroke-width="1.6" fill="none"/>' + aDots([[8, 80], [92, 80], [14, 96], [88, 96]], 1.3, "#a87440");
const rpMud = (x, y, w) => aS(aE(x, y, w, w * .2, "#74491f")) + aE(x - w * .2, y - w * .04, w * .6, w * .08, "#8a5a2b", aN) + aL(`M${x - w * .5} ${y - w * .03}q4-2 9 0M${x + w * .2} ${y + w * .06}q4-2 8 0`, "#b58a55", 1.4);
const rpDrops = pts => aS(pts.map(([x, y, r]) => aC(x, y, r, "#74491f", 'stroke-width="1.4"')).join(""));
const rpWall = '<rect width="100" height="100" fill="#ffe7b0"/><path d="M0 12H100M0 24H100M0 36H100M0 48H100M0 60H100" stroke="#fbd98d" stroke-width="1.4"/>' +
  aS(aP("M0 0H100V9H0Z", "#fff") + range(0, 6).map(i => aP(`M${i * 14.300} 0H${i * 14.300 + 14.300}V9Q${i * 14.300 + 7.200} 16 ${i * 14.300} 9Z`, i % 2 ? "#fff" : "#22b0a8", 'stroke-width="1.6"')).join("") + aP("M2 34H26V37H2ZM74 34H98V37H74Z", "#b5793c", 'stroke-width="1.8"') +
    aP("M5 24H12V34H5Z", "#e8433f", 'stroke-width="1.8"') + aP("M15 22H23V34H15Z", "#8f6fe0", 'stroke-width="1.8"') + aP("M77 23H84V34H77Z", "#5fb04a", 'stroke-width="1.8"') + aP("M87 25H95V34H87Z", "#f28a2e", 'stroke-width="1.8"') + aL("M5 28H12M15 27H23M77 28H84M87 29H95", "#fff", 1.6));
const rpCounter = y => aS(aP(`M-4 ${y + 5}H104V104H-4Z`, "#3f9be8") + range(0, 5).map(i => aL(`M${10 + i * 17} ${y + 11}V98`, "#2a78c8", 2)).join("") + aP(`M-4 ${y - 2}H104V${y + 6}H-4Z`, "#f3d9a6")) + `<path d="M4 ${y}H60" stroke="#fff" stroke-opacity=".7" stroke-width="1.4"/>`;
const rpShopFloor = rpWall + '<rect y="62" width="100" height="38" fill="#cfeae6"/><path d="M0 74H100M0 87H100M12 62L4 100M37 62L33 100M63 62L67 100M88 62L96 100" stroke="#a9d3cd" stroke-width="1.4"/><rect y="59" width="100" height="4" fill="#b5793c"/>';
const rpSpeed = (x, y) => aL(`M${x} ${y}h9M${x - 3} ${y + 7}h10M${x + 1} ${y + 14}h7`, "#fff", 2.2);
/* painted book pages, cut from art/books */
const rpPaint = n => `<image href="assets/scenes/book-${n}.webp" width="100" height="100" preserveAspectRatio="xMidYMid slice"/>`;
Object.assign(g1Scenes, {
  tam1: () => rpPaint("tam1"),
  tam2: () => rpPaint("tam2"),
  tam3: () => rpPaint("tam3"),
  tam4: () => rpPaint("tam4"),
  tam5: () => rpPaint("tam5"),
  tam6: () => rpPaint("tam6"),
  bus1: () => rpPaint("bus1"),
  bus2: () => rpPaint("bus2"),
  bus3: () => rpPaint("bus3"),
  bus4: () => rpPaint("bus4"),
  bus5: () => rpPaint("bus5"),
  bus6: () => rpPaint("bus6"),
  shop1: () => rpPaint("shop1"),
  shop2: () => rpPaint("shop2"),
  shop3: () => rpPaint("shop3"),
  shop4: () => rpPaint("shop4"),
  shop5: () => rpPaint("shop5"),
  shop6: () => rpPaint("shop6"),
  rppath: () => g1Bg.o
});
/* ---- the steps ---- */
const RP_ID = { a: "a_short", e: "e_short", i: "i_short", o: "o_short", u: "u_short", c: "k", ck: "k", ll: "l", ss: "s" };
const rpSnd = p => "~" + (RP_ID[p] || p);
const rpCut = w => w.toLowerCase().match(/sh|ch|ck|ll|ss|[a-z]/g) || [];
const RP_KNOW = ["the", "a", "is", "has", "and", "said"];
const RP_STEPS = [
  { snd: [["a", "apple", "apple"], ["i", "bug", "insect"]], pool: ["a", "i", "m", "s", "t", "p"], more: ["m", "s", "t", "b", "n"],
    words: ["cat", "pig", "man", "pin", "map", "hat", "bag", "van", "can", "six", "pan"], know: ["the", "a", "is", "has"],
    book: { title: "Tam and the Mat", cover: "tam2", pages: [["tam1", "Tam is a cat."], ["tam2", "Tam has a big mat."], ["tam3", "A pig ran in!"], ["tam4", "The pig sat. Tam is sad."], ["tam5", "“Sit, Tam! It is a big mat.”"], ["tam6", "Tam sat. The pig sat. Nap, nap, nap."]], q: ["Who ran in?", "pig", "dog", "hen"] } },
  { snd: [["o", "octopus", "octopus"], ["u", "up", "up"], ["e", "egg", "egg"]], pool: ["o", "u", "e", "a", "i"], more: ["a", "i", "g", "t", "m"],
    words: ["dog", "bus", "hen", "fox", "cup", "bed", "sun", "net", "box", "bug", "pot", "tub"], know: ["the", "a", "is", "and"],
    book: { title: "The Red Bus", cover: "bus6", pages: [["bus1", "Dot is a dog."], ["bus2", "Dot got on a red bus."], ["bus3", "A hen and a fox got on."], ["bus4", "The bus sat in the mud."], ["bus5", "“Get up, bus!” Dot dug and dug."], ["bus6", "The bus got up! It is a fun bus."]], q: ["What got stuck in the mud?", "bus", "truck", "bike"] } },
  { snd: [["sh", "ship", "ship"], ["ch", "chin", "chin"]], pool: ["sh", "ch", "s", "h", "t"], more: ["s", "h", "t", "sh", "ch"],
    words: ["ship", "shop", "chin", "chop", "fish", "dish", "shell", "chip"], know: ["the", "a", "has", "and", "said"],
    book: { title: "The Chip Shop", cover: "shop3", pages: [["shop1", "Josh has a shop."], ["shop2", "Chop, chop, chop!"], ["shop3", "Josh has fish and chips in a dish."], ["shop4", "A hen ran in! Rush, rush, rush!"], ["shop5", "The hen got a chip. Yum!"], ["shop6", "“Sit, hen,” said Josh. The hen got chips in a dish."]], q: ["Who ran in the shop?", "hen", "cat", "pig"] } }
];
const RP_STOPS = [["h", "👂", "Hear"], ["b", "🧱", "Build"], ["r", "👀", "Read"], ["k", "📖", "Book"]];
let rpRun = 0;
/* say things one after another, lighting up the letters as each one is heard */
function rpSay(ctx, items, end) {
  const run = ++rpRun; let k = 0;
  (function go() {
    if (k >= items.length) return end && end();
    const [t, n] = items[k++], t0 = Date.now();
    n?.classList.add("now"); say(t);
    (function wait() {
      if (run !== rpRun) return n?.classList.remove("now");
      if (Date.now() - t0 < 380 || store.voice && talking()) return ctx.later(wait, 60);
      n?.classList.remove("now"); go();
    })();
  })();
}
/* a word in letter pieces; a tap sounds it out */
function rpWord(ctx, w, cls, shown) {
  const low = w === "Tam" || w === "Dot" || w === "Josh" ? w : w.toLowerCase(), know = RP_KNOW.includes(low), b = btn("rpw " + (cls || "") + (know ? " know" : ""), "", null, "Hear " + low);
  let at = 0; const text = shown || w, bits = know ? [text] : rpCut(w).map(p => text.slice(at, at += p.length));
  b.append(...bits.map(p => el("span", "", p)));
  b.sound = end => { sfx.soft(); rpSay(ctx, know ? [[low === "a" ? "~u_short" : low, b.firstChild]] : [...rpCut(w).map((p, i) => [rpSnd(p), b.children[i]]), [low, b]], end); };
  b.addEventListener("click", () => b.sound());
  return b;
}
function g1Path(ctx) {
  const P = store.readPath = { did: {}, miss: [], ...(store.readPath || {}) };
  let visit = 0, open = false;
  const undone = () => { for (const [i] of RP_STEPS.entries()) for (const [k] of RP_STOPS) if (!P.did[i + k]) return i + k; return ""; };
  /* inside a stop, the arrow at the top goes back to the path, not out to the room */
  const backBtn = ctx.stage.parentNode.querySelector(".phead .round");
  backBtn.addEventListener("click", e => { if (open) { e.stopImmediatePropagation(); hush(); map(); } }, true);
  function map(say1) {
    visit++; rpRun++; open = false;
    const next = undone(), box = el("div", "rpmap"), row = el("div", "rprow");
    box.insertAdjacentHTML("beforeend", `<img class="rpland" src="assets/scenes/reading-path.webp" alt="">`);
    RP_STEPS.forEach((s, i) => {
      const card = el("div", "rpcard" + (next[0] === String(i) ? " here" : "")), stops = el("div", "rpstops");
      card.style.setProperty("--c", ["#e8433f", "#3f9be8", "#5fb04a"][i % 3]);
      const top = el("div", "rptop"); top.append(el("b", "rpn", String(i + 1)), ...s.snd.map(x => el("span", "rpl", x[0])));
      const cover = el("div", "rpcover", g1SceneSvg(s.book.cover)); cover.append(el("span", "", s.book.title));
      RP_STOPS.forEach(([k, ic, name]) => {
        const b = btn("rpstop" + (P.did[i + k] ? " did" : "") + (next === i + k ? " next" : ""), `<i>${ic}</i><span>${name}</span>`, () => go(i, k), `Step ${i + 1}, ${name}`);
        b.dataset.stop = i + k; stops.append(b);
      });
      card.append(top, cover, stops); row.append(card);
    });
    box.append(row); ctx.stage.replaceChildren(box);
    ctx.pips(Object.keys(P.did).length, RP_STEPS.length * 4);
    ctx.prompt(say1 || (!next ? "You read every book. Pick any one to read again." : next === "0h" ? "This is my reading path. Tap the glowing button to start." : "Tap the glowing button to keep going."));
    ctx.later(() => box.querySelector(".here")?.scrollIntoView?.({ block: "nearest", behavior: "smooth" }), 60);
  }
  function go(i, k) {
    const v = ++visit; open = true; rpRun++; sfx.pop();
    const sub = Object.create(ctx);
    /* anything still waiting when the child leaves this stop is dropped */
    sub.later = (f, ms) => ctx.later(() => { if (v === visit) f(); }, ms);
    sub.done = () => {
      if (v !== visit) return;
      P.did[i + k] = 1; save();
      if (k === "k") return ctx.done();
      sfx.good(); map("Good work! Tap the next glowing button.");
      burst(ctx.stage.querySelector(`[data-stop="${i + k}"]`));
    };
    ({ h: rpHear, b: rpBuild, r: rpRead, k: rpBook })[k](sub, RP_STEPS[i], P, i);
  }
  map();
}
function rpHear(ctx, s) {
  const mix = shuffle(s.words.filter(w => s.snd.some(x => rpCut(w).includes(x[0]))));
  const inside = s.snd.flatMap(x => mix.filter(w => rpCut(w).includes(x[0])).slice(0, 2)).map(w => ["in", w]);
  const find = shuffle([...s.snd, ...sample(s.snd, 1)]).map(x => ["find", x[0]]);
  g1Rounds(ctx, [...s.snd.map(x => ["meet", x]), ...find, ...shuffle(inside)], ([kind, x], n, next) => {
    if (kind === "find") return g1PickRound(ctx, { hear: rpSnd(x), say: "Listen. Tap the letter or letters that make this sound.",
      opts: shuffle([{ t: x, ok: true }, ...sample(s.pool.filter(p => p !== x), 2).map(t => ({ t, bad: () => say(rpSnd(t)) }))]) }, { cls: "rpbig" }, next);
    if (kind === "in") { const ok = rpCut(x).find(p => s.snd.some(y => y[0] === p)); return g1PickRound(ctx, { pic: "word:" + x, hear: x, say: "Which sound do you hear in this word?",
      opts: shuffle(s.snd.map(([t]) => ({ t, ok: t === ok, bad: () => say(rpSnd(t)) }))) }, { cls: "rpbig" }, next); }
    const { book, left, right } = g1Book("rpmeet"), [l, pic, word] = x;
    const card = btn("rpletter", l, () => { sfx.soft(); rpSay(ctx, [[rpSnd(l), card]]); go.classList.add("on"); }, "Hear the sound"), p = btn("rppic", g1Look("word:" + pic), () => say(word), "Hear " + word);
    const go = ib("➡️", "Next", next, "pill go g1check rpgo");
    left.append(card, p); right.append(go); g1Put(ctx, book);
    ctx.prompt(l.length > 1 ? "These two letters make one new sound. Tap them and say it with me." : "Here is a new sound. Tap the letter and say it with me.");
  });
}
function rpBuild(ctx, s) {
  g1Rounds(ctx, sample(s.words, 5), (w, i, next) => {
    const need = rpCut(w);
    g1TilesRound(ctx, { kind: "letter", pic: "word:" + w, hear: w, slots: need.map(want => ({ want })), bank: [...need, ...sample(s.more.filter(x => !need.includes(x)), 2)], say: "Listen to the word. Put the sounds in order to build it.", hue: i,
      put: t => say(rpSnd(t)),
      win: (line, done) => ctx.later(() => rpSay(ctx, [...[...line.querySelectorAll(".g1tile")].map(b => [rpSnd(b.dataset.t), b]), [w, line]], () => ctx.later(done, 700)), 350) }, next);
  });
}
function rpRead(ctx, s, P, step) {
  /* words missed in an earlier step come back first */
  const old = P.miss.filter(m => m.at < step).slice(0, 3).map(m => m.w), words = [...old, ...sample(s.words.filter(w => !old.includes(w)), 6)];
  g1Rounds(ctx, words, (w, i, next) => {
    const { book, left, right } = g1Book("rpread"), word = rpWord(ctx, w, "huge"), box = el("div", "rppics");
    let over = false, slip = false;
    left.append(word); right.append(box);
    const near = s.words.filter(x => x !== w);
    shuffle([w, ...sample(near, 2)]).forEach(x => {
      const b = btn("rppic", g1Look("word:" + x), () => {
        if (over || b.classList.contains("no")) return;
        if (x !== w) { wrong(b); b.classList.add("no"); if (!slip) { slip = true; if (!P.miss.some(m => m.w === w)) { P.miss.push({ w, at: step }); save(); } } return word.sound(); }
        over = true; sfx.good(); burst(b); b.classList.add("right");
        if (!slip && P.miss.some(m => m.w === w)) { P.miss = P.miss.filter(m => m.w !== w); save(); }
        rpSay(ctx, [[w, word]], () => ctx.later(next, 600));
      }, "Picture");
      if (x === w) b.dataset.ok = 1;
      box.append(b);
    });
    g1Put(ctx, book);
    ctx.prompt("Read the word. Then tap its picture. Tap the word if you need help.");
  });
}
function rpBook(ctx, s) {
  const { title, cover, pages, q } = s.book; let n = 0;
  function show() {
    rpRun++; ctx.pips(n, pages.length + 1);
    const { book, left, right } = g1Book("rpbook"), nav = el("div", "rpnav"), text = el("div", "rptext"), pg = pages[n - 1];
    left.append(el("div", "rpart", g1SceneSvg(pg ? pg[0] : cover)));
    if (pg) text.append(...pg[1].split(" ").flatMap(t => { const m = /^(“?)([A-Za-z]+)(.*)$/.exec(t), g = el("span", "rpg"); g.append(m[1], rpWord(ctx, m[2]), m[3]); return [g, " "]; }));
    else {
      text.append(el("h2", "rptitle", title), el("p", "rphint", "Words to just know:"));
      const k = el("div", "rpknow"); k.append(...s.know.map(w => rpWord(ctx, w, "chipw"))); text.append(k);
    }
    nav.append(btn("rpturn", "◀", () => { hush(); n--; show(); }, "Page before"), btn("g1ear", "🔊", () => { rpRun++; say(pg ? pg[1] : title); }, "Read it to me"), btn("rpturn next", "▶", () => { hush(); sfx.soft(); n++; n > pages.length ? ask() : show(); }, "Next page"));
    if (!n) nav.firstChild.style.visibility = "hidden";
    right.append(text, nav); g1Put(ctx, book);
    ctx.prompt(pg ? "Read the page. Tap a word if you need help." : "Here is your little book. Tap the words, then turn the page.");
  }
  function ask() {
    ctx.pips(pages.length, pages.length + 1);
    const { book, left, right } = g1Book("rpread"), box = el("div", "rppics"); let over = false;
    left.append(el("div", "g1q rpq", q[0])); right.append(box);
    shuffle(q.slice(1)).forEach(x => { const b = btn("rppic", g1Look("word:" + x), () => { if (over) return; if (x !== q[1]) return wrong(b); over = true; sfx.good(); burst(b); b.classList.add("right"); ctx.pips(1, 1); say(x); ctx.later(() => ctx.done(), 1300); }, x); if (x === q[1]) b.dataset.ok = 1; box.append(b); });
    g1Put(ctx, book); ctx.prompt(q[0]);
  }
  show();
}

/* ================= the shelves ================= */
const g1ReadLevel = lv => [
  ...(lv === 1 ? [A("read", "🐾", "Sprout's Reading Path", g1Path)] : []),
  A("read", "🚢", "Sound Pairs", g1Build, { n: 5, items: g1Pairs[lv], extra: ["sh", "ch", "th", "wh"], say: lv === 3 ? "Build the word. Two letters make the last sound." : "Build the word. Two letters make the first sound." }),
  A("read", "🧱", "Blend Builder", g1Build, { n: 5, items: g1Blends[lv], extra: lv === 1 ? ["st", "bl", "fl", "sl", "sp"] : lv === 2 ? ["tr", "gr", "sn", "dr", "br"] : ["str", "spl", "scr", "spr"], say: lv === 3 ? "Build the word. Three sounds start it." : "Build the word. Two sounds start it." }),
  lv < 3 ? A("read", "🪁", "Silent E", g1SilentE, { n: 5, items: g1E[lv], say: "Put the e on the end. Read the new word." }) : A("read", "🪁", "Silent E", g1Pick, { n: 8, items: g1EPick, say: "Look at the picture. Pick the right word." }),
  A("read", "🐝", "Vowel Teams", g1Build, { n: 6, items: g1Teams[lv], bank: [["ai", "ee", "oa"], ["oa", "ea", "ai"], ["oo", "ou", "ow"]][lv - 1], say: "Two vowels work as a team. Pick the team that finishes the word." }),
  A("read", "👂", "Sound Detective", g1Detective, { n: 3, vowels: g1Vowels[lv], sounds: g1Sounds[lv] }),
  A("read", "🥁", "Clap the Parts", g1Tap, { n: 6, items: lv === 1 ? g1Claps1 : lv === 2 ? [...g1Claps3, ...g1Claps1.slice(6, 12)] : [...g1Claps4, ...g1Claps3.slice(0, 6), ...g1Claps1.slice(12)], say: "Say the word. Tap the drum one time for each part. Then tap Check." }),
  lv === 1 ? A("read", "👀", "Sight Words", g1Pick, g1SightHear) : A("read", "👀", "Sight Words", g1Pick, { n: 8, items: g1Rows(g1Sight[lv]), say: "Read the sentence. Pick the word that fits." }),
  A("read", "🏃", "Word Endings", g1Pick, { n: 6, items: g1Rows(g1Ends[lv]), say: "Read the sentence. Pick the word that fits." }),
  A("read", "📦", "One or Many", g1Pick, g1ManyQ(lv)),
  lv === 3 ? A("read", "🌻", "Two-Part Words", g1Pick, { n: 6, items: g1TwoReal, say: "Which one is a real word?" }) : A("read", "🌻", "Two-Part Words", g1Order, { n: 5, kind: "card", items: g1TwoItems(lv === 1), say: lv === 1 ? "Join two words to make the word for the picture." : "Which two words make this word?" }),
  lv === 3 ? A("read", "🧺", "Naming, Doing, Describing", g1Pick, { n: 8, items: g1InSent, say: "Read the sentence. What kind of word is the yellow one?" }) : A("read", "🧺", "Naming, Doing, Describing", g1Sort, { n: lv === 1 ? 8 : 9, bins: lv === 1 ? [g1BinN, g1BinD] : [g1BinN, g1BinD, g1BinA], items: lv === 1 ? [...g1Nouns, ...g1Verbs] : [...g1Nouns.slice(0, 6), ...g1Verbs.slice(0, 6), ...g1Adjs], say: "Read the word. Tap the basket it belongs in." }),
  A("read", "💡", "Word Meanings", g1Pick, { n: 6, items: g1Mean[lv], say: lv === 1 ? "Read the words. Which word belongs with them?" : lv === 2 ? "Read the sentence. What does the yellow word mean?" : "Read it. Pick the word that means this." }),
  A("read", "🧩", "Sentence Builder", g1Sentence, { n: 5, items: g1Sent[lv], say: lv === 3 ? "Make a question about the picture. Names start with a capital." : "Put the words in order to make a sentence." }),
  A("read", "🔍", "Fix the Sentence", g1Fix, { n: 6, items: g1Mend[lv], say: "Tap the mistake." }),
  A("read", "🐣", "Story Order", g1Order, { n: 3, kind: "strip", items: g1Tales[lv].map(parts => ({ parts })), say: "What happens first? Put the story in order." }),
  A("read", "📖", "Read and Answer", g1Story, { n: 2, items: g1Stories[lv] }),
  A("read", "📘", "True Stories", g1Story, { n: 2, items: g1Facts[lv] }),
  A("read", "🎤", "Read Aloud", g1Aloud, { items: g1Passages[lv] })
];
const g1WriteLevel = lv => [
  A("write", "🔤", "ABC Order", g1Order, g1Abc(lv)),
  A("write", "📝", "Write About It", g1Write, lv === 1 ? { n: 3, items: [g1Opinion("What I Like", "I like ", ["dogs", "apples", "trains"]), g1Opinion("My Best Season", "My favorite season is ", ["summer", "winter", "spring", "fall"]), g1Opinion("The Best Pet", "The best pet is a ", ["cat", "dog", "fish"]), g1Opinion("A Good Place", "I like to go to ", ["the park", "the pond", "the farm"])] } : lv === 2 ? { n: 1, items: [g1FactPage] } : { n: 1, items: g1Tale })
];

const G1_READ = { 1: g1ReadLevel(1), 2: g1ReadLevel(2), 3: g1ReadLevel(3) };
const G1_WRITE = { 1: g1WriteLevel(1), 2: g1WriteLevel(2), 3: g1WriteLevel(3) };

return [G1_READ, G1_WRITE];
})();
