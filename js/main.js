"use strict";
/* Home, classrooms, sticker book and the grown-ups page. */

/* Sprout's schoolhouse and garden, behind the home screen */
const HOME_PLACE = { ground: ["#8fd36b", "#56ad4c"], far: (w, y) => hills(w, y, "#b5e08f", "#9fd67a")
  + (w > 640 ? g1Tree(w * .05, y + 16, 1.05, "apple") + g1Tree(w * .95, y + 18, 1.1, "b") + tzAt(w * .2, y + 14, 1.12, tzSchool) + tzAt(w * .79, y + 18, 1, tzBus) + tzAt(w * .335, y + 20, .9, tzSunflower) + tzAt(w * .67, y + 20, .9, tzSunflower)
    : tzAt(w * .15, y + 12, .8, tzSchool) + tzAt(w * .86, y + 14, .72, tzBus) + g1Tree(w * .99, y + 6, .7, "apple")) };
function homeScene(h) {
  const box = h.querySelector(".hmscene"), row = h.querySelector(".hmrow"), W0 = h.clientWidth, H0 = h.clientHeight;
  if (!W0) return;
  const s = Math.max(.6, Math.min(1.7, W0 / 980)), W = W0 / s, H = H0 / s, y = (row.offsetTop - Math.min(70, H0 * .07)) / s;
  const bits = range(0, 21).map(i => { const x = (i * 197 + 40) % W, yy = y + 46 + (i * 71) % Math.max(50, H - y - 50); return i % 3 ? tzAt(x, yy, 1, tzTuft()) : tzAt(x, yy, .72, [tzFlower("#f77fb0"), tzTulip("#ffd21f"), tzFlower("#fff"), tzTulip("#f2685f")][(i / 3) % 4]); }).join("");
  box.innerHTML = placeBack(HOME_PLACE, W, H, y) + bits + "</svg>";
  box.firstChild.style.zoom = s;
}
function home() {
  const h = el("div", "hm");
  h.innerHTML = '<div class="hmscene"></div><header><h1>Sprout&#39;s School</h1><p>How old are you?</p></header>';
  /* Sprout the puppy says hello. Tap her and she talks. */
  const pup = btn("hmpup", pupImg("", "wave"), () => { sfx.pop(); pupPlay("wave"); pup.classList.remove("hop"); void pup.offsetWidth; pup.classList.add("hop"); say(pick(["Hi! I am Sprout. Pick your room!", "Woof! Let's learn together.", "Hello, friend! What shall we do today?"])); }, "Sprout the puppy");
  setTimeout(() => { const i = pup.querySelector("img"); if (i && i.dataset.clip === "wave" && !PUP_STILL) { i.dataset.clip = "idle"; i.src = pupSrc("idle"); } }, PUP_CLIPS.wave[1]);
  const row = el("div", "hmrow"), bar = el("div", "homebar");
  GROUPS.forEach(gr => {
    const b = btn("hmroom", `<span class="art">${gr.plant}</span><span class="age${gr.g1 ? " long" : ""}">${gr.label}</span>`, () => { sfx.pop(); room(gr); }, gr.g1 ? "First to third grade" : `Ages ${gr.say}`);
    b.style.setProperty("--c", gr.color);
    row.append(b);
  });
  bar.append(btn("pill", "✏️ Writing Pad", () => { const a = { age: 5, color: "#1f86cc" }; playActivity({ name: "Writing Pad", run: c => writingPad(c, { set: "upper" }) }, a, home); }), btn("pill", "🎨 My Art", () => { sfx.pop(); artWall(); }));
  if (store.stickersOn) bar.append(btn("pill", "📒 Sticker Book", stickers));
  bar.append(btn("pill", "👋 Grown-ups", gate));
  h.append(pup, row, bar);
  screen(h);
  const paint = () => h.isConnected ? homeScene(h) : removeEventListener("resize", paint);
  paint(); addEventListener("resize", paint);
}

/* Young children do best with short sessions, so we suggest a break. */
const breakAfter = () => ([10, 20, 30].includes(store.breakMin) ? store.breakMin : 20) * 60 * 1000;
/* Only time spent really playing counts. Each touch adds the time since the last one,
   unless the tablet sat untouched: a pause of over a minute is not play, and after
   five quiet minutes the count starts again (that was a break already). */
let played = 0, lastTouch = Date.now();
addEventListener("pointerdown", () => {
  const gap = Date.now() - lastTouch;
  lastTouch = Date.now();
  if (gap > 5 * 60 * 1000) played = 0; else if (gap < 60 * 1000) played += gap;
}, true);
function maybeBreak() {
  if (Date.now() - lastTouch > 5 * 60 * 1000) played = 0;
  if (!store.breaks || played < breakAfter()) return false;
  played = 0;
  const v = el("div", "veil"), p = el("div", "panel"), idea = pick(Object.values(HOME_IDEAS));
  p.append(el("h2", "", "Time for a break!"), el("div", "sticker", "🌳"), el("p", "", "You have played for a while. Let's rest our eyes and play with real things."),
    el("p", "", `<b>Try this together:</b> ${idea}`), btn("pill go", "OK", () => v.remove()));
  v.append(p); document.body.append(v);
  say("Time for a break! Let's rest our eyes and play with real things.");
  return true;
}

/* Two mixed-age rooms, as in a Montessori school. Each room holds three years of
   work, in order from easier (one dot) to harder (three dots). */
const SAME_AT_EVERY_LEVEL = new Set(["Xylophone", "Color Lab", "Recycling Helper", "Life Cycles", "Rhyme Time"]);
const GROUPS = [
  { label: "2–4", say: "2 to 4", plant: "🌱", color: "#dd8f00", ages: [2, 3, 4], g: 2 },
  { label: "5–6", say: "5 to 6", plant: "🌻", color: "#7a52c7", ages: [5, 6, 7], g: 5 },
  /* first grade: three levels (blossom, green apple, red apple), kept as "ages" 8, 9 and 10 inside the app */
  { label: "1st–3rd", say: "first to third grade", plant: "🍎", color: "#12908a", ages: [8, 9, 10], g: 6, g1: true, title: "Sprout's Orchard",
    order: ["read", "write", "math1", "math2", "math3", "sci", "zoo", "maps", "think", "art", "music", "play", "kitchen", "puzzle"] }
].filter(gr => gr.ages.every(age => AGES.some(x => x.age === age))).map(gr => {
  const seen = new Set(), names = new Set();
  gr.acts = [];
  gr.ages.forEach((age, i) => {
    const a = AGES.find(x => x.age === age);
    a.acts.forEach(act => {
      if (seen.has(act) || (SAME_AT_EVERY_LEVEL.has(act.name) && names.has(act.name))) return;
      seen.add(act); names.add(act.name);
      gr.acts.push({ act, a, lv: i + 1 });
    });
  });
  /* the same game at a harder level keeps its name and gets a small tag under it */
  const same = {};
  gr.acts.forEach(x => (same[x.act.name] = same[x.act.name] || []).push(x));
  Object.values(same).forEach(v => v.forEach((x, i) => { if (i) x.tag = v.length > 2 && i === v.length - 1 ? "hardest" : "harder"; x.stars = v.length > 1 ? Math.min(i + 1, 3) : 0; }));
  return gr;
});

/* ---------- the rooms ----------
   Ages 2 to 4: a picture book. One big picture at a time, never more than three
   choices on a page. Ages 5 to 7: a little town, and a path of activities inside
   each building. */
const areaOf = k => { const [t, color] = AREAS[k], i = t.indexOf(" "); return { k, icon: t.slice(0, i), title: t.slice(i + 1), color }; };
const areasIn = gr => (gr.order || Object.keys(AREAS)).filter(k => gr.acts.some(x => x.act.area === k)).map(areaOf);
const lvTag = (x, gr) => x.tag || (x.stars && gr.ages[0] < 5) ? `<span class="lvtag">${gr.ages[0] < 5 ? "⭐".repeat(x.stars) + " " : ""}${x.tag ? "(" + x.tag + ")" : ""}</span>` : "";
const isDone = x => !!store.done[x.a.age + ":" + x.act.name];
const starChip = () => store.stickersOn ? [el("span", "starcount", `⭐ ${store.stars}`)] : [];
function room(gr) {
  (gr.ages[0] < 5 ? bookHome : town)(gr);
  if (!maybeBreak() && !gr.g1) say("What would you like to do?");
}

/* The Games shelf of the 2–4 room was eighteen pages long, so it is sorted into small
   shelves by kind; jigsaws and shape puzzles sit with the other puzzles. */
const MAZE_PIC = `<svg class="mazepic" viewBox="0 0 100 100" aria-hidden="true"><rect x="5" y="5" width="90" height="90" rx="14" fill="#fff6d8" stroke="#2b2350" stroke-width="6"/><path d="M12 34H34V62M34 78V88M56 12V34H74M56 56H88M56 56V74" fill="none" stroke="#5fb04a" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M20 18H44V48H20V80M44 48V86H64" fill="none" stroke="#f2685f" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray=".5 10"/><path d="M84 66l4 8 9 1-6 6 1 9-8-4-8 4 1-9-6-6 9-1z" fill="#ffd21f" stroke="#2b2350" stroke-width="3" stroke-linejoin="round"/></svg>`;
const MATCH_PIC = `<svg class="mazepic" viewBox="0 0 100 100" aria-hidden="true"><g stroke="#2b2350" stroke-width="5" stroke-linejoin="round"><g transform="rotate(-9 30 50)"><rect x="7" y="20" width="43" height="60" rx="9" fill="#fff"/><path d="M28.500 33l5 10 11 1.500-8 8 2 11-10-5-10 5 2-11-8-8 11-1.500z" fill="#ffd21f" stroke-width="4"/></g><g transform="rotate(9 70 50)"><rect x="50" y="20" width="43" height="60" rx="9" fill="#fff"/><path d="M71.500 33l5 10 11 1.500-8 8 2 11-10-5-10 5 2-11-8-8 11-1.500z" fill="#ffd21f" stroke-width="4"/></g></g></svg>`;
const GAME_SHELVES = [
  { k: "play-match", icon: MATCH_PIC, title: "Matching Games", color: "#8d5bd0", has: /match|memory|difference|odd one/i },
  { k: "play-truck", icon: "🚒", title: "Trucks", color: "#d8433b", has: /truck|road/i },
  { k: "play-maze", icon: MAZE_PIC, title: "Mazes and Dots", color: "#3f9a4a", has: /maze|dot to dot/i },
  { k: "play-pop", icon: "🫧", title: "Catch and Pop", color: "#1f8fc9", has: /pop|catch|peekaboo/i },
  { k: "play-pup", icon: "🐶", title: "Sprout and Animals", color: "#dd7a1c", has: /./ }
];
const gameShelf = n => /jigsaw|shape puzzle/i.test(n) ? "puzzle" : /^truck match|^truck memory/i.test(n) ? "play-truck" : /^dot to dot/i.test(n) ? "play-maze" : GAME_SHELVES.find(s => s.has.test(n)).k;
function shelvesOf(gr) {
  if (gr.shelves) return gr.shelves;
  const key = x => x.act.area === "play" ? gameShelf(x.act.name) : x.act.area;
  const all = [...areasIn(gr).filter(A => A.k !== "play"), ...GAME_SHELVES];
  return gr.shelves = all.map((A, i) => ({ ...A, i, acts: gr.acts.filter(x => key(x) === A.k).sort((a, b) => a.lv - b.lv) })).filter(A => A.acts.length);
}
const bookPlace = n => TRAIL_PLACES[n % TRAIL_PLACES.length];
/* keeps the painted place the right size when the tablet is turned */
function bookPaint(r, place) {
  const paint = () => r.isConnected ? paintBook(r, place()) : removeEventListener("resize", paint);
  addEventListener("resize", paint);
  return paint;
}

/* the names of the new shelves stay silent until they are in Sprout's recorded voice */
const sayShelf = A => { if (!A.k.startsWith("play-") || voxParts(A.title)) say(A.title); };
function bookHome(gr) {
  const areas = shelvesOf(gr), r = el("div", "bk"), head = el("div", "bkhead"), main = el("div", "bkmain"), pics = el("div", "bkpics shelfpics");
  let i = Math.min(gr.page || 0, areas.length - 1);
  head.append(btn("round", "🏠", home, "Home"), el("span", "grow"), ...starChip());
  const paint = bookPaint(r, () => bookPlace(i));
  function show(spoken) {
    gr.page = i;
    const A = areas[i], L = areas[(i + areas.length - 1) % areas.length], R = areas[(i + 1) % areas.length];
    const page = btn("bkpage popin", `<span class="big">${A.icon}</span><span class="lbl">${A.title}</span>`, () => { sfx.pop(); bookTiles(gr, A.k); }, A.title);
    page.style.setProperty("--c", A.color);
    const peek = (X, side) => { const p = el("span", "bkpeek " + side, X.icon); p.style.setProperty("--c", X.color); return p; };
    main.replaceChildren(peek(L, "l"), peek(R, "r"), btn("bkarrow", "◀", () => turn(-1), "Page before"), page, btn("bkarrow", "▶", () => turn(1), "Next page"));
    pics.replaceChildren(...areas.map((X, n) => {
      const b = btn("bkpic" + (n === i ? " on" : ""), X.icon, () => { if (n !== i) { sfx.soft(); i = n; show(true); } }, X.title);
      b.style.setProperty("--c", X.color);
      return b;
    }));
    paint();
    if (spoken) sayShelf(A);
  }
  function turn(d) { sfx.soft(); i = (i + d + areas.length) % areas.length; show(true); }
  const pup = btn("bkpup", pupImg(), () => sayShelf(areas[i]), "Sprout the puppy");
  r.append(el("div", "bkscene"), head, main, pics, pup);
  screen(r, gr.color, true);
  show();
  /* fetch the shelf names now, so a quick page turn never waits for one */
  voxReady.then(() => areas.forEach(A => (voxParts(A.title) || []).forEach(([n]) => voxPack(n).catch(() => {}))));
}

function bookTiles(gr, k) {
  const A = shelvesOf(gr).find(x => x.k === k), acts = A.acts, pages = Math.ceil(acts.length / 3);
  const r = el("div", "bk"), head = el("div", "bkhead"), main = el("div", "bkmain"), pics = el("div", "bkpics");
  gr.tpage = gr.tpage || {};
  const next = acts.findIndex(x => !isDone(x));
  let p = gr.tpage[k] !== undefined ? gr.tpage[k] : Math.floor(Math.max(0, next) / 3);
  head.append(btn("round", "⬅️", () => bookHome(gr), "Go back"), el("h1", "", `<span class="ic">${A.icon}</span><span class="tx">${A.title}</span>`), ...starChip());
  const paint = bookPaint(r, () => bookPlace(A.i + p));
  const turn = to => { sfx.soft(); p = to; show(); };
  function show() {
    gr.tpage[k] = p;
    const grid = el("div", "bktiles");
    acts.slice(p * 3, p * 3 + 3).forEach(x => {
      const t = btn("bktile popin" + (isDone(x) ? " done" : ""), `<span class="big">${x.act.icon}</span><span class="lbl">${x.act.name}${lvTag(x, gr)}</span>`,
        () => playActivity(x.act, { ...x.a, color: gr.color }, () => bookTiles(gr, k)), x.act.name + (x.tag ? ", " + x.tag : ""));
      grid.append(t);
    });
    const L = btn("bkarrow", "◀", () => turn(p - 1), "Page before"), R = btn("bkarrow", "▶", () => turn(p + 1), "Next page");
    if (p === 0) L.classList.add("off");
    if (p >= pages - 1) R.classList.add("off");
    main.replaceChildren(L, grid, R);
    pics.replaceChildren(...(pages > 1 ? range(0, pages - 1).map(n => {
      const P = bookPlace(A.i + n), all = acts.slice(n * 3, n * 3 + 3).every(isDone);
      return btn("tzpic" + (n === p ? " on" : "") + (all ? " done" : ""), placePic(P), () => { if (n !== p) turn(n); }, `Page ${n + 1}: ${P.id}${all ? ", finished" : ""}`);
    }) : []));
    paint();
  }
  r.style.setProperty("--c", A.color);
  r.append(el("div", "bkscene"), head, main, pics);
  screen(r, gr.color, true);
  show();
}

/* ---- the orchard (7–8 room): drawn apple trees, a treehouse on the hill ---- */
function g1Tree(x, y, k, kind) {
  const dots = [[-26, -8], [20, -22], [4, 12], [-8, -34], [30, 8], [-34, 16]].map(([a, b]) => kind === "apple"
    ? `<circle cx="${a}" cy="${b - 70}" r="7" fill="#d8433b" stroke="#2b2350" stroke-width="2"/><circle cx="${a - 2}" cy="${b - 73}" r="2" fill="#fff" opacity=".7"/>`
    : kind === "green" ? `<circle cx="${a}" cy="${b - 70}" r="7" fill="#b5d84a" stroke="#2b2350" stroke-width="2"/>`
    : `<circle cx="${a}" cy="${b - 70}" r="7" fill="#ffd9e6" stroke="#e58aa6" stroke-width="2"/><circle cx="${a}" cy="${b - 70}" r="2.4" fill="#f2b705"/>`).join("");
  return `<g transform="translate(${x} ${y}) scale(${k})"><ellipse cx="0" cy="2" rx="40" ry="8" fill="rgba(43,35,80,.14)"/><path d="M-9 0Q-5 -30 -8 -52H8Q5 -30 9 0Z" fill="#8a5a2b" stroke="#2b2350" stroke-width="3" stroke-linejoin="round"/>
    <g stroke="#2b2350" stroke-width="3"><circle cx="-24" cy="-62" r="30" fill="#3f9a4a"/><circle cx="24" cy="-62" r="30" fill="#3f9a4a"/><circle cx="0" cy="-88" r="34" fill="#4fae58"/></g><circle cx="0" cy="-66" r="30" fill="#4fae58"/><circle cx="-12" cy="-96" r="9" fill="#7cc96f" opacity=".8"/>${dots}</g>`;
}
const G1_HOUSE = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><ellipse cx="0" cy="6" rx="84" ry="14" fill="rgba(43,35,80,.14)"/>
  <path d="M-18 0Q-10 -70 -16 -150H16Q10 -70 18 0Z" fill="#8a5a2b" stroke="#2b2350" stroke-width="4" stroke-linejoin="round"/>
  <g stroke="#2b2350" stroke-width="4"><circle cx="-70" cy="-176" r="52" fill="#3f9a4a"/><circle cx="72" cy="-176" r="54" fill="#3f9a4a"/><circle cx="0" cy="-222" r="62" fill="#4fae58"/></g><circle cx="0" cy="-180" r="56" fill="#4fae58"/>
  <g stroke="#2b2350" stroke-width="4" stroke-linejoin="round"><rect x="-74" y="-126" width="148" height="14" rx="5" fill="#c9a26e"/><rect x="-52" y="-196" width="104" height="72" rx="6" fill="#f6e3b9"/><path d="M-64 -194L0 -240L64 -194Z" fill="#d8433b"/><rect x="-12" y="-166" width="26" height="42" rx="5" fill="#2f6fd0"/><rect x="22" y="-174" width="22" height="22" rx="4" fill="#bfe6fb"/><rect x="-44" y="-174" width="22" height="22" rx="4" fill="#bfe6fb"/>
  <path d="M38 -112V0M62 -112V0M38 -92H62M38 -70H62M38 -48H62M38 -26H62" fill="none" stroke-linecap="round"/></g></g>`;
const g1Cloud = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})" fill="#fff"><ellipse cx="0" cy="0" rx="46" ry="20"/><circle cx="-18" cy="-12" r="20"/><circle cx="14" cy="-16" r="24"/></g>`;
const g1Fence = (x0, x1, y) => { let s = `<path d="M${x0} ${y - 20}H${x1}M${x0} ${y - 8}H${x1}" stroke="#2b2350" stroke-width="9" stroke-linecap="round"/><path d="M${x0} ${y - 20}H${x1}M${x0} ${y - 8}H${x1}" stroke="#f3e2bd" stroke-width="5" stroke-linecap="round"/>`; for (let x = x0; x <= x1; x += 34) s += `<path d="M${x - 6} ${y}V${y - 30}L${x} ${y - 38}L${x + 6} ${y - 30}V${y}Z" fill="#f3e2bd" stroke="#2b2350" stroke-width="3" stroke-linejoin="round"/>`; return s; };
const g1Scene = () => `<svg class="g1orch" viewBox="0 0 1000 700" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <defs><linearGradient id="g1sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#79c2ef"/><stop offset=".5" stop-color="#bfe6fb"/><stop offset=".62" stop-color="#e8f6ff"/></linearGradient><linearGradient id="g1near" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fb350"/><stop offset="1" stop-color="#3f9440"/></linearGradient></defs>
  <rect width="1000" height="700" fill="url(#g1sky)"/>${g1Cloud(150, 110, 1.1)}${g1Cloud(520, 70, .8)}${g1Cloud(760, 150, .7)}
  <ellipse cx="300" cy="470" rx="520" ry="190" fill="#86cc6c"/><ellipse cx="820" cy="500" rx="420" ry="210" fill="#78c463"/>
  ${[[60, 392, .5, "b"], [170, 380, .46, "apple"], [300, 372, .5, "green"], [430, 380, .46, "b"], [560, 392, .5, "apple"]].map(t => g1Tree(...t)).join("")}
  ${G1_HOUSE(870, 420, .82)}
  <rect y="400" width="1000" height="300" fill="url(#g1near)"/>${g1Fence(-10, 1010, 412)}
  ${[[40, 690, 1.25, "apple"], [962, 696, 1.3, "b"]].map(t => g1Tree(...t)).join("")}
  ${[[130, 470], [240, 640], [420, 452], [610, 668], [720, 462], [840, 610], [330, 560], [540, 520]].map(([x, y], i) => `<g transform="translate(${x} ${y})"><path d="M0 0V-14" stroke="#2f7d3a" stroke-width="3" stroke-linecap="round"/><circle cx="0" cy="-18" r="6" fill="${["#ffd21f", "#f77fb0", "#fff", "#8f6fe0"][i % 4]}" stroke="#2b2350" stroke-width="2"/><circle cx="0" cy="-18" r="2" fill="#ee8420"/></g>`).join("")}
</svg>`;
/* each shelf is an apple basket crate with a painted sign */
const g1Crate = icon => `<svg viewBox="0 0 200 190" aria-hidden="true"><ellipse cx="100" cy="176" rx="88" ry="12" fill="rgba(43,35,80,.18)"/>
  <g stroke="#2b2350" stroke-width="5" stroke-linejoin="round"><path d="M20 70H180L166 172H34Z" fill="#c98f4e"/><path d="M27 104H173M32 138H168" fill="none" stroke-width="4"/><path d="M62 70L68 172M100 70V172M138 70L132 172" fill="none" stroke-width="3" opacity=".55"/>
  <rect x="12" y="56" width="176" height="22" rx="9" fill="#e2b06d"/>
  <circle cx="52" cy="46" r="20" fill="#d8433b"/><circle cx="148" cy="46" r="20" fill="#b5d84a"/><circle cx="84" cy="34" r="20" fill="#f2685f"/><circle cx="118" cy="36" r="20" fill="#d8433b"/></g>
  <g fill="#fff" opacity=".75"><circle cx="46" cy="40" r="4"/><circle cx="78" cy="28" r="4"/><circle cx="112" cy="30" r="4"/><circle cx="142" cy="40" r="4"/></g>
  <path d="M84 16q4 -10 12 -8M118 18q2 -10 10 -10" fill="none" stroke="#2b2350" stroke-width="4" stroke-linecap="round"/><path d="M96 8q12 -8 18 2q-10 6 -18 -2z" fill="#4fae58" stroke="#2b2350" stroke-width="3"/>
  <circle cx="100" cy="124" r="42" fill="#fffdf6" stroke="#2b2350" stroke-width="5"/><circle cx="100" cy="124" r="34" fill="none" stroke="var(--c)" stroke-width="5"/>
  <text x="100" y="142" font-size="50" text-anchor="middle">${icon}</text></svg>`;
function town(gr) {
  const r = el("div", "tw" + (gr.g1 ? " g1" : "")), head = el("div", "bkhead"), rows = el("div", "twrows"), road = el("div", "twroad");
  head.append(btn("round", "🏠", home, "Home"), el("h1", "", gr.title || "Sprout's Town"), ...starChip());
  areasIn(gr).forEach(A => {
    const left = gr.acts.filter(x => x.act.area === A.k), got = left.filter(isDone).length;
    const b = gr.g1
      ? btn("twb g1crate", `${g1Crate(A.icon)}<span class="nm">${A.title}</span><span class="ct">⭐ ${got} / ${left.length}</span>`, () => { sfx.pop(); trail(gr, A.k); }, A.title)
      : btn("twb", `<span class="roof"></span><span class="wall"><span class="ic">${A.icon}</span></span><span class="nm">${A.title}</span><span class="ct">⭐ ${got} / ${left.length}</span>`, () => { sfx.pop(); trail(gr, A.k); }, A.title);
    b.style.setProperty("--c", A.color);
    rows.append(b);
  });
  const pup = btn("twpup", pupImg(), () => say(gr.g1 ? "Tap a basket to open it." : "Tap a building to go inside."), "Sprout the puppy");
  road.append(pup);
  if (gr.g1) { r.insertAdjacentHTML("afterbegin", g1Scene()); r.append(head, rows, road); }
  else r.append(el("span", "twhill"), head, rows, road);
  screen(r, gr.color, false);
}

function stickers() {
  const r = el("div", "room"), b = el("div", "book");
  STICKERS.forEach(s => b.append(el("div", store.stickers.includes(s) ? "" : "miss", s)));
  r.append(topbar("My Sticker Book", home, el("span", "starcount", `⭐ ${store.stars}`)), b);
  screen(r, "#7a52c7");
  say(store.stickers.length ? `You have ${store.stickers.length} sticker${store.stickers.length === 1 ? "" : "s"}!` : "Finish an activity to get your first sticker!");
}

/* A small sum keeps little ones out of the settings. */
/* The Grown-ups page is locked with a 4-digit PIN the grown-up chooses.
   Forgetting it is not the end: a multiplication question lets you set a new one. */
function gate() { store.pin ? pinPad("Enter your PIN", code => code === store.pin, parents, true) : setPin(parents); }
function setPin(then) {
  pinPad("Choose a 4-digit PIN", () => true, first =>
    pinPad("Type it again to be sure", code => code === first, () => { store.pin = first; save(); then(); }));
}
function pinPad(title, check, then, forgot) {
  const v = el("div", "veil"), p = el("div", "panel"), dots = el("div", "pindots"), pad = el("div", "pinpad"), msg = el("p", "hint", "&nbsp;");
  let code = "";
  const draw = () => { dots.innerHTML = range(0, 3).map(k => `<span class="${k < code.length ? "on" : ""}"></span>`).join(""); };
  const press = d => {
    if (code.length >= 4) return;
    code += d; draw(); msg.innerHTML = "&nbsp;";
    if (code.length < 4) return;
    const entered = code;
    setTimeout(() => {
      if (check(entered)) { v.remove(); then(entered); }
      else { code = ""; draw(); msg.textContent = "That does not match. Try again."; }
    }, 200);
  };
  [1, 2, 3, 4, 5, 6, 7, 8, 9].forEach(d => pad.append(btn("pill", d, () => press(String(d)), "Number " + d)));
  pad.append(btn("pill", "⌫", () => { code = code.slice(0, -1); draw(); }, "Delete"), btn("pill", 0, () => press("0"), "Number 0"), btn("pill", "✕", () => v.remove(), "Go back"));
  p.append(el("h2", "", title), dots, msg, pad);
  if (forgot) p.append(btn("link", "Forgot the PIN?", () => { v.remove(); forgotPin(); }));
  draw(); v.append(p); document.body.append(v);
}
function forgotPin() {
  const a = rnd(6, 9), b = rnd(6, 9), v = el("div", "veil"), p = el("div", "panel"), r = el("div", "row");
  p.append(el("h2", "", "Set a new PIN"), el("p", "", `First, a question for grown-ups. What is ${a} × ${b}?`));
  shuffle([a * b, a * b + rnd(1, 5), a * b - rnd(1, 5)]).forEach(n => r.append(btn("pill", n, () => { v.remove(); if (n === a * b) setPin(parents); })));
  p.append(r, btn("pill", "Go back", () => v.remove()));
  v.append(p); document.body.append(v);
}

/* The My Writing album: saved pages with dates. Pick one letter to see it
   oldest first, so the change over the weeks is easy to see. */
async function album() {
  const r = el("div", "room"), chips = el("div", "tabs"), note = el("p", "hint"), box = el("div", "album");
  r.append(topbar("My Writing", parents), note, chips, box);
  screen(r, "#1f86cc");
  let pages;
  try { pages = await pagesDB.all(); } catch (e) { note.textContent = "Saved pages are not available in this browser."; return; }
  const day = t => new Date(t).toLocaleDateString(undefined, { weekday: "short", year: "numeric", month: "short", day: "numeric" });
  let chosen = "";
  function card(p) {
    const c = el("figure", "page"), im = new Image(), cap = el("figcaption");
    im.src = p.img; im.alt = `${p.label}, written ${day(p.date)}`;
    cap.textContent = `${p.label} · ${day(p.date)}${p.name ? " · " + p.name : ""}`;
    let sure = false;
    const del = btn("pill", "🗑️ Delete", async () => {
      if (!sure) { sure = true; del.textContent = "Tap again to delete"; return; }
      try { await pagesDB.del(p.id); pages = pages.filter(x => x !== p); show(); } catch (e) { del.textContent = "Could not delete"; }
    });
    c.append(im, cap, del);
    return c;
  }
  function show() {
    const labels = [...new Set(pages.map(p => p.label))].sort();
    if (!labels.includes(chosen)) chosen = "";
    chips.replaceChildren(...["", ...labels].map(l => { const b = btn(l === chosen ? "on" : "", l || "All pages", () => { chosen = l; show(); }); return b; }));
    chips.hidden = !pages.length;
    note.textContent = !pages.length ? "No saved pages yet. On the writing pad, tap the book button to save a page."
      : chosen ? "Oldest first, so you can see the change over time." : `${pages.length} saved page${pages.length === 1 ? "" : "s"}, newest first. Pick a letter to compare it over time.`;
    box.replaceChildren(...pages.filter(p => !chosen || p.label === chosen).sort((a, b) => chosen ? a.date - b.date : b.date - a.date).map(card));
  }
  show();
}

function parents() {
  const r = el("div", "room"), b = el("div", "parents");
  r.append(topbar("Grown-ups", home), b);
  const nm = el("input"); nm.type = "text"; nm.maxLength = 12; nm.value = store.name; nm.setAttribute("aria-label", "Child's first name");
  nm.addEventListener("input", () => { store.name = nm.value; save(); });
  const s1 = el("div", "", "<h2>Child's first name</h2><p>Used on the writing pad. It is saved only on this device.</p>"); s1.append(nm);
  const s2 = el("div", "", "<h2>Sound</h2>"), row = el("div", "row"); row.style.justifyContent = "flex-start";
  s2.firstChild.textContent = "Settings";
  [["voice", "Talking voice"], ["sound", "Sound effects"], ["music", "Main page music"], ["stickersOn", "Stickers and stars"]].forEach(([k, t]) => { const x = btn("pill", "", () => { store[k] = !store[k]; save(); show(); }); const show = () => { x.textContent = `${t}: ${store[k] ? "on" : "off"}`; }; show(); row.append(x); });
  s2.append(row);
  /* how long a child plays before the break reminder: 10, 20 or 30 minutes */
  const brow = el("div", "row breakrow"); brow.style.justifyContent = "flex-start";
  const showBreak = () => brow.replaceChildren(el("span", "breaklab", "Break reminder after:"), ...[10, 20, 30, 0].map(m => {
    const on = m ? store.breaks && store.breakMin === m : !store.breaks;
    const b = btn("pill" + (on ? " picked" : ""), m ? m + " minutes" : "Off", () => { if (m) { store.breakMin = m; store.breaks = true; } else store.breaks = false; save(); showBreak(); });
    b.setAttribute("aria-pressed", on); return b;
  }));
  showBreak(); s2.append(brow);
  const s3 = el("div", "", `<h2>How the ages build up</h2><ul>
    <li><b>2:</b> tapping, pouring, colors, animal sounds, counting to 3</li>
    <li><b>3:</b> shapes, sorting, first letters, counting to 5, mixing colors</li>
    <li><b>4:</b> letter sounds, capitals, counting to 10, patterns, sink or float</li>
    <li><b>5:</b> building words, lowercase, adding and taking away, first coding</li>
    <li><b>6:</b> reading sentences, first cursive, sums to 20, magnets, balance</li>
    <li><b>7:</b> spelling, cursive capitals and words, times, fractions, circuits, space</li></ul>
    <p>There are three rooms: ages 2 to 4, ages 5 to 6, and first to third grade. In each one the activities go in order, from the easiest to the hardest.</p>
    <p>Every child is different. It is fine to work at any level. A child of 2 or 3 will do best with you beside them.</p>`);
  const s5 = el("div", "", `<h2>How the app is shaped by research</h2><ul>
    <li><b>Doing, not watching.</b> Children tap, drag, sort, build and write in every activity.</li>
    <li><b>One clear goal at a time,</b> with no flashing extras in the middle of a lesson.</li>
    <li><b>Real things first.</b> Numbers start as objects and dots before they become symbols.</li>
    <li><b>Children choose</b> their own work from the shelf and can fix their own mistakes.</li>
    <li><b>Writing by hand.</b> Trace first, then copy on the empty lines. Copying builds the most skill.</li>
    <li><b>Praise for effort.</b> Some studies find that prizes reduce a child's own interest, so stickers can be switched off above.</li>
    <li><b>Short sessions, together.</b> About an hour a day is the usual advice for ages 2 to 5, and children learn more when you join in and talk about it.</li></ul>`);
  const s6 = el("div", "", `<h2>Try it at home</h2><p>Hands-on play teaches best. Each kind of activity has a real-world version:</p><ul>${Object.entries(HOME_IDEAS).map(([k, t]) => `<li><b>${AREAS[k][0]}:</b> ${t}</li>`).join("")}</ul>`);
  const sPin = el("div", "", "<h2>PIN</h2><p>This page opens with your 4-digit PIN.</p>"); sPin.append(btn("pill", "Change PIN", () => setPin(parents)));
  const s4 = el("div", "", "<h2>Start over</h2><p>Clears the stars and stickers on this device.</p>");
  let sure = false;
  const x = btn("pill", "Clear progress", () => { if (!sure) { sure = true; x.textContent = "Tap again to clear"; return; } store.stars = 0; store.done = {}; store.stickers = []; save(); x.textContent = "Cleared"; sure = false; });
  s4.append(x);
  const s0 = el("div", "", "<h2>Saved writing</h2><p>Pages saved from the writing pad are kept here with their dates, so you can see progress from week to week. They are stored on this device only.</p>");
  s0.append(btn("pill", "📒 Open My Writing", album));
  const sArt = el("div", "", "<h2>Saved art</h2><p>Coloring pages, paintings and drawings save themselves and hang in My Art. Here you can save or share a picture, or delete it. They are stored on this device only, and clearing the browser's data erases them.</p>");
  sArt.append(btn("pill", "🎨 Open Saved Art", artAlbum));
  b.append(s0, sArt, s1, s2, sPin, s3, s5, s6, s4);
  if (/^\d+$/.test(VOX_V)) b.append(el("p", "appver", "This version: " + new Date(VOX_V * 1000).toLocaleString([], { month: "long", day: "numeric", hour: "numeric", minute: "2-digit" })));
  screen(r, "#3a9f4c");
}

