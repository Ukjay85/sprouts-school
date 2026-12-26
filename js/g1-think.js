"use strict";
/*g1-wrapped*/ const [G1_THINK, G1_THINK_YOUNG] = (() => {

/* The Thinking shelf of the 7–8 room (first grade): plan, predict, test, try again.
   The child guesses first, then tests. Nothing is marked wrong: things that fail get rebuilt.
   A working answer earns one star and a smarter one (fewer pieces, fewer steps) earns up to three.
   Loaded after jigsaw.js and before main.js. Easier settings of the same games go to the 5–7 room. */

/* what the current round's answer is, so a test page can play the games by script */
const g1Dbg = {};
const G1_PAL = ["#e8433f", "#ff8c32", "#ffcb2b", "#43b05c", "#2f7fe0", "#8d5bd0", "#f77fb0"];
const g1ThinkS = n => n === 1 ? "" : "s";
function g1End(ctx, got) {
  const n = got.length ? Math.max(1, Math.min(3, Math.round(got.reduce((a, b) => a + b, 0) / got.length))) : 1;
  if (ctx.stars) ctx.stars(n);
  ctx.done();
}
/* every game here has a picture on one side and a note with buttons on the other */
function g1ThinkFrame(ctx, cls) {
  const t = el("div", "g1t " + cls), scene = el("div", "g1tscene"), side = el("div", "g1tside"), note = el("div", "g1tnote");
  side.append(note); t.append(scene, side); ctx.stage.replaceChildren(t);
  return { t, scene, side, note, tell(text, quiet) { note.textContent = text; note.classList.toggle("on", !!text); if (text && !quiet) say(text); } };
}
const g1Next = fn => ib("➡️", "Next", fn, "pill go g1next");

/* ================= the picture library (art pass) ================= */
/* Small drawing helpers shared by every scene: bold dark outlines, a base tone with a highlight and a shade. */
const G1TA_INK = "#2b2350";
const g1taO = (w = 3) => `stroke="#2b2350" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
/* gradients and patterns the scenes share (the same ids in every picture, so repeats do no harm) */
const G1TA_DEFS = `<defs>
  <radialGradient id="g1ta-ball" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#ffb3a6"/><stop offset=".45" stop-color="#e8433f"/><stop offset="1" stop-color="#a51d2c"/></radialGradient>
  <pattern id="g1ta-holes" width="20" height="23" patternUnits="userSpaceOnUse"><circle cx="10" cy="11.5" r="1.7" fill="#c7a876"/><circle cx="10.4" cy="12" r="1" fill="#a98654"/></pattern>
  <linearGradient id="g1ta-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd6fa"/><stop offset="1" stop-color="#e9f7ff"/></linearGradient>
  <linearGradient id="g1ta-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0aa68"/><stop offset="1" stop-color="#c98f52"/></linearGradient>
  <linearGradient id="g1ta-seaf" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2f7fe0" stop-opacity="0"/><stop offset=".3" stop-color="#2f7fe0"/><stop offset=".7" stop-color="#2f7fe0"/><stop offset="1" stop-color="#2f7fe0" stop-opacity="0"/></linearGradient>
  <linearGradient id="g1ta-steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3e7ee"/><stop offset="1" stop-color="#9aa0aa"/></linearGradient>
</defs>`;
/* a rock with a lit top and a shaded foot; v picks one of a few shapes and greys */
const G1TA_ROCKS = [["M-9 5Q-11 -3 -5 -7Q0 -11 6 -7Q11 -3 9 4Q8 8 3 8H-5Q-8 8 -9 5Z", "#a6acb8"], ["M-9 6Q-10 -1 -6 -6Q-1 -10 4 -8Q10 -6 10 1Q10 8 4 8H-4Q-8 9 -9 6Z", "#b0a89c"], ["M-10 4Q-9 -5 -3 -8Q4 -10 8 -5Q11 0 9 6Q6 9 0 8H-6Q-10 8 -10 4Z", "#9ba6b0"]];
const g1taRock = (x, y, s, v = 0) => {
  const [d, col] = G1TA_ROCKS[v % 3], f = v % 2 ? -1 : 1;
  return `<g transform="translate(${x} ${y}) scale(${(s * f).toFixed(2)} ${s})"><path d="${d}" fill="${col}"/><path d="M-9 4Q-2 7 4 4Q8 2 10 -1Q10 8 4 8H-5Q-9 8 -9 4Z" fill="#2b2350" opacity=".22"/><path d="M-5 -3Q-2 -7 3 -6" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2" stroke-linecap="round"/><path d="M1 -1l2 3l-1 2" fill="none" stroke="#2b2350" stroke-opacity=".4" stroke-width="1" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#2b2350" stroke-width="${(2.6 / s).toFixed(2)}" stroke-linejoin="round"/></g>`;
};
/* a soft cloud */
const g1taCloud = (x, y, s = 1, o = .95) => `<g transform="translate(${x} ${y}) scale(${s})" opacity="${o}"><path d="M-22 6Q-30 6 -29 -1Q-28 -8 -20 -7Q-17 -17 -6 -15Q2 -22 11 -14Q22 -15 23 -5Q31 -3 29 3Q28 7 22 6Z" fill="#fff"/><path d="M-22 6Q-30 6 -29 -1Q-20 3 -6 2Q12 3 29 0Q30 6 22 6Z" fill="#cfe6f7"/></g>`;
/* a truck from rigs.js set inside a bigger picture */
const g1taRig = (k, x, y, s, flip) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">${RIG_ART[k][1]()}</g>`;
/* things that hang on the workshop wall beside a board: shown only where there is room */
const G1TA_WALL = {
  shelf: `<svg viewBox="0 0 70 150" aria-hidden="true"><ellipse cx="35" cy="71" rx="30" ry="2.5" fill="#2b2350" opacity=".1"/>
    <g ${g1taO(2.4)}><path d="M12 62V74Q12 80 18 80M58 62V74Q58 80 52 80" fill="none"/><rect x="4" y="56" width="62" height="7" rx="2" fill="#d6a063"/>
    <path d="M9 34H29V56H9Z" fill="#e8433f"/><path d="M8 31H30V36H8Z" fill="#c3c8d1"/><path d="M12 36Q10 20 19 20Q28 20 26 36" fill="none" stroke-width="1.8"/>
    <path d="M38 26H60V56H38Z" fill="#dff3ff"/><rect x="36" y="20" width="26" height="7" rx="2" fill="#ffcb2b"/></g>
    <path d="M9 42Q14 45 15 40Q18 46 22 41Q25 45 29 42V36H9Z" fill="#fff" opacity=".85"/><path d="M12 40V52" stroke="#fff" stroke-opacity=".45" stroke-width="2.4" stroke-linecap="round"/><path d="M6 59H64" stroke="#fff" stroke-opacity=".4" stroke-width="1.6" stroke-linecap="round"/>
    <g stroke="#2b2350" stroke-width="1.3"><circle cx="44" cy="50" r="4.4" fill="#e8433f"/><circle cx="53" cy="50" r="4.4" fill="#2f7fe0"/><circle cx="48.5" cy="42.5" r="4.4" fill="#43b05c"/><circle cx="56" cy="41" r="3.6" fill="#ffcb2b"/><circle cx="43" cy="35" r="3.8" fill="#8d5bd0"/><circle cx="51.5" cy="33.5" r="3.6" fill="#ff8c32"/></g>
    <path d="M41 30V52" stroke="#fff" stroke-opacity=".8" stroke-width="2" stroke-linecap="round"/>
    <g ${g1taO(2.4)}><circle cx="20" cy="92" r="2.6" fill="#8d929c"/><path d="M17 96H23L24 136Q20 140 16 136Z" fill="#d6a063"/><path d="M8 96H31Q34 96 34 100V106H27V102H8Q5 99 8 96Z" fill="#9aa0aa"/>
    <circle cx="52" cy="92" r="2.6" fill="#8d929c"/><path d="M46 96H58V108H46Z" fill="#ff8c32"/><path d="M47 108H57L60 146L44 140Z" fill="#dfe3ea"/></g>
    <path d="M19 104V132" stroke="#fff" stroke-opacity=".4" stroke-width="1.8" stroke-linecap="round"/><path d="M10 98.5H30" stroke="#fff" stroke-opacity=".6" stroke-width="1.6" stroke-linecap="round"/><path d="M47.5 113l3 1.5l-3 2l3.4 1.6l-3.6 2l3.8 1.7l-4 2l4.2 1.8l-4.4 2l4.6 1.8l-4.8 2l5 1.9" fill="none" stroke="#2b2350" stroke-width="1" stroke-linejoin="round"/><circle cx="52" cy="102" r="1.6" fill="#2b2350"/></svg>`,
  tools: `<svg viewBox="0 0 70 150" aria-hidden="true"><ellipse cx="35" cy="125" rx="30" ry="2.5" fill="#2b2350" opacity=".1"/>
    <g ${g1taO(2.4)}><circle cx="17" cy="10" r="2.6" fill="#8d929c"/><path d="M11 22Q8 14 14 12L17 18L20 12Q26 14 23 22L20 26V60Q17 64 14 60V26Z" fill="url(#g1ta-steel)"/>
    <circle cx="48" cy="10" r="2.6" fill="#8d929c"/><path d="M44 14H52V36Q48 40 44 36Z" fill="#e8433f"/><path d="M46.4 38H49.6V62L48 66L46.4 62Z" fill="#dfe3ea"/>
    <path d="M12 116V128Q12 134 18 134M58 116V128Q58 134 52 134" fill="none"/><rect x="4" y="110" width="62" height="7" rx="2" fill="#d6a063"/>
    <path d="M10 88H44V110H10Z" fill="#2f7fe0"/><path d="M8 84H46V91H8Z" fill="#5a9cf0"/><path d="M20 84V79Q20 76 23 76H31Q34 76 34 79V84" fill="none"/><rect x="24" y="93" width="6" height="5" rx="1" fill="#ffcb2b"/>
    <circle cx="56" cy="100" r="9.5" fill="#ffcb2b"/><circle cx="56" cy="100" r="3.4" fill="#fff8e1"/><path d="M64 106H69V110H60" fill="#dfe3ea"/></g>
    <path d="M46 17V33" stroke="#fff" stroke-opacity=".45" stroke-width="1.8" stroke-linecap="round"/><path d="M12 87.5H42" stroke="#fff" stroke-opacity=".5" stroke-width="1.6" stroke-linecap="round"/><path d="M50 95A8 8 0 0 1 60 93" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.8" stroke-linecap="round"/><path d="M6 113H64" stroke="#fff" stroke-opacity=".4" stroke-width="1.6" stroke-linecap="round"/><path d="M15.5 30V56" stroke="#fff" stroke-opacity=".7" stroke-width="1.6" stroke-linecap="round"/>${G1TA_DEFS}</svg>`
};
const g1taWall = scene => scene.append(el("span", "g1ta-deco l", G1TA_WALL.shelf), el("span", "g1ta-deco r", G1TA_WALL.tools));

/* a gear outline with real teeth: n teeth between the root circle ri and the tip circle ro */
const g1taTeeth = (x, y, ro, ri, n, ph = 0) => {
  const s = 2 * Math.PI / n, p = (r, i, f) => `${(x + r * Math.cos(ph + (i + f) * s)).toFixed(2)} ${(y + r * Math.sin(ph + (i + f) * s)).toFixed(2)}`;
  let d = `M${p(ri, 0, -.3)}`;
  for (let i = 0; i < n; i++) d += `L${p(ro, i, -.15)}L${p(ro, i, .15)}L${p(ri, i, .3)}A${ri} ${ri} 0 0 1 ${p(ri, i, .7)}`;
  return d + "Z";
};

/* ---- small pictures: each stands in its own little scene, the same wherever it is used ---- */
const G1TA_BG = {
  meadow: `<rect width="100" height="100" fill="#cdeeff"/><path d="M0 40Q30 30 60 38T100 34V100H0Z" fill="#e4f7ff"/><path d="M0 66Q26 54 52 62T100 58V100H0Z" fill="#b5e3a0"/><path d="M0 76Q30 70 60 75T100 72V100H0Z" fill="#8fd07a"/><path d="M8 92q1 -6 -2 -8M10 92q1 -7 4 -9M84 94q0 -6 -3 -8M86 94q1 -6 4 -8" fill="none" stroke="#4fae5c" stroke-width="2" stroke-linecap="round"/>`,
  pond: `<rect width="100" height="100" fill="#cdeeff"/><path d="M0 52Q30 44 60 50T100 46V70H0Z" fill="#b5e3a0"/><rect y="62" width="100" height="38" fill="#8cc6f7"/><path d="M0 62H100V70Q50 76 0 70Z" fill="#6fb2ee"/><path d="M10 80h14M70 76h16M40 92h18" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".6"/>`,
  sea: `<rect width="100" height="100" fill="#a8e0f7"/><path d="M0 34Q25 26 50 34T100 34V100H0Z" fill="#7fcbee"/><path d="M0 82Q30 76 56 82T100 80V100H0Z" fill="#f1dba6"/><g fill="none" stroke="#fff" stroke-width="1.6" opacity=".75"><circle cx="14" cy="24" r="3"/><circle cx="20" cy="12" r="2"/><circle cx="86" cy="30" r="2.6"/><circle cx="82" cy="16" r="1.8"/></g><path d="M8 100q-3 -12 2 -20q1 10 6 12q-2 -10 3 -16q2 14 0 24Z" fill="#4fae5c" opacity=".8"/>`,
  beach: `<rect width="100" height="100" fill="#cdeeff"/><rect y="40" width="100" height="18" fill="#7fcbee"/><path d="M0 46q8 -3 16 0t16 0t16 0t16 0t16 0t16 0t16 0" fill="none" stroke="#fff" stroke-width="2" opacity=".8"/><path d="M0 56Q30 50 60 55T100 52V100H0Z" fill="#f6e3b4"/><path d="M0 84Q40 78 100 84V100H0Z" fill="#ecd197"/><g fill="#d9b97f"><circle cx="14" cy="70" r="1.4"/><circle cx="84" cy="66" r="1.4"/><circle cx="70" cy="92" r="1.6"/><circle cx="26" cy="92" r="1.2"/></g>`,
  desert: `<rect width="100" height="100" fill="#ffe7c0"/><path d="M0 44Q20 34 44 42Q70 30 100 40V100H0Z" fill="#fbd9a0"/><path d="M0 70Q30 60 58 68T100 64V100H0Z" fill="#f0c482"/><path d="M0 86Q40 78 100 84V100H0Z" fill="#e2b06a"/><g fill="#c9965a"><circle cx="16" cy="90" r="1.5"/><circle cx="82" cy="78" r="1.3"/><circle cx="90" cy="93" r="1.6"/></g>`,
  sky: `<rect width="100" height="100" fill="#a9dcfb"/><path d="M0 60Q50 50 100 60V100H0Z" fill="#d6f0ff"/><g fill="#fff"><path d="M10 82q-7 0 -6 -5q1 -5 7 -4q3 -6 10 -4q7 -3 10 3q7 0 7 5q3 2 1 5z"/><path d="M62 20q-6 0 -5 -4q1 -4 6 -3q2 -5 8 -3q6 -3 8 2q6 0 6 4q3 2 1 4z" opacity=".9"/></g>`,
  rain: `<rect width="100" height="100" fill="#cfdfee"/><path d="M0 70Q26 60 52 67T100 62V100H0Z" fill="#a9d6a0"/><path d="M0 80Q30 74 60 79T100 76V100H0Z" fill="#86c47a"/><g fill="#7db5f5"><path d="M14 16q-3 5 0 7q3 -2 0 -7zM86 22q-3 5 0 7q3 -2 0 -7zM92 52q-3 5 0 7q3 -2 0 -7zM8 50q-3 5 0 7q3 -2 0 -7zM74 6q-3 5 0 7q3 -2 0 -7zM30 4q-3 5 0 7q3 -2 0 -7z"/></g>`,
  garden: `<rect width="100" height="100" fill="#e3f5d2"/><g fill="#c5e8ad"><circle cx="14" cy="20" r="20"/><circle cx="88" cy="30" r="22"/><circle cx="40" cy="96" r="24"/><circle cx="96" cy="88" r="14"/></g><g fill="#fff" opacity=".7"><circle cx="70" cy="12" r="4"/><circle cx="10" cy="64" r="3"/><circle cx="80" cy="70" r="2.4"/></g>`,
  room: `<rect width="100" height="100" fill="#fdf0d5"/><g fill="#f8e2b6"><circle cx="16" cy="16" r="3"/><circle cx="50" cy="10" r="3"/><circle cx="84" cy="18" r="3"/><circle cx="32" cy="36" r="3"/><circle cx="70" cy="38" r="3"/><circle cx="10" cy="52" r="3"/><circle cx="92" cy="54" r="3"/></g><rect y="74" width="100" height="26" fill="#e3b77e"/><rect y="74" width="100" height="4" fill="#f3d3a2"/><path d="M0 74H100" stroke="#b98045" stroke-width="2"/><path d="M12 88h22M60 92h26" stroke="#c99a62" stroke-width="1.6" stroke-linecap="round"/>`,
  tiles: `<rect width="100" height="100" fill="#dff1f6"/><path d="M0 25H100M0 50H100M0 75H100M25 0V100M50 0V100M75 0V100" stroke="#fff" stroke-width="3"/><path d="M0 27H100M0 52H100M0 77H100" stroke="#b9dbe6" stroke-width="1"/>`
};
const g1taTile = (bg, body) => `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="g1ta-tc"><rect width="100" height="100" rx="18"/></clipPath></defs><g clip-path="url(#g1ta-tc)">${G1TA_BG[bg]}${body}</g></svg>`;
const g1taSh = (x, y, rx, ry = 3.4) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#2b2350" opacity=".18"/>`;
const g1taEye = (x, y, r = 3.2) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#2b2350"/><circle cx="${x - r * .32}" cy="${y - r * .36}" r="${r * .36}" fill="#fff"/>`;
const G1TA_PIC = (() => {
  const o = g1taO(3), o2 = g1taO(2.2), hi = (d, w = 2.4, op = .6) => `<path d="${d}" fill="none" stroke="#fff" stroke-opacity="${op}" stroke-width="${w}" stroke-linecap="round"/>`;
  const P = {};
  /* ---- from nature ---- */
  P.turtle = g1taTile("meadow", g1taSh(52, 88, 36) + `<g ${o}><path d="M84 70q10 -2 12 4q-6 2 -12 0Z" fill="#9fd07a"/><path d="M30 68v12q0 6 6 6h4q5 0 5 -6V68ZM62 68v12q0 6 6 6h4q5 0 5 -6V68Z" fill="#8cc46a"/>
    <path d="M30 60Q14 62 9 52Q6 40 18 38Q30 38 32 52Z" fill="#a9d884"/><path d="M20 68Q22 30 54 30Q86 30 88 68Z" fill="#4f9a52"/></g>
    <g fill="#7cc06a" stroke="#2f6e3a" stroke-width="2" stroke-linejoin="round"><path d="M46 38h16l7 11l-7 11H46l-7 -11Z"/><path d="M27 53l8 -10l7 9l-6 11h-9ZM81 53l-8 -10l-7 9l6 11h9Z"/></g>
    ${hi("M30 50Q34 38 46 34", 2.6, .5)}<g ${o}><path d="M16 68H92Q93 75 86 75H22Q15 75 16 68Z" fill="#d8b56a"/></g><path d="M13 49q3 3 7 1" fill="none" ${o2}/>${g1taEye(17, 44, 3)}<circle cx="24" cy="50" r="2.4" fill="#f77fb0" opacity=".6"/>`);
  P.burr = g1taTile("garden", g1taSh(50, 92, 22) + `<path d="M50 30Q52 16 64 8" fill="none" stroke="#2b2350" stroke-width="7" stroke-linecap="round"/><path d="M50 30Q52 16 64 8" fill="none" stroke="#7a9a4a" stroke-width="3.4" stroke-linecap="round"/><path d="M58 16Q72 10 82 20Q70 26 58 16Z" fill="#5cba68" ${o2}/>
    <g stroke="#5c3716" stroke-width="2.2" stroke-linecap="round" fill="none">${range(0, 23).map(i => { const a = i * Math.PI / 12 + .13, L = 30 + (i % 3) * 2, c = Math.cos(a), s = Math.sin(a), x = 50 + c * L, y = 58 + s * L; return `<path d="M${(50 + c * 20).toFixed(1)} ${(58 + s * 20).toFixed(1)}L${x.toFixed(1)} ${y.toFixed(1)}q${(c * 2 - s * 3).toFixed(1)} ${(s * 2 + c * 3).toFixed(1)} ${(-s * 3.6 - c * 1.6).toFixed(1)} ${(c * 3.6 - s * 1.6).toFixed(1)}"/>`; }).join("")}</g>
    <circle cx="50" cy="58" r="23" fill="#a9763f" ${o}/><path d="M30 66Q50 86 70 66Q66 80 50 80Q36 80 30 66Z" fill="#2b2350" opacity=".2"/><g fill="none" stroke="#7a4f25" stroke-width="1.8" stroke-linecap="round">${range(0, 9).map(i => { const x = 50 + Math.cos(i * 2.4) * (5 + i * 1.5), y = 58 + Math.sin(i * 2.4) * (5 + i * 1.5); return `<path d="M${x.toFixed(1)} ${y.toFixed(1)}l2 -4M${(x - 1).toFixed(1)} ${y.toFixed(1)}l-3 -2"/>`; }).join("")}</g>${hi("M34 50Q38 40 48 38", 3, .5)}`)
  P.duck = g1taTile("pond", g1taSh(54, 92, 30) + `<g ${o}><path d="M50 70l-4 12M64 70l2 12" fill="none" stroke-width="4"/><path d="M46 80l-16 9q8 6 24 2Z" fill="#ff8c32"/><path d="M66 80l-12 10q10 5 24 0Z" fill="#ff8c32"/></g><path d="M45 82l-8 7M47 83l0 8M66 83l-4 8M68 83l5 7" stroke="#2b2350" stroke-width="1.6" stroke-linecap="round"/>
    <g ${o}><path d="M30 46Q26 72 54 72Q86 72 90 48Q80 54 70 44Q50 40 40 46Z" fill="#fffdf6"/><path d="M24 30Q6 31 6 36Q10 41 24 38Z" fill="#ff9d2e"/><circle cx="32" cy="30" r="14" fill="#fffdf6"/></g>
    <path d="M36 62Q52 72 74 62Q62 68 48 66Z" fill="#2b2350" opacity=".14"/><path d="M48 52Q60 46 76 52Q70 64 56 62Q48 60 48 52Z" fill="#e9e4d6" ${o2}/><path d="M56 56q6 -3 12 0M54 60q6 -2 10 0" fill="none" stroke="#2b2350" stroke-width="1.5" stroke-linecap="round" opacity=".6"/>${hi("M8 35.4H20", 1.6, .7)}${g1taEye(29, 27, 3.2)}<circle cx="36" cy="35" r="2.6" fill="#f77fb0" opacity=".5"/>`);
  P.bird = g1taTile("sky", `<g ${o}><path d="M34 56L10 60L16 52L8 46L32 48Z" fill="#1f62b8"/><path d="M56 48Q58 22 78 8Q80 18 76 26Q84 28 78 38Q80 46 68 52Z" fill="#4a8ee8"/>
    <path d="M28 54Q28 42 46 42H64Q80 42 80 54Q78 68 58 68H44Q28 68 28 54Z" fill="#2f7fe0"/><path d="M86 46L96 51L86 55Z" fill="#ffcb2b"/><circle cx="76" cy="48" r="12" fill="#2f7fe0"/>
    <path d="M42 54Q34 30 18 10Q32 12 38 20Q44 16 50 24Q58 22 60 32Q68 38 62 54Z" fill="#8fc3fa"/></g>
    <path d="M36 60Q50 68 70 60Q64 66 52 66Q42 66 36 60Z" fill="#fff" opacity=".9"/><path d="M30 22Q40 30 46 48M40 24Q48 32 52 48M52 30Q56 38 57 48" fill="none" stroke="#2b2350" stroke-width="1.6" stroke-linecap="round" opacity=".4"/>${hi("M24 16Q32 18 36 24", 2.2, .7)}${g1taEye(79, 46, 3.2)}<circle cx="72" cy="53" r="2.6" fill="#f77fb0" opacity=".5"/>`)
  P.sheep = g1taTile("meadow", g1taSh(54, 90, 32) + `<g ${o}><path d="M40 70V86M50 72V86M66 72V86M76 70V86" fill="none" stroke-width="7.5"/></g><path d="M40 70V86M50 72V86M66 72V86M76 70V86" fill="none" stroke="#5a5068" stroke-width="3.2" stroke-linecap="round"/>
    <g ${o}><path d="M88 50q8 0 8 6q-4 4 -8 0Z" fill="#fffdf6"/><path d="M34 44Q30 32 42 30Q46 20 58 24Q68 18 76 26Q88 26 88 38Q96 46 88 56Q90 68 78 70Q70 78 60 72Q50 80 42 72Q30 72 32 60Q26 52 34 44Z" fill="#fffdf6"/>
    <path d="M12 40Q6 38 6 44Q10 48 16 46Z" fill="#5a5068"/><path d="M14 38Q14 26 26 26Q38 26 38 40V52Q38 64 26 64Q14 64 14 52Z" fill="#6b6079"/><path d="M36 38Q44 36 44 42Q40 46 36 44Z" fill="#5a5068"/><path d="M16 32Q14 22 22 22Q26 16 32 22Q40 22 36 32Q26 26 16 32Z" fill="#fffdf6"/></g>
    <path d="M40 62Q50 72 60 66Q70 72 80 62Q76 70 66 70Q56 76 48 70Q42 70 40 62Z" fill="#2b2350" opacity=".12"/><path d="M48 40q4 -5 9 -1M64 36q5 -4 9 0M54 54q4 -4 9 0M72 50q4 -3 7 1" fill="none" stroke="#2b2350" stroke-width="1.6" stroke-linecap="round" opacity=".45"/>
    <circle cx="21" cy="42" r="3.6" fill="#fff"/><circle cx="20.4" cy="42.4" r="2" fill="#2b2350"/><circle cx="32" cy="42" r="3.6" fill="#fff"/><circle cx="31.4" cy="42.4" r="2" fill="#2b2350"/><path d="M23 54q3 3 6 0" fill="none" ${o2}/><path d="M24.4 51h3.2l-1.6 2Z" fill="#2b2350"/>`);
  P.butterfly = g1taTile("garden", `<path d="M26 100Q28 92 24 84" fill="none" stroke="#3f8f4a" stroke-width="4" stroke-linecap="round"/><g ${o2}>${range(0, 7).map(i => `<ellipse cx="24" cy="70" rx="5" ry="9" fill="#f9a8c8" transform="rotate(${i * 45} 24 80)"/>`).join("")}<circle cx="24" cy="80" r="6.5" fill="#ffcb2b"/></g>
    <g ${o}><path d="M58 40Q54 6 80 6Q96 8 92 26Q90 40 64 46Z" fill="#ff8c32"/><path d="M62 46Q88 40 92 54Q94 70 78 70Q66 70 60 52Z" fill="#ffb347"/></g>
    <g fill="#fff" stroke="#2b2350" stroke-width="1.4"><circle cx="80" cy="18" r="5"/><circle cx="68" cy="27" r="3.4"/><circle cx="80" cy="57" r="4"/></g><path d="M64 42Q72 24 88 14M66 48Q78 50 88 58" fill="none" stroke="#2b2350" stroke-width="1.5" opacity=".45" stroke-linecap="round"/>
    <g ${o}><path d="M64 54Q54 54 48 44Q52 38 60 42Q66 46 64 54Z" fill="#5a4a7a"/><circle cx="46" cy="40" r="7" fill="#6b5a8e"/><path d="M44 34Q40 22 32 20M48 33Q48 22 42 16" fill="none" stroke-width="2"/></g><circle cx="32" cy="20" r="2" fill="#2b2350"/><circle cx="42" cy="16" r="2" fill="#2b2350"/>
    <path d="M41 44Q26 46 25 58Q24 70 31 72Q37 72 36 66Q34 62 30 65" fill="none" stroke="#2b2350" stroke-width="5" stroke-linecap="round"/><path d="M41 44Q26 46 25 58Q24 70 31 72Q37 72 36 66Q34 62 30 65" fill="none" stroke="#e0963c" stroke-width="2" stroke-linecap="round"/>${g1taEye(44.6, 39, 2.6)}`)
  P.leaf = g1taTile("rain", `<path d="M50 62Q54 80 48 100" fill="none" stroke="#2b2350" stroke-width="8" stroke-linecap="round"/><path d="M50 62Q54 80 48 100" fill="none" stroke="#3f8f4a" stroke-width="4" stroke-linecap="round"/>
    <g ${o}><path d="M50 14Q20 16 8 46Q4 58 12 62Q30 50 50 62Q70 50 88 62Q96 58 92 46Q80 16 50 14Z" fill="#4fae5c"/></g><path d="M50 14Q70 20 84 44Q90 54 88 62Q70 50 50 62Z" fill="#3f9a4d"/>
    <path d="M50 18V60M50 30Q38 34 24 48M50 30Q62 34 76 48M50 44Q42 46 34 54M50 44Q58 46 66 54" fill="none" stroke="#c5eeb0" stroke-width="2" stroke-linecap="round"/>${hi("M18 44Q26 26 42 20", 2.6, .5)}
    <g fill="#9fd4ff" stroke="#2f7fe0" stroke-width="1.5"><path d="M30 28q-4 6 0 9q4 -3 0 -9zM68 34q-4 6 0 9q4 -3 0 -9zM10 66q-4 7 0 10q4 -3 0 -10zM90 66q-4 7 0 10q4 -3 0 -10zM14 82q-3 6 0 8q3 -2 0 -8zM86 82q-3 6 0 8q3 -2 0 -8z"/></g>`);
  P.octopus = g1taTile("sea", g1taSh(50, 92, 34) + `<g ${o}><path d="M34 54Q14 58 12 74Q10 86 20 86Q18 76 26 72Q34 70 40 62Z" fill="#f06a9c"/><path d="M66 54Q86 58 88 74Q90 86 80 86Q82 76 74 72Q66 70 60 62Z" fill="#f06a9c"/>
    <path d="M40 60Q30 74 34 86Q38 94 46 90Q40 84 44 76Q48 70 48 62Z" fill="#f77fb0"/><path d="M60 60Q70 74 66 86Q62 94 54 90Q60 84 56 76Q52 70 52 62Z" fill="#f77fb0"/>
    <path d="M26 44Q24 12 50 12Q76 12 74 44Q74 62 50 64Q26 62 26 44Z" fill="#f77fb0"/></g>
    <g fill="#ffd3e4" stroke="#c2577f" stroke-width="1.2"><circle cx="17" cy="74" r="2.6"/><circle cx="21" cy="66" r="2.4"/><circle cx="28" cy="61" r="2.2"/><circle cx="83" cy="74" r="2.6"/><circle cx="79" cy="66" r="2.4"/><circle cx="72" cy="61" r="2.2"/><circle cx="38" cy="82" r="2.4"/><circle cx="39" cy="73" r="2.2"/><circle cx="62" cy="82" r="2.4"/><circle cx="61" cy="73" r="2.2"/></g>
    <path d="M30 50Q50 66 70 50Q66 60 50 61Q34 60 30 50Z" fill="#2b2350" opacity=".14"/>${hi("M32 34Q34 20 46 17", 3, .55)}<g ${o2}><circle cx="41" cy="40" r="6.5" fill="#fff"/><circle cx="59" cy="40" r="6.5" fill="#fff"/></g>${g1taEye(42, 41, 3.2)}${g1taEye(58, 41, 3.2)}<path d="M45 52q5 4 10 0" fill="none" ${o2}/><circle cx="34" cy="50" r="3" fill="#e8433f" opacity=".35"/><circle cx="66" cy="50" r="3" fill="#e8433f" opacity=".35"/>`);
  P.crab = g1taTile("beach", g1taSh(50, 88, 34) + `<g ${o}><path d="M30 68L16 76M32 72L20 84M70 68L84 76M68 72L80 84M34 76L28 88M66 76L72 88" fill="none" stroke-width="6.5"/></g><path d="M30 68L16 76M32 72L20 84M70 68L84 76M68 72L80 84M34 76L28 88M66 76L72 88" fill="none" stroke="#e8433f" stroke-width="2.6" stroke-linecap="round"/>
    <g ${o}><path d="M30 58Q18 52 18 40" fill="none" stroke-width="8"/><path d="M70 58Q82 52 82 40" fill="none" stroke-width="8"/></g><path d="M30 58Q18 52 18 40M70 58Q82 52 82 40" fill="none" stroke="#e8433f" stroke-width="4" stroke-linecap="round"/>
    <g ${o}><path d="M18 42Q4 38 6 24Q8 14 18 14L16 26L26 18Q32 30 24 40Q22 42 18 42Z" fill="#ff6b5e"/><path d="M82 42Q96 38 94 24Q92 14 82 14L84 26L74 18Q68 30 76 40Q78 42 82 42Z" fill="#ff6b5e"/>
    <path d="M42 50V40M58 50V40" fill="none" stroke-width="3"/><path d="M24 64Q24 48 50 48Q76 48 76 64Q76 80 50 80Q24 80 24 64Z" fill="#e8433f"/></g>
    <path d="M28 70Q50 84 72 70Q68 79 50 79Q32 79 28 70Z" fill="#2b2350" opacity=".18"/>${hi("M32 58Q38 52 48 51", 2.6, .5)}${hi("M10 26Q10 20 15 17", 2, .6)}${hi("M90 26Q90 20 85 17", 2, .6)}
    <g ${o2}><circle cx="42" cy="38" r="5.6" fill="#fff"/><circle cx="58" cy="38" r="5.6" fill="#fff"/></g>${g1taEye(42.6, 38.6, 2.8)}${g1taEye(57.4, 38.6, 2.8)}<path d="M44 68q6 5 12 0" fill="none" ${o2}/>`);
  P.cactus = g1taTile("desert", g1taSh(50, 90, 26) + `<g ${o}><path d="M34 62H22Q14 62 14 54V42Q14 36 20 36Q26 36 26 42V50H34ZM66 54H78Q86 54 86 46V30Q86 24 80 24Q74 24 74 30V42H66Z" fill="#4fae5c"/><path d="M36 88V28Q36 12 50 12Q64 12 64 28V88Z" fill="#5cba68"/></g>
    <path d="M56 16Q64 20 64 28V88H56Z" fill="#2b2350" opacity=".13"/><path d="M43 22V86M50 16V86M57 22V86M20 40V58M80 28V50" stroke="#3f8f4a" stroke-width="1.8" stroke-linecap="round"/>${hi("M40 30Q40 20 46 17", 2.4, .5)}
    <path d="M36 34l-6 -3M36 48l-6 -2M36 76l-6 -2M64 34l6 -3M64 66l6 -2M64 80l6 -2M46.5 30l-3 -5M53.5 30l3 -5M46.5 48l-3 -4M53.5 48l3 -4M46.5 66l-3 -4M53.5 66l3 -4M14 46l-5 -2M14 54l-5 2M86 36l5 -2M86 44l5 2M20 36l-2 -6M80 24l2 -6" stroke="#2b2350" stroke-width="1.8" stroke-linecap="round"/>
    <g ${o2}><path d="M50 14Q42 8 44 2Q50 4 50 8Q50 4 56 2Q58 8 50 14Z" fill="#f77fb0"/><circle cx="50" cy="11" r="2.4" fill="#ffcb2b"/></g>`);
  /* ---- made by people ---- */
  P["hard hat"] = g1taTile("room", g1taSh(50, 80, 40, 4) + `<g ${o}><path d="M20 64Q20 26 50 26Q80 26 80 64Z" fill="#ffcb2b"/><path d="M43 27Q50 20 57 27V64H43Z" fill="#ffe27a"/><path d="M10 64H90Q93 74 84 74H16Q7 74 10 64Z" fill="#f0b21a"/></g>
    <path d="M66 32Q80 42 80 64H68Q70 46 66 32Z" fill="#2b2350" opacity=".12"/>${hi("M27 54Q28 40 38 33", 3.4, .65)}${hi("M16 67.5H60", 2, .5)}<path d="M30 64V58M70 64V58" stroke="#2b2350" stroke-width="2" stroke-linecap="round" opacity=".5"/>`);
  P["sticky shoe strap"] = g1taTile("room", g1taSh(50, 82, 44, 4) + `<g ${o}><path d="M6 68V72Q6 78 12 78H88Q95 78 95 71L94 66H6Z" fill="#fffdf6"/><path d="M6 66V38Q6 28 16 28H28Q33 28 35 33Q45 52 70 54Q93 56 94 66Z" fill="#2f7fe0"/><path d="M72 54.2Q93 56 94 66H66Q66 58 72 54.2Z" fill="#9fc9f8"/><path d="M6 46H17V66H6Z" fill="#ffcb2b"/><path d="M11 33Q20 27 30 31Q27 40 14 40Z" fill="#1c4a8f" stroke-width="2.2"/>
    <path d="M33 37L43.5 46L50 66H36Z" fill="#fffdf6"/><path d="M48.5 49L59 52.4L66 66H53Z" fill="#fffdf6"/><path d="M36 58H47.6L50 66H36ZM53 60H63L66 66H53Z" fill="#ff8c32" stroke-width="2.2"/></g>
    <g fill="#2b2350" opacity=".45"><circle cx="38" cy="45" r="1"/><circle cx="41" cy="50" r="1"/><circle cx="38" cy="53" r="1"/><circle cx="53" cy="54" r="1"/><circle cx="57" cy="56.4" r="1"/></g>${hi("M10 44Q10 33 16 32", 2.2, .5)}${hi("M74 58Q84 58 90 63", 2, .7)}<path d="M10 72H90" stroke="#2b2350" stroke-width="1.6" stroke-dasharray="3 4" opacity=".4"/>`)
  P["swim flippers"] = g1taTile("pond", (() => { const fin = (c, l) => `<g ${o}><path d="M-9 -34Q-10 -40 -4 -40H4Q10 -40 9 -34L8 -18L20 22Q23 34 12 34H-12Q-23 34 -20 22L-8 -18Z" fill="${c}"/><path d="M-6 -36H6V-24Q0 -20 -6 -24Z" fill="#2b2350" opacity=".75" stroke-width="2"/></g><path d="M-10 -8L-14 28M0 -10V30M10 -8L14 28" stroke="${l}" stroke-width="3" stroke-linecap="round"/><path d="M-14 18L-6 -14" stroke="#fff" stroke-opacity=".5" stroke-width="2.4" stroke-linecap="round"/>`; return g1taSh(50, 90, 36) + `<g transform="translate(36 50) rotate(-14)">${fin("#22b0a8", "#7fe0d6")}</g><g transform="translate(66 52) rotate(12)">${fin("#2bc4ba", "#9aeee4")}</g>`; })());
  P["plane wings"] = g1taTile("sky", `<g ${o}><path d="M50 44L40 20H52L66 42Z" fill="#c9ced8"/><path d="M16 48L8 24H22L34 46Z" fill="#e8433f"/><path d="M10 54Q10 42 26 42H70Q90 42 94 54Q90 64 70 64H26Q10 64 10 54Z" fill="#fffdf6"/><path d="M76 43Q90 45 94 54H74Q72 48 76 43Z" fill="#9fd4ff"/><path d="M46 56L26 86H42L68 58Z" fill="#e8433f"/><path d="M12 58L4 66H18L24 60Z" fill="#e8433f"/></g>
    <path d="M12 56H72Q86 56 93 54Q90 64 70 64H26Q12 64 12 56Z" fill="#e8433f" opacity=".9"/><path d="M10 54Q10 42 26 42H70Q90 42 94 54Q90 64 70 64H26Q10 64 10 54Z" fill="none" ${o}/><g fill="#9fd4ff" stroke="#2b2350" stroke-width="1.6"><circle cx="34" cy="50" r="2.8"/><circle cx="44" cy="50" r="2.8"/><circle cx="54" cy="50" r="2.8"/><circle cx="64" cy="50" r="2.8"/></g>${hi("M22 45.5H62", 2, .8)}${hi("M34 80L50 62", 2.2, .45)}`);
  P["wool coat"] = g1taTile("room", g1taSh(50, 92, 30) + `<g ${o}><path d="M34 20L18 30L8 60L22 66L30 46V88H70V46L78 66L92 60L82 30L66 20Q50 32 34 20Z" fill="#d9534f"/><path d="M34 20Q50 34 66 20L62 14Q50 22 38 14Z" fill="#fbe9c8"/><path d="M34 20L50 40L42 46L30 28ZM66 20L50 40L58 46L70 28Z" fill="#fbe9c8"/><path d="M50 40V88" fill="none" stroke-width="2.2"/><path d="M34 66H44V76H34ZM56 66H66V76H56Z" fill="#c2413d" stroke-width="2.2"/></g>
    <path d="M62 46H70V88H62Z" fill="#2b2350" opacity=".12"/><g fill="#ffcb2b" stroke="#2b2350" stroke-width="1.6"><circle cx="54" cy="50" r="2.4"/><circle cx="54" cy="60" r="2.4"/><circle cx="54" cy="82" r="2.4"/></g>
    <path d="M14 50q2 -3 4 0M22 40q2 -3 4 0M36 54q2 -3 4 0M34 84q2 -3 4 0M80 44q2 -3 4 0M84 54q2 -3 4 0M60 58q2 -3 4 0" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.8" stroke-linecap="round"/><path d="M10 60L22 66M90 60L78 66" stroke="#fbe9c8" stroke-width="4" stroke-linecap="round"/>`);
  P["drinking straw"] = g1taTile("room", g1taSh(50, 88, 26) + `<path d="M56 82L46 24Q45 18 51 16L72 9" fill="none" stroke="#2b2350" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M56 82L46 24Q45 18 51 16L72 9" fill="none" stroke="#e8433f" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M54.6 74L53.4 67M52 59L50.8 52M49.4 44L48.2 37M47.4 28L46.6 23M55 14.6L61 12.6M65 11.2L70 9.6" stroke="#fff" stroke-width="4.6"/>
    <g ${o}><path d="M26 36H74L68 86Q68 88 64 88H36Q32 88 32 86Z" fill="#dff3ff" fill-opacity=".72"/></g><path d="M28.6 52H71.4L67.4 85.6H32.6Z" fill="#ffab3d" opacity=".85"/><path d="M28.6 52q5.4 -4 10.8 0t10.8 0t10.8 0t10.4 0" fill="none" stroke="#ffd591" stroke-width="2.4"/><g fill="#fff" opacity=".7"><circle cx="40" cy="64" r="2.4"/><circle cx="60" cy="72" r="2"/><circle cx="46" cy="78" r="1.6"/></g>${hi("M33 42L37 80", 3, .8)}<path d="M26 36H74" stroke="#2b2350" stroke-width="3" stroke-linecap="round"/>`);
  P.umbrella = g1taTile("rain", g1taSh(46, 94, 16) + `<path d="M50 48V82Q50 92 42 92Q35 92 35 85" fill="none" stroke="#2b2350" stroke-width="7.5" stroke-linecap="round"/><path d="M50 48V82Q50 92 42 92Q35 92 35 85" fill="none" stroke="#c98f52" stroke-width="3.4" stroke-linecap="round"/>
    <g ${o}><path d="M50 10V18" fill="none" stroke-width="4"/><path d="M6 52Q8 16 50 16Q92 16 94 52Q86 44 78 52Q70 44 64 52Q56 44 50 52Q44 44 36 52Q30 44 22 52Q14 44 6 52Z" fill="#e8433f"/></g>
    <path d="M50 16Q38 26 36 52Q44 44 50 52Q56 44 64 52Q62 26 50 16Z" fill="#ffcb2b"/><path d="M50 16Q22 22 22 52Q14 44 6 52Q8 22 50 16ZM50 16Q78 22 78 52Q86 44 94 52Q92 22 50 16Z" fill="#2b2350" opacity=".1"/>
    <path d="M50 16Q38 26 36 52M50 16Q62 26 64 52M50 16Q24 24 22 52M50 16Q76 24 78 52" fill="none" stroke="#2b2350" stroke-width="1.8"/><path d="M6 52Q8 16 50 16Q92 16 94 52Q86 44 78 52Q70 44 64 52Q56 44 50 52Q44 44 36 52Q30 44 22 52Q14 44 6 52Z" fill="none" ${o}/>${hi("M14 40Q20 26 34 21", 2.6, .55)}`);
  P["suction cup"] = g1taTile("tiles", `<ellipse cx="52" cy="46" rx="31" ry="30" fill="#2b2350" opacity=".12"/><g ${o}><circle cx="50" cy="42" r="30" fill="#8fc3fa" fill-opacity=".85"/></g><circle cx="50" cy="42" r="21" fill="#b9dcff" opacity=".7"/><circle cx="50" cy="42" r="21" fill="none" stroke="#2f7fe0" stroke-width="1.6" opacity=".6"/><path d="M66 20Q84 34 76 58Q70 70 56 72Q78 60 66 20Z" fill="#2b2350" opacity=".12"/>${hi("M27 36Q30 22 44 16", 3.6, .85)}<circle cx="29" cy="46" r="2.2" fill="#fff" opacity=".85"/>
    <path d="M50 44V70Q50 84 62 84Q72 84 72 74" fill="none" stroke="#2b2350" stroke-width="9" stroke-linecap="round"/><path d="M50 44V70Q50 84 62 84Q72 84 72 74" fill="none" stroke="#dfe3ea" stroke-width="4.4" stroke-linecap="round"/><path d="M48.6 50V70Q49 80 56 82" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".8"/><g ${o2}><circle cx="50" cy="42" r="8" fill="#2f7fe0"/></g><circle cx="48" cy="40" r="2.4" fill="#fff" opacity=".7"/>`)
  P.tongs = g1taTile("room", g1taSh(52, 84, 38, 4) + `<g ${o}><path d="M18 52Q50 62 82 70Q92 72 92 64Q92 60 86 60Q54 52 22 44Z" fill="#aab1bd"/><path d="M18 46Q50 36 82 28Q92 26 92 34Q92 38 86 38Q54 46 22 54Z" fill="#dfe3ea"/><path d="M84 28Q94 26 93 34Q92 38 86 38Q82 38 84 28ZM84 70Q94 72 93 64Q92 60 86 60Q82 60 84 70Z" fill="#c3c8d1" stroke-width="2.2"/>
    <path d="M10 42Q8 36 14 34L34 30L38 44L20 52Q12 54 10 48Z" fill="#e8433f"/></g><circle cx="20" cy="42" r="3" fill="#fff" stroke="#2b2350" stroke-width="1.8"/>${hi("M40 40Q60 34 80 31", 2, .85)}${hi("M17 37L30 34", 2, .5)}<path d="M87 30v5M90 30v5M87 63v5M90 63v5" stroke="#2b2350" stroke-width="1.3" stroke-linecap="round" opacity=".6"/>`);
  P["prickly fence"] = g1taTile("meadow", g1taSh(50, 92, 44) + `<g ${o}>${[16, 50, 84].map(x => `<path d="M${x - 8} 90V30L${x} 18L${x + 8} 30V90Z" fill="#d6a063"/>`).join("")}</g>${[16, 50, 84].map(x => `<path d="M${x + 4} 28V90" stroke="#2b2350" stroke-opacity=".14" stroke-width="5"/><path d="M${x - 4} 32V84" stroke="#fff" stroke-opacity=".45" stroke-width="2" stroke-linecap="round"/><path d="M${x - 1} 44q3 10 0 22" fill="none" stroke="#a8713a" stroke-width="1.4" stroke-linecap="round"/><circle cx="${x}" cy="40" r="1.6" fill="#2b2350"/><circle cx="${x}" cy="68" r="1.6" fill="#2b2350"/>`).join("")}
    <path d="M0 40Q33 44 50 40T100 40M0 68Q33 72 50 68T100 68" fill="none" stroke="#2b2350" stroke-width="4.4"/><path d="M0 40Q33 44 50 40T100 40M0 68Q33 72 50 68T100 68" fill="none" stroke="#c3c8d1" stroke-width="2"/>
    <path d="${[[28, 41.6], [38, 42], [62, 40.4], [72, 40], [30, 69.6], [38, 70], [62, 68.4], [70, 68]].map(([x, y]) => `M${x - 4} ${y - 5}L${x + 4} ${y + 5}M${x + 4} ${y - 5}L${x - 4} ${y + 5}`).join("")}" stroke="#2b2350" stroke-width="2.4" stroke-linecap="round"/>`);
  /* ---- things to send a signal about, and who gets it ---- */
  P.apple = `<svg viewBox="0 0 40 40" aria-hidden="true"><g ${o2}><path d="M20 13Q21 7 25 5" fill="none" stroke-width="2.6"/><path d="M21 9Q27 4 32 8Q27 13 21 9Z" fill="#5cba68"/><path d="M20 13Q12 8 7 15Q3 23 9 31Q14 38 20 35Q26 38 31 31Q37 23 33 15Q28 8 20 13Z" fill="#e8433f"/></g><path d="M26 14Q33 18 31 29Q27 36 22 35Q30 28 26 14Z" fill="#2b2350" opacity=".16"/><path d="M10 22Q10 16 14 14" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2.2" stroke-linecap="round"/></svg>`;
  P.carrot = `<svg viewBox="0 0 40 40" aria-hidden="true"><g ${o2}><path d="M24 13Q22 5 27 3Q29 8 27 13ZM27 15Q32 8 37 10Q35 16 29 17ZM25 14Q28 6 34 4Q34 11 28 16Z" fill="#5cba68"/><path d="M22 13Q29 12 29 19Q22 30 6 37Q4 37 4 35Q10 20 22 13Z" fill="#ff8c32"/></g><path d="M27 15Q29 18 28 20Q20 31 7 36Q20 27 27 15Z" fill="#2b2350" opacity=".16"/><path d="M19 18l3 3M14 23l3 3M10 29l2.6 2.4" stroke="#c2611a" stroke-width="1.6" stroke-linecap="round"/><path d="M11 27Q14 20 20 16" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.8" stroke-linecap="round"/></svg>`;
  P.nut = `<svg viewBox="0 0 40 40" aria-hidden="true"><g ${o2}><path d="M8 17Q8 34 20 37Q32 34 32 17Z" fill="#b97a3c"/><path d="M6 17Q6 7 20 7Q34 7 34 17Q34 20 30 20H10Q6 20 6 17Z" fill="#8a5a2b"/><path d="M20 7V3" fill="none" stroke-width="2.6"/></g><path d="M26 20H32Q32 32 21 37Q28 30 26 20Z" fill="#2b2350" opacity=".18"/><path d="M12 13h3M18 11h3M24 13h3M15 16h3M22 16h3" stroke="#5c3716" stroke-width="1.5" stroke-linecap="round"/><path d="M13 24Q13 29 16 32" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2" stroke-linecap="round"/></svg>`;
  P.water = `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4Q8 19 8 26Q8 37 20 37Q32 37 32 26Q32 19 20 4Z" fill="#5cbdf0" ${o2}/><path d="M26 16Q32 22 32 26Q32 37 20 37Q30 32 26 16Z" fill="#2b2350" opacity=".15"/><path d="M13 27Q13 21 17 16" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="2.4" stroke-linecap="round"/><circle cx="15.4" cy="31" r="1.4" fill="#fff" opacity=".8"/></svg>`;
  P.ball = `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="21" r="15" fill="#fffdf6"/><path d="M20 6A15 15 0 0 0 7 13.6L20 21ZM33 13.6A15 15 0 0 1 33 28.4L20 21ZM20 36A15 15 0 0 1 7 28.4L20 21Z" fill="#e8433f"/><path d="M20 6A15 15 0 0 1 33 13.6L20 21Z" fill="#ffcb2b"/><path d="M7 13.6A15 15 0 0 0 7 28.4L20 21Z" fill="#2f7fe0"/><path d="M33 28.4A15 15 0 0 1 20 36L20 21Z" fill="#43b05c"/><path d="M28 9Q36 18 31 30Q26 36 20 36A15 15 0 0 0 28 9Z" fill="#2b2350" opacity=".13"/><circle cx="20" cy="21" r="15" fill="none" ${o2}/><circle cx="20" cy="21" r="3" fill="#fffdf6" stroke="#2b2350" stroke-width="1.6"/><path d="M10 16Q12 11 17 9" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="2.2" stroke-linecap="round"/></svg>`;
  P.banana = `<svg viewBox="0 0 40 40" aria-hidden="true"><g ${o2}><path d="M8 8Q6 6 9 5L12 6Q11 24 22 29Q30 32 36 28Q38 28 37 31Q30 39 19 36Q5 31 8 8Z" fill="#ffcb2b"/><path d="M8 8Q6 6 9 5L12 6L11.6 10L8 10Z" fill="#8a5a2b"/></g><path d="M36 28Q38 28 37 31Q30 39 19 36Q11 33 9 24Q14 34 24 34Q32 34 36 28Z" fill="#2b2350" opacity=".16"/><path d="M11 14Q12 24 18 28" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2" stroke-linecap="round"/><circle cx="36.6" cy="29.6" r="1.4" fill="#5c3716"/></svg>`;
  P.squirrel = `<svg viewBox="0 0 100 100" aria-hidden="true">${g1taSh(52, 94, 34, 4)}<g ${o}><path d="M58 90C86 94 99 74 94 50C91 28 76 14 61 20C52 24 54 35 62 35C58 48 63 62 60 76Z" fill="#c9692e"/>
    <path d="M30 26L31 9L42 22Z" fill="#c9692e"/><path d="M28 66Q26 44 44 44Q62 46 64 68Q66 90 46 90Q30 90 28 66Z" fill="#dd7f3f"/><path d="M52 72Q64 68 68 80Q68 90 56 90Q46 90 46 82Q46 74 52 72Z" fill="#dd7f3f"/><path d="M32 92Q30 86 40 86H54Q58 88 56 92Z" fill="#c9692e"/>
    <path d="M18 40Q18 22 36 22Q54 22 54 40Q54 54 38 56Q24 58 16 50Q14 46 18 40Z" fill="#dd7f3f"/><path d="M44 26L50 8L58 28Z" fill="#dd7f3f"/></g>
    <path d="M66 82C82 80 88 64 85 48C83 36 76 28 68 27" fill="none" stroke="#f0a765" stroke-width="6" stroke-linecap="round"/><path d="M34 62Q32 76 40 86H50Q40 76 42 60Z" fill="#fbe3c0"/><path d="M16 46Q18 56 30 56Q38 54 38 46Q32 42 24 44Z" fill="#fbe3c0"/><path d="M47 24L50 14L54 26Z" fill="#f9a8c8"/>
    <g ${o2}><path d="M36 62Q28 62 26 68Q30 72 38 68Z" fill="#dd7f3f"/><path d="M17 44.6h4.6l-2.3 2.8Z" fill="#2b2350"/><path d="M19.4 48q2 4 6 2" fill="none"/></g>${g1taEye(31, 37, 4)}<circle cx="36" cy="46" r="3" fill="#e8433f" opacity=".3"/><path d="M40 28Q46 28 50 34" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="2.4" stroke-linecap="round"/></svg>`;
  return P;
})();

/* ================= What Is My Rule? ================= */
const G1_RULES = {
  a1: ["add 1", x => x + 1, "+1"], a2: ["add 2", x => x + 2, "+2"], a3: ["add 3", x => x + 3, "+3"], a5: ["add 5", x => x + 5, "+5"], a10: ["add 10", x => x + 10, "+10"],
  s1: ["take away 1", x => x - 1, "−1"], s2: ["take away 2", x => x - 2, "−2"], s3: ["take away 3", x => x - 3, "−3"], d: ["double", x => x * 2, "×2"]
};
/* the number machine: a funnel in, a spout out, a screen, lamps, a dial, gears that turn and a pipe that puffs */
const G1_MACHINE = `<svg viewBox="0 0 200 150" aria-hidden="true">${G1TA_DEFS}
  <ellipse cx="100" cy="146" rx="80" ry="4" fill="#2b2350" opacity=".16"/>
  <g ${g1taO(4)}><path d="M42 118H64V140Q64 144 60 144H46Q42 144 42 140Z" fill="url(#g1ta-steel)"/><path d="M136 118H158V140Q158 144 154 144H140Q136 144 136 140Z" fill="url(#g1ta-steel)"/></g><path d="M38 144H68M132 144H162" stroke="#2b2350" stroke-width="5" stroke-linecap="round"/>
  <g class="g1cog g1ta-rev"><path d="${g1taTeeth(60, 34, 19, 14.5, 10)}" fill="#ffcb2b" ${g1taO(2.6)}/><circle cx="60" cy="34" r="8" fill="#f0b21a" stroke="#2b2350" stroke-width="2"/><path d="M60 26V42M52 34H68" stroke="#2b2350" stroke-width="2" stroke-linecap="round"/></g>
  <path d="M138 38V22Q138 13 147 13H160" fill="none" stroke="#2b2350" stroke-width="15" stroke-linejoin="round"/><path d="M138 38V22Q138 13 147 13H160" fill="none" stroke="#aab1bd" stroke-width="9" stroke-linejoin="round"/><path d="M135 36V22Q135 10.6 147 10.4H158" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2" stroke-linecap="round"/>
  <g ${g1taO(2.6)}><rect x="158" y="4" width="8" height="18" rx="2.5" fill="#8d929c"/><rect x="129" y="27" width="18" height="7" rx="2.5" fill="#8d929c"/></g>
  <g class="g1ta-steam" fill="#fff" stroke="#b9c3d6" stroke-width="1.4"><circle cx="174" cy="13" r="5"/><circle cx="183" cy="9" r="6.5"/><circle cx="193" cy="12" r="4.6"/></g>
  <g ${g1taO(3)}><rect x="87" y="29" width="26" height="7" rx="2.5" fill="#8d929c"/><path class="g1ta-beacon" d="M91 30V25Q91 16 100 16Q109 16 109 25V30Z" fill="#ff9d2e"/></g><path d="M95 27Q95 21 99 19.6" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2" stroke-linecap="round"/>
  <g ${g1taO(4.4)}><path d="M32 56L9 40Q4 37 4 43V107Q4 113 9 110L32 94Z" fill="#ffcb2b"/><path d="M168 60H190Q197 60 197 67V87Q197 94 190 94H168Z" fill="#ff8c32"/></g>
  <path d="M8.6 46V104L15 100V50.6Z" fill="#b97a00" opacity=".55"/><path d="M11 43.4L30 56.6" stroke="#fff" stroke-opacity=".7" stroke-width="2.4" stroke-linecap="round"/><path d="M14 104L31 93.4" stroke="#2b2350" stroke-opacity=".2" stroke-width="4"/>
  <rect x="188.4" y="66" width="5.2" height="22" rx="2.4" fill="#2b2350" opacity=".6"/><path d="M171 64.6H188" stroke="#fff" stroke-opacity=".6" stroke-width="2.2" stroke-linecap="round"/><path d="M171 90H190" stroke="#2b2350" stroke-opacity=".2" stroke-width="3.4"/>
  <rect x="28" y="34" width="144" height="90" rx="18" fill="#22b0a8" ${g1taO(5)}/>
  <path d="M30.6 98V106Q30.6 121.4 46 121.4H154Q169.4 121.4 169.4 106V98Q140 104 100 104Q60 104 30.6 98Z" fill="#2b2350" opacity=".15"/><path d="M36 52Q36 41 47 40.4H126" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="4" stroke-linecap="round"/>
  <g fill="#d5f3f0" stroke="#2b2350" stroke-width="1.2"><circle cx="38" cy="62" r="2"/><circle cx="38" cy="92" r="2"/><circle cx="162" cy="48" r="2"/><circle cx="162" cy="92" r="2"/><circle cx="150" cy="41" r="2"/></g>
  <rect x="55" y="45" width="90" height="50" rx="12" fill="#17807a" ${g1taO(3)}/><rect x="60.4" y="50.4" width="79.2" height="39.2" rx="7.6" fill="#fffdf6" stroke="#2b2350" stroke-width="2.4"/><path d="M65 64L75 54M65 73L84 54" stroke="#cfeeff" stroke-width="3" stroke-linecap="round"/>
  <g stroke="#2b2350" stroke-width="2.4"><circle class="g1ta-lamp" cx="44" cy="109" r="5.4" fill="#e8433f"/><circle class="g1ta-lamp l2" cx="58" cy="109" r="5.4" fill="#ffcb2b"/><circle class="g1ta-lamp l3" cx="72" cy="109" r="5.4" fill="#43b05c"/></g><g fill="#fff" opacity=".8"><circle cx="42.4" cy="107.2" r="1.5"/><circle cx="56.4" cy="107.2" r="1.5"/><circle cx="70.4" cy="107.2" r="1.5"/></g>
  <circle cx="97" cy="109" r="9.6" fill="#fffdf6" ${g1taO(2.4)}/><path d="M91 112A6.6 6.6 0 0 1 93.6 103.6" fill="none" stroke="#43b05c" stroke-width="2.4"/><path d="M93.6 103.6A6.6 6.6 0 0 1 100.4 103.6" fill="none" stroke="#ffcb2b" stroke-width="2.4"/><path d="M100.4 103.6A6.6 6.6 0 0 1 103 112" fill="none" stroke="#e8433f" stroke-width="2.4"/><path class="g1ta-needle" d="M97 110L101.6 104.6" stroke="#2b2350" stroke-width="2" stroke-linecap="round"/><circle cx="97" cy="110" r="1.7" fill="#2b2350"/>
  <circle cx="142" cy="107" r="14.6" fill="#0e5a55" ${g1taO(3)}/><g class="g1cog"><path d="${g1taTeeth(142, 107, 11, 8, 8)}" fill="#ffcb2b" ${g1taO(2)}/><circle cx="142" cy="107" r="3" fill="#2b2350"/></g><path d="M132 102A11.6 11.6 0 0 1 140 95.6" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2.4" stroke-linecap="round"/>
  <text x="100" y="82" text-anchor="middle" font-size="32" font-weight="800" fill="#2b2350">?</text></svg>`;
function g1Rule(ctx, cfg) {
  const n = cfg.n || 4, got = []; let r = 0;
  (function round() {
    ctx.pips(r, n);
    if (r >= n) return g1End(ctx, got);
    const key = pick(cfg.rules), [name, f, sign] = G1_RULES[key], ins = shuffle(range(cfg.lo, cfg.hi));
    let at = 0, miss = 0, x = 0;
    const F = g1ThinkFrame(ctx, "g1rule"), mrow = el("div", "g1mrow"), inC = el("div", "g1chip"), outC = el("div", "g1chip out", "?"), mach = el("div", "g1mach", G1_MACHINE), log = el("div", "g1log"), opts = el("div", "row g1opts");
    mrow.append(inC, mach, outC); F.scene.append(mrow, log); F.side.append(opts);
    const win = mach.querySelector("text");
    /* a number rolls in, the machine hums, the changed number pops out and is written down */
    const feed = (v, then) => {
      inC.textContent = v; inC.className = "g1chip popin"; outC.className = "g1chip out"; outC.textContent = "?";
      ctx.later(() => { inC.classList.add("gone"); mach.classList.add("g1hum"); sfx.pop(); }, 500);
      ctx.later(() => {
        mach.classList.remove("g1hum"); outC.textContent = f(v); outC.classList.add("popin", "lit");
        log.append(el("span", "g1pair popin", `<b>${v}</b><i>➜</i><b>${f(v)}</b>`));
        if (log.children.length > 5) log.firstChild.remove();
        then();
      }, 1300);
    };
    function ask() {
      x = ins[at++ % ins.length];
      const y = f(x), near = shuffle([...cfg.opts.map(k => G1_RULES[k][1](x)), x, y + 1, y - 1, y + 2].filter(v => v >= 0 && v !== y));
      const vals = [...new Set([y, ...near])].slice(0, 4).sort((a, b) => a - b);
      inC.textContent = x; inC.className = "g1chip popin"; outC.className = "g1chip out"; outC.textContent = "?";
      g1Dbg.out = y; g1Dbg.rule = name;
      opts.replaceChildren(...vals.map(v => btn("pill g1num", v, () => {
        opts.replaceChildren();
        feed(x, () => {
          if (v === y) { sfx.good(); F.tell(`Yes! ${x} became ${y}.`); return void ctx.later(askRule, 1700); }
          miss++; F.tell(`The machine made ${y}. Look at the numbers, then guess again.`); ctx.later(ask, 2600);
        });
      }, String(v))));
      ctx.prompt(`${x} goes in. What comes out? Make a guess.`);
    }
    function askRule() {
      opts.replaceChildren(...shuffle(cfg.opts).map(k => {
        const b = btn("pill g1rb", G1_RULES[k][0], () => {
          if (k !== key) { miss++; wrong(b); return F.tell(`Not that one. Look: ${x} became ${f(x)}.`); }
          opts.replaceChildren(); win.textContent = sign; sfx.good(); burst(mach);
          F.tell(`Yes! The rule is ${name}.`);
          got.push(miss === 0 ? 3 : miss === 1 ? 2 : 1); r++; ctx.later(round, 2600);
        });
        return b;
      }));
      ctx.prompt("What is the rule? What does the machine do to every number?");
    }
    ctx.prompt("Watch the machine. It changes every number the same way.");
    feed(ins[at++], () => ctx.later(() => feed(ins[at++], () => ctx.later(ask, 900)), 600));
  })();
}

/* ================= Growing Patterns ================= */
/* each pattern: how many blocks it grows by, and the squares it fills at step s (step s always holds step s − 1) */
const G1_PATS = {
  row: [1, s => range(0, s - 1).map(x => [x, 0])],
  tower: [1, s => range(0, s - 1).map(y => [0, y])],
  flag: [1, s => [[0, 0], [1, 0], [2, 0], ...range(1, s - 1).map(y => [1, y])]],
  two: [2, s => range(0, s - 1).flatMap(x => [[x, 0], [x, 1]])],
  ell: [2, s => [...range(0, s - 1).map(y => [0, y]), ...range(1, s - 1).map(x => [x, 0])]],
  cup: [2, s => [[1, 0], ...range(0, s - 1).flatMap(y => [[0, y], [2, y]])]],
  three: [3, s => range(0, s - 1).flatMap(x => [[x, 0], [x, 1], [x, 2]])],
  boot: [3, s => [...range(0, s - 1).map(y => [0, y]), ...range(1, s - 1).flatMap(x => [[x, 0], [x, 1]])]]
};
const g1Fig = (cells, color) => {
  const w = Math.max(...cells.map(c => c[0])) + 1, h = Math.max(...cells.map(c => c[1])) + 1;
  return `<svg viewBox="0 0 ${w * 20 + 4} ${h * 20 + 4}" style="--w:${w};--h:${h}" aria-hidden="true">${cells.map(([x, y]) => { const X = x * 20 + 3, Y = (h - 1 - y) * 20 + 3; return `<rect x="${X}" y="${Y}" width="18" height="18" rx="4" fill="${color}"/><path d="M${X + 1.5} ${Y + 14.6}h15" stroke="#2b2350" stroke-opacity=".2" stroke-width="3.4"/><path d="M${X + 4} ${Y + 9}q4.4 -2 10 0" fill="none" stroke="#2b2350" stroke-opacity=".2" stroke-width="1"/><path d="M${X + 4} ${Y + 12}V${Y + 6}Q${X + 4} ${Y + 4} ${X + 6} ${Y + 4}H${X + 13}" fill="none" stroke="#fff" stroke-opacity=".65" stroke-width="1.8" stroke-linecap="round"/><rect x="${X}" y="${Y}" width="18" height="18" rx="4" fill="none" stroke="#2b2350" stroke-width="2.5"/>`; }).join("")}</svg>`;
};
function g1Grow(ctx, cfg) {
  const n = cfg.n || 3, got = [], pats = shuffle(cfg.pats), cols0 = shuffle(G1_PAL); let r = 0;
  (function round() {
    ctx.pips(r, n);
    if (r >= n) return g1End(ctx, got);
    const [by, make] = G1_PATS[pats[r % pats.length]], B = 4, color = cols0[r % 7], want = make(B), count = want.length;
    const old = new Set(make(B - 1).map(String)), need = want.map(String).filter(k => !old.has(k));
    const W = Math.max(...want.map(c => c[0])) + 1, H = Math.max(...want.map(c => c[1])) + 1, cols = W + (W < 5 ? 1 : 0), rows = H + (H < 4 ? 1 : 0);
    const F = g1ThinkFrame(ctx, "g1grow"), stepsEl = el("div", "g1steps"), build = el("div", "g1build"), grid = el("div", "g1bgrid off"), cap = el("div", "g1cap", `Step ${B}`), opts = el("div", "row g1opts"), strip = el("div", "g1tstrip");
    range(1, B - 1).forEach(s => stepsEl.append(el("div", "g1step", `<small>Step ${s}</small>${g1Fig(make(s), color)}<b>${make(s).length}</b>`)));
    grid.style.cssText = `--cols:${cols};--rows:${rows};--c:${color}`;
    const on = new Set(), cells = {}; let guess = null, fails = 0, miss = 0, busy = true;
    for (let y = rows - 1; y >= 0; y--) for (let x = 0; x < cols; x++) {
      const k = x + "," + y, b = btn("g1bc" + (old.has(k) ? " old" : ""), "", () => {
        if (busy || old.has(k)) return;
        on.has(k) ? on.delete(k) : on.add(k); b.classList.toggle("on", on.has(k)); b.classList.remove("hint"); sfx.pop();
      }, old.has(k) ? "Block" : "Square");
      b.dataset.k = k; cells[k] = b; grid.append(b);
    }
    build.append(cap, grid); F.scene.append(stepsEl, build, strip); F.side.append(opts);
    g1Dbg.grow = { need, count, ten: make(10).length };
    const numOpts = (right, others, fn) => opts.replaceChildren(...[...new Set([right, ...shuffle(others.filter(v => v > 0 && v !== right))])].slice(0, 4).sort((a, b) => a - b).map(v => { const b = btn("pill g1num", v, () => fn(v, b), String(v)); return b; }));
    function finish() {
      got.push(miss === 0 ? 3 : miss === 1 ? 2 : 1); r++;
      opts.replaceChildren(g1Next(round));
    }
    function test() {
      if (busy) return;
      const extra = [...on].filter(k => !need.includes(k)), lack = need.filter(k => !on.has(k));
      if (extra.length || lack.length) {
        fails++; miss++; sfx.soft();
        extra.forEach(k => { on.delete(k); cells[k].classList.add("drop"); ctx.later(() => cells[k].classList.remove("on", "drop"), 450); });
        if (fails >= 3) lack.forEach(k => cells[k].classList.add("hint"));
        return F.tell(fails === 1 ? "Not yet. Look at steps 1, 2 and 3. What is added each time?" : `It grows by ${by} block${g1ThinkS(by)} each step.${fails >= 3 ? " The dots show where." : ""}`);
      }
      busy = true; grid.classList.add("off", "won"); sfx.good();
      [...old, ...need].sort((a, b) => a.split(",")[1] - b.split(",")[1] || a.split(",")[0] - b.split(",")[0]).forEach((k, i) => { cells[k].textContent = i + 1; });
      cap.innerHTML = `Step ${B}: <b>${count}</b>`;
      F.tell(guess === count ? `Step ${B} has ${count} blocks. Just what you guessed!` : `Step ${B} has ${count} blocks. You guessed ${guess}.`);
      if (cfg.ten) ctx.later(askTen, 2800); else finish();
    }
    function askTen() {
      const c10 = make(10).length, shown = el("div", "g1srow"); let upto = B;
      const draw = () => shown.replaceChildren(...range(B, 10).map(s => el("span", s <= upto ? "on" : "", `<small>${s}</small><b>${s <= upto ? make(s).length : "?"}</b>`)));
      strip.replaceChildren(el("small", "", "Step"), shown); strip.classList.add("on"); draw();
      numOpts(c10, [c10 - by, c10 + by, c10 - 2 * by, c10 + 2 * by, 10 + count, c10 + 1], (v, b) => {
        if (v !== c10) {
          miss++; wrong(b); b.disabled = true; b.classList.add("used");
          if (upto < 9) upto++;
          draw(); return F.tell(`Step ${upto} has ${make(upto).length}. Keep counting on to step 10.`);
        }
        upto = 10; draw(); sfx.good(); burst(shown);
        F.tell(`Yes! Step 10 has ${c10} blocks. It grows by ${by} each step.`); finish();
      });
      F.tell("", true);
      ctx.prompt("It keeps growing the same way. How many blocks will step 10 have?");
    }
    numOpts(count, [count - 1, count + 1, count + by, count - by, count + 2], v => {
      guess = v; busy = false; grid.classList.remove("off"); cap.innerHTML = `Step ${B} <i>Your guess: ${v}</i>`;
      opts.replaceChildren(ib("🔍", "Test", test, "pill go g1test"));
      ctx.prompt(`Now build step ${B}. Tap the squares to add blocks. Then press Test.`);
    });
    ctx.prompt(`Look how the blocks grow. How many blocks will step ${B} have? Make a guess.`);
  })();
}

/* ================= Marble Run ================= */
/* The ball falls straight down its lane. A ramp covers two lanes and rolls the ball off its low end into
   the next lane (a jump ramp throws it one lane farther). A block stops the ball. All of it is worked out
   before anything moves, so a solver can prove every board can be done. */
const G1M = { LW: 40, RH: 46, X0: 10, Y0: 56 };
const g1mSlot = (B, r, lane) => { const c = lane - ((lane + r) % 2); return c >= 0 && c + 1 < B.lim && !B.blocks.has(r + "," + c) && !B.blocks.has(r + "," + (c + 1)) ? c : -1; };
const g1mExit = (c, d, j) => d > 0 ? c + 2 + (j ? 1 : 0) : c - 1 - (j ? 1 : 0);
function g1mSim(B, ramps) {
  const { LW, RH, X0, Y0 } = G1M, X = l => X0 + (l + .5) * LW, pts = [[X(B.s), 18, 0]];
  let lane = B.s, used = 0;
  for (let r = 0; r < B.R; r++) {
    const y = Y0 + r * RH;
    if (B.blocks.has(r + "," + lane)) { pts.push([X(lane), y - 23, 1]); return { pts, end: "stuck", used }; }
    const c = g1mSlot(B, r, lane), rp = c >= 0 && ramps.get(r + "," + c);
    if (!rp) continue;
    used++;
    const xc = X0 + (c + 1) * LW, d = rp.d, yAt = x => y + d * 9 * (x - xc) / LW - 13, xe = xc + d * (LW - 3), ex = g1mExit(c, d, rp.j);
    pts.push([X(lane), yAt(X(lane)), 1], [xe, yAt(xe), 2]);
    if (ex < 0 || ex >= B.W) { pts.push([xe + d * 26, y + 44, 1]); return { pts, end: "off", used }; }
    if (B.blocks.has(r + "," + ex)) { if (rp.j) pts.push([(xe + X(ex)) / 2, y - 34, 3], [X(ex), y - 23, 3]); return { pts, end: "stuck", used }; }
    if (rp.j) pts.push([(xe + X(ex)) / 2, y - 34, 3], [X(ex), y + 12, 3]); else pts.push([X(ex), yAt(xe) + 12, 2]);
    lane = ex;
  }
  pts.push([X(lane), Y0 + B.R * RH - 12, 1]);
  return { pts, end: lane === B.pit ? "pit" : "land", lane, used };
}
/* the fewest ramps that take the ball to the bucket, and where they go (null when it cannot be done) */
function g1mSolve(B, jumps) {
  const memo = new Map();
  const go = (r, lane, j) => {
    if (r >= B.R) return lane === B.b ? { n: 0, mv: [] } : null;
    if (B.blocks.has(r + "," + lane)) return null;
    const key = r + "," + lane + "," + j;
    if (memo.has(key)) return memo.get(key);
    const c = g1mSlot(B, r, lane), fx = c >= 0 && B.fixed.get(r + "," + c); let best = null;
    const tryMv = (d, jj, cost) => {
      const ex = g1mExit(c, d, jj);
      if (ex < 0 || ex >= B.W || B.blocks.has(r + "," + ex)) return;
      const t = go(r + 1, ex, j - (cost ? jj : 0));
      if (t && (!best || t.n + cost < best.n)) best = { n: t.n + cost, mv: cost ? [{ r, c, d, j: jj }, ...t.mv] : t.mv };
    };
    if (fx) tryMv(fx.d, 0, 0);
    else {
      best = go(r + 1, lane, j);
      if (c >= 0) for (const d of [1, -1]) { tryMv(d, 0, 1); if (j > 0) tryMv(d, 1, 1); }
    }
    memo.set(key, best); return best;
  };
  return go(0, B.s, jumps);
}
function g1mMake(cfg) {
  const W = cfg.W, R = cfg.R, pit = cfg.jump ? W - 2 : -1, lim = cfg.jump ? W - 2 : W;
  for (let t = 0; t < 40000; t++) {
    const B = { W, R, pit, lim, s: rnd(0, lim - 1), b: cfg.jump ? W - 1 : rnd(0, W - 1), blocks: new Set(), fixed: new Map() };
    for (let i = 0; i < (cfg.blocks || 0); i++) B.blocks.add(rnd(1, R - 1) + "," + rnd(0, lim - 1));
    for (let i = 0; i < (cfg.fixed || 0); i++) { const r = rnd(0, R - 1), c = g1mSlot(B, r, rnd(0, lim - 1)); if (c >= 0) B.fixed.set(r + "," + c, { d: pick([1, -1]), fixed: true }); }
    if (B.blocks.size !== (cfg.blocks || 0) || B.fixed.size !== (cfg.fixed || 0)) continue;
    const first = g1mSim(B, B.fixed);
    if (first.end !== "land" || first.lane === B.b || (cfg.fixed && !first.used)) continue;
    const base = g1mSolve(B, 0);
    if (cfg.jump) { const sj = g1mSolve(B, 1); if (base || !sj || sj.n < 2 || sj.n > 3) continue; B.min = sj.n; B.sol = sj.mv; }
    else { if (!base || base.n !== cfg.min || (cfg.turn && new Set(base.mv.map(m => m.d)).size < 2)) continue; B.min = base.n; B.sol = base.mv; }
    B.first = first.lane;
    return B;
  }
  return g1mMake({ W: cfg.W, R: cfg.R, min: 1, fixed: 1 });
}
const g1mRamp = (c, r, d, kind) => {
  const { LW, RH, X0, Y0 } = G1M, xc = X0 + (c + 1) * LW, y = Y0 + r * RH, x1 = xc - d * (LW - 5), x2 = xc + d * (LW - 5);
  /* a metal ramp is bolted on for good; a wooden one is the child's to move; the painted one has a jump lip */
  const [base, light, dark] = kind === "fx" ? ["#a3a9b4", "#dfe3ea", "#6f7682"] : kind === "j" ? ["#a57be0", "#d6c2f5", "#6d3fb3"] : ["#e2a45c", "#f8d6a0", "#b4763a"];
  const line = `M${x1} ${y - 9}L${x2} ${y + 9}${kind === "j" ? `q${d * 9} 3 ${d * 11} -10` : ""}`, at = t => [(x1 + (x2 - x1) * t).toFixed(1), (y - 9 + 18 * t).toFixed(1)];
  const seg = (a, b) => `M${at(a).join(" ")}L${at(b).join(" ")}`, bolt = t => `<circle cx="${at(t)[0]}" cy="${at(t)[1]}" r="2.3" fill="#eef0f4" stroke="#2b2350" stroke-width="1.3"/><circle cx="${at(t)[0]}" cy="${at(t)[1]}" r=".7" fill="#2b2350"/>`;
  return `<path d="${line}" fill="none" stroke="#2b2350" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/><path d="${line}" fill="none" stroke="${base}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`
    + (kind ? "" : `<path d="${seg(.03, .15)}${seg(.85, .97)}" fill="none" stroke="#e8433f" stroke-width="9"/>`)
    + `<path d="${line}" fill="none" stroke="${light}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 -2.4)"/><path d="${seg(.2, .8)}" fill="none" stroke="${dark}" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="${kind === "fx" ? "1 6" : "10 4 5 4"}" transform="translate(0 2.5)"/>`
    + bolt(.09) + bolt(.91) + (kind === "fx" ? bolt(.5) : "");
};
function g1Marble(ctx, cfg) {
  const n = cfg.n || 3, got = [], { LW, RH, X0, Y0 } = G1M; let r = 0;
  (function round() {
    ctx.pips(r, n);
    if (r >= n) return g1End(ctx, got);
    const B = g1mMake(cfg), X = l => X0 + (l + .5) * LW, vw = X0 * 2 + B.W * LW, floor = Y0 + B.R * RH - 14, vh = floor + 54;
    g1Dbg.marble = B;
    const F = g1ThinkFrame(ctx, "g1marble"), tray = el("div", "row g1tray"), ctl = el("div", "row");
    const mine = new Map(); let phase = "guess", kind = 0, drops = 0, busy = false;
    const have = [cfg.jump ? B.min : B.min + 1, cfg.jump ? 1 : 0], left = j => have[j] - [...mine.values()].filter(m => !!m.j === !!j).length;
    const xs = X(B.s), grain = (x, y, w) => `<path d="M${x} ${y}q${w / 4} -2 ${w / 2} 0t${w / 2} 0" fill="none" stroke="#a8713a" stroke-width="1.3" stroke-linecap="round" opacity=".7"/>`;
    const screw = (x, y) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#dfe3ea" stroke="#2b2350" stroke-width="1.3"/><path d="M${x - 1.5} ${y - 1.5}l3 3" stroke="#2b2350" stroke-width="1"/>`;
    /* a peg board in a wooden frame, standing on the workbench */
    let svg = `<svg viewBox="0 0 ${vw} ${vh}" role="img" aria-label="Marble run board">${G1TA_DEFS}
      <rect x="1" y="${floor + 9}" width="${vw - 2}" height="${vh - floor - 11}" rx="7" fill="#d9a566" ${g1taO(3)}/><path d="M4 ${vh - 9}H${vw - 4}" stroke="#2b2350" stroke-opacity=".16" stroke-width="7"/>${range(0, 3).map(i => grain(14 + i * (vw - 28) / 4 + (i % 2) * 8, floor + 20 + (i * 13) % 27, (vw - 60) / 4)).join("")}
      <rect x="2" y="2" width="${vw - 4}" height="${floor + 6}" rx="13" fill="url(#g1ta-wood)" ${g1taO(4)}/>${grain(22, 5.6, vw / 3)}${grain(vw / 2, 5.2, vw / 3)}
      <rect x="9" y="9" width="${vw - 18}" height="${floor - 9}" rx="7" fill="#f6e7c8" stroke="#2b2350" stroke-width="2.4"/><rect x="10" y="10" width="${vw - 20}" height="${floor - 11}" rx="6" fill="url(#g1ta-holes)"/>
      <path d="M12 ${floor - 3}V16Q12 12 16 12H${vw - 16}" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2.4" stroke-linecap="round"/><path d="M${vw - 11.5} 14V${floor - 4}" stroke="#2b2350" stroke-opacity=".1" stroke-width="3"/>
      ${screw(6.5, 6.5) + screw(vw - 6.5, 6.5)}
      <g ${g1taO(2.6)}><path d="M${xs - 19} 3H${xs - 12}L${xs - 9.5} 31H${xs - 14.5}Z" fill="#c98f52"/><path d="M${xs + 19} 3H${xs + 12}L${xs + 9.5} 31H${xs + 14.5}Z" fill="#c98f52"/></g><path d="M${xs - 16.5} 6L${xs - 13} 28M${xs + 14} 6L${xs + 11.5} 28" stroke="#f8d6a0" stroke-width="1.6" stroke-linecap="round"/>`;
    for (let rr = 0; rr < B.R; rr++) for (let c = rr % 2; c + 1 < B.lim; c += 2) {
      const k = rr + "," + c, y = Y0 + rr * RH;
      if (g1mSlot(B, rr, c) < 0) continue;
      const fx = B.fixed.get(k);
      svg += `<g class="g1tslot${fx ? " fx" : ""}" data-k="${k}"><rect x="${X0 + c * LW + 3}" y="${y - RH / 2 + 3}" width="${LW * 2 - 6}" height="${RH - 6}" rx="12"/><circle cx="${X0 + c * LW + 9}" cy="${y}" r="3.5"/><circle cx="${X0 + (c + 2) * LW - 9}" cy="${y}" r="3.5"/><g class="rp">${fx ? g1mRamp(c, rr, fx.d, "fx") : ""}</g></g>`;
    }
    /* a crate blocks the way */
    B.blocks.forEach(k => { const [rr, l] = k.split(",").map(Number); svg += `<g transform="translate(${X0 + l * LW + 4} ${Y0 + rr * RH - 14})"><rect x="1" y="3" width="${LW - 8}" height="28" rx="4" fill="#2b2350" opacity=".14"/><rect width="${LW - 8}" height="28" rx="3.5" fill="#dcaa6c"/><path d="M0 9.5H${LW - 8}M0 18.5H${LW - 8}" stroke="#b4763a" stroke-width="1.5"/><path d="M5 5L${LW - 13} 23" stroke="#c98f52" stroke-width="5.5" stroke-linecap="round"/><path d="M5 5L${LW - 13} 23" stroke="#a8713a" stroke-width="1" stroke-dasharray="6 4" stroke-linecap="round"/><rect x="2.6" y="2.6" width="${LW - 13.2}" height="22.8" rx="2" fill="none" stroke="#b98045" stroke-width="3.2"/><path d="M4 22V25H${LW - 12}" fill="none" stroke="#2b2350" stroke-opacity=".2" stroke-width="2.4"/><path d="M4.4 4.2H${LW - 13}" stroke="#fff" stroke-opacity=".55" stroke-width="1.8" stroke-linecap="round"/><rect width="${LW - 8}" height="28" rx="3.5" fill="none" ${g1taO(3)}/>${[[5.2, 5.2], [LW - 13.2, 5.2], [5.2, 22.8], [LW - 13.2, 22.8]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="1.1" fill="#2b2350"/>`).join("")}</g>`; });
    svg += `<rect x="0" y="${floor + 3}" width="${vw}" height="8" rx="3.5" fill="#b98045" ${g1taO(3)}/><path d="M5 ${floor + 5.6}H${vw - 5}" stroke="#fff" stroke-opacity=".4" stroke-width="1.6" stroke-linecap="round"/>`;
    if (B.pit >= 0) svg += `<rect x="${X0 + B.pit * LW + 3}" y="${floor - 2}" width="${LW - 6}" height="54" rx="7" fill="#2b2350"/><rect x="${X0 + B.pit * LW + 7}" y="${floor + 2}" width="${LW - 14}" height="46" rx="5" fill="#463c74"/><path d="M${X0 + B.pit * LW + 7} ${floor + 12}V${floor + 7}Q${X0 + B.pit * LW + 7} ${floor + 2} ${X0 + B.pit * LW + 12} ${floor + 2}H${X0 + (B.pit + 1) * LW - 12}" fill="none" stroke="#2b2350" stroke-width="4" opacity=".5"/><text x="${X(B.pit)}" y="${floor + 31}" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">gap</text>`;
    for (let l = 0; l < B.W; l++) {
      if (l === B.pit) continue;
      const x = X(l);
      svg += `<g class="g1spot" data-l="${l}"><rect x="${X0 + l * LW}" y="${floor - 16}" width="${LW}" height="68" fill="transparent"/>${l === B.b ? `<ellipse cx="${x}" cy="${floor + 46}" rx="17" ry="3.4" fill="#2b2350" opacity=".2"/><ellipse cx="${x}" cy="${floor - 9}" rx="17.5" ry="4.6" fill="#1f62b8" ${g1taO(3)}/>` : ""}<circle cx="${x}" cy="${floor + 26}" r="14"/><text x="${x}" y="${floor + 32}" text-anchor="middle" font-size="17" font-weight="800">${l + 1}</text></g>`;
    }
    const xb = X(B.b);
    /* the ball goes behind the front of the bucket, which is see-through enough to show it inside */
    svg += `<g class="g1ball"><circle r="9" fill="url(#g1ta-ball)" stroke="#2b2350" stroke-width="2.6"/><path d="M-5.5 2.5Q-1 -1.5 5.5 3" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="1.8" stroke-linecap="round"/><ellipse cx="-3" cy="-3.6" rx="2.8" ry="2" fill="#fff" opacity=".92" transform="rotate(-30 -3 -3.6)"/><circle cx="3.6" cy="4.4" r="1.1" fill="#fff" opacity=".5"/></g>
      <g class="g1ta-pail" pointer-events="none"><path d="M${xb - 17.5} ${floor - 9}Q${xb} ${floor - 1} ${xb + 17.5} ${floor - 9}L${xb + 13} ${floor + 44}H${xb - 13}Z" fill="#5cbdf0" opacity=".78"/><path d="M${xb - 13.4} ${floor - 4}L${xb - 10.6} ${floor + 40}" stroke="#fff" stroke-opacity=".75" stroke-width="3" stroke-linecap="round"/><path d="M${xb + 8} ${floor + 43}L${xb + 12.4} ${floor - 3}L${xb + 16} ${floor - 6}L${xb + 12} ${floor + 43}Z" fill="#1f62b8" opacity=".4"/><path d="M${xb - 16.6} ${floor + 1}Q${xb} ${floor + 8} ${xb + 16.6} ${floor + 1}M${xb - 13.8} ${floor + 36}Q${xb} ${floor + 41} ${xb + 13.8} ${floor + 36}" fill="none" stroke="#1f62b8" stroke-width="2.2" opacity=".7"/><path d="M${xb - 17.5} ${floor - 9}Q${xb} ${floor - 1} ${xb + 17.5} ${floor - 9}L${xb + 13} ${floor + 44}H${xb - 13}Z" fill="none" ${g1taO(3)}/><circle cx="${xb}" cy="${floor + 26}" r="11" fill="#fff" opacity=".9" class="g1ta-tag"/><text x="${xb}" y="${floor + 31.5}" text-anchor="middle" font-size="15" font-weight="800" fill="#2b2350">${B.b + 1}</text></g></svg>`;
    F.scene.innerHTML = svg; F.scene.style.setProperty("--r", vw / vh); g1taWall(F.scene);
    const ball = F.scene.querySelector(".g1ball"), home = () => { ball.style.transition = "none"; ball.style.opacity = 1; ball.style.transform = `translate(${X(B.s)}px,18px)`; };
    const fly = (pts, then) => {
      let i = 0; home();
      (function step() {
        if (++i >= pts.length) return then();
        const [x, y, t] = pts[i], [px, py] = pts[i - 1], ms = Math.round(Math.max(110, Math.hypot(x - px, y - py) * (t === 2 ? 8 : 5)));
        ctx.later(() => { ball.style.transition = `transform ${ms}ms ${t === 1 ? "ease-in" : "linear"}`; ball.style.transform = `translate(${x}px,${y}px)`; ctx.later(step, ms); }, 30);
      })();
    };
    const drawTray = () => {
      tray.replaceChildren(...[0, 1].filter(j => have[j]).map(j => {
        const b = btn("g1kind" + (j === kind && cfg.jump ? " sel" : ""), `<svg viewBox="0 0 80 40">${g1mRamp(-.25, (20 - Y0) / RH, 1, j ? "j" : "")}</svg><b>${left(j)}</b>`, () => { if (cfg.jump) { kind = j; sfx.pop(); drawTray(); } }, (j ? "Jump ramps left: " : "Ramps left: ") + left(j));
        b.classList.toggle("none", left(j) <= 0);
        return b;
      }));
    };
    const drawSlot = k => { const m = mine.get(k), [rr, c] = k.split(",").map(Number); F.scene.querySelector(`[data-k="${k}"] .rp`).innerHTML = m ? g1mRamp(c, rr, m.d, m.j ? "j" : "") : ""; };
    function build() {
      phase = "build"; busy = false; home(); drawTray();
      F.scene.classList.add("build");
      ctl.replaceChildren(ib("⚪", "Drop", drop, "pill go g1drop"));
      ctx.prompt(cfg.jump ? "Get the ball into the bucket. It must jump the gap! Tap the board to place a ramp. Tap again to flip it." : "Now get the ball into the bucket. Tap the board to place a ramp. Tap it again to flip it.");
    }
    function drop() {
      if (busy) return;
      busy = true; drops++;
      const res = g1mSim(B, new Map([...B.fixed, ...mine]));
      fly(res.pts, () => {
        if (res.end === "land" && res.lane === B.b) {
          const u = mine.size, stars = Math.max(1, (u <= B.min ? 3 : 2) - (drops > 4 ? 1 : 0));
          sfx.good(); burst(ball); got.push(stars); r++;
          F.tell(`In the bucket! You used ${u} ramp${g1ThinkS(u)}.${u > B.min ? ` It can be done with ${B.min}.` : ""}`);
          return void ctl.replaceChildren(g1Next(round));
        }
        sfx.soft();
        if (res.end === "off") ball.style.opacity = 0;
        F.tell(res.end === "off" ? "The ball rolled off the side. Move a ramp and try again." : res.end === "stuck" ? "The ball got stuck on a block. Try another way." : res.end === "pit" ? "The ball fell into the gap. Try the jump ramp." : `It landed on ${res.lane + 1}. The bucket is on ${B.b + 1}. Move a ramp and try again.`);
        ctx.later(() => { busy = false; home(); }, 1500);
      });
    }
    F.scene.addEventListener("click", ev => {
      if (busy) return;
      const spot = ev.target.closest(".g1spot"), slot = ev.target.closest(".g1tslot");
      if (phase === "guess" && spot) {
        busy = true; spot.classList.add("pick"); sfx.pop();
        const g = +spot.dataset.l, res = g1mSim(B, B.fixed);
        return fly(res.pts, () => {
          F.tell(g === res.lane ? `You guessed it! It landed on ${res.lane + 1}.` : `It landed on ${res.lane + 1}. Now you know how the ramps work.`);
          ctx.later(() => { spot.classList.remove("pick"); build(); }, 2400);
        });
      }
      if (phase !== "build" || !slot || slot.classList.contains("fx")) return;
      const k = slot.dataset.k, m = mine.get(k);
      if (!m) {
        if (left(kind) <= 0) { wrong(tray); return F.tell("No ramps left. Tap a ramp two times to take it back."); }
        mine.set(k, { d: 1, j: kind });
      } else if (m.d > 0) m.d = -1; else mine.delete(k);
      sfx.pop(); drawSlot(k); drawTray();
    });
    F.side.append(tray, ctl);
    home();
    ctx.prompt("Where will the ball land? Tap a number to guess.");
  })();
}

/* ================= Tower Test ================= */
/* An honest tipping rule: when the ground shakes, the tower leans. At every joint, the part above it tips over
   if its center of weight leans past the edge of what it stands on. So tall needs wide. */
const G1_BLK = { W: [3, 1, "#e8433f", "Wide block"], M: [2, 1, "#ff8c32", "Middle block"], S: [1, 1, "#ffcb2b", "Small block"], T: [1, 2, "#2f7fe0", "Tall block"] };
function g1TowerFail(st, k) {
  for (let i = 0; i < st.length; i++) {
    let m = 0, mh = 0, y = 0;
    for (let j = i; j < st.length; j++) { const [w, h] = G1_BLK[st[j]]; m += w * h; mh += w * h * (y + h / 2); y += h; }
    if (k * mh / m > Math.min(G1_BLK[st[i]][0], i ? G1_BLK[st[i - 1]][0] : 99) / 2 + 1e-9) return i;
  }
  return -1;
}
/* tries every order: the tallest tower that stands, and the fewest blocks that reach height T */
function g1TowerBest(counts, k, T) {
  const left = { ...counts }, st = [], out = { best: 0, bestSol: [], minN: 99, minSol: [] };
  (function go(h) {
    if (st.length) {
      if (g1TowerFail(st, k) >= 0) return;
      if (h > out.best) { out.best = h; out.bestSol = st.slice(); }
      if (T && h >= T && st.length < out.minN) { out.minN = st.length; out.minSol = st.slice(); }
    }
    for (const q in left) if (left[q]) { left[q]--; st.push(q); go(h + G1_BLK[q][1]); st.pop(); left[q]++; }
  })(0);
  return out;
}
function g1Tower(ctx, cfg) {
  const n = cfg.n || 3, got = [], sets = shuffle(cfg.sets), U = 20, GY = 226, CX = 168; let r = 0;
  (function round() {
    ctx.pips(r, n);
    if (r >= n) return g1End(ctx, got);
    const counts = { ...sets[r % sets.length] }, tall = cfg.goal === "tall", all = g1TowerBest(counts, cfg.k, 0);
    const T = tall ? 0 : Math.max(3, all.best - (cfg.slack || 0) - rnd(0, 1)), need = tall ? all : g1TowerBest(counts, cfg.k, T);
    g1Dbg.tower = tall ? all.bestSol : need.minSol;
    const F = g1ThinkFrame(ctx, "g1tower"), tray = el("div", "row g1tray"), ctl = el("div", "row"), st = [];
    let busy = false;
    F.scene.style.setProperty("--r", 300 / 250);
    const L = GY - T * U, cone = (x, s) => `<g transform="translate(${x} ${GY}) scale(${s})"><g class="g1ta-cone"><ellipse cx="0" cy="0" rx="11" ry="2.4" fill="#2b2350" opacity=".18"/><path d="M-10 0H10V-3.4H-10Z" fill="#e8433f" ${g1taO(2.4)}/><path d="M-6.6 -3.4L-2 -23Q0 -25 2 -23L6.6 -3.4Z" fill="#ff8c32" ${g1taO(2.4)}/><path d="M-4.8 -11H4.8L3.6 -16H-3.6Z" fill="#fff"/><path d="M-2.6 -19L-4.6 -6" stroke="#fff" stroke-opacity=".5" stroke-width="1.6" stroke-linecap="round"/></g></g>`;
    /* a building site: sky, a crane and a half-built house far off, a truck, cones, and dirt that shakes */
    F.scene.innerHTML = `<svg viewBox="0 0 300 250" role="img" aria-label="Tower">${G1TA_DEFS}<clipPath id="g1ta-twc"><rect x="4" y="4" width="292" height="242" rx="14"/></clipPath>
      <rect x="2" y="2" width="296" height="246" rx="16" fill="url(#g1ta-sky)"/>
      <g clip-path="url(#g1ta-twc)">${g1taCloud(92, 44, .9)}${g1taCloud(216, 92, .62, .85)}${g1taCloud(22, 120, .5, .7)}
        <path d="M0 212Q40 186 96 204Q150 178 214 200Q262 184 300 200V230H0Z" fill="#b9e3a4"/><path d="M0 218Q60 200 130 214Q210 198 300 212V230H0Z" fill="#9fd58a"/>
        <g stroke="#7d86ad" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M70 ${GY}V168H100V${GY}M70 187H100M70 206H100M85 168V${GY}" fill="none" stroke="#c9a977" stroke-width="3.4"/><path d="M70 168L100 187M100 187L70 206" fill="none" stroke="#dcc7a2" stroke-width="2"/>
          <path d="M268 ${GY}V34M278 ${GY}V34" stroke="#e0a92a" stroke-width="2.6"/><path d="M268 ${GY}${range(0, 11).map(i => `L${i % 2 ? 268 : 278} ${GY - 16 * (i + 1)}`).join("")}" fill="none" stroke="#e0a92a" stroke-width="1.6"/>
          <path d="M206 40H294V47H206Z" fill="#ffd866"/><path d="M212 40L273 22L290 40" fill="none" stroke="#e0a92a"/><path d="M273 22V40" stroke="#e0a92a"/><rect x="282" y="47" width="12" height="11" rx="2" fill="#aab1bd"/><rect x="263" y="47" width="14" height="13" rx="2.5" fill="#ffd866"/><rect x="265.5" y="49.5" width="6" height="6" rx="1" fill="#dff3ff" stroke-width="1.4"/>
          <path d="M220 47V78" stroke-width="1.5"/><path d="M220 78q-5 1 -4 6q2 4 6 1" fill="none" stroke-width="2.2"/></g>
        <path d="M0 ${GY}H300V250H0Z" fill="#cf9a5e"/><path d="M0 ${GY + 9}Q70 ${GY + 5} 150 ${GY + 10}T300 ${GY + 8}V250H0Z" fill="#b98045"/>
        <g fill="#2b2350" opacity=".28"><circle cx="24" cy="${GY + 7}" r="1.6"/><circle cx="58" cy="${GY + 14}" r="2"/><circle cx="96" cy="${GY + 6}" r="1.4"/><circle cx="232" cy="${GY + 13}" r="1.8"/><circle cx="262" cy="${GY + 5}" r="1.3"/><circle cx="286" cy="${GY + 15}" r="2"/><circle cx="140" cy="${GY + 16}" r="1.5"/><circle cx="196" cy="${GY + 15}" r="1.3"/></g>
        <path d="M0 ${GY}H300" stroke="#2b2350" stroke-width="3"/><path d="M4 ${GY + 3.5}H296" stroke="#f3cf9a" stroke-width="2" stroke-linecap="round" opacity=".8"/>
        <g ${g1taO(2)}><path d="M8 ${GY}q-1 -7 -4 -9M10 ${GY}q0 -8 2 -11M12 ${GY}q2 -5 5 -7" fill="none" stroke="#3f9a4d" stroke-width="2.4"/></g>
      </g>
      <rect x="2" y="2" width="296" height="246" rx="16" fill="none" stroke="#2b2350" stroke-width="4"/>
      <g class="g1rule"><rect x="35.5" y="${GY - 10 * U - 3}" width="11" height="${10 * U + 3}" rx="2.5" fill="#fffdf6" ${g1taO(2.4)}/>${range(1, 10).filter(i => i % 2).map(i => `<rect x="36.7" y="${GY - i * U}" width="8.6" height="${U}" fill="#e8433f"/>`).join("")}<path d="M38.5 ${GY - 10 * U}V${GY - 2}" stroke="#fff" stroke-opacity=".55" stroke-width="1.6"/>${range(1, 10).map(i => `<path d="M35.5 ${GY - i * U}h11" stroke="#2b2350" stroke-width="1.6"/><text x="30" y="${GY - i * U + 4}" text-anchor="end" font-size="11" font-weight="800" fill="#2b2350" stroke="#fff" stroke-width="3" stroke-linejoin="round" paint-order="stroke">${i}</text>`).join("")}</g>
      ${tall ? "" : `<path d="M50 ${L}H238" stroke="#e8433f" stroke-width="3" stroke-dasharray="8 6" stroke-linecap="round"/><ellipse cx="240" cy="${GY + 1}" rx="7" ry="1.8" fill="#2b2350" opacity=".2"/><path d="M240 ${GY}V${L - 24}" ${g1taO(4.6)}/><path d="M240 ${GY}V${L - 24}" stroke="#dfe3ea" stroke-width="2" stroke-linecap="round"/><path d="M241 ${L - 22}Q252 ${L - 26} 262 ${L - 19}Q252 ${L - 13} 241 ${L - 3}Z" fill="#e8433f" ${g1taO(2.6)}/><path d="M244 ${L - 19}Q251 ${L - 21} 256 ${L - 18.5}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.8" stroke-linecap="round"/><circle cx="240" cy="${L - 25}" r="2.6" fill="#ffcb2b" stroke="#2b2350" stroke-width="1.6"/>`}
      <g class="g1plate"><ellipse cx="${CX}" cy="${GY + 7}" rx="66" ry="3" fill="#2b2350" opacity=".18"/><rect x="${CX - 62}" y="${GY - 3}" width="124" height="9" rx="3" fill="#c3c8d1" ${g1taO(3)}/><path d="M${CX - 58} ${GY - .6}H${CX + 58}" stroke="#fff" stroke-opacity=".7" stroke-width="1.6" stroke-linecap="round"/><path d="M${CX - 60} ${GY + 3.6}H${CX + 60}" stroke="#2b2350" stroke-opacity=".2" stroke-width="2.4"/><g fill="#2b2350" opacity=".3">${range(0, 7).map(i => `<circle cx="${CX - 52 + i * 15}" cy="${GY + 1.6}" r=".9"/>`).join("")}</g><g class="g1tw"></g></g>
      <g class="g1ta-dust" fill="#f3dcb6" stroke="#b98045" stroke-width="1.4"><path d="M${CX - 80} ${GY}q-7 -1 -5 -7q3 -5 8 -2q3 -6 9 -2q5 3 2 8q4 3 0 6h-12q-3 -1 -2 -3Z"/><path d="M${CX + 66} ${GY}q-5 -2 -2 -7q4 -4 8 -1q4 -5 9 -1q4 4 0 8q3 3 -1 5h-12q-3 -1 -2 -4Z"/></g>
      ${cone(66, .8)}${cone(88, .62)}<g class="g1ta-rigw">${g1taRig("dump", 246, GY - 31.6, .26)}</g></svg>`;
    const tw = F.scene.querySelector(".g1tw"), plate = F.scene.querySelector(".g1plate"), height = () => st.reduce((s, q) => s + G1_BLK[q][1], 0);
    /* a painted wooden block: grain, a knot, a lit top edge and a shaded foot */
    const blockSvg = (q, x, y, u) => {
      const [w, h, col] = G1_BLK[q], W = w * u, H = h * u, X = x - W / 2, Y = y - H;
      return `<g class="g1blk"><rect x="${X}" y="${Y}" width="${W}" height="${H}" rx="3.6" fill="${col}"/><path d="M${X + 1.5} ${Y + H - 4}h${W - 3}" stroke="#2b2350" stroke-opacity=".2" stroke-width="5"/><path d="M${X + W - 3.4} ${Y + 3}v${H - 6}" stroke="#2b2350" stroke-opacity=".12" stroke-width="4"/>`
        + `<path d="M${X + 4} ${Y + H * .42}q${W * .2} -${u * .13} ${W * .42} 0t${W * .5 - 8} ${u * .04}M${X + 5} ${Y + H * .7}q${W * .25} ${u * .12} ${W * .5 - 5} 0" fill="none" stroke="#2b2350" stroke-opacity=".22" stroke-width="1.3" stroke-linecap="round"/><ellipse cx="${X + W * .72}" cy="${Y + H * .58}" rx="${u * .11}" ry="${u * .07}" fill="none" stroke="#2b2350" stroke-opacity=".25" stroke-width="1.2"/>`
        + `<path d="M${X + 4.5} ${Y + 4.5}h${W - 9}" stroke="#fff" stroke-opacity=".65" stroke-width="2.4" stroke-linecap="round"/><path d="M${X + 4} ${Y + 5}v${H - 11}" stroke="#fff" stroke-opacity=".3" stroke-width="2" stroke-linecap="round"/><rect x="${X}" y="${Y}" width="${W}" height="${H}" rx="3.6" fill="none" stroke="#2b2350" stroke-width="3"/></g>`;
    };
    function draw() {
      let y = 0;
      tw.innerHTML = st.map(q => { const s = blockSvg(q, CX, GY - 4 - y * U, U); y += G1_BLK[q][1]; return s; }).join("");
      tray.replaceChildren(...Object.keys(counts).map(q => {
        const b = btn("g1kind", `<svg viewBox="0 0 66 44">${blockSvg(q, 33, 22 + G1_BLK[q][1] * 9, 18)}</svg><b>${counts[q]}</b>`, () => { if (busy || !counts[q]) return; counts[q]--; st.push(q); sfx.pop(); draw(); }, `${G1_BLK[q][3]}. ${counts[q]} left`);
        b.dataset.q = q; b.classList.toggle("none", !counts[q]);
        return b;
      }));
    }
    function controls() {
      ctl.replaceChildren(ib("↩️", "Take off", () => { if (busy || !st.length) return; counts[st.pop()]++; sfx.soft(); draw(); }, "pill g1off"), ib("↔️", "Shake", () => {
        if (busy) return;
        if (!tall && height() < T) { wrong(ctl); return F.tell(`Build up to the flag first. It is ${T} tall.`); }
        if (tall && st.length < 3) { wrong(ctl); return F.tell("Stack 3 blocks or more first."); }
        busy = true;
        ctl.replaceChildren(ib("👍", "It will stand", () => shake(true), "pill g1yes"), ib("👎", "It will fall", () => shake(false), "pill g1no"));
        ctx.prompt("The ground is going to shake. Will your tower stand? Make a guess.");
      }, "pill go g1shake"));
    }
    const ask = () => ctx.prompt(tall ? `Build the tallest tower you can with these ${Object.values(counts).reduce((a, b) => a + b) + st.length} blocks. It must stand when the ground shakes.` : `Stack blocks up to the flag. Tap a block to add it. Then shake the ground to test it.`);
    function shake(g) {
      ctl.replaceChildren(); plate.classList.add("shk"); sfx.soft();
      const i = g1TowerFail(st, cfg.k);
      ctx.later(() => {
        plate.classList.remove("shk");
        if (i < 0) {
          const h = height(), u = st.length, stars = tall ? (h >= all.best ? 3 : h >= all.best - 1 ? 2 : 1) : (u <= need.minN ? 3 : u === need.minN + 1 ? 2 : 1);
          sfx.good(); burst(F.scene);
          F.tell((g ? "You guessed it! " : "") + (tall ? `It stands! It is ${h} tall.${h < all.best ? ` The tallest that can stand is ${all.best}.` : " That is as tall as it can be!"}` : `It stands! You used ${u} blocks.${u > need.minN ? ` It can be done with ${need.minN}.` : ""}`));
          const next = g1Next(() => { got.push(stars); r++; round(); });
          return void ctl.replaceChildren(...(stars < 3 ? [ib("🔁", "Try again", () => { st.splice(0).forEach(q => counts[q]++); busy = false; F.tell("", true); draw(); controls(); ask(); }, "pill g1retry"), next] : [next]));
        }
        const dir = pick([1, -1]), bl = [...tw.children]; let y = 0;
        st.forEach((q, j) => { if (j >= i) { bl[j].style.transition = "transform .8s ease-in"; bl[j].style.transform = `translate(${dir * (28 + (j - i) * 20)}px,${y * U - (j - i) * 2}px) rotate(${dir * (80 + (j - i) * 14)}deg)`; } y += G1_BLK[q][1]; });
        ctx.later(() => {
          st.splice(i).forEach(q => counts[q]++); busy = false; draw(); controls(); ask();
          F.tell((g === false ? "You guessed it. " : "") + (i === 0 ? "It fell! The whole tower tipped. It needs a wider base." : "It fell! The top part tipped off. Put wide blocks low and build again."));
        }, 1400);
      }, 1000);
    }
    F.side.append(tray, ctl);
    draw(); controls(); ask();
  })();
}

/* ================= Boat Load ================= */
/* A boat holds as many rocks as fit inside its hull: how wide times how deep. Each rock pushes it lower. */
const G1_BOATS = [["red", "#e8433f"], ["blue", "#2f7fe0"], ["yellow", "#ffcb2b"]];
const g1BoatSvg = (w, d, col) => {
  const U = 18, x0 = 60 - w * U / 2, top = 60 - d * U, x1 = x0 + w * U, wave = "M-12 60q7.5 -4 15 0t15 0t15 0t15 0t15 0t15 0t15 0t15 0t15 0t15 0";
  /* a wooden boat cut open so we can see inside: bow to the right, planks, a painted top rail */
  const hull = `M${x0 - 15} ${top - 3}L${x0 - 7} 60Q${x0 - 6} 67 ${x0 + 1} 67H${x1 - 2}Q${x1 + 9} 67 ${x1 + 13} 57L${x1 + 25} ${top - 3}H${x1 + 1}V60H${x0 - 1}V${top - 3}Z`;
  const ys = range(1, 3).map(i => top + 6 + i * 12).filter(y => y < 58);
  return `<svg viewBox="-12 0 144 132" aria-hidden="true">${G1TA_DEFS}
    <path d="M${x0 - 10} 66Q60 ${74 + d * 5} ${x1 + 16} 66Z" fill="#1d4f9c" opacity=".3"/>
    <g class="hull"><rect x="${x0}" y="${top - 3}" width="${w * U}" height="${d * U + 3}" fill="#f8e6bf"/><path d="${range(1, w - 1).map(i => `M${x0 + i * U} ${top - 3}V60`).join("")}${range(1, d - 1).map(i => `M${x0} ${60 - i * U}H${x1}`).join("")}" stroke="#e3c690" stroke-width="1.2" stroke-dasharray="3 3"/><path d="M${x0} ${top - 3}V60M${x1} 60H${x0}" stroke="#d9b97f" stroke-width="5" opacity=".5"/>
      <path d="${hull}" fill="#c08040"/><path d="M${x0 - 6.4} 62Q${x0 - 5} 65.6 ${x0 + 1} 65.4H${x1 - 2}Q${x1 + 7} 65.6 ${x1 + 11.6} 58" fill="none" stroke="#8a5526" stroke-width="3" opacity=".7"/>
      <path d="${ys.map(y => `M${x0 - 14 + (y - top) * .15 + 1.6} ${y}H${x0 - 1}M${x1 + 1} ${y}H${x1 + 24 - (y - top) * .2 - 1.8}`).join("")}" stroke="#8a5526" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M${x0 - 15} ${top - 3}H${x0 - 1}V${top + 6}H${x0 - 13.8}ZM${x1 + 1} ${top - 3}H${x1 + 25}L${x1 + 23.3} ${top + 6}H${x1 + 1}Z" fill="${col}" stroke="#2b2350" stroke-width="1.6" stroke-linejoin="round"/><path d="M${x0 - 12.4} ${top - .2}H${x0 - 3}M${x1 + 3} ${top - .2}H${x1 + 21.4}" stroke="#fff" stroke-opacity=".6" stroke-width="1.8" stroke-linecap="round"/>
      <path d="${hull}" fill="none" stroke="#2b2350" stroke-width="3" stroke-linejoin="round"/><g class="rocks"></g>
      <g class="g1ta-flood"><rect x="${x0}" y="${top - 3}" width="${w * U}" height="${d * U + 3}" fill="#4f9fe8" opacity=".78"/><path d="M${x0} ${top + 2}q4.5 -4 9 0t9 0${"t9 0".repeat(Math.max(0, w * 2 - 2))}" fill="none" stroke="#fff" stroke-width="2" opacity=".8"/></g></g>
    <path class="sea" d="${wave}V132H-12Z" fill="url(#g1ta-seaf)" opacity=".3"/>
    <path d="M${x0 - 30} 61.5q5 -3.4 10 0M${x1 + 30} 61.5q5 -3.4 10 0M${x0 - 18} 70q4 -2.6 8 0M${x1 + 16} 71q4 -2.6 8 0M${x0 + 6} 76q5 -3 10 0" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".85"/>
    <g class="g1ta-splash" fill="#dff3ff" stroke="#2f7fe0" stroke-width="1.4"><path d="M${x0 - 12} 56q-3 -8 -9 -11q6 0 9 11M${x0 - 4} 54q0 -9 -3 -15q6 5 3 15M${x1 + 12} 56q3 -8 9 -11q-6 0 -9 11M${x1 + 4} 54q0 -9 3 -15q-6 5 -3 15"/><circle cx="${x0 - 22}" cy="48" r="2"/><circle cx="${x1 + 22}" cy="46" r="2"/><circle cx="60" cy="50" r="2.4"/></g>
    <g class="g1ta-bub" fill="#fff" fill-opacity=".5" stroke="#fff" stroke-width="1.2"><circle cx="${x0 + 6}" cy="60" r="2.4"/><circle cx="60" cy="58" r="3"/><circle cx="${x1 - 6}" cy="61" r="2"/></g></svg>`;
};
function g1BoatMake(w, d, col, name) {
  const U = 18, box = el("div", "g1boat", g1BoatSvg(w, d, col) + '<b class="g1cnt">0</b>'), hull = box.querySelector(".hull"), rocks = box.querySelector(".rocks"), cnt = box.querySelector(".g1cnt");
  const o = { w, d, cap: w * d, n: 0, sunk: false, box, name, add() {
    o.n++;
    if (o.n > o.cap) { o.sunk = true; box.classList.add("sunk"); hull.style.transform = `translateY(${d * U + 10}px)`; return; }
    const i = o.n - 1;
    rocks.insertAdjacentHTML("beforeend", g1taRock(60 - w * U / 2 + (i % w + .5) * U, 60 - (Math.floor(i / w) + .5) * U + .4, .78, i + (w * d) % 3));
    hull.style.transform = `translateY(${(3 + o.n / w * U * .82).toFixed(1)}px)`; cnt.textContent = o.n;
  } };
  hull.style.transform = "translateY(3px)";
  return o;
}
const g1RockIcon = `<svg viewBox="0 0 40 40" aria-hidden="true"><ellipse cx="20" cy="33" rx="15" ry="3" fill="#2b2350" opacity=".2"/>${g1taRock(20, 20, 1.6, 0)}</svg>`;
function g1Boat(ctx, cfg) {
  const n = cfg.n || 3, got = []; let r = 0;
  const numOpts = (row, right, others, fn) => row.replaceChildren(...[...new Set([right, ...shuffle(others.filter(v => v > 0 && v !== right))])].slice(0, 4).sort((a, b) => a - b).map(v => btn("pill g1num", v, () => fn(v), String(v))));
  function compare() {
    const sizes = shuffle(range(2, 5).flatMap(w => range(1, cfg.deep || 3).map(d => [w, d])).filter(([w, d]) => w * d <= (cfg.max || 10))), pickd = [];
    sizes.forEach(s => { if (pickd.length < cfg.boats && !pickd.some(p => p[0] * p[1] === s[0] * s[1])) pickd.push(s); });
    const F = g1ThinkFrame(ctx, "g1boats"), ctl = el("div", "row g1opts"), boats = pickd.map(([w, d], i) => g1BoatMake(w, d, G1_BOATS[i][1], G1_BOATS[i][0])), best = Math.max(...boats.map(b => b.cap));
    let mine = null, guess = null, phase = 0;
    g1Dbg.boat = { best: boats.findIndex(b => b.cap === best), caps: boats.map(b => b.cap) };
    boats.forEach((b, i) => {
      b.box.setAttribute("role", "button"); b.box.setAttribute("aria-label", b.name + " boat"); b.box.tabIndex = 0;
      b.box.addEventListener("click", () => {
        if (phase) return;
        phase = 1; mine = b; b.box.classList.add("sel"); sfx.pop();
        if (!cfg.guess) return load();
        numOpts(ctl, b.cap, [b.cap - 1, b.cap + 1, b.cap + 2, b.cap - 2, b.w + b.d, b.cap + b.w], v => { guess = v; load(); });
        ctx.prompt("How many rocks will it hold before it sinks? Make a guess.");
      });
      F.scene.append(b.box);
    });
    function load() {
      phase = 2;
      ctl.replaceChildren(btn("g1rock", g1RockIcon + "<span>Add a rock</span>", () => {
        if (phase !== 2) return;
        mine.add(); sfx.pop();
        if (!mine.sunk) return;
        phase = 3; ctl.replaceChildren(); sfx.soft();
        F.tell(`It sank! It held ${mine.cap} rock${g1ThinkS(mine.cap)}.${guess === null ? "" : guess === mine.cap ? " Just what you guessed!" : ` You guessed ${guess}.`}`);
        ctx.later(others, 2300);
      }, "Add a rock"));
      ctx.prompt("Tap the rock to load your boat. Keep going until it sinks!");
    }
    function others() {
      const rest = boats.filter(b => b !== mine); let t = 0;
      rest.forEach(b => range(0, b.cap).forEach(() => ctx.later(() => b.add(), t += 170)));
      ctx.later(() => {
        const top = boats.find(b => b.cap === best), won = mine === top;
        if (won) { sfx.good(); burst(mine.box); }
        F.tell(won ? "Your boat held the most! Wide and deep boats carry more." : `The ${top.name} boat held more: ${best} rocks. Wide and deep boats carry more.`);
        got.push(won && (guess === null || guess === mine.cap) ? 3 : won || guess === mine.cap ? 2 : 1); r++;
        ctl.replaceChildren(g1Next(round));
      }, t + 500);
    }
    F.side.append(ctl);
    ctx.prompt(cfg.boats > 2 ? "Which boat will hold the most rocks? Tap it." : "Which boat will hold more rocks? Tap it.");
  }
  function design() {
    const P = pick([7, 8, 9]), all = range(2, 5).flatMap(w => range(1, 3).map(d => ({ w, d, cost: w + 2 * d, cap: w * d }))).filter(b => b.cost <= P), best = Math.max(...all.map(b => b.cap));
    const G = best - rnd(0, 1), minP = Math.min(...all.filter(b => b.cap >= G).map(b => b.cost));
    const F = g1ThinkFrame(ctx, "g1boats g1design"), slot = el("div", "g1slotb"), pickers = el("div", "g1pickers"), ctl = el("div", "row g1opts"), planks = el("div", "g1planks");
    let w = 2, d = 1, busy = false, boat;
    g1Dbg.boat = { design: all.find(b => b.cap >= G && b.cost === minP), G, P };
    const rowOf = (label, vals, get, set) => { const row = el("div", "g1prow", `<b>${label}</b>`); vals.forEach(v => row.append(btn("g1pv", v, () => { if (busy) return; set(v); sfx.pop(); draw(); }, `${label} ${v}`))); row.dataset.k = label; return row; };
    const wRow = rowOf("Wide", [2, 3, 4, 5], () => w, v => w = v), dRow = rowOf("Deep", [1, 2, 3], () => d, v => d = v);
    function draw() {
      boat = g1BoatMake(w, d, "#e8433f", "your"); slot.replaceChildren(boat.box);
      [...wRow.querySelectorAll("button")].forEach(b => b.classList.toggle("sel", +b.textContent === w));
      [...dRow.querySelectorAll("button")].forEach(b => b.classList.toggle("sel", +b.textContent === d));
      planks.textContent = `Planks: ${w + 2 * d} of ${P}`; planks.classList.toggle("over", w + 2 * d > P);
    }
    const idle = () => { busy = false; ctl.replaceChildren(ib("🔍", "Test", test, "pill go g1test")); ctx.prompt(`Design a boat that holds ${G} rocks. You have ${P} planks. Pick how wide and how deep.`); };
    function test() {
      if (busy) return;
      const cost = w + 2 * d;
      if (cost > P) { wrong(planks); return F.tell(`That boat needs ${cost} planks. You have ${P}.`); }
      busy = true;
      numOpts(ctl, w * d, [w * d - 1, w * d + 1, w * d + 2, w + d, w * d - 2, w * d + w], v => {
        ctl.replaceChildren(); let t = 0;
        range(0, boat.cap).forEach(() => ctx.later(() => { boat.add(); sfx.pop(); }, t += 260));
        ctx.later(() => {
          const cap = boat.cap, said = v === cap ? " Just what you guessed!" : ` You guessed ${v}.`;
          if (cap < G) { sfx.soft(); F.tell(`It held ${cap}.${said} We need ${G}. Change the boat and try again.`); return void ctx.later(() => { draw(); idle(); }, 2600); }
          sfx.good(); burst(boat.box); got.push(cost <= minP ? 3 : cost === minP + 1 ? 2 : 1); r++;
          F.tell(`It held ${cap} rocks!${said} You used ${cost} planks.${cost > minP ? ` It can be done with ${minP}.` : ""}`);
          ctl.replaceChildren(g1Next(round));
        }, t + 700);
      });
      ctx.prompt("How many rocks will your boat hold? Make a guess.");
    }
    pickers.append(wRow, dRow, planks); F.scene.append(slot, pickers); F.side.append(ctl);
    draw(); idle();
  }
  function round() {
    ctx.pips(r, n);
    if (r >= n) return g1End(ctx, got);
    cfg.design ? design() : compare();
  }
  round();
}

/* ================= Truck Planner and Fix the Code ================= */
/* A small grid engine of its own (the look follows Code the Truck). A plan is a list of blocks:
   "F" go, "TL" / "TR" turn, "IF" turn right when a rock is in the way, and { n, body } repeat. */
const G1_CMD = { F: ["⬆️", "Go"], TL: ["↩️", "Turn left"], TR: ["↪️", "Turn right"], IF: ["🪨↪️", "If rock, turn"] };
const g1Flat = prog => prog.flatMap((b, i) => typeof b === "string" ? [{ c: b, at: [i] }] : range(1, b.n).flatMap(() => b.body.map((c, j) => ({ c, at: [i, j] }))));
const g1Blocks = prog => prog.reduce((s, b) => s + (typeof b === "string" ? 1 : 1 + b.body.length), 0);
function g1Drive(Y, steps) {
  const S = Y.S, trace = []; let pos = Y.start, dir = 1;
  for (let k = 0; k < steps.length; k++) {
    const c = steps[k].c, [dx, dy] = DIRS["URDL"[dir]], x = pos % S + dx, y = (pos / S | 0) + dy, inside = x >= 0 && y >= 0 && x < S && y < S, rock = inside && Y.rocks.has(y * S + x);
    if (c === "TL") dir = (dir + 3) % 4;
    else if (c === "TR") dir = (dir + 1) % 4;
    else if (c === "IF") { if (rock) dir = (dir + 1) % 4; }
    else { if (!inside || rock) { trace.push({ k, pos, dir, bump: true }); return { trace, ok: false, bump: k }; } pos = y * S + x; }
    trace.push({ k, pos, dir });
    if (pos === Y.goal) return { trace, ok: true };
  }
  return { trace, ok: false };
}
function g1PlanMake(cfg) {
  const S = cfg.size, rep = (n, ...body) => ({ n, body });
  for (let t = 0; t < 5000; t++) {
    const T = pick(["TL", "TR"]), U = T === "TL" ? "TR" : "TL", tp = pick(cfg.tpl), Y = { S, start: rnd(0, S * S - 1), goal: -1, rocks: new Set() };
    let prog;
    if (tp === "if") {
      const segs = pick([[2, 2], [3, 2], [2, 3], [3, 3], [2, 2, 2], [3, 1, 2], [1, 3, 2], [2, 1, 2], [1, 2, 2]]); let pos = Y.start, dir = 1, bad = false;
      segs.forEach((len, i) => {
        const [dx, dy] = DIRS["URDL"[dir]];
        const x = pos % S + dx * len, y = (pos / S | 0) + dy * len, rx = x + dx, ry = y + dy;
        if (x < 0 || y < 0 || x >= S || y >= S) return void (bad = true);
        pos = y * S + x;
        if (i < segs.length - 1) { if (rx < 0 || ry < 0 || rx >= S || ry >= S) return void (bad = true); Y.rocks.add(ry * S + rx); dir = (dir + 1) % 4; }
      });
      if (bad) continue;
      prog = [rep(segs.reduce((a, b) => a + b), "IF", "F")];
    } else prog = tp(T, U, rep);
    const flat = g1Flat(prog), run = g1Drive(Y, flat);
    if (run.bump !== undefined) continue;
    const path = [Y.start, ...run.trace.map(s => s.pos)], seen = new Set(path), moves = flat.filter(s => s.c === "F").length;
    if (seen.size !== moves + 1 || moves < 3) continue;
    Y.goal = path[path.length - 1];
    sample(range(0, S * S - 1).filter(k => !seen.has(k) && !Y.rocks.has(k)), cfg.rocks).forEach(k => Y.rocks.add(k));
    if (!g1Drive(Y, flat).ok) continue;
    return { Y, prog, par: g1Blocks(prog) };
  }
  const Y = { S, start: 0, goal: 3, rocks: new Set() };
  return { Y, prog: [rep(3, "F")], par: 2 };
}
/* the building site the truck drives to: a brick wall going up under a timber frame, with a flag on top */
const G1TA_SITE = `<svg viewBox="0 0 40 40" aria-hidden="true"><ellipse cx="20" cy="36.6" rx="17" ry="2.4" fill="#2b2350" opacity=".2"/><path d="M9 21V8M31 21V8M20 21V8M6 8H34" fill="none" stroke="#2b2350" stroke-width="5" stroke-linecap="round"/><path d="M9 21V8M31 21V8M20 21V8M6 8H34" fill="none" stroke="#e2a45c" stroke-width="2.2" stroke-linecap="round"/><path d="M9 14L20 8L31 14" fill="none" stroke="#2b2350" stroke-width="1.6"/>
  <rect x="5" y="20" width="30" height="14" rx="1.6" fill="#e0724a" ${g1taO(2.2)}/><path d="M6 24.6H34M6 29.2H34M13 20.6V24.6M24 20.6V24.6M9 24.6V29.2M19 24.6V29.2M29 24.6V29.2M13 29.2V33.4M24 29.2V33.4" stroke="#fbe3c0" stroke-width="1.1"/><path d="M6.4 31.6H33.6" stroke="#2b2350" stroke-opacity=".2" stroke-width="2.4"/><rect x="3" y="33.4" width="34" height="3.4" rx="1.4" fill="#c3c8d1" ${g1taO(1.8)}/>
  <path d="M31 8V1.6" stroke="#2b2350" stroke-width="1.8" stroke-linecap="round"/><path d="M31.6 1.6L39 4L31.6 6.6Z" fill="#e8433f" ${g1taO(1.4)}/></svg>`;
function g1Yard(Y) {
  const g = el("div", "grid g1yard"), trk = el("span", "g1trk", rig("dump"));
  g.style.gridTemplateColumns = `repeat(${Y.S},auto)`; g.style.setProperty("--n", Y.S);
  const cells = range(0, Y.S * Y.S - 1).map(k => { const c = el("div", "cell g1ta-d" + (Math.imul(k + 11, 2654435761) >>> 9) % 5 + (k === Y.start ? " g1ta-road" : k === Y.goal ? " g1ta-site" : ""), Y.rocks.has(k) ? g1RockIcon : k === Y.goal ? `<span class="g1goal">${G1TA_SITE}</span>` : ""); g.append(c); return c; });
  /* the truck stays on its wheels: it faces left or right, and tips its nose up or down when it heads up or down the yard */
  const head = el("span", "g1face"); let flip = 1;
  const put = (pos, dir) => {
    if (dir === 1) flip = 1; else if (dir === 3) flip = -1;
    cells[pos].append(trk, head);
    trk.style.transform = `scaleX(${flip})` + (dir === 0 ? " rotate(-24deg)" : dir === 2 ? " rotate(24deg)" : "");
    head.className = "g1face d" + dir;
    head.innerHTML = `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2.500L17.500 14.500H2.500Z" fill="#ffd21f" stroke="#2b2350" stroke-width="2.4" stroke-linejoin="round" transform="rotate(${dir * 90} 10 10)"/></svg>`;
  };
  put(Y.start, 1);
  /* plays what g1Drive worked out, one step at a time */
  const play = (ctx, res, mark, then) => {
    let i = 0;
    (function step() {
      if (i >= res.trace.length) return then();
      const s = res.trace[i++]; mark(s.k);
      if (s.bump) { wrong(g); return void ctx.later(then, 500); }
      put(s.pos, s.dir); sfx.pop(); ctx.later(step, 430);
    })();
  };
  return { g, put, play };
}
function g1Plan(ctx, cfg) {
  const n = cfg.n || 3, got = []; let r = 0;
  (function round() {
    ctx.pips(r, n);
    if (r >= n) return g1End(ctx, got);
    const { Y, par, prog: sol } = g1PlanMake(cfg), F = g1ThinkFrame(ctx, "g1code"), yard = g1Yard(Y), progEl = el("div", "g1prog"), pal = el("div", "row g1tpal"), ctl = el("div", "row g1tpal");
    let prog = [], open = -1, busy = false, els = [];
    g1Dbg.plan = sol;
    const shut = () => { if (open >= 0 && !prog[open].body.length) prog.splice(open, 1); open = -1; };
    function draw() {
      els = prog.map((b, i) => {
        if (typeof b === "string") return el("i", "g1cmd", G1_CMD[b][0]);
        const box = el("span", "g1rep" + (i === open ? " open" : ""));
        box.append(btn("g1repn", `🔁 ×${b.n}`, () => { if (busy) return; b.n = b.n >= cfg.maxRep ? 2 : b.n + 1; sfx.pop(); draw(); }, `Repeat ${b.n} times. Tap to change.`), ...b.body.map(c => el("i", "g1cmd", G1_CMD[c][0])));
        return box;
      });
      progEl.replaceChildren(...(els.length ? els : [el("span", "g1hint", "Your plan goes here.")]));
      repB.querySelector(".tx").textContent = open >= 0 ? "End repeat" : "Repeat";
      repB.classList.toggle("sel", open >= 0);
    }
    const mark = at => { progEl.querySelectorAll(".now").forEach(e => e.classList.remove("now")); if (!at) return; const e = els[at[0]]; (at.length > 1 ? e.children[at[1] + 1] : e).classList.add("now"); };
    const add = c => {
      if (busy) return;
      if (g1Blocks(prog) >= 14) { wrong(progEl); return F.tell("The plan is full. Use Repeat to make it shorter."); }
      (open >= 0 ? prog[open].body : prog).push(c); sfx.pop(); draw();
    };
    (cfg.cmds || ["F", "TL", "TR"]).forEach(c => { const b = ib(G1_CMD[c][0], G1_CMD[c][1], () => add(c), "pill"); b.dataset.c = c; pal.append(b); });
    const repB = ib("🔁", "Repeat", () => {
      if (busy) return;
      if (open >= 0) shut(); else { if (g1Blocks(prog) >= 13) { wrong(progEl); return; } prog.push({ n: 2, body: [] }); open = prog.length - 1; }
      sfx.pop(); draw();
    }, "pill g1repb");
    pal.append(repB);
    ctl.append(btn("pill", "⌫", () => {
      if (busy) return;
      if (open >= 0) { if (prog[open].body.length) prog[open].body.pop(); else { prog.splice(open, 1); open = -1; } }
      else if (prog.length) { if (typeof prog[prog.length - 1] === "string") prog.pop(); else open = prog.length - 1; }
      draw();
    }, "Take back"), btn("pill", "🗑️", () => { if (busy || !prog.length) return; prog = []; open = -1; sfx.soft(); draw(); }, "Start over"), ib("▶️", "Run", () => {
      if (busy) return;
      shut(); draw();
      if (!prog.length) return;
      busy = true; F.tell("", true);
      const flat = g1Flat(prog), res = g1Drive(Y, flat);
      yard.play(ctx, res, k => mark(flat[k].at), () => {
        if (res.ok) {
          const nb = g1Blocks(prog), stars = nb <= par ? 3 : nb <= par + 2 ? 2 : 1;
          sfx.good(); got.push(stars); r++;
          F.tell(`The truck made it! Your plan has ${nb} blocks.${nb > par ? ` It can be done with ${par}.` : ""}`);
          return void ctx.later(round, 3000);
        }
        F.tell(res.bump !== undefined ? "Bump! Something is in the way. Change the plan and try again." : "The plan ended, but the truck is not there yet. Change the plan and try again.");
        ctx.later(() => { busy = false; mark(null); yard.put(Y.start, 1); }, 1500);
      });
    }, "pill go g1run"));
    F.scene.append(yard.g); F.side.append(progEl, pal, ctl);
    draw();
    ctx.prompt(cfg.ask);
  })();
}
function g1FixMake(cfg) {
  const S = cfg.size, ring = "URDL";
  for (let t = 0; t < 6000; t++) {
    const cells = shuffle(range(0, S * S - 1)), Y = { S, start: cells[0], goal: cells[1], rocks: new Set(cells.slice(2, 2 + cfg.rocks)) };
    const prev = new Map([[Y.start * 4 + 1, null]]), q = [Y.start * 4 + 1]; let end = -1;
    while (q.length) {
      const s = q.shift(), c = s >> 2, d = s & 3;
      if (c === Y.goal) { end = s; break; }
      const x = c % S + DIRS[ring[d]][0], y = (c / S | 0) + DIRS[ring[d]][1], nx = [[c * 4 + (d + 3) % 4, "TL"], [c * 4 + (d + 1) % 4, "TR"]];
      if (x >= 0 && y >= 0 && x < S && y < S && !Y.rocks.has(y * S + x)) nx.unshift([(y * S + x) * 4 + d, "F"]);
      for (const [k, cmd] of nx) if (!prev.has(k)) { prev.set(k, [s, cmd]); q.push(k); }
    }
    if (end < 0) continue;
    const good = []; for (let s = end; prev.get(s); s = prev.get(s)[0]) good.unshift(prev.get(s)[1]);
    if (good.length < cfg.len[0] || good.length > cfg.len[1]) continue;
    const bad = good.slice(), idx = sample(range(0, good.length - 1), cfg.mode === "two" ? 2 : 1), runs = p => g1Drive(Y, p.map(c => ({ c }))).ok;
    if (cfg.mode === "missing") bad.splice(idx[0], 1); else idx.forEach(i => bad[i] = pick(["F", "TL", "TR"].filter(c => c !== good[i])));
    if (runs(bad) || (cfg.mode === "two" && idx.some(i => runs(bad.map((c, j) => j === i ? good[j] : c))))) continue;
    return { Y, good, bad, idx };
  }
  const Y = { S, start: 0, goal: 2, rocks: new Set() };
  return { Y, good: ["F", "F"], bad: cfg.mode === "missing" ? ["F"] : ["F", "TL"], idx: [1] };
}
function g1FixCode(ctx, cfg) {
  const n = cfg.n || 3, got = [], gaps = cfg.mode === "missing"; let r = 0;
  (function round() {
    ctx.pips(r, n);
    if (r >= n) return g1End(ctx, got);
    const { Y, good, bad, idx } = g1FixMake(cfg), F = g1ThinkFrame(ctx, "g1code g1fix"), yard = g1Yard(Y), progEl = el("div", "g1prog"), pal = el("div", "row g1tpal"), ctl = el("div", "row g1tpal");
    let prog = bad.slice(), sel = null, busy = false, fails = 0, hit = -1;
    g1Dbg.fix = { good, bad, idx };
    function draw(now) {
      const kids = [];
      const gap = i => { const b = btn("g1gap" + (sel && sel.gap === i ? " sel" : ""), "+", () => { if (busy) return; sel = { gap: i }; hit = -1; draw(); }, "Add a step here"); b.dataset.g = i; return b; };
      prog.forEach((c, i) => {
        if (gaps) kids.push(gap(i));
        const b = btn("g1cmd" + (sel && sel.at === i ? " sel" : "") + (i === now ? " now" : "") + (i === hit ? " bad" : ""), G1_CMD[c][0], () => { if (busy) return; sel = { at: i }; hit = -1; draw(); }, `Step ${i + 1}: ${G1_CMD[c][1]}`);
        b.dataset.i = i; kids.push(b);
      });
      if (gaps) kids.push(gap(prog.length));
      progEl.replaceChildren(...kids);
    }
    const edit = c => {
      if (busy) return;
      if (!sel) { wrong(progEl); return F.tell(gaps ? "Tap a plus in the plan first." : "Tap a step in the plan first."); }
      if (sel.gap !== undefined) { if (prog.length >= good.length + 2) { wrong(progEl); return; } prog.splice(sel.gap, 0, c); sel = { at: sel.gap }; }
      else if (c === "X") { prog.splice(sel.at, 1); sel = null; }
      else prog[sel.at] = c;
      sfx.pop(); draw();
    };
    ["F", "TL", "TR"].forEach(c => { const b = ib(G1_CMD[c][0], G1_CMD[c][1], () => edit(c), "pill"); b.dataset.c = c; pal.append(b); });
    if (gaps) pal.append(btn("pill", "⌫", () => { if (sel && sel.at !== undefined) edit("X"); }, "Take this step out"));
    ctl.append(ib("↩️", "Start over", () => { if (busy) return; prog = bad.slice(); sel = null; hit = -1; sfx.soft(); draw(); }, "pill"), ib("▶️", "Run", () => {
      if (busy) return;
      busy = true; sel = null; hit = -1; F.tell("", true);
      const res = g1Drive(Y, prog.map(c => ({ c }))), same = prog.join() === bad.join();
      yard.play(ctx, res, k => draw(k), () => {
        if (res.ok) {
          sfx.good(); got.push(3 - Math.min(2, fails)); r++;
          F.tell("You fixed it! The truck made it."); draw();
          return void ctx.later(round, 2600);
        }
        if (!same) fails++;
        hit = res.bump !== undefined ? res.bump : -1; draw();
        F.tell(res.bump !== undefined ? "Bump! Look at the step where it went wrong." : "The truck stopped in the wrong place. Which step sent it the wrong way?");
        ctx.later(() => { busy = false; yard.put(Y.start, 1); }, 1500);
      });
    }, "pill go g1run"));
    F.scene.append(yard.g); F.side.append(progEl, pal, ctl);
    draw();
    ctx.prompt(cfg.mode === "missing" ? "One step is missing from this plan. Press Run and watch. Then tap a plus and add the step." : cfg.mode === "two" ? "Two steps in this plan are wrong. Press Run and watch. Then tap a wrong step and fix it." : "One step in this plan is wrong. Press Run and watch. Then tap the wrong step and fix it.");
  })();
}

/* ================= Fair Test ================= */
/* Two trucks, two ramps. To find out what one thing does, change only that one thing. */
/* a ramp is a plank leaning on a pile of books: more books, higher ramp */
const g1taRampPic = h => `<svg viewBox="0 0 40 40" style="width:38px;height:38px" aria-hidden="true"><ellipse cx="20" cy="37" rx="18" ry="2" fill="#2b2350" opacity=".18"/>${range(0, h - 1).map(i => { const x = 2.6 + (i % 2) * 1.6, y = 36 - (i + 1) * 8; return `<rect x="${x}" y="${y}" width="15" height="8" rx="1.6" fill="${["#e8433f", "#2f7fe0", "#43b05c"][i]}" ${g1taO(2)}/><path d="M${x + 11.4} ${y + 1.8}v4.4" stroke="#fffdf6" stroke-width="2.6"/><path d="M${x + 2.6} ${y + 2.6}h5" stroke="#fff" stroke-opacity=".6" stroke-width="1.4" stroke-linecap="round"/>`; }).join("")}<path d="M4.6 ${35 - h * 8}L36.6 34.4" stroke="#2b2350" stroke-width="6.6" stroke-linecap="round"/><path d="M4.6 ${35 - h * 8}L36.6 34.4" stroke="#e2a45c" stroke-width="3.2" stroke-linecap="round"/><path d="M6 ${34.2 - h * 8}L30 ${34.2 - h * 8 + (h * 8 - .6) * .75}" stroke="#f8d6a0" stroke-width="1.1" stroke-linecap="round"/></svg>`;
/* the three floors: a road, a carpet, sand */
const g1taFloorPic = s => `<svg viewBox="0 0 40 40" style="width:38px;height:38px" aria-hidden="true">${[
  `<rect x="3" y="7" width="34" height="26" rx="5" fill="#8d919c"/><path d="M3 12H37M3 28H37" stroke="#6b707c" stroke-width="2"/><path d="M7 20h7M17 20h7M27 20h6" stroke="#fff" stroke-width="2.8" stroke-linecap="round"/>`,
  `<rect x="3" y="7" width="34" height="26" rx="5" fill="#d2708f"/><path d="M6 13q2.2 -3 4.4 0t4.4 0t4.4 0t4.4 0t4.4 0t4.4 0M6 20q2.2 -3 4.4 0t4.4 0t4.4 0t4.4 0t4.4 0t4.4 0M6 27q2.2 -3 4.4 0t4.4 0t4.4 0t4.4 0t4.4 0t4.4 0" fill="none" stroke="#f6bcd0" stroke-width="1.8" stroke-linecap="round"/><path d="M3 29H37" stroke="#2b2350" stroke-opacity=".16" stroke-width="5"/>`,
  `<rect x="3" y="7" width="34" height="26" rx="5" fill="#ecd08f"/><path d="M6 14q5 -3 10 0t10 0M14 26q5 -3 10 0t10 0" fill="none" stroke="#fbeec4" stroke-width="2" stroke-linecap="round"/><g fill="#c39a50"><circle cx="9" cy="21" r="1.2"/><circle cx="16" cy="19" r="1"/><circle cx="23" cy="21" r="1.3"/><circle cx="31" cy="17" r="1.1"/><circle cx="29" cy="12" r="1"/><circle cx="10" cy="28" r="1"/><circle cx="33" cy="23" r="1.2"/></g>`][s]}<rect x="3" y="7" width="34" height="26" rx="5" fill="none" ${g1taO(2.6)}/></svg>`;
function g1Fair(ctx, cfg) {
  const n = cfg.n || 3, got = [], HS = RAMP.a, FL = RAMP.b, word = { h: "ramp", s: "floor" }; let r = 0;
  const dist = t => t.h * FL[t.s][2], HN = ["Low", "Middle", "High"], FN = ["Road", "Carpet", "Sand"];
  const mini = t => `<span class="g1set">${g1taRampPic(t.h)}${g1taFloorPic(t.s)}<small>${HN[t.h - 1]} ramp,<br>${FN[t.s].toLowerCase()}</small></span>`;
  function lane(tag, t) {
    const L = el("div", "g1lane", `<b>${tag}</b><span class="g1slope">${g1taRampPic(t.h)}</span><span class="g1track g1ta-f${t.s}"><span class="g1car">${rig("dump")}</span></span><em></em>`);
    return { L, go(ms) { const car = L.querySelector(".g1car"); car.style.transition = `left ${ms}ms ease-out`; car.style.left = dist(t) * 9.6 + "%"; }, show() { L.querySelector("em").textContent = dist(t); } };
  }
  function build(ask) {
    const other = ask === "h" ? "s" : "h", A0 = { h: rnd(1, 2), s: rnd(0, 2) }, B0 = { ...A0 }, F = g1ThinkFrame(ctx, "g1fair"), lanes = el("div", "g1lanes"), picks = el("div", "g1pickers"), ctl = el("div", "row g1opts");
    let busy = false, fails = 0;
    g1Dbg.fair = { ask, A: A0 };
    const rowOf = (k, label, list) => { const row = el("div", "g1prow", `<b>${label}</b>`); list.forEach((x, i) => { const v = k === "h" ? i + 1 : i, b = btn("g1pv", (k === "h" ? g1taRampPic(i + 1) : g1taFloorPic(i)) + `<small>${(k === "h" ? HN : FN)[i]}</small>`, () => { if (busy) return; B0[k] = v; sfx.pop(); draw(); }, x[1]); b.dataset.v = v; row.append(b); }); row.dataset.k = k; return row; };
    const hRow = rowOf("h", "B ramp", HS), sRow = rowOf("s", "B floor", FL);
    function draw() {
      lanes.replaceChildren(lane("A", A0).L, lane("B", B0).L);
      [...hRow.querySelectorAll("button")].forEach(b => b.classList.toggle("sel", +b.dataset.v === B0.h));
      [...sRow.querySelectorAll("button")].forEach(b => b.classList.toggle("sel", +b.dataset.v === B0.s));
    }
    const idle = () => { busy = false; ctl.replaceChildren(ib("▶️", "Go", go, "pill go g1run")); ctx.prompt(ask === "h" ? "Does a higher ramp make the truck go farther? Change test B to find out. Keep it fair: change one thing." : "Does the floor change how far the truck goes? Change test B to find out. Keep it fair: change one thing."); };
    function go() {
      if (busy) return;
      busy = true;
      const guessed = g => {
        const a = lane("A", A0), b = lane("B", B0), dA = dist(A0), dB = dist(B0), chA = B0[ask] !== A0[ask], chO = B0[other] !== A0[other], real = dA === dB ? "S" : dA > dB ? "A" : "B";
        lanes.replaceChildren(a.L, b.L); ctl.replaceChildren();
        ctx.later(() => { a.go(400 + dA * 150); b.go(400 + dB * 150); }, 60);
        ctx.later(() => {
          a.show(); b.show();
          if (chA && !chO) {
            sfx.good(); burst(lanes); got.push(3 - Math.min(2, fails)); r++;
            F.tell(`A fair test! Only the ${word[ask]} changed. ${ask === "h" ? (B0.h > A0.h ? "The higher ramp" : "The lower ramp") : `The ${FL[B0.s][1].toLowerCase()}`} made the truck go ${dB > dA ? "farther" : "less far"}.${g === real ? " You guessed it!" : ""}`);
            return void ctl.replaceChildren(g1Next(round));
          }
          fails++; sfx.soft();
          F.tell(!chA && !chO ? "The two tests are the same. Change one thing in test B." : chA ? `You changed two things. Now we can't tell which one did it. Change only the ${word[ask]}.` : `You changed the ${word[other]}. We are asking about the ${word[ask]}. Change only the ${word[ask]}.`);
          ctx.later(() => { draw(); idle(); }, 2600);
        }, 700 + Math.max(dA, dB) * 150);
      };
      ctl.replaceChildren(btn("pill g1num", "A", () => guessed("A"), "Truck A"), btn("pill g1num", "B", () => guessed("B"), "Truck B"), btn("pill g1rb", "The same", () => guessed("S")));
      ctx.prompt("Which truck will go farther? Make a guess.");
    }
    F.scene.append(lanes, picks); picks.append(hRow, sRow); F.side.append(ctl);
    draw(); idle();
  }
  function choose(ask) {
    const other = ask === "h" ? "s" : "h", F = g1ThinkFrame(ctx, "g1fair g1choose"), cards = el("div", "g1tcards"); let miss = 0, busy = false;
    const diff = (t, k) => ({ ...t, [k]: k === "h" ? pick([1, 2, 3].filter(v => v !== t.h)) : pick([0, 1, 2].filter(v => v !== t.s)) });
    const base = () => ({ h: rnd(1, 3), s: rnd(0, 2) });
    const kinds = shuffle(["fair", "both", "other"]).map(kind => { const a = base(); return { kind, a, b: kind === "fair" ? diff(a, ask) : kind === "both" ? diff(diff(a, ask), other) : diff(a, other) }; });
    g1Dbg.fair = { pick: kinds.findIndex(k => k.kind === "fair") };
    kinds.forEach((t, i) => {
      const b = btn("g1tcard", `<small>Test ${i + 1}</small><span><b>A</b>${mini(t.a)}</span><span><b>B</b>${mini(t.b)}</span>`, () => {
        if (busy) return;
        if (t.kind !== "fair") { miss++; wrong(b); return F.tell(t.kind === "both" ? "That test changed two things: the ramp and the floor. It is not fair." : `That test changed the ${word[other]}, not the ${word[ask]}.`); }
        busy = true; b.classList.add("right"); sfx.good(); burst(b); got.push(3 - Math.min(2, miss)); r++;
        F.tell(`Yes! Only the ${word[ask]} changed, so the test is fair.`);
        F.side.append(g1Next(round));
      }, `Test ${i + 1}`);
      cards.append(b);
    });
    F.scene.append(cards);
    ctx.prompt(`We want to know if the ${word[ask]} changes how far the truck goes. Which test is fair?`);
  }
  function round() {
    ctx.pips(r, n);
    if (r >= n) return g1End(ctx, got);
    const ask = pick(cfg.ask);
    cfg.pick ? choose(ask) : build(ask);
  }
  round();
}

/* ================= Gear Train ================= */
/* Every gear turns the opposite way to the one it touches, and a small gear spins faster than a big one. */
const g1GearSvg = (x, y, size, col, cw, cls) => {
  /* a metal gear: 8 teeth for a small one, 16 for a big one, so the teeth are the same size and mesh; every other gear starts half a tooth round */
  const rad = size * 14, n = size * 8, ri = rad - 3.4, holes = size > 1 ? range(0, 3).map(i => [x + 15.4 * Math.cos(i * Math.PI / 2 + .8), y + 15.4 * Math.sin(i * Math.PI / 2 + .8), 5.2]) : range(0, 2).map(i => [x + 7.4 * Math.cos(i * 2.094 + .5), y + 7.4 * Math.sin(i * 2.094 + .5), 1.7]);
  return `<circle cx="${x + 1.2}" cy="${y + 3.4}" r="${rad + 1.6}" fill="#2b2350" opacity=".2"/><g class="gear ${cw ? "cw" : "ccw"} ${cls || ""}" style="animation-duration:${size * 2.4}s"><path d="${g1taTeeth(x, y, rad + 3.2, ri, n, cw ? 0 : Math.PI / n)}" fill="${col}" ${g1taO(2.6)}/><circle cx="${x}" cy="${y}" r="${ri - 1.6}" fill="#fff" opacity=".18"/><circle cx="${x}" cy="${y}" r="${ri - 1.6}" fill="none" stroke="#2b2350" stroke-opacity=".3" stroke-width="1.4"/>`
    + holes.map(([a, b, r]) => `<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${r}" fill="#d9b37a" stroke="#2b2350" stroke-width="${size > 1 ? 2 : 1.2}"/>`).join("")
    + `<path d="M${x} ${y - 6}V${y - ri + 3}" stroke="#fff" stroke-width="${size > 1 ? 3.6 : 3}" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="${size > 1 ? 6.4 : 4.8}" fill="url(#g1ta-steel)" stroke="#2b2350" stroke-width="2.2"/><path d="M${x - 2} ${y}h4M${x} ${y - 2}v4" stroke="#2b2350" stroke-width="1.3" stroke-linecap="round"/></g><path d="M${(x - ri * .78).toFixed(1)} ${(y - ri * .42).toFixed(1)}A${(ri * .9).toFixed(1)} ${(ri * .9).toFixed(1)} 0 0 1 ${(x - ri * .3).toFixed(1)} ${(y - ri * .84).toFixed(1)}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2.2" stroke-linecap="round" pointer-events="none"/>`;
};
const g1Turn = (x, y, cw) => `<circle cx="${x}" cy="${y + 12.6}" r="14" fill="#fffdf6" stroke="#2b2350" stroke-width="2.2"/><g transform="translate(${x - 13} ${y}) scale(.26)${cw ? "" : " translate(100 0) scale(-1 1)"}"><path d="M24 62A30 30 0 1 1 62 78" fill="none" stroke="#2b2350" stroke-width="12" stroke-linecap="round"/><path d="M74 62L60 80L80 86Z" fill="#2b2350" stroke="#2b2350" stroke-width="6" stroke-linejoin="round"/></g>`;
const g1GearMin = (G, wantCw) => { for (let k = Math.ceil(G / 2); k <= G; k++) if ((k % 2 === 1) === wantCw) return k; return G; };
function g1Gear(ctx, cfg) {
  const n = cfg.n || 4, got = []; let r = 0;
  (function round() {
    ctx.pips(r, n);
    if (r >= n) return g1End(ctx, got);
    const G = rnd(cfg.gap[0], cfg.gap[1]), want = Math.random() < .5, spd = cfg.speed ? pick(["faster", "slower"]) : "", first = spd === "faster" ? 2 : 1, minK = g1GearMin(G, want);
    const F = g1ThinkFrame(ctx, "g1gears"), ctl = el("div", "row g1tpal"), chain = [];
    let last = spd ? first : 1, busy = false, timer = 0, won = false;
    g1Dbg.gear = { G, minK, last: spd === "faster" ? 1 : spd === "slower" ? 2 : 1 };
    const X0 = 16, Y = 74, vw = X0 * 2 + first * 28 + G * 28 + 56;
    F.scene.style.setProperty("--r", vw / 132);
    const sum = () => chain.reduce((a, b) => a + b, 0);
    function draw() {
      const joined = sum() === G; let x = X0 + first * 28, s = `<svg viewBox="0 0 ${vw} 132" role="img" aria-label="Gears">${G1TA_DEFS}<rect x="2" y="2" width="${vw - 4}" height="128" rx="14" fill="#e9c996" stroke="#2b2350" stroke-width="4"/><path d="M4 45H${vw - 4}M4 103H${vw - 4}" stroke="#b98045" stroke-width="1.6" opacity=".7"/><path d="M14 22q${vw / 5} -5 ${vw / 2.6} 0M${vw / 2} 36q${vw / 8} 4 ${vw / 4} 0M20 114q${vw / 6} -4 ${vw / 3} 0M${vw * .55} 118q${vw / 10} 3 ${vw / 5} 0M30 58q${vw / 7} 3 ${vw / 3.4} 0M${vw * .5} 94q${vw / 8} -3 ${vw / 3} 0" fill="none" stroke="#cfa66b" stroke-width="1.5" stroke-linecap="round"/><path d="M6 14Q6 6 14 6H${vw - 14}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2.4" stroke-linecap="round"/>`
        + [[11, 11], [vw - 11, 11], [11, 121], [vw - 11, 121]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="3" fill="#dfe3ea" stroke="#2b2350" stroke-width="1.4"/><path d="M${a - 1.7} ${b - 1.7}l3.4 3.4" stroke="#2b2350" stroke-width="1.1"/>`).join("")
        + `<rect x="9" y="${Y - 5.5}" width="${vw - 18}" height="11" rx="5.5" fill="url(#g1ta-steel)" stroke="#2b2350" stroke-width="2.2"/><g fill="#2b2350" opacity=".3">${range(0, Math.floor((vw - 36) / 14)).map(i => `<circle cx="${18 + i * 14}" cy="${Y}" r="1.5"/>`).join("")}</g>`;
      s += g1Turn(X0 + first * 14, 6, true) + g1GearSvg(X0 + first * 14, Y, first, "#2f7fe0", true, "motor");
      chain.forEach((z, i) => { s += g1GearSvg(x + z * 14, Y, z, G1_PAL[(i + 1) % 4], i % 2 === 1); x += z * 28; });
      const gapEnd = X0 + first * 28 + G * 28, lx = gapEnd + last * 14;
      if (!joined) s += `<path d="M${x + 4} ${Y}H${gapEnd - 4}" stroke="#2b2350" stroke-width="4" stroke-dasharray="3 9" stroke-linecap="round"/>`;
      s += `<g class="g1last">${g1Turn(lx, 6, want)}${g1GearSvg(lx, Y, last, "#8d5bd0", chain.length % 2 === 1)}<circle cx="${lx}" cy="${Y}" r="${last * 14 + 12}" fill="transparent"/></g></svg>`;
      F.scene.innerHTML = s; F.scene.classList.toggle("go", joined);
      const lg = F.scene.querySelector(".g1last");
      if (spd) lg.addEventListener("click", swap);
      clearTimeout(timer);
      if (joined) { busy = true; timer = ctx.later(check, 1700); }
    }
    function swap() { if (won || (busy && sum() !== G)) return; last = last === 1 ? 2 : 1; busy = false; sfx.pop(); F.tell("", true); draw(); }
    function check() {
      const k = chain.length, dirOk = (k % 2 === 1) === want, spdOk = !spd || (spd === "faster" ? last < first : last > first);
      busy = false;
      if (dirOk && spdOk) {
        busy = won = true; sfx.good(); burst(F.scene); got.push(k <= minK ? 3 : k <= minK + 2 ? 2 : 1); r++;
        F.tell(`It works! You used ${k} gear${g1ThinkS(k)}.${k > minK ? ` It can be done with ${minK}.` : ""}`);
        return void ctx.later(round, 3000);
      }
      sfx.soft();
      F.tell(!dirOk ? "The last wheel turns the wrong way. Every gear flips the turn. Take one off and try other gears." : spd === "faster" ? "It turns the right way, but not faster. A small wheel spins faster. Tap the last wheel to change it." : "It turns the right way, but not slower. A big wheel spins slower. Tap the last wheel to change it.");
    }
    const add = z => { if (won || (busy && sum() !== G)) return; if (sum() + z > G) { wrong(ctl); return F.tell(sum() === G ? "The gap is full. Take a gear off to change it." : "That gear is too big for the gap."); } busy = false; chain.push(z); sfx.pop(); F.tell("", true); draw(); };
    const icon = z => `<svg viewBox="0 0 70 70">${g1GearSvg(35, 35, z, "#43b05c", true)}</svg>`;
    [1, 2].forEach(z => { const b = btn("g1kind g1gk", icon(z) + `<b>+</b>`, () => add(z), z === 1 ? "Add a small gear" : "Add a big gear"); b.dataset.z = z; ctl.append(b); });
    ctl.append(ib("↩️", "Take off", () => { if (won || !chain.length) return; busy = false; chain.pop(); sfx.soft(); F.tell("", true); draw(); }, "pill g1off"));
    if (spd) ctl.append(ib("🔄", "Change last wheel", swap, "pill g1swap"));
    F.side.append(ctl);
    draw();
    ctx.prompt(`Fill the gap with gears. Make the last wheel turn the way its arrow shows.${spd ? ` Make it turn ${spd} than the first gear, too.` : ""}`);
  })();
}

/* ================= Send a Signal ================= */
/* A code made of short and long signals, sent across the yard with a light or a drum. */
const G1_SIG = [["🍎", "apple"], ["🥕", "carrot"], ["🌰", "nut"], ["💧", "water"], ["⚽", "ball"], ["🍌", "banana"]];
/* a torch on a stand, and a drum with its sticks: the beam and the sound waves show only while a signal goes out */
const G1_LAMP = `<svg viewBox="0 0 90 70" aria-hidden="true">${G1TA_DEFS}<ellipse cx="30" cy="66" rx="24" ry="2.6" fill="#2b2350" opacity=".25"/><g class="g1ray"><path d="M52 24L90 8V62L52 46Z" fill="#ffe27a" opacity=".6"/><path d="M58 35H88M57 27L86 15M57 43L86 55" stroke="#fff6c9" stroke-width="3" stroke-linecap="round"/></g>
  <g ${g1taO(3)}><path d="M22 44L14 65M26 44L36 65" fill="none" stroke-width="3.4"/><rect x="4" y="26" width="34" height="18" rx="5" fill="#e8433f"/><path d="M36 25L52 15V55L36 45Z" fill="url(#g1ta-steel)"/><path class="g1glass" d="M52 15Q61 35 52 55Z" fill="#fff"/><rect x="16" y="22" width="9" height="5" rx="2" fill="#ffcb2b" stroke-width="2.2"/></g>
  <path d="M8 31H32" stroke="#fff" stroke-opacity=".6" stroke-width="2.2" stroke-linecap="round"/><path d="M6.4 39H35.6" stroke="#2b2350" stroke-opacity=".2" stroke-width="4"/><path d="M12 34V42M18 34V42M24 34V42" stroke="#2b2350" stroke-opacity=".35" stroke-width="1.4"/><path d="M40 27L49 21.4" stroke="#fff" stroke-opacity=".8" stroke-width="2" stroke-linecap="round"/></svg>`;
const G1_DRUM = `<svg viewBox="0 0 90 70" aria-hidden="true"><ellipse cx="30" cy="65" rx="26" ry="2.8" fill="#2b2350" opacity=".25"/><g class="g1ray" stroke="#9fd4ff" stroke-width="4.4" stroke-linecap="round" fill="none"><path d="M64 22Q72 37 64 52M74 14Q86 37 74 60"/></g>
  <g ${g1taO(3)}><path d="M8 30V52Q30 64 52 52V30Z" fill="#e8433f"/><path d="M8 47V52Q30 64 52 52V47Q30 59 8 47Z" fill="#ffcb2b"/><ellipse class="g1glass" cx="30" cy="30" rx="22" ry="9" fill="#fbe9c8"/><path d="M8 30Q30 42 52 30V35Q30 47 8 35Z" fill="#ffcb2b" stroke-width="2.4"/></g>
  <path d="M12 40L20 55L28 42L36 55L44 41L50 51" fill="none" stroke="#fffdf6" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><path d="M11.6 38V50" stroke="#fff" stroke-opacity=".5" stroke-width="2.4" stroke-linecap="round"/><path d="M44 38Q50 36 50.6 52Q46 55 42 56.6Z" fill="#2b2350" opacity=".16"/><path d="M16 27.6Q24 24 34 24.4" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/>
  <g ${g1taO(4.6)}><path d="M26 27L8 8M34 27L54 6" fill="none"/></g><path d="M26 27L8 8M34 27L54 6" fill="none" stroke="#e2a45c" stroke-width="2.2" stroke-linecap="round"/><g ${g1taO(2)}><circle cx="26.4" cy="27" r="3.4" fill="#f8d6a0"/><circle cx="33.6" cy="27" r="3.4" fill="#f8d6a0"/></g></svg>`;
const g1Sig = seq => seq.map(s => `<i class="${s ? "lg" : "sh"}"></i>`).join("") || '<i class="no"></i>';
function g1Signal(ctx, cfg) {
  const n = cfg.n || 3, got = []; let r = 0;
  (function round() {
    ctx.pips(r, n);
    if (r >= n) return g1End(ctx, got);
    const drum = pick(cfg.kinds) === "sound", words = sample(G1_SIG, cfg.words), design = !!cfg.design, names = drum ? ["Tap", "Boom"] : ["Short", "Long"];
    const all = shuffle(range(0, (1 << cfg.len) - 1).map(v => range(0, cfg.len - 1).map(i => v >> i & 1))), codes = words.map((w, i) => design ? [] : all[i]), target = rnd(0, words.length - 1);
    const F = g1ThinkFrame(ctx, "g1signal"), card = el("div", "g1codes"), yard = el("div", "g1air " + (drum ? "g1ta-snd" : "g1ta-light"), `<span class="g1lamp">${drum ? G1_DRUM : G1_LAMP}</span><span class="g1far"><em class="g1think">?</em>${G1TA_PIC.squirrel}</span>`), mine = el("div", "g1seq"), pal = el("div", "row g1tpal");
    const lamp = yard.querySelector(".g1lamp"), think = yard.querySelector(".g1think");
    let seq = [], sel = 0, busy = false, fails = 0;
    g1Dbg.signal = { code: codes[target], words: words.length };
    function draw() {
      card.replaceChildren(...words.map((w, i) => { const b = btn("g1code1" + (design && i === sel ? " sel" : "") + (!design && i === target ? " want" : ""), `<span class="g1ta-item">${G1TA_PIC[w[1]]}</span><span class="g1sig">${g1Sig(codes[i])}</span>`, () => { if (busy || !design) return; sel = i; draw(); }, w[1]); b.dataset.i = i; return b; }));
      mine.innerHTML = design ? "" : `<small>Your signal</small><span class="g1sig">${g1Sig(seq)}</span>`;
    }
    const flash = (code, then) => {
      let t = 250;
      code.forEach(s => { ctx.later(() => { lamp.classList.add("on"); if (drum) tone(s ? 150 : 420, 0, s ? .5 : .12, "triangle", .3); }, t); t += s ? 760 : 240; ctx.later(() => lamp.classList.remove("on"), t); t += 280; });
      ctx.later(then, t + 250);
    };
    const push = s => { if (busy) return; const c = design ? codes[sel] : seq; if (c.length >= 4) return wrong(pal); c.push(s); sfx.pop(); draw(); };
    names.forEach((nm, s) => { const b = btn("pill g1sb", `<span class="g1sig">${g1Sig([s])}</span>${nm}`, () => push(s), nm); b.dataset.s = s; pal.append(b); });
    pal.append(btn("pill", "⌫", () => { if (busy) return; (design ? codes[sel] : seq).pop(); draw(); }, "Take back"), ib(design ? "🔍" : "📨", design ? "Test" : "Send", () => {
      if (busy) return;
      if (design) {
        if (codes.some(c => !c.length)) { wrong(card); return F.tell("Every message needs a signal."); }
        const twin = codes.findIndex((c, i) => codes.some((o, j) => j !== i && o.join() === c.join()));
        if (twin >= 0) { fails++; wrong(card); return F.tell("Two messages have the same signal. The squirrel can't tell them apart. Change one."); }
      } else if (!seq.length) return;
      busy = true; F.tell("", true); think.textContent = "?";
      const sent = design ? codes[target] : seq, got1 = codes.findIndex(c => c.join() === sent.join());
      flash(sent, () => {
        think.innerHTML = got1 >= 0 ? G1TA_PIC[words[got1][1]] : "?"; think.classList.add("popin");
        if (got1 === target) {
          const tot = codes.reduce((a, c) => a + c.length, 0), min = words.length * 2 - 2;
          sfx.good(); burst(think); got.push(design ? (tot <= min ? 3 : tot <= min + 2 ? 2 : 1) : 3 - Math.min(2, fails)); r++;
          F.tell(design ? `It works! Every signal is different. You used ${tot} signals in all.${tot > min ? ` It can be done with ${min}.` : ""}` : `The squirrel got it: ${words[target][1]}!`);
          pal.replaceChildren(g1Next(round)); return;
        }
        fails++; sfx.soft();
        F.tell(got1 >= 0 ? `The squirrel saw the signal for ${words[got1][1]}. Look at the card and try again.` : "The squirrel does not know that signal. Look at the card and try again.");
        ctx.later(() => { busy = false; seq = []; think.classList.remove("popin"); draw(); }, 1800);
      });
    }, "pill go g1run"));
    F.scene.append(card, yard, mine); F.side.append(pal);
    draw();
    ctx.prompt(design ? `Make your own code. Tap a picture, then give it a signal. Every picture needs a different signal. Short codes are best.` : `Send the signal for the ${words[target][1]} to the squirrel. Use the code card.`);
  })();
}

/* ================= Copy Nature ================= */
const G1_NATURE = [
  ["⛑️", "hard hat", "a hard hat to keep a head safe", "🐢", "turtle shell", "A turtle's hard shell keeps it safe. A hard hat works the same way.", "a turtle's shell"],
  ["👟", "sticky shoe strap", "a shoe strap that sticks shut", "", "burr", "A burr has tiny hooks that stick to fur. A sticky strap copies those hooks.", "a burr"],
  ["🤿", "swim flippers", "flippers to swim fast", "🦆", "duck feet", "A duck's wide feet push the water. Flippers do the same.", "a duck's feet"],
  ["✈️", "plane wings", "wings so a plane can fly", "🐦", "bird wings", "A bird's wings lift it into the air. A plane has wings shaped like them.", "a bird's wings"],
  ["🧥", "wool coat", "a coat to keep warm", "🐑", "sheep's wool", "A sheep's thick wool keeps it warm. A wool coat does the same for us.", "a sheep's wool"],
  ["🥤", "drinking straw", "a straw to drink with", "🦋", "butterfly tongue", "A butterfly drinks through a long thin tube. A straw works the same way.", "a butterfly's tongue"],
  ["☂️", "umbrella", "something to keep the rain off", "🍃", "big leaf", "Rain runs off a big leaf. An umbrella is shaped the same way.", "a big leaf"],
  ["💡", "suction cup", "a cup that sticks to glass", "🐙", "octopus arm", "An octopus has suckers that hold on tight. A suction cup copies them.", "an octopus arm"],
  ["💡", "tongs", "tongs to pick things up", "🦀", "crab claw", "A crab's claw opens and shuts to grab. Tongs work the same way.", "a crab's claw"],
  ["💡", "prickly fence", "a fence that keeps animals out", "🌵", "cactus spines", "Sharp cactus spines keep animals away. A prickly fence does too.", "cactus spines"]
];
/* every picture here is drawn: the thing people made, and the living thing that gave the idea */
["turtle", "burr", "duck", "bird", "sheep", "butterfly", "leaf", "octopus", "crab", "cactus"].forEach((k, i) => { G1_NATURE[i][0] = G1TA_PIC[G1_NATURE[i][1]]; G1_NATURE[i][3] = G1TA_PIC[k]; });
const g1NatureQ = (lv, pool) => ({ make: () => {
  const set = sample(pool, lv === 3 ? 4 : 3), t = set[0], back = lv === 2 || (lv === 3 && Math.random() < .5);
  return back
    ? { say: `What did people make by copying ${t[6]}?`, show: t[3], cls: "g1natshow", opts: shuffle(set).map(x => ({ html: x[1], cls: "g1word", ok: x === t, label: x[1] })), yes: t[5], hint: "Think about what it does." }
    : { say: `We need ${t[2]}. Which one in nature gives us the idea?`, show: t[0], cls: "g1natshow", opts: shuffle(set).map(x => ({ html: `<span class="g1nat">${x[3]}<small>${x[4]}</small></span>`, ok: x === t, label: x[4] })), yes: t[5], hint: "Think about what it does." };
} });
function g1Nature(ctx, cfg) { quiz(ctx, cfg); }

/* ================= Bridge Challenge, Water Pipes, Who Lives Where ================= */
/* Three older games (engines.js, puzzles.js) keep their rules and their words. In this room each one is
   handed drawn pictures to use and a stage of its own: whatever it puts there is set into a workshop scene. */
const g1xSkin = (ctx, skin, lay) => ({ ...ctx, skin, stage: { replaceChildren: (...kids) => ctx.stage.replaceChildren(lay(...kids)) } });

/* the bridge: a river valley with the dump truck waiting on one bank and the building site on the other */
function g1Bridge(ctx, cfg) {
  bridge(g1xSkin(ctx, {}, (car, river, rods) => {
    const t = el("div", "g1t g1x-bridge"), gorge = el("div", "g1x-gorge"), span = el("div", "g1x-span");
    t.style.setProperty("--len", river.style.getPropertyValue("--len"));
    span.append(river, el("i", "g1x-pier a"), el("i", "g1x-pier b"));
    gorge.append(el("div", "g1x-bank l"), span, el("div", "g1x-bank r", G1TA_SITE), el("span", "g1x-car", rig("dump")));
    rods.classList.add("g1x-rods");
    t.append(gorge, rods);
    return t;
  }), cfg);
}

/* water pipes: steel pipes with collars on a peg board, a brass tap and a flower pot */
const G1X_ARM = [["M20 20V0", "M16.9 15.5V5.5", "10.5 0 19 4.6"], ["M20 20H40", "M24.5 16.9H34.5", "35.4 10.5 4.6 19"], ["M20 20V40", "M16.9 24.5V34.5", "10.5 35.4 19 4.6"], ["M20 20H0", "M5.5 16.9H15.5", "0 10.5 4.6 19"]];
const g1xPipe = (mask, wet) => {
  const arms = G1X_ARM.filter((_, d) => mask & 1 << d), col = wet ? "#49a9ef" : "#b7bfcc", rim = wet ? "#2f7fe0" : "#8d95a3", draw = f => arms.map(f).join("");
  return `<svg viewBox="0 0 40 40" data-m="${mask}" aria-hidden="true">${mask ? draw(a => `<path d="${a[0]}" stroke="#2b2350" stroke-width="17"/>`) + '<circle cx="20" cy="20" r="8.5" fill="#2b2350"/>'
    + draw(a => `<path d="${a[0]}" stroke="${col}" stroke-width="11.4"/>`) + `<circle cx="20" cy="20" r="5.7" fill="${col}"/>`
    + (wet ? draw(a => `<path class="g1x-flow" d="${a[0]}" stroke="#d9f0ff" stroke-width="2.6" stroke-dasharray="3 5" stroke-linecap="round"/>`) : "")
    + draw(a => `<path d="${a[1]}" stroke="#fff" stroke-opacity="${wet ? .5 : .75}" stroke-width="2" stroke-linecap="round"/>`) + `<circle cx="17.6" cy="17.6" r="1.5" fill="#fff" opacity=".7"/>`
    + draw(a => { const [x, y, w, h] = a[2].split(" "); return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${rim}" stroke="#2b2350" stroke-width="1.6"/>`; }) : ""}</svg>`;
};
const G1X_STUB = `<path d="M40 20H31" stroke="#2b2350" stroke-width="17"/><path d="M40 20H31" stroke="#b7bfcc" stroke-width="11.4"/>`;
const G1X_TAP = `<svg viewBox="0 0 40 40" aria-hidden="true"><ellipse cx="19" cy="37.4" rx="14" ry="2" fill="#2b2350" opacity=".14"/>
  <path d="M5 20H40" stroke="#2b2350" stroke-width="17"/><path d="M5 20H40" stroke="#e9b84a" stroke-width="11.4"/><path class="g1x-water" d="M28 20H40" stroke="#49a9ef" stroke-width="11.4"/><path class="g1x-water g1x-flow" d="M28 20H40" stroke="#d9f0ff" stroke-width="2.6" stroke-dasharray="3 5" stroke-linecap="round"/>
  <path d="M8 16.9H33" stroke="#fff" stroke-opacity=".6" stroke-width="2" stroke-linecap="round"/><path d="M6 24.2H34" stroke="#9a6a10" stroke-opacity=".45" stroke-width="2.6"/>
  <g ${g1taO(1.8)}><rect x="1" y="8.5" width="6" height="23" rx="2" fill="#aab1bd"/><rect x="35.4" y="10.5" width="4.6" height="19" fill="#c9952a"/>
  <path d="M17.6 12V7H22.4V12" fill="#c9952a"/><circle cx="20" cy="20" r="8.6" fill="#f2c860"/><rect x="8.5" y="1.6" width="23" height="6.4" rx="3.2" fill="#e8433f"/></g>
  <path d="M15.4 16.4A6 6 0 0 1 21 14" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="1.8" stroke-linecap="round"/><path d="M12 3.8H27" stroke="#fff" stroke-opacity=".55" stroke-width="1.5" stroke-linecap="round"/><circle cx="20" cy="20" r="2.4" fill="#c9952a" stroke="#2b2350" stroke-width="1.4"/></svg>`;
const G1X_POT = `<ellipse cx="25" cy="38" rx="12" ry="1.8" fill="#2b2350" opacity=".16"/><path d="M0 20H8" stroke="#2b2350" stroke-width="17"/><path d="M0 20H8" stroke="#b7bfcc" stroke-width="11.4"/><path d="M1 16.9H6" stroke="#fff" stroke-opacity=".75" stroke-width="2" stroke-linecap="round"/><rect x="5.6" y="10.5" width="4.6" height="19" fill="#8d95a3" stroke="#2b2350" stroke-width="1.6"/>
  <g ${g1taO(2)}><path d="M16.4 29H33.6L31.4 37.4H18.6Z" fill="#d9774a"/><rect x="14.6" y="25.4" width="20.8" height="4.6" rx="1.6" fill="#e8905f"/></g><path d="M17 27H28" stroke="#fff" stroke-opacity=".5" stroke-width="1.4" stroke-linecap="round"/><path d="M29 30.6L27.6 36.6H30.6L32.4 30.6Z" fill="#2b2350" opacity=".18"/>`;
const G1X_SPROUT = `<svg viewBox="0 0 40 40" aria-hidden="true">${G1X_POT}<path d="M25 25.4V16" fill="none" stroke="#2b2350" stroke-width="3.6" stroke-linecap="round"/><path d="M25 25.4V16" fill="none" stroke="#5cba68" stroke-width="1.8" stroke-linecap="round"/>
  <g ${g1taO(1.6)}><path d="M25 18.4Q18 18.6 16.6 11.6Q23.6 11.4 25 18.4Z" fill="#6fca6a"/><path d="M25 16.4Q31.6 16 33.4 9.4Q26.4 9.6 25 16.4Z" fill="#8fdc7a"/></g><path d="M18.6 13.2Q21 14 23 16.4M31.6 11Q29 12 26.6 14.6" fill="none" stroke="#2f7a3c" stroke-width="1" stroke-linecap="round"/></svg>`;
const G1X_FLOWER = `<svg viewBox="0 0 40 40" aria-hidden="true">${G1X_POT}<path d="M25 25.4V12" fill="none" stroke="#2b2350" stroke-width="3.8" stroke-linecap="round"/><path d="M25 25.4V12" fill="none" stroke="#4fae5c" stroke-width="2" stroke-linecap="round"/>
  <g ${g1taO(1.5)}><path d="M25 22.6Q19 22.6 17.6 17.6Q23.4 17.4 25 22.6Z" fill="#6fca6a"/><path d="M25 20.4Q31 20.2 32.6 15.2Q26.6 15.2 25 20.4Z" fill="#8fdc7a"/>
  ${range(0, 11).map(i => `<ellipse cx="25" cy="3.6" rx="2.3" ry="3.6" fill="${i % 2 ? "#ffcb2b" : "#ffb21f"}" transform="rotate(${i * 30} 25 10)"/>`).join("")}<circle cx="25" cy="10" r="4.4" fill="#8a5526"/></g>
  <g fill="#5c3716"><circle cx="23.6" cy="9" r=".7"/><circle cx="26.2" cy="9.4" r=".7"/><circle cx="24.6" cy="11.4" r=".7"/><circle cx="26.6" cy="11.6" r=".6"/></g><path d="M22.4 8.4Q23.4 6.8 25.4 6.6" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1" stroke-linecap="round"/></svg>`;
function g1Pipes(ctx, cfg) {
  pipes(g1xSkin(ctx, { pipe: g1xPipe, tap: G1X_TAP, sprout: G1X_SPROUT, flower: G1X_FLOWER }, (tag, box) => {
    const t = el("div", "g1t g1x-pipes"), scene = el("div", "g1tscene");
    scene.append(box); t.append(tag, scene);
    return t;
  }), cfg);
}

/* who lives where: five animal faces and a house with an open door, in the house's own colour (--c) */
const G1X_PETS = (() => {
  const o = g1taO(3.4), o2 = g1taO(2.2), hi = (d, op = .45, w = 2.6) => `<path d="${d}" fill="none" stroke="#fff" stroke-opacity="${op}" stroke-width="${w}" stroke-linecap="round"/>`, line = (d, w = 2) => `<path d="${d}" fill="none" stroke="#2b2350" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const blush = (x, y, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#f77fa0" opacity=".4"/>`;
  const P = {};
  P.fox = `<g ${o}><path d="M24 44L15 9L46 26Z" fill="#ee7a22"/><path d="M76 44L85 9L54 26Z" fill="#ee7a22"/></g><path d="M25 33L21.6 17L36 25.6Z" fill="#4a3340"/><path d="M75 33L78.4 17L64 25.600Z" fill="#4a3340"/>
    <path d="M50 22Q76 22 87 47Q89 58 73 70Q60 85 50 87Q40 85 27 70Q11 58 13 47Q24 22 50 22Z" fill="#ee7a22" ${o}/>
    <path d="M14.6 49Q31 52 44 79Q34 77 27 70Q13 59 14.6 49Z" fill="#fffaf2"/><path d="M85.4 49Q69 52 56 79Q66 77 73 70Q87 59 85.4 49Z" fill="#fffaf2"/><path d="M39 64Q50 54 61 64Q61 80 50 86Q39 80 39 64Z" fill="#fffaf2"/>
    <path d="M30 71Q40 83 50 85.4Q60 83 70 71Q60 79 50 80Q40 79 30 71Z" fill="#2b2350" opacity=".12"/>
    <path d="M50 22Q76 22 87 47Q89 58 73 70Q60 85 50 87Q40 85 27 70Q11 58 13 47Q24 22 50 22Z" fill="none" ${o}/>
    <ellipse cx="50" cy="73" rx="5.6" ry="4.2" fill="#2b2350"/>${line("M50 77V80.6M45 81.6Q50 85 55 81.6", 1.8)}${g1taEye(36, 51, 4.4)}${g1taEye(64, 51, 4.4)}${line("M30 43Q35 40 41 42.6M59 42.6Q65 40 70 43", 2)}${hi("M30 36Q38 28 50 27")}`;
  P.bear = `<g ${o}><circle cx="24" cy="27" r="13" fill="#9a6a3f"/><circle cx="76" cy="27" r="13" fill="#9a6a3f"/></g><circle cx="24" cy="27" r="6.4" fill="#e3b98a"/><circle cx="76" cy="27" r="6.4" fill="#e3b98a"/>
    <ellipse cx="50" cy="55" rx="37" ry="33" fill="#9a6a3f" ${o}/><path d="M16 66Q26 86 50 86.4Q74 86 84 66Q72 80 50 80Q28 80 16 66Z" fill="#77502d" opacity=".6"/>
    <ellipse cx="50" cy="67" rx="16" ry="12.4" fill="#ecd0a6" ${o2}/><ellipse cx="50" cy="61.4" rx="6.4" ry="4.6" fill="#2b2350"/><circle cx="48" cy="60" r="1.4" fill="#fff" opacity=".7"/>${line("M50 66V70M43.6 71Q50 76 56.4 71", 2)}
    ${g1taEye(35, 49, 4.2)}${g1taEye(65, 49, 4.2)}${blush(24, 62)}${blush(76, 62)}${hi("M22 44Q30 29 46 25.6")}`;
  P.rabbit = `<g ${o}><path d="M35 46Q20 12 33 4Q47 8 45 44Z" fill="#efe6da"/><path d="M65 46Q80 12 67 4Q53 8 55 44Z" fill="#efe6da"/></g><path d="M36.4 40Q28 18 34 11Q41 17 40.6 40Z" fill="#f9b3c6"/><path d="M63.6 40Q72 18 66 11Q59 17 59.4 40Z" fill="#f9b3c6"/>
    <ellipse cx="50" cy="63" rx="31" ry="27" fill="#f6efe6" ${o}/><path d="M21.6 72Q30 88 50 88.400Q70 88 78.4 72Q68 83 50 83Q32 83 21.6 72Z" fill="#cdbfae" opacity=".7"/>
    ${blush(30, 71, 5.6)}${blush(70, 71, 5.6)}<path d="M45.6 65H54.400L50 70.600Z" fill="#f47fa4" ${o2}/>${line("M50 70.600V74.400M50 74.400Q46 79 42.4 75.600M50 74.400Q54 79 57.6 75.6", 1.9)}
    ${line("M31 66L17 63.400M31.6 70L18.4 73.600M69 66L83 63.400M68.4 70L81.6 73.6", 1.3)}${g1taEye(38, 57, 4.4)}${g1taEye(62, 57, 4.4)}${hi("M28 52Q34 42 46 40", .8)}`;
  P.owl = `<g ${o}><path d="M24 36L18 9L44 23Z" fill="#7a4f2b"/><path d="M76 36L82 9L56 23Z" fill="#7a4f2b"/></g>
    <path d="M50 16Q83 16 85 52Q85 88 50 88Q15 88 15 52Q17 16 50 16Z" fill="#9b6b43" ${o}/><path d="M17.4 62Q22 86 50 86.400Q78 86 82.6 62Q74 80 50 80.600Q26 80 17.4 62Z" fill="#6d4526" opacity=".55"/>
    <path d="M50 60Q64 62 65 74Q62 85 50 86.400Q38 85 35 74Q36 62 50 60Z" fill="#edd5ad"/>${line("M41 70l4 3l4 -3M51 70l4 3l4 -3M46 78l4 3l4 -3", 1.8).replace('stroke="#2b2350"', 'stroke="#9b6b43"')}
    <g ${o2}><circle cx="35" cy="45" r="15.4" fill="#f8ebd2"/><circle cx="65" cy="45" r="15.4" fill="#f8ebd2"/><circle cx="35" cy="45" r="8.6" fill="#ffcb2b"/><circle cx="65" cy="45" r="8.6" fill="#ffcb2b"/><path d="M44.6 53H55.400L50 64Z" fill="#ff9d2e"/></g>
    ${g1taEye(35, 45, 5)}${g1taEye(65, 45, 5)}${hi("M27 27Q36 21 48 20.6")}`;
  P.frog = `<g ${o}><circle cx="29" cy="31" r="15" fill="#6cc24a"/><circle cx="71" cy="31" r="15" fill="#6cc24a"/></g>
    <path d="M50 32Q89 32 91 60Q89 87 50 87Q11 87 9 60Q11 32 50 32Z" fill="#6cc24a" ${o}/><path d="M17 43Q22 34 32 36M83 43Q78 34 68 36" fill="none" stroke="#6cc24a" stroke-width="5"/>
    <path d="M11.6 66Q18 85 50 85.400Q82 85 88.4 66Q78 80 50 80Q22 80 11.6 66Z" fill="#3f8f36" opacity=".5"/><ellipse cx="50" cy="75" rx="22" ry="7" fill="#c8ee9c" opacity=".9"/>
    <g ${o2}><circle cx="29" cy="30" r="9.6" fill="#fff"/><circle cx="71" cy="30" r="9.6" fill="#fff"/></g>${g1taEye(30, 31, 5.4)}${g1taEye(70, 31, 5.4)}
    ${line("M24 61Q50 78 76 61", 2.6)}<circle cx="45" cy="52" r="1.5" fill="#2b2350"/><circle cx="55" cy="52" r="1.5" fill="#2b2350"/>${blush(20, 62, 4.6)}${blush(80, 62, 4.6)}${hi("M36 40Q43 36.6 52 36.4", .5)}`;
  return P;
})();
const g1xPet = name => `<svg class="g1x-pet" viewBox="0 0 100 100" aria-hidden="true">${G1X_PETS[name]}</svg>`;
const G1X_HOUSE = `<svg class="g1x-home" viewBox="0 0 100 108" aria-hidden="true"><ellipse cx="50" cy="104" rx="46" ry="3.6" fill="#2b2350" opacity=".18"/>
  <g ${g1taO(3)}><rect x="67" y="12" width="12" height="24" fill="#c9624a"/><rect x="64.6" y="8" width="16.8" height="6.4" rx="2" fill="#aab1bd"/></g><path d="M68.6 22H77.400M68.6 29H77.400M73 15V22M71 22V29M75 29V34" stroke="#8a3b2a" stroke-width="1.1"/>
  <path d="M14 46H86V98Q86 102 82 102H18Q14 102 14 98Z" style="fill:color-mix(in srgb, var(--c) 24%, #fffdf6)" ${g1taO(4)}/>
  <path d="M16 62H84M16 75H84M16 88H84" style="stroke:var(--c)" stroke-opacity=".3" stroke-width="1.6"/><path d="M76 50H84V98Q84 100 82 100H76Z" fill="#2b2350" opacity=".1"/><path d="M16 50H84V55H16Z" fill="#2b2350" opacity=".14"/>
  <path d="M27 102V71Q27 54 50 54Q73 54 73 71V102Z" fill="#fffdf6" ${g1taO(3)}/><path d="M31.6 102V72Q31.6 58.6 50 58.600Q68.4 58.6 68.4 72V102Z" fill="#4b4378"/><path d="M31.6 102V72Q31.6 58.6 50 58.600Q56 58.6 60 60.400Q40 62 38 76V102Z" fill="#2b2350" opacity=".3"/>
  <path d="M50 5L96.4 45Q99 50 93 50H7Q1 50 3.6 45Z" style="fill:var(--c)" ${g1taO(4)}/><path d="M9 43.600H91L93.4 47.600H6.600Z" fill="#2b2350" opacity=".2"/>
  <path d="M38 30q4 4 8 0q4 4 8 0q4 4 8 0M28 39q4 4 8 0q4 4 8 0q4 4 8 0q4 4 8 0q4 4 8 0" fill="none" stroke="#2b2350" stroke-opacity=".28" stroke-width="1.5" stroke-linecap="round"/><path d="M48 11.600L17 38.4" stroke="#fff" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/>
  <rect x="22" y="99" width="56" height="5.6" rx="2" fill="#c3c8d1" ${g1taO(2.2)}/></svg>`;
function g1Who(ctx, cfg) {
  whoLives(g1xSkin(ctx, { pet: g1xPet, house: G1X_HOUSE }, (tag, clues, street, tray) => {
    const t = el("div", "g1t g1x-who"), notes = el("div", "g1x-notes"), town = el("div", "g1x-town"), play = el("div", "g1x-play");
    t.style.setProperty("--hn", street.children.length);
    notes.append(tag, clues); town.append(street); play.append(town, tray); t.append(notes, play);
    return t;
  }), cfg);
}

/* ================= what goes on the shelves ================= */
const g1ThinkAct = (...a) => A("think", ...a), g1ThinkYoung = (...a) => A("stem", ...a);
const G1_PLAN_ASK = "Plan the whole trip to the building site. Use Repeat to keep the plan short. Then press Run.";
const G1_TPL1 = [(T, U, rep) => [rep(rnd(2, 3), "F"), T, rep(rnd(2, 3), "F")], (T, U, rep) => [rep(2, "F", "F")], (T, U, rep) => [rep(3, "F"), T, rep(2, "F"), U, "F"]];
const G1_TPL2 = [(T, U, rep) => [rep(rnd(2, 3), "F", T, "F", U)], (T, U, rep) => [rep(2, "F", "F", T)], (T, U, rep) => [rep(2, "F", T, "F", U), "F"], (T, U, rep) => [rep(2, "F", "F", T, "F", U)]];
const G1_THINK = {
  1: [
    g1ThinkAct("🤖", "What Is My Rule?", g1Rule, { rules: ["a1", "a2"], opts: ["a1", "a2", "a3"], lo: 1, hi: 9, n: 4 }),
    g1ThinkAct("🧱", "Growing Patterns", g1Grow, { pats: ["row", "tower", "flag"], n: 3 }),
    g1ThinkAct("🔴", "Marble Run", g1Marble, { W: 7, R: 3, min: 2, fixed: 1, n: 3 }),
    g1ThinkAct("🗼", "Tower Test", g1Tower, { k: .22, slack: 1, sets: [{ W: 2, M: 2, S: 3, T: 1 }, { W: 1, M: 2, S: 4, T: 1 }, { W: 2, M: 1, S: 3, T: 2 }], n: 3 }),
    g1ThinkAct("⛵", "Boat Load", g1Boat, { boats: 2, guess: true, max: 10, n: 3 }),
    g1ThinkAct("🚚", "Truck Planner", g1Plan, { size: 5, rocks: 3, maxRep: 4, tpl: G1_TPL1, ask: G1_PLAN_ASK, n: 3 }),
    g1ThinkAct("🛠️", "Fix the Code", g1FixCode, { size: 4, rocks: 2, len: [4, 5], mode: "wrong", n: 3 }),
    g1ThinkAct("🌉", "Bridge Challenge", g1Bridge, { len: 11, extra: 2 }),
    g1ThinkAct("🚰", "Water Pipes", g1Pipes, { lv: [2, 3] }),
    g1ThinkAct("🏠", "Who Lives Where", g1Who, { lv: [1, 1], n: 2 }),
    g1ThinkAct("🛝", "Fair Test", g1Fair, { ask: ["h"], n: 3 }),
    g1ThinkAct("⚙️", "Gear Train", g1Gear, { gap: [2, 3], n: 4 }),
    g1ThinkAct("🔦", "Send a Signal", g1Signal, { kinds: ["light"], words: 3, len: 2, n: 3 }),
    g1ThinkAct("🐢", "Copy Nature", g1Nature, { ...g1NatureQ(1, G1_NATURE.slice(0, 7)), n: 5 })
  ],
  2: [
    g1ThinkAct("🤖", "What Is My Rule?", g1Rule, { rules: ["s1", "s2", "s3", "a3"], opts: ["s1", "s2", "s3", "a3"], lo: 4, hi: 12, n: 4 }),
    g1ThinkAct("🧱", "Growing Patterns", g1Grow, { pats: ["two", "ell", "cup"], n: 3 }),
    g1ThinkAct("🔴", "Marble Run", g1Marble, { W: 7, R: 4, min: 3, fixed: 1, blocks: 2, turn: true, n: 3 }),
    g1ThinkAct("🗼", "Tower Test", g1Tower, { k: .3, sets: [{ W: 2, M: 2, S: 3, T: 2 }, { W: 2, M: 3, S: 2, T: 2 }, { W: 1, M: 3, S: 3, T: 2 }], n: 3 }),
    g1ThinkAct("⛵", "Boat Load", g1Boat, { boats: 3, guess: true, max: 12, n: 3 }),
    g1ThinkAct("🚚", "Truck Planner", g1Plan, { size: 5, rocks: 4, maxRep: 4, tpl: G1_TPL2, ask: G1_PLAN_ASK, n: 3 }),
    g1ThinkAct("🛠️", "Fix the Code", g1FixCode, { size: 5, rocks: 4, len: [5, 6], mode: "missing", n: 3 }),
    g1ThinkAct("🌉", "Bridge Challenge", g1Bridge, { len: 13, extra: 3 }),
    g1ThinkAct("🚰", "Water Pipes", g1Pipes, { lv: [4, 5] }),
    g1ThinkAct("🏠", "Who Lives Where", g1Who, { lv: [2, 2], n: 2 }),
    g1ThinkAct("🛝", "Fair Test", g1Fair, { ask: ["s"], n: 3 }),
    g1ThinkAct("⚙️", "Gear Train", g1Gear, { gap: [4, 5], n: 4 }),
    g1ThinkAct("🥁", "Send a Signal", g1Signal, { kinds: ["light", "sound"], words: 4, len: 3, n: 3 }),
    g1ThinkAct("🐢", "Copy Nature", g1Nature, { ...g1NatureQ(2, G1_NATURE), n: 5 })
  ],
  3: [
    g1ThinkAct("🤖", "What Is My Rule?", g1Rule, { rules: ["d", "d", "a5", "a10", "s3"], opts: ["d", "a5", "a10", "s3"], lo: 3, hi: 10, n: 4 }),
    g1ThinkAct("🧱", "Growing Patterns", g1Grow, { pats: ["two", "ell", "cup", "three", "boot"], ten: true, n: 3 }),
    g1ThinkAct("🔴", "Marble Run", g1Marble, { W: 7, R: 4, jump: true, fixed: 1, blocks: 1, n: 3 }),
    g1ThinkAct("🗼", "Tower Test", g1Tower, { k: .3, goal: "tall", sets: [{ W: 1, M: 2, S: 3, T: 2 }, { W: 2, M: 1, S: 3, T: 2 }, { W: 1, M: 3, S: 2, T: 2 }], n: 2 }),
    g1ThinkAct("⛵", "Boat Load", g1Boat, { design: true, n: 3 }),
    g1ThinkAct("🚚", "Truck Planner", g1Plan, { size: 6, rocks: 4, maxRep: 6, cmds: ["F", "TL", "TR", "IF"], tpl: ["if", "if", G1_TPL2[0]], ask: "Plan the trip. The rock block turns the truck right when a rock is in the way. Use it inside Repeat.", n: 3 }),
    g1ThinkAct("🛠️", "Fix the Code", g1FixCode, { size: 5, rocks: 5, len: [6, 8], mode: "two", n: 3 }),
    g1ThinkAct("🌉", "Bridge Challenge", g1Bridge, { len: 15, extra: 4 }),
    g1ThinkAct("🚰", "Water Pipes", g1Pipes, { lv: [5, 6] }),
    g1ThinkAct("🏠", "Who Lives Where", g1Who, { lv: [3, 4], n: 2 }),
    g1ThinkAct("🛝", "Fair Test", g1Fair, { ask: ["h", "s"], pick: true, n: 4 }),
    g1ThinkAct("⚙️", "Gear Train", g1Gear, { gap: [3, 5], speed: true, n: 4 }),
    g1ThinkAct("🔦", "Send a Signal", g1Signal, { kinds: ["light", "sound"], words: 3, len: 2, design: true, n: 2 }),
    g1ThinkAct("🐢", "Copy Nature", g1Nature, { ...g1NatureQ(3, G1_NATURE), n: 6 })
  ]
};
/* easier settings of the same games for the 5–7 room, where Sprout reads every prompt aloud */
const G1_THINK_YOUNG = {
  5: [
    g1ThinkYoung("🤖", "What Is My Rule?", g1Rule, { rules: ["a1"], opts: ["a1", "a2"], lo: 1, hi: 5, n: 3 }),
    g1ThinkYoung("🧱", "Growing Patterns", g1Grow, { pats: ["row", "tower"], n: 2 }),
    g1ThinkYoung("🔴", "Marble Run", g1Marble, { W: 5, R: 2, min: 1, fixed: 1, n: 3 }),
    g1ThinkYoung("🗼", "Tower Test", g1Tower, { k: .2, slack: 2, sets: [{ W: 2, M: 2, S: 2 }, { W: 1, M: 2, S: 3 }], n: 2 }),
    g1ThinkYoung("⛵", "Boat Load", g1Boat, { boats: 2, deep: 1, max: 5, n: 2 })
  ],
  6: [
    g1ThinkYoung("🤖", "What Is My Rule?", g1Rule, { rules: ["a1", "a2"], opts: ["a1", "a2"], lo: 1, hi: 7, n: 3 }),
    g1ThinkYoung("🧱", "Growing Patterns", g1Grow, { pats: ["row", "tower", "flag"], n: 3 }),
    g1ThinkYoung("🔴", "Marble Run", g1Marble, { W: 5, R: 3, min: 2, fixed: 1, n: 3 }),
    g1ThinkYoung("🗼", "Tower Test", g1Tower, { k: .2, slack: 2, sets: [{ W: 2, M: 2, S: 3 }, { W: 1, M: 2, S: 4 }], n: 3 }),
    g1ThinkYoung("⛵", "Boat Load", g1Boat, { boats: 2, deep: 2, max: 8, n: 3 }),
    g1ThinkYoung("⚙️", "Gear Train", g1Gear, { gap: [2, 2], n: 3 })
  ],
  7: [
    g1ThinkYoung("🤖", "What Is My Rule?", g1Rule, { rules: ["a2", "a3", "s1"], opts: ["a2", "a3", "s1"], lo: 2, hi: 9, n: 4 }),
    g1ThinkYoung("🧱", "Growing Patterns", g1Grow, { pats: ["flag", "two", "ell"], n: 3 }),
    g1ThinkYoung("🔴", "Marble Run", g1Marble, { W: 7, R: 3, min: 2, fixed: 1, n: 3 }),
    g1ThinkYoung("🗼", "Tower Test", g1Tower, { k: .22, slack: 2, sets: [{ W: 2, M: 2, S: 3, T: 1 }, { W: 1, M: 2, S: 4, T: 1 }], n: 3 }),
    g1ThinkYoung("⛵", "Boat Load", g1Boat, { boats: 2, guess: true, max: 9, n: 3 }),
    g1ThinkYoung("⚙️", "Gear Train", g1Gear, { gap: [2, 3], n: 4 })
  ]
};

/* for the test page: every drawn picture by name */
const g1taMisc = n => n === "rock" ? g1RockIcon : n === "site" ? G1TA_SITE : n.startsWith("ramp") ? g1taRampPic(+n[4]) : n.startsWith("floor") ? g1taFloorPic(+n[5]) : n === "lamp" ? G1_LAMP : n === "drum" ? G1_DRUM : G1_MACHINE;
const g1taDbg = { keys: k => k === "wall" ? Object.keys(G1TA_WALL) : k === "misc" ? ["rock", "site", "ramp1", "ramp2", "ramp3", "floor0", "floor1", "floor2", "lamp", "drum", "machine"] : Object.keys(G1TA_PIC), svg: (k, n) => k === "wall" ? G1TA_WALL[n] : k === "misc" ? g1taMisc(n) : G1TA_PIC[n] };

/* the 5–7 room's Gears and Bridge Builder use these drawings too */
Object.assign(window, { g1Bridge, g1GearSvg, g1Turn, G1TA_DEFS });
return [G1_THINK, G1_THINK_YOUNG];
})();
