/* Animals: rich drawn animals, 320 x 280, feet near y 252. Parts are grouped (an-head, an-tail, an-wing) so they can move. */
const AN_INK = "#2b2350";
let anId = 0;
/* one body part: fill, then markings and shading kept inside its shape, then the outline */
const anPart = (d, fill, inner = "", sw = 5) => {
  const id = "anc" + (++anId);
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${fill}"/><g clip-path="url(#${id})">${inner}</g><path d="${d}" fill="none" stroke="${AN_INK}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`;
};
const anLine = (d, w = 4, c = AN_INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const anEll = (x, y, rx, ry, fill, more = "") => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${more}/>`;
const anEye = (x, y, r = 8) => `<g class="an-eye">${anEll(x, y, r, r * 1.2, AN_INK)}${anEll(x, y + r * .5, r * .62, r * .5, "#6b4a35")}<circle cx="${x - r * .3}" cy="${y - r * .42}" r="${r * .4}" fill="#fff"/><circle cx="${x + r * .35}" cy="${y + r * .42}" r="${r * .18}" fill="#fff"/></g>`;
const anCheek = (x, y, r = 9) => anEll(x, y, r, r * .65, "#ff8fa0", 'opacity=".55"');
const anLeg = (x, y, w, h, fill, hoof, shade, top = "") => {
  const b = y + h;
  return anPart(`M${x} ${y} L${x + 2} ${b - 7} Q${x + 2} ${b} ${x + 9} ${b} L${x + w - 9} ${b} Q${x + w - 2} ${b} ${x + w - 2} ${b - 7} L${x + w} ${y}`, fill,
    `<path d="M${x + w + 4} ${y - 2} Q${x + w * .66} ${y + 12} ${x + w * .64} ${y + 32} V${b + 4} H${x + w + 4}Z" fill="${shade}"/>${top}<rect x="${x - 4}" y="${b - 14}" width="${w + 8}" height="20" fill="${hoof}"/><rect x="${x - 4}" y="${b - 15}" width="${w + 8}" height="3" fill="${AN_INK}" opacity=".55"/>`);
};
/* the top of a near leg, melted into the body (goes inside the body part) */
const anHip = (x, y, w, fill) => anEll(x + w / 2, y - 6, w * .85, 34, fill);
/* a fluffy edge: bumps all the way round an oval */
const anFluff = (cx, cy, rx, ry, n, bump = 1) => {
  const p = i => [cx + rx * Math.cos(i / n * 2 * Math.PI), cy + ry * Math.sin(i / n * 2 * Math.PI)];
  let d = "M" + p(0).map(v => v.toFixed(1)).join(" ");
  for (let i = 1; i <= n; i++) { const a = p(i - 1), b = p(i), r = (Math.hypot(a[0] - b[0], a[1] - b[1]) / 2 * 1.06 * bump).toFixed(1); d += `A${r} ${r} 0 0 1 ${b.map(v => v.toFixed(1)).join(" ")}`; }
  return d + "Z";
};

const ANIMAL_ART = {
  cow: () => {
    const W = "#fffaf2", S = "#e5dcea", B = "#5b4140", BD = "#46302f", H = "#6d6078";
    return `<g class="an-tail">${anLine("M272 118 C296 128 292 160 294 184", 12)}${anLine("M272 118 C296 128 292 160 294 184", 4, W)}${anPart("M294 180 C308 192 306 212 294 222 C282 212 282 192 294 180Z", B, "", 4)}</g>
    ${anLeg(140, 180, 27, 66, S, H, "#d2c7da")}${anLeg(222, 180, 27, 66, S, H, "#d2c7da")}
    ${anPart("M196 196 C194 224 236 224 236 196Z", "#f9a8b4", anEll(226, 214, 14, 10, "#ea8b9c"), 4)}${anLine("M208 215 V223 M222 215 V223", 7)}${anLine("M208 215 V222 M222 215 V222", 3, "#f9a8b4")}
    ${anPart("M92 140 C90 98 122 92 172 94 C230 90 276 92 280 140 C283 186 266 206 226 208 L146 208 C108 206 94 180 92 140Z", W,
      `<path d="M80 188 Q180 206 290 170 L290 220 L80 220Z" fill="${S}"/><path d="M168 84 C160 112 176 134 202 130 C232 128 238 106 232 84Z" fill="${B}"/><path d="M250 108 C236 120 242 148 262 150 L296 150 L296 100 C276 94 260 98 250 108Z" fill="${B}"/>${anHip(110, 190, 30, W)}${anHip(244, 188, 30, W)}<path d="M150 160 C142 176 158 192 176 186 C194 182 188 160 174 158 C164 154 156 152 150 160Z" fill="${B}"/><path d="M178 98 Q200 92 222 98" fill="none" stroke="#7d5d5a" stroke-width="5" stroke-linecap="round"/>`)}
    ${anLeg(110, 194, 30, 58, W, H, S)}${anLeg(244, 192, 30, 60, W, H, S)}
    <g class="an-head">
      ${anPart("M60 62 C48 54 44 40 50 30 C58 40 70 44 78 50Z", "#f3dfb4", '<path d="M40 24 L58 24 L56 44 L40 42Z" fill="#c9a86c"/>', 4)}${anPart("M128 62 C140 54 144 40 138 30 C130 40 118 44 110 50Z", "#f3dfb4", '<path d="M148 24 L130 24 L132 44 L148 42Z" fill="#c9a86c"/>', 4)}
      ${anPart("M56 74 C40 60 16 62 12 74 C14 92 38 98 56 90Z", B, anEll(36, 80, 15, 8, "#f6a9b3"))}${anPart("M132 74 C148 60 172 62 176 74 C174 92 150 98 132 90Z", W, anEll(152, 80, 15, 8, "#f6a9b3"))}
      ${anPart("M52 82 C50 48 74 44 94 44 C114 44 138 48 136 82 C136 108 128 124 124 140 L64 140 C60 124 52 108 52 82Z", W, `<path d="M40 40 H86 C80 60 90 84 82 104 C72 118 56 112 44 108Z" fill="${B}"/><path d="M126 60 Q144 90 122 142 H150 V50Z" fill="${S}"/>`)}
      ${anPart("M78 48 C80 34 90 38 92 30 C98 38 110 34 110 48 C104 60 98 52 94 62 C90 54 82 58 78 48Z", B, "", 4)}
      ${anPart("M48 142 C46 118 70 114 94 114 C118 114 142 118 140 142 C138 166 114 170 94 170 C74 170 50 166 48 142Z", "#f9b4bd", '<path d="M44 150 Q94 176 146 146 V176 H44Z" fill="#ec98a6"/><path d="M66 121 Q92 115 114 120" fill="none" stroke="#ffd5da" stroke-width="5" stroke-linecap="round"/>')}
      ${anEll(76, 134, 6, 8, "#a04d62")}${anEll(112, 134, 6, 8, "#a04d62")}${anLine("M74 151 Q94 164 114 151")}
      ${anEye(74, 92)}${anEye(114, 92)}
    </g>`;
  },
  pig: () => {
    const P = "#ffb3c0", S = "#f191a6", L = "#ffd3da", H = "#8d5a78";
    return `<g class="an-tail">${anLine("M274 138 C300 134 304 112 290 110 C278 110 282 130 298 128 C308 126 310 116 312 110", 12)}${anLine("M274 138 C300 134 304 112 290 110 C278 110 282 130 298 128 C308 126 310 116 312 110", 5, P)}</g>
    ${anLeg(144, 194, 30, 52, S, H, "#dd7b94")}${anLeg(216, 194, 30, 52, S, H, "#dd7b94")}
    ${anPart("M88 150 C86 104 128 92 184 92 C242 92 282 108 282 156 C282 204 250 222 184 222 C124 222 90 200 88 150Z", P, `<path d="M80 184 Q190 228 290 160 V236 H80Z" fill="${S}"/><path d="M156 106 Q196 98 232 108" fill="none" stroke="${L}" stroke-width="9" stroke-linecap="round"/><path d="M244 116 l8 5" stroke="${L}" stroke-width="8" stroke-linecap="round"/>${anHip(116, 202, 33, P)}${anHip(236, 198, 33, P)}`)}
    ${anLeg(116, 206, 33, 46, P, H, S)}${anLeg(236, 204, 33, 48, P, H, S)}
    <g class="an-head">
      ${anPart("M34 118 C32 70 62 54 98 54 C134 54 164 70 162 118 C160 160 134 176 98 176 C62 176 36 160 34 118Z", P, `<path d="M26 146 Q100 196 170 126 V190 H26Z" fill="${S}"/><path d="M80 64 Q98 59 116 64" fill="none" stroke="${L}" stroke-width="7" stroke-linecap="round"/>`)}
      ${anPart("M44 84 C28 74 22 52 30 36 C50 36 72 48 76 66 C68 80 58 86 44 84Z", P, '<path d="M46 80 C36 70 32 56 36 44 C52 48 64 58 68 68Z" fill="#ee829a"/>')}${anPart("M152 84 C168 74 174 52 166 36 C146 36 124 48 120 66 C128 80 138 86 152 84Z", P, '<path d="M150 80 C160 70 164 56 160 44 C144 48 132 58 128 68Z" fill="#ee829a"/>')}
      ${anCheek(52, 136, 12)}${anCheek(144, 136, 12)}
      ${anLine("M76 152 Q98 172 120 152")}
      ${anPart("M64 130 C64 114 80 110 98 110 C116 110 132 114 132 130 C132 146 116 152 98 152 C80 152 64 146 64 130Z", "#ff9bb0", '<path d="M60 138 Q98 158 136 136 V160 H60Z" fill="#ec7f98"/><path d="M78 117 Q98 112 116 117" fill="none" stroke="#ffc9d3" stroke-width="5" stroke-linecap="round"/>')}
      ${anEll(86, 131, 6, 9, "#9c4766")}${anEll(110, 131, 6, 9, "#9c4766")}
      ${anEye(70, 97, 8.5)}${anEye(126, 97, 8.5)}
    </g>`;
  },
  horse: () => {
    const C = "#c07a45", S = "#9d5d33", L = "#dc9d66", M = "#4c3029", ML = "#6d483b", W = "#fff6ea", H = "#4b4258";
    const sock = (x, y) => `<rect x="${x - 6}" y="${y}" width="44" height="40" fill="${W}"/>`;
    return `<g class="an-tail">${anPart("M268 122 C296 116 308 146 302 176 C300 196 308 212 298 230 C284 226 272 206 274 182 C276 162 268 150 262 142Z", M, `<path d="M280 128 C298 144 288 176 294 214" fill="none" stroke="${ML}" stroke-width="5" stroke-linecap="round"/>`)}</g>
    ${anLeg(152, 172, 24, 76, S, H, "#84492a")}${anLeg(226, 172, 24, 76, S, H, "#84492a")}
    ${anPart("M122 44 C104 48 92 64 78 80 C66 92 50 100 42 112 C34 126 42 142 58 142 C74 143 88 134 104 126 C112 140 108 156 112 172 C118 196 136 204 164 200 C190 206 214 204 236 202 C266 202 282 182 280 156 C278 126 258 114 226 118 C204 122 188 122 176 112 C166 82 152 48 122 44Z", C,
      `<path d="M100 168 Q190 214 290 156 V216 H100Z" fill="${S}"/><path d="M104 126 C116 122 124 108 126 96 C130 116 122 134 110 142Z" fill="${S}"/><path d="M206 126 Q236 120 256 130" fill="none" stroke="${L}" stroke-width="7" stroke-linecap="round"/><path d="M112 40 C98 56 84 72 68 86 L56 92 C70 76 86 58 104 42Z" fill="${W}"/><path d="M30 104 C46 100 62 112 66 146 L28 150Z" fill="#e9c4a0"/>${anHip(124, 184, 27, C)}${anHip(246, 180, 28, C)}`)}
    ${anLeg(124, 188, 27, 64, C, H, S, sock(124, 222))}${anLeg(246, 186, 28, 66, C, H, S, sock(246, 222))}
    ${anPart("M98 54 C90 42 90 28 98 18 C109 24 114 36 112 48Z", S, "", 4)}${anPart("M108 52 C102 38 106 22 116 14 C126 22 130 36 126 50Z", C, `<path d="M113 48 C109 38 112 28 116 22 C121 30 122 38 120 48Z" fill="#7d4630"/>`, 4)}
    ${anPart("M120 38 C142 34 158 48 164 62 C176 68 176 82 176 90 C188 98 188 114 190 124 C178 130 168 124 164 116 C156 116 150 108 152 98 C142 96 138 86 142 76 C130 76 122 64 126 56 C116 54 114 42 120 38Z", M, `<path d="M134 46 Q152 54 156 72 M154 78 Q170 88 172 106" fill="none" stroke="${ML}" stroke-width="5" stroke-linecap="round"/>`)}
    ${anPart("M122 38 C108 36 94 46 90 62 C100 64 106 58 108 66 C118 62 124 52 122 38Z", M, "", 4)}
    ${anEye(93, 85, 7.5)}${anCheek(88, 112, 10)}${anEll(51, 117, 4, 5.5, "#6d3f2e")}${anLine("M50 131 Q62 134 72 126")}`;
  },
  sheep: () => {
    const W = "#fffaf0", S = "#e0d8ea", F = "#6a5566", FD = "#54414f", H = "#3f3550";
    const curl = (x, y, s = 1) => `<path d="M${x} ${y} q${8 * s} ${-9 * s} ${14 * s} 0 q${2 * s} ${9 * s} ${-6 * s} ${8 * s}" fill="none" stroke="#c9bdd8" stroke-width="4" stroke-linecap="round"/>`;
    return `${anLeg(148, 192, 23, 54, FD, H, "#453540")}${anLeg(218, 192, 23, 54, FD, H, "#453540")}
    <g class="an-tail">${anPart(anFluff(280, 142, 15, 13, 7), W, "", 5)}</g>
    ${anPart(anFluff(188, 148, 90, 58, 15, 1.04), W, `<path d="M80 176 Q190 232 300 150 V240 H80Z" fill="${S}"/>${curl(150, 118)}${curl(196, 108)}${curl(236, 126)}${curl(172, 150)}${curl(214, 156)}${curl(250, 162)}${curl(186, 186)}${curl(140, 180)}${curl(228, 188)}`)}
    ${anLeg(124, 200, 25, 52, F, H, FD)}${anLeg(238, 198, 25, 54, F, H, FD)}
    <g class="an-head">
      ${anPart("M56 98 C40 88 18 94 12 106 C20 122 44 124 60 114Z", F, anEll(36, 107, 14, 7, "#d99aa6"))}${anPart("M132 98 C148 88 170 94 176 106 C168 122 144 124 128 114Z", F, anEll(152, 107, 14, 7, "#d99aa6"))}
      ${anPart("M54 100 C54 72 72 64 94 64 C116 64 134 72 134 100 C134 134 118 168 94 168 C70 168 54 134 54 100Z", F, `<path d="M118 70 Q132 120 92 172 H150 V70Z" fill="${FD}"/>${anEll(94, 158, 27, 20, "#8a7285")}`)}
      ${anPart(anFluff(94, 68, 36, 19, 10, 1.05), W, `<path d="M50 76 Q94 96 140 70 V100 H50Z" fill="${S}"/>${curl(76, 66, .9)}${curl(100, 64, .9)}`)}
      <circle cx="75" cy="109" r="13" fill="#fff"/><circle cx="113" cy="109" r="13" fill="#fff"/>${anEye(77, 110, 8)}${anEye(111, 110, 8)}
      <path d="M85 140 Q94 135 103 140 Q100 149 94 149 Q88 149 85 140Z" fill="${AN_INK}"/>${anLine("M94 148 V153 M83 153 Q94 163 105 153", 3.5)}${anCheek(67, 132, 8)}${anCheek(121, 132, 8)}
    </g>`;
  },
  chicken: () => {
    const C = "#d9713a", S = "#b45328", L = "#f29a5c", T = "#7a3526", R = "#ee4444", O = "#f7a823";
    const foot = x => { const d = `M${x} 206 V244 M${x} 244 L${x - 18} 251 M${x} 244 L${x - 2} 253 M${x} 244 L${x + 14} 251`; return anLine(d, 12) + anLine(d, 5, O); };
    const f = (x, y) => `<path d="M${x} ${y} q8 10 16 0" fill="none" stroke="${S}" stroke-width="4" stroke-linecap="round"/>`;
    return `${foot(150)}${foot(188)}
    <g class="an-tail">${anPart("M226 142 C232 104 248 78 274 66 C284 76 282 90 276 98 C290 94 302 102 300 114 C296 122 288 126 284 128 C296 130 302 140 296 150 C276 166 250 176 230 176Z", T, '<path d="M240 146 Q252 106 274 78 M246 154 Q268 122 294 112 M250 162 Q272 146 294 142" fill="none" stroke="#a24f36" stroke-width="5" stroke-linecap="round"/>')}</g>
    ${anPart("M92 66 C108 48 138 54 142 82 C146 106 164 118 192 122 C216 126 236 128 250 138 C258 178 232 218 178 220 C120 222 82 190 84 144 C84 116 80 88 92 66Z", C,
      `<path d="M76 172 Q160 238 262 160 V232 H76Z" fill="${S}"/>${anEll(112, 158, 22, 32, L, 'opacity=".55"')}${f(94, 140)}${f(114, 150)}${f(96, 164)}${f(118, 174)}${f(108, 190)}<path d="M84 104 q10 10 18 0 q10 10 18 0 q10 10 24 -2" fill="none" stroke="${S}" stroke-width="4" stroke-linecap="round"/>`)}
    <g class="an-wing">${anPart("M144 146 C168 130 212 134 230 150 C236 160 230 166 224 168 C226 178 216 184 208 182 C206 192 194 196 184 192 C160 192 140 172 144 146Z", "#c25f30", `<path d="M158 150 Q184 142 212 152 M162 164 Q184 158 206 168 M170 178 Q182 174 192 180" fill="none" stroke="${L}" stroke-width="5" stroke-linecap="round"/>`)}</g>
    <g class="an-head">${anPart("M92 62 C80 52 84 36 96 40 C94 24 112 20 114 34 C122 22 138 30 132 44 C144 42 144 58 134 62 C120 54 104 54 92 62Z", R, '<path d="M88 60 Q112 44 140 56 V66 H88Z" fill="#cc2f3b"/>', 4)}
      ${anPart("M88 78 C74 78 62 86 56 94 C68 100 80 102 90 98Z", O, '<path d="M54 94 Q74 92 92 90 V104 H54Z" fill="#dd8516"/>', 4)}
      ${anPart("M86 98 C74 104 72 122 82 126 C92 126 96 110 94 100Z", R, '<path d="M86 104 C94 112 90 124 82 128 H98 V100Z" fill="#cc2f3b"/>', 4)}
      ${anEye(109, 79, 7.5)}${anCheek(116, 97, 8)}</g>`;
  },
  duck: () => {
    const W = "#fffdf6", S = "#dcdcee", O = "#ffa62b", OD = "#e5801a";
    const foot = x => anLine(`M${x} 210 V240`, 13) + anLine(`M${x} 210 V240`, 6, O) + anPart(`M${x + 5} 236 L${x - 26} 246 Q${x - 28} 253 ${x - 20} 253 L${x + 10} 253 Q${x + 14} 246 ${x + 5} 236Z`, O, `<path d="M${x - 2} 240 L${x - 14} 253 M${x + 2} 240 L${x} 253" stroke="${OD}" stroke-width="3"/>`, 4);
    return `${foot(156)}${foot(196)}
    ${anPart("M84 82 C82 50 104 36 128 38 C154 40 166 62 160 86 C156 104 150 116 164 122 C190 132 222 130 250 116 C264 108 280 104 290 98 C296 118 288 150 274 172 C256 204 218 220 176 218 C124 216 92 190 96 152 C98 134 108 124 104 112 C92 106 86 96 84 82Z", W,
      `<path d="M88 178 Q180 226 296 120 V232 H88Z" fill="${S}"/><path d="M98 118 Q124 130 152 112" fill="none" stroke="${S}" stroke-width="7" stroke-linecap="round"/><path d="M108 164 q8 9 15 0 M118 182 q8 9 15 0" fill="none" stroke="#c4c3de" stroke-width="4" stroke-linecap="round"/>`)}
    <g class="an-wing">${anPart("M152 154 C172 136 218 140 262 138 C262 152 254 160 246 162 C246 174 236 180 228 180 C224 192 210 196 198 194 C172 196 148 180 152 154Z", W, `<path d="M150 178 Q206 196 262 150 V204 H150Z" fill="${S}"/><path d="M170 160 Q200 154 232 156 M176 175 Q198 170 218 173" fill="none" stroke="#c4c3de" stroke-width="5" stroke-linecap="round"/>`)}</g>
    <g class="an-head">${anPart("M92 74 C76 74 66 84 48 84 C36 86 36 98 46 102 C62 110 86 108 98 98 C102 90 100 78 92 74Z", O, `<path d="M36 95 Q70 102 104 88 V114 H36Z" fill="${OD}"/>`)}${anLine("M46 94 Q72 99 92 90", 3.5)}${anEll(76, 83, 3, 2.2, "#a4510f")}
      ${anEye(118, 74, 8.5)}${anCheek(120, 97, 10)}</g>`;
  }
};
const animalArt = (k, cls = "", shade = false) => `<svg class="animal an-${k} ${cls}" viewBox="0 0 320 264" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${shade ? '<ellipse cx="172" cy="249" rx="112" ry="13" fill="rgba(43,35,80,.2)"/>' : ""}<g class="an-all">${ANIMAL_ART[k]()}</g></svg>`;

/* ---------- pets, backyard, forest and wild animals ---------- */
/* a leg with a soft paw that points the way the animal is facing */
const anPaw = (x, y, w, h, fill, shade, tip = "") => {
  const b = y + h;
  return anPart(`M${x} ${y} L${x + 2} ${b - 17} C${x - 10} ${b - 16} ${x - 11} ${b} ${x} ${b} L${x + w - 7} ${b} Q${x + w} ${b} ${x + w - 1} ${b - 9} L${x + w} ${y}`, fill,
    `<path d="M${x + w + 4} ${y - 2} Q${x + w * .66} ${y + 12} ${x + w * .64} ${y + 32} V${b + 4} H${x + w + 4}Z" fill="${shade}"/>${tip ? `<rect x="${x - 14}" y="${b - 20}" width="${w + 20}" height="24" fill="${tip}"/>` : ""}`) + anLine(`M${x + 1} ${b - 1} V${b - 8} M${x + 9} ${b - 1} V${b - 8}`, 3);
};
const anNose = (x, y, r = 9, c = AN_INK) => `<path d="M${x - r} ${y - r * .4} Q${x} ${y - r * .95} ${x + r} ${y - r * .4} Q${x + r * .7} ${y + r * .65} ${x} ${y + r * .8} Q${x - r * .7} ${y + r * .65} ${x - r} ${y - r * .4}Z" fill="${c}"/><ellipse cx="${x - r * .3}" cy="${y - r * .3}" rx="${r * .3}" ry="${r * .16}" fill="#fff" opacity=".7"/>`;
const anSmile = (x, y, w = 14) => anLine(`M${x} ${y} V${y + 5} M${x - w} ${y + 4} Q${x - w * .5} ${y + 14} ${x} ${y + 5} Q${x + w * .5} ${y + 14} ${x + w} ${y + 4}`, 3.6);
const anRing = (x, y, r = 12) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/>`;
/* a four-legged body like the cow's; the head, tail and markings make each one different */
const AN_BODY = "M98 146 C96 108 126 98 174 101 C232 96 270 102 275 146 C278 188 258 210 222 211 L150 211 C112 208 98 186 98 146Z";
const anQuad = o => {
  const hoofed = !!o.hoof, leg = (x, y, w, h, f, s) => hoofed ? anLeg(x, y, w, h, f, o.hoof, s) : anPaw(x, y, w, h, f, s, o.tip);
  const w = o.lw || 28, y = o.ly || 196, near = o.near || [112, 240], far = o.far || [146, 212];
  return `<g class="an-tail">${o.tail || ""}</g>${far.map(x => leg(x, y - 12, w - 3, 246 - y + 12, o.shade, o.dark || o.shade)).join("")}
  ${anPart(o.body || AN_BODY, o.fill, `<path d="M80 ${o.sy || 184} Q184 232 300 ${(o.sy || 184) - 22} V260 H80Z" fill="${o.belly || o.shade}"/>${o.marks || ""}${o.nohip ? "" : near.map(x => anHip(x, y, w, o.fill)).join("")}${o.over || ""}`)}
  ${near.map(x => leg(x, y + 2, w, 250 - y, o.leg || o.fill, o.shade)).join("")}${o.after || ""}<g class="an-head">${o.head}</g>`;
};

Object.assign(ANIMAL_ART, {
  dog: () => { const W = "#fffaf2", S = "#e6dbe0", B = "#b4703c", D = "#8f532a";
    return anQuad({ fill: W, shade: S, dark: "#d3c6d2", sy: 190,
      tail: anPart("M258 128 C276 118 288 98 288 72 C298 62 310 72 308 88 C306 118 292 142 270 152Z", B, '<path d="M280 60 H316 V92 Q298 86 282 92Z" fill="#fffaf2"/>'),
      marks: `<path d="M150 92 C146 130 166 152 198 150 C226 148 240 160 262 156 L290 150 V90Z" fill="${B}"/><path d="M176 108 Q210 102 244 110" fill="none" stroke="#d29158" stroke-width="7" stroke-linecap="round"/>`,
      head: `${anPart("M52 96 C50 58 74 48 96 48 C118 48 142 58 140 96 C140 132 122 156 96 156 C70 156 52 132 52 96Z", B, '<path d="M88 40 H104 C102 70 106 88 118 104 L150 170 H44 L74 104 C86 88 90 70 88 40Z" fill="#fffaf2"/><path d="M44 148 Q96 172 148 140 V170 H44Z" fill="#e6dbe0"/>')}
      ${anPart("M60 60 C38 54 24 78 26 112 C28 134 48 136 54 116 C58 100 58 84 66 70Z", D, '<path d="M36 78 Q30 98 36 116" fill="none" stroke="#b4703c" stroke-width="5" stroke-linecap="round"/>')}${anPart("M132 60 C154 54 168 78 166 112 C164 134 144 136 138 116 C134 100 134 84 126 70Z", D, '<path d="M156 78 Q162 98 156 116" fill="none" stroke="#b4703c" stroke-width="5" stroke-linecap="round"/>')}
      ${anPart("M86 136 Q96 142 106 136 C108 152 102 158 96 158 C90 158 84 152 86 136Z", "#ff8b9b", '<path d="M96 138 V150" stroke="#d9566d" stroke-width="3"/>', 3.5)}${anNose(96, 116, 12)}${anSmile(96, 126, 17)}${anEye(74, 94)}${anEye(118, 94)}
      ${anPart("M66 156 Q96 172 128 154 L130 164 Q96 184 66 166Z", "#e8433f", "", 4)}<circle cx="98" cy="178" r="8" fill="#ffd21f" stroke="${AN_INK}" stroke-width="3.5"/>` }); },
  cat: () => { const O = "#f39a3d", S = "#d97a22", C = "#fff3dd", st = "#c8641a";
    return anQuad({ fill: O, shade: S, dark: "#bf6417", lw: 25,
      tail: anLine("M262 136 C300 136 306 104 290 82 C280 66 292 50 302 56", 25) + anLine("M262 136 C300 136 306 104 290 82 C280 66 292 50 302 56", 15, O) + anLine("M290 118 l14 -7 M286 88 l12 -8 M285 68 l12 2", 6, st),
      body: "M100 150 C98 116 128 106 174 108 C230 102 266 108 270 150 C272 188 254 208 220 209 L150 209 C112 206 100 186 100 150Z",
      marks: `<path d="M168 100 q-4 20 4 32 M194 98 q-4 22 4 36 M220 98 q-4 22 4 34 M246 104 q-6 18 0 28" fill="none" stroke="${st}" stroke-width="9" stroke-linecap="round"/>`,
      head: `${anPart("M50 84 L44 32 Q68 38 84 58Z", O, '<path d="M54 74 L51 43 Q66 50 74 62Z" fill="#f9aab2"/>')}${anPart("M142 84 L148 32 Q124 38 108 58Z", O, '<path d="M138 74 L141 43 Q126 50 118 62Z" fill="#f9aab2"/>')}
      ${anPart("M44 104 C44 70 68 54 96 54 C124 54 148 70 148 104 C148 136 124 154 96 154 C68 154 44 136 44 104Z", O, `<path d="M96 48 V72 M80 50 L83 68 M112 50 L109 68 M38 104 h18 M40 120 l17 -3 M154 104 h-18 M152 120 l-17 -3" fill="none" stroke="${st}" stroke-width="7" stroke-linecap="round"/><path d="M60 146 C62 116 82 112 96 120 C110 112 130 116 132 146 L128 166 H64Z" fill="${C}"/>`)}
      ${anNose(96, 118, 9, "#ec6f86")}${anSmile(96, 125, 14)}${anLine("M58 122 L26 116 M58 131 L28 134 M134 122 L166 116 M134 131 L164 134", 3)}${anEye(73, 98, 9)}${anEye(119, 98, 9)}` }); },
  rabbit: () => { const G = "#c9a98c", S = "#a98668", C = "#fff6ea";
    return `<g class="an-tail">${anPart(anFluff(258, 200, 20, 18, 8), C, '<path d="M236 206 Q260 226 284 200 V224 H236Z" fill="#e2d6de"/>')}</g>
    ${anPart("M104 178 C104 142 140 120 178 122 C228 124 256 158 252 200 C250 232 228 246 196 248 L138 248 C112 244 104 210 104 178Z", G, `<path d="M96 226 Q180 260 262 196 V260 H96Z" fill="${S}"/><path d="M98 160 C124 170 134 200 126 252 H96Z" fill="${C}"/><path d="M172 134 Q204 134 224 154" fill="none" stroke="#e0c5aa" stroke-width="7" stroke-linecap="round"/>`)}
    ${anPart("M178 252 C164 244 170 228 186 228 C176 200 194 178 216 180 C242 184 250 212 242 234 C238 248 228 252 218 252Z", G, `<path d="M170 246 Q210 250 244 224 V256 H170Z" fill="${S}"/>`)}${anLine("M182 251 v-8 M193 251 v-9", 3)}
    ${anPaw(116, 206, 25, 46, G, S)}
    <g class="an-head">${anPart("M84 74 C62 46 58 14 70 6 C86 4 100 34 102 66Z", G, '<path d="M88 66 C72 44 68 22 74 16 C84 20 92 42 95 64Z" fill="#f7b3b9"/>')}${anPart("M112 66 C110 34 122 4 138 6 C150 14 148 46 128 76Z", G, '<path d="M118 64 C118 42 126 20 134 16 C140 22 138 46 124 68Z" fill="#f7b3b9"/>')}
    ${anPart("M54 112 C54 80 78 62 106 62 C134 62 158 80 158 112 C158 144 136 162 106 162 C76 162 54 144 54 112Z", G, `<path d="M72 152 C72 126 90 120 106 126 C122 120 140 126 140 152 L136 172 H76Z" fill="${C}"/><path d="M92 72 Q106 68 120 72" fill="none" stroke="#e0c5aa" stroke-width="7" stroke-linecap="round"/>`)}
    ${anPart("M99 138 H113 V150 Q106 154 99 150Z", "#fff", '<path d="M106 136 V154" stroke="#2b2350" stroke-width="2.5"/>', 3)}${anNose(106, 122, 8, "#ec7b8c")}${anSmile(106, 129, 14)}${anEye(82, 105, 9)}${anEye(130, 105, 9)}${anCheek(70, 126)}${anCheek(142, 126)}${anLine("M80 134 L54 132 M132 134 L158 132", 2.6)}</g>`; },
  hamster: () => { const O = "#eeb06a", S = "#cf8a45", C = "#fff6e6";
    return `${anPart("M74 178 C72 128 110 96 160 96 C210 96 248 128 246 178 C246 224 214 248 160 248 C106 248 74 224 74 178Z", O, `<path d="M206 100 C250 140 246 220 186 256 H262 V96Z" fill="${S}"/>${anEll(158, 202, 58, 58, C)}<path d="M104 236 Q160 266 214 234 V260 H100Z" fill="#e8dae0"/>`)}
    ${anPart("M112 252 C94 252 92 238 106 236 L130 236 C142 240 138 252 128 252Z", "#f9b4b8", "", 4)}${anPart("M192 252 C182 252 178 240 190 236 L214 236 C228 238 226 252 208 252Z", "#f9b4b8", "", 4)}
    <g class="an-head">${anPart("M88 84 C68 78 66 48 84 42 C104 38 116 54 114 70Z", O, anEll(90, 62, 11, 13, "#f7aab2"))}${anPart("M232 84 C252 78 254 48 236 42 C216 38 204 54 206 70Z", O, anEll(230, 62, 11, 13, "#f7aab2"))}
    ${anPart("M72 124 C70 78 110 54 160 54 C210 54 250 78 248 124 C248 162 212 178 160 178 C108 178 72 162 72 124Z", O, `<path d="M160 46 C146 80 146 96 160 108 C174 96 174 80 160 46Z" fill="${C}"/><path d="M62 150 C78 116 120 110 160 124 C200 110 242 116 258 150 L236 190 H84Z" fill="${C}"/>`)}
    ${anCheek(100, 142, 14)}${anCheek(220, 142, 14)}${anNose(160, 122, 8, "#ec7b8c")}${anSmile(160, 129, 13)}${anEye(124, 108, 10)}${anEye(196, 108, 10)}${anLine("M112 128 L78 124 M112 137 L80 142 M208 128 L242 124 M208 137 L240 142", 2.8)}</g>
    <g class="an-hands">${anPart("M160 176 C176 184 176 208 160 218 C144 208 144 184 160 176Z", "#5b5360", '<path d="M154 184 Q150 196 155 208 M166 184 Q170 196 165 208" stroke="#e9e2ee" stroke-width="4" fill="none" stroke-linecap="round"/>', 4)}${anPart("M106 188 C122 178 144 184 150 194 C152 204 144 208 136 206 C124 212 106 208 106 188Z", O, "", 4.5)}${anPart("M214 188 C198 178 176 184 170 194 C168 204 176 208 184 206 C196 212 214 208 214 188Z", O, "", 4.5)}</g>`; },
  goldfish: () => { const O = "#ff9433", D = "#e96a17", L = "#ffc46b";
    return `<path d="M58 86 C20 128 28 214 84 246 H236 C292 214 300 128 262 86Z" fill="#dff4ff"/>${anPart("M40 118 Q100 106 160 118 T280 118 C300 164 284 220 236 246 H84 C36 220 20 164 40 118Z", "#86d3f3", '<path d="M30 214 Q90 200 160 214 T300 208 V260 H30Z" fill="#f4d58c"/><g fill="#d8a95a"><circle cx="78" cy="232" r="7"/><circle cx="112" cy="226" r="5"/><circle cx="170" cy="234" r="8"/><circle cx="214" cy="224" r="6"/><circle cx="246" cy="230" r="5"/></g><path d="M254 218 C240 190 264 176 250 146 M266 214 C262 196 276 186 268 164" fill="none" stroke="#3f9f56" stroke-width="8" stroke-linecap="round"/><circle cx="62" cy="142" r="6" fill="none" stroke="#fff" stroke-width="3"/><circle cx="52" cy="126" r="4" fill="none" stroke="#fff" stroke-width="3"/>', 4)}
    <g class="an-head an-swim"><g class="an-tail">${anPart("M194 168 C212 146 236 130 246 138 C250 152 238 162 232 170 C240 180 250 194 242 204 C228 208 208 190 194 176Z", D, `<path d="M208 166 L236 148 M208 172 H226 M208 177 L234 194" stroke="${L}" stroke-width="4" stroke-linecap="round"/>`, 4.5)}</g>
    ${anPart("M116 136 C126 112 156 110 176 132 L170 146Z", D, `<path d="M132 134 L142 122 M148 134 L158 126" stroke="${L}" stroke-width="4" stroke-linecap="round"/>`, 4.5)}
    ${anPart("M76 172 C78 142 106 128 138 130 C172 132 196 152 202 172 C194 194 170 210 138 210 C106 210 78 200 76 172Z", O, `<path d="M70 186 Q140 222 206 176 V216 H70Z" fill="${D}"/><path d="M136 150 q9 8 0 17 M154 148 q9 8 0 17 M172 152 q8 8 0 15 M144 172 q9 8 0 17 M162 171 q9 8 0 16" fill="none" stroke="${L}" stroke-width="4" stroke-linecap="round"/>`)}
    ${anPart("M132 184 C146 182 162 194 160 206 C146 210 130 200 132 184Z", L, "", 4)}${anRing(100, 162, 13)}${anEye(99, 163, 8)}${anLine("M78 182 Q88 192 98 186", 3.6)}${anCheek(112, 184, 7)}</g>
    <path d="M58 86 C20 128 28 214 84 246 H236 C292 214 300 128 262 86" fill="none" stroke="${AN_INK}" stroke-width="5" stroke-linejoin="round"/>${anPart("M50 74 H270 Q276 86 270 94 H50 Q44 86 50 74Z", "#f1fbff", "")}<path d="M50 126 Q38 162 54 196" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".85"/>`; },
  turtle: () => { const G = "#7cc65a", D = "#58a33f", B = "#a8743c", BD = "#80532a", L = "#d3a263";
    const f = (x, w = 38) => anPart(`M${x} 196 C${x - 8} 216 ${x - 12} 232 ${x - 8} 246 Q${x - 6} 252 ${x + 2} 252 L${x + w - 8} 252 Q${x + w} 250 ${x + w} 240 L${x + w + 2} 196Z`, G, `<path d="M${x + w * .6} 190 V256 H${x + w + 8} V190Z" fill="${D}"/><circle cx="${x + 8}" cy="222" r="4" fill="${D}"/>`) + anLine(`M${x} 251 v-7 M${x + 9} 251 v-7`, 3);
    return `<g class="an-tail">${anPart("M278 204 C296 204 306 214 310 222 C296 226 282 224 270 218Z", G)}</g>${f(150, 32)}${f(212, 32)}
    ${anPart("M92 206 C84 116 140 80 190 80 C246 80 294 126 290 206Z", B, `<path d="M84 190 Q190 220 296 180 V214 H84Z" fill="${BD}"/><g fill="${L}" stroke="${BD}" stroke-width="5" stroke-linejoin="round"><path d="M190 92 L222 108 L218 142 L190 154 L162 142 L158 108Z"/><path d="M146 114 L152 146 L130 166 L106 156 C112 136 128 120 146 114Z"/><path d="M234 114 L228 146 L250 166 L276 156 C270 136 252 120 234 114Z"/><path d="M160 154 L186 166 V192 H134 L138 172Z"/><path d="M220 154 L196 166 V192 H246 L242 172Z"/></g>`)}
    ${anPart("M84 196 H296 Q304 208 294 216 H88 Q76 208 84 196Z", L, '<path d="M80 208 H300 V220 H80Z" fill="#b8854a"/>')}${f(112)}${f(240)}
    <g class="an-head">${anPart("M108 210 C88 206 84 186 78 178 C52 182 24 166 24 134 C24 104 48 90 70 92 C98 94 112 116 110 142 C110 160 118 178 126 192Z", G, `<path d="M20 160 Q64 196 114 140 L130 214 H84Z" fill="${D}"/><circle cx="82" cy="106" r="5" fill="${D}"/><circle cx="96" cy="118" r="4" fill="${D}"/>`)}${anEye(58, 128, 9)}${anLine("M30 148 Q46 164 68 156")}${anCheek(80, 148)}</g>`; },
  robin: () => { const B = "#8a6a52", D = "#6c4f3b", R = "#f0672f", foot = x => { const d = `M${x} 206 V244 M${x} 244 L${x - 16} 251 M${x} 244 L${x} 253 M${x} 244 L${x + 14} 251`; return anLine(d, 10) + anLine(d, 4.5, "#c98a4b"); };
    return `${foot(150)}${foot(182)}<g class="an-tail">${anPart("M226 158 L304 176 Q314 184 304 192 L292 196 Q290 204 280 202 L218 190Z", D, `<path d="M236 170 L300 185 M234 180 L284 194" stroke="${B}" stroke-width="4"/>`)}</g>
    ${anPart("M72 104 C70 66 98 46 128 48 C160 50 176 74 184 100 C200 122 232 136 244 164 C248 194 214 214 168 216 C110 218 72 176 78 138 C74 126 72 116 72 104Z", B, `<path d="M66 116 C96 118 118 130 128 156 C136 180 126 206 112 220 H60Z" fill="${R}"/><path d="M84 200 C120 188 190 200 232 180 L230 224 H90Z" fill="#fff3e4"/><path d="M80 140 q7 7 14 0 M96 158 q7 7 14 0 M86 176 q7 7 14 0" fill="none" stroke="#ff9560" stroke-width="4" stroke-linecap="round"/>`)}
    <g class="an-wing">${anPart("M144 132 C172 122 214 142 246 176 C238 186 226 186 220 184 C214 194 198 194 192 190 C162 190 138 160 144 132Z", D, `<path d="M160 144 Q190 150 220 172 M164 162 Q184 168 200 180" fill="none" stroke="#a98870" stroke-width="5" stroke-linecap="round"/>`)}</g>
    <g class="an-head">${anPart("M76 92 C62 92 48 100 42 106 C52 112 68 114 78 108Z", "#f7b72f", '<path d="M38 106 Q60 104 82 102 V118 H38Z" fill="#dd9417"/>', 4)}${anRing(108, 88, 13)}${anEye(107, 89, 8.5)}${anCheek(112, 112)}</g>`; },
  squirrel: () => { const R = "#c96a34", D = "#a34f22", C = "#ffe9cf", L = "#e58c50";
    return `<g class="an-tail">${anPart("M206 236 C176 200 196 170 218 146 C238 122 214 104 206 82 C200 50 236 22 268 40 C306 62 308 118 292 160 C280 200 256 236 226 246Z", R, `<path d="M268 30 C322 80 300 190 226 250 H320 V30Z" fill="${D}"/><path d="M234 60 C262 62 264 96 256 126 C248 154 226 172 222 200" fill="none" stroke="${L}" stroke-width="12" stroke-linecap="round"/>`)}</g>
    ${anPart("M102 196 C100 158 124 138 158 140 C200 142 226 174 222 214 C220 240 204 250 180 250 L128 250 C108 246 102 222 102 196Z", R, `${anEll(130, 204, 28, 42, C)}<path d="M150 254 Q204 246 228 196 V260 H150Z" fill="${D}"/>`)}
    ${anPart("M146 252 C132 250 134 236 148 234 C150 206 172 194 190 202 C212 214 212 244 194 252Z", R, `<path d="M140 248 Q180 250 206 218 V256 H140Z" fill="${D}"/>`)}${anLine("M148 251 v-8 M158 251 v-9", 3)}${anPart("M112 252 C98 250 98 238 112 236 L132 238 L134 252Z", R, "", 4.5)}
    <g class="an-head">${anPart("M82 74 C70 50 74 28 84 22 C98 30 108 46 108 62Z", R, '<path d="M88 66 C80 50 82 40 86 34 C94 42 100 52 100 60Z" fill="#f0a98d"/>')}${anPart("M136 62 C138 44 148 28 162 24 C170 34 170 54 158 76Z", R, '<path d="M144 62 C146 50 152 40 158 36 C162 44 160 56 152 68Z" fill="#f0a98d"/>')}
    ${anPart("M66 106 C66 76 92 58 120 58 C150 58 174 78 172 108 C170 138 148 152 118 152 C88 152 66 134 66 106Z", R, `<path d="M76 142 C76 118 98 112 116 118 C134 112 156 118 156 142 L148 162 H84Z" fill="${C}"/><path d="M104 68 Q120 64 136 68" fill="none" stroke="${L}" stroke-width="7" stroke-linecap="round"/>`)}${anNose(116, 114, 8)}${anSmile(116, 121, 12)}${anEye(94, 100, 9)}${anEye(142, 100, 9)}${anCheek(84, 122, 8)}${anCheek(152, 122, 8)}</g>
    <g class="an-hands">${anPart("M88 184 C88 206 104 218 112 218 C120 218 134 206 134 184Z", "#c98b45", '<path d="M118 180 H140 V220 H116Z" fill="#a66d2e"/>', 4)}${anPart("M84 186 C82 170 96 164 111 164 C126 164 140 170 138 186Z", "#7d5230", '<path d="M88 176 h48 M100 166 v18 M122 166 v18" stroke="#5f3c22" stroke-width="3"/>', 4)}${anLine("M111 164 v-8", 5)}${anPart("M168 178 C152 172 134 184 128 196 C128 206 138 208 144 204 C156 206 170 198 174 188Z", R, "", 4.5)}${anPart("M100 176 C86 180 82 194 88 202 C96 208 104 202 104 194Z", R, "", 4.5)}</g>`; },
  frog: () => { const G = "#6cc24a", D = "#4a9c35", L = "#a5e07c", C = "#e9f7bd";
    const hind = f => `<g${f ? ' transform="matrix(-1 0 0 1 320 0)"' : ""}>${anPart("M84 176 C54 168 30 194 38 222 C44 238 62 240 76 236 L108 234 C120 214 110 184 84 176Z", G, `<path d="M36 214 Q70 236 116 210 V244 H36Z" fill="${D}"/><circle cx="66" cy="194" r="7" fill="${D}"/><circle cx="84" cy="206" r="5" fill="${D}"/>`)}${anPart("M30 252 C16 250 18 238 32 236 L96 234 C108 238 106 252 94 252Z", G, `<path d="M20 246 H110 V256 H20Z" fill="${D}"/>`)}${anLine("M38 251 v-6 M54 251 v-6", 3)}</g>`;
    return `${hind(0)}${hind(1)}${anPart("M84 190 C84 148 116 128 160 128 C204 128 236 148 236 190 C236 226 204 244 160 244 C116 244 84 226 84 190Z", G, `${anEll(160, 212, 52, 42, C)}<path d="M206 130 Q240 180 200 250 H250 V130Z" fill="${D}"/>`)}
    ${[104, 188].map(x => anPart(`M${x} 196 L${x + 2} 234 C${x - 12} 236 ${x - 10} 252 ${x + 2} 252 H${x + 28} C${x + 38} 252 ${x + 38} 236 ${x + 26} 234 L${x + 28} 196`, G, `<path d="M${x + 18} 190 V256 H${x + 40} V190Z" fill="${D}"/>`) + anLine(`M${x + 8} 251 v-7 M${x + 18} 251 v-7`, 3)).join("")}
    <g class="an-head">${anPart("M58 128 C54 108 66 92 80 90 C76 62 118 50 126 82 Q160 74 194 82 C202 50 244 62 240 90 C254 92 266 108 262 128 C256 172 210 186 160 186 C110 186 64 172 58 128Z", G, `<path d="M52 146 Q160 218 268 140 V196 H52Z" fill="${C}"/><path d="M136 94 Q160 88 184 94" fill="none" stroke="${L}" stroke-width="8" stroke-linecap="round"/><circle cx="142" cy="112" r="5" fill="${D}"/><circle cx="182" cy="110" r="6" fill="${D}"/><circle cx="160" cy="102" r="4" fill="${D}"/>`)}
    ${anRing(102, 88, 17)}${anRing(218, 88, 17)}<circle cx="102" cy="88" r="17" fill="none" stroke="${AN_INK}" stroke-width="4"/><circle cx="218" cy="88" r="17" fill="none" stroke="${AN_INK}" stroke-width="4"/>${anEye(103, 89, 10)}${anEye(217, 89, 10)}${anLine("M66 140 Q160 184 254 140")}${anCheek(88, 134, 11)}${anCheek(232, 134, 11)}${anLine("M152 128 v3 M168 128 v3", 5)}</g>`; },
  butterfly: () => { const O = "#ff9f2e", Y = "#ffd34d", K = "#463769";
    const wing = f => `<g${f ? ' transform="matrix(-1 0 0 1 320 0)"' : ""}><g class="an-wing">${anPart("M154 150 C140 100 84 38 44 50 C12 62 20 134 58 154 C88 168 128 166 154 156Z", O, `<path d="M154 152 C120 130 84 92 58 60 M154 154 C120 146 70 130 34 104 M154 156 C120 160 86 160 60 152" fill="none" stroke="${K}" stroke-width="5"/><path d="M44 44 C6 58 14 138 58 160 L62 146 C32 130 30 78 50 64 C72 58 98 82 112 98 L120 88 C100 60 66 36 44 44Z" fill="${K}"/><g fill="#fff"><circle cx="34" cy="76" r="4.500"/><circle cx="30" cy="98" r="4.500"/><circle cx="36" cy="120" r="4.500"/><circle cx="52" cy="56" r="4.500"/><circle cx="76" cy="60" r="4"/><circle cx="50" cy="142" r="4"/></g>`)}${anPart("M156 160 C124 158 84 164 70 188 C60 212 80 234 104 230 C132 224 150 194 158 170Z", Y, `<path d="M156 164 C128 176 104 196 92 224 M156 162 C126 164 96 174 76 192" fill="none" stroke="${K}" stroke-width="4.500"/><path d="M66 184 C52 214 78 244 108 236 L112 222 C94 226 78 214 84 196Z" fill="${K}"/><circle cx="76" cy="208" r="4" fill="#fff"/><circle cx="90" cy="226" r="4" fill="#fff"/>`)}</g></g>`;
    return `<g class="an-hover">${wing(0)}${wing(1)}${anLine("M154 106 C146 84 132 72 120 70 M166 106 C174 84 188 72 200 70", 4)}<circle cx="119" cy="70" r="6" fill="${AN_INK}"/><circle cx="201" cy="70" r="6" fill="${AN_INK}"/>
    ${anPart("M148 148 C144 176 148 214 160 226 C172 214 176 176 172 148Z", "#7a5bb0", '<path d="M140 172 h40 M140 188 h40 M144 204 h32" stroke="#5c418d" stroke-width="5"/>', 4.5)}<g class="an-head">${anPart("M136 124 C136 106 148 100 160 100 C172 100 184 106 184 124 C184 144 172 152 160 152 C148 152 136 144 136 124Z", "#9474cc", '<path d="M130 136 Q160 160 190 132 V160 H130Z" fill="#7a5bb0"/>', 4.5)}${anEye(150, 122, 6)}${anEye(170, 122, 6)}${anLine("M152 136 Q160 143 168 136", 3.4)}</g></g>`; },
  bee: () => { const Y = "#ffcf33", D = "#eda91c", K = "#4a3a4e";
    return `<g class="an-hover"><g class="an-wing">${anPart("M176 106 C166 62 192 24 222 34 C250 46 236 92 196 112Z", "#e4f5ff", '<path d="M190 100 C190 76 202 58 218 50 M196 102 C206 88 218 80 230 76" fill="none" stroke="#a9d3ea" stroke-width="4"/>')}${anPart("M160 106 C128 74 124 34 150 26 C180 20 192 66 184 108Z", "#f2fbff", '<path d="M170 98 C156 74 150 56 154 42 M176 98 C176 78 172 62 168 52" fill="none" stroke="#a9d3ea" stroke-width="4"/>')}</g>
    ${anPart("M268 150 L294 158 L270 170Z", K, "", 4)}${anLine("M128 206 q-8 14 -16 20 M156 212 q-4 14 -12 24 M186 212 q0 14 -8 26", 5)}
    ${anPart("M98 156 C98 118 136 100 184 102 C240 104 280 128 280 160 C278 196 236 216 186 216 C134 216 98 196 98 156Z", Y, `<path d="M90 186 Q190 236 288 176 V226 H90Z" fill="${D}"/><path d="M164 90 Q148 158 168 226 H194 Q174 158 190 90Z M216 90 Q204 158 218 226 H242 Q230 158 240 90Z" fill="${K}"/><path d="M116 124 Q134 112 152 110" fill="none" stroke="#ffe88f" stroke-width="7" stroke-linecap="round"/>`)}
    <g class="an-head">${anLine("M74 108 C66 88 54 80 42 82 M102 104 C102 84 94 72 84 68", 4)}<circle cx="41" cy="82" r="6" fill="${AN_INK}"/><circle cx="83" cy="67" r="6" fill="${AN_INK}"/>${anPart("M44 148 C44 118 66 102 92 102 C120 102 138 122 136 150 C134 180 116 194 90 194 C64 194 44 178 44 148Z", "#ffd957", `<path d="M40 170 Q92 210 142 160 V200 H40Z" fill="${D}"/>`)}${anEye(74, 142, 9.500)}${anEye(110, 142, 9.500)}${anLine("M80 164 Q92 174 104 164")}${anCheek(60, 162)}${anCheek(122, 162)}</g></g>`; },
  snail: () => { const B = "#f2c48d", D = "#d99f60", H = "#e0703f", HD = "#b9512a", L = "#f9a06f";
    return `${anPart("M40 236 C38 200 46 184 44 158 C42 134 54 122 74 122 C96 122 106 140 104 162 C104 190 120 206 156 208 L250 212 C282 216 304 236 312 250 L60 252 Q42 250 40 236Z", B, `<path d="M36 238 Q180 226 316 250 V260 H36Z" fill="${D}"/>`)}
    ${anPart("M108 158 C106 108 142 72 192 72 C244 72 278 108 278 156 C278 200 246 226 196 226 C142 226 110 204 108 158Z", H, `<path d="M104 190 Q196 248 286 150 V236 H104Z" fill="${HD}"/><path d="M140 100 Q164 82 196 84" fill="none" stroke="${L}" stroke-width="10" stroke-linecap="round"/><path d="M126 200 C104 142 154 96 202 104 C248 112 260 166 230 188 C202 206 160 190 164 156 C168 130 200 126 212 144 C220 160 206 172 194 166" fill="none" stroke="${AN_INK}" stroke-width="6" stroke-linecap="round"/>`)}
    <g class="an-head">${anLine("M62 128 C58 104 50 92 46 78", 15)}${anLine("M88 128 C92 104 98 92 100 76", 15)}${anLine("M62 130 C58 104 50 92 46 78", 6, B)}${anLine("M88 130 C92 104 98 92 100 76", 6, B)}${anRing(45, 70, 15)}${anRing(101, 68, 15)}<circle cx="45" cy="70" r="15" fill="none" stroke="${AN_INK}" stroke-width="4.500"/><circle cx="101" cy="68" r="15" fill="none" stroke="${AN_INK}" stroke-width="4.500"/>${anEye(45, 71, 8)}${anEye(100, 69, 8)}${anLine("M52 158 Q66 172 82 160")}${anCheek(88, 146, 8)}</g>`; },
  bear: () => { const B = "#94603c", D = "#744526", L = "#b27b52", M = "#e2b98d";
    return anQuad({ fill: B, shade: D, dark: "#5f371d", lw: 36, near: [106, 236], far: [146, 206], ly: 194,
      body: "M92 142 C90 96 126 84 176 86 C236 80 278 92 284 142 C288 190 264 212 224 214 L150 214 C108 210 92 186 92 142Z",
      tail: anPart("M272 118 C292 112 302 124 296 136 C288 146 276 140 272 134Z", B),
      marks: `<path d="M168 100 Q212 92 246 104" fill="none" stroke="${L}" stroke-width="9" stroke-linecap="round"/>`,
      head: `${anPart("M52 70 C34 58 38 32 58 30 C76 30 82 46 80 58Z", B, anEll(58, 50, 11, 12, "#c98f6b"))}${anPart("M136 70 C154 58 150 32 130 30 C112 30 106 46 108 58Z", B, anEll(130, 50, 11, 12, "#c98f6b"))}
      ${anPart("M36 104 C34 66 64 48 94 48 C124 48 154 66 152 104 C152 142 126 162 94 162 C62 162 36 142 36 104Z", B, `<path d="M130 50 Q160 110 100 170 H164 V50Z" fill="${D}"/><path d="M80 60 Q94 56 108 60" fill="none" stroke="${L}" stroke-width="8" stroke-linecap="round"/>`)}${anPart("M62 128 C62 110 78 104 94 104 C110 104 126 110 126 128 C126 146 112 154 94 154 C76 154 62 146 62 128Z", M, "", 4)}${anNose(94, 116, 12)}${anSmile(94, 126, 14)}${anEye(70, 92, 8.500)}${anEye(118, 92, 8.500)}` }); },
  deer: () => { const B = "#c98a52", D = "#a4693a", L = "#e2ab74", C = "#fff1dd";
    return anQuad({ fill: B, shade: D, dark: "#86532b", belly: C, hoof: "#4d3b42", lw: 22, near: [116, 240], far: [144, 214], ly: 190, sy: 194,
      body: "M102 156 C94 128 100 116 122 118 C150 122 176 112 214 110 C254 108 274 122 274 154 C274 186 256 204 222 202 L152 204 C118 202 106 182 102 156Z",
      tail: anPart("M266 124 C280 110 294 116 296 134 C294 148 282 154 270 148Z", C, `<path d="M262 116 Q288 112 298 128 L290 130 Q278 122 264 132Z" fill="${D}"/>`),
      marks: `<g fill="${C}"><circle cx="186" cy="130" r="5.500"/><circle cx="208" cy="124" r="5"/><circle cx="230" cy="128" r="5.500"/><circle cx="198" cy="146" r="5"/><circle cx="222" cy="146" r="5"/><circle cx="246" cy="142" r="5"/></g>`,
      head: `${anPart("M76 120 L74 160 C80 186 112 190 124 172 L128 112Z", B, `<path d="M66 124 L72 180 H98 C90 160 92 140 94 120Z" fill="${C}"/>`)}<g class="an-adult">${anLine("M78 62 C72 44 56 40 50 20 M66 46 L46 44 M61 38 L68 20", 12)}${anLine("M114 62 C120 44 136 40 142 20 M126 46 L146 44 M131 38 L124 20", 12)}${anLine("M78 62 C72 44 56 40 50 20 M66 46 L46 44 M61 38 L68 20", 5, "#e9cfa4")}${anLine("M114 62 C120 44 136 40 142 20 M126 46 L146 44 M131 38 L124 20", 5, "#e9cfa4")}</g>
      ${anPart("M62 80 C40 62 18 66 12 76 C22 98 46 102 62 96Z", B, anEll(38, 82, 15, 7, "#f3b9a7", 'transform="rotate(18 38 82)"'))}${anPart("M130 80 C152 62 174 66 180 76 C170 98 146 102 130 96Z", B, anEll(154, 82, 15, 7, "#f3b9a7", 'transform="rotate(-18 154 82)"'))}
      ${anPart("M56 90 C56 64 76 54 96 54 C116 54 136 64 136 90 C136 118 122 150 96 150 C70 150 56 118 56 90Z", B, `<path d="M70 126 Q96 106 122 126 L120 156 H72Z" fill="${C}"/><path d="M84 64 Q96 60 108 64" fill="none" stroke="${L}" stroke-width="7" stroke-linecap="round"/>`)}${anNose(96, 128, 10)}${anSmile(96, 136, 9)}${anEye(75, 98, 9.500)}${anEye(117, 98, 9.500)}` }); },
  fox: () => { const O = "#f2762e", D = "#cf5716", C = "#fff4e6", K = "#4b3640";
    return anQuad({ fill: O, shade: D, dark: "#a94411", lw: 23, tip: K, near: [112, 230], far: [140, 204], ly: 192,
      body: "M100 156 C98 124 126 112 168 114 C224 108 256 118 260 154 C262 188 244 206 214 206 L148 206 C112 204 100 184 100 156Z",
      tail: anPart("M240 148 C262 116 268 72 296 62 C318 66 322 116 308 148 C296 178 268 188 244 178Z", O, `<path d="M276 56 H326 V100 L312 90 L304 104 L294 90 L282 102Z" fill="${C}"/><path d="M318 110 C312 160 280 182 244 178 L250 194 H326Z" fill="${D}"/>`),
      head: `${anPart("M48 88 L38 26 Q68 38 84 62Z", O, `<path d="M36 22 L42 50 L60 36Z" fill="${K}"/><path d="M56 76 L51 48 Q64 54 72 66Z" fill="#ffd9c2"/>`)}${anPart("M144 88 L154 26 Q124 38 108 62Z", O, `<path d="M156 22 L150 50 L132 36Z" fill="${K}"/><path d="M136 76 L141 48 Q128 54 120 66Z" fill="#ffd9c2"/>`)}
      ${anPart("M30 106 C44 72 68 56 96 56 C124 56 148 72 162 106 C146 122 122 156 96 156 C70 156 46 122 30 106Z", O, `<path d="M20 104 C48 104 70 112 82 100 Q92 122 96 122 Q100 122 110 100 C122 112 144 104 172 104 L110 176 H82Z" fill="${C}"/><path d="M84 66 Q96 62 108 66" fill="none" stroke="#ff9d5e" stroke-width="7" stroke-linecap="round"/>`)}${anNose(96, 130, 11)}${anSmile(96, 138, 10)}${anEye(72, 96)}${anEye(120, 96)}${anCheek(60, 114, 8)}${anCheek(132, 114, 8)}` }); },
  owl: () => { const B = "#9a6b45", D = "#784d2d", C = "#ffe6c2", L = "#bd8c61";
    const v = (x, y) => `<path d="M${x} ${y} q7 9 14 0" fill="none" stroke="${B}" stroke-width="4.500" stroke-linecap="round"/>`;
    return `${anPart("M36 232 H284 Q296 242 284 252 H36 Q24 242 36 232Z", "#8a5f3d", '<path d="M50 246 H190 M214 240 H270" stroke="#6b4527" stroke-width="4" stroke-linecap="round"/>')}
    ${anPart("M84 150 C80 86 112 56 160 56 C208 56 240 86 236 150 C238 206 208 238 160 238 C112 238 82 206 84 150Z", B, `<path d="M206 60 Q250 150 180 244 H250 V60Z" fill="${D}"/>${anEll(160, 194, 48, 48, C)}${v(130, 176)}${v(153, 176)}${v(176, 176)}${v(141, 194)}${v(165, 194)}${v(130, 211)}${v(153, 212)}${v(176, 211)}`)}
    ${[0, 1].map(f => `<g${f ? ' transform="matrix(-1 0 0 1 320 0)"' : ""}><g class="an-wing">${anPart("M88 128 C66 146 60 188 76 220 C96 214 112 190 112 160 C110 142 100 130 88 128Z", D, `<path d="M84 150 q8 8 16 0 M78 172 q8 8 18 0 M78 194 q6 6 14 0" fill="none" stroke="${L}" stroke-width="4.500" stroke-linecap="round"/>`)}</g></g>`).join("")}
    ${[132, 176].map(x => anLine(`M${x} 230 V240 M${x + 10} 230 V240 M${x - 9} 230 V239`, 11) + anLine(`M${x} 230 V240 M${x + 10} 230 V240 M${x - 9} 230 V239`, 5, "#f7a823")).join("")}
    <g class="an-head">${anPart("M84 104 C76 78 78 48 90 34 C108 44 128 54 160 54 C192 54 212 44 230 34 C242 48 244 78 236 104 C234 140 202 154 160 154 C118 154 86 140 84 104Z", B, `<path d="M92 34 Q104 62 128 70 M228 34 Q216 62 192 70" stroke="${D}" stroke-width="8" fill="none"/>`)}
    <circle cx="126" cy="104" r="33" fill="${C}" stroke="${AN_INK}" stroke-width="4"/><circle cx="194" cy="104" r="33" fill="${C}" stroke="${AN_INK}" stroke-width="4"/><circle cx="126" cy="104" r="21" fill="#ffc52e"/><circle cx="194" cy="104" r="21" fill="#ffc52e"/>${anEye(128, 104, 13)}${anEye(192, 104, 13)}${anPart("M148 116 Q160 108 172 116 Q168 134 160 142 Q152 134 148 116Z", "#f7a823", '<path d="M161 110 H176 V144 H160Z" fill="#dd8516"/>', 4)}</g>`; },
  raccoon: () => { const G = "#9a97a8", D = "#77748a", L = "#c4c1d0", K = "#433b50", W = "#fbf8ff";
    return anQuad({ fill: G, shade: D, dark: "#5f5c71", lw: 25, tip: K, near: [112, 234], far: [142, 206], ly: 194,
      tail: anPart("M246 150 C268 124 268 78 294 68 C318 72 320 118 306 150 C294 180 266 192 244 180Z", L, `<path d="M272 78 L320 92 L320 112 L262 98Z M262 114 L316 130 L308 150 L254 134Z M250 150 L300 166 L286 186 L236 172Z M286 60 H316 V76 L284 70Z" fill="${K}"/>`),
      marks: `<path d="M168 112 Q206 106 236 116" fill="none" stroke="${L}" stroke-width="9" stroke-linecap="round"/>`,
      head: `${anPart("M50 78 C38 56 42 36 56 32 C74 36 84 48 84 60Z", G, `<path d="M56 70 C48 56 50 46 57 42 C68 46 74 54 74 62Z" fill="${K}"/>`)}${anPart("M142 78 C154 56 150 36 136 32 C118 36 108 48 108 60Z", G, `<path d="M136 70 C144 56 142 46 135 42 C124 46 118 54 118 62Z" fill="${K}"/>`)}
      ${anPart("M32 110 C42 74 68 54 96 54 C124 54 150 74 160 110 C146 126 124 156 96 156 C68 156 46 126 32 110Z", G, `<path d="M26 108 C48 84 74 74 92 88 L96 106 L100 88 C118 74 144 84 166 108 L110 176 H82Z" fill="${W}"/><path d="M42 108 C52 86 78 82 88 96 C88 114 68 124 50 122Z M150 108 C140 86 114 82 104 96 C104 114 124 124 142 122Z" fill="${K}"/><path d="M90 50 H102 L98 100 H94Z" fill="${K}"/>`)}
      ${anRing(73, 102, 10.500)}${anRing(119, 102, 10.500)}${anEye(74, 103, 7.500)}${anEye(118, 103, 7.500)}${anNose(96, 130, 10)}${anSmile(96, 138, 11)}` }); },
  beaver: () => { const B = "#a06a3f", D = "#7d4d29", L = "#c08a5b", C = "#e3bd92";
    return `<g class="an-tail">${anPart("M204 228 C230 204 276 196 304 210 C318 222 312 244 292 250 C262 256 226 252 204 246Z", "#6d5562", '<path d="M226 204 L262 254 M250 200 L286 254 M274 196 L306 246 M306 204 L262 256 M284 198 L238 254 M258 200 L216 248" stroke="#523d4b" stroke-width="4"/>')}</g>
    ${anPart("M86 184 C82 138 114 116 154 116 C200 116 234 144 232 192 C230 234 206 250 160 250 C114 250 88 230 86 184Z", B, `<path d="M190 116 Q236 190 170 260 H244 V116Z" fill="${D}"/>${anEll(142, 206, 40, 46, C)}`)}
    ${anPart("M98 252 C78 250 80 234 98 234 L132 236 C142 240 140 252 128 252Z", "#6d5562", "", 4.5)}${anPart("M164 252 C152 252 150 238 162 236 L194 234 C212 234 214 250 194 252Z", "#6d5562", "", 4.5)}
    <g class="an-head">${anPart("M82 68 C66 62 66 40 82 38 C96 38 102 48 100 58Z", B, anEll(84, 53, 8, 8, "#d79a77"), 4.5)}${anPart("M202 68 C218 62 218 40 202 38 C188 38 182 48 184 58Z", B, anEll(200, 53, 8, 8, "#d79a77"), 4.5)}
    ${anPart("M66 104 C64 68 100 48 142 48 C184 48 220 68 218 104 C218 144 184 162 142 162 C100 162 66 144 66 104Z", B, `<path d="M182 46 Q226 110 160 172 H230 V46Z" fill="${D}"/><path d="M124 60 Q142 56 160 60" fill="none" stroke="${L}" stroke-width="8" stroke-linecap="round"/>`)}
    ${anPart("M130 142 H154 V166 Q142 172 130 166Z", "#fff", '<path d="M142 140 V172" stroke="#2b2350" stroke-width="3"/>', 3.8)}${anPart("M100 130 C100 112 124 108 142 112 C160 108 184 112 184 130 C184 146 160 152 142 146 C124 152 100 146 100 130Z", C, '<g fill="#a06a3f"><circle cx="116" cy="128" r="2.500"/><circle cx="122" cy="136" r="2.500"/><circle cx="168" cy="128" r="2.500"/><circle cx="162" cy="136" r="2.500"/></g>', 4)}${anNose(142, 112, 14)}${anEye(112, 94, 9)}${anEye(172, 94, 9)}</g>
    <g class="an-hands">${anPart("M70 190 L214 178 L216 192 L72 204Z", "#c98b45", '<path d="M60 200 L220 186 V200 H60Z" fill="#a66d2e"/><path d="M100 194 h10 M150 188 h12" stroke="#8a5722" stroke-width="3"/>', 4)}${anPart("M196 176 C196 160 210 150 224 154 C228 168 214 180 204 184Z", "#5fb04a", "", 4)}${anPart("M88 178 C98 168 118 176 122 192 C122 204 110 208 102 202 C92 200 86 190 88 178Z", B, "", 4.5)}${anPart("M202 172 C190 164 170 172 166 188 C166 200 178 204 186 198 C196 194 204 184 202 172Z", B, "", 4.5)}</g>`; },
  lion: () => { const Y = "#f3b654", D = "#d8923a", M = "#b45a25", MD = "#8f4218", C = "#fff0d3";
    return anQuad({ fill: Y, shade: D, dark: "#ba7728", lw: 32, near: [116, 240], far: [150, 210],
      tail: anLine("M266 130 C302 134 302 166 298 186", 15) + anLine("M266 130 C302 134 302 166 298 186", 6, Y) + anPart("M297 178 C314 190 314 210 298 224 C282 210 284 190 297 178Z", M),
      marks: '<path d="M184 112 Q220 106 246 114" fill="none" stroke="#ffd58c" stroke-width="8" stroke-linecap="round"/>',
      head: `<g class="an-adult">${anPart(anFluff(98, 106, 72, 68, 14, 1.02), M, `<path d="M16 130 Q98 212 184 110 V200 H16Z" fill="${MD}"/><path d="M98 40 V54 M52 56 L62 68 M146 56 L136 68 M34 106 H46 M162 106 H150" stroke="#d47a3d" stroke-width="7" stroke-linecap="round"/>`)}</g>
      ${anPart("M56 78 C44 70 46 52 60 50 C72 52 78 60 76 68Z", Y, anEll(61, 62, 7, 7, "#e99d6b"), 4.5)}${anPart("M140 78 C152 70 150 52 136 50 C124 52 118 60 120 68Z", Y, anEll(135, 62, 7, 7, "#e99d6b"), 4.5)}
      ${anPart("M50 108 C50 78 72 62 98 62 C124 62 146 78 146 108 C146 138 124 158 98 158 C72 158 50 138 50 108Z", Y, `<path d="M64 146 C64 122 82 118 98 126 C114 118 132 122 132 146 L126 168 H70Z" fill="${C}"/><path d="M86 72 Q98 68 110 72" fill="none" stroke="#ffd58c" stroke-width="7" stroke-linecap="round"/>`)}${anNose(98, 120, 12, "#8a4636")}${anSmile(98, 129, 14)}${anEye(75, 101, 8.500)}${anEye(121, 101, 8.500)}` }); },
  elephant: () => { const G = "#a3adc6", D = "#7f8aa8", L = "#c6cee2", P = "#e8b3c0";
    return anQuad({ fill: G, shade: D, dark: "#6a7492", hoof: "#7f8aa8", lw: 42, near: [128, 244], far: [170, 214], ly: 188,
      body: "M108 132 C108 78 146 60 200 62 C262 62 300 90 300 142 C300 190 280 212 240 214 L160 214 C124 212 108 180 108 132Z",
      tail: anLine("M294 118 C312 126 312 150 308 168", 12) + anLine("M294 118 C312 126 312 150 308 168", 4, G) + anLine("M308 168 l-4 12 M308 168 l5 12", 5),
      marks: `<path d="M190 76 Q232 70 262 88" fill="none" stroke="${L}" stroke-width="9" stroke-linecap="round"/>`,
      after: [128, 244].map(x => `<path d="M${x + 7} 243 q5 -7 10 0 M${x + 20} 243 q5 -7 10 0" fill="#f0eaf6" stroke="${AN_INK}" stroke-width="2.500"/>`).join(""),
      head: `${anPart("M134 60 C164 30 206 44 208 88 C210 134 184 162 158 158 C142 154 136 134 134 118Z", G, `<path d="M150 72 C168 54 192 64 194 92 C194 122 178 142 162 142 C150 134 148 108 150 72Z" fill="${P}"/>`)}
      ${anPart("M50 96 C50 60 78 42 106 42 C136 42 158 62 158 98 C158 134 136 152 112 154 C98 156 90 162 86 176 C82 204 74 232 50 238 C28 240 16 224 20 208 C26 200 36 204 38 212 C44 218 52 210 54 194 C58 164 50 140 50 96Z", G, `<path d="M136 48 Q164 110 104 162 L88 200 Q80 240 40 246 H170 V48Z" fill="${D}"/><path d="M56 156 h22 M57 172 h24 M56 188 h24 M52 204 h22" stroke="${D}" stroke-width="4" stroke-linecap="round"/><path d="M92 54 Q106 50 120 54" fill="none" stroke="${L}" stroke-width="8" stroke-linecap="round"/>`)}
      <g class="an-adult">${anPart("M92 146 C94 164 82 178 66 180 C76 168 74 156 74 146Z", "#fffaf0", "", 4)}</g>${anEye(82, 102, 8.500)}${anEye(126, 102, 8.500)}${anCheek(134, 124)}${anLine("M98 136 Q112 146 126 134")}` }); },
  giraffe: () => { const Y = "#f8c65c", D = "#dd9e35", S = "#b8682c";
    const spot = (x, y, r, a = 0) => `<path transform="translate(${x} ${y}) rotate(${a}) scale(${r / 12})" d="M-10 -6 L-1 -12 L10 -7 L12 4 L3 11 L-9 8Z" fill="${S}" stroke="${S}" stroke-width="3" stroke-linejoin="round"/>`;
    return anQuad({ fill: Y, shade: D, dark: "#bd8024", hoof: "#6d4a3a", lw: 22, near: [136, 242], far: [162, 216], ly: 180, sy: 182,
      body: "M92 56 C110 46 126 54 130 74 C136 108 148 132 182 138 C232 136 270 142 274 166 C274 186 258 196 230 196 L168 196 C138 196 128 176 122 150 C116 120 100 90 92 56Z",
      tail: anLine("M270 150 C290 154 292 176 290 190", 11) + anLine("M270 150 C290 154 292 176 290 190", 4, Y) + anPart("M290 186 C300 196 300 210 290 218 C280 210 280 196 290 186Z", S, "", 4),
      nohip: true, over: `${spot(118, 88, 9, 10)}${spot(124, 112, 9, 40)}${spot(138, 134, 11, 0)}${spot(166, 154, 13, 30)}${spot(196, 150, 14, 0)}${spot(226, 154, 14, 50)}${spot(256, 164, 12, 10)}${spot(182, 178, 11, 0)}${spot(212, 180, 12, 70)}${spot(150, 170, 10, 0)}${spot(242, 186, 10, 0)}`,
      head: `<g transform="translate(18 1) scale(.76)">${anLine("M84 34 V14 M108 34 V14", 12)}${anLine("M84 36 V16 M108 36 V16", 5, Y)}<circle cx="84" cy="11" r="7" fill="${S}" stroke="${AN_INK}" stroke-width="4"/><circle cx="108" cy="11" r="7" fill="${S}" stroke="${AN_INK}" stroke-width="4"/>
      ${anPart("M66 48 C48 34 30 36 26 44 C32 62 52 68 68 62Z", Y, anEll(46, 50, 11, 5, "#f3a98d", 'transform="rotate(16 46 50)"'), 4.5)}${anPart("M126 48 C144 34 162 36 166 44 C160 62 140 68 124 62Z", Y, anEll(146, 50, 11, 5, "#f3a98d", 'transform="rotate(-16 146 50)"'), 4.5)}
      ${anPart("M58 58 C58 36 76 28 96 28 C116 28 134 36 134 58 C134 72 126 80 126 94 C126 112 114 120 96 120 C78 120 66 112 66 94 C66 80 58 72 58 58Z", Y, `<path d="M56 88 Q96 74 136 88 V126 H56Z" fill="#ffe3a8"/><path d="M116 30 Q142 60 112 124 H144 V30Z" fill="${D}" opacity=".5"/>${spot(96, 42, 6)}`)}${anEll(86, 93, 3.5, 5, "#8a5a34")}${anEll(106, 93, 3.5, 5, "#8a5a34")}${anLine("M82 104 Q96 114 110 104")}${anEye(77, 64, 8.500)}${anEye(115, 64, 8.500)}</g>` }); },
  zebra: () => { const W = "#fffdf8", S = "#dcd6e6", K = "#3b3148";
    const st = d => `<path d="${d}" fill="none" stroke="${K}" stroke-width="9" stroke-linecap="round"/>`;
    return anQuad({ fill: W, shade: S, dark: "#c5bdd4", hoof: K, lw: 25, near: [116, 242], far: [146, 214],
      tail: anLine("M266 130 C290 138 290 166 286 184", 13) + anLine("M266 130 C290 138 290 166 286 184", 5, W) + anPart("M286 178 C300 190 300 210 288 222 C274 210 274 190 286 178Z", K, "", 4),
      nohip: true, over: st("M160 96 Q150 124 164 150 M186 96 Q176 128 188 164 M212 94 Q204 130 214 172 M238 96 Q234 126 244 152 M262 106 Q260 126 280 140 M276 160 Q256 164 248 184 M150 172 Q160 184 158 206 M184 184 Q190 196 188 214"),
      after: [116, 242].map(x => `<path d="M${x + 4} 214 h9 M${x + 4} 228 h9 M${x + 20} 220 h-6" stroke="${K}" stroke-width="6" stroke-linecap="round"/>`).join(""),
      head: `${anPart("M100 40 C116 30 134 44 140 60 C150 74 152 92 158 108 L134 118 L112 60Z", K, '<path d="M122 48 L134 62 M136 70 L146 84" stroke="#fffdf8" stroke-width="6" stroke-linecap="round"/>', 4.5)}
      ${anPart("M56 64 C44 46 44 26 54 20 C68 26 78 42 78 56Z", W, '<path d="M58 54 C52 42 52 34 56 30 C64 36 70 46 70 54Z" fill="#f3b2b8"/>', 4.5)}${anPart("M134 64 C146 46 146 26 136 20 C122 26 112 42 112 56Z", W, '<path d="M132 54 C138 42 138 34 134 30 C126 36 120 46 120 54Z" fill="#f3b2b8"/>', 4.5)}
      ${anPart("M52 82 C52 54 74 46 95 46 C116 46 138 54 138 82 C138 108 128 118 126 138 C124 158 112 166 95 166 C78 166 66 158 64 138 C62 118 52 108 52 82Z", W, `<path d="M58 132 Q95 116 132 132 V172 H58Z" fill="#6b5f7d"/>${st("M95 40 V66 M80 44 L85 64 M110 44 L105 64 M48 82 L60 84 M142 82 L130 84 M52 102 L66 100 M138 102 L124 100 M58 118 L72 112 M132 118 L118 112")}`)}
      ${anEll(84, 140, 4, 6, "#33293f")}${anEll(106, 140, 4, 6, "#33293f")}<path d="M80 152 Q95 162 110 152" fill="none" stroke="#fff" stroke-width="3.500" stroke-linecap="round"/>${anEye(75, 90, 8.500)}${anEye(115, 90, 8.500)}
      ${anPart("M84 52 C80 38 88 28 96 26 C106 30 110 40 106 52 Q95 60 84 52Z", K, "", 4)}` }); },
  monkey: () => { const B = "#9a5f38", D = "#774322", T = "#f6cfa0", L = "#bb7e52";
    const tail = "M208 232 C262 244 300 214 296 170 C292 136 256 134 252 158 C250 174 266 180 272 170";
    return `<g class="an-tail">${anLine(tail, 20)}${anLine(tail, 11, B)}</g>
    ${anPart("M100 196 C98 160 122 142 154 142 C188 142 212 162 210 198 C208 232 190 248 154 248 C118 248 100 230 100 196Z", B, `<path d="M184 140 Q214 200 164 256 H224 V140Z" fill="${D}"/>${anEll(152, 204, 34, 38, T)}`)}
    ${anPart("M106 214 C82 212 70 230 76 244 C80 254 96 252 104 250 L128 250 C138 240 130 218 106 214Z", B, `<path d="M70 238 H102 V260 H70Z" fill="${T}"/>`)}${anPart("M202 214 C226 212 238 230 232 244 C228 254 212 252 204 250 L180 250 C170 240 178 218 202 214Z", B, `<path d="M238 238 H206 V260 H238Z" fill="${T}"/><path d="M196 210 Q214 236 192 256 H176 V210Z" fill="${D}" opacity=".35"/>`)}
    <g class="an-head">${anPart("M80 112 C56 116 48 80 68 72 C84 68 94 80 92 96Z", B, anEll(72, 93, 11, 14, "#f0b184"))}${anPart("M228 112 C252 116 260 80 240 72 C224 68 214 80 216 96Z", B, anEll(236, 93, 11, 14, "#f0b184"))}
    ${anPart("M82 98 C80 58 114 36 154 36 C194 36 228 58 226 98 C226 138 196 156 154 156 C112 156 82 138 82 98Z", B, `<path d="M154 72 C134 54 100 66 100 96 C100 110 106 114 106 126 C110 148 132 152 154 152 C176 152 198 148 202 126 C202 114 208 110 208 96 C208 66 174 54 154 72Z" fill="${T}"/><path d="M130 48 Q154 42 178 48" fill="none" stroke="${L}" stroke-width="8" stroke-linecap="round"/>`)}
    ${anLine("M148 112 v2 M160 112 v2", 5)}${anLine("M128 126 Q154 146 180 126")}${anEye(131, 94, 9)}${anEye(177, 94, 9)}${anCheek(116, 118)}${anCheek(192, 118)}${anLine("M148 38 Q146 24 156 20 M158 38 Q162 26 170 26", 5)}</g>
    <g class="an-hands">${anPart("M134 172 C130 194 138 214 156 220 C160 214 158 210 154 206 C146 196 146 184 148 172Z", "#ffd83d", '<path d="M150 168 V224 H140 Q134 190 140 168Z" fill="#edbb1c"/>', 4)}${anPart("M108 168 C90 176 92 200 110 206 C124 212 144 208 148 200 C150 192 142 186 134 188 C126 190 118 188 118 180Z", B, `<path d="M130 180 H156 V212 H130Z" fill="${T}"/>`, 4.5)}</g>`; },
  hippo: () => { const P = "#a892b8", D = "#856e99", L = "#c8b6d5", K = "#eab4c4";
    return anQuad({ fill: P, shade: D, dark: "#6e5882", hoof: "#6e5882", lw: 40, near: [118, 240], far: [160, 206], ly: 204,
      body: "M94 148 C92 98 134 82 188 84 C250 82 294 106 294 156 C294 206 262 224 214 224 L158 224 C112 222 94 194 94 148Z", sy: 194,
      tail: anLine("M288 138 C302 138 308 148 306 158", 12) + anLine("M288 138 C302 138 308 148 306 158", 5, P),
      marks: `<path d="M176 98 Q222 90 256 106" fill="none" stroke="${L}" stroke-width="9" stroke-linecap="round"/>`,
      head: `${anPart("M58 66 C46 56 48 40 60 38 C72 40 78 50 76 60Z", P, anEll(62, 52, 7, 8, K), 4.5)}${anPart("M134 66 C146 56 144 40 132 38 C120 40 114 50 116 60Z", P, anEll(130, 52, 7, 8, K), 4.5)}
      ${anPart("M50 88 C50 60 72 50 96 50 C120 50 142 60 142 88 C142 104 154 112 158 132 C162 162 132 176 96 176 C60 176 30 162 34 132 C38 112 50 104 50 88Z", P, `<path d="M28 140 Q96 196 164 132 V184 H28Z" fill="${D}"/><path d="M82 60 Q96 56 110 60" fill="none" stroke="${L}" stroke-width="8" stroke-linecap="round"/><path d="M52 122 Q96 106 140 122" fill="none" stroke="${L}" stroke-width="6" stroke-linecap="round"/>`)}
      ${anPart("M66 152 H78 V163 Q72 167 66 163Z", "#fff", "", 3)}${anPart("M114 152 H126 V163 Q120 167 114 163Z", "#fff", "", 3)}${anLine("M46 146 Q96 162 146 146")}${anEll(76, 128, 6, 8, "#5d4770")}${anEll(116, 128, 6, 8, "#5d4770")}${anEye(74, 88, 8.500)}${anEye(118, 88, 8.500)}${anCheek(50, 134)}${anCheek(142, 134)}` }); }
});

/* ---------- where they live: one wide scene for each set ---------- */
let anSceneId = 0;
const anScene = k => {
  const id = "ans" + (++anSceneId), o = `stroke="${AN_INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
  const grad = (n, a, b) => `<linearGradient id="${id}${n}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const cloud = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#fff"><ellipse rx="58" ry="20"/><circle cx="-20" cy="-16" r="24"/><circle cx="18" cy="-20" r="29"/></g>`;
  const flower = (x, y, c) => `<g transform="translate(${x} ${y})"><path d="M0 0V18" stroke="#3f8f3a" stroke-width="4"/>${[0, 72, 144, 216, 288].map(a => `<circle cx="${(6.5 * Math.cos(a / 57.3)).toFixed(1)}" cy="${(6.5 * Math.sin(a / 57.3)).toFixed(1)}" r="5.500" fill="${c}"/>`).join("")}<circle r="4" fill="#ffd23e"/></g>`;
  const tuft = (x, y, c = "#4d9c3f") => `<path d="M${x} ${y}l-9 -17M${x} ${y}v-22M${x} ${y}l9 -17" stroke="${c}" stroke-width="4" stroke-linecap="round" fill="none"/>`;
  const fence = (y, c = "#fff6e6") => `<g fill="${c}" ${o}><rect x="-10" y="${y + 18}" width="1020" height="12"/><rect x="-10" y="${y + 44}" width="1020" height="12"/>${range(0, 11).map(i => { const x = 24 + i * 87; return `<path d="M${x - 10} ${y + 70}V${y + 11}L${x} ${y}L${x + 10} ${y + 11}V${y + 70}Z"/>`; }).join("")}</g>`;
  const tree = (x, y, s, a = "#4fae58", b = "#3f9a4a") => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-13 0Q-7 -40 -12 -80H12Q7 -40 13 0Z" fill="#8a5a2b" ${o}/><g fill="${b}" ${o}><circle cx="-36" cy="-96" r="42"/><circle cx="36" cy="-96" r="42"/><circle cy="-134" r="48" fill="${a}"/></g><circle cy="-102" r="42" fill="${a}"/><circle cx="-16" cy="-148" r="12" fill="#fff" opacity=".25"/></g>`;
  const pine = (x, y, s, c = "#3a8a55") => `<g transform="translate(${x} ${y}) scale(${s})" ${o}><rect x="-9" y="-30" width="18" height="32" fill="#7d5030"/><path d="M-58 -24L0 -96L58 -24Z" fill="${c}"/><path d="M-47 -72L0 -138L47 -72Z" fill="${c}"/><path d="M-34 -116L0 -172L34 -116Z" fill="${c}"/></g>`;
  const sky = (a, b) => `<defs>${grad("s", a, b)}</defs><rect width="1000" height="640" fill="url(#${id}s)"/>`;
  const land = (a, b, y = 215) => `<defs>${grad("g", a, b)}</defs><path d="M0 ${y + 8}Q250 ${y - 12} 500 ${y + 2}T1000 ${y}V640H0Z" fill="url(#${id}g)"/>`;
  const scenes = {
    farm: () => sky("#7cc9f5", "#e3f6ff") + cloud(150, 70) + cloud(520, 50, .8) + `<path d="M0 190Q180 96 400 170T1000 130V300H0Z" fill="#b9e58a"/>
      <g ${o}><rect x="770" y="92" width="150" height="124" fill="#e04b3f"/><path d="M752 96L784 44L845 14L906 44L938 96Z" fill="#8c3f45"/><path d="M786 92L804 56L845 36L886 56L904 92Z" fill="#f06a58"/><rect x="826" y="54" width="38" height="28" fill="#6d2c35"/><rect x="806" y="132" width="78" height="84" fill="#fff3e2"/><path d="M806 132L884 216M884 132L806 216" fill="none"/></g>` + fence(158) + land("#93d65f", "#5fb548", 222) + [[60, 600, "#ff7eb6"], [130, 622, "#fff"], [930, 606, "#b48cff"], [500, 420, "#fff"], [335, 408, "#ff7eb6"], [668, 414, "#ffd23e"]].map(f => flower(...f)).join("") + tuft(40, 330) + tuft(962, 340) + tuft(420, 610) + tuft(690, 622),
    pets: () => `<rect width="1000" height="640" fill="#ffe3b8"/><g fill="#ffd59b">${range(0, 12).map(i => `<rect x="${i * 84}" width="30" height="230"/>`).join("")}</g>
      <g ${o}><rect x="380" y="24" width="240" height="150" rx="10" fill="#9bdcff"/><path d="M382 146Q450 104 520 140T618 128V172H382Z" fill="#8fd16a" stroke="none"/><rect x="380" y="24" width="240" height="150" rx="10" fill="none" stroke="#fff" stroke-width="16"/><rect x="371" y="15" width="258" height="168" rx="14" fill="none"/><path d="M500 30V168" stroke="#fff" stroke-width="10"/><path d="M356 8H436Q428 110 368 190H350Z" fill="#ff8f8f"/><path d="M644 8H564Q572 110 632 190H650Z" fill="#ff8f8f"/>
      <rect x="70" y="52" width="110" height="90" rx="8" fill="#fff"/><path d="M125 118C96 98 104 74 125 86C146 74 154 98 125 118Z" fill="#f2685f"/><rect x="780" y="70" width="170" height="14" rx="5" fill="#a86f40"/><rect x="800" y="26" width="22" height="44" fill="#22b0a8"/><rect x="822" y="34" width="20" height="36" fill="#ffd21f"/><rect x="842" y="22" width="24" height="48" fill="#8f6fe0"/><path d="M892 70L886 44H930L924 70Z" fill="#ee8420"/><path d="M908 44C890 34 892 14 908 24C924 14 926 34 908 44Z" fill="#5fb04a"/></g>
      <defs>${grad("g", "#dca46a", "#c1834a")}</defs><rect y="214" width="1000" height="426" fill="url(#${id}g)"/><rect y="204" width="1000" height="18" fill="#fff" ${o}/><path d="M0 290H1000M0 380H1000M0 480H1000M0 590H1000M160 222V290M560 222V290M340 290V380M820 290V380M110 380V480M640 380V480M420 480V590M900 480V590" stroke="#a96f3b" stroke-width="3" opacity=".55"/>
      <ellipse cx="500" cy="452" rx="452" ry="158" fill="#6fc7c1" ${o}/><ellipse cx="500" cy="452" rx="412" ry="136" fill="none" stroke="#fff" stroke-width="9" stroke-dasharray="4 22" stroke-linecap="round"/><ellipse cx="500" cy="452" rx="300" ry="92" fill="#93dbd5"/>
      <g ${o}><circle cx="58" cy="590" r="30" fill="#f2685f"/><path d="M32 576Q58 596 84 576M32 604Q58 588 84 604" fill="none" stroke="#fff"/></g><g ${o}><path d="M900 584L912 622H980L992 584Z" fill="#5a8df0"/><ellipse cx="946" cy="584" rx="46" ry="12" fill="#b77b46"/></g>`,
    yard: () => sky("#86d0f8", "#eafaff") + cloud(330, 62, .9) + cloud(700, 84, .7) + `<g ${o}><rect x="36" y="80" width="200" height="150" fill="#ffd98a"/><path d="M14 88L136 6L258 88Z" fill="#4f8fd9"/><rect x="70" y="118" width="54" height="50" fill="#d6f1ff"/><path d="M97 118V168M70 143H124" /><rect x="154" y="126" width="50" height="104" rx="6" fill="#e8574a"/></g>` + fence(150, "#ffe9c4") + tree(886, 236, 1.25) + land("#a0dc6a", "#62b84b", 216) + [[70, 316, "#ff7eb6"], [108, 336, "#ffd23e"], [40, 344, "#b48cff"], [340, 408, "#fff"], [662, 414, "#ff7eb6"], [956, 600, "#ff7eb6"], [916, 618, "#fff"], [60, 612, "#ff9a4d"], [506, 612, "#b48cff"]].map(f => flower(...f)).join("") + tuft(500, 300) + tuft(940, 380) + tuft(330, 616) + tuft(690, 616),
    forest: () => sky("#a6e0ea", "#f0fbe6") + `<g opacity=".55">${[40, 170, 300, 430, 560, 690, 820, 950].map((x, i) => pine(x, 226, i % 2 ? 1.05 : 1.25, "#7fc09a")).join("")}</g>` + pine(80, 240, 1.3) + pine(232, 230, 1, "#4a9c63") + tree(500, 236, 1.05, "#5db65a", "#479b4b") + pine(752, 232, 1.05, "#4a9c63") + pine(918, 242, 1.32) + land("#8ecb62", "#4f9d48", 220) + `<g ${o}><path d="M40 604V580C40 560 92 560 92 580V604Z" fill="#fff4e0" transform="translate(4 14) scale(.9)"/><path d="M20 580Q26 536 68 536Q112 536 116 580Z" fill="#e8433f"/></g><g fill="#fff"><circle cx="50" cy="562" r="7"/><circle cx="76" cy="552" r="6"/><circle cx="94" cy="568" r="6"/></g><g ${o}><path d="M880 620C880 588 900 580 930 584C966 578 984 596 984 622Z" fill="#a6a3b5"/><path d="M906 600Q920 592 938 596" fill="none" stroke="#d2d0dc" stroke-width="6"/></g>` + [[332, 410, "#fff"], [664, 410, "#ffd23e"], [500, 612, "#b48cff"]].map(f => flower(...f)).join("") + tuft(40, 340, "#3a8440") + tuft(958, 346, "#3a8440") + tuft(330, 616, "#3a8440") + tuft(686, 612, "#3a8440"),
    wild: () => { const ac = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" ${o}><path d="M-8 0Q0 -50 -34 -96M-4 -40Q14 -66 38 -92" fill="none" stroke-width="20"/><path d="M-8 0Q0 -50 -34 -96M-4 -40Q14 -66 38 -92" fill="none" stroke="#8a5a34" stroke-width="12"/><path d="M-108 -92C-110 -126 -58 -128 -46 -124C-34 -150 38 -150 50 -124C76 -130 112 -118 106 -92Q0 -80 -108 -92Z" fill="#6fae45"/></g>`;
      const beams = range(0, 6).map(i => `<path d="M0 -52L-10 -70H10Z" transform="rotate(${i * 360 / 7})"/>`).join("");
      return sky("#ffcf7d", "#fff3cf") + `<g transform="translate(500 92)" fill="#ffb52e" ${o}>${beams}<circle r="42" fill="#ffd21f"/></g><path d="M0 206Q150 116 330 190T690 176T1000 158V300H0Z" fill="#e2b665"/>` + ac(150, 232, 1.25) + ac(850, 236, 1.4) + ac(676, 214, .55) + land("#f0cd71", "#d3a044", 216) + `<path d="M930 392C880 372 860 352 900 340C950 330 1040 332 1040 372V410C990 410 960 404 930 392Z" fill="#6cc6ee" ${o}/><path d="M934 362q16 -8 32 0" stroke="#d3f2ff" stroke-width="5" fill="none"/>` + [[40, 330], [334, 414], [664, 414], [60, 620], [500, 616], [950, 616], [500, 296]].map(([x, y]) => tuft(x, y, "#a97a2c")).join(""); }
  };
  return `<svg class="anscene" viewBox="0 0 1000 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${scenes[k]()}</svg>`;
};

/* ---------- the animals and what Sprout says about them ---------- */
const ANIMAL_SETS = {
  farm: ["cow", "pig", "horse", "sheep", "chicken", "duck"],
  pets: ["dog", "cat", "rabbit", "hamster", "goldfish", "turtle"],
  yard: ["robin", "squirrel", "frog", "butterfly", "bee", "snail"],
  forest: ["bear", "deer", "fox", "owl", "raccoon", "beaver"],
  wild: ["lion", "elephant", "giraffe", "zebra", "monkey", "hippo"]
};
const ANIMAL_FACT = {
  cow: "Moo! Cows give us milk.", pig: "Oink oink! Pigs roll in mud to stay cool.", horse: "Neigh! A horse can sleep standing up.", sheep: "Baa! We get wool from sheep.", chicken: "Cluck cluck! Chickens lay eggs.", duck: "Quack quack! Ducks love to swim.",
  dog: "Woof woof! Dogs wag their tails when they are happy.", cat: "Meow! Cats feel their way with their whiskers.", rabbit: "Rabbits hop with their strong back legs.", hamster: "Hamsters carry food in their cheeks.", goldfish: "Goldfish breathe under the water.", turtle: "A turtle always wears its shell.",
  robin: "Tweet tweet! Robins build a nest for their eggs.", squirrel: "Squirrels hide nuts to eat in the winter.", frog: "Ribbit! Frogs can jump very far.", butterfly: "A butterfly starts out as a caterpillar.", bee: "Buzz! Honey bees make honey.", snail: "A snail carries its home on its back.",
  bear: "Many bears sleep through the winter.", deer: "A baby deer is called a fawn.", fox: "A fox has a big, fluffy tail.", owl: "Hoo hoo! Most owls are awake at night.", raccoon: "A raccoon looks like it is wearing a mask.", beaver: "Beavers build dams out of sticks.",
  lion: "Roar! A family of lions is called a pride.", elephant: "An elephant picks things up with its trunk.", giraffe: "The giraffe is the tallest animal of all.", zebra: "Every zebra has its own special stripes.", monkey: "Many monkeys live up in the trees.", hippo: "Hippos stay in the water to keep cool."
};
/* waits until Sprout has finished her line (and at least ms), so nothing is cut off */
function anAfter(ctx, ms, f) {
  const t0 = Date.now();
  (function look() { ctx.later(() => talking() && Date.now() - t0 < 11000 ? look() : f(), Date.now() - t0 < ms ? ms : 160); })();
}
/* the animal moves: a hop, a nod, a swish of the tail or a flap of the wings */
function anGo(node) {
  const s = node && node.querySelector(".animal"); if (!s) return;
  s.classList.remove("go"); void s.getBoundingClientRect(); s.classList.add("go");
}

/* ================= Meet the animals: six in their own place. Tap to hear each name, then find them ================= */
function meetAnimals(ctx, cfg) {
  const list = shuffle(ANIMAL_SETS[cfg.set]), finds = cfg.n || 4, total = 6 + finds, met = new Set();
  const wrap = el("div", "zoo", anScene(cfg.set)), grid = el("div", "zoogrid"), cells = {};
  let goal = null, found = 0, miss = 0, busy = false;
  const order = shuffle(list).slice(0, finds);
  list.forEach(k => {
    const b = btn("zb", animalArt(k, "", true) + `<span class="zn">${k}</span>`, () => tap(k), k);
    cells[k] = b; grid.append(b);
  });
  wrap.append(grid); ctx.stage.replaceChildren(wrap); ctx.pips(0, total);
  ctx.prompt("Tap each animal to hear its name.");
  function tap(k) {
    const b = cells[k];
    if (busy) return;
    if (!goal) {
      anGo(b); sfx.pop();
      const again = met.has(k);
      say(again ? ANIMAL_FACT[k] : k);
      if (again) return;
      met.add(k); b.classList.add("met"); ctx.pips(met.size, total);
      if (met.size === 6) { busy = true; anAfter(ctx, 1500, ask); }
      return;
    }
    if (k !== goal) { miss++; wrong(b); say(`That is the ${k}. Find the ${goal}!`); if (miss >= 2) cells[goal].classList.add("glow"); return; }
    busy = true; cells[k].classList.remove("glow"); anGo(b); sfx.good(); burst(b); found++; ctx.pips(6 + found, total);
    say(`You found the ${k}! ${ANIMAL_FACT[k]}`);
    anAfter(ctx, 1900, ask);
  }
  function ask() {
    if (found >= finds) return ctx.done();
    goal = order[found]; miss = 0; busy = false;
    ctx.prompt(`Find the ${goal}!`);
  }
}

/* ================= Who Is Hiding? A little of the animal shows above the bush ================= */
const AN_HIDE = { farm: ["cow", "pig", "horse", "sheep", "chicken", "duck"], yard: ["rabbit", "cat", "dog", "squirrel", "frog"], forest: ["bear", "deer", "fox", "owl", "raccoon", "beaver"], wild: ["lion", "elephant", "giraffe", "zebra", "monkey", "hippo"] };
const AN_BUSH = `<svg class="anbush" viewBox="0 0 420 200" preserveAspectRatio="none" aria-hidden="true">${anPart("M10 200C-6 150 22 112 58 116C62 74 112 58 142 82C160 44 226 40 246 78C284 52 336 70 346 112C392 104 424 150 410 200Z", "#4fa84c", '<path d="M0 166Q210 214 420 160V204H0Z" fill="#3b8a40"/><g fill="none" stroke="#7fcf6d" stroke-width="7" stroke-linecap="round"><path d="M50 142q12 -12 26 -4M126 110q14 -12 28 -2M214 88q14 -10 28 2M300 112q14 -10 28 2M176 146q12 -10 26 -2M264 154q12 -10 26 -2M94 172q12 -10 26 -2M348 158q12 -10 26 -2"/></g><g fill="#ff7eb6"><circle cx="100" cy="134" r="8"/><circle cx="238" cy="124" r="8"/><circle cx="330" cy="138" r="8"/><circle cx="168" cy="176" r="8"/></g>', 6)}</svg>`;
function whoHides(ctx, cfg) {
  const n = cfg.n || 5, opts = cfg.opts || 3; let r = 0; const seen = [];
  (function round() {
    ctx.pips(r, n);
    if (r >= n) return ctx.done();
    const place = pick(Object.keys(AN_HIDE).filter(p => AN_HIDE[p].some(k => !seen.includes(k)))), k = pick(AN_HIDE[place].filter(x => !seen.includes(x)));
    seen.push(k);
    const box = el("div", "zhide" + (cfg.low ? " low" : ""), anScene(place) + `<div class="zpeek">${animalArt(k)}</div>` + AN_BUSH), row = el("div", "row zopts");
    let locked = false;
    shuffle([k, ...sample(AN_HIDE[place].filter(x => x !== k), opts - 1)]).forEach(x => row.append(btn("opt zopt", animalArt(x), e => {
      if (locked) return;
      const b = e && e.currentTarget && e.currentTarget.classList ? e.currentTarget : [...row.children].find(c => c.dataset.k === x);
      if (x !== k) { b.classList.add("no"); sfx.soft(); return say(`That is the ${x}. Try another one.`); }
      locked = true; b.classList.add("right"); box.classList.add("out"); anGo(box); sfx.good(); burst(b); r++;
      say(`You found the ${k}! ${ANIMAL_FACT[k]}`); anAfter(ctx, 2000, round);
    }, x)));
    [...row.children].forEach(c => { c.dataset.k = c.getAttribute("aria-label"); });
    ctx.stage.replaceChildren(box, row);
    ctx.prompt("Who is hiding?");
  })();
}

/* ================= Moms and babies ================= */
const AN_BABY = { cow: "calf", pig: "piglet", horse: "foal", sheep: "lamb", dog: "puppy", cat: "kitten", bear: "cub", deer: "fawn", lion: "cub", elephant: "calf", giraffe: "calf", zebra: "foal", hippo: "calf", fox: "cub" };
const babyMatch = n => { const words = {}; return { rounds: 3, words, say: "Match each baby to its mom.", pairs: () => sample(Object.keys(AN_BABY), n).map(k => { const mom = animalArt(k, "mom"), baby = animalArt(k, "baby"); words[mom] = k; words[baby] = `A baby ${k} is a ${AN_BABY[k]}.`; return [mom, baby]; }) }; };

/* ================= Sorting: wings, legs and homes ================= */
const AN_WING = `<svg class="anbin" viewBox="0 0 100 80" aria-hidden="true">${anPart("M8 20C36 2 78 6 94 24C96 38 88 44 80 44C82 56 70 62 60 60C58 70 44 74 32 66C12 58 4 38 8 20Z", "#bfe6fb", '<path d="M20 26Q50 16 78 28M24 42Q46 36 66 46" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>', 5)}</svg>`;
const AN_NOWING = `<svg class="anbin" viewBox="0 0 100 80" aria-hidden="true"><g fill="#c98a52" stroke="${AN_INK}" stroke-width="5"><ellipse cx="24" cy="32" rx="9" ry="12"/><ellipse cx="42" cy="17" rx="9" ry="12"/><ellipse cx="62" cy="17" rx="9" ry="12"/><ellipse cx="80" cy="32" rx="9" ry="12"/><path d="M52 38C68 38 80 54 76 66C70 76 60 70 52 70C44 70 34 76 28 66C24 54 36 38 52 38Z"/></g></svg>`;
const anItem = (k, bin, why) => ({ k: bin, html: animalArt(k), name: k, why });
const anSort = (say, bins, map, n, why) => ({ say, n, bins: bins.map(([k, html, name]) => ({ k, html, name })), get items() { return Object.entries(map).flatMap(([b, list]) => list.map(k => anItem(k, b, why && why(k, b)))); } });
const WINGS = anSort("Does it have wings?", [["y", AN_WING, "Wings"], ["n", AN_NOWING, "No wings"]], { y: ["robin", "owl", "duck", "chicken", "butterfly", "bee"], n: ["cat", "horse", "frog", "bear", "zebra", "rabbit"] }, 6);
const legWord = { a: "no legs", b: "two legs", c: "four legs" };
const LEGS = anSort("How many legs does it have?", [["a", "0", "No legs"], ["b", "2", "Two legs"], ["c", "4", "Four legs"]], { a: ["goldfish", "snail"], b: ["chicken", "duck", "robin", "owl"], c: ["cow", "pig", "horse", "dog", "cat", "zebra", "elephant"] }, 7, (k, b) => `${/^[aeo]/.test(k) ? "An" : "A"} ${k} has ${legWord[b]}.`);
const anPlacePic = k => `<span class="anplace">${anScene(k)}</span>`;
const AN_LIVE = { get bins() { return [["farm", "Farm"], ["forest", "Forest"], ["wild", "Grassland"]].map(([k, name]) => ({ k, name, html: anPlacePic(k) })); }, n: 8, say: "Where does each animal live?", items: null };
const AN_LIVES = { farm: ["cow", "pig", "horse", "sheep", "chicken"], forest: ["bear", "deer", "fox", "owl", "raccoon"], wild: ["lion", "elephant", "giraffe", "zebra"] };

/* the animal sound questions use the drawn animals too */
ANIMALS.forEach(a => { if (a[1] === "rooster") { a[1] = "chicken"; a[2] = "Cluck cluck!"; } a[0] = animalArt(a[1]); });

/* ---------- onto the Animals shelf (ages 2 to 4) ---------- */
AGES.filter(a => a.age <= 4).forEach(a => a.acts.forEach(x => { if (["Who Says Moo?", "Animal Sounds", "Animal Homes", "Feed the Animals", "Feed the Wild Animals"].includes(x.name)) x.area = "zoo"; }));
const anMeet = (k, name, set) => A("zoo", animalArt(k), name, meetAnimals, { set, n: 4 });
AGES.find(a => a.age === 2).acts.unshift(anMeet("cow", "Farm Animals", "farm"), anMeet("dog", "Pets", "pets"), anMeet("frog", "Backyard Animals", "yard"), anMeet("bear", "Forest Animals", "forest"), anMeet("lion", "Wild Animals", "wild"));
AGES.find(a => a.age === 3).acts.unshift(A("zoo", animalArt("fox"), "Who Is Hiding?", whoHides, { n: 5, opts: 3 }), A("zoo", animalArt("pig"), "Moms and Babies", (ctx, cfg) => matching(ctx, babyMatch(3))), A("zoo", animalArt("butterfly"), "Wings or No Wings?", (ctx, cfg) => sorting(ctx, WINGS)));
AGES.find(a => a.age === 4).acts.unshift(A("zoo", animalArt("owl"), "Who Is Hiding?", whoHides, { n: 6, opts: 4, low: true }), A("zoo", animalArt("elephant"), "Moms and Babies", (ctx, cfg) => matching(ctx, babyMatch(4))), A("zoo", animalArt("chicken"), "How Many Legs?", (ctx, cfg) => sorting(ctx, LEGS)), A("zoo", animalArt("zebra"), "Where Do They Live?", (ctx, cfg) => sorting(ctx, { ...AN_LIVE, items: Object.entries(AN_LIVES).flatMap(([b, l]) => l.map(k => anItem(k, b))) })));
/* the wrapped games keep their own look on the page */
AGES.forEach(a => a.acts.forEach(x => { if (x.area === "zoo" && !x.eng) x.eng = x.name === "Moms and Babies" ? "matching" : "sorting"; }));
