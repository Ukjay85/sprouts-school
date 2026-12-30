/* ---------- Animals, ages 2 to 4: Whose Tail Is This? and Pet Care ---------- */

/* ================= Whose Tail Is This? A tail sticks out from behind a bush =================
   w, h: size of the picture. b: where the tail meets the body. d: the side the tail is on (1 right, -1 left).
   p: a loose line drawn around the tail, so only the tail shows. */
const TAILS = {
  dog: { w: 560, h: 502, d: -1, b: [92, 238], p: "0,80 60,85 72,195 122,212 84,266 0,245" },
  cat: { w: 542, h: 560, d: -1, b: [88, 262], p: "0,0 130,0 130,60 82,130 86,212 116,238 72,290 0,235" },
  cow: { w: 560, h: 467, d: 1, b: [495, 165], p: "486,136 545,170 560,250 560,370 500,370 500,290 520,262 503,205 488,178" },
  horse: { w: 532, h: 560, d: 1, b: [436, 225], p: "422,192 500,200 532,330 532,480 440,480 450,350 440,260 422,215" },
  pig: { w: 560, h: 498, d: 1, b: [496, 222], p: "490,205 496,135 560,135 560,218 530,236 494,236" },
  rabbit: { w: 321, h: 560, d: 1, b: [280, 470], p: "274,412 321,405 321,518 280,514 284,468" },
  fox: { w: 560, h: 485, d: 1, b: [372, 248], p: "358,202 440,196 545,300 560,430 500,434 412,352 388,308 374,256" },
  squirrel: { w: 502, h: 560, d: 1, b: [300, 380], p: "225,90 258,24 400,0 502,50 502,225 430,262 447,330 442,420 400,482 335,506 322,372 242,292 225,200" },
  beaver: { w: 560, h: 482, d: 1, b: [345, 428], p: "330,405 400,366 500,314 560,325 560,400 440,452 330,452" },
  raccoon: { w: 547, h: 560, d: 1, b: [372, 440], p: "352,330 360,275 420,185 490,178 547,215 535,400 480,505 400,525 345,522 382,440 384,372" },
  lion: { w: 560, h: 499, d: 1, b: [432, 256], p: "426,232 462,262 484,340 505,328 560,322 560,408 490,408 455,362 442,310 428,268" },
  zebra: { w: 477, h: 560, d: 1, b: [420, 245], p: "414,216 445,250 470,350 477,400 477,475 428,440 434,390 444,370 426,290" },
  monkey: { w: 468, h: 560, d: 1, b: [372, 488], p: "340,188 468,188 468,440 400,508 360,508 378,456 408,420 394,340 340,262" },
  tiger: { w: 560, h: 389, d: 1, b: [426, 160], p: "414,108 452,126 484,240 520,286 560,276 560,334 480,334 444,262 430,190" },
  skunk: { w: 560, h: 444, d: -1, b: [150, 255], p: "0,0 238,0 238,120 192,190 172,240 130,312 60,292 0,185" },
  kangaroo: { w: 417, h: 560, d: -1, b: [178, 488], p: "0,478 100,482 158,440 190,458 190,520 100,526 0,512" }
};
const TAIL_FACT = {
  dog: "A dog wags its tail when it is happy.", cat: "A cat's tail helps it balance.", cow: "A cow swishes its tail to keep flies away.", horse: "A horse's tail is long and hairy.",
  pig: "Many pigs have a curly tail.", rabbit: "A rabbit has a short, fluffy tail.", fox: "A fox curls up in its fluffy tail to stay warm.", squirrel: "A squirrel's bushy tail helps it balance.",
  beaver: "A beaver's tail is flat and wide.", raccoon: "A raccoon has rings on its tail.", lion: "A lion has a tuft of fur at the end of its tail.", zebra: "A zebra swishes its tail to keep flies away.",
  monkey: "Many monkeys use their long tails to balance.", tiger: "Even a tiger's tail has stripes.", skunk: "A skunk has a big, fluffy tail.", kangaroo: "A kangaroo leans on its strong tail."
};
/* tails that look too much alike are never choices together */
const TAIL_LIKE = [["cow", "zebra", "lion"], ["cat", "tiger"], ["fox", "squirrel"], ["dog", "horse"], ["skunk", "raccoon"]];
/* fur, feathers, shells and scales, very close up (assets/animals/…-coat.webp) */
const COATS = {
  zebra: ["Whose stripes are these?", "A zebra has black and white stripes."], tiger: ["Whose stripes are these?", "A tiger has orange fur with dark stripes."],
  giraffe: ["Whose spots are these?", "A giraffe has big brown patches."], cow: ["Whose spots are these?", "This cow has black and white patches."], dog: ["Whose spots are these?", "This dog has brown spots."],
  turtle: ["Whose shell is this?", "A turtle's hard shell keeps it safe."], sheep: ["Whose wool is this?", "A sheep has thick, curly wool."],
  owl: ["Whose feathers are these?", "An owl's soft feathers help it fly quietly."], peacock: ["Whose feathers are these?", "A peacock has long, bright feathers."],
  goldfish: ["Whose scales are these?", "A goldfish is covered in shiny scales."], crocodile: ["Whose scales are these?", "A crocodile has thick, bumpy scales."]
};
const pcPlace = k => Object.keys(ANIMAL_SETS).find(p => p !== "pets" && ANIMAL_SETS[p].includes(k)) || (/tiger|skunk/.test(k) ? "forest" : /dog|cat|rabbit|turtle|goldfish/.test(k) ? "yard" : "wild");
/* a trimmed hedge with straight sides, so the tail comes out right at its edge */
const PC_HEDGE = (() => {
  const shape = "M26 520C2 500 14 470 8 440C-6 410 14 380 8 350C-8 320 12 290 8 260C-6 230 12 200 8 170C-8 140 10 110 10 84C2 40 34 10 70 18C96 -8 140 -4 160 14C190 -10 236 -8 256 12C286 -10 332 -6 350 14C376 -8 420 -4 434 20C474 14 500 44 490 84C490 110 508 140 492 170C488 200 506 230 492 260C488 290 508 320 492 350C486 380 506 410 492 440C486 470 498 500 474 520Z", tones = ["#2f7d38", "#3d9443", "#55ad4c", "#74c455", "#93d765"];
  let q = 11; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647;
  const leaves = range(0, 519).map(i => { const y = 530 - i + rnd() * 16, x = rnd() * 500, t = Math.min(4, Math.floor(i / 520 * 3.2 + rnd() * 1.9)); return `<path d="M0 0C-9 -6 -9 -18 0 -26C9 -18 9 -6 0 0Z" fill="${tones[t]}" stroke="#24602d" stroke-width="1" transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${Math.round(rnd() * 150 - 75)})"/>`; }).join("");
  const rose = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="13" fill="#f27da2" stroke="#a83e68" stroke-width="2"/><path d="M-8 1A8 8 0 0 1 7 -5A7 7 0 0 1 3 7A5 5 0 0 1 -3 0" fill="none" stroke="#c4527c" stroke-width="2.5" stroke-linecap="round"/><path d="M-8 -7Q-3 -12 4 -10" fill="none" stroke="#ffc2d4" stroke-width="2.5" stroke-linecap="round"/></g>`;
  return `<defs><clipPath id="pchedge"><path d="${shape}"/></clipPath><linearGradient id="pchedgeg" x2="0" y2="1"><stop stop-color="#62b84e"/><stop offset="1" stop-color="#26692f"/></linearGradient></defs><g clip-path="url(#pchedge)"><path d="${shape}" fill="url(#pchedgeg)"/>${leaves}</g><path d="${shape}" fill="none" stroke="#24502d" stroke-width="4" stroke-linejoin="round"/>${[[80, 90, 1.1], [190, 60, .9], [310, 100, 1.1], [420, 70, .95], [130, 190, 1], [260, 200, .9], [390, 190, 1.1], [70, 300, .95], [200, 310, 1.1], [330, 320, 1], [440, 300, .9]].map(p => rose(...p)).join("")}`;
})();
const pcBush = (x, y) => `<g class="tlbush"><g transform="translate(${x} ${y})">${PC_HEDGE}</g></g>`;
function tailScene(k) {
  const t = TAILS[k], xy = t.p.split(" ").map(q => q.split(",").map(Number)), xs = xy.map(q => q[0]), ys = xy.map(q => q[1]);
  const tw = Math.max(...xs) - Math.min(...xs), th = Math.max(...ys) - Math.min(...ys), s = Math.min(370 / Math.max(tw, th), 1.75, 760 / t.h, 520 / (t.h - Math.min(...ys)));
  const bx = 450 + t.d * 60, x = bx - t.b[0] * s, y = 536 - t.h * s, by = y + t.b[1] * s, top = Math.max(40, Math.min(by - 120, 300));
  const s2 = Math.min(500 / t.h, 640 / t.w), bw = 500, left = t.d > 0 ? bx + 8 - bw : bx - 8;
  return `<svg class="tlsvg" viewBox="0 0 900 560" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><defs><clipPath id="tlclip"><polygon points="${t.p}"/></clipPath></defs>
    <g class="tlmove" style="transform:translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${s.toFixed(3)})" data-to="translate(${(450 - t.w * s2 / 2).toFixed(1)}px,${(540 - t.h * s2).toFixed(1)}px) scale(${s2.toFixed(3)})">
      <g class="tlwag" style="transform-origin:${t.b[0]}px ${t.b[1]}px"><g class="tlclip" clip-path="url(#tlclip)"><image href="assets/animals/${k}.webp" width="${t.w}" height="${t.h}"/></g></g></g>
    ${pcBush(left, top)}</svg>`;
}
const coatScene = k => `<div class="ctbox"><svg class="ctglass" viewBox="0 0 420 420" aria-hidden="true"><defs><clipPath id="ctclip"><circle cx="190" cy="190" r="158"/></clipPath><linearGradient id="cthan" x2="1"><stop stop-color="#b9713a"/><stop offset=".5" stop-color="#e2a065"/><stop offset="1" stop-color="#9a5a2b"/></linearGradient></defs>
  <path d="M302 302L398 398" stroke="${AN_INK}" stroke-width="50" stroke-linecap="round"/><path d="M306 306L396 396" stroke="#c07a42" stroke-width="38" stroke-linecap="round"/><path d="M316 304L398 386" stroke="#eab581" stroke-width="8" stroke-linecap="round"/>
  <circle cx="190" cy="190" r="158" fill="#fff"/><image href="assets/animals/${k}-coat.webp" x="32" y="32" width="316" height="316" clip-path="url(#ctclip)"/>
  <circle cx="190" cy="190" r="164" fill="none" stroke="${AN_INK}" stroke-width="30"/><circle cx="190" cy="190" r="164" fill="none" stroke="#f0b429" stroke-width="20"/><path d="M62 88A164 164 0 0 1 150 31" fill="none" stroke="#fff3c4" stroke-width="8" stroke-linecap="round"/><path d="M78 142A124 124 0 0 1 136 80" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" opacity=".6"/></svg></div><div class="ctwho">${animalArt(k, "", true)}</div>`;
function whoseTail(ctx, cfg) {
  const opts = cfg.opts || 3, tails = shuffle(cfg.tails).slice(0, cfg.n || 5).map(k => ["tail", k]);
  const coats = shuffle(Object.keys(COATS)).filter(k => !tails.some(t => t[1] === k)).slice(0, cfg.coats || 0).map(k => ["coat", k]);
  const list = [...tails, ...coats]; let r = 0;
  (function round() {
    ctx.pips(r, list.length);
    if (r >= list.length) return ctx.done();
    const [kind, k] = list[r], tail = kind === "tail", box = el("div", "zhide tlbox", anScene(pcPlace(k)) + (tail ? tailScene(k) : coatScene(k))), row = el("div", "row zopts");
    const others = [];
    shuffle(tail ? cfg.tails : Object.keys(COATS)).forEach(x => { if (x !== k && others.length < opts - 1 && !(tail && [k, ...others].some(o => TAIL_LIKE.some(g => g.includes(o) && g.includes(x))))) others.push(x); });
    let locked = false;
    shuffle([k, ...others]).forEach(x => {
      const b = btn("opt zopt", animalArt(x), () => {
        if (locked || b.classList.contains("no")) return;
        if (x !== k) { b.classList.add("no"); sfx.soft(); return say(`That is the ${x}. Try another one.`); }
        locked = true; b.classList.add("right"); box.classList.add("out"); sfx.good(); burst(b); r++;
        if (tail) { box.querySelector(".tlclip").removeAttribute("clip-path"); const m = box.querySelector(".tlmove"); m.style.transform = m.dataset.to; }
        else ctx.later(() => anGo(box.querySelector(".ctwho")), 450);
        say(`Yes! It is the ${k}! ${tail ? TAIL_FACT[k] : COATS[k][1]}`); anAfter(ctx, 2600, round);
      }, x);
      row.append(b);
    });
    ctx.stage.replaceChildren(box, row);
    ctx.prompt(tail ? "Whose tail is this?" : COATS[k][0]);
  })();
}

/* ================= Pet Care: one small job at a time ================= */
const PC_DEFS = `<defs>
  <linearGradient id="pcwater" x2="0" y2="1"><stop stop-color="#bdeaff"/><stop offset="1" stop-color="#4aaee6"/></linearGradient>
  <linearGradient id="pcbowl" x2="1"><stop stop-color="#d9493f"/><stop offset=".35" stop-color="#f47a6a"/><stop offset="1" stop-color="#b8342f"/></linearGradient>
  <linearGradient id="pcwood" x2="0" y2="1"><stop stop-color="#e0a263"/><stop offset="1" stop-color="#a9652f"/></linearGradient>
  <linearGradient id="pccarrot" x2="1"><stop stop-color="#ffab4d"/><stop offset=".55" stop-color="#f5862a"/><stop offset="1" stop-color="#d5641a"/></linearGradient>
  <linearGradient id="pcleaf" x2="1" y2="1"><stop stop-color="#b6e36c"/><stop offset="1" stop-color="#4f9f3a"/></linearGradient>
  <linearGradient id="pcbag" x2="1"><stop stop-color="#3f8fd0"/><stop offset=".45" stop-color="#69b4ec"/><stop offset="1" stop-color="#2c6ea8"/></linearGradient>
  <linearGradient id="pcquilt" x2="0" y2="1"><stop stop-color="#9ad7e6"/><stop offset="1" stop-color="#5fb0cc"/></linearGradient>
  <linearGradient id="pccloth" x2="1" y2="1"><stop stop-color="#ffe58a"/><stop offset="1" stop-color="#f2b736"/></linearGradient></defs>`;
const PCI = `stroke="${AN_INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
const PC_ART = {
  /* the jug of water, spout to the left */
  jug: `<path d="M74 -44Q132 -52 130 2Q128 48 72 44" fill="none" stroke="${AN_INK}" stroke-width="26" stroke-linecap="round"/><path d="M74 -44Q132 -52 130 2Q128 48 72 44" fill="none" stroke="#dff4ff" stroke-width="15" stroke-linecap="round"/>
    <path d="M-72 -92L-104 -108Q-96 -78 -76 -60L-66 78Q-62 96 -40 96H44Q66 96 68 78L78 -92Q2 -80 -72 -92Z" fill="#e9f8ff" ${PCI}/><path d="M-72 -22Q-36 -34 0 -22T72 -22L64 76Q62 90 44 90H-40Q-58 90 -61 76Z" fill="url(#pcwater)"/><path d="M-72 -22Q-36 -34 0 -22T72 -22" fill="none" stroke="#fff" stroke-width="5"/><path d="M-50 -64L-44 58" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".8"/>`,
  brush: `<path d="M34 -10Q92 -34 142 -30Q166 -26 164 -8Q162 10 138 12Q90 14 34 26Z" fill="url(#pcwood)" ${PCI}/><path d="M60 -8Q100 -22 138 -19" fill="none" stroke="#ffd9a8" stroke-width="6" stroke-linecap="round"/>
    <g stroke="#6a5a8f" stroke-width="5" stroke-linecap="round">${range(0, 10).map(i => `<path d="M${-72 + i * 11.5} 30L${-76 + i * 12.3} 62"/>`).join("")}</g><path d="M-86 30Q-96 -26 -20 -28Q52 -30 52 22Q52 36 40 36H-74Q-86 36 -86 30Z" fill="url(#pcwood)" ${PCI}/><path d="M-66 -2Q-48 -16 -14 -16" fill="none" stroke="#ffd9a8" stroke-width="7" stroke-linecap="round"/>`,
  carrot: `<path d="M84 -38Q104 -86 146 -78Q132 -56 108 -40Q150 -56 168 -26Q138 -12 104 -26Q138 -6 128 20Q98 10 84 -20Z" fill="url(#pcleaf)" ${PCI}/><path d="M92 -34Q120 -50 134 -66M100 -28Q130 -30 150 -28" fill="none" stroke="#dcf5a4" stroke-width="4" stroke-linecap="round"/>
    <path d="M98 -48Q118 -22 96 2Q20 58 -118 74Q-46 -20 48 -56Q82 -66 98 -48Z" fill="url(#pccarrot)" ${PCI}/><path d="M44 -44Q60 -34 58 -18M2 -20Q16 -12 14 4M-34 6Q-22 12 -24 24M72 6Q62 -2 62 -12" fill="none" stroke="#c4561a" stroke-width="4" stroke-linecap="round"/><path d="M76 -48Q36 -48 -20 -8" fill="none" stroke="#ffd39a" stroke-width="8" stroke-linecap="round" opacity=".8"/>`,
  seeds: [[-52, 22, -20], [4, -26, 14], [54, 20, 32], [-4, 40, -4]].map(([x, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 -50Q30 -8 22 26Q0 50 -22 26Q-30 -8 0 -50Z" fill="#f4ead6" ${PCI}/><path d="M-8 -26Q-16 6 -10 32M8 -26Q16 6 10 32M0 -36V38" fill="none" stroke="#4b4157" stroke-width="6" stroke-linecap="round"/></g>`).join(""),
  leaf: `<path d="M-112 56Q-124 14 -92 -6Q-100 -48 -56 -52Q-34 -92 10 -74Q58 -98 80 -58Q124 -50 114 -8Q132 34 88 48Q62 84 20 66Q-24 92 -52 62Q-86 80 -112 56Z" fill="url(#pcleaf)" ${PCI}/><path d="M-104 52Q-10 18 88 -40M-52 34Q-60 0 -52 -28M-6 14Q-14 -24 2 -52M42 -12Q36 -38 48 -58M-20 20Q10 40 28 48M26 -2Q60 12 78 28" fill="none" stroke="#eefac0" stroke-width="6" stroke-linecap="round"/>`,
  /* the bag of kitten food, open corner to the left */
  bag: `<path d="M-70 -86Q0 -72 72 -90L84 78Q82 96 62 98H-58Q-80 96 -80 78Z" fill="url(#pcbag)" ${PCI}/><path d="M-70 -86Q0 -72 72 -90L74 -62Q0 -44 -73 -58Z" fill="#fff2cf" ${PCI}/><ellipse cx="2" cy="26" rx="52" ry="46" fill="#fff8e6" stroke="${AN_INK}" stroke-width="4"/>
    <path d="M-32 26Q-6 -4 24 22L42 6V46L24 30Q-6 56 -32 26Z" fill="#f59a3c" stroke="${AN_INK}" stroke-width="4" stroke-linejoin="round"/><circle cx="-14" cy="22" r="4" fill="${AN_INK}"/><path d="M-62 -34L-64 60" stroke="#c3e4ff" stroke-width="8" stroke-linecap="round" opacity=".8"/>`,
  /* the shaker of fish food, holes to the left when it tips */
  shaker: `<path d="M-46 -52H46L52 78Q50 92 34 92H-34Q-50 92 -52 78Z" fill="#8a63cf" ${PCI}/><path d="M-34 -38L-38 72" stroke="#c9b0f3" stroke-width="9" stroke-linecap="round"/><path d="M-50 -52Q-48 -92 0 -92Q48 -92 50 -52Z" fill="#f0b429" ${PCI}/><g fill="${AN_INK}"><circle cx="-18" cy="-72" r="4"/><circle cx="0" cy="-78" r="4"/><circle cx="18" cy="-72" r="4"/></g>
    <ellipse cx="2" cy="22" rx="38" ry="34" fill="#fff8e6" stroke="${AN_INK}" stroke-width="4"/><path d="M-24 22Q-4 2 16 20L30 8V38L16 26Q-4 44 -24 22Z" fill="#f59a3c" stroke="${AN_INK}" stroke-width="4" stroke-linejoin="round"/>`,
  cloth: `<path d="M-84 -34Q-60 -66 -24 -52Q14 -74 46 -52Q88 -56 86 -14Q104 26 68 50Q34 76 0 58Q-46 76 -72 46Q-104 14 -84 -34Z" fill="url(#pccloth)" ${PCI}/><path d="M-58 -18Q-20 -34 14 -18T62 -14M-60 18Q-18 0 20 18T66 20" fill="none" stroke="#fff6cf" stroke-width="7" stroke-linecap="round"/><path d="M-30 -50Q-20 -10 -34 56M34 -52Q30 0 44 54" fill="none" stroke="#d39a22" stroke-width="4" stroke-linecap="round" opacity=".7"/>`,
  blanket: `<path d="M-88 -46Q0 -62 88 -46V58Q0 72 -88 58Z" fill="url(#pcquilt)" ${PCI}/><path d="M-88 -46Q0 -62 88 -46V-20Q0 -36 -88 -20Z" fill="#fff6dc" ${PCI}/><g fill="#fff6dc"><circle cx="-54" cy="8" r="9"/><circle cx="0" cy="4" r="9"/><circle cx="54" cy="8" r="9"/><circle cx="-28" cy="38" r="9"/><circle cx="28" cy="38" r="9"/></g>`
};
const pcIcon = k => `<svg class="animal pcicon" viewBox="-140 -116 310 232" aria-hidden="true">${PC_DEFS}${PC_ART[k]}</svg>`;
/* a pet's picture, where it stands, and where its mouth and messy fur are (in picture units) */
const PETS = {
  dog: { w: 560, h: 502, k: "dog", mouth: [425, 176], mess: [[120, 260], [190, 250], [260, 262], [325, 270], [150, 320], [240, 330], [330, 350], [390, 290]], fur: "#5a3821", tuft: "#c79a6c", jobs: ["water", "brush"] },
  rabbit: { w: 321, h: 560, k: "rabbit", mouth: [86, 292], mess: [[60, 370], [120, 350], [190, 370], [110, 430], [215, 430], [160, 480], [60, 460], [170, 415]], fur: "#7a5636", tuft: "#c9a47c", jobs: ["carrot", "brush"] },
  hamster: { w: 473, h: 560, k: "hamster", mouth: [236, 200], mess: [[90, 340], [170, 380], [300, 380], [390, 340], [110, 440], [236, 450], [370, 440], [236, 330]], fur: "#8a4f1c", tuft: "#f0b765", jobs: ["seeds", "brush"] },
  turtle: { w: 560, h: 314, k: "turtle", flip: true, mouth: [34, 74], jobs: ["leaf", "water"] },
  goldfish: { k: "goldfish", bowl: true, jobs: ["flakes", "wipe"] },
  kitten: { w: 523, h: 560, k: "cat-baby", mouth: [410, 208], jobs: ["kibble", "tuck"] }
};
const PC_JOB = {
  water: { icon: "jug", tool: "water", act: "pour", need: p => `The ${p} is thirsty.`, how: "Tap the water jug!", yes: () => "Slurp, slurp! Pets need fresh water every day." },
  kibble: { icon: "bag", tool: "food", act: "pour", need: p => `The ${p} is hungry.`, how: "Tap the bag of food!", yes: () => "Yum, yum! Now the kitten is full." },
  flakes: { icon: "shaker", tool: "food", act: "pour", need: p => `The ${p} is hungry.`, how: "Tap the fish food!", yes: () => "Gulp! A goldfish needs just a little bit of food." },
  carrot: { icon: "carrot", tool: "food", act: "feed", need: p => `The ${p} is hungry.`, how: "Give the rabbit the carrot!", yes: () => "Crunch, crunch! A carrot is a treat for a rabbit." },
  seeds: { icon: "seeds", tool: "food", act: "feed", need: p => `The ${p} is hungry.`, how: "Give the hamster the seeds!", yes: () => "Munch, munch! Hamsters love seeds." },
  leaf: { icon: "leaf", tool: "food", act: "feed", need: p => `The ${p} is hungry.`, how: "Give the turtle the green leaf!", yes: () => "Munch, munch! Many turtles eat leafy greens." },
  brush: { icon: "brush", tool: "brush", act: "rub", need: p => `The ${p} has messy fur.`, how: "Rub with the brush!", yes: () => "So soft! Brushing keeps fur clean and smooth." },
  wipe: { icon: "cloth", tool: "cloth", act: "rub", need: () => "The fish bowl is dirty.", how: "Rub it clean with the cloth!", yes: () => "Sparkling clean! A fish needs a clean home." },
  tuck: { icon: "blanket", tool: "blanket", act: "tuck", need: p => `The ${p} is sleepy.`, how: "Pull up the blanket!", yes: () => "Good night, kitten. Sleep tight!" }
};
const PC_FLOOR = 590;
/* where the pet stands: tall ones a little smaller, all with their feet on the rug */
const pcFit = p => { const s = Math.min(430 / p.h, 440 / p.w), x = 320 - p.w * s / 2, y = PC_FLOOR - p.h * s; return { s, x, y, at: ([a, b]) => [x + (p.flip ? p.w - a : a) * s, y + b * s] }; };
function pcPet(name) {
  const p = PETS[name];
  if (p.bowl) return `<path d="M92 ${PC_FLOOR - 118}H548V${PC_FLOOR - 92}H92Z" fill="url(#pcwood)" ${PCI}/><path d="M124 ${PC_FLOOR - 92}H160L150 ${PC_FLOOR + 6}H128ZM480 ${PC_FLOOR - 92}H516L512 ${PC_FLOOR + 6}H490Z" fill="url(#pcwood)" ${PCI}/><path d="M108 ${PC_FLOOR - 109}H530" stroke="#ffd9a8" stroke-width="5" stroke-linecap="round"/>
    <svg x="100" y="${PC_FLOOR - 484}" width="440" height="363" viewBox="0 0 320 264" class="animal an-goldfish"><g class="an-all">${anPic("goldfish")}</g></svg>`;
  const f = pcFit(p);
  return `<ellipse cx="320" cy="${PC_FLOOR - 4}" rx="${p.w * f.s * .46}" ry="17" fill="rgba(43,35,80,.22)"/><svg x="${f.x}" y="${f.y}" width="${p.w * f.s}" height="${p.h * f.s}" viewBox="0 0 ${p.w} ${p.h}" class="animal an-${name}"><g class="an-all"><g class="an-pt"><g ${p.flip ? `transform="translate(${p.w} 0) scale(-1 1)"` : ""}><image href="assets/animals/${p.k}.webp" width="${p.w}" height="${p.h}"/></g></g></g></svg>`;
}
function petCare(ctx, cfg) {
  const some = shuffle(cfg.pets).slice(0, cfg.n - 1), pets = [...some, "kitten"], jobs = pets.flatMap(p => (cfg.one && p !== "kitten" ? [pick(PETS[p].jobs)] : PETS[p].jobs).map(j => [p, j]));
  const box = el("div", "pcroom", anScene("pets", true) + `<svg class="pcsvg" viewBox="0 0 900 640" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${PC_DEFS}<g class="pcback"></g><g class="pcpet"></g><g class="pcfx"></g><g class="pcprop"></g></svg><div class="pcnight"></div>`), tray = el("div", "row zopts pctray"), wrap = el("div", "pcwrap");
  const svg = box.querySelector(".pcsvg"), G = c => svg.querySelector("." + c);
  wrap.append(box); if (cfg.choose) wrap.append(tray);
  ctx.stage.replaceChildren(wrap);
  let r = 0, shown = "";
  const at = ev => { const m = svg.getScreenCTM().inverse(), q = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m); return [q.x, q.y]; };
  const put = (g, x, y, a = 0, s = 1) => { g.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${a}deg) scale(${s})`; };
  const hiss = (len, f, vol) => { if (store.sound && ac) muHiss(ac, muOut(), ac.currentTime, len, vol, "bandpass", f, .5, .08); };
  const wiggle = () => { const a = G("pcpet").querySelector(".animal"); if (!a) return; a.classList.remove("go"); void a.getBoundingClientRect(); a.classList.add("go"); };
  const free = () => { box.onpointerdown = box.onpointermove = box.onpointerup = box.onpointercancel = null; };
  /* a hand shows what to do if nothing has been touched for a few seconds */
  let hand = null, idle = 0;
  const point = (x, y, how) => { clearHand(); idle = ctx.later(() => { hand = document.createElementNS("http://www.w3.org/2000/svg", "g"); hand.innerHTML = `<text class="pchand ${how}" x="0" y="0">👆</text>`; hand.setAttribute("transform", `translate(${x} ${y})`); svg.append(hand); }, 1800); };
  const clearHand = () => { clearTimeout(idle); if (hand) { hand.remove(); hand = null; } };

  function next() {
    ctx.pips(r, jobs.length); free(); clearHand();
    if (r >= jobs.length) return ctx.done();
    const [pet, job] = jobs[r], J = PC_JOB[job];
    G("pcprop").innerHTML = ""; G("pcfx").innerHTML = "";
    if (shown !== pet) { shown = pet; G("pcback").innerHTML = ""; G("pcpet").innerHTML = pcPet(pet); G("pcpet").classList.remove("in"); void G("pcpet").getBoundingClientRect(); G("pcpet").classList.add("in"); }
    setUp(pet, job);
    if (!cfg.choose) return start(pet, job, true);
    /* the older ones work out what the pet needs first */
    const mine = J.icon, all = ["jug", "brush", "blanket", "cloth"].filter(k => k !== mine && !(k === "cloth" && job === "brush") && !(k === "brush" && job === "wipe"));
    let locked = false; tray.replaceChildren(); wrap.classList.add("ask");
    shuffle([mine, ...sample(all, 2)]).forEach(k => {
      const word = k === mine ? J.tool : { jug: "water", brush: "brush", blanket: "blanket", cloth: "cloth" }[k], b = btn("opt zopt", pcIcon(k), () => {
        if (locked || b.classList.contains("no")) return;
        if (k !== mine) { b.classList.add("no"); sfx.soft(); return say(`Not the ${word}. Try another one.`); }
        locked = true; b.classList.add("right"); sfx.good(); burst(b); ctx.later(() => { wrap.classList.remove("ask"); start(pet, job, false); }, 650);
      }, word);
      b.dataset.k = k; tray.append(b);
    });
    ctx.prompt(`${J.need(pet)} What does ${pet === "goldfish" ? "it" : "the " + pet} need?`);
  }

  function finish(job, wait = 1500) {
    free(); clearHand(); r++; ctx.pips(r, jobs.length); sfx.good(); say(PC_JOB[job].yes());
    anAfter(ctx, wait, next);
  }
  /* the bowl, bed or mess that goes with each job is there before the job starts */
  function setUp(pet, job) {
    const J = PC_JOB[job], back = G("pcback"), fx = G("pcfx");
    if (/water|kibble/.test(job)) fx.innerHTML = `<g class="pcdish"><ellipse cx="640" cy="596" rx="112" ry="14" fill="rgba(43,35,80,.22)"/><ellipse cx="640" cy="536" rx="96" ry="24" fill="#8f2a27" ${PCI}/><clipPath id="pcdishc"><path d="M548 536A92 21 0 0 1 732 536V600H548Z"/></clipPath><g clip-path="url(#pcdishc)"><g class="pcfill">${job === "water" ? `<ellipse cx="640" cy="540" rx="90" ry="19" fill="url(#pcwater)"/><path d="M590 536q18 -8 36 0M650 544q16 -7 32 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>` : range(0, 26).map(i => `<circle cx="${570 + i * 53 % 142}" cy="${528 + i * 7 % 20}" r="10" fill="${["#b8713a", "#a05c2a", "#cf8a4c"][i % 3]}" stroke="#6b3c18" stroke-width="2.5"/>`).join("")}</g></g>
      <path d="M544 536Q640 580 736 536L752 588Q640 612 528 588Z" fill="url(#pcbowl)" ${PCI}/><path d="M562 560Q600 574 632 575" fill="none" stroke="#ffb9a8" stroke-width="8" stroke-linecap="round"/><g transform="translate(676 574) scale(.8)" fill="#fff3d6"><ellipse cy="7" rx="13" ry="10"/><circle cx="-15" cy="-6" r="6"/><circle cx="-5" cy="-13" r="6"/><circle cx="7" cy="-13" r="6"/><circle cx="16" cy="-5" r="6"/></g></g>`;
    if (job === "brush") { const p = PETS[pet], f = pcFit(p); fx.innerHTML = p.mess.map((q, i) => { const [x, y] = f.at(q); return `<g class="pcmess" data-x="${x}" data-y="${y}" transform="translate(${x} ${y}) rotate(${i * 67 % 90 - 45}) scale(.8)"><g><path d="M-30 14Q-24 -12 -38 -24Q-14 -20 -10 -4Q-10 -26 2 -38Q8 -20 10 -4Q18 -22 38 -24Q24 -6 30 14Q0 26 -30 14Z" fill="${p.tuft}" stroke="${p.fur}" stroke-width="4" stroke-linejoin="round"/><path d="M-22 8Q-20 -8 -26 -16M-2 8Q-4 -12 1 -24M20 8Q18 -6 26 -16" fill="none" stroke="${p.fur}" stroke-width="3" stroke-linecap="round" opacity=".7"/></g></g>`; }).join(""); }
    if (job === "wipe") fx.innerHTML = [[200, 240], [300, 200], [410, 230], [190, 330], [290, 300], [400, 330], [250, 400], [370, 410]].map(([x, y], i) => `<g class="pcmess" data-x="${x}" data-y="${y}" transform="translate(${x} ${y}) rotate(${i * 50})"><g><path d="M-44 4Q-50 -26 -20 -26Q-6 -44 18 -28Q48 -30 44 0Q52 26 20 28Q-4 44 -22 26Q-46 28 -44 4Z" fill="#6f9a3c" opacity=".72"/><g fill="#8fbb52" opacity=".85"><circle cx="-16" cy="-6" r="8"/><circle cx="14" cy="8" r="10"/><circle cx="10" cy="-14" r="5"/></g></g></g>`).join("");
    if (job === "tuck") {
      back.innerHTML = `<ellipse cx="320" cy="596" rx="262" ry="22" fill="rgba(43,35,80,.22)"/><path d="M76 470Q70 372 150 366Q320 338 490 366Q570 372 564 470L556 560H84Z" fill="#c98a4e" ${PCI}/><path d="M112 470Q112 398 170 394Q320 372 470 394Q528 398 528 470L520 540H120Z" fill="#fff3d9" stroke="${AN_INK}" stroke-width="4"/>`;
      fx.innerHTML = `<g class="pclids"></g><clipPath id="pcbedc"><rect x="0" y="0" width="900" height="560"/></clipPath><g clip-path="url(#pcbedc)"><g class="pcquilt"><path d="M104 0Q320 -34 536 0V230H104Z" fill="url(#pcquilt)" ${PCI}/><g fill="#fff6dc" opacity=".95">${range(0, 17).map(i => `<circle cx="${134 + i % 6 * 67 + (i > 5 && i < 12 ? 34 : 0)}" cy="${62 + Math.floor(i / 6) * 48}" r="10"/>`).join("")}</g><path d="M104 0Q320 -34 536 0V34Q320 2 104 34Z" fill="#fff6dc" ${PCI}/></g></g>
        <g class="pcrim"><path d="M62 500Q320 548 578 500L560 588Q320 622 80 588Z" fill="url(#pcwood)" ${PCI}/><g fill="none" stroke="#8a4f22" stroke-width="5" stroke-linecap="round" opacity=".75"><path d="M72 530Q320 576 568 530M78 560Q320 604 562 560"/>${range(0, 11).map(i => `<path d="M${98 + i * 42} ${516 + (i % 2) * 30 + 10 * Math.sin(i / 11 * 3.1)}v22"/>`).join("")}</g><path d="M80 512Q200 536 330 536" fill="none" stroke="#ffd9a8" stroke-width="6" stroke-linecap="round"/></g>`;
      quilt(0);
    }
  }
  /* 0: folded down behind the rim, 1: up under the kitten's chin */
  function quilt(t) { const q = G("pcfx").querySelector(".pcquilt"); if (q) q.style.transform = `translateY(${(494 - 132 * t).toFixed(1)}px)`; }

  function start(pet, job, ask) {
    const J = PC_JOB[job], prop = G("pcprop"), tool = document.createElementNS("http://www.w3.org/2000/svg", "g");
    if (J.act !== "tuck") { tool.setAttribute("class", "pctool"); tool.innerHTML = `<g class="pcpulse">${PC_ART[J.icon]}</g>`; prop.replaceChildren(tool); }
    ctx.prompt(ask ? `${J.need(pet)} ${J.how}` : J.how);
    ({ pour, feed, rub, tuck })[J.act](pet, job, tool);
  }

  /* ---- pour: one tap and it tips ---- */
  function pour(pet, job, tool) {
    const fish = job === "flakes", home = fish ? [700, 250] : [745, 290], over = fish ? [390, 86, -118] : job === "water" ? [730, 372, -52] : [752, 372, -62];
    put(tool, ...home); point(home[0], home[1] + 60, "tap");
    box.onpointerdown = () => {
      free(); clearHand(); tool.classList.add("move"); put(tool, ...over); sfx.pop();
      ctx.later(() => {
        const fx = G("pcfx"), g = document.createElementNS("http://www.w3.org/2000/svg", "g"); g.setAttribute("class", "pcfall");
        if (job === "water") { g.innerHTML = `<path class="pcstream" d="M640 366Q624 420 630 534" fill="none" stroke="#2f8fd0" stroke-width="28" stroke-linecap="round"/><path class="pcstream" d="M640 366Q624 420 630 534" fill="none" stroke="#a6e2ff" stroke-width="18" stroke-linecap="round"/><path class="pcstream" d="M636 376Q622 430 627 526" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`; hiss(1.7, 1500, .13); }
        else if (fish) g.innerHTML = range(0, 15).map(i => `<ellipse class="pcflake" cx="${268 + i * 37 % 104}" cy="122" rx="7" ry="4.500" fill="${["#e2643a", "#f0b429", "#c9553f"][i % 3]}" stroke="#7d3518" stroke-width="1.5" style="animation-delay:${i * .1}s"/>`).join("");
        else { g.innerHTML = range(0, 18).map(i => `<circle class="pckib" cx="${622 + i * 29 % 40}" cy="392" r="10" fill="${["#b8713a", "#a05c2a", "#cf8a4c"][i % 3]}" stroke="#6b3c18" stroke-width="2.5" style="animation-delay:${i * .08}s"/>`).join(""); range(0, 6).forEach(i => ctx.later(() => tone(rnd(180, 260), 0, .06, "triangle", .12), 250 + i * 210)); }
        const dish = fx.querySelector(".pcdish"); dish ? fx.insertBefore(g, dish) : fx.append(g);
        fx.classList.add("full");
        ctx.later(() => { g.remove(); put(tool, ...home); ctx.later(() => { tool.remove(); fx.classList.remove("full"); if (dish) dish.classList.add("filled"); eat(pet, job); }, 550); }, fish ? 2500 : 1900);
      }, 600);
    };
  }
  /* the pet leans down to its bowl a few times */
  function eat(pet, job) {
    const a = G("pcpet").querySelector(".animal"), sip = job === "water";
    if (job === "flakes") wiggle(); else a.classList.add(PETS[pet].flip || PETS[pet].w > 480 ? "pcdrink" : "pcnod");
    range(0, 3).forEach(i => ctx.later(() => sip ? hiss(.16, 900, .16) : tone(210 + i * 30, 0, .08, "triangle", .16), 350 + i * 520));
    ctx.later(() => { a.classList.remove("pcdrink", "pcnod"); finish(job); }, 1750);
  }

  /* ---- feed: slide it to the pet, or just tap it ---- */
  function feed(pet, job, tool) {
    const home = [730, 400], p = PETS[pet], m = pcFit(p).at(p.mouth), big = job === "seeds" ? .8 : 1, off = job === "carrot" ? 104 : job === "leaf" ? 92 : 30;
    let grab = null, pos = home; put(tool, ...home, 0, big); point(home[0], home[1] + 50, "slide");
    box.onpointerdown = ev => { grab = at(ev); clearHand(); tool.classList.remove("move"); try { box.setPointerCapture(ev.pointerId); } catch (e) {} };
    box.onpointermove = ev => { if (!grab) return; const q = at(ev); pos = [home[0] + q[0] - grab[0], home[1] + q[1] - grab[1]]; put(tool, ...pos, 0, big); if (Math.hypot(pos[0] - m[0] - off, pos[1] - m[1]) < 110) give(); };
    box.onpointerup = box.onpointercancel = ev => {
      if (!grab) return; const far = Math.hypot(pos[0] - home[0], pos[1] - home[1]); grab = null;
      /* a tap, or a slide toward the pet, is enough */
      if (ev.type === "pointerup" && (far < 14 || pos[0] < home[0] - 60)) return give();
      tool.classList.add("move"); pos = home; put(tool, ...home, 0, big); point(home[0], home[1] + 50, "slide");
    };
    function give() {
      free(); clearHand(); tool.classList.add("move"); const s = big * .72; put(tool, m[0] + off * .72, m[1] + 14, 0, s);
      const ns = "http://www.w3.org/2000/svg", mask = document.createElementNS(ns, "mask"); mask.id = "pcbite"; mask.setAttribute("maskUnits", "userSpaceOnUse"); ["x", "y", "width", "height"].forEach((k, i) => mask.setAttribute(k, [-200, -150, 420, 320][i]));
      mask.innerHTML = '<rect x="-200" y="-150" width="420" height="320" fill="#fff"/>'; tool.prepend(mask); const art = tool.querySelector(".pcpulse"); art.classList.remove("pcpulse"); art.setAttribute("mask", "url(#pcbite)");
      range(0, 4).forEach(i => ctx.later(() => {
        const x = -100 + i * 100; mask.insertAdjacentHTML("beforeend", `<g fill="#000"><rect x="-200" y="-150" width="${Math.max(0, x + 200)}" height="320"/>${[-90, -45, 0, 45, 90].map(y => `<circle cx="${x}" cy="${y}" r="27"/>`).join("")}</g>`);
        put(tool, m[0] + off * .72 - Math.min(170, x + 100) * s * .8, m[1] + 14, 0, s);
        tone(170 + i * 20, 0, .07, "square", .05); hiss(.1, 2600, .22); wiggle();
      }, 650 + i * 480));
      ctx.later(() => { tool.remove(); finish(job); }, 2650);
    }
  }

  /* ---- rub: anywhere near a messy spot clears it ---- */
  function rub(pet, job, tool) {
    const spots = [...G("pcfx").querySelectorAll(".pcmess")], home = [720, 400]; let down = false, last = 0, over = false;
    put(tool, ...home); point(330, 440, "rub");
    const to = ev => {
      const [x, y] = at(ev); clearHand(); put(tool, x + (job === "brush" ? 10 : 0), y);
      const near = spots.filter(s => !s.dataset.off).map(s => [Math.hypot(s.dataset.x - x, s.dataset.y - y), s]).sort((a, b) => a[0] - b[0]);
      near.filter((q, i) => q[0] < 74 || (i === 0 && ev.type === "pointerdown" && q[0] < 190)).forEach(q => { q[1].dataset.off = 1; q[1].classList.add("off"); sfx.pop(); });
      if (Date.now() - last > 230) { last = Date.now(); hiss(.16, job === "brush" ? 3200 : 1900, .1); }
      if (!over && spots.every(s => s.dataset.off)) {
        over = true; free(); ctx.later(() => {
          tool.remove(); wiggle();
          G("pcfx").innerHTML = [[170, 230], [440, 200], [300, 330], [480, 400], [150, 420]].map(([x, y], i) => `<path class="pcspark" style="animation-delay:${i * .14}s;transform-origin:${x}px ${y}px" d="M${x} ${y - 34}Q${x + 5} ${y - 5} ${x + 34} ${y}Q${x + 5} ${y + 5} ${x} ${y + 34}Q${x - 5} ${y + 5} ${x - 34} ${y}Q${x - 5} ${y - 5} ${x} ${y - 34}Z" fill="#fff8c9" stroke="#e9a91f" stroke-width="4"/>`).join("");
          finish(job, 1800);
        }, 350);
      }
    };
    box.onpointerdown = ev => { down = true; tool.classList.remove("move"); tool.querySelector("g").classList.remove("pcpulse"); try { box.setPointerCapture(ev.pointerId); } catch (e) {} to(ev); };
    box.onpointermove = ev => { if (down) to(ev); };
    box.onpointerup = box.onpointercancel = () => { down = false; if (!over) point(330, 440, "rub"); };
  }

  /* ---- tuck in: pull the blanket up (a tap pulls it part of the way) ---- */
  function tuck(pet, job) {
    let t = 0, from = null, t0 = 0, over = false; const q = G("pcfx").querySelector(".pcquilt"); q.classList.add("glow"); point(320, 520, "up");
    const show = () => { quilt(t); if (t >= .96 && !over) { over = true; sleep(); } };
    box.onpointerdown = ev => { from = at(ev)[1]; t0 = t; clearHand(); q.classList.remove("glow"); q.classList.remove("move"); try { box.setPointerCapture(ev.pointerId); } catch (e) {} };
    box.onpointermove = ev => { if (from === null || over) return; t = Math.max(0, Math.min(1, t0 + (from - at(ev)[1]) / 170)); show(); };
    box.onpointerup = box.onpointercancel = ev => { if (from === null || over) return; from = null; q.classList.add("move"); if (ev.type === "pointerup" && Math.abs(t - t0) < .06) { t = Math.min(1, t + .5); sfx.pop(); } show(); if (!over) point(320, 520, "up"); };
    function sleep() {
      free(); clearHand(); t = 1; q.classList.add("move"); quilt(1); box.classList.add("night");
      const f = pcFit(PETS.kitten), lids = G("pcfx").querySelector(".pclids");
      lids.innerHTML = PC_LIDS.map(([x, y, rx, ry]) => { const [a, b] = f.at([x, y]), w = rx * f.s, h = ry * f.s; return `<ellipse cx="${a}" cy="${b}" rx="${w}" ry="${h}" fill="#dc9a4c"/><path d="M${a - w * .9} ${b + h * .1}Q${a} ${b + h * .85} ${a + w * .9} ${b + h * .1}" fill="none" stroke="#4a2a18" stroke-width="5" stroke-linecap="round"/>`; }).join("");
      ctx.later(() => lids.classList.add("shut"), 500);
      [523, 440, 392, 330].forEach((n, i) => tone(n, .5 + i * .42, .6, "sine", .1));
      ctx.later(() => finish(job, 2600), 1300);
    }
  }
  next();
}
/* the kitten's eyelids: middle and size of each eye (in picture units) */
const PC_LIDS = [[358, 162, 29, 30], [462, 162, 29, 30]];

/* ---------- onto the Animals shelf ---------- */
const TAILS_EASY = ["dog", "cat", "cow", "horse", "pig", "rabbit", "fox", "squirrel", "beaver", "lion", "raccoon", "zebra"];
AGES.find(a => a.age === 2).acts.push(A("zoo", animalArt("rabbit"), "Pet Care", petCare, { pets: ["dog", "rabbit", "hamster", "turtle"], n: 3 }));
AGES.find(a => a.age === 3).acts.push(A("zoo", animalArt("squirrel"), "Whose Tail Is This?", whoseTail, { tails: TAILS_EASY, n: 5, opts: 3 }));
AGES.find(a => a.age === 4).acts.push(A("zoo", animalArt("hamster"), "Pet Care", petCare, { pets: ["dog", "rabbit", "hamster", "turtle", "goldfish"], n: 3, choose: true }), A("zoo", animalArt("raccoon"), "Whose Tail Is This?", whoseTail, { tails: Object.keys(TAILS), n: 3, coats: 3, opts: 4 }));
