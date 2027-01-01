/* More animals: ocean animals and garden bugs to meet, Bath Time, Animal Groups, What Do They Eat?, Who Am I? and Animal Numbers */
const ZOO_NAME = { seaturtle: "sea turtle", polarbear: "polar bear", emperor: "penguin" };
const zName = k => ZOO_NAME[k] || (typeof WORLD_NAME !== "undefined" && WORLD_NAME[k]) || k;
const zA = k => (/^[aeiou]/.test(zName(k)) ? "an " : "a ") + zName(k);
const zCap = s => s[0].toUpperCase() + s.slice(1);
let zooT = null;   /* what the game is waiting for (used by the test robot) */

ANIMAL_SETS.ocean = ["dolphin", "seaturtle", "octopus", "crab", "whale", "seahorse"];
ANIMAL_SETS.bugs = ["ladybug", "ant", "caterpillar", "dragonfly", "grasshopper", "worm"];
Object.assign(ANIMAL_FACT, {
  dolphin: "Dolphins leap out of the water to play.", seaturtle: "A sea turtle swims with its flippers.", octopus: "An octopus has eight arms.", crab: "A crab walks sideways.", whale: "The blue whale is the biggest animal of all.", seahorse: "A seahorse holds on with its curly tail.",
  ladybug: "A ladybug has spots on its back.", ant: "Ants work together as a team.", caterpillar: "A caterpillar turns into a butterfly.", dragonfly: "A dragonfly has four shiny wings.", grasshopper: "A grasshopper jumps with its long back legs.", worm: "Worms dig tunnels in the soil."
});

/* ================= Bath Time: scrub the mud, rinse the bubbles, dry with the towel ================= */
const BT_I = `stroke="${AN_INK}" stroke-width="5" stroke-linejoin="round"`;
const BT_ART = {
  sponge: `<g transform="translate(-70 -52)"><g fill="#fff" stroke="#9fd4f2" stroke-width="4"><circle cx="24" cy="18" r="20"/><circle cx="58" cy="6" r="24"/><circle cx="98" cy="12" r="22"/><circle cx="124" cy="26" r="16"/></g><rect x="6" y="24" width="128" height="76" rx="22" fill="#ffd34d" ${BT_I}/><path d="M14 78Q70 92 126 78V84Q126 100 110 100H30Q14 100 14 84Z" fill="#f0a92a"/><g fill="#e79a1c"><ellipse cx="36" cy="48" rx="9" ry="7"/><ellipse cx="70" cy="60" rx="11" ry="8"/><ellipse cx="104" cy="46" rx="8" ry="6"/><ellipse cx="56" cy="38" rx="5" ry="4"/><ellipse cx="96" cy="72" rx="6" ry="4.500"/></g><path d="M22 38Q30 30 44 30" fill="none" stroke="#fff3b8" stroke-width="6" stroke-linecap="round"/><g fill="#fff" stroke="#9fd4f2" stroke-width="3"><circle cx="118" cy="-2" r="9"/><circle cx="2" cy="6" r="7"/></g></g>`,
  can: `<g transform="translate(-84 -70)"><path d="M56 40H150L160 130Q104 146 46 130Z" fill="#3fae6a" ${BT_I}/><path d="M150 54Q204 50 200 92Q196 126 158 118" fill="none" stroke="${AN_INK}" stroke-width="19" stroke-linecap="round"/><path d="M150 54Q204 50 200 92Q196 126 158 118" fill="none" stroke="#2f8f55" stroke-width="10" stroke-linecap="round"/><path d="M58 104L8 44L24 34L64 70Z" fill="#3fae6a" ${BT_I}/><path d="M-8 52L30 22L36 32L0 62Z" fill="#f4c23c" ${BT_I}/><ellipse cx="103" cy="40" rx="47" ry="11" fill="#2f8f55" ${BT_I}/><path d="M66 62Q62 96 68 122" fill="none" stroke="#9fe3b6" stroke-width="8" stroke-linecap="round"/><path d="M92 84q10 -14 20 0q-10 16 -20 0Z" fill="#bfe9ff" stroke="#2f7fc4" stroke-width="3"/></g>`,
  towel: `<g transform="translate(-74 -56)"><path d="M10 14Q74 -2 138 14L144 96Q74 112 4 96Z" fill="#ff8fa0" ${BT_I}/><g fill="none" stroke="#fff" stroke-width="9"><path d="M9 34Q74 18 140 34"/><path d="M6 76Q74 92 142 76"/></g><path d="M8 54Q74 40 141 54" fill="none" stroke="#ffd0d8" stroke-width="6"/><g stroke="${AN_INK}" stroke-width="4" stroke-linecap="round">${range(0, 8).map(i => `<path d="M${14 + i * 15.5} ${98 + (i > 3 ? 8 - i : i) * 1.6}v13"/>`).join("")}</g></g>`
};
const btMud = (x, y, i) => `<g class="btspot btmud" data-x="${x}" data-y="${y}" transform="translate(${x} ${y}) rotate(${i * 67 % 120 - 60})"><g><path d="M-40 4Q-46 -24 -18 -24Q-6 -40 16 -26Q44 -28 40 0Q48 24 18 26Q-4 40 -20 24Q-42 26 -40 4Z" fill="#7a4a22" stroke="#4f2d12" stroke-width="4" stroke-linejoin="round"/><path d="M-24 -6Q-14 -18 2 -14" fill="none" stroke="#b07a44" stroke-width="6" stroke-linecap="round"/><circle cx="18" cy="8" r="6" fill="#5e3616"/><circle cx="46" cy="30" r="7" fill="#7a4a22" stroke="#4f2d12" stroke-width="3"/><circle cx="-44" cy="-30" r="5" fill="#7a4a22" stroke="#4f2d12" stroke-width="3"/></g></g>`;
const btBub = (x, y, i) => `<g class="btspot btbub" data-x="${x}" data-y="${y}" transform="translate(${x} ${y})"><g>${[[-22, 6, 20], [6, -14, 24], [26, 10, 18], [-2, 16, 15], [-30, -16, 11], [34, -18, 9]].map(([a, b, r], j) => `<circle cx="${a}" cy="${b}" r="${r}" fill="#fff" fill-opacity=".92" stroke="#8fd0f5" stroke-width="3"/><path d="M${a - r * .5} ${b - r * .2}A${r * .55} ${r * .55} 0 0 1 ${a - r * .05} ${b - r * .6}" fill="none" stroke="#c9ecff" stroke-width="3" stroke-linecap="round"/>`).join("")}</g></g>`;
const btDrop = (x, y, i) => `<g class="btspot btdrop" data-x="${x}" data-y="${y}" transform="translate(${x} ${y})"><g>${[[-16, -8, 1], [12, 4, .8], [-2, 22, .65]].map(([a, b, s]) => `<path transform="translate(${a} ${b}) scale(${s})" d="M0 -22Q16 0 12 10A12.500 12.500 0 0 1 -12 10Q-16 0 0 -22Z" fill="#6cc4f5" stroke="#2f7fc4" stroke-width="3.500" stroke-linejoin="round"/><path transform="translate(${a} ${b}) scale(${s})" d="M-6 6Q-6 12 -1 14" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`).join("")}</g></g>`;
function bathTime(ctx, cfg) {
  const pets = sample(cfg.pets, cfg.n), total = pets.length * 3, ns = "http://www.w3.org/2000/svg";
  const box = el("div", "pcroom btroom", anScene("farm", true) + `<svg class="pcsvg btsvg" viewBox="0 0 900 640" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><g class="btpud"></g><g class="pcpet btpet"></g><g class="btfx"></g><g class="btrain"></g><g class="pcprop"></g></svg>`), wrap = el("div", "pcwrap");
  const svg = box.querySelector("svg.btsvg"), G = c => svg.querySelector("." + c);
  wrap.append(box); ctx.stage.replaceChildren(wrap);
  let r = 0, step = 0, pts = [], hand = null, idle = 0;
  const at = ev => { const m = svg.getScreenCTM().inverse(), q = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m); return [q.x, q.y]; };
  const put = (g, x, y, a = 0) => { g.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${a}deg)`; };
  const hiss = (len, f, vol) => { if (store.sound && ac && typeof muHiss === "function") muHiss(ac, muOut(), ac.currentTime, len, vol, "bandpass", f, .5, .08); };
  const wiggle = () => { const a = G("btpet").querySelector(".animal"); if (!a) return; a.classList.remove("go"); void a.getBoundingClientRect(); a.classList.add("go"); };
  const free = () => { box.onpointerdown = box.onpointermove = box.onpointerup = box.onpointercancel = null; };
  const clearHand = () => { clearTimeout(idle); if (hand) { hand.remove(); hand = null; } };
  const point = (x, y, how) => { clearHand(); idle = ctx.later(() => { hand = document.createElementNS(ns, "g"); hand.innerHTML = `<text class="pchand ${how}" x="0" y="0">👆</text>`; hand.setAttribute("transform", `translate(${x} ${y})`); svg.append(hand); }, 1800); };
  const tool = k => { const t = document.createElementNS(ns, "g"); t.setAttribute("class", "pctool"); t.innerHTML = `<g class="pcpulse">${BT_ART[k]}</g>`; G("pcprop").replaceChildren(t); return t; };
  ctx.onExit(() => { free(); zooT = null; });

  /* where the animal's body is: spots are only ever put on the animal itself */
  function spots(im, x0, y0, s) {
    const fall = [[.3, .4], [.55, .3], [.72, .5], [.42, .62], [.6, .68], [.25, .6], [.5, .48]].map(([a, b]) => [x0 + a * im.width * s, y0 + b * im.height * s]);
    try {
      const q = 96 / im.width, c = document.createElement("canvas"); c.width = 96; c.height = Math.max(8, Math.round(im.height * q));
      const g = c.getContext("2d"); g.drawImage(im, 0, 0, c.width, c.height); const d = g.getImageData(0, 0, c.width, c.height).data;
      const solid = (x, y) => x >= 0 && y >= 0 && x < c.width && y < c.height && d[(y * c.width + x) * 4 + 3] > 220;
      const ok = (x, y) => [[0, 0], [5, 0], [-5, 0], [0, 5], [0, -5]].every(([a, b]) => solid(x + a, y + b));
      const out = [];
      for (let t = 0; t < 900 && out.length < 7; t++) {
        const x = rnd(4, c.width - 5), y = rnd(4, Math.round(c.height * .86)); if (!ok(x, y)) continue;
        const p = [x0 + x / q * s, y0 + y / q * s]; if (out.every(o => Math.hypot(o[0] - p[0], o[1] - p[1]) > 92)) out.push(p);
      }
      return out.length >= 5 ? out : fall;
    } catch (e) { return fall; }
  }
  function next() {
    ctx.pips(r * 3, total); free(); clearHand();
    if (r >= pets.length) return ctx.done();
    const pet = pets[r], im = new Image(); step = 0;
    G("btfx").innerHTML = G("btrain").innerHTML = G("pcprop").innerHTML = G("btpud").innerHTML = ""; G("btpud").classList.remove("gone");
    im.onload = () => {
      if (!ctx.alive()) return;
      const s = Math.min(560 / im.width, 430 / im.height), w = im.width * s, h = im.height * s, x0 = 450 - w / 2, y0 = 592 - h;
      G("btpet").innerHTML = `<ellipse cx="450" cy="590" rx="${w * .44}" ry="17" fill="rgba(43,35,80,.22)"/><svg x="${x0}" y="${y0}" width="${w}" height="${h}" viewBox="0 0 ${im.width} ${im.height}" class="animal an-${pet}"><g class="an-all"><g class="an-pt"><image href="assets/animals/${pet}.webp" width="${im.width}" height="${im.height}"/></g></g></svg>`;
      G("btpet").classList.remove("in"); void G("btpet").getBoundingClientRect(); G("btpet").classList.add("in");
      G("btpud").innerHTML = `<path d="M${450 - w * .5} 596Q${450 - w * .56} 574 ${450 - w * .3} 580Q450 566 ${450 + w * .34} 580Q${450 + w * .58} 578 ${450 + w * .5} 600Q${450 + w * .3} 622 450 616Q${450 - w * .3} 624 ${450 - w * .5} 596Z" fill="#7a4a22" stroke="#4f2d12" stroke-width="4" opacity=".9"/><path d="M${450 - w * .3} 592q30 -8 60 0" fill="none" stroke="#b07a44" stroke-width="6" stroke-linecap="round"/>`;
      pts = spots(im, x0, y0, s);
      G("btfx").innerHTML = pts.map(([x, y], i) => btMud(Math.round(x), Math.round(y), i)).join("");
      ctx.prompt(`Oh no, the ${zName(pet)} is muddy! Scrub off the mud with the sponge.`);
      rub("sponge", "btmud", (x, y, i) => btBub(x, y, i), 2600, rinse);
    };
    im.onerror = () => { r++; next(); };
    im.src = `assets/animals/${pet}.webp`;
  }
  /* rub near a spot and it changes (a tap on the picture clears the nearest one) */
  function rub(kind, cls, swap, f, then) {
    const t = tool(kind), home = [770, 250]; let down = false, last = 0, over = false;
    const left = () => [...G("btfx").querySelectorAll("." + cls + ":not(.off)")];
    put(t, ...home); point(430, 430, "rub"); zooT = () => left()[0];
    const to = ev => {
      const [x, y] = at(ev); clearHand(); put(t, x, y);
      const near = left().map(s => [Math.hypot(s.dataset.x - x, s.dataset.y - y), s]).sort((a, b) => a[0] - b[0]);
      near.filter((q, i) => q[0] < 84 || (i === 0 && ev.type === "pointerdown")).forEach(q => {
        const s = q[1]; s.classList.add("off"); sfx.pop();
        if (swap) { s.insertAdjacentHTML("afterend", swap(+s.dataset.x, +s.dataset.y, 0)); }
        ctx.later(() => s.remove(), 420);
      });
      if (Date.now() - last > 230) { last = Date.now(); hiss(.16, f, .1); }
      if (!over && !left().length) { over = true; free(); zooT = null; ctx.later(() => { t.remove(); step++; ctx.pips(r * 3 + step, total); sfx.good(); then(); }, 450); }
    };
    box.onpointerdown = ev => { down = true; t.classList.remove("move"); t.querySelector("g").classList.remove("pcpulse"); try { box.setPointerCapture(ev.pointerId); } catch (e) {} to(ev); };
    box.onpointermove = ev => { if (down) to(ev); };
    box.onpointerup = box.onpointercancel = () => { down = false; if (!over) point(430, 430, "rub"); };
  }
  function rinse() {
    const pet = pets[r], t = tool("can"), home = [770, 250];
    put(t, ...home); point(home[0], home[1] + 70, "tap"); zooT = () => box;
    ctx.prompt("Now rinse off the bubbles. Tap the watering can.");
    box.onpointerdown = () => {
      free(); clearHand(); zooT = null; t.classList.add("move"); t.querySelector("g").classList.remove("pcpulse"); put(t, 640, 96, -38); sfx.pop();
      ctx.later(() => {
        G("btrain").innerHTML = range(0, 13).map(i => `<path class="btstream" style="animation-delay:${(i % 5) * .11}s" d="M${548 - i * 4} ${150 + i % 3 * 6}Q${500 - i * 19} ${300 + i % 4 * 12} ${470 - i * 24} 580" fill="none" stroke="${i % 2 ? "#a6e2ff" : "#5bb8ee"}" stroke-width="${i % 2 ? 6 : 9}" stroke-linecap="round" stroke-dasharray="26 22"/>`).join("");
        hiss(2, 1500, .13);
        G("btfx").querySelectorAll(".btbub").forEach((b, i) => ctx.later(() => b.classList.add("wash"), 250 + i * 130));
        G("btpud").classList.add("gone");
        ctx.later(() => {
          G("btrain").innerHTML = ""; put(t, ...home);
          G("btfx").innerHTML = pts.map(([x, y], i) => btDrop(Math.round(x), Math.round(y), i)).join("");
          ctx.later(() => { t.remove(); step++; ctx.pips(r * 3 + step, total); sfx.good(); dry(); }, 550);
        }, 2100);
      }, 600);
    };
  }
  function dry() {
    const pet = pets[r];
    ctx.prompt(`Dry the ${zName(pet)} with the towel.`);
    rub("towel", "btdrop", null, 3200, () => {
      wiggle();
      G("btfx").innerHTML = [[250, 230], [640, 210], [450, 150], [660, 420], [240, 440]].map(([x, y], i) => `<path class="pcspark" style="animation-delay:${i * .14}s;transform-origin:${x}px ${y}px" d="M${x} ${y - 34}Q${x + 5} ${y - 5} ${x + 34} ${y}Q${x + 5} ${y + 5} ${x} ${y + 34}Q${x - 5} ${y + 5} ${x - 34} ${y}Q${x - 5} ${y - 5} ${x} ${y - 34}Z" fill="#fff8c9" stroke="#e9a91f" stroke-width="4"/>`).join("");
      say(`All clean! The ${zName(pet)} is happy.`);
      r++; anAfter(ctx, 2000, next);
    });
  }
  next();
}
const BT_PETS = ["pig", "dog", "horse", "sheep", "elephant", "hippo"];

/* ================= Animal Groups: mammals, birds, reptiles, amphibians, fish and insects ================= */
const zIcon = inner => `<svg class="anbin" viewBox="0 0 100 80" aria-hidden="true">${inner}</svg>`;
const ZG = {
  mammal: { name: "Mammals", one: "mammal", why: "Mammals have fur or hair.", color: "#b9773c", icon: zIcon(`<g fill="#b9773c" stroke="${AN_INK}" stroke-width="4" stroke-linejoin="round"><path d="M50 40C32 40 22 54 26 64C30 74 42 70 50 70C58 70 70 74 74 64C78 54 68 40 50 40Z"/><ellipse cx="22" cy="34" rx="8" ry="11" transform="rotate(-20 22 34)"/><ellipse cx="40" cy="18" rx="8" ry="12" transform="rotate(-6 40 18)"/><ellipse cx="60" cy="18" rx="8" ry="12" transform="rotate(6 60 18)"/><ellipse cx="78" cy="34" rx="8" ry="11" transform="rotate(20 78 34)"/></g><path d="M36 56q8 -8 16 -6" fill="none" stroke="#e3ab73" stroke-width="4" stroke-linecap="round"/>`),
    list: ["cow", "dog", "cat", "bear", "fox", "lion", "elephant", "giraffe", "zebra", "rabbit", "horse", "kangaroo", "koala", "monkey", "wolf", "polarbear", "otter", "goat", "tiger", "panda", "squirrel", "dolphin", "whale"] },
  bird: { name: "Birds", one: "bird", why: "Birds have feathers.", color: "#3f9be8", icon: zIcon(`<path d="M16 70C18 40 40 10 84 8C88 34 70 62 30 68Z" fill="#6cc4f5" stroke="${AN_INK}" stroke-width="4" stroke-linejoin="round"/><path d="M10 76L78 16" stroke="${AN_INK}" stroke-width="4" stroke-linecap="round"/><g fill="none" stroke="#2f7fc4" stroke-width="3" stroke-linecap="round"><path d="M34 54L30 38M46 44L44 26M58 33L58 18M36 56L54 58M48 46L66 46M60 35L76 32"/></g>`),
    list: ["robin", "owl", "duck", "chicken", "eagle", "toucan", "flamingo", "parrot", "ostrich", "puffin", "peacock", "emu", "stork"] },
  reptile: { name: "Reptiles", one: "reptile", why: "Reptiles have dry, scaly skin.", color: "#4f9e3f", icon: zIcon(`<clipPath id="zgsc"><rect x="10" y="8" width="80" height="64" rx="18"/></clipPath><rect x="10" y="8" width="80" height="64" rx="18" fill="#6fbf52"/><g clip-path="url(#zgsc)" fill="#8fd46c" stroke="#2f7a2c" stroke-width="3">${range(0, 4).flatMap(r => range(0, 5).map(c => `<path d="M${c * 20 - 4 + (r % 2) * 10} ${r * 15 + 4}q10 16 20 0"/>`)).join("")}</g><rect x="10" y="8" width="80" height="64" rx="18" fill="none" stroke="${AN_INK}" stroke-width="4"/>`),
    list: ["turtle", "crocodile", "chameleon", "tortoise", "iguana", "gecko", "seaturtle"] },
  amphibian: { name: "Amphibians", one: "amphibian", why: "Amphibians have smooth, wet skin.", color: "#2fa58d", icon: zIcon(`<path d="M50 8C28 8 10 24 10 42C10 60 28 72 50 72C72 72 90 60 90 42C90 34 86 26 80 20L52 40L60 10Q55 8 50 8Z" fill="#59c06a" stroke="${AN_INK}" stroke-width="4" stroke-linejoin="round"/><path d="M24 44Q30 60 50 62M30 30Q24 36 24 42" fill="none" stroke="#2f8f45" stroke-width="3" stroke-linecap="round"/><path d="M70 40Q82 54 78 62A9 9 0 0 1 60 62Q58 54 70 40Z" fill="#6cc4f5" stroke="#2f7fc4" stroke-width="3" stroke-linejoin="round"/>`),
    list: ["frog", "salamander", "toad"] },
  fish: { name: "Fish", one: "fish", why: "Fish have fins and breathe under water.", color: "#f08a2b", icon: zIcon(`<path d="M8 40C22 16 52 12 70 36L92 18Q86 40 92 62L70 44C52 68 22 64 8 40Z" fill="#ffab4a" stroke="${AN_INK}" stroke-width="4" stroke-linejoin="round"/><path d="M40 21Q50 6 60 24M40 59Q48 72 58 58" fill="#ffd08f" stroke="${AN_INK}" stroke-width="3.500" stroke-linejoin="round"/><circle cx="24" cy="36" r="5" fill="${AN_INK}"/><path d="M36 30Q44 40 36 50" fill="none" stroke="#c9641a" stroke-width="3" stroke-linecap="round"/>`),
    list: ["goldfish", "seahorse"] },
  insect: { name: "Insects", one: "insect", why: "Insects have six legs.", color: "#d8433f", icon: zIcon(`<g fill="none" stroke="${AN_INK}" stroke-width="4" stroke-linecap="round"><path d="M34 30L16 20M30 42H10M34 54L16 66M66 30L84 20M70 42H90M66 54L84 66M44 14L38 4M56 14L62 4"/></g><ellipse cx="50" cy="46" rx="20" ry="26" fill="#e8504a" stroke="${AN_INK}" stroke-width="4"/><path d="M50 22V72" stroke="${AN_INK}" stroke-width="3"/><circle cx="50" cy="18" r="10" fill="${AN_INK}"/><g fill="${AN_INK}"><circle cx="41" cy="40" r="4"/><circle cx="59" cy="40" r="4"/><circle cx="42" cy="58" r="4"/><circle cx="58" cy="58" r="4"/></g>`),
    list: ["bee", "butterfly", "ladybug", "ant", "dragonfly", "grasshopper"] }
};
const ZG_WHY = { dolphin: "A dolphin is a mammal. It breathes air and feeds its baby milk.", whale: "A whale is a mammal. It breathes air and feeds its baby milk.", seahorse: "A seahorse is a fish. It has fins and breathes under water." };
const zgWhy = (k, g) => ZG_WHY[k] || `${zCap(zA(k))} is ${/^[aeiou]/.test(ZG[g].one) ? "an" : "a"} ${ZG[g].one}. ${ZG[g].why}`;
/* an even mix: every group gets a turn before any group gets a second one */
const zMix = (groups, lists, n) => { const pools = groups.map(g => shuffle(lists[g]).map(k => [k, g])), out = []; for (let i = 0; out.length < n && pools.some(p => p[i]); i++) shuffle(pools.filter(p => p[i])).forEach(p => { if (out.length < n) out.push(p[i]); }); return shuffle(out); };
function zooSort(ctx, cfg, bins, items) {
  const play = ctx.stage.closest(".play"), cls = "zbins" + bins.length;
  if (play) { play.classList.add("zsort", cls); ctx.onExit(() => play.classList.remove("zsort", cls)); }
  zooT = () => { const d = ctx.stage.querySelector(".dragger .animal"), k = d && [...d.classList].find(c => c.startsWith("an-")).slice(3), it = items.find(x => x.key === k); return it && [...ctx.stage.querySelectorAll(".bin")][bins.findIndex(b => b.k === it.k)]; };
  ctx.onExit(() => { zooT = null; });
  sorting(ctx, { say: cfg.say, n: items.length, bins, items });
}
function animalGroups(ctx, cfg) {
  const lists = Object.fromEntries(cfg.groups.map(g => [g, ZG[g].list]));
  zooSort(ctx, cfg, cfg.groups.map(g => ({ k: g, name: ZG[g].name, html: ZG[g].icon, color: ZG[g].color })), zMix(cfg.groups, lists, cfg.n).map(([k, g]) => ({ k: g, key: k, html: animalArt(k), name: zName(k), why: zgWhy(k, g) })));
}

/* ================= What Do They Eat? plants, meat or both ================= */
const zBowl = (food) => zIcon(`<ellipse cx="50" cy="72" rx="34" ry="5" fill="rgba(43,35,80,.2)"/>${food}<path d="M8 40H92Q90 70 62 72H38Q10 70 8 40Z" fill="#e9eef8" stroke="${AN_INK}" stroke-width="4" stroke-linejoin="round"/><path d="M18 50Q22 62 36 65" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`);
const ZE_LEAF = `<g stroke="${AN_INK}" stroke-width="3" stroke-linejoin="round"><path d="M24 42Q14 18 36 8Q46 26 36 42Z" fill="#59c06a"/><path d="M44 42Q38 12 62 6Q68 28 58 42Z" fill="#8fd46c"/><path d="M62 42Q66 22 86 20Q86 36 76 42Z" fill="#59c06a"/></g><g fill="none" stroke="#2f8f45" stroke-width="2.500" stroke-linecap="round"><path d="M32 40Q28 24 34 14M52 40Q50 22 60 12M70 40Q74 30 82 24"/></g>`;
const ZE_MEAT = `<g stroke="${AN_INK}" stroke-width="3" stroke-linejoin="round"><path d="M16 40C24 22 44 20 52 34L64 24Q62 34 66 42Z" fill="#8fc9ea"/><circle cx="27" cy="33" r="2.500" fill="${AN_INK}" stroke="none"/><path d="M56 42Q52 22 68 16Q84 14 86 30Q86 38 80 42Z" fill="#d9614f"/><path d="M66 26Q72 20 78 26Q76 34 68 32Z" fill="#ffe9d6"/></g>`;
const ZE_BOTH = `<g stroke="${AN_INK}" stroke-width="3" stroke-linejoin="round"><path d="M16 42Q10 20 30 10Q40 26 32 42Z" fill="#59c06a"/><path d="M34 42Q32 18 50 12Q54 30 48 42Z" fill="#8fd46c"/><path d="M52 40C58 26 72 24 78 34L88 26Q86 34 90 42Z" fill="#8fc9ea"/><circle cx="60" cy="34" r="2.300" fill="${AN_INK}" stroke="none"/></g>`;
const ZE = {
  plant: { name: "Plants", color: "#4f9e3f", icon: zBowl(ZE_LEAF), word: "herbivore", eats: "plants", list: ["cow", "horse", "sheep", "rabbit", "giraffe", "elephant", "zebra", "deer", "koala", "kangaroo", "panda", "goat", "tortoise", "iguana", "hippo", "caterpillar"] },
  meat: { name: "Meat", color: "#d8433f", icon: zBowl(ZE_MEAT), word: "carnivore", eats: "meat", list: ["lion", "tiger", "wolf", "owl", "eagle", "crocodile", "cat", "polarbear", "cheetah", "dolphin", "otter", "seal"] },
  both: { name: "Both", color: "#8a5fd0", icon: zBowl(ZE_BOTH), word: "omnivore", eats: "plants and meat", list: ["bear", "pig", "raccoon", "chicken", "fox", "dog", "duck", "robin", "skunk", "badger"] }
};
const ZE_FISH = new Set(["dolphin", "otter", "seal"]);
const zeWhy = (k, g, words) => words ? `${zCap(zA(k))} is ${g === "both" ? "an" : "a"} ${ZE[g].word}. It eats ${ZE_FISH.has(k) ? "fish" : ZE[g].eats}.` : ZE_FISH.has(k) ? `${zCap(zA(k))} eats fish. Fish is meat.` : `${zCap(zA(k))} eats ${ZE[g].eats}.`;
function whatTheyEat(ctx, cfg) {
  const lists = Object.fromEntries(cfg.groups.map(g => [g, ZE[g].list]));
  zooSort(ctx, cfg, cfg.groups.map(g => ({ k: g, name: ZE[g].name, html: ZE[g].icon, color: ZE[g].color })), zMix(cfg.groups, lists, cfg.n).map(([k, g]) => ({ k: g, key: k, html: animalArt(k), name: zName(k), why: zeWhy(k, g, cfg.words) })));
}

/* ================= Who Am I? read the clues and work out the animal ================= */
const ZWHO = {
  giraffe: ["I live on the grasslands of Africa.", "I eat leaves from the tops of trees.", "I have a very long neck."],
  elephant: ["I live in a family called a herd.", "I flap my big ears to stay cool.", "I pick things up with my trunk."],
  kangaroo: ["I live in Australia.", "I carry my baby in a pouch.", "I hop on my strong back legs."],
  polarbear: ["I live where it is icy and cold.", "I am a strong swimmer.", "I am a big bear with white fur."],
  dolphin: ["I live in the ocean, but I breathe air.", "I talk with clicks and whistles.", "I love to leap out of the water."],
  octopus: ["I live on the sea floor.", "I can squeeze into tiny spaces.", "I have eight arms."],
  seahorse: ["I am a fish, but I swim standing up.", "I hold on to sea grass with my tail.", "My head looks like a tiny horse's head."],
  chameleon: ["I am a reptile that lives in trees.", "My eyes can look two ways at once.", "I can change my color."],
  flamingo: ["I am a bird that wades in shallow water.", "I often stand on one leg.", "My feathers are pink."],
  owl: ["I am awake at night.", "I can turn my head almost all the way around.", "I say hoo hoo."],
  beaver: ["I live by rivers and ponds.", "I cut down trees with my teeth.", "I build dams out of sticks."],
  camel: ["I live in the dry desert.", "I can go a long time without water.", "I have humps on my back."],
  emperor: ["I am a bird, but I cannot fly.", "I slide on my belly across the ice.", "I wear black and white feathers."],
  bee: ["I am an insect that visits flowers.", "I live in a hive with my family.", "I make honey."],
  frog: ["I start my life as a tadpole.", "I catch bugs with my sticky tongue.", "I say ribbit and jump very far."],
  zebra: ["I live on the grasslands of Africa.", "I look a bit like a horse.", "I have black and white stripes."],
  panda: ["I live in the mountains of Asia.", "I eat bamboo almost all day.", "I am a black and white bear."],
  sloth: ["I live in the rain forest.", "I hang upside down from branches.", "I move very, very slowly."],
  koala: ["I live in Australia.", "I sleep most of the day in a tree.", "I eat the leaves of gum trees."],
  hedgehog: ["I come out at night to look for bugs.", "I roll into a ball to stay safe.", "My back is covered in spines."],
  ladybug: ["I am a small insect.", "I can fly, but my wings are hidden.", "I am red with black spots."],
  crab: ["I live by the sea.", "I have a hard shell and two claws.", "I walk sideways."],
  otter: ["I live by rivers.", "I have webbed paws for swimming.", "I love to slide and play in the water."],
  parrot: ["I am a bird from the rain forest.", "I can copy the sounds I hear.", "My feathers are red, yellow and blue."],
  whale: ["I live in the ocean, but I breathe air.", "I blow a spout of mist when I come up.", "I am the biggest animal of all."],
  ostrich: ["I live on the grasslands of Africa.", "I am the biggest bird of all.", "I cannot fly, but I run very fast."],
  tortoise: ["I am a reptile that lives on land.", "I can live for a very long time.", "I carry a heavy shell and walk slowly."],
  squirrel: ["I live in the trees.", "I have a big, bushy tail.", "I hide nuts to eat in the winter."]
};
const zStar = on => `<svg class="wistar${on ? "" : " off"}" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3L25.300 14.200L37.500 15.800L28.500 24.200L30.900 36.300L20 30.300L9.100 36.300L11.500 24.200L2.500 15.800L14.700 14.200Z" fill="#ffcf3a" stroke="${AN_INK}" stroke-width="2.500" stroke-linejoin="round"/></svg>`;
function whoAmI(ctx, cfg) {
  const who = sample(Object.keys(ZWHO), cfg.n), wrap = el("div", "wi");
  let r = 0, won = 0;
  ctx.stage.replaceChildren(wrap); ctx.onExit(() => { zooT = null; });
  function next() {
    ctx.pips(r, who.length);
    if (r >= who.length) return ctx.done();
    const k = who[r], clues = ZWHO[k], opts = shuffle([k, ...sample(Object.keys(ZWHO).filter(x => x !== k && ZWHO[x][0] !== clues[0]), cfg.opts - 1)]);
    let shown = 0, stars = 3, locked = false;
    wrap.innerHTML = `<div class="wicard"><div class="wihead"><span class="witot">${zStar(true)}<b>${won}</b></span><span class="wistars"></span></div><div class="wibody"><div class="wipic"><span class="wiq">?</span></div><ol class="wiclues"></ol></div></div>`;
    const list = wrap.querySelector(".wiclues"), st = wrap.querySelector(".wistars"), pic = wrap.querySelector(".wipic");
    const more = btn("pill wimore", `<span class="ic">🔎</span><span class="tx">Another clue</span>`, () => { if (!locked && shown < 3) { stars = Math.max(1, stars - 1); clue(); } }, "Another clue");
    wrap.querySelector(".wicard").append(more);
    const row = el("div", "row wiopts");
    const paint = () => { st.innerHTML = range(1, 3).map(i => zStar(i <= stars)).join(""); more.hidden = shown >= 3 || locked; };
    function clue(quiet) {
      const li = el("li", "popin"); li.textContent = clues[shown]; list.append(li); shown++; paint();
      if (!quiet) say(clues[shown - 1]);
    }
    opts.forEach(o => {
      const b = btn("opt wiopt", animalArt(o) + `<span class="zn">${zName(o)}</span>`, () => {
        if (locked || b.classList.contains("no")) return;
        if (o !== k) {
          b.classList.add("no"); wrong(b); stars = Math.max(1, stars - 1);
          if (shown < 3) { say("Not me. Here is another clue."); ctx.later(() => { if (!locked && shown < 3) clue(true); paint(); }, 300); } else say("Not me. Try again.");
          return paint();
        }
        locked = true; zooT = null; b.classList.add("right"); sfx.good(); burst(b); won += stars; paint();
        pic.innerHTML = animalArt(k); pic.classList.add("out"); anGo(pic); wrap.querySelector(".witot b").textContent = won;
        say(`Yes! I am ${zA(k)}.`); r++; anAfter(ctx, 2200, next);
      }, zName(o));
      if (o === k) zooT = () => b;
      row.append(b);
    });
    wrap.append(row);
    ctx.prompt("Who am I?"); clue(true);
    anAfter(ctx, 900, () => { if (!locked && shown === 1) say(clues[0]); });
  }
  next();
}

/* ================= Animal Numbers: read a bar graph of real animal facts ================= */
const ZN = {
  speed: { title: "How fast can they run?", unit: "miles an hour", max: 60, step: 10, grid: 5, color: "#f08a2b", rows: [["cheetah", 60], ["lion", 50], ["zebra", 40], ["kangaroo", 35], ["elephant", 25]],
    q: [[["Which animal is the fastest?", "cheetah", "The cheetah is the fastest. It can run about 60 miles an hour."], ["Which animal on the graph is the slowest?", "elephant", "The elephant is the slowest on this graph."], ["How fast can a zebra run?", 40, "A zebra can run about 40 miles an hour."]],
      [["How much faster is the cheetah than the lion?", 10, "60 take away 50 is 10. The cheetah is 10 miles an hour faster."], ["How much faster is the zebra than the elephant?", 15, "40 take away 25 is 15. The zebra is 15 miles an hour faster."], ["Which animal runs 10 miles an hour slower than the lion?", "zebra", "50 take away 10 is 40. That is the zebra."]],
      [["The lion is twice as fast as which animal?", "elephant", "25 and 25 make 50. The lion is twice as fast as the elephant."], ["How much faster is the cheetah than the kangaroo?", 25, "60 take away 35 is 25. The cheetah is 25 miles an hour faster."], ["How many animals on the graph can run faster than 30 miles an hour?", 4, "Four animals can run faster than 30 miles an hour."]]] },
  tall: { title: "How tall are they?", unit: "feet", max: 18, step: 2, grid: 1, color: "#3f9be8", rows: [["giraffe", 18], ["elephant", 10], ["ostrich", 9], ["camel", 7], ["emperor", 4]],
    q: [[["Which animal is the tallest?", "giraffe", "The giraffe is the tallest. It is about 18 feet tall."], ["Which animal on the graph is the shortest?", "emperor", "The penguin is the shortest on this graph."], ["How tall is a camel?", 7, "A camel is about 7 feet tall."]],
      [["How much taller is the giraffe than the elephant?", 8, "18 take away 10 is 8. The giraffe is 8 feet taller."], ["How much taller is the ostrich than the penguin?", 5, "9 take away 4 is 5. The ostrich is 5 feet taller."], ["Which animal is 1 foot shorter than the elephant?", "ostrich", "10 take away 1 is 9. That is the ostrich."]],
      [["The giraffe is twice as tall as which animal?", "ostrich", "9 and 9 make 18. The giraffe is twice as tall as the ostrich."], ["How tall are the camel and the penguin together?", 11, "7 and 4 make 11. Together they are 11 feet tall."], ["How many animals on the graph are taller than 8 feet?", 3, "Three animals are taller than 8 feet."]]] },
  sleep: { title: "How long do they sleep each day?", unit: "hours", max: 20, step: 2, grid: 1, color: "#8a5fd0", rows: [["koala", 20], ["cat", 13], ["dog", 12], ["pig", 8], ["horse", 3]],
    q: [[["Which animal sleeps the most?", "koala", "The koala sleeps the most. It sleeps about 20 hours a day."], ["Which animal on the graph sleeps the least?", "horse", "The horse sleeps the least on this graph."], ["How many hours does a pig sleep each day?", 8, "A pig sleeps about 8 hours a day."]],
      [["How many more hours does a koala sleep than a dog?", 8, "20 take away 12 is 8. A koala sleeps 8 hours more."], ["How many more hours does a cat sleep than a pig?", 5, "13 take away 8 is 5. A cat sleeps 5 hours more."], ["Which animal sleeps 1 hour less than the cat?", "dog", "13 take away 1 is 12. That is the dog."]],
      [["A day has 24 hours. How many hours is a koala awake?", 4, "24 take away 20 is 4. A koala is awake for 4 hours."], ["A day has 24 hours. How many hours is a horse awake?", 21, "24 take away 3 is 21. A horse is awake for 21 hours."], ["How many hours do the pig and the horse sleep altogether?", 11, "8 and 3 make 11. Together they sleep 11 hours."]]] }
};
function animalNumbers(ctx, cfg) {
  const graphs = sample(Object.keys(ZN), 2), asks = graphs.flatMap(g => ZN[g].q[cfg.lv - 1].map(q => [g, q])), wrap = el("div", "ng");
  let r = 0, shownG = "";
  ctx.stage.replaceChildren(wrap); ctx.onExit(() => { zooT = null; });
  function chart(g) {
    const Z = ZN[g], ticks = range(0, Z.max / Z.step).map(i => i * Z.step);
    wrap.innerHTML = `<div class="ngboard" style="--c:${Z.color};--grid:${100 * Z.grid / Z.max}%"><div class="ngtitle">${Z.title}</div><div class="ngrows"></div><div class="ngaxis"><span></span><div class="ngticks">${ticks.map(t => `<i style="left:${100 * t / Z.max}%">${t}</i>`).join("")}</div></div><div class="ngunit">${Z.unit}</div></div><div class="row ngopts"></div>`;
    const rows = wrap.querySelector(".ngrows");
    Z.rows.forEach(([k, v], i) => { const b = btn("ngrow", `<span class="ngwho">${animalArt(k)}<b>${zName(k)}</b></span><span class="ngtrack"><span class="ngbar" style="width:${100 * v / Z.max}%;animation-delay:${i * .12}s"></span></span>`, null, zName(k)); b.dataset.k = k; rows.append(b); });
  }
  function next() {
    ctx.pips(r, asks.length);
    if (r >= asks.length) return ctx.done();
    const [g, [text, ans, yes]] = asks[r], Z = ZN[g];
    if (shownG !== g) { shownG = g; chart(g); }
    const rows = [...wrap.querySelectorAll(".ngrow")], opts = wrap.querySelector(".ngopts"), byAnimal = typeof ans === "string";
    let locked = false, miss = 0;
    const good = node => { locked = true; zooT = null; node.classList.add("right"); sfx.good(); burst(node); say("Yes! " + yes); r++; anAfter(ctx, 2400, () => { node.classList.remove("right"); rows.forEach(x => x.classList.remove("no", "glow")); next(); }); };
    const bad = node => { node.classList.add("no"); wrong(node); miss++; say(miss > 1 ? "Look at the bars again. Count along the bottom." : "Look at the bars again."); };
    wrap.classList.toggle("pick", byAnimal); opts.innerHTML = byAnimal ? `<span class="nghint">👆 Tap an animal on the graph</span>` : "";
    rows.forEach(b => { b.onclick = byAnimal ? () => { if (locked || b.classList.contains("no")) return; b.dataset.k === ans ? good(b) : bad(b); } : null; b.disabled = !byAnimal; if (byAnimal && b.dataset.k === ans) zooT = () => b; });
    if (!byAnimal) {
      const near = shuffle([ans + Z.grid, ans - Z.grid, ans + 2 * Z.grid, ans - 2 * Z.grid, ans + 10, ans - 1, ans + 1].filter(v => v > 0 && v !== ans)).filter((v, i, a) => a.indexOf(v) === i).slice(0, 2);
      [ans, ...near].sort((a, b) => a - b).forEach(v => { const b = btn("opt ngnum", `<b>${v}</b>`, () => { if (locked || b.classList.contains("no")) return; v === ans ? good(b) : bad(b); }, String(v)); if (v === ans) zooT = () => b; opts.append(b); });
    }
    ctx.prompt(text);
  }
  next();
}

/* ---------- onto the Animals shelf ---------- */
AGES.find(a => a.age === 2).acts.push(A("zoo", animalArt("dolphin"), "Ocean Animals", meetAnimals, { set: "ocean", n: 4, float: true }), A("zoo", animalArt("ladybug"), "Garden Bugs", meetAnimals, { set: "bugs", n: 4 }));
AGES.find(a => a.age === 3).acts.push(A("zoo", animalArt("pig"), "Bath Time", bathTime, { pets: BT_PETS.slice(0, 4), n: 2 }));
AGES.find(a => a.age === 4).acts.push(A("zoo", animalArt("elephant"), "Bath Time", bathTime, { pets: BT_PETS, n: 3 }));
[[5, ["mammal", "bird", "insect"], 8, ["plant", "meat"], false], [6, ["mammal", "bird", "reptile", "fish"], 9, ["plant", "meat", "both"], false], [7, ["mammal", "bird", "reptile", "amphibian", "fish", "insect"], 10, ["plant", "meat", "both"], true]].forEach(([age, groups, n, eat, words]) => {
  const a = AGES.find(x => x.age === age); if (!a) return;
  const one = A("zoo", animalArt("chameleon"), "Animal Groups", animalGroups, { groups, n, say: "Which group does each animal belong to?" }), two = A("zoo", animalArt("rabbit"), "What Do They Eat?", whatTheyEat, { groups: eat, n: 8, words, say: eat.length > 2 ? "Does it eat plants, meat or both?" : "Does it eat plants or meat?" });
  one.eng = two.eng = "sorting"; a.acts.push(one, two);
});
[8, 9, 10].forEach((age, i) => { const a = AGES.find(x => x.age === age); if (a) a.acts.push(A("zoo", animalArt("owl"), "Who Am I?", whoAmI, { n: 5, opts: i ? 4 : 3 }), A("zoo", animalArt("cheetah"), "Animal Numbers", animalNumbers, { lv: i + 1 })); });

/* every line Sprout can say in these games (for the recording list) */
function zooLines() {
  const out = ["Tap each animal to hear its name.", "Who am I?", "Not me. Here is another clue.", "Not me. Try again.", "Look at the bars again.", "Look at the bars again. Count along the bottom.", "Now rinse off the bubbles. Tap the watering can.", "Which group does each animal belong to?", "Does it eat plants, meat or both?", "Does it eat plants or meat?", "Hmm, try another basket.", "Hmm, try the other basket.", "Ocean Animals", "Garden Bugs", "Bath Time", "Animal Groups", "What Do They Eat?", "Animal Numbers"];
  [...ANIMAL_SETS.ocean, ...ANIMAL_SETS.bugs].forEach(k => out.push(zName(k), ANIMAL_FACT[k], `Find the ${zName(k)}!`, `That is the ${zName(k)}.`, `You found the ${zName(k)}!`));
  BT_PETS.forEach(k => out.push(`Oh no, the ${k} is muddy! Scrub off the mud with the sponge.`, `Dry the ${k} with the towel.`, `All clean! The ${k} is happy.`));
  Object.entries(ZG).forEach(([g, G]) => { out.push(G.name); G.list.forEach(k => out.push(zName(k), zgWhy(k, g))); });
  Object.entries(ZE).forEach(([g, G]) => { out.push(G.name); G.list.forEach(k => out.push(zName(k), zeWhy(k, g, false), zeWhy(k, g, true))); });
  Object.entries(ZWHO).forEach(([k, c]) => out.push(...c, `Yes! I am ${zA(k)}.`, zName(k)));
  Object.values(ZN).forEach(Z => Z.q.flat().forEach(([q, a, yes]) => out.push(q, "Yes! " + yes)));
  return [...new Set(out)];
}
