"use strict";
/* My Art: colouring pages, paintings and drawings save themselves on this device.
   A picture is kept when a child leaves it, starts a new page, or stops for a moment,
   so nobody has to remember a save button. */
const MAX_ART = 200;
let artQ = Promise.resolve();

/* watches one drawing game. snap() copies the picture as it is right now. */
function artKeeper(ctx, resume, snap) {
  let work = { id: resume && resume.id }, dirty = false, timer = 0;
  const act = ctx.act || {}, info = ctx.info || {};
  const keep = () => {
    clearTimeout(timer);
    if (!dirty) return;
    dirty = false;
    const s = snap(), w = work;
    if (!s) return;
    const rec = { date: Date.now(), title: s.title, name: store.name, eng: act.eng, act: act.name, info: { age: info.age, color: info.color, plant: info.plant }, state: s.state };
    artQ = artQ.then(async () => {
      rec.img = await s.img();
      if (w.id) rec.id = w.id;
      w.id = await artDB.put(rec);
      const keys = await artDB.keys();
      for (const old of keys.slice(0, Math.max(0, keys.length - MAX_ART))) await artDB.del(old);
    }).catch(() => {});
  };
  const hide = () => { if (document.hidden) keep(); };
  document.addEventListener("visibilitychange", hide);
  addEventListener("pagehide", keep);
  ctx.onExit(() => { keep(); document.removeEventListener("visibilitychange", hide); removeEventListener("pagehide", keep); });
  return {
    touch() { dirty = true; clearTimeout(timer); timer = setTimeout(keep, 1500); },
    /* the next marks belong to a new picture; the last one stays on the wall */
    fresh() { keep(); work = {}; },
    /* marks go on the reopened picture instead of a copy */
    reopen() { work = { id: resume && resume.id }; }
  };
}

const artImage = src => new Promise((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = bad; i.src = src; });
function copyCanvas(cv, most = 900) {
  const k = Math.min(1, most / Math.max(cv.width, cv.height)), c = el("canvas");
  c.width = Math.max(1, Math.round(cv.width * k)); c.height = Math.max(1, Math.round(cv.height * k));
  c.getContext("2d").drawImage(cv, 0, 0, c.width, c.height);
  return c;
}
function artFlat(layers, w, h, paper = "#fff") {
  const c = el("canvas"), x = c.getContext("2d");
  c.width = w; c.height = h; x.fillStyle = paper; x.fillRect(0, 0, w, h);
  layers.forEach(l => x.drawImage(l, 0, 0, w, h));
  return c.toDataURL("image/jpeg", .86);
}
/* a drawing on the page, written out so it looks the same away from the page */
function svgCopy(svg) {
  const out = svg.cloneNode(true), from = [...svg.querySelectorAll("*")], to = [...out.querySelectorAll("*")];
  from.forEach((e, i) => {
    const s = getComputedStyle(e), t = to[i];
    if (s.display === "none") return t.setAttribute("display", "none");
    t.removeAttribute("style");
    t.setAttribute("style", ["fill", "stroke", "stroke-width", "stroke-linejoin", "stroke-linecap", "opacity", "text-anchor", "dominant-baseline", "font-weight", "font-size"].map(p => `${p}:${s.getPropertyValue(p)}`).join(";") + (s.filter.includes("wax") ? ";filter:url(#wax)" : "") + (e.tagName === "text" ? ";font-family:sans-serif" : ""));
  });
  out.setAttribute("xmlns", "http://www.w3.org/2000/svg"); out.setAttribute("width", 800); out.setAttribute("height", 800);
  const wax = WAX.match(/<filter[\s\S]*<\/filter>/);
  out.insertAdjacentHTML("afterbegin", wax ? wax[0] : "");
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(out));
}

/* open a saved picture in the game it came from. "Again" then starts a clean page. */
function artResume(rec, back) {
  let first = true;
  const make = { coloring: c => coloring(c, { ...rec.state.cfg, resume: first ? rec : null }), painting: c => painting(c, { resume: first ? rec : null }), g1Draw: c => g1Draw(c, { resume: first ? rec : null }) }[rec.eng];
  if (make) playActivity({ name: rec.act, area: "art", eng: rec.eng, run: c => { make(c); first = false; } }, rec.info, back);
}

/* new lines stay silent until they are in Sprout's recorded voice */
const sayRecorded = t => { if (voxParts(t)) say(t); else hush(); };

const FRAME_PAL = ["#d8433b", "#ee8420", "#f2b705", "#3f9a4a", "#1fa6a0", "#3f7fe0", "#8d5bd0", "#e0609a"];
const allArt = async () => { await artQ; return (await artDB.all()).sort((a, b) => b.date - a.date); };
/* the art wall: six framed pictures at a time, newest first */
async function artWall(page = 0) {
  const r = el("div", "aw"), head = el("div", "bkhead"), wall = el("div", "awwall"), floor = el("div", "awfloor"), dots = el("div", "awdots");
  head.append(btn("round", "🏠", home, "Home"), el("h1", "", '<span class="ic">🎨</span><span class="tx">My Art</span>'));
  r.append(head, wall, floor, dots);
  screen(r, "#1fa6a0");
  let arts = [];
  try { arts = await allArt(); } catch (e) { /* no storage here: the wall stays empty */ }
  if (!r.isConnected) return;
  const pages = Math.max(1, Math.ceil(arts.length / 6));
  let p = Math.min(page, pages - 1);
  const pup = btn("awpup", pupImg(), () => { pupPlay("tilt"); sayRecorded(arts.length ? "Look at all your pictures!" : "Color or draw a picture, and it will hang here."); }, "Sprout the puppy");
  floor.append(pup);
  function show() {
    const grid = el("div", "awgrid");
    if (!arts.length) {
      grid.classList.add("none");
      grid.append(el("div", "awempty", `<svg viewBox="0 0 220 200" aria-hidden="true"><g stroke="#2b2350" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M70 20L34 192M150 20L186 192M110 14V186" fill="none" stroke="#2b2350" stroke-width="15"/><path d="M70 20L34 192M150 20L186 192M110 14V186" fill="none" stroke="#c98f4e" stroke-width="7"/><rect x="38" y="30" width="144" height="108" rx="6" fill="#fffdf6"/><rect x="28" y="136" width="164" height="14" rx="5" fill="#e2b06d"/><path d="M62 112q18-46 36-14t34-20" fill="none" stroke="#f2685f" stroke-width="9"/><path d="M66 60h34" stroke="#3f9be8" stroke-width="9"/><circle cx="148" cy="62" r="13" fill="#ffd21f"/><path d="M52 136l6-22M78 136l-3-20" fill="none" stroke="#5fb04a" stroke-width="7"/></g></svg><p>Color or draw a picture, and it will hang here.</p>`));
    }
    arts.slice(p * 6, p * 6 + 6).forEach((a, i) => {
      const b = btn("awframe popin", `<span class="awnail"></span><img src="${a.img}" alt="">`, () => { sfx.pop(); artView(arts, arts.indexOf(a), p); }, `Open ${a.title}`);
      b.style.setProperty("--k", FRAME_PAL[(p * 6 + i) % FRAME_PAL.length]);
      b.style.setProperty("--t", [-1.6, 1.2, -.8, 1.4, -1, 1.7][i] + "deg");
      grid.append(b);
    });
    const L = btn("bkarrow", "◀", () => { sfx.soft(); p--; show(); }, "Newer pictures"), R = btn("bkarrow", "▶", () => { sfx.soft(); p++; show(); }, "Older pictures");
    if (p === 0) L.classList.add("off");
    if (p >= pages - 1) R.classList.add("off");
    wall.replaceChildren(L, grid, R);
    dots.replaceChildren(...(pages > 1 && pages < 16 ? range(0, pages - 1).map(n => el("i", n === p ? "on" : "")) : []));
  }
  show();
  if (!page) sayRecorded(arts.length ? "Look at all your pictures!" : "Color or draw a picture, and it will hang here.");
}
/* one picture, big */
function artView(arts, i, page) {
  const a = arts[i], r = el("div", "aw one"), head = el("div", "bkhead"), wall = el("div", "awwall"), f = el("div", "awframe big popin", `<img src="${a.img}" alt="${a.title.replace(/[<&"]/g, "")}">`), foot = el("div", "awfoot");
  f.style.setProperty("--k", FRAME_PAL[i % FRAME_PAL.length]);
  head.append(btn("round", "⬅️", () => artWall(page), "Back to My Art"), el("span", "grow"));
  const L = btn("bkarrow", "◀", () => { sfx.soft(); artView(arts, i - 1, Math.floor((i - 1) / 6)); }, "Picture before"), R = btn("bkarrow", "▶", () => { sfx.soft(); artView(arts, i + 1, Math.floor((i + 1) / 6)); }, "Next picture");
  if (!i) L.classList.add("off");
  if (i >= arts.length - 1) R.classList.add("off");
  const mid = el("div", "awmid"); mid.append(f);
  wall.append(L, mid, R);
  foot.append(btn("pill go awgo", '<span class="ic">🖍️</span><span class="tx">Keep going</span>', () => { sfx.pop(); artResume(a, () => artWall(0)); }, "Keep going on this picture"));
  r.append(head, wall, el("div", "awfloor"), foot);
  screen(r, "#1fa6a0");
}

/* the grown-ups' list: save a picture to the tablet, or take it down */
async function artAlbum() {
  const r = el("div", "room"), note = el("p", "hint"), box = el("div", "album");
  r.append(topbar("Saved Art", parents), note, box);
  screen(r, "#1fa6a0");
  let arts;
  try { arts = await allArt(); } catch (e) { note.textContent = "Saved art is not available in this browser."; return; }
  const day = t => new Date(t).toLocaleDateString(undefined, { weekday: "short", year: "numeric", month: "short", day: "numeric" });
  function show() {
    note.textContent = arts.length ? `${arts.length} picture${arts.length === 1 ? "" : "s"}, newest first. The newest ${MAX_ART} are kept, on this device only.` : "No saved art yet. Pictures save themselves when a child colors, paints or draws.";
    box.replaceChildren(...arts.map(a => {
      const c = el("figure", "page"), im = new Image(), cap = el("figcaption"), row = el("div", "awrow");
      im.src = a.img; im.alt = a.title; cap.textContent = `${a.title} · ${day(a.date)}${a.name ? " · " + a.name : ""}`;
      const get = btn("pill", "⬇️ Save or share", () => artOut(a));
      let sure = false;
      const del = btn("pill", "🗑️ Delete", async () => {
        if (!sure) { sure = true; del.textContent = "Tap again to delete"; return; }
        try { await artDB.del(a.id); arts = arts.filter(x => x !== a); show(); } catch (e) { del.textContent = "Could not delete"; }
      });
      row.append(get, del); c.append(im, cap, row);
      return c;
    }));
  }
  show();
}
async function artOut(a) {
  const file = `sprout-art-${new Date(a.date).toISOString().slice(0, 10)}-${a.id}.jpg`;
  const raw = atob(a.img.split(",")[1]), blob = new Blob([Uint8Array.from(raw, c => c.charCodeAt(0))], { type: "image/jpeg" });
  /* on a tablet, the share sheet can save, print or send the picture */
  if (navigator.maxTouchPoints > 0 && navigator.canShare) {
    const f = new File([blob], file, { type: "image/jpeg" });
    if (navigator.canShare({ files: [f] })) { try { return await navigator.share({ files: [f] }); } catch (e) { if (e.name === "AbortError") return; } }
  }
  const l = el("a"); l.href = URL.createObjectURL(blob); l.download = file;
  document.body.append(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(l.href), 5000);
}
