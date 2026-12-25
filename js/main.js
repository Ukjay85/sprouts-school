"use strict";
/* Home, classrooms, sticker book and the grown-ups page. */

function home() {
  const h = el("div", "home");
  h.innerHTML = '<span class="cloud" style="top:4%;left:4%">☁️</span><span class="cloud" style="top:11%;right:9%;animation-delay:-8s">☁️</span><header><h1>Sprout&#39;s School</h1><p>How old are you?</p></header>';
  const g = el("div", "garden " + (GROUPS.length > 2 ? "three" : "two"));
  GROUPS.forEach(gr => {
    const b = btn("plant", `<span class="art">${gr.plant}</span><span class="age wide">${gr.label}</span>`, () => { sfx.pop(); room(gr); }, `Ages ${gr.say}`);
    b.style.cssText = `--c:${gr.color};--g:${gr.g}`;
    g.append(b);
  });
  /* Sprout the puppy says hello. Tap her and she talks. */
  const pup = btn("pup", pupImg("", "wave"), () => { sfx.pop(); pupPlay("wave"); pup.classList.remove("hop"); void pup.offsetWidth; pup.classList.add("hop"); say(pick(["Hi! I am Sprout. Pick your room!", "Woof! Let's learn together.", "Hello, friend! What shall we do today?"])); }, "Sprout the puppy");
  g.append(pup);
  setTimeout(() => { const i = pup.querySelector("img"); if (i && i.dataset.clip === "wave" && !PUP_STILL) { i.dataset.clip = "idle"; i.src = pupSrc("idle"); } }, PUP_CLIPS.wave[1]);
  const bar = el("div", "homebar");
  bar.append(btn("pill", "✏️ Writing Pad", () => { const a = { age: 5, color: "#1f86cc" }; playActivity({ name: "Writing Pad", run: c => writingPad(c, { set: "upper" }) }, a, home); }),
    btn("pill", "👋 Grown-ups", gate));
  if (store.stickersOn) bar.lastChild.before(btn("pill", "📒 Sticker Book", stickers));
  h.append(g, bar);
  screen(h);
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
  { label: "5–7", say: "5 to 7", plant: "🌻", color: "#7a52c7", ages: [5, 6, 7], g: 5 },
  /* first grade: three levels (blossom, green apple, red apple), kept as "ages" 8, 9 and 10 inside the app */
  { label: "7–8", say: "7 to 8", plant: "🍎", color: "#12908a", ages: [8, 9, 10], g: 6, g1: true, title: "Sprout's Orchard",
    order: ["read", "write", "math1", "sci", "think", "art", "play", "kitchen", "puzzle"] }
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
  return gr;
});

/* ---------- the rooms ----------
   Ages 2 to 4: a picture book. One big picture at a time, never more than three
   choices on a page. Ages 5 to 7: a little town, and a path of activities inside
   each building. */
const areaOf = k => { const [t, color] = AREAS[k], i = t.indexOf(" "); return { k, icon: t.slice(0, i), title: t.slice(i + 1), color }; };
const areasIn = gr => (gr.order || Object.keys(AREAS)).filter(k => gr.acts.some(x => x.act.area === k)).map(areaOf);
const isDone = x => !!store.done[x.a.age + ":" + x.act.name];
const starChip = () => store.stickersOn ? [el("span", "starcount", `⭐ ${store.stars}`)] : [];
function room(gr) {
  (gr.ages[0] < 5 ? bookHome : town)(gr);
  if (!maybeBreak() && !gr.g1) say("What would you like to do?");
}

function bookHome(gr) {
  const areas = areasIn(gr), r = el("div", "bk"), head = el("div", "bkhead"), main = el("div", "bkmain"), dots = el("div", "bkdots");
  let i = Math.min(gr.page || 0, areas.length - 1);
  head.append(btn("round", "🏠", home, "Home"), el("span", "grow"), ...starChip());
  function show(spoken) {
    gr.page = i;
    const A = areas[i], L = areas[(i + areas.length - 1) % areas.length], R = areas[(i + 1) % areas.length];
    const page = btn("bkpage popin", `<span class="big">${A.icon}</span><span class="lbl">${A.title}</span>`, () => { sfx.pop(); bookTiles(gr, A.k); }, A.title);
    page.style.setProperty("--c", A.color);
    const peek = (X, side) => { const p = el("span", "bkpeek " + side, X.icon); p.style.setProperty("--c", X.color); return p; };
    main.replaceChildren(peek(L, "l"), peek(R, "r"), btn("bkarrow", "◀", () => turn(-1), "Page before"), page, btn("bkarrow", "▶", () => turn(1), "Next page"));
    dots.replaceChildren(...areas.map((_, k) => el("i", k === i ? "on" : "")));
    if (spoken) say(A.title);
  }
  function turn(d) { sfx.soft(); i = (i + d + areas.length) % areas.length; show(true); }
  const pup = btn("bkpup", pupImg(), () => say(areas[i].title), "Sprout the puppy");
  r.append(head, main, dots, pup);
  screen(r, gr.color, true);
  show();
}

function bookTiles(gr, k) {
  const A = areaOf(k), acts = gr.acts.filter(x => x.act.area === k), pages = Math.ceil(acts.length / 3);
  const r = el("div", "bk"), head = el("div", "bkhead"), main = el("div", "bkmain"), dots = el("div", "bkdots");
  gr.tpage = gr.tpage || {};
  const next = acts.findIndex(x => !isDone(x));
  let p = gr.tpage[k] !== undefined ? gr.tpage[k] : Math.floor(Math.max(0, next) / 3);
  head.append(btn("round", "⬅️", () => bookHome(gr), "Go back"), el("h1", "", `<span class="ic">${A.icon}</span><span class="tx">${A.title}</span>`), ...starChip());
  function show() {
    gr.tpage[k] = p;
    const grid = el("div", "bktiles");
    acts.slice(p * 3, p * 3 + 3).forEach(x => {
      const t = btn("bktile popin" + (isDone(x) ? " done" : ""), `<span class="big">${x.act.icon}</span><span class="lbl">${x.act.name}</span>`,
        () => playActivity(x.act, { ...x.a, color: gr.color }, () => bookTiles(gr, k)), x.act.name);
      grid.append(t);
    });
    const L = btn("bkarrow", "◀", () => { sfx.soft(); p--; show(); }, "Page before"), R = btn("bkarrow", "▶", () => { sfx.soft(); p++; show(); }, "Next page");
    if (p === 0) L.classList.add("off");
    if (p >= pages - 1) R.classList.add("off");
    main.replaceChildren(L, grid, R);
    dots.replaceChildren(...(pages > 1 ? range(0, pages - 1).map(n => el("i", n === p ? "on" : "")) : []));
  }
  r.style.setProperty("--c", A.color);
  r.append(head, main, dots);
  screen(r, gr.color, true);
  show();
}

function town(gr) {
  const r = el("div", "tw" + (gr.g1 ? " g1" : "")), head = el("div", "bkhead"), rows = el("div", "twrows"), road = el("div", "twroad");
  head.append(btn("round", "🏠", home, "Home"), el("h1", "", gr.title || "Sprout's Town"), ...starChip());
  areasIn(gr).forEach(A => {
    const left = gr.acts.filter(x => x.act.area === A.k), got = left.filter(isDone).length;
    const b = btn("twb", `<span class="roof"></span><span class="wall"><span class="ic">${A.icon}</span></span><span class="nm">${A.title}</span><span class="ct">⭐ ${got} / ${left.length}</span>`, () => { sfx.pop(); trail(gr, A.k); }, A.title);
    b.style.setProperty("--c", A.color);
    rows.append(b);
  });
  const pup = btn("twpup", pupImg(), () => say("Tap a building to go inside."), "Sprout the puppy");
  road.append(pup);
  r.append(el("span", "twhill"), head, rows, road);
  screen(r, gr.color, false);
}

/* Things that grow beside the trail: drawn, so they match the game scenes. */
const TRAIL_PAL = ["#f2685f", "#ee8420", "#ffd21f", "#5fb04a", "#22b0a8", "#3f9be8", "#8f6fe0", "#f77fb0"];
const TRAIL_DECO = [
  `<svg viewBox="0 0 60 80"><rect x="26" y="46" width="8" height="30" rx="3" fill="#a9703c"/><circle cx="30" cy="30" r="22" fill="#4fa63f"/><circle cx="18" cy="38" r="14" fill="#5fb04a"/><circle cx="43" cy="38" r="14" fill="#6cc04f"/><circle cx="24" cy="22" r="5" fill="#8ad66a" opacity=".7"/></svg>`,
  `<svg viewBox="0 0 60 80"><path d="M30 78V44" stroke="#3f9a3c" stroke-width="5" stroke-linecap="round"/><path d="M30 62q-14-2-16-14q14 0 16 14zM30 66q14-2 16-14q-14 0-16 14z" fill="#5fb04a"/><g fill="#f77fb0"><circle cx="30" cy="16" r="9"/><circle cx="17" cy="26" r="9"/><circle cx="43" cy="26" r="9"/><circle cx="22" cy="40" r="9"/><circle cx="38" cy="40" r="9"/></g><circle cx="30" cy="29" r="8" fill="#ffd21f"/></svg>`,
  `<svg viewBox="0 0 60 80"><path d="M30 6L50 40H38L54 64H6L22 40H10Z" fill="#3f9a56"/><path d="M30 6L40 23H20Z" fill="#58b56c"/><rect x="26" y="64" width="8" height="12" rx="2" fill="#a9703c"/></svg>`,
  `<svg viewBox="0 0 60 80"><ellipse cx="30" cy="58" rx="27" ry="18" fill="#4fa63f"/><circle cx="16" cy="50" r="12" fill="#5fb04a"/><circle cx="42" cy="48" r="14" fill="#6cc04f"/><g><circle cx="14" cy="52" r="4" fill="#f2685f"/><circle cx="30" cy="44" r="4" fill="#ffd21f"/><circle cx="46" cy="54" r="4" fill="#8f6fe0"/><circle cx="26" cy="62" r="4" fill="#fff"/><circle cx="40" cy="66" r="4" fill="#f77fb0"/></g></svg>`,
  `<svg viewBox="0 0 60 80"><path d="M30 78V40" stroke="#3f9a3c" stroke-width="5" stroke-linecap="round"/><path d="M30 60q-13-1-15-12q13 0 15 12z" fill="#5fb04a"/><g fill="#ffd21f"><ellipse cx="30" cy="10" rx="6" ry="10"/><ellipse cx="30" cy="42" rx="6" ry="10"/><ellipse cx="14" cy="26" rx="10" ry="6"/><ellipse cx="46" cy="26" rx="10" ry="6"/><ellipse cx="19" cy="15" rx="7" ry="7"/><ellipse cx="41" cy="15" rx="7" ry="7"/><ellipse cx="19" cy="37" rx="7" ry="7"/><ellipse cx="41" cy="37" rx="7" ry="7"/></g><circle cx="30" cy="26" r="10" fill="#8a5a2b"/></svg>`,
  `<svg viewBox="0 0 60 80"><ellipse cx="30" cy="66" rx="24" ry="10" fill="#b9bfca"/><ellipse cx="24" cy="62" rx="14" ry="9" fill="#cfd4dc"/><path d="M48 78V60M52 78V64M8 78V62" stroke="#3f9a3c" stroke-width="3" stroke-linecap="round"/></svg>`
];

function trail(gr, k) {
  const A = areaOf(k), acts = gr.acts.filter(x => x.act.area === k), r = el("div", "tr"), head = el("div", "bkhead"), sc = el("div", "trscroll"), inner = el("div", "trin");
  head.append(btn("round", "⬅️", () => town(gr), "Back to town"), el("h1", "", `<span class="ic">${A.icon}</span>${A.title}`), ...starChip());
  const STEP = 208, X0 = 140, H = 600, CY = 312, pt = i => [X0 + i * STEP, CY + 84 * Math.sin(i * 1.3)], W = X0 * 2 + (acts.length - 1) * STEP;
  let d = "", next = acts.findIndex(x => !isDone(x)), lv = 0;
  acts.forEach((_, i) => { const [x, y] = pt(i); if (!i) return d = `M${x} ${y}`; const [px, py] = pt(i - 1); d += `C${px + STEP / 2} ${py} ${x - STEP / 2} ${y} ${x} ${y}`; });
  inner.style.width = W + "px";
  inner.innerHTML = `<svg width="${W}" height="${H}"><path d="${d}" fill="none" stroke="#3f8f3a" stroke-opacity=".35" stroke-width="76" stroke-linecap="round" transform="translate(0 7)"/><path d="${d}" fill="none" stroke="#c9a465" stroke-width="68" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#f3deab" stroke-width="56" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="12" stroke-linecap="round" stroke-dasharray="1 34"/></svg>`;
  acts.forEach((x, i) => {
    const [px, py] = pt(i);
    const t = el("span", "trdeco", TRAIL_DECO[(i * 5 + 2) % TRAIL_DECO.length]);
    t.style.left = px + STEP / 2 + "px"; t.style.top = (py > CY ? 96 + 26 * (i % 2) : 530 - 22 * (i % 2)) + "px"; inner.append(t);
    const s = btn("trstone" + (isDone(x) ? " done" : "") + (i === next ? " now" : ""), `<span class="ic">${x.act.icon}</span><span class="nm">${x.act.name}</span>`,
      () => playActivity(x.act, { ...x.a, color: gr.color }, () => trail(gr, k)), x.act.name);
    s.style.left = px + "px"; s.style.top = py + "px"; s.style.setProperty("--k", TRAIL_PAL[i % TRAIL_PAL.length]);
    inner.append(s);
    if (x.lv !== lv) { lv = x.lv; const f = el("span", "trflag", String(lv)); f.style.left = px - 70 + "px"; f.style.top = py - 70 + "px"; f.setAttribute("aria-label", "Level " + lv); inner.append(f); }
    if (i === next) { const p = el("img", "trpup"); p.src = SPROUT; p.alt = ""; p.style.left = px + "px"; p.style.top = py - 70 + "px"; inner.append(p); }
  });
  sc.append(inner);
  r.style.setProperty("--c", A.color);
  r.append(head, sc);
  screen(r, gr.color, false);
  /* The trail grows or shrinks to fill the height of the screen. */
  const fit = center => {
    if (!inner.isConnected) return removeEventListener("resize", onSize);
    const z = Math.max(.55, Math.min(1.6, sc.clientHeight / H, sc.clientWidth / (STEP * 2.9)));
    inner.style.zoom = z;
    if (center) sc.scrollLeft = pt(Math.max(0, next))[0] * z - sc.clientWidth / 2;
  }, onSize = () => fit(false);
  fit(true);
  addEventListener("resize", onSize);
}

function stickers() {
  const r = el("div", "room"), b = el("div", "book");
  STICKERS.forEach(s => b.append(el("div", store.stickers.includes(s) ? "" : "miss", s)));
  r.append(topbar("My Sticker Book", home, el("span", "starcount", `⭐ ${store.stars}`)), b);
  screen(r, "#7a52c7");
  say(store.stickers.length ? `You have ${store.stickers.length} stickers!` : "Finish an activity to get your first sticker!");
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
  [["voice", "Talking voice"], ["sound", "Sound effects"], ["stickersOn", "Stickers and stars"]].forEach(([k, t]) => { const x = btn("pill", "", () => { store[k] = !store[k]; save(); show(); }); const show = () => { x.textContent = `${t}: ${store[k] ? "on" : "off"}`; }; show(); row.append(x); });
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
    <p>There are two rooms, ages 2 to 4 and ages 5 to 7. In each one the activities go in order, from the easiest to the hardest.</p>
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
  b.append(s0, s1, s2, sPin, s3, s5, s6, s4);
  screen(r, "#3a9f4c");
}

home();
