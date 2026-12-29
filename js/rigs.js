/* Drawn work vehicles: construction machines and a fire truck, with shading,
   tyres, tracks and hydraulic arms, so they look like the real machines. */
const RC = { y: "#f2b705", yd: "#c48a00", yl: "#ffdc55", o: "#ee8420", od: "#b85f0c", r: "#d42a2a", rd: "#9c1717", rl: "#f0605a", st: "#8d929c", sd: "#3a3d46", sl: "#d5d9e0", gl: "#a9d8f0", ink: "#26262b" };
const RS = 'stroke="#26262b" stroke-width="2" stroke-linejoin="round"';
const rigWheel = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#26262b"/><circle cx="${x}" cy="${y}" r="${r - 1.6}" fill="none" stroke="#56565f" stroke-width="2.4" stroke-dasharray="3 2.6"/><circle cx="${x}" cy="${y}" r="${r * .6}" fill="#c3c8d1" stroke="#26262b" stroke-width="1.2"/><circle cx="${x}" cy="${y}" r="${r * .42}" fill="#8d929c"/>${[0, 1, 2, 3, 4].map(i => `<circle cx="${(x + r * .3 * Math.cos(i * 1.2566)).toFixed(1)}" cy="${(y + r * .3 * Math.sin(i * 1.2566)).toFixed(1)}" r="${r * .07}" fill="#26262b"/>`).join("")}<circle cx="${x}" cy="${y}" r="${r * .14}" fill="#3a3d46"/>`;
/* the same wheel with spokes and a red hub, in its own group, so it can be seen turning */
const rigSpin = (x, y, r) => { const f = v => v.toFixed(1); return `<g class="rigspin" style="transform-origin:${x}px ${y}px">${rigWheel(x, y, r)}<circle cx="${x}" cy="${y}" r="${f(r * .56)}" fill="#e4e8ef" stroke="#26262b" stroke-width="1.4"/>${[0, 1, 2, 3, 4].map(i => `<path d="M${x} ${y}L${f(x + r * .5 * Math.cos(i * 1.2566))} ${f(y + r * .5 * Math.sin(i * 1.2566))}" stroke="#6d7482" stroke-width="${f(r * .147)}" stroke-linecap="round"/>`).join("")}<circle cx="${x}" cy="${y}" r="${f(r * .19)}" fill="#d42a2a" stroke="#26262b" stroke-width="1.2"/><path d="M${f(x - r * .7)} ${f(y - r * .333)}A${f(r * .773)} ${f(r * .773)} 0 0 1 ${f(x - r * .333)} ${f(y - r * .693)}" fill="none" stroke="#fff" stroke-width="${f(r * .147)}" stroke-linecap="round" opacity=".85"/></g>`; };
const rigTrack = (x, y, w, h) => {
  const r = h / 2, n = Math.max(2, Math.round((w - h) / (h * .62))), roll = [];
  for (let i = 1; i < n; i++) roll.push(`<circle cx="${(x + r + (w - h) * i / n).toFixed(1)}" cy="${y + h - r * .62}" r="${r * .36}" fill="#8d929c" stroke="#26262b" stroke-width="1"/>`);
  const end = cx => `<circle cx="${cx}" cy="${y + r}" r="${r - 3.4}" fill="#8d929c" stroke="#26262b" stroke-width="1.2"/><circle cx="${cx}" cy="${y + r}" r="${r * .26}" fill="#3a3d46"/>`;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="#26262b"/><rect x="${x + 1.5}" y="${y + 1.5}" width="${w - 3}" height="${h - 3}" rx="${r - 1.5}" fill="none" stroke="#5d5d66" stroke-width="2.6" stroke-dasharray="3.4 2.4"/><rect x="${x + 3.6}" y="${y + 3.6}" width="${w - 7.2}" height="${h - 7.2}" rx="${r - 3.6}" fill="#3a3d46"/>${end(x + r)}${end(x + w - r)}${roll.join("")}`;
};
/* a tapered steel arm between two pins, lit along its top edge */
const rigLimb = (a, b, w1, w2, fill) => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / L, ny = -(b[0] - a[0]) / L, f = v => v.toFixed(1);
  const P = (p, w, s) => `${f(p[0] + nx * w / 2 * s)} ${f(p[1] + ny * w / 2 * s)}`;
  return `<path d="M${P(a, w1, 1)}L${P(b, w2, 1)}L${P(b, w2, -1)}L${P(a, w1, -1)}Z" fill="${fill}" ${RS}/><path d="M${P(a, w1 - 5, 1)}L${P(b, w2 - 5, 1)}" stroke="#fff" stroke-opacity=".45" stroke-width="1.6" stroke-linecap="round"/>`;
};
/* a hydraulic piston: dark barrel, shiny rod */
const rigPiston = (a, b) => {
  const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], f = v => v.toFixed(1);
  return `<path d="M${f(m[0])} ${f(m[1])}L${f(b[0])} ${f(b[1])}" stroke="#26262b" stroke-width="4.4" stroke-linecap="round"/><path d="M${f(m[0])} ${f(m[1])}L${f(b[0])} ${f(b[1])}" stroke="#d5d9e0" stroke-width="2.4" stroke-linecap="round"/><path d="M${f(a[0])} ${f(a[1])}L${f(m[0])} ${f(m[1])}" stroke="#26262b" stroke-width="7.4" stroke-linecap="round"/><path d="M${f(a[0])} ${f(a[1])}L${f(m[0])} ${f(m[1])}" stroke="#4b4f5a" stroke-width="5" stroke-linecap="round"/>`;
};
const rigPin = (p, r = 3.4) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${r}" fill="#d5d9e0" stroke="#26262b" stroke-width="1.6"/>`;
/* a digging bucket with teeth, drawn pointing along +x from its pin */
/* the bucket hangs from its pin (0,0): a rounded back, an open mouth on the cab side, a dark wear strip and chunky teeth on the lip */
const rigBucket = (p, ang, fill, load) => `<g transform="translate(${p[0].toFixed(1)} ${p[1].toFixed(1)}) rotate(${ang.toFixed(1)})">
  ${load ? '<path d="M4 6Q4 17 11 18Q17 23 21 18L20 2Z" fill="#7a4a21" stroke="#26262b" stroke-width="1.6" stroke-linejoin="round"/><path d="M8 13Q11 15 14 16" stroke="#9a6536" stroke-width="1.6" stroke-linecap="round" fill="none"/>' : ""}
  <path d="M20.5 15L22 26H25.5L28 15Z" fill="#d5d9e0" stroke="#26262b" stroke-width="1.5" stroke-linejoin="round"/>
  <path d="M-6 0Q-6 -7 1 -7L13 -11Q22 -13 26 -5Q30 4 29 17L19 18Q18 10 12 7Q7 5 2 7Q-6 7 -6 0Z" fill="${fill}" ${RS}/>
  <path d="M23 -5Q27 4 26 14.5" stroke="#26262b" stroke-opacity=".34" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M3 -4L13 -7.5Q17 -8.5 19 -6" stroke="#fff" stroke-opacity=".5" stroke-width="1.8" stroke-linecap="round" fill="none"/></g>`;
const rigGlass = d => `<path d="${d}" fill="${RC.gl}" ${RS}/>`;
const rigShine = d => `<path d="${d}" stroke="#fff" stroke-opacity=".7" stroke-width="2" stroke-linecap="round" fill="none"/>`;

/* the excavator's house and tracks, placed so the boom pin sits at (px, py) */
const rigDiggerBase = (px, py) => `<g transform="translate(${px - 112} ${py - 106})">${rigTrack(30, 140, 108, 20)}<rect x="62" y="132" width="44" height="9" fill="#3a3d46" ${RS}/>
  <path d="M36 132V104Q36 98 42 98H84V132Z" fill="${RC.y}" ${RS}/><path d="M36 132V106Q36 100 40 99H50V132Z" fill="${RC.yd}" ${RS}/><path d="M56 106H78M56 112H78M56 118H78" stroke="${RC.yd}" stroke-width="2" stroke-linecap="round"/><rect x="38" y="126" width="84" height="6" fill="${RC.yd}" stroke="#26262b" stroke-width="1.4"/>
  <rect x="60" y="86" width="4" height="13" fill="#3a3d46" stroke="#26262b" stroke-width="1.2"/>
  <path d="M80 132V84Q80 78 86 78H104L110 92V132Z" fill="${RC.y}" ${RS}/>${rigGlass("M85 84H102L106 94V110H85Z")}${rigShine("M89 88L96 104")}<path d="M85 116H106" stroke="${RC.yd}" stroke-width="2"/>
  <path d="M104 132V112H124V132Z" fill="${RC.yd}" ${RS}/></g>`;
/* a mound of dirt sitting on the ground line: rx, ry are its half width and height */
const rigDirt = (x, y, rx, ry) => { const P = [[-1, 0], [-.86, .2], [-.66, .42], [-.5, .68], [-.26, .86], [-.04, 1], [.2, .9], [.42, .72], [.58, .46], [.82, .24], [1, 0]].map(([a, b]) => `${(x + a * rx).toFixed(1)} ${(y - b * ry).toFixed(1)}`);
  return `<path d="M${P.join("L")}Z" fill="#7a4a21" stroke="#4d2d13" stroke-width="2" stroke-linejoin="round"/>` + [[-.45, .4, .13, "#935f33"], [-.12, .72, .12, "#935f33"], [.26, .55, .15, "#935f33"], [-.1, .28, .14, "#5f3817"], [.5, .2, .11, "#5f3817"], [-.7, .12, .09, "#5f3817"], [.12, .12, .08, "#a8764a"]].map(([a, b, r, c]) => `<ellipse cx="${(x + a * rx).toFixed(1)}" cy="${(y - b * ry).toFixed(1)}" rx="${(r * rx).toFixed(1)}" ry="${(r * rx * .62).toFixed(1)}" fill="${c}"/>`).join(""); };
/* a dump truck facing right, its bed spanning x..x+60 at height y (bed top) */
const rigDumpSmall = (x, y, fill) => `<g transform="translate(${x - 230} ${y - 122})"><rect x="228" y="146" width="92" height="5" fill="#3a3d46" stroke="#26262b" stroke-width="1.4"/>
  <path d="M228 120H292L300 112H306V117H298L288 148H232Z" fill="${RC.y}" ${RS}/><path d="M244 124V144M258 124V144M272 124V144" stroke="${RC.yd}" stroke-width="2.4" stroke-linecap="round"/><path d="M231 123H290" stroke="${RC.yl}" stroke-width="2.4" stroke-linecap="round"/>
  ${fill ? `<path d="M233 121Q${233 + 26} ${121 - fill * 2.3} 287 121Z" fill="#7a4a21" stroke="#26262b" stroke-width="1.6"/>` : ""}
  <path d="M292 150V120H308L319 133H324V150Z" fill="${RC.o}" ${RS}/>${rigGlass("M297 124H307L315 134H297Z")}<rect x="319" y="138" width="5" height="5" fill="#fff3a8" stroke="#26262b" stroke-width="1"/><rect x="318" y="146" width="9" height="5" rx="1.5" fill="#8d929c" stroke="#26262b" stroke-width="1.2"/>
  ${rigWheel(245, 152, 8.5)}${rigWheel(265, 152, 8.5)}${rigWheel(308, 152, 8.5)}</g>`;

const RIG_ART = {
  digger: ["digger", () => {
    const p0 = [98, 72], p1 = [140, 24], p2 = [170, 66], d = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    return `<g transform="translate(-16 -36)">${rigDiggerBase(112, 106).replace(/^<g[^>]*>/, "<g>")}</g>${rigPiston([100, 92], d(p0, p1, .5))}${rigLimb(p0, p1, 15, 10, RC.y)}${rigPiston([d(p0, p1, .5)[0] - 5, d(p0, p1, .5)[1] - 6], [p1[0] + 2, p1[1] - 9])}${rigLimb([p1[0] - 4, p1[1] - 6], p2, 11, 7, RC.y)}${rigBucket(p2, 115, RC.sd)}${rigPin(p0)}${rigPin(p1)}${rigPin(p2, 2.8)}`;
  }],
  dump: ["dump truck", () => `<rect x="14" y="97" width="170" height="8" fill="#3a3d46" ${RS}/>
    <path d="M12 46H118L128 34H142V42H130L116 98H24Z" fill="${RC.y}" ${RS}/><path d="M40 54V92M62 54V92M84 54V92M104 54V92" stroke="${RC.yd}" stroke-width="3.4" stroke-linecap="round"/><path d="M17 51H116" stroke="${RC.yl}" stroke-width="3.4" stroke-linecap="round"/><path d="M26 95H115" stroke="${RC.yd}" stroke-width="3"/>
    <path d="M126 104V58H156L172 78H184V104Z" fill="${RC.o}" ${RS}/>${rigGlass("M133 63H154L166 79H133Z")}${rigShine("M139 67L146 76")}<path d="M133 84H166M150 84V101" stroke="${RC.od}" stroke-width="1.6"/><rect x="155" y="88" width="6" height="2.6" rx="1" fill="#26262b"/>
    <rect x="178" y="84" width="7" height="8" rx="1.5" fill="#fff3a8" stroke="#26262b" stroke-width="1.2"/><rect x="176" y="98" width="14" height="8" rx="2" fill="#8d929c" ${RS}/><rect x="122" y="40" width="4" height="20" fill="#8d929c" stroke="#26262b" stroke-width="1.2"/>
    ${rigWheel(42, 106, 15)}${rigWheel(74, 106, 15)}${rigWheel(156, 106, 15)}`],
  dozer: ["bulldozer", () => `${rigTrack(26, 94, 122, 27)}
    <path d="M40 94V62H132Q140 62 140 70V94Z" fill="${RC.y}" ${RS}/><path d="M96 70H132M96 77H132M96 84H132" stroke="${RC.yd}" stroke-width="2.4" stroke-linecap="round"/><rect x="40" y="87" width="100" height="7" fill="${RC.yd}" stroke="#26262b" stroke-width="1.4"/>
    <rect x="112" y="40" width="6" height="23" rx="2" fill="#3a3d46" ${RS}/><rect x="110" y="36" width="10" height="6" rx="2" fill="#3a3d46" ${RS}/>
    <path d="M46 62V30Q46 26 50 26H86Q90 26 90 30V62Z" fill="${RC.y}" ${RS}/>${rigGlass("M52 32H84V56H52Z")}${rigShine("M58 36L66 52")}<rect x="43" y="22" width="50" height="6" rx="2" fill="${RC.yd}" ${RS}/>
    ${rigPiston([128, 74], [160, 82])}<path d="M118 110H162" stroke="#26262b" stroke-width="9" stroke-linecap="round"/><path d="M118 110H162" stroke="${RC.yd}" stroke-width="5.6" stroke-linecap="round"/>
    <path d="M164 62Q150 92 168 122H176Q162 92 174 62Z" fill="#8d929c" ${RS}/><path d="M167 68Q158 92 170 116" stroke="#fff" stroke-opacity=".55" stroke-width="2" fill="none" stroke-linecap="round"/>`],
  mixer: ["cement mixer", () => `<rect x="14" y="97" width="170" height="8" fill="#3a3d46" ${RS}/><path d="M36 97L50 78H112L122 97Z" fill="#5b5f6a" ${RS}/>
    <g transform="rotate(-11 82 60)"><path d="M26 48L44 36H104Q132 40 136 60Q132 82 104 86H44L26 74Z" fill="#eceff3" ${RS}/><path d="M26 48L44 36V86L26 74Z" fill="#c9ced8" ${RS}/><path d="M60 36Q52 61 60 86M84 36Q76 61 84 86M108 37Q101 61 108 85" stroke="${RC.o}" stroke-width="7" fill="none"/><path d="M48 44Q84 38 122 48" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M46 80H104Q124 77 132 66" stroke="#aab0bc" stroke-width="3" stroke-linecap="round" fill="none"/></g>
    <path d="M22 60L8 92H16L30 66Z" fill="#8d929c" ${RS}/>
    <path d="M132 104V56H158L174 76H184V104Z" fill="${RC.y}" ${RS}/>${rigGlass("M138 61H156L168 77H138Z")}${rigShine("M143 65L150 74")}<path d="M138 82H168M152 82V101" stroke="${RC.yd}" stroke-width="1.6"/>
    <rect x="178" y="84" width="7" height="8" rx="1.5" fill="#fff3a8" stroke="#26262b" stroke-width="1.2"/><rect x="176" y="98" width="14" height="8" rx="2" fill="#8d929c" ${RS}/>
    ${rigWheel(40, 106, 15)}${rigWheel(72, 106, 15)}${rigWheel(158, 106, 15)}`],
  loader: ["front loader", () => `<path d="M24 96V66Q24 60 30 60H92V96Z" fill="${RC.y}" ${RS}/><path d="M24 96V68Q24 62 28 61H40V96Z" fill="${RC.yd}" ${RS}/><path d="M48 68H74M48 75H74M48 82H74" stroke="${RC.yd}" stroke-width="2.4" stroke-linecap="round"/><rect x="60" y="44" width="5" height="17" rx="2" fill="#3a3d46" ${RS}/>
    <path d="M76 84V32Q76 28 80 28H108L116 44V84Z" fill="${RC.y}" ${RS}/>${rigGlass("M82 34H106L111 46V66H82Z")}${rigShine("M88 38L96 58")}<rect x="73" y="24" width="40" height="6" rx="2" fill="${RC.yd}" ${RS}/>
    <rect x="86" y="84" width="48" height="14" fill="${RC.yd}" ${RS}/>
    ${rigPiston([112, 92], [142, 80])}${rigLimb([108, 66], [158, 92], 13, 9, RC.y)}${rigPin([108, 66])}
    <path d="M152 78H170L190 86L186 112H160Q150 96 152 78Z" fill="#8d929c" ${RS}/><path d="M157 82H170L184 88" stroke="#fff" stroke-opacity=".6" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M187 108l7 2l-7 3zM189 97l7 2l-7 3z" fill="#d5d9e0" stroke="#26262b" stroke-width="1.2" stroke-linejoin="round"/>${rigPin([158, 92])}
    ${rigWheel(52, 100, 21)}${rigWheel(126, 100, 21)}`],
  roller: ["road roller", () => `<path d="M30 92V60Q30 54 36 54H112L132 70V92Z" fill="${RC.y}" ${RS}/><path d="M30 92V62Q30 56 34 55H46V92Z" fill="${RC.yd}" ${RS}/><path d="M54 62H80M54 69H80M54 76H80" stroke="${RC.yd}" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M72 54V24M108 54V24" stroke="#26262b" stroke-width="5" stroke-linecap="round"/><path d="M72 54V24M108 54V24" stroke="#8d929c" stroke-width="2.4" stroke-linecap="round"/><rect x="62" y="16" width="58" height="8" rx="3" fill="${RC.yd}" ${RS}/><path d="M84 54V40H98V54" fill="#3a3d46" ${RS}/>
    <path d="M118 74H156L152 96H124Z" fill="${RC.yd}" ${RS}/>
    <circle cx="150" cy="96" r="25" fill="#9aa0aa" ${RS}/><circle cx="150" cy="96" r="20" fill="#b9bec8"/><path d="M134 84A20 20 0 0 1 158 78" stroke="#fff" stroke-opacity=".8" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="150" cy="96" r="5" fill="#3a3d46" stroke="#26262b" stroke-width="1.4"/>
    ${rigWheel(52, 98, 23)}`],
  fire: ["fire truck", () => `<rect x="10" y="96" width="178" height="8" fill="#3a3d46" ${RS}/>
    <path d="M12 100V54H138V100Z" fill="${RC.r}" ${RS}/><path d="M14 57H136" stroke="${RC.rl}" stroke-width="3" stroke-linecap="round"/>
    <rect x="20" y="62" width="30" height="20" rx="2" fill="#c3c8d1" ${RS}/><path d="M20 67H50M20 72H50M20 77H50" stroke="#8d929c" stroke-width="1.4"/><rect x="56" y="62" width="30" height="20" rx="2" fill="#c3c8d1" ${RS}/><path d="M56 67H86M56 72H86M56 77H86" stroke="#8d929c" stroke-width="1.4"/>
    <rect x="92" y="60" width="40" height="24" rx="2" fill="#3a3d46" ${RS}/><circle cx="101" cy="68" r="4" fill="#fff" stroke="#26262b" stroke-width="1.2"/><circle cx="112" cy="68" r="4" fill="#fff" stroke="#26262b" stroke-width="1.2"/><circle cx="124" cy="72" r="6.5" fill="${RC.y}" stroke="#26262b" stroke-width="1.4"/><circle cx="124" cy="72" r="2.6" fill="#26262b"/><path d="M98 79H114" stroke="#d5d9e0" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M12 86H186V91H12Z" fill="#fff" stroke="#26262b" stroke-width="1.2"/><path d="M12 91H186" stroke="${RC.y}" stroke-width="2"/>
    <path d="M138 100V46H164Q182 46 186 72V100Z" fill="${RC.r}" ${RS}/>${rigGlass("M144 52H163Q175 53 178 72H144Z")}${rigShine("M150 56L157 68")}<path d="M160 52V72" stroke="#26262b" stroke-width="1.6"/><path d="M144 78H180" stroke="${RC.rd}" stroke-width="1.6"/>
    <rect x="148" y="38" width="20" height="8" rx="3" fill="#2f7fe0" ${RS}/><rect x="156" y="38" width="12" height="8" rx="3" fill="#e8433f" ${RS}/>
    <rect x="181" y="76" width="6" height="8" rx="1.5" fill="#fff3a8" stroke="#26262b" stroke-width="1.2"/><rect x="178" y="97" width="14" height="8" rx="2" fill="#c3c8d1" ${RS}/>
    <rect x="62" y="46" width="22" height="8" fill="#3a3d46" ${RS}/><path d="M16 38H134M16 46H134" stroke="#26262b" stroke-width="4.6" stroke-linecap="round"/><path d="M16 38H134M16 46H134" stroke="#d5d9e0" stroke-width="2.4" stroke-linecap="round"/><path d="${[26, 40, 54, 68, 82, 96, 110, 124].map(x => `M${x} 38V46`).join("")}" stroke="#26262b" stroke-width="2.2"/>
    <path d="M24 100A20 20 0 0 1 64 100ZM138 100A20 20 0 0 1 178 100Z" fill="#26262b"/>${rigWheel(44, 106, 15)}${rigWheel(158, 106, 15)}`]
};
const rig = k => `<svg class="rig" viewBox="0 0 200 126" role="img" aria-label="${RIG_ART[k][0]}">${RIG_ART[k][1]()}</svg>`;
