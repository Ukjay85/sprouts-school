"use strict";
/* The piano, on the Music shelf in every room. It uses the sounds and drawings in music.js.
   2–4: Animal Piano, Piano Songs, Piano Lesson. 5–6: Piano Songs, Piano Lesson, Piano Echo.
   7–8: Piano Songs (reading music), Piano Lesson, Play by Ear, Chord Builder.
   Keys are counted in half steps from middle C: C is 0, C sharp is 1, D is 2, up to high E at 16. */

/* ================= the keys ================= */
const PN_DI = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6], PN_BLACK = [1, 3, 6, 8, 10];
const pnBlack = s => PN_BLACK.includes(s % 12), pnDi = s => (s / 12 | 0) * 7 + PN_DI[s % 12], pnCol = s => MU_COL[pnDi(s) % 7];
const PN_SHARP = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"], PN_FLAT = { 1: "D♭", 3: "E♭", 6: "G♭", 8: "A♭", 10: "B♭" };
const pnLetter = (s, flat) => flat && PN_FLAT[s % 12] || PN_SHARP[s % 12];
const PN_PC = { a: 0, w: 1, s: 2, e: 3, d: 4, f: 5, t: 6, g: 7, y: 8, h: 9, u: 10, j: 11, k: 12, o: 13, l: 14, p: 15 };

/* things that sit on top of the piano */
const PN_POT = `<svg class="pnpot" viewBox="0 0 90 100" aria-hidden="true"><g ${muO(4)}><path d="M45 62Q40 40 45 24M45 58Q26 48 22 34M45 58Q64 48 69 36" fill="none" stroke="#2f7d3a" stroke-width="5"/><path d="M45 54Q26 58 20 46Q36 40 45 54ZM45 50Q62 56 70 48Q56 40 45 50Z" fill="#5fb350"/><path d="M24 62H66L60 97H30Z" fill="#3f8fe8"/><rect x="20" y="58" width="50" height="11" rx="4" fill="#8fd0ff"/></g>${[[45, 20, "#f77fb0"], [21, 31, "#ffd21f"], [70, 32, "#ff8c32"]].map(([x, y, c]) => `<g ${muO(3)}>${range(0, 4).map(i => `<circle cx="${(x + Math.cos(i * 1.257 - 1.57) * 9).toFixed(1)}" cy="${(y + Math.sin(i * 1.257 - 1.57) * 9).toFixed(1)}" r="6.500" fill="${c}"/>`).join("")}<circle cx="${x}" cy="${y}" r="5" fill="#fff6d8"/></g>`).join("")}<path d="M33 74L36 90" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5"/></svg>`;
const PN_TICK = `<svg class="pntick" viewBox="0 0 70 100" aria-hidden="true">${MU_DEFS}<g ${muO(4)}><path d="M24 8H46L62 88H8Z" fill="url(#muVi)"/><path d="M28 18H42L50 68H20Z" fill="#fff6e0"/><rect x="4" y="84" width="62" height="13" rx="5" fill="#8a4a20"/></g><path d="M35 26V60M30 34H40M30 44H40M30 54H40" stroke="#b9b2cc" stroke-width="2.500" stroke-linecap="round"/><g class="pnarm"><path d="M35 74V14" ${muO(4)}/><path d="M28 28H42L39 40H31Z" fill="#ffc93a" ${muO(3)}/></g><circle cx="35" cy="75" r="5" fill="#ffc93a" ${muO(3)}/></svg>`;

/* A whole piano: the lid, a panel for the lesson or the music, and keys that really play.
   opts: hi = last key; label(key) = what is written on it; press(key) = what to do; slide = a finger may slide along. */
function pnPiano(ctx, { hi = 12, label = () => "", press, slide = false, cls = "", base = 0, mid = 0 }) {
  muWarm(base, base + hi);
  const box = el("div", "pn " + cls), lid = el("div", "pnlid", PN_POT + PN_TICK), panel = el("div", "pnpanel"), kb = el("div", "pnkeys"), keys = {}, whites = range(0, hi).filter(s => !pnBlack(s)), n = whites.length;
  kb.style.setProperty("--n", n); box.style.setProperty("--n", n);
  range(0, hi).forEach(s => {
    const black = pnBlack(s), b = btn("pnkey" + (black ? " bl" : ""), `<b>${label(s)}</b>`, null, pnLetter(s).replace("♯", " sharp") + (s > 11 ? " high" : ""));
    b.style.setProperty("--k", black ? "#ffd21f" : pnCol(s)); b.dataset.s = s;
    if (black) b.style.left = pnDi(s) * 100 / n + 100 / n + "%"; else b.classList.add("wh");
    b.addEventListener("keydown", e => { if (!e.repeat && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); hit(s); } });
    kb.append(b); keys[s] = b;
  });
  const x = s => (pnBlack(s) ? pnDi(s) + 1 : pnDi(s) + .5) * 100 / n;
  const show = (s, v = 1, len = .6) => { muPlay("piano", muHz(s + base), 0, v, len); const k = keys[s]; muBump(k); clearTimeout(k.off); k.off = ctx.later(() => k.classList.remove("mugo"), 300); };
  function hit(s) { if (press(s) !== false) show(s); }
  const at = e => { const k = document.elementFromPoint(e.clientX, e.clientY), b = k && k.closest(".pnkey"); return b && kb.contains(b) ? +b.dataset.s : -1; }, down = new Map();
  kb.addEventListener("pointerdown", e => { const s = at(e); if (s < 0) return; e.preventDefault(); down.set(e.pointerId, s); hit(s); });
  kb.addEventListener("pointermove", e => { if (!slide || !down.has(e.pointerId)) return; const s = at(e); if (s >= 0 && s !== down.get(e.pointerId)) { down.set(e.pointerId, s); hit(s); } });
  /* a computer's own keys play too: A S D F G H J K are the white ones */
  const type = e => { const s = PN_PC[e.key.toLowerCase()] + mid; if (isNaN(s) || s > hi || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; hit(s); }, up = e => down.delete(e.pointerId);
  addEventListener("keydown", type); ["pointerup", "pointercancel"].forEach(t => addEventListener(t, up));
  ctx.onExit(() => { removeEventListener("keydown", type); ["pointerup", "pointercancel"].forEach(t => removeEventListener(t, up)); muStop(); });
  box.append(lid, panel, kb);
  return {
    box, panel, keys, show, x, n,
    glow(list) { Object.entries(keys).forEach(([s, b]) => b.classList.toggle("glow", list.includes(+s))); },
    no(s) { const b = keys[s]; b.classList.add("no"); ctx.later(() => b.classList.remove("no"), 450); },
    /* a little colored note floats up from the key that was played */
    float(s) {
      const f = el("span", "pnfloat", `<svg viewBox="0 0 40 50" aria-hidden="true"><path d="M17 40V8Q28 10 33 20" fill="none" ${muO(9)}/><path d="M17 40V8Q28 10 33 20" fill="none" stroke="${pnCol(s)}" stroke-width="4" stroke-linecap="round"/><ellipse cx="11" cy="40" rx="8" ry="6.500" fill="${pnCol(s)}" ${muO(3)}/></svg>`);
      f.style.left = x(s) + "%"; panel.append(f); ctx.later(() => f.remove(), 1100);
    }
  };
}
const pnChip = (s, on, text = pnLetter(s)) => `<span class="pnchip${on ? " on" : ""}" style="--k:${pnBlack(s) ? "#6b5bd0" : pnCol(s)}">${text}</span>`;

/* a meadow behind the animals and the songs for little ones; the sun has seven beams */
const pnMeadow = () => `<svg class="pnmeadow" viewBox="0 0 800 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect y="-400" width="800" height="640" fill="#a5defb"/>${g1Cloud(190, 92, .8)}${g1Cloud(440, 84, .65)}
  <path d="M0 150Q130 86 280 140T560 128T800 144V240H0Z" fill="#b5e08f"/><path d="M0 172Q200 132 420 164T800 158V240H0Z" fill="#7cc95f"/>${g1Tree(56, 172, .5, "apple")}${g1Tree(600, 164, .44, "b")}<path d="M0 206Q220 190 420 202T800 196V240H0Z" fill="#62b64c"/>${[[110, 228, "#f77fb0"], [250, 220, "#ffd21f"], [395, 230, "#fff"], [540, 219, "#f77fb0"], [712, 226, "#ffd21f"]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="6" fill="${c}" ${muO(2.5)}/>`).join("")}</svg><svg class="pnsun" viewBox="0 0 100 100" aria-hidden="true"><g stroke="#ffb81f" stroke-width="8" stroke-linecap="round">${range(0, 6).map(i => { const a = i * 2 * Math.PI / 7 - Math.PI / 2; return `<path d="M${(50 + Math.cos(a) * 34).toFixed(1)} ${(50 + Math.sin(a) * 34).toFixed(1)}L${(50 + Math.cos(a) * 44).toFixed(1)} ${(50 + Math.sin(a) * 44).toFixed(1)}"/>`; }).join("")}</g><circle cx="50" cy="50" r="24" fill="#ffd21f" ${muO(4)}/></svg>`;

/* ================= the songs ================= */
/* a letter is a key (small letters are the high ones, # is a sharp, b is a flat); the number is how many beats */
const pnTune = t => t.trim().split(/\s+/).map(w => { const m = /^([A-Ga-g])([#_]?)([\d.]*)$/.exec(w), s = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1].toUpperCase()] + (m[1] > "Z" ? 12 : 0) + (m[2] === "#" ? 1 : m[2] ? -1 : 0); return { s, d: +m[3] || 1, flat: m[2] === "_" }; });
const PN_PIC = {
  bun: () => `<svg viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="86" rx="38" ry="6" fill="${MU_INK}" opacity=".16"/><g ${muO(4)}><path d="M12 62Q10 26 50 24Q90 26 88 62Q86 82 50 82Q14 82 12 62Z" fill="#d98a3d"/><path d="M14 56Q16 30 50 28Q84 30 86 56Q70 64 50 63Q30 64 14 56Z" fill="#f0b060" stroke="none"/></g><path d="M50 26V80M14 54Q50 66 86 54" stroke="#fff6e0" stroke-width="9" stroke-linecap="round" fill="none"/>${muShine("M24 44Q28 35 38 33", 5)}<g fill="none" stroke="#b9c3d6" stroke-width="4" stroke-linecap="round"><path d="M34 16Q29 10 34 4M52 15Q47 9 52 3M69 16Q64 10 69 4"/></g></svg>`,
  boat: () => `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M4 70Q16 62 28 70T52 70T76 70T98 70V94H4Z" fill="#5db9ee"/><g ${muO(4)}><path d="M12 50H88Q84 78 66 78H34Q16 78 12 50Z" fill="#e8433f"/><path d="M14 58H86" stroke="#fff" stroke-width="5"/><path d="M36 50V44H64V50" fill="#c98f4e"/><path d="M26 30L58 72" stroke-width="9"/><path d="M26 30L58 72" stroke="#e2a55c" stroke-width="4"/><path d="M54 66L70 86L62 92L48 74Z" fill="#e2a55c"/></g><path d="M4 82Q16 74 28 82T52 82T76 82T98 82" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/></svg>`,
  bridge: () => `<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="2" y="66" width="96" height="28" rx="8" fill="#5db9ee"/><g ${muO(3.5)}><path d="M20 90V28L29 16L38 28V90ZM62 90V28L71 16L80 28V90Z" fill="#c9b79a"/><path d="M2 56H98V66H2Z" fill="#8d9bb5"/><path d="M4 56Q14 50 20 34M38 34Q50 62 62 34M80 34Q88 50 96 56" fill="none" stroke="#3f8fe8" stroke-width="5"/><path d="M25 38H33V48H25ZM67 38H75V48H67Z" fill="#bfe6fb"/></g><path d="M8 80H24M44 84H60M76 78H92" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/></svg>`,
  barn: () => `<svg viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="90" rx="44" ry="6" fill="${MU_INK}" opacity=".16"/><g ${muO(4)}><path d="M12 90V46L26 22L50 10L74 22L88 46V90Z" fill="#d8433b"/><path d="M8 48L24 20L50 6L76 20L92 48" fill="none" stroke="#fff6e0" stroke-width="7"/><path d="M8 48L24 20L50 6L76 20L92 48" fill="none" stroke-width="2"/><rect x="32" y="54" width="36" height="36" fill="#a82d28"/><path d="M32 54L68 90M68 54L32 90" stroke="#fff6e0" stroke-width="5"/><rect x="40" y="26" width="20" height="17" rx="3" fill="#ffd21f"/></g></svg>`,
  sheet: () => `<svg viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="92" rx="34" ry="5" fill="${MU_INK}" opacity=".16"/><g ${muO(4)}><path d="M18 8H70L84 22V90H18Z" fill="#fffdf6"/><path d="M70 8V22H84" fill="#e6dcc4"/></g><path d="${[34, 41, 48, 62, 69, 76].map(y => `M26 ${y}H76`).join("")}" stroke="#b9b2cc" stroke-width="2.500"/><g fill="#8d5bd0" ${muO(2.5)}><ellipse cx="36" cy="48" rx="5.500" ry="4.200"/><ellipse cx="54" cy="42" rx="5.500" ry="4.200"/><ellipse cx="42" cy="75" rx="5.500" ry="4.200"/><ellipse cx="62" cy="68" rx="5.500" ry="4.200"/><path d="M41 47V28L59 23V41M47 74V56M67 67V50" fill="none"/></g></svg>`,
  ladder: () => `<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="3" y="3" width="94" height="94" rx="18" fill="#a5defb"/><path d="M3 78Q30 66 56 76T97 72V80Q97 97 80 97H20Q3 97 3 80Z" fill="#7cc95f"/>${g1Cloud(28, 28, .42)}${g1Cloud(76, 20, .36)}<g ${muO(9)}><path d="M36 92L44 8M66 92L58 8M38 78H64.500M39.500 63H63M41 48H61.500M42.300 34H60M43.500 21H58.800" stroke-linecap="round"/></g><g stroke="#e2a55c" stroke-width="4.500" stroke-linecap="round"><path d="M38 78H64.500M39.500 63H63M41 48H61.500M42.300 34H60M43.500 21H58.800"/><path d="M36 92L44 8M66 92L58 8" stroke="#c98f4e"/></g><g transform="translate(18 88)"><path d="M0 4V-8" stroke="#2f7d3a" stroke-width="3" stroke-linecap="round"/><circle cy="-11" r="5" fill="#f77fb0" ${muO(2.5)}/></g><g transform="translate(83 88)"><path d="M0 4V-8" stroke="#2f7d3a" stroke-width="3" stroke-linecap="round"/><circle cy="-11" r="5" fill="#ffd21f" ${muO(2.5)}/></g></svg>`,
  heart: () => `<svg viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="93" rx="28" ry="5" fill="${MU_INK}" opacity=".16"/><path d="M50 88Q8 58 10 34Q12 12 32 12Q44 12 50 25Q56 12 68 12Q88 12 90 34Q92 58 50 88Z" fill="#e8433f" ${muO(5)}/><path d="M50 83Q86 58 85 34Q84 24 77 20Q82 52 40 75Z" fill="#c42f35" opacity=".6"/>${muShine("M20 38Q20 24 31 21", 7)}</svg>`,
  train: () => `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M2 90H98" stroke="#8a5a2b" stroke-width="5" stroke-linecap="round"/><path d="M10 95V88M26 95V88M42 95V88M58 95V88M74 95V88M90 95V88" stroke="#8a5a2b" stroke-width="5"/><g fill="#fff" ${muO(3)}><circle cx="58" cy="10" r="7"/><circle cx="71" cy="16" r="9"/></g><g ${muO(4)}><path d="M72 46V28H67L65 22H87L85 28H80V46Z" fill="#4a5568"/><rect x="32" y="42" width="56" height="28" rx="10" fill="#2f7fe0"/><path d="M44 42Q44 32 51 32T58 42Z" fill="#ffcb2b"/><path d="M6 22H40V72H6Z" fill="#e8433f"/><path d="M2 14H44V23H2Z" fill="#b92f34"/><rect x="13" y="31" width="19" height="17" rx="3" fill="#bfe6fb"/><path d="M4 68H90V78H4Z" fill="#4a5568"/><path d="M88 70L98 86H84V74Z" fill="#ffcb2b"/><circle cx="88" cy="54" r="5" fill="#fff3b0"/></g><path d="M62 43V69M74 43V69" stroke="#ffcb2b" stroke-width="4"/>${muShine("M44 49H56", 4)}<g ${muO(4)}><circle cx="20" cy="79" r="11" fill="#ffcb2b"/><circle cx="48" cy="81" r="9" fill="#ffcb2b"/><circle cx="71" cy="81" r="9" fill="#ffcb2b"/></g><path d="M20 79L48 81H71" stroke="${MU_INK}" stroke-width="4" stroke-linecap="round"/></svg>`,
  /* seven beams, like every sun in the app */
  sun: () => `<svg viewBox="0 0 100 100" aria-hidden="true"><g ${muO(4)}>${range(0, 6).map(i => `<path d="M43 27L50 5L57 27Z" transform="rotate(${(i * 360 / 7).toFixed(1)} 50 50)" fill="#ff9d2e"/>`).join("")}<circle cx="50" cy="50" r="25" fill="#ffd21f"/></g><path d="M69 38A23 23 0 0 1 36 69A25 25 0 0 0 69 38Z" fill="#ffb01f" opacity=".75"/>${muShine("M33 48Q34 36 45 32", 5)}</svg>`,
  basket: () => `<svg viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="92" rx="38" ry="5" fill="${MU_INK}" opacity=".16"/><path d="M18 50Q18 8 50 8T82 50" ${muO(11)}/><path d="M18 50Q18 8 50 8T82 50" fill="none" stroke="#e2a55c" stroke-width="5"/><g ${muO(3.5)}><circle cx="32" cy="44" r="14" fill="#e8433f"/><circle cx="68" cy="44" r="14" fill="#ff9d2e"/><circle cx="50" cy="38" r="14" fill="#b5d84a"/><path d="M50 25Q51 17 59 17Q58 25 50 25Z" fill="#4fae58"/><path d="M8 50H92L82 86Q81 90 76 90H24Q19 90 18 86Z" fill="#d9964a"/><path d="M5 46H95V56H5Z" fill="#e8b06a"/></g><path d="M14 66H86M17 78H83M30 57L34 89M50 57V89M70 57L66 89" stroke="#9c6229" stroke-width="3" fill="none"/>${muShine("M43 35Q44 30 48 29", 4)}</svg>`,
  window: () => `<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="3" y="3" width="94" height="94" rx="16" fill="#f7cfae"/><path d="M3 78H97V81Q97 97 81 97H19Q3 97 3 81Z" fill="#c98f4e"/><path d="M24 58L66 58L92 92H40Z" fill="#ffe98a" opacity=".85"/><g ${muO(4)}><rect x="22" y="12" width="48" height="46" rx="4" fill="#a5defb"/><path d="M24 47Q36 40 47 46T68 43V56H24Z" fill="#7cc95f" stroke="none"/><path d="M46 12V58M22 34H70" stroke="#fffdf6" stroke-width="6"/><rect x="22" y="12" width="48" height="46" rx="4" fill="none"/><path d="M17 58H75V65H17Z" fill="#fffdf6"/><path d="M14 8H33Q34 34 16 48ZM78 8H59Q58 34 76 48Z" fill="#f2685f"/><path d="M10 9H82" stroke-width="6" stroke-linecap="round"/></g><g transform="translate(84 80)"><path d="M0 0V-20M0 -6Q-9 -8 -9 -15M0 -8Q8 -9 8 -16" stroke="#2f7d3a" stroke-width="3.500" fill="none" stroke-linecap="round"/><circle cy="-23" r="6" fill="#ffd21f" ${muO(2.5)}/><path d="M-9 -2H9L7 11H-7Z" fill="#2f7fe0" ${muO(3)}/></g></svg>`,
  parade: () => muArt("drum"), bells: () => muArt("bell")
};
const PN_SONGS = {
  buns: ["Hot Cross Buns", "bun", "E D C2 E D C2 C.5 C.5 C.5 C.5 D.5 D.5 D.5 D.5 E D C2"],
  mary: ["Mary Had a Little Lamb", "sheep", "E D C D E E E2 D D D2 E G G2 E D C D E E E E D D E D C4", 13],
  star: ["Twinkle, Twinkle", "star", "C C G G A A G2 F F E E D D C2 G G F F E E D2 G G F F E E D2 C C G G A A G2 F F E E D D C2", 14],
  boat: ["Row Your Boat", "boat", "C1.5 C1.5 C D.5 E1.5 E D.5 E F.5 G3 c.5 c.5 c.5 G.5 G.5 G.5 E.5 E.5 E.5 C.5 C.5 C.5 G F.5 E D.5 C3"],
  farm: ["Old MacDonald", "barn", "F F F C D D C2 A A G G F3 C F F F C D D C2 A A G G F3", 13],
  bridge: ["London Bridge", "bridge", "G A G F E F G2 D E F2 E F G2 G A G F E F G2 D2 G2 E C3", 13],
  john: ["Are You Sleeping?", "bells", "C D E C C D E C E F G2 E F G2 G.5 A.5 G.5 F.5 E C G.5 A.5 G.5 F.5 E C C G C2 C G C2", 14],
  man: ["This Old Man", "puppy", "G E G2 G E G2 A G F E D E F2 E.5 F.5 G C.5 C.5 C C.5 D.5 E.5 F.5 G2 G D D F E D C2", 13],
  ode: ["Song of Joy", "sunflower", "E E F G G F E D C C D E E1.5 D.5 D2 E E F G G F E D C C D E D1.5 C.5 C2", 15],
  odeD: ["Song of Joy", "sunflower", "F# F# G A A G F# E D D E F# F#1.5 E.5 E2 F# F# G A A G F# E D D E F# E1.5 D.5 D2"],
  yankee: ["Yankee Doodle", "parade", "F F G A F A G2 F F G A F2 E2 F F G A B_ A G F E C D E F2 F2"],
  dance: ["Can-Can", "shoes", "C2 D.5 F.5 E.5 D.5 G G G.5 A.5 E.5 F.5 D D D.5 F.5 E.5 D.5 C.5 c.5 B.5 A.5 G.5 F.5 E.5 D.5 C2"],
  elise: ["For Elise", "sheet", "e.5 d#.5 e.5 d#.5 e.5 B.5 d.5 c.5 A1.5 C.5 E.5 A.5 B1.5 E.5 G#.5 B.5 c1.5 E.5 e.5 d#.5 e.5 d#.5 e.5 B.5 d.5 c.5 A2"],
  /* old songs whose tunes belong to everyone (first printed between 1855 and 1900, or older) */
  jacob: ["Jacob's Ladder", "ladder", "E.5 E1.5 E.5 E1.5 G.5 G1.5 G.5 E1.5 D.5 D1.5 D.5 D1.5 F.5 A1.5 A.5 G1.5 c.5 c1.5 c.5 c1.5 c.5 c1.5 A.5 G1.5 G.5 E1.5 F.5 D1.5 C3", 16],
  love: ["Oh, How I Love Jesus", "heart", "C.5 E E.5 E.5 D.5 E.5 C C.5 C C.5 D D.5 D.5 C.5 D.5 E1.5 G F.5 E E.5 E.5 D.5 E.5 C C.5 C C.5 D.5 E.5 F.5 E D.5 C3", 16],
  loveG: ["Oh, How I Love Jesus", "heart", "B1.5 B.5 A.5 B.5 G1.5 G D.5 A1.5 A.5 G.5 A.5 B1.5 d c.5 B1.5 B.5 A.5 B.5 G1.5 G G.5 A.5 B.5 c.5 B A.5 G3"],
  train: ["The Gospel Train", "train", "B.5 G1.5 E3 G G G G.5 G1.5 D3 G G G B.5 G1.5 E3 G G G2 G.5 A.5 B B A.5 A.5 A G2"],
  count: ["Count Your Blessings", "basket", "G1.5 G.5 c.5 G.5 G.5 E.5 F F F2 F1.5 F.5 B.5 A.5 G.5 F.5 E F G2 c1.5 c.5 B.5 A.5 B.5 B.5 A A G2 c.5 c.5 B.5 c.5 B.5 A.5 G.5 F.5 E D C2"],
  sunny: ["Sunshine in My Soul", "sun", "F.75 G.25 A C D.75 E.25 F.75 G.25 A3 A.75 B_.25 A G C G F3 c.75 B_.25 A A B_1.5 A.5 A.5 G.5 F.5 D.5 C F.5 G.5 A.5 A1.5 G G F3"],
  beam: ["Jesus Wants Me for a Sunbeam", "window", "C.5 F1.5 A c.5 c1.5 E1.5 c.5 B_.5 G.5 E.5 G.5 B_.5 d1.5 c C.5 F1.5 A c.5 c1.5 E1.5 c.5 E.5 G.5 B_.5 A.5 G.5 F3"]
};
const pnPic = k => PN_PIC[k] ? PN_PIC[k]() : k === "sunflower" ? `<svg viewBox="-55 -132 110 138" aria-hidden="true">${tzSunflowerPic()}</svg>` : g1SciPic(k);
/* the sunflower is drawn in trail.js, which loads after this file */
const tzSunflowerPic = () => tzSunflower;

/* which songs each level can pick, how the music is shown, and how much help the keys give */
const PN_LEVEL = {
  2: { songs: ["buns", "mary"], view: "pic", hi: 7, short: true }, 3: { songs: ["mary", "buns", "star", "john"], view: "pic", hi: 9, short: true }, 4: { songs: ["star", "bridge", "farm", "man", "jacob", "love"], view: "pic", hi: 12, short: true },
  5: { songs: ["buns", "mary", "star", "bridge", "love", "jacob"], view: "fall", hi: 12, names: "all", help: 0 }, 6: { songs: ["star", "farm", "boat", "man", "train", "jacob"], view: "fall", hi: 12, names: "all", help: 5000 }, 7: { songs: ["boat", "john", "ode", "bridge", "count", "sunny"], view: "fall", hi: 12, names: "c", help: 6000 },
  8: { songs: ["mary", "star", "ode", "john", "jacob", "loveG"], view: "staff", hi: 12, names: "all", abc: true, help: 7000 }, 9: { songs: ["odeD", "yankee", "man", "boat", "train", "count"], view: "staff", hi: 12, names: "c", help: 8000 }, 10: { songs: ["yankee", "dance", "elise", "odeD", "beam", "sunny"], view: "staff", names: "c", hi: 16, help: 9000 }
};
/* one note on the five lines, with its stem, flag, dot, and sharp or flat */
function pnNote(x, { s, d, flat }, col) {
  const i = pnDi(s) + (flat ? 1 : 0), y = muY(i), up = i < 6, sx = up ? x + 10 : x - 10, open = d >= 2, acc = pnBlack(s);
  return `${i === 0 ? `<path d="M${x - 19} 100H${x + 19}" stroke="${MU_INK}" stroke-width="3.500" stroke-linecap="round"/>` : ""}${d < 4 ? `<path d="M${sx} ${up ? y - 2 : y + 2}V${up ? y - 52 : y + 52}" stroke="${col}" stroke-width="4" stroke-linecap="round"/>` : ""}
    ${d < 1 ? `<path d="M${sx} ${up ? y - 52 : y + 52}q4 ${up ? 14 : -14} 14 ${up ? 20 : -20}" fill="none" stroke="${col}" stroke-width="5" stroke-linecap="round"/>` : ""}<ellipse cx="${x}" cy="${y}" rx="${open ? 11 : 12.5}" ry="${open ? 7.5 : 9}" transform="rotate(-20 ${x} ${y})" fill="${open ? "#fffdf6" : col}" stroke="${col}" stroke-width="${open ? 4.5 : 0}"/>${d === .25 ? `<path d="M${sx} ${up ? y - 40 : y + 40}q4 ${up ? 14 : -14} 14 ${up ? 20 : -20}" fill="none" stroke="${col}" stroke-width="5" stroke-linecap="round"/>` : ""}${[.75, 1.5, 3].includes(d) ? `<circle cx="${x + 20}" cy="${y - 5}" r="3.500" fill="${col}"/>` : ""}
    ${acc ? flat ? `<path d="M${x - 27} ${y - 26}V${y + 7}Q${x - 14} ${y - 2} ${x - 17} ${y - 8}Q${x - 21} ${y - 11} ${x - 27} ${y - 4}" fill="none" stroke="${col}" stroke-width="3.500" stroke-linejoin="round" stroke-linecap="round"/>` : `<path d="M${x - 27} ${y - 13}V${y + 15}M${x - 20} ${y - 15}V${y + 13}M${x - 32} ${y - 3}L${x - 15} ${y - 8}M${x - 32} ${y + 8}L${x - 15} ${y + 3}" stroke="${col}" stroke-width="3.200" stroke-linecap="round"/>` : ""}`;
}
function pianoSong(ctx) {
  const L = PN_LEVEL[ctx.age], young = ctx.age < 5;
  function choose() {
    ctx.pips(0, 0); const g = el("div", "pnsongs" + (L.songs.length > 4 ? " six" : ""));
    L.songs.forEach(k => { const [t, pic] = PN_SONGS[k], b = btn("pncard", `<span class="pnpic">${pnPic(pic)}</span><span class="nm">${t}</span>`, () => { sfx.pop(); play(k); }, t); g.append(b); });
    ctx.stage.replaceChildren(...muNo(), g); ctx.prompt("Pick a song to play on the piano!");
  }
  function play(key) {
    const [title, pic, text, cut] = PN_SONGS[key], T = pnTune(text).slice(0, L.short && cut || 99), view = L.view; let at = 0, miss = 0, bad = 0, idle = 0, over = false, page = -1;
    const P = pnPiano(ctx, { hi: Math.max(L.hi, ...T.map(n => n.s)), cls: "v-" + view, label: s => pnBlack(s) ? "" : L.names === "all" || L.names === "c" && s % 12 === 0 ? pnLetter(s) : young ? " " : "", press });
    let track, dots, art;
    if (view === "pic") {
      art = el("div", "pnart", pnPic(pic)); dots = el("div", "pndots", T.map(n => `<i style="--k:${pnCol(n.s)};--w:${Math.min(2, Math.max(.8, n.d))}"></i>`).join("")); P.panel.innerHTML = pnMeadow(); P.panel.append(art, dots);
    } else if (view === "fall") {
      /* notes come down onto their keys, and wait there until they are played */
      track = el("div", "pntrack"); let b = 0;
      T.forEach(n => { const e = el("span", "pnbar" + (pnBlack(n.s) ? " bl" : ""), `<b>${pnLetter(n.s, n.flat)}</b>`); e.style.cssText = `left:${P.x(n.s)}%;--k:${pnCol(n.s)};--b:${b};--d:${n.d}`; track.append(e); n.at = b; b += Math.max(1, n.d); });
      const lanes = el("div", "pnlanes", range(1, P.n - 1).map(i => `<i style="left:${i * 100 / P.n}%"></i>`).join("")); P.panel.append(lanes, track);
    }
    const per = innerWidth < 600 ? 5 : 8;
    function draw() {
      if (view === "pic") [...dots.children].forEach((d, i) => { d.classList.toggle("on", i < at); d.classList.toggle("now", i === at); });
      else if (view === "fall") { [...track.children].forEach((e, i) => { e.classList.toggle("gone", i < at); e.classList.toggle("now", i === at); }); track.style.setProperty("--at", at < T.length ? T[at].at : T[T.length - 1].at + 4); }
      else {
        const from = Math.min(Math.floor(at / per), Math.floor((T.length - 1) / per)) * per, some = T.slice(from, from + per), W = 90 + per * 66, x = i => 122 + i * 66;
        P.panel.innerHTML = `<svg class="pnstaff${from !== page ? " turn" : ""}" viewBox="0 -44 ${W} 186" role="img" aria-label="Music for ${title}"><path d="${range(0, 4).map(i => `M8 ${i * 20}H${W - 8}`).join("")}" stroke="#8a82a8" stroke-width="3" stroke-linecap="round"/><path d="M8 0V80M${W - 8} 0V80" stroke="${MU_INK}" stroke-width="4" stroke-linecap="round"/><g transform="translate(14 0)">${MU_CLEF}</g>
          ${from + per > at && at < T.length ? `<rect x="${x(at - from) - 30}" y="-40" width="60" height="178" rx="16" fill="#ffd21f" opacity=".34"/>` : ""}${some.map((n, i) => pnNote(x(i), n, from + i < at ? "#2f9a43" : MU_INK)).join("")}${some.map((n, i) => L.abc || from + i < at ? `<text class="muabc on" x="${x(i)}" y="136" style="fill:${from + i < at ? "#2f9a43" : MU_INK}">${pnLetter(n.s, n.flat)}</text>` : "").join("")}</svg>`;
        page = from;
      }
      ctx.pips(Math.floor(at * 6 / T.length), 6);
    }
    function wait() { clearTimeout(idle); P.glow([]); if (over) return; if (young || !L.help) return P.glow([T[at].s]); idle = ctx.later(() => P.glow([T[at].s]), L.help); }
    function press(s) {
      if (over) return false;
      if (s !== T[at].s) { bad++; miss++; P.no(s); if (miss >= 2) P.glow([T[at].s]); return; }
      miss = 0; at++; P.float(s); if (art) muBump(art); draw();
      if (view === "staff") P.float(s);
      if (at < T.length) return wait();
      over = true; wait(); ctx.stars(bad < 3 ? 3 : bad < 9 ? 2 : 1); ctx.later(finish, 700);
    }
    /* then Sprout plays it back, at the right speed */
    function finish() {
      sfx.good(); burst(P.panel); const line = "You played the whole song! Now listen to it."; say(line); let t = store.voice ? 3300 : 700, beats = 0; const B = 340;
      for (const n of T) { if (beats >= 16) break; ctx.later(() => { P.show(n.s, 1, n.d * B / 1000); P.float(n.s); if (art) muBump(art); }, t); t += n.d * B; beats += n.d; }
      ctx.later(() => ctx.done(), t + 900);
    }
    draw(); wait(); ctx.stage.replaceChildren(...muNo(), P.box);
    ctx.prompt(young ? "Tap the glowing key to play the song!" : view === "fall" ? "Play each note when it lands on its key. It will wait for you!" : "Read the music. Play the note in the yellow box. It will wait for you!");
  }
  choose();
}

/* ================= Animal Piano (2–4) ================= */
const PN_ZOO = ["bear", "cow", "sheep", "puppy", "cat", "rabbit", "duck", "bird"];
function animalPiano(ctx, cfg) {
  let run = 0, on = false, naming = 0, tune = 0;
  const P = pnPiano(ctx, { hi: cfg.hi, slide: true, cls: "zoo", label: s => pnBlack(s) ? "" : " ", press: s => { if (on) stop(); go(s); clearTimeout(naming); if (!pnBlack(s)) naming = ctx.later(() => say(muCap(PN_ZOO[pnDi(s)]) + "."), 1700); } });
  P.panel.innerHTML = pnMeadow();
  /* big animals make the low sounds, small ones the high sounds */
  const pets = PN_ZOO.slice(0, P.n).map((k, i) => { const p = el("span", "pnpet", g1SciPic(k)); p.style.cssText = `left:${(i + .5) * 100 / P.n}%;--z:${(1.12 - i * .045).toFixed(2)}`; p.addEventListener("pointerdown", () => { const s = MU_STEP[i]; if (on) stop(); P.show(s); go(s); }); P.panel.append(p); return p; });
  function go(s) { P.float(s); (pnBlack(s) ? [pnDi(s), pnDi(s) + 1] : [pnDi(s)]).forEach(i => muBump(pets[i])); }
  const b = btn("pill go mugobtn", "", play, "Play a song"), face = () => { b.innerHTML = on ? "⏹️" : "▶️ 🎵"; };
  function stop() { on = false; run++; muStop(); face(); }
  function play() {
    if (on) return stop();
    clearTimeout(naming); hush(); on = true; face(); const me = ++run, T = pnTune(PN_SONGS[cfg.songs[tune++ % cfg.songs.length]][2]), B = 380; let t = 0, beats = 0;
    for (const n of T) { if (beats >= 32) break; ctx.later(() => { if (run === me) { P.show(n.s, 1, n.d * B / 1000); go(n.s); } }, t); t += n.d * B; beats += n.d; }
    ctx.later(() => { if (run === me) { on = false; face(); } }, t + 400);
  }
  face(); const row = el("div", "row"); row.append(b, ib("✅", "All done", () => ctx.done()));
  ctx.stage.replaceChildren(...muNo(), P.box, row); ctx.prompt("Play the animal piano! Slide your finger, too.");
}

/* ================= Piano Lesson (every age) ================= */
/* each step: what Sprout says, the keys, how (any = tap some of them, all = every one, seq = in order), and what the panel shows */
const PN_UP = [0, 2, 4, 5, 7], PN_WHITE = [0, 2, 4, 5, 7, 9, 11, 12];
const PN_LESSON = {
  2: { hi: 12, steps: [
    ["Tap any key. Hear the piano sing!", PN_WHITE, "any", 3, "ends"], ["The bear likes low sounds. Tap the keys by the bear.", [0, 2, 4], "any", 3, "bear"], ["The bird likes high sounds. Tap the keys by the bird.", [9, 11, 12], "any", 3, "bird"],
    ["Now tap the black keys.", [1, 3, 6, 8, 10], "any", 3, "ends"], ["Walk from the bear all the way to the bird!", PN_WHITE, "seq", 0, "walk"]] },
  3: { hi: 12, steps: [
    ["Black keys sit in twos and threes. Tap the two black keys.", [1, 3], "all"], ["Now tap the three black keys.", [6, 8, 10], "all"], ["This key is C. It sits next to the two black keys. Tap C.", [0], "any", 2],
    ["Walk up the piano: C, D, E.", [0, 2, 4], "seq"], ["Now walk back down: E, D, C.", [4, 2, 0], "seq"], ["Play both C keys, the low one and the high one.", [0, 12], "all"]] },
  4: { hi: 12, steps: [
    ["Walk up five keys: C, D, E, F, G.", PN_UP, "seq"], ["Now walk back down: G, F, E, D, C.", [7, 5, 4, 2, 0], "seq"], ["Hop over a key each time: C, E, G.", [0, 4, 7], "seq"], ["Play each key two times: C, C, G, G.", [0, 0, 7, 7], "seq"],
    ["Find the three black keys.", [6, 8, 10], "all"], ["Climb all the way up to high C!", PN_WHITE, "seq"]] },
  5: { hi: 7, hand: true, steps: [
    ["Your fingers have numbers. The thumb is 1 and the pinky is 5. Play 1, 2, 3, 4, 5.", PN_UP, "seq", 0, "hand"], ["Curve your fingers, like you are holding a ball. Now come back down: 5, 4, 3, 2, 1.", [7, 5, 4, 2, 0], "seq", 0, "hand"], ["Play finger 1, then 3, then 5.", [0, 4, 7], "seq", 0, "hand"],
    ["Play finger 2, then finger 4.", [2, 5], "seq", 0, "hand"], ["Play 3, 2, 1. That is how Hot Cross Buns starts!", [4, 2, 0], "seq", 0, "hand"]] },
  6: { hi: 12, find: true, steps: [
    ["C is just left of the two black keys. Find C.", [0, 12], "any", 1], ["D sits between the two black keys. Find D.", [2], "any", 1], ["F is just left of the three black keys. Find F.", [5], "any", 1], ["B is just right of the three black keys. Find B.", [11], "any", 1],
    ["Music uses seven letters. Play A, then B, then C.", [9, 11, 12], "seq"], ["Play the C scale, all the way up!", PN_WHITE, "seq"]] },
  7: { hi: 12, find: true, steps: [
    ["A step goes to the next white key. Start on C and step up.", [0, 2], "seq"], ["Start on G and step down.", [7, 5], "seq"], ["A skip jumps over one white key. Start on C and skip up.", [0, 4], "seq"], ["Start on F and skip up.", [5, 9], "seq"],
    ["Step, step, skip! Start on C. Go up two steps, then skip up.", [0, 2, 4, 7], "seq"], ["Play the C scale down, from high C to low C.", [12, 11, 9, 7, 5, 4, 2, 0], "seq"]] },
  8: { hi: 12, find: true, steps: [
    ["A sharp is the very next key to the right. Play C, then C sharp.", [0, 1], "seq"], ["Find F sharp.", [6], "any", 1], ["A flat is the very next key to the left. Play B, then B flat.", [11, 10], "seq", 0, "flat"], ["Find E flat.", [3], "any", 1, "flat"],
    ["One black key has two names. G sharp is also A flat. Play it.", [8], "any", 1, "two"], ["Play every key from C to F, white and black.", [0, 1, 2, 3, 4, 5], "seq"]] },
  9: { hi: 14, find: true, steps: [
    ["A half step goes to the very next key. Play E, then F.", [4, 5], "seq"], ["A whole step skips one key, white or black. Play C, then D.", [0, 2], "seq"], ["Play a whole step up from E. It lands on a black key.", [4, 6], "seq"], ["Play a half step down from C sharp.", [1, 0], "seq"],
    ["The D scale needs two sharps. Play it going up.", [2, 4, 6, 7, 9, 11, 13, 14], "seq"], ["Now play the D scale going down.", [14, 13, 11, 9, 7, 6, 4, 2], "seq"]] },
  10: { hi: 14, find: true, steps: [
    ["Notes played together make a chord. Play C, E, and G.", [0, 4, 7], "all"], ["Play the F chord: F, A, and high C.", [5, 9, 12], "all"], ["Play the G chord: G, B, and high D.", [7, 11, 14], "all"], ["Lower the middle key and the chord turns sad. Play C, E flat, and G.", [0, 3, 7], "all", 0, "flat"],
    ["Break up the C chord. Play C, G, E, G.", [0, 7, 4, 7], "seq"], ["Now break up the G chord. Play G, high D, B, high D.", [7, 14, 11, 14], "seq"]] }
};
/* a right hand, the way a child sees their own: thumb on the left, each fingertip in line with its key */
function pnHand(W, H, on) {
  if (H < 270) { W *= 270 / H; H = 270; }                                            /* drawn big and shrunk, so the lines stay fine on a small screen */
  /* a hand keeps its shape: it only spreads as wide as its height allows */
  const k = Math.min(W / 5, H * .335), X = i => W / 2 + (i - 2) * k, f = Math.min(k * .56, H * .172), cx = X(2) + k * .22, base = H * .55, F = n => n.toFixed(1);
  /* a finger or thumb: points down its middle, each with half its width there; the outline is a smooth line around them, round at the tip */
  const limb = (pts, up = 0) => {
    const dir = i => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; };
    const side = (i, o, on = 0) => { const [ux, uy] = dir(i), [x, y, w] = pts[i]; return [x - uy * o * w + ux * on * w, y + ux * o * w + uy * on * w]; }, z = pts.length - 1;
    const line = [...pts.map((_, i) => side(i, -1)), side(z, -.72, .7), side(z, 0, 1), side(z, .72, .7), ...pts.map((_, i) => side(z - i, 1))];
    const curve = q => q.slice(1).reduce((d, p, i) => { const a = q[i - 1] || q[i], b = q[i], c = p, e = q[i + 2] || p; return d + `C${F(b[0] + (c[0] - a[0]) / 6)} ${F(b[1] + (c[1] - a[1]) / 6)} ${F(c[0] - (e[0] - b[0]) / 6)} ${F(c[1] - (e[1] - b[1]) / 6)} ${F(c[0])} ${F(c[1])}`; }, `M${F(q[0][0])} ${F(q[0][1])}`);
    const [ux, uy] = dir(z); return { d: curve(line) + "Z", side, curve, z, tip: pts[z], w: pts[z][2], r: Math.atan2(uy, ux) * 180 / Math.PI + 90, pts };
  };
  const top = [0, .115, .035, .1, .25], finger = i => {
    const h = f * (i === 4 ? .42 : .49), bx = cx + (i - 2.5) * f * 1.03, by = base + f * .3 + (i === 4 ? f * .22 : 0), tx = bx + (X(i) - bx) * .8, ty = H * top[i] + h, at = (d, w) => [bx + (tx - bx) * d, by + (ty - by) * d, h * w];
    return limb([at(0, 1.02), at(.25, .97), at(.5, 1.01), at(.76, .92), at(1, .84)]);
  };
  /* the thumb leaves the side of the palm low down, goes out, then bends up at its one joint */
  const e = cx - f * 2.06, tx = Math.max(e - f * 2.5, Math.min(X(0) + k * .1, e - f * 1.55)), gap = e - tx, thumb = limb([[cx - f * .75, H + f * .9, f * 1.25], [e + f * .35, base + f * 2.25, f * .86], [e - gap * .42, base + f * 1.42, f * .6], [e - gap * .74, base + f * .82, f * .63], [tx, base + f * .02, f * .5]]);
  const fs = [thumb, ...[1, 2, 3, 4].map(finger)];
  const palm = `M${F(e)} ${F(base + f * .35)}Q${F(cx - f * 1.5)} ${F(base - f * .1)} ${F(cx - f)} ${F(base + f * .12)}Q${F(cx + f * .5)} ${F(base - f * .1)} ${F(cx + f * 1.3)} ${F(base + f * .2)}Q${F(cx + f * 1.95)} ${F(base + f * .3)} ${F(cx + f * 2.02)} ${F(base + f * .75)}Q${F(cx + f * 2.12)} ${F(base + f * 2)} ${F(cx + f * 1.6)} ${F(H + 40)}H${F(cx - f * 1.7)}L${F(e + f * .05)} ${F(base + f * 1.9)}Q${F(e - f * .12)} ${F(base + f * 1.1)} ${F(e)} ${F(base + f * .35)}Z`;
  /* the soft skin between the thumb and the first finger */
  const web = `M${F(e + f * .5)} ${F(base + f * .5)}L${F(e + f * .02)} ${F(base + f * .7)}Q${F(e - f * .08)} ${F(base + f * 1.12)} ${F(e - gap * .3)} ${F(base + f * 1.02)}L${F(e - gap * .1)} ${F(base + f * 2.1)}L${F(e + f)} ${F(base + f * 2)}Z`;
  const all = [palm, web, ...fs.map(x => x.d)];
  const nail = (x, i) => { const w = x.w; return `<g transform="translate(${F(x.tip[0])} ${F(x.tip[1])}) rotate(${F(x.r)})${i ? "" : ` translate(${F(-w * .2)} 0)`}"><rect x="${F(-w * (i ? .56 : .5))}" y="${F(-w * .74)}" width="${F(w * (i ? 1.12 : .95))}" height="${F(w * 1.3)}" rx="${F(w * .48)}" fill="#ffd9cc" stroke="#a8683a" stroke-width="2.200"/><path d="M${F(-w * .26)} ${F(-w * .36)}V${F(w * .16)}" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>`; };
  const part = (x, i) => { const a = on === i, joint = i ? 3 : 3, p = q => q.map(F).join(" "), m = i ? x.pts[2] : [(x.pts[2][0] * .75 + x.pts[3][0] * .25), (x.pts[2][1] * .75 + x.pts[3][1] * .25)], r = f * (i === 4 ? .34 : .38);
    const fold = (o, on) => `M${p(x.side(joint, -o, on))}Q${p(x.side(joint, 0, on + .16))} ${p(x.side(joint, o, on))}`;
    return `<g class="pnf${a ? " on" : ""}"><path d="${x.d}" fill="url(#pnskin)"/>${a ? `<path class="pnlt" d="${x.d}" fill="url(#pnlit${i})"/>` : ""}
      <path d="${x.curve([1, 2, 3, 4].slice(i ? 0 : 1).map(j => x.side(j, .7)))}" fill="none" stroke="#b9713f" stroke-width="${F(f * .1)}" stroke-linecap="round" opacity=".4"/><path d="${x.curve([1, 2, 3].slice(i ? 0 : 1).map(j => x.side(j, -.64)))}" fill="none" stroke="#fff" stroke-width="${F(f * .08)}" stroke-linecap="round" opacity=".4"/>
      <path d="${fold(.42, .1)}${fold(.3, -.14)}" fill="none" stroke="#a8683a" stroke-width="2.400" stroke-linecap="round"/>${nail(x, i)}
      <g class="pnnum"><circle cx="${F(m[0])}" cy="${F(m[1])}" r="${F(r)}" fill="${a ? "#ffd21f" : "#fffaf0"}" stroke="${MU_INK}" stroke-width="3.200"/><text x="${F(m[0])}" y="${F(m[1] + r * .42)}" text-anchor="middle" style="font-size:${F(r * 1.25)}px">${i + 1}</text></g></g>`; };
  const lit = on >= 0 ? (x => `<linearGradient id="pnlit${on}" gradientUnits="userSpaceOnUse" x1="${F(x.tip[0])}" y1="${F(x.tip[1])}" x2="${F(x.pts[on ? 0 : 1][0])}" y2="${F(x.pts[on ? 0 : 1][1])}"><stop offset="0" stop-color="#ffe9b8"/><stop offset=".55" stop-color="#ffdca0" stop-opacity=".85"/><stop offset="1" stop-color="#ffdca0" stop-opacity="0"/></linearGradient>`)(fs[on]) : "";
  return `<svg class="pnhand" viewBox="0 0 ${W} ${H}" aria-hidden="true"><defs><linearGradient id="pnskin" gradientUnits="userSpaceOnUse" x1="${F(cx - f * 3)}" y1="0" x2="${F(cx + f * 2)}" y2="${H}"><stop offset="0" stop-color="#f5c596"/><stop offset="1" stop-color="#dc9a64"/></linearGradient>${lit}</defs>
    <g fill="${MU_INK}" stroke="${MU_INK}" stroke-width="9" stroke-linejoin="round">${all.map(d => `<path d="${d}"/>`).join("")}</g>${fs.slice(1).map((x, i) => part(x, i + 1)).join("")}<path d="${palm}" fill="url(#pnskin)"/><path d="${web}" fill="url(#pnskin)"/>${part(thumb, 0)}
    <g fill="none" stroke="#a8683a" stroke-width="2.800" stroke-linecap="round" opacity=".65">${[1, 2, 3, 4].map(i => { const x = cx + (i - 2.5) * f * 1.02, y = base + f * (i === 4 ? .72 : i === 2 ? .46 : .54); return `<path d="M${F(x - f * .2)} ${F(y)}Q${F(x)} ${F(y - f * .15)} ${F(x + f * .2)} ${F(y)}"/>`; }).join("")}<path d="M${F(e + f * .3)} ${F(base + f * 1.5)}Q${F(e + f * .75)} ${F(base + f * 2)} ${F(e + f * .8)} ${F(base + f * 2.7)}" opacity=".7"/></g></svg>`;
}
function pianoLesson(ctx) {
  const L = PN_LESSON[ctx.age], young = ctx.age < 5, n = L.steps.length; let r = 0, at = 0, got = [], miss = 0, bad = 0, busy = false, idle = 0, lit = false, step;
  const P = pnPiano(ctx, { hi: L.hi, cls: "lesson" + (young ? " yng" : "") + (L.hand ? " handy" : ""), press, label: s => pnBlack(s) ? "" : L.hand ? PN_UP.indexOf(s) + 1 : ctx.age === 2 ? " " : L.find ? (ctx.age === 6 ? "" : pnLetter(s)) : pnLetter(s) });
  const how = () => step[2], keys = () => step[1], goal = () => how() === "seq" ? keys().length : how() === "all" ? keys().length : step[3], next = () => how() === "seq" ? [keys()[at]] : how() === "all" ? keys().filter(k => !got.includes(k)) : keys();
  function panel() {
    const show = step[4], flat = show === "flat", box = P.panel;
    if (show === "hand") { box.innerHTML = pnHand(box.clientWidth || 600, box.clientHeight || 180, busy ? -1 : PN_UP.indexOf(keys()[at])); return; }
    if (["ends", "bear", "bird", "walk"].includes(show)) {
      const go = show === "walk" ? at / keys().length : 0;
      if (!box.querySelector(".pnbear")) box.innerHTML = pnMeadow() + `<span class="pnside pnbear">${g1SciPic("bear")}</span><span class="pnside pnbird">${g1SciPic("bird")}</span><span class="pnside pnwalk">${g1SciPic("puppy")}</span>`;
      box.querySelector(".pnbear").classList.toggle("hey", show === "bear"); box.querySelector(".pnbird").classList.toggle("hey", show === "bird");
      const w = box.querySelector(".pnwalk"); w.classList.toggle("show", show === "walk"); w.style.left = 18 + go * 60 + "%"; return;
    }
    const secret = L.find && !busy, list = how() === "any" ? (keys().slice(0, 1)) : keys();
    box.innerHTML = `<div class="pnchips">${list.map((s, i) => { const on = how() === "seq" ? i < at : how() === "all" ? got.includes(s) : got.length >= step[3], name = show === "two" ? "G♯ = A♭" : pnLetter(s, flat); return pnChip(s, on, on || !secret || how() !== "any" && ctx.age !== 7 || how() === "any" ? young && pnBlack(s) ? "" : name : i ? "?" : name); }).join(how() === "seq" ? '<i class="pnarrow"></i>' : "")}</div>`;
  }
  /* little ones and the finger lesson always see the next key lit. In the others a child gets a moment to find it; once the lights come on they stay on to the end of the step */
  function hint() { clearTimeout(idle); P.glow([]); if (busy) return; if (lit) return P.glow(next()); idle = ctx.later(() => { lit = true; P.glow(next()); }, 4000); }
  function start() {
    ctx.pips(r, n); if (r >= n) { ctx.stars(bad < 3 ? 3 : bad < 8 ? 2 : 1); return ctx.done(); }
    step = L.steps[r]; at = 0; got = []; miss = 0; busy = false; lit = young || !!L.hand; if (step[4] === undefined) P.panel.innerHTML = ""; panel(); hint(); ctx.prompt(step[0]);
  }
  function press(s) {
    if (busy) return;
    if (how() === "all" && got.includes(s)) return;
    if (!next().includes(s)) { P.no(s); lit = true; if (how() === "seq" && at === 0 && !young && !miss) { miss = 1; bad++; say("Look for the glowing key."); return hint(); } miss++; bad++; if (miss === 1) say("Look for the glowing key."); return hint(); }
    miss = 0; P.float(s); if (how() === "seq") at++; else got.push(s);
    const done = (how() === "seq" ? at : got.length) >= goal(); if (done) busy = true; panel(); hint(); if (!done) return;
    /* a chord sounds best when its notes ring together */
    const chord = ctx.age === 10 && how() === "all"; if (chord) ctx.later(() => keys().forEach(k => P.show(k, .7)), 650);
    ctx.later(() => { sfx.good(); burst(P.panel); r++; ctx.later(start, 1300); }, chord ? 2000 : 750);
  }
  ctx.stage.replaceChildren(...muNo(), P.box); start();
  /* the hand is drawn to fit its panel, also when the screen is turned */
  if (L.hand && window.ResizeObserver) { const ro = new ResizeObserver(() => { if (step && r < n) panel(); }); ro.observe(P.panel); ctx.onExit(() => ro.disconnect()); }
}

/* ================= Piano Echo (5–6), Play by Ear (7–8) ================= */
const PN_ECHO = { 5: [7, [2, 2, 3, 3, 4], 1], 6: [7, [3, 3, 4, 4, 5], 1], 7: [12, [3, 4, 4, 5, 6], 1], 8: [7, [3, 3, 3, 4, 4], 0], 9: [12, [3, 3, 4, 4, 5], 0], 10: [12, [4, 4, 5, 5, 6], 0] };
function pianoEcho(ctx) {
  const [hi, sizes, lights] = PN_ECHO[ctx.age], n = sizes.length, pool = PN_WHITE.filter(s => s <= hi); let r = 0, bad = 0;
  (function round() {
    ctx.pips(r, n); if (r >= n) { ctx.stars(bad < 3 ? 3 : bad < 7 ? 2 : 1); return ctx.done(); }
    /* tunes that move by small steps are easier to sing and to find */
    let i = rnd(0, Math.min(4, pool.length - 1)); const seq = [pool[i]], far = ctx.age === 10 ? 3 : 2; while (seq.length < sizes[r]) { const j = i + pick([-far, -1, 1, 1, far, -1]); if (j >= 0 && j < pool.length) { i = j; seq.push(pool[i]); } }
    let at = 0, mine = false, miss = 0, run = 0;
    const P = pnPiano(ctx, { hi, cls: "echo", press, label: s => pnBlack(s) ? "" : pnLetter(s) }), sign = el("div", "musign"), lamps = el("div", "pnchips"), pup = el("div", "pnpup", pupImg("", "idle"));
    const paint = () => { lamps.innerHTML = seq.map((s, k) => pnChip(s, k < at, k < at || !lights && !k ? pnLetter(s) : "?")).join(""); };
    const turn = t => { mine = t; sign.textContent = t ? "Your turn!" : "Listen"; sign.classList.toggle("you", t); };
    function hear(show = lights) {
      const me = ++run; turn(false); at = 0; paint(); P.glow([]); muStop();
      seq.forEach((s, k) => ctx.later(() => { if (run !== me) return; if (show || miss > 1) P.show(s, 1, .5); else muPlay("piano", muHz(s), 0, 1, .5); lamps.children[k].classList.add("ring"); ctx.later(() => lamps.children[k] && lamps.children[k].classList.remove("ring"), 380); }, k * 560));
      ctx.later(() => { if (run !== me) return; turn(true); if (!lights || miss > 2) P.glow([seq[0]]); }, seq.length * 560 + 150);
    }
    function press(s) {
      if (!mine) return false;
      if (s !== seq[at]) { bad++; miss++; mine = false; P.no(s); ctx.later(() => say("Almost! Listen again."), 450); ctx.later(hear, 2300); return; }
      at++; P.float(s); paint(); P.glow(miss > 2 && at < seq.length ? [seq[at]] : []); if (at < seq.length) return;
      mine = false; run++; sign.textContent = "🎉"; ctx.later(() => { sfx.good(); burst(P.panel); say("You played it back!"); }, 600); r++; ctx.later(round, 2900);
    }
    P.panel.append(pup, sign, lamps, btn("round pnear", "👂", () => { if (mine) hear(); }, "Hear it again"));
    turn(false); paint(); ctx.stage.replaceChildren(...muNo(), P.box);
    const ask = lights ? "Watch and listen. Then play it back on the piano!" : "Listen to the tune. Then find it by ear. The first key will glow.";
    if (r) { hush(); ctx.later(hear, 500); } else { ctx.prompt(ask); ctx.later(hear, muTalk(ctx, ask)); }
  })();
}

/* ================= Chord Builder (7–8) ================= */
/* a window in the music room: a sunny day for a major chord, a rainy one for a minor chord */
const pnWindow = sunny => `<svg class="pnwin" viewBox="0 0 160 130" aria-hidden="true"><g ${muO(5)}><rect x="6" y="6" width="148" height="112" rx="10" fill="#a9632c"/><rect x="17" y="16" width="126" height="92" rx="4" fill="${sunny ? "#8fd6ff" : "#93a6c4"}"/></g><clipPath id="pnw"><rect x="19" y="18" width="122" height="88" rx="3"/></clipPath><g clip-path="url(#pnw)">
  ${sunny ? `<g stroke="#ffb81f" stroke-width="6" stroke-linecap="round">${range(0, 6).map(i => { const a = i * 2 * Math.PI / 7 - Math.PI / 2; return `<path d="M${(80 + Math.cos(a) * 25).toFixed(1)} ${(51 + Math.sin(a) * 25).toFixed(1)}L${(80 + Math.cos(a) * 33).toFixed(1)} ${(51 + Math.sin(a) * 33).toFixed(1)}"/>`; }).join("")}</g><circle cx="80" cy="51" r="18" fill="#ffd21f" ${muO(3.5)}/>`
    : `<g ${muO(3.5)}><path d="M46 62Q30 60 34 46Q38 36 50 39Q56 22 76 26Q90 28 94 40Q114 34 118 50Q118 62 104 62Z" fill="#dfe6f2"/></g><g class="pnrain" stroke="#3f8fe8" stroke-width="4.500" stroke-linecap="round">${[[48, 72], [64, 78], [80, 71], [96, 79], [110, 71]].map(([x, y]) => `<path d="M${x} ${y}l-4 12"/>`).join("")}</g>`}
  <path d="M14 98Q46 82 78 95T146 90V112H14Z" fill="${sunny ? "#6cc05a" : "#5f9a62"}" stroke="${MU_INK}" stroke-width="3"/></g><path d="M80 16V108" ${muO(4)} opacity=".28"/><rect x="0" y="112" width="160" height="13" rx="6" fill="#c98f4e" ${muO(4)}/></svg>`;
const PN_ROOT = { 0: "C", 2: "D", 4: "E", 5: "F", 7: "G", 3: "E flat", 6: "F sharp", 1: "C sharp" };
function chordBuilder(ctx, cfg) {
  const lv = cfg.lv, jobs = lv === 1 ? shuffle([0, 5, 7]).concat(shuffle([0, 5, 7])).slice(0, 5).map(s => [s, 1]) : lv === 2 ? shuffle([0, 2, 4, 5, 7]).map((s, i) => [s, i % 2]) : shuffle([0, 2, 4, 5, 7, 3]).slice(0, 5).map((s, i) => [s, (i + 1) % 2]), n = jobs.length; let r = 0, bad = 0;
  (function round() {
    ctx.pips(r, n); if (r >= n) { ctx.stars(bad < 2 ? 3 : bad < 5 ? 2 : 1); return ctx.done(); }
    const [root, major] = jobs[r], want = [root, root + (major ? 4 : 3), root + 7], was = [root, root + (major ? 3 : 4), root + 7], flat = !major && root !== 2 && root !== 4 || root === 3, name = PN_ROOT[root]; let on = lv === 2 ? [...was] : lv === 3 ? [root] : [], busy = false, miss = 0;
    const P = pnPiano(ctx, { hi: 14, cls: "chord", press, label: s => pnBlack(s) ? "" : pnLetter(s) });
    function draw() {
      Object.entries(P.keys).forEach(([s, b]) => b.classList.toggle("held", on.includes(+s))); const sorted = [...on].sort((a, b) => a - b), slots = range(0, 2), full = busy;
      const chips = slots.map(i => lv === 1 ? pnChip(want[i], on.includes(want[i])) : sorted[i] !== undefined ? pnChip(sorted[i], true, pnLetter(sorted[i], flat)) : pnChip(root, false, "?"));
      P.panel.innerHTML = `${pnWindow(lv === 2 && !full ? !major : major)}<div class="pncard2"><strong>${lv === 2 && !full ? "Make " : ""}${name.replace(" flat", "♭").replace(" sharp", "♯")} ${lv === 1 ? "chord" : major ? "major" : "minor"}</strong><div class="pnchips">${lv === 3 ? chips[0] + `<em>${major ? 4 : 3} ▸</em>` + chips[1] + `<em>${major ? 3 : 4} ▸</em>` + chips[2] : chips.join("")}</div></div>`;
    }
    const chord = (list, at = 0) => list.forEach((s, i) => ctx.later(() => P.show(s, .75, 1), at + i * 8));
    function press(s) {
      if (busy) return false;
      if (lv === 3 && s === root && on.includes(s)) return;
      if (on.includes(s)) { on = on.filter(k => k !== s); draw(); return; }
      on.push(s); draw(); if (on.length < 3) return;
      busy = true;
      if (want.every(k => on.includes(k))) {
        P.glow([]); draw(); chord(want, 500); want.forEach((k, i) => ctx.later(() => { P.show(k, .9); P.float(k); }, 1500 + i * 260));
        ctx.later(() => { sfx.good(); burst(P.panel); say(lv === 1 ? `You built the ${name} chord!` : `That is ${name} ${major ? "major" : "minor"}!`); }, 2500); r++; return void ctx.later(round, 5000);
      }
      bad++; miss++; chord(on, 400); ctx.later(() => say(lv === 1 ? "Not quite. Look at the letters." : lv === 2 ? "Not quite. Only the middle key moves." : "Not quite. Count every key, white and black."), 1300);
      ctx.later(() => { on = lv === 2 ? [...was] : on.filter(k => want.includes(k)); if (lv === 3 && !on.includes(root)) on.push(root); busy = false; draw(); if (miss > 1) P.glow(lv === 2 ? [was[1], want[1]] : want.filter(k => !on.includes(k))); }, 2700);
    }
    draw(); ctx.stage.replaceChildren(...muNo(), P.box); if (lv === 2) chord(was, 200);
    ctx.prompt(lv === 1 ? `Build the ${name} chord. Tap all three keys.` : lv === 2 ? (major ? "This chord is minor. Make it major! Turn off the middle key, then tap the very next key to the right." : "This chord is major. Make it minor! Turn off the middle key, then tap the very next key to the left.")
      : major ? "Build a major chord. Count up 4 keys from the first one, then 3 more. Count the black keys, too." : "Build a minor chord. Count up 3 keys from the first one, then 4 more. Count the black keys, too.");
  })();
}

/* ================= Big Piano (7–8, hardest) ================= */
/* a long piano to play freely: three octaves on a wide laptop, two on a sideways tablet, one on a phone.
   Press Record, play, and hear it back. */
function bigPiano(ctx) {
  const oct = innerWidth >= 1200 ? 3 : innerWidth >= 700 ? 2 : 1; let names = true, tape = store.pianoTape || [], rec = 0, on = false, run = 0, low = oct === 1 ? 0 : -12, last = [], P;
  const slot = el("div", "pnslot"), row = el("div", "row pnbar2");
  const keep = () => { rec = 0; store.pianoTape = tape; save(); };
  function press(s) {
    if (on) stop(); if (rec) { if (tape.length < 400) tape.push([Date.now() - rec, s + low]); }
    P.float(s); last = [...last, s].slice(oct === 1 ? -6 : -10); chips();
  }
  const chips = () => { P.panel.querySelector(".pnchips").innerHTML = last.map((s, i) => pnChip(s, i === last.length - 1)).join("") || `<em class="pnidle">🎹</em>`; };
  function build() {
    P = pnPiano(ctx, { hi: oct * 12, base: low, mid: low < 0 && oct > 1 ? 12 : 0, cls: "bigp", slide: true, press, label: s => pnBlack(s) || !names ? "" : pnLetter(s) });
    P.panel.innerHTML = `${pnWindow(true)}<div class="pnchips"></div><span class="pnbust">${muArt("violin")}</span>`; chips(); slot.replaceChildren(P.box);
  }
  function stop() { on = false; run++; muStop(); face(); }
  function hear() {
    if (on) return stop(); if (rec) keep(); if (!tape.length) { sfx.soft(); return say("Press Record first. Then play your song."); }
    hush(); on = true; const me = ++run, t0 = tape[0][0];
    tape.forEach(([t, n]) => ctx.later(() => { if (run !== me) return; const s = n - low; if (P.keys[s]) { P.show(s); P.float(s); } else muPlay("piano", muHz(n)); }, t - t0 + 200));
    ctx.later(() => { if (run === me) stop(); }, tape[tape.length - 1][0] - t0 + 1800); face();
  }
  const bRec = btn("pill", "", () => { if (on) stop(); if (rec) keep(); else { tape = []; rec = Date.now(); } face(); }, "Record"), bPlay = btn("pill go", "", hear, "Play it back"), bAbc = btn("pill", '<span class="ic">🔤</span><span class="tx">Letters</span>', () => { names = !names; build(); }, "Letters");
  const face = () => { bRec.innerHTML = rec ? '<span class="ic">⏹️</span><span class="tx">Stop</span>' : '<span class="ic">🔴</span><span class="tx">Record</span>'; bRec.classList.toggle("reccing", !!rec); bPlay.innerHTML = on ? '<span class="ic">⏹️</span><span class="tx">Stop</span>' : '<span class="ic">▶️</span><span class="tx">Play it back</span>'; };
  row.append(bRec, bPlay, bAbc);
  if (oct === 1) row.append(btn("pill", "◀ Low", () => { low = Math.max(-12, low - 12); last = []; build(); }, "Lower keys"), btn("pill", "High ▶", () => { low = Math.min(12, low + 12); last = []; build(); }, "Higher keys"));
  row.append(ib("✅", "All done", () => { if (rec) keep(); ctx.done(); }));
  ctx.onExit(() => { if (rec) keep(); }); build(); face(); ctx.stage.replaceChildren(...muNo(), slot, row);
  ctx.prompt("Play anything you like, with both hands! Press Record to save your song.");
}

/* ================= the shelf ================= */
const pnIcon = (k, o = "") => `<svg class="chico pnico" viewBox="0 0 100 100" aria-hidden="true"><g ${muO(4)}><rect x="6" y="40" width="88" height="54" rx="8" fill="#a9632c"/><rect x="13" y="54" width="74" height="33" fill="#fff"/><path d="M27.800 54V87M42.600 54V87M57.400 54V87M72.200 54V87" stroke-width="3"/></g><g fill="${MU_INK}"><rect x="23" y="54" width="9.500" height="19" rx="2"/><rect x="38" y="54" width="9.500" height="19" rx="2"/><rect x="67.500" y="54" width="9.500" height="19" rx="2"/></g>${o}<svg x="26" y="-2" width="48" height="48">${k}</svg></svg>`;
const pnNoteIcon = `<svg viewBox="0 0 100 100"><path d="M34 78V18L80 8V66" fill="none" stroke="${MU_INK}" stroke-width="15" stroke-linejoin="round"/><path d="M34 78V18L80 8V66" fill="none" stroke="#f77fb0" stroke-width="7" stroke-linejoin="round"/><ellipse cx="23" cy="80" rx="15" ry="12" fill="#f77fb0" ${muO(6)}/><ellipse cx="69" cy="68" rx="15" ry="12" fill="#f77fb0" ${muO(6)}/></svg>`;
const pnHandIcon = `<svg viewBox="0 0 100 100"><g stroke-linecap="round" fill="none"><path d="M22 46L34 72M38 24V60M52 16V60M66 22V60M80 38V62" stroke="${MU_INK}" stroke-width="18"/><rect x="33" y="50" width="52" height="42" rx="16" fill="#e3aa7a" stroke="${MU_INK}" stroke-width="6"/><path d="M22 46L36 74M38 24V62M52 16V62M66 22V62M80 38V64" stroke="#e3aa7a" stroke-width="10"/></g></svg>`;
const pnEarIcon = `<svg viewBox="0 0 100 100"><path d="M30 92Q24 70 22 48Q22 10 54 10Q84 12 82 42Q80 58 66 66Q60 72 58 82Q52 96 30 92Z" fill="#e3aa7a" ${muO(6)}/><path d="M38 44Q38 26 54 26Q68 28 66 42Q62 52 52 52Q54 64 44 68" fill="none" stroke="#a8683a" stroke-width="7" stroke-linecap="round"/></svg>`;
[[2, 7, ["buns", "mary"]], [3, 12, ["star", "mary"]], [4, 12, ["bridge", "farm", "boat"]]].forEach(([age, hi, songs]) => addTo(age, A("music", pnIcon(g1SciPic("cat")), "Animal Piano", animalPiano, { hi, songs })));
range(2, 10).forEach(age => addTo(age, A("music", pnIcon(pnHandIcon), "Piano Lesson", pianoLesson, {}), A("music", pnIcon(pnNoteIcon), "Piano Songs", pianoSong, {})));
[5, 6, 7].forEach(age => addTo(age, A("music", pnIcon(pnEarIcon), "Piano Echo", pianoEcho, {})));
[8, 9, 10].forEach((age, i) => addTo(age, A("music", pnIcon(pnEarIcon), "Play by Ear", pianoEcho, {}), A("music", muArt("piano", "chico"), "Chord Builder", chordBuilder, { lv: i + 1 })));
addTo(10, A("music", pnIcon(g1SciPic("star")), "Big Piano", bigPiano, {}));

/* ================= soft music on the main page and the room pages =================
   The old songs, one after another, very quietly. It stops when a game opens, and dips while Sprout talks.
   [tune, how far to move it (half steps), how long one beat lasts] */
const PN_SOFT = [
  [PN_SONGS.jacob[2], 0, 640],
  ["c.75 d.25 e G A.75 B.25 c.75 d.25 e3 e.75 f.25 e d G d c3 c.75 d.25 e G A.75 B.25 c.75 d.25 e3 e d1.5 d.5 e f# g3 g.75 f.25 e2 c d.75 c.25 A2 G E.75 F.25 G c e.75 g.25 f.75 e.25 d3 g.75 f.25 e e f1.5 e.5 e.5 d.5 c.5 A.5 G c.5 d.5 e.5 e1.5 d d c3", -7, 540],
  ["B2 D E G G G G2 D E G G G E.5 D2.5 D E G G G G G2 G.5 G.5 B B A A G B " + PN_SONGS.train[2], 0, 440],
  ["c.5 e e.5 e.5 d.5 e.5 c c.5 c c.5 d d.5 d.5 c.5 d.5 e1.5 g f.5 e e.5 e.5 d.5 e.5 c c.5 c c.5 d.5 e.5 f.5 e d.5 c3 e1.5 e.5 d.5 e.5 c1.5 c G.5 d1.5 d.5 c.5 d.5 e1.5 g f.5 e1.5 e.5 d.5 e.5 c1.5 c c.5 d.5 e.5 f.5 e d.5 c3", -5, 600],
  ["E.5 E.5 E.5 F.5 G.5 G.5 G.5 E.5 F E F2 D.5 E.5 F.5 G.5 B.5 A.5 G.5 F.5 E D C2 " + PN_SONGS.count[2], 0, 560],
  ["G.5 A.5 B.5 c.5 A.5 c.5 B1.5 g A.5 G f.5 e d.5 e3 G.5 A.5 B.5 c.5 A.5 c.5 B1.5 g A.5 G f.5 e d.5 c2.5 G.5 c1.5 e g.5 g1.5 B1.5 g.5 f.5 d.5 B.5 d.5 f.5 a1.5 g G.5 c1.5 e g.5 g1.5 B1.5 g.5 B.5 d.5 f.5 e.5 d.5 c3", -7, 540]
];
const softly = { want: false, out: null, n: Math.floor(Math.random() * PN_SOFT.length), next: 0, dip: 0, loud: .2 };
const softOk = () => softly.want && store.music && store.sound && !document.hidden && document.body.isConnected;
/* A singing note for the quiet music: the same piano strings with a soft start, held up for the whole beat
   over a warm hum, and fading underneath the next note so the tune flows. */
function softNote(C, out, f, t, len) {
  const room = muRoom(C, out), a = muAnchor(f), s = C.createBufferSource(), w = C.createBiquadFilter(), g = C.createGain(), end = t + len, up = Math.min(len, 1.5);
  s.buffer = muNoteBuf(C, a); s.playbackRate.value = f / muHz(a); w.type = "lowpass"; w.Q.value = .3; w.frequency.value = 2200;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.13, t + .05); g.gain.linearRampToValueAtTime(.13 + .16 * up, t + up); g.gain.setTargetAtTime(0, end, .3);
  s.connect(w).connect(g).connect(room); s.start(t); s.stop(end + 2);
  [[1, .075], [2, .016]].forEach(([k, v]) => {
    const o = C.createOscillator(), h = C.createGain(); o.frequency.value = f * k;
    h.gain.setValueAtTime(0, t); h.gain.linearRampToValueAtTime(v, t + .1); h.gain.setValueAtTime(v, Math.max(t + .1, end - .02)); h.gain.setTargetAtTime(0, Math.max(t + .1, end - .02), .13);
    o.connect(h).connect(room); o.start(t); o.stop(end + 1.2);
  });
}
/* browsers keep quiet until the first touch, so the music begins then */
function softStart() {
  if (softly.out || !softOk() || !(navigator.userActivation ? navigator.userActivation.hasBeenActive : softly.touched)) return;
  ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume();
  const g = softly.out = ac.createGain(); g.gain.value = 0; g.connect(ac.destination);
  const [text, up, beat] = PN_SOFT[softly.n], T = pnTune(text); let i = 0, when = 0;
  softly.dip = setInterval(() => { if (!softOk()) return softStop(); g.gain.setTargetAtTime(talking() ? softly.loud * .3 : softly.loud, ac.currentTime, .25); }, 150);
  const step = () => {
    if (softly.out !== g) return;
    if (i >= T.length) { softly.n = (softly.n + 1) % PN_SOFT.length; softly.next = setTimeout(() => { softStop(); softly.next = setTimeout(softStart, 1500); }, 900); return; }
    /* timed by the sound clock, a little ahead, so the beat stays even */
    const n = T[i++], len = n.d * beat / 1000; when = Math.max(when, ac.currentTime + .05);
    if (ac.state === "running") softNote(ac, g, muHz(n.s + up), when, len);
    when += len; softly.next = setTimeout(step, Math.max(20, (when - ac.currentTime) * 1000 - 120));
  };
  /* get this song's notes ready first, without holding up the page */
  muReady(T.map(n => muAnchor(muHz(n.s + up))), () => { softly.next = setTimeout(step, 400); }, () => softly.out === g);
}
function softStop() {
  const g = softly.out; clearTimeout(softly.next); clearInterval(softly.dip); softly.out = null; if (!g) return;
  g.gain.cancelScheduledValues(ac.currentTime); g.gain.setTargetAtTime(0, ac.currentTime, .12); setTimeout(() => { const r = muRooms.get(g); if (r) r.shut(); g.disconnect(); }, 900);
}
/* each new page says whether it is one of the quiet-music pages */
function softPage(node) { softly.want = node.matches(".hm, .bk, .tw, .tr"); if (softly.want) softStart(); else softStop(); }
["pointerup", "keyup", "click"].forEach(t => addEventListener(t, () => { softly.touched = true; if (softly.want) softStart(); }));
document.addEventListener("visibilitychange", () => document.hidden ? softStop() : softStart());
