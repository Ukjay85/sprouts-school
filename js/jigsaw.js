"use strict";
/* Jigsaw puzzles: a drawn picture cut into 25 to 50 interlocking pieces, in different outline shapes. */
const JO = 'stroke="#2b2350" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
const jSun = (x, y, r) => `<g>${range(0, 6).map(i => { const a = i * 6.2832 / 7 - 1.57; return `<path d="M${(x + (r + 9) * Math.cos(a)).toFixed(0)} ${(y + (r + 9) * Math.sin(a)).toFixed(0)}L${(x + (r + 30) * Math.cos(a)).toFixed(0)} ${(y + (r + 30) * Math.sin(a)).toFixed(0)}" stroke="#ffb020" stroke-width="10" stroke-linecap="round"/>`; }).join("")}<circle cx="${x}" cy="${y}" r="${r}" fill="#ffd21f" ${JO}/><circle cx="${x - r * .3}" cy="${y - r * .3}" r="${r * .22}" fill="#fff3a8"/></g>`;
const jCloud = (x, y, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 0a18 18 0 0 1 28-14a26 26 0 0 1 48 2a18 18 0 0 1 8 34H4a16 16 0 0 1-4-22Z" fill="#fff" ${JO}/>`;
const jTree = (x, y, s = 1, fruit = "#e5484d") => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-9" y="-10" width="18" height="60" rx="5" fill="#a9703c" ${JO}/><circle cx="-24" cy="-22" r="26" fill="#4fa63f" ${JO}/><circle cx="24" cy="-22" r="26" fill="#5fb04a" ${JO}/><circle cx="0" cy="-48" r="32" fill="#6cc04f" ${JO}/><circle cx="-18" cy="-28" r="6" fill="${fruit}"/><circle cx="16" cy="-50" r="6" fill="${fruit}"/><circle cx="22" cy="-18" r="6" fill="${fruit}"/><circle cx="-6" cy="-62" r="6" fill="${fruit}"/></g>`;
const jFlower = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0V70" stroke="#2f8a43" stroke-width="7" stroke-linecap="round"/><path d="M0 44q-26-4-30-24q26 0 30 24zM0 54q26-4 30-24q-26 0-30 24z" fill="#5fb04a" ${JO} stroke-width="3"/>${range(0, 5).map(i => `<circle cx="${(19 * Math.cos(i * 1.047)).toFixed(1)}" cy="${(19 * Math.sin(i * 1.047)).toFixed(1)}" r="13" fill="${c}" ${JO} stroke-width="3"/>`).join("")}<circle r="11" fill="#ffd21f" ${JO} stroke-width="3"/><circle cx="-3" cy="-3" r="2" fill="#b98a10"/><circle cx="4" cy="2" r="2" fill="#b98a10"/></g>`;
const jFish = (x, y, s, c, c2, flip) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})"><path d="M34 0L62-22V22Z" fill="${c2}" ${JO}/><path d="M-6-22q10-18 24-4zM-4 22q10 16 22 4z" fill="${c2}" ${JO} stroke-width="3"/><ellipse rx="42" ry="25" fill="${c}" ${JO}/><path d="M-8-23V23M10-21V21" stroke="${c2}" stroke-width="8"/><ellipse rx="42" ry="25" fill="none" ${JO}/><circle cx="-24" cy="-6" r="7" fill="#fff" ${JO} stroke-width="2.5"/><circle cx="-25" cy="-6" r="3" fill="#2b2350"/><path d="M-38 8q6 5 12 2" fill="none" ${JO} stroke-width="2.5"/></g>`;
const jFly = (x, y, s, c, c2) => `<g transform="translate(${x} ${y}) scale(${s}) rotate(${rnd(-25, 25)})"><ellipse cx="-17" cy="-10" rx="17" ry="14" fill="${c}" ${JO} stroke-width="3"/><ellipse cx="17" cy="-10" rx="17" ry="14" fill="${c}" ${JO} stroke-width="3"/><ellipse cx="-13" cy="12" rx="12" ry="10" fill="${c2}" ${JO} stroke-width="3"/><ellipse cx="13" cy="12" rx="12" ry="10" fill="${c2}" ${JO} stroke-width="3"/><circle cx="-17" cy="-10" r="5" fill="#fff"/><circle cx="17" cy="-10" r="5" fill="#fff"/><rect x="-3.5" y="-20" width="7" height="40" rx="3.5" fill="#2b2350"/></g>`;
const jHouse = (x, y, w, c, roof) => `<g transform="translate(${x} ${y})"><rect width="${w}" height="${w * .72}" fill="${c}" ${JO}/><path d="M${-w * .08} 0L${w / 2} ${-w * .46}L${w * 1.08} 0Z" fill="${roof}" ${JO}/><rect x="${w * .38}" y="${w * .32}" width="${w * .24}" height="${w * .4}" fill="#a9703c" ${JO}/><rect x="${w * .1}" y="${w * .18}" width="${w * .2}" height="${w * .2}" fill="#cfeefc" ${JO} stroke-width="3"/><rect x="${w * .7}" y="${w * .18}" width="${w * .2}" height="${w * .2}" fill="#cfeefc" ${JO} stroke-width="3"/></g>`;
const jRig = (k, x, y, w) => `<svg x="${x}" y="${y}" width="${w}" height="${w * .63}" viewBox="0 0 200 126">${RIG_ART[k][1]()}</svg>`;
const jGrass = (y, c) => `<path d="M0 ${y}${range(0, 36).map(i => `l10-${6 + i % 3 * 5}l10 ${6 + i % 3 * 5}`).join("")}V540H0Z" fill="${c}"/>`;
const RB7 = ["#e5484d", "#ee8420", "#ffd21f", "#43b05c", "#3f86e0", "#4b4fc4", "#8f4fc8"];
const JIG_PICS = [
  ["fire truck", () => `<rect width="720" height="540" fill="#9fdcf9"/>${jSun(92, 82, 40)}${jCloud(250, 70, 1.3)}${jCloud(520, 110, 1.1)}
    ${[["#f2a05a", 0, 150, 130], ["#8fd3c8", 130, 190, 100], ["#f7a8c4", 230, 130, 150], ["#b7a4ee", 380, 200, 120], ["#ffd766", 500, 160, 120], ["#8fc1f2", 620, 210, 100]].map(([c, x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="${380 - y}" fill="${c}" ${JO}/>${range(0, Math.floor((360 - y) / 58) - 1).map(r => range(0, Math.floor(w / 46) - 1).map(q => `<rect x="${x + 14 + q * 44}" y="${y + 18 + r * 56}" width="26" height="32" rx="3" fill="${(r + q) % 2 ? "#fff6c2" : "#cfeefc"}" ${JO} stroke-width="3"/>`).join("")).join("")}`).join("")}
    ${jTree(46, 350, .8)}${jTree(690, 352, .8, "#ffb020")}<rect y="380" width="720" height="26" fill="#d9dde6" ${JO}/><rect y="404" width="720" height="140" fill="#6b6f7a"/><path d="M0 478H720" stroke="#ffd21f" stroke-width="9" stroke-dasharray="48 34"/>
    <path d="M610 380v-58h22v58" fill="#e5484d" ${JO}/><circle cx="621" cy="316" r="13" fill="#e5484d" ${JO}/>${jRig("fire", 120, 228, 460)}`],
  ["digger", () => `<rect width="720" height="540" fill="#aee3fb"/>${jSun(620, 86, 40)}${jCloud(80, 60, 1.4)}${jCloud(330, 100, 1.1)}
    <path d="M0 330Q120 210 250 300Q380 190 520 290Q640 230 720 300V540H0Z" fill="#c98f4e" ${JO}/><path d="M0 400Q200 350 380 400T720 390V540H0Z" fill="#b57a3c"/>
    ${range(0, 30).map(() => `<circle cx="${rnd(10, 710)}" cy="${rnd(330, 530)}" r="${rnd(3, 8)}" fill="${pick(["#8a5f38", "#e0b27a", "#9aa0ad"])}"/>`).join("")}
    ${[60, 330, 660].map(x => `<g transform="translate(${x} 470)"><path d="M-22 44L-8-34H8L22 44Z" fill="#ee8420" ${JO}/><path d="M-13 4H13M-17 26H17" stroke="#fff" stroke-width="8"/><rect x="-30" y="42" width="60" height="12" rx="4" fill="#ee8420" ${JO}/></g>`).join("")}
    <g transform="translate(360 250)"><rect x="-70" y="-30" width="140" height="60" rx="8" fill="#ffd21f" ${JO}/><path d="M-70 0H70M-36-30L-66 30M0-30L-30 30M36-30L6 30M70-26L42 30" stroke="#2b2350" stroke-width="7"/><path d="M-50 30V92M50 30V92" ${JO} stroke-width="7"/></g>
    ${jRig("digger", 10, 190, 360)}${jRig("dump", 380, 270, 330)}`],
  ["flower garden", () => `<rect width="720" height="540" fill="#bfe9ff"/>${jSun(630, 80, 38)}${jCloud(60, 50, 1.3)}${jCloud(300, 90, 1)}<path d="M0 290Q180 220 360 280T720 260V540H0Z" fill="#9fdc7a" ${JO}/>${jGrass(420, "#6cc04f")}
    ${[[70, 300, 1.5, 0], [190, 350, 1.2, 1], [300, 270, 1.7, 2], [420, 350, 1.3, 4], [530, 280, 1.6, 6], [650, 350, 1.3, 1], [120, 430, 1.1, 5], [360, 440, 1.1, 0], [590, 440, 1.1, 2], [250, 450, .9, 6], [480, 460, .9, 5]].map(([x, y, s, c]) => jFlower(x, y, s, RB7[c])).join("")}
    ${jFly(170, 170, 1.3, "#f77fb0", "#ffd21f")}${jFly(430, 150, 1.5, "#5cbdf0", "#8f6fe0")}${jFly(560, 200, 1.1, "#ffb020", "#e5484d")}
    ${[[250, 240], [640, 250], [40, 480], [690, 500]].map(([x, y]) => `<g transform="translate(${x} ${y})"><ellipse rx="17" ry="13" fill="#e5484d" ${JO} stroke-width="3"/><path d="M0-13V13" ${JO} stroke-width="3"/><circle cx="-8" cy="-3" r="3" fill="#2b2350"/><circle cx="8" cy="3" r="3" fill="#2b2350"/><circle cx="-6" cy="6" r="2.5" fill="#2b2350"/><circle cx="-19" cy="0" r="7" fill="#2b2350"/></g>`).join("")}`],
  ["ocean fish", () => `<defs><linearGradient id="jsea" x2="0" y2="1"><stop offset="0" stop-color="#7fd4f5"/><stop offset="1" stop-color="#2f7fd0"/></linearGradient></defs><rect width="720" height="540" fill="url(#jsea)"/>
    <path d="M0 40q30-22 60 0t60 0t60 0t60 0t60 0t60 0t60 0t60 0t60 0t60 0t60 0t60 0" fill="none" stroke="#fff" stroke-width="6" opacity=".7"/>
    <path d="M0 470Q180 430 360 465T720 450V540H0Z" fill="#f3d98a" ${JO}/>${range(0, 22).map(() => `<circle cx="${rnd(10, 710)}" cy="${rnd(475, 535)}" r="${rnd(2, 5)}" fill="#d9a85a"/>`).join("")}
    ${[[60, "#43b05c"], [150, "#2f8a43"], [600, "#43b05c"], [680, "#6cc04f"], [380, "#2f8a43"]].map(([x, c]) => `<path d="M${x} 480q-26-50 0-90t0-90q30 44 6 90t10 90Z" fill="${c}" ${JO}/>`).join("")}
    ${jFish(150, 130, 1.5, "#ffb020", "#e5484d")}${jFish(470, 110, 1.2, "#f77fb0", "#8f4fc8", 1)}${jFish(330, 250, 1.8, "#ffd21f", "#ee8420")}${jFish(600, 280, 1.3, "#6fce6a", "#22b0a8", 1)}${jFish(120, 340, 1.2, "#b7a4ee", "#4b4fc4", 1)}${jFish(520, 400, 1.1, "#ff8a70", "#ffd21f")}${jFish(250, 410, .9, "#8fe0f2", "#3f86e0")}
    ${range(0, 16).map(() => { const r = rnd(6, 15); return `<circle cx="${rnd(20, 700)}" cy="${rnd(60, 440)}" r="${r}" fill="rgba(255,255,255,.35)" stroke="#fff" stroke-width="3"/>`; }).join("")}
    <path transform="translate(300 495)" d="M0-30L8-9L30-9L12 5L19 27L0 13L-19 27L-12 5L-30-9L-8-9Z" fill="#ff8a70" ${JO}/><path transform="translate(640 500) scale(.8)" d="M0-30L8-9L30-9L12 5L19 27L0 13L-19 27L-12 5L-30-9L-8-9Z" fill="#f77fb0" ${JO}/>`],
  ["farm", () => `<rect width="720" height="540" fill="#aee3fb"/>${jSun(90, 80, 38)}${jCloud(250, 50, 1.2)}${jCloud(540, 80, 1.4)}<path d="M0 260Q160 170 330 250Q500 160 720 240V540H0Z" fill="#8fd36b" ${JO}/><path d="M0 360Q240 310 420 360T720 350V540H0Z" fill="#6cc04f" ${JO}/>
    <g transform="translate(400 150)"><path d="M0 70L40 10L110-16L180 10L220 70V220H0Z" fill="#e5484d" ${JO}/><path d="M-12 74L36 4L110-24L184 4L232 74" fill="none" stroke="#8f231c" stroke-width="12" stroke-linejoin="round"/><rect x="70" y="110" width="80" height="110" fill="#fff" ${JO}/><path d="M70 110L150 220M150 110L70 220" ${JO}/><rect x="86" y="30" width="48" height="40" rx="4" fill="#fff6c2" ${JO}/></g>
    ${jTree(80, 300, 1.2)}${jTree(230, 270, 1)}${jTree(680, 300, 1.1, "#ffb020")}
    <path d="M0 400H720M0 430H720" stroke="#a9703c" stroke-width="10"/>${range(0, 9).map(i => `<rect x="${10 + i * 86}" y="384" width="16" height="66" rx="4" fill="#c9853f" ${JO} stroke-width="3"/>`).join("")}
    <ellipse cx="540" cy="490" rx="150" ry="38" fill="#7fd4f5" ${JO}/>${[[490, 478, 1], [590, 492, -1]].map(([x, y, f]) => `<g transform="translate(${x} ${y}) scale(${f} 1)"><ellipse rx="30" ry="17" fill="#fff" ${JO} stroke-width="3"/><circle cx="-26" cy="-20" r="14" fill="#fff" ${JO} stroke-width="3"/><path d="M-38-20l-16 5l16 5Z" fill="#ffb020" ${JO} stroke-width="3"/><circle cx="-30" cy="-23" r="2.6" fill="#2b2350"/><path d="M-4-4q14-8 24 2" fill="none" ${JO} stroke-width="3"/></g>`).join("")}
    ${[[120, 470], [270, 490]].map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="M-22 16v26M-6 18v26M12 18v26M26 16v26" ${JO} stroke-width="7"/>${[[-22, 0], [0, -8], [22, 0], [-10, 12], [12, 12], [-30, 12], [30, 10]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="17" fill="#fff" ${JO} stroke-width="3"/>`).join("")}<ellipse cx="-44" cy="-4" rx="14" ry="17" fill="#4a4458" ${JO} stroke-width="3"/><circle cx="-48" cy="-8" r="3" fill="#fff"/></g>`).join("")}`],
  ["rainbow meadow", () => `<rect width="720" height="540" fill="#bfe9ff"/>${RB7.map((c, i) => `<path d="M${40 + i * 24} 420A${320 - i * 24} ${320 - i * 24} 0 0 1 ${680 - i * 24} 420" fill="none" stroke="${c}" stroke-width="25"/>`).join("")}
    ${jCloud(20, 380, 1.7)}${jCloud(560, 380, 1.7)}${jSun(360, 330, 44)}<path d="M0 420Q180 370 360 410T720 400V540H0Z" fill="#8fd36b" ${JO}/>${jGrass(480, "#6cc04f")}
    ${jHouse(300, 372, 120, "#ffe59a", "#e5484d")}${jTree(120, 440, 1.1)}${jTree(610, 440, 1.1, "#ffb020")}${jCloud(120, 60, 1.1)}${jCloud(460, 40, 1.2)}
    ${[[40, 470, 0], [210, 470, 2], [270, 480, 6], [460, 480, 4], [520, 470, 1], [690, 470, 5]].map(([x, y, c]) => jFlower(x, y, .8, RB7[c])).join("")}${jFly(250, 250, 1, "#f77fb0", "#ffd21f")}${jFly(480, 230, 1, "#5cbdf0", "#8f6fe0")}`],
];
const JIG_SHAPES = [
  ["rectangle", 720, 540, "M0 0H720V540H0Z"], ["rectangle", 720, 540, "M0 0H720V540H0Z"],
  ["circle", 600, 600, "M300 0A300 300 0 1 1 300 600A300 300 0 1 1 300 0Z"],
  ["house", 600, 600, "M300 0L600 230V600H0V230Z"],
  ["hexagon", 660, 572, "M165 0H495L660 286L495 572H165L0 286Z"],
  ["leaf", 560, 640, "M280 0C470 150 560 300 560 410A280 230 0 0 1 0 410C0 300 90 150 280 0Z"],
  ["oval", 720, 520, "M360 0A360 260 0 1 1 360 520A360 260 0 1 1 360 0Z"],
];
const JIG_TAB = [[[.42, 0], [.40, -.10], [.37, -.14]], [[.30, -.24], [.42, -.32], [.50, -.32]], [[.58, -.32], [.70, -.24], [.63, -.14]], [[.60, -.10], [.58, 0], [.65, 0]]];
let jigLast = "";
/* The picture is painted once into a flat image, so dragging a piece never has to redraw the whole drawing. */
function jigsaw(ctx, cfg) {
  const [pname, scene] = pick(JIG_PICS.filter(p => p[0] !== jigLast)); jigLast = pname;
  const art = scene(), img = new Image(), fall = () => ctx.alive() && jigBuild(ctx, cfg, art);
  img.onload = () => {
    try { const c = document.createElement("canvas"); c.width = 1440; c.height = 1080; c.getContext("2d").drawImage(img, 0, 0, 1440, 1080); c.toBlob(b => { if (!ctx.alive()) return; if (!b) return fall(); const u = URL.createObjectURL(b); ctx.onExit(() => URL.revokeObjectURL(u)); jigBuild(ctx, cfg, `<image href="${u}" width="720" height="540"/>`); }, "image/png"); }
    catch (e) { fall(); }
  };
  img.onerror = fall;
  const hold = document.createElement("div"); hold.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="1080" viewBox="0 0 720 540">${art}</svg>`;
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(hold.firstChild));
}
function jigBuild(ctx, cfg, art) {
  const [lo, hi] = cfg.lv || [1, 1], key = cfg.pieces ? "jigsaw" + cfg.pieces : cfg.small ? "jigsawSmall" : "jigsaw", lvl = puzLevel(key, lo, hi), T = cfg.pieces || (cfg.small ? [4, 6, 9, 12] : [25, 30, 36, 42, 49])[lvl - 1];
  const [sname, W, H, D] = cfg.small ? JIG_SHAPES[0] : pick(JIG_SHAPES);
  const st = ctx.stage, box = el("div", "jigbox"), bar = el("div", "row jbar");
  st.replaceChildren(bar, box);
  const bw = box.clientWidth || 800, bh = box.clientHeight > 120 ? box.clientHeight : 500, VW = 1200, VH = Math.round(Math.max(560, Math.min(2200, 1200 * bh / bw))), tall = VH > 1050;
  const A = tall ? [16, 16, 1168, VH * .5 - 24] : [16, 16, 600, VH - 32], R = tall ? [16, VH * .5 + 8, 1168, VH * .5 - 24] : [640, 16, 544, VH - 32];
  const s = Math.min(A[2] / W, A[3] / H), bx = A[0] + (A[2] - W * s) / 2, by = A[1] + (A[3] - H * s) / 2;
  /* choose a grid whose piece count is close to the target */
  const p2 = new Path2D(D), cx2 = document.createElement("canvas").getContext("2d"), inside = (x, y) => cx2.isPointInPath(p2, x, y);
  let best = null;
  for (let cols = 2; cols <= 11; cols++) for (let rows = 2; rows <= 11; rows++) {
    const cw = W / cols, ch = H / rows; if (cw / ch > 1.36 || ch / cw > 1.36) continue;
    const keep = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { let n = 0; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) if (inside((c + (i + .5) / 6) * cw, (r + (j + .5) / 6) * ch)) n++; if (n >= 12) keep.push([r, c]); }
    if (cfg.small ? keep.length !== T : keep.length < 25 || keep.length > 50) continue;
    const score = Math.abs(keep.length - T) + Math.random() * .5; if (!best || score < best.score) best = { cols, rows, cw, ch, keep, score };
  }
  const { cols, rows, cw, ch, keep } = best, k = Math.min(cw, ch);
  const Hs = range(0, rows).map(r => range(0, cols - 1).map(() => r && r < rows ? pick([-1, 1]) : 0)), Vs = range(0, rows - 1).map(() => range(0, cols).map(c => c && c < cols ? pick([-1, 1]) : 0));
  const edge = (ax, ay, bx2, by2, sg) => {
    if (!sg) return `L${bx2.toFixed(1)} ${by2.toFixed(1)}`;
    const ux = bx2 - ax, uy = by2 - ay, L = Math.hypot(ux, uy), nx = -uy / L, ny = ux / L, P = ([a, b]) => `${(ax + ux * a + nx * b * k * sg).toFixed(1)} ${(ay + uy * a + ny * b * k * sg).toFixed(1)}`;
    return `L${P([.35, 0])}` + JIG_TAB.map(c => "C" + c.map(P).join(" ")).join("") + `L${bx2.toFixed(1)} ${by2.toFixed(1)}`;
  };
  const pieces = keep.map(([r, c]) => { const x0 = c * cw, y0 = r * ch, x1 = x0 + cw, y1 = y0 + ch; return { d: `M${x0.toFixed(1)} ${y0.toFixed(1)}` + edge(x0, y0, x1, y0, Hs[r][c]) + edge(x1, y0, x1, y1, Vs[r][c + 1]) + edge(x1, y1, x0, y1, -Hs[r + 1][c]) + edge(x0, y1, x0, y0, -Vs[r][c]) + "Z", cx: x0 + cw / 2, cy: y0 + ch / 2 }; });
  const N = pieces.length, pic = `<use href="#jpic" width="${W}" height="${H}"/>`;
  const count = el("span", "jcount", `0 / ${N}`);
  bar.append(...(cfg.pieces ? [] : [puzTag(lvl)]), el("span", "jthumb", `<svg viewBox="0 0 720 540">${art}</svg>`), count);
  box.innerHTML = (`<svg class="jig" viewBox="0 0 ${VW} ${VH}"><defs><symbol id="jpic" viewBox="0 0 720 540" preserveAspectRatio="xMidYMid slice">${art}</symbol><clipPath id="jout"><path d="${D}"/></clipPath>${pieces.map((p, i) => `<clipPath id="jc${i}"><path d="${p.d}"/></clipPath>`).join("")}</defs>
    <rect x="${R[0]}" y="${R[1]}" width="${R[2]}" height="${R[3]}" rx="26" fill="rgba(255,255,255,.4)" stroke="rgba(43,35,80,.18)" stroke-width="4" stroke-dasharray="14 12"/>
    <g class="jroot" transform="translate(${bx.toFixed(1)} ${by.toFixed(1)}) scale(${s.toFixed(4)})"><path d="${D}" fill="#fff" stroke="#2b2350" stroke-width="${(6 / s).toFixed(1)}"/>
    <g clip-path="url(#jout)">${cfg.small || lvl <= 3 ? `<g opacity=".28">${pic}</g>` : ""}${pieces.map(p => `<path d="${p.d}" fill="none" stroke="rgba(43,35,80,.22)" stroke-width="2.5"/>`).join("")}</g>
    <g class="jps">${pieces.map((p, i) => `<g class="jp" data-i="${i}"><g clip-path="url(#jout)"><g clip-path="url(#jc${i})">${pic}<path d="${D}" class="jedge"/></g><path d="${p.d}" class="jedge"/></g></g>`).join("")}</g>
    <g class="jfull" clip-path="url(#jout)" opacity="0" pointer-events="none">${pic}</g></g></svg>`);
  const root = box.querySelector(".jroot"), layer = box.querySelector(".jps"), els = [...layer.children], pos = [], tol = k * (cfg.small ? .5 : .38); let placed = 0, done = false;
  const toBoard = ev => new DOMPoint(ev.clientX, ev.clientY).matrixTransform(root.getScreenCTM().inverse());
  const put = (i, x, y) => { pos[i] = [x, y]; els[i].setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`); };
  /* scatter the pieces over the tray */
  const tc = Math.max(2, Math.round(Math.sqrt(N * R[2] / R[3]))), tr = Math.ceil(N / tc), order = shuffle(range(0, N - 1));
  order.forEach((i, q) => { const tx = R[0] + (q % tc + .5) * R[2] / tc + rnd(-12, 12), ty = R[1] + ((q / tc | 0) + .5) * R[3] / tr + rnd(-12, 12); put(i, (tx - bx) / s - pieces[i].cx, (ty - by) / s - pieces[i].cy); });
  order.forEach(i => layer.append(els[i]));
  els.forEach((e, i) => {
    let grab = null;
    e.onpointerdown = ev => { if (done || e.classList.contains("set")) return; e.setPointerCapture(ev.pointerId); const p = toBoard(ev); grab = [p.x - pos[i][0], p.y - pos[i][1]]; layer.append(e); e.classList.add("held"); };
    e.onpointermove = ev => { if (!grab) return; const p = toBoard(ev), lim = (v, a, b) => Math.max(a, Math.min(b, v)); put(i, lim(p.x - grab[0], (10 - bx) / s - pieces[i].cx, (VW - 10 - bx) / s - pieces[i].cx), lim(p.y - grab[1], (10 - by) / s - pieces[i].cy, (VH - 10 - by) / s - pieces[i].cy)); };
    e.onpointerup = e.onpointercancel = () => {
      if (!grab) return; grab = null; e.classList.remove("held");
      if (Math.hypot(pos[i][0], pos[i][1]) > tol) return;
      put(i, 0, 0); e.classList.add("set"); layer.prepend(e); sfx.pop(); placed++; count.textContent = `${placed} / ${N}`;
      if (placed < N) return;
      done = true; box.querySelector(".jfull").setAttribute("opacity", "1"); box.classList.add("won"); sfx.good(); say("You finished the puzzle!"); if (!cfg.pieces) puzUp(key, lvl, hi); ctx.later(() => ctx.done(), 3200);
    };
  });
  ctx.pips(0, 1);
  ctx.prompt("Drag each piece to its place to build the picture.");
}
addTo(5, A("puzzle", "🧩", "Jigsaw Puzzle", jigsaw, { lv: [1, 2] }));
addTo(6, A("puzzle", "🧩", "Jigsaw Puzzle", jigsaw, { lv: [1, 4] }));
addTo(7, A("puzzle", "🧩", "Jigsaw Puzzle", jigsaw, { lv: [1, 5] }));
addTo(2, A("puzzle", "🧩", "Little Jigsaw", jigsaw, { small: true, lv: [1, 2] }));
addTo(3, A("puzzle", "🧩", "Little Jigsaw", jigsaw, { small: true, lv: [1, 3] }));
addTo(4, A("puzzle", "🧩", "Little Jigsaw", jigsaw, { small: true, lv: [2, 4] }));
