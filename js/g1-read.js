"use strict";
/*g1-wrapped*/ const [G1_READ, G1_WRITE] = (() => {
/* ================= First grade room: the Reading shelf, and two Writing games =================
   The child reads here. ctx.prompt() shows the instruction; say() is kept for single words
   (the word to spell, the word just made) and a few short rules. Everything sits on a
   notebook page: cream paper, blue lines, a red margin line and rings down the side. */

const g1Pal = ["#f2685f", "#ee8420", "#e0b400", "#5fb04a", "#22b0a8", "#3f9be8", "#8f6fe0", "#f77fb0"];
const g1Draw = {
  drum: '<svg viewBox="0 0 120 110" aria-hidden="true"><g stroke="#2b2350" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M12 36V78C12 92 34 102 60 102S108 92 108 78V36Z" fill="#f2685f"/><path d="M12 40L36 88L60 46L84 88L108 40" fill="none" stroke="#ffd21f" stroke-width="6"/><path d="M12 74C12 88 34 98 60 98S108 88 108 74" fill="none" stroke="#b9382f" stroke-width="4"/><ellipse cx="60" cy="34" rx="48" ry="20" fill="#fff6dc"/><path d="M84 6L64 30" stroke="#91613c" stroke-width="7"/><circle cx="62" cy="32" r="6" fill="#91613c"/></g></svg>',
  pad: '<svg viewBox="0 0 120 110" aria-hidden="true"><g stroke="#2b2350" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><ellipse cx="60" cy="66" rx="50" ry="34" fill="#1d8f88"/><ellipse cx="60" cy="54" rx="50" ry="34" fill="#22b0a8"/><ellipse cx="60" cy="52" rx="32" ry="20" fill="#8ee0d9"/><path d="M48 52h6l10-9v18l-10-9M72 44q7 8 0 16" fill="none" stroke-width="4"/></g></svg>',
  pencil: '<svg class="g1pencil" viewBox="0 0 250 34" aria-hidden="true"><g stroke="#2b2350" stroke-width="3" stroke-linejoin="round"><path d="M40 4H206V30H40Z" fill="#f2b705"/><path d="M40 13H206M40 21H206" stroke="#c48a00" stroke-width="2"/><path d="M206 4H226V30H206Z" fill="#c9ced6"/><path d="M226 5Q246 5 246 17Q246 29 226 29Z" fill="#f08a8a"/><path d="M40 4L6 17L40 30Z" fill="#f4d9b0"/><path d="M16 13L6 17L16 21Z" fill="#2b2350"/></g></svg>'
};

/* ---- shared pieces ---- */
function g1Pic(p, cls) {
  return el("div", "g1pic " + (cls || ""), /^rig:/.test(p) ? rig(p.slice(4)) : p);
}
/* a notebook page with a left part (what to read) and a right part (what to do) */
function g1Book(cls) {
  const book = el("div", "g1book popin " + (cls || "")), left = el("div", "g1left"), right = el("div", "g1right");
  book.append(left, right);
  return { book, left, right };
}
const g1Ear = word => btn("g1ear", "🔊", () => say(word), "Hear the word");
const g1Blank = html => String(html).replace("___", '<b class="g1blank">&nbsp;</b>');
/* answer buttons: a wrong one wobbles and dims, the right one turns green */
function g1Answers(opts, onRight) {
  const box = el("div", "g1ans");
  let locked = false;
  opts.forEach(o => {
    const b = btn("g1opt", o.t, () => {
      if (locked || b.classList.contains("no")) return;
      if (!o.ok) { wrong(b); b.classList.add("no"); return; }
      locked = true; b.classList.add("right"); sfx.good(); burst(b);
      onRight(b);
    });
    if (o.ok) b.dataset.ok = 1;
    box.append(b);
  });
  if (opts.every(o => String(o.t).length <= 12)) box.classList.add("short");
  return box;
}
const g1Opts = (ok, no) => shuffle([{ t: ok, ok: true }, ...no.map(t => ({ t }))]);
/* runs n rounds, each drawn by round(item, i, next) */
function g1Rounds(ctx, items, round) {
  let i = 0;
  (function next() {
    ctx.pips(i, items.length);
    if (i >= items.length) return ctx.done();
    round(items[i], i, () => { i++; next(); });
  })();
}

/* ---- pick the answer, on the page ---- */
function g1PickRound(ctx, q, cfg, done) {
  const { book, left, right } = g1Book("g1pick");
  if (q.head) left.append(el("h2", "g1head", q.head));
  const top = el("div", "g1top");
  if (q.pic) top.append(g1Pic(q.pic));
  if (q.hear) top.append(g1Ear(q.hear));
  if (top.children.length) left.append(top);
  let text;
  if (q.t) { text = el("div", "g1lines" + (q.big ? " g1big" : ""), g1Blank(q.t)); left.append(text); }
  if (q.q) right.append(el("div", "g1q", q.q));
  right.append(g1Answers(g1Opts(q.ok, q.no), () => {
    const blank = book.querySelector(".g1blank");
    if (blank) { blank.textContent = q.ok; blank.classList.add("full"); }
    if (q.reveal) { if (!text) { text = el("div", "g1lines g1big"); left.append(text); } text.innerHTML = q.reveal; text.classList.add("popin"); }
    if (q.yes) say(q.yes);
    ctx.later(done, q.yes ? 1900 : 1200);
  }));
  ctx.stage.replaceChildren(book);
  ctx.prompt(q.say || cfg.say);
  if (q.hear) say(q.hear);
}
function g1Pick(ctx, cfg) {
  const items = cfg.make ? range(1, cfg.n).map(() => null) : sample(cfg.items, Math.min(cfg.n || 6, cfg.items.length)), seen = [];
  g1Rounds(ctx, items, (q, i, next) => {
    if (!q) { for (let t = 0; t < 12; t++) { q = cfg.make(i); if (!seen.includes(q.key || q.t)) break; } seen.push(q.key || q.t); }
    g1PickRound(ctx, q, cfg, next);
  });
}

/* ---- read a story, then answer three questions; the story stays on the page ---- */
function g1Story(ctx, cfg) {
  const stories = sample(cfg.items, Math.min(cfg.n || 2, cfg.items.length)), total = stories.reduce((s, x) => s + x.qs.length, 0);
  let si = 0, qi = 0, doneQ = 0;
  let parts;
  function page() {
    const s = stories[si];
    parts = g1Book("g1story" + (s.head ? " g1fact" : ""));
    if (s.head) parts.left.append(el("h2", "g1head", s.head));
    const body = el("div", "g1lines g1text");
    body.append(g1Pic(s.pic, "g1float"));
    body.insertAdjacentHTML("beforeend", s.text);
    parts.left.append(body);
    ctx.stage.replaceChildren(parts.book);
    ask();
  }
  function ask() {
    ctx.pips(doneQ, total);
    const s = stories[si], [q, ok, ...no] = s.qs[qi];
    const qEl = el("div", "g1q popin", q);
    parts.right.replaceChildren(qEl, g1Answers(g1Opts(ok, no), () => {
      doneQ++; qi++;
      ctx.pips(doneQ, total);
      ctx.later(() => {
        if (qi < s.qs.length) return ask();
        qi = 0; si++;
        if (si >= stories.length) return ctx.done();
        page();
      }, 1300);
    }));
    ctx.prompt(qi ? "Read the question. Look back at the page." : s.head ? "Read the page. Then answer." : "Read the story. Then answer.", q);
  }
  page();
}

/* ---- tiles into slots: sentences, letter tiles, word cards, story strips ----
   q: { kind, pic, hear, show, slots: [{ fixed } | { want }], bank: [text | { t, html }], alts, end, joiner, say, yes } */
function g1TilesRound(ctx, q, done) {
  const { book, left, right } = g1Book("g1tiles g1k-" + q.kind);
  const top = el("div", "g1top");
  if (q.pic) top.append(g1Pic(q.pic));
  if (q.hear) top.append(g1Ear(q.hear));
  if (q.show) top.append(el("div", "g1show", q.show));
  if (top.children.length) left.append(top);
  const line = el("div", "g1line"), bank = el("div", "g1bank");
  const holes = [], wants = [];
  let over = false;
  q.slots.forEach((s, k) => {
    if (k && q.joiner) line.append(el("span", "g1join", q.joiner));
    if (s.fixed !== undefined) return line.append(el("span", "g1fixed", s.fixed));
    const e = el("div", "g1slot", q.kind === "strip" || q.kind === "card" ? `<i>${holes.length + 1}</i>` : "");
    e.dataset.want = s.want;
    holes.push({ e, tile: null }); wants.push(s.want);
    line.append(e);
  });
  if (q.end) line.append(el("span", "g1end", q.end));
  const tiles = shuffle(q.bank.map(b => typeof b === "string" ? { t: b, html: b } : b));
  /* never deal them already in order */
  if (tiles.length > 1 && tiles.length === wants.length && tiles.every((t, k) => t.t === wants[k])) tiles.push(tiles.shift());
  const targets = [wants, ...(q.alts || [])];
  function check() {
    if (holes.some(h => !h.tile)) return;
    const got = holes.map(h => h.tile.t);
    const best = targets.map(t => t.filter((w, k) => w === got[k]).length), top = Math.max(...best), target = targets[best.indexOf(top)];
    if (top === got.length) {
      over = true; sfx.good(); line.classList.add("win"); burst(line);
      if (q.yes) say(q.yes);
      return ctx.later(done, q.wait || 1900);
    }
    const bad = holes.filter((h, k) => h.tile.t !== target[k]);
    bad.forEach(h => wrong(h.e.firstElementChild || h.e));
    over = true;
    ctx.later(() => { bad.forEach(h => lift(h)); over = false; }, 650);
  }
  function lift(h) {
    if (!h.tile) return;
    h.tile.b.classList.remove("used"); h.tile = null;
    h.e.classList.remove("full");
    h.e.querySelector(".g1tile")?.remove();
  }
  function place(tile, h) {
    if (over || tile.b.classList.contains("used")) return;
    h = h && !h.tile ? h : holes.find(x => !x.tile);
    if (!h) return;
    const from = tile.b.getBoundingClientRect();
    const put = btn("g1tile set", tile.html, () => { if (!over) { sfx.soft(); lift(h); } }, "Take it back");
    put.style.setProperty("--k", tile.b.style.getPropertyValue("--k"));
    put.dataset.t = tile.t;
    h.tile = tile; h.e.classList.add("full"); h.e.append(put);
    tile.b.classList.add("used"); sfx.pop();
    const to = put.getBoundingClientRect();
    put.animate?.([{ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)` }, { transform: "none" }], { duration: 240, easing: "cubic-bezier(.3,1.2,.5,1)" });
    check();
  }
  tiles.forEach((tile, k) => {
    const b = tile.b = btn("g1tile", tile.html, () => { if (b._drag) { b._drag = false; return; } place(tile); });
    b.dataset.t = tile.t;
    b.style.setProperty("--k", g1Pal[(k * 3 + (q.hue || 0)) % g1Pal.length]);
    /* drag it onto a slot, or just tap it */
    let sx, sy, moved = false;
    b.onpointerdown = ev => { b._drag = false; if (over || b.classList.contains("used")) return; sx = ev.clientX; sy = ev.clientY; moved = false; try { b.setPointerCapture(ev.pointerId); } catch (e) {} };
    b.onpointermove = ev => {
      if (sx === undefined) return;
      const dx = ev.clientX - sx, dy = ev.clientY - sy;
      if (!moved && Math.hypot(dx, dy) < 10) return;
      moved = true; b.classList.add("drag"); b.style.transform = `translate(${dx}px,${dy}px)`;
    };
    b.onpointerup = b.onpointercancel = ev => {
      if (sx === undefined) return;
      sx = undefined; b.classList.remove("drag"); b.style.transform = "";
      if (!moved) return;
      b._drag = true;
      const inside = r => ev.clientX > r.left - 8 && ev.clientX < r.right + 8 && ev.clientY > r.top - 8 && ev.clientY < r.bottom + 8;
      const hit = holes.find(h => inside(h.e.getBoundingClientRect()));
      if (hit) place(tile, hit); else if (inside(line.getBoundingClientRect())) place(tile);
    };
    bank.append(b);
  });
  left.append(line);
  right.append(bank);
  ctx.stage.replaceChildren(book);
  ctx.prompt(q.say);
  if (q.hear) say(q.hear);
}

/* Sentence Builder: items are [picture, sentence, ...other right orders] */
function g1Sentence(ctx, cfg) {
  g1Rounds(ctx, sample(cfg.items, Math.min(cfg.n || 5, cfg.items.length)), ([pic, s, ...alts], i, next) => {
    const split = x => x.slice(0, -1).split(" ");
    g1TilesRound(ctx, { kind: "word", pic, slots: split(s).map(want => ({ want })), bank: split(s), alts: alts.map(split), end: s.slice(-1), say: cfg.say, hue: i, wait: 2100 }, next);
  });
}
/* Build a word from sound tiles. Items are ["sh|i|p", picture]; a * marks the only piece to fill in. */
function g1Build(ctx, cfg) {
  g1Rounds(ctx, sample(cfg.items, Math.min(cfg.n || 5, cfg.items.length)), ([w, pic], i, next) => {
    const parts = w.split("|"), word = w.replace(/[|*]/g, ""), team = parts.some(p => p[0] === "*");
    const slots = parts.map(p => team && p[0] !== "*" ? { fixed: p } : { want: p.replace("*", "") });
    const need = slots.filter(s => s.want).map(s => s.want);
    const bank = team ? cfg.bank.slice() : [...need, ...sample(cfg.extra.filter(x => !need.includes(x)), cfg.more || 2)];
    g1TilesRound(ctx, { kind: "letter", pic, hear: word, show: store.voice ? "" : word, slots, bank, say: cfg.say, yes: word, hue: i }, next);
  });
}
/* Put cards or strips in order. Items: { say, pic, show, parts: [in order], extra: [], joiner } */
function g1Order(ctx, cfg) {
  g1Rounds(ctx, cfg.make ? range(1, cfg.n).map(cfg.make) : sample(cfg.items, Math.min(cfg.n || 3, cfg.items.length)), (it, i, next) => {
    const tile = p => typeof p === "string" ? p : { t: p[1], html: `<span class="g1tp">${real(p[0])}</span><span>${p[1]}</span>` };
    const key = p => typeof p === "string" ? p : p[1];
    g1TilesRound(ctx, { kind: cfg.kind || "card", pic: it.pic, show: it.show, joiner: it.joiner, slots: it.parts.map(p => ({ want: key(p) })), bank: [...it.parts, ...(it.extra || [])].map(tile), say: it.say || cfg.say, yes: it.yes, hue: i, wait: cfg.kind === "strip" ? 2600 : 1900 }, next);
  });
}

/* ---- Fix the Sentence: items are [wrong, right]; the mistakes are worked out from the two ---- */
const g1Days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const g1Rules = {
  cap: "A sentence starts with a capital letter.",
  end: "A telling sentence ends with a period.",
  ask: "An asking sentence ends with a question mark.",
  name: "A name starts with a capital letter.",
  date: "Days and months start with a capital letter.",
  me: "The word I is always a capital letter.",
  comma: "Use commas between the things in a list.",
  spell: "Now it is spelled right."
};
function g1Tokens(s) {
  const m = /^(.*?)([.?!]?)$/.exec(s);
  return [...m[1].split(" "), m[2]];
}
function g1Kind(bad, good, k, last) {
  if (last) return good === "?" ? "ask" : "end";
  if (good === bad + ",") return "comma";
  if (good.toLowerCase() !== bad.toLowerCase()) return "spell";
  if (k === 0) return "cap";
  if (good === "I") return "me";
  return g1Days.includes(good.replace(/\W/g, "")) ? "date" : "name";
}
function g1Fix(ctx, cfg) {
  g1Rounds(ctx, sample(cfg.items, Math.min(cfg.n || 6, cfg.items.length)), ([wrongS, rightS], i, next) => {
    const bad = g1Tokens(wrongS), good = g1Tokens(rightS), { book, left, right } = g1Book("g1fix");
    const line = el("div", "g1lines g1sent");
    let left2 = bad.filter((t, k) => t !== good[k]).length;
    const total = left2, note = el("div", "g1note", ""), tail = el("span", "g1glue g1tail");
    bad.forEach((t, k) => {
      const last = k === bad.length - 1;
      const b = btn("g1tok" + (last ? " g1endtok" : ""), t || "&nbsp;", () => {
        if (b.classList.contains("fixed") || !left2) return;
        if (t === good[k]) return wrong(b);
        const kind = g1Kind(t, good[k], k, last);
        b.textContent = good[k]; b.classList.add("fixed", "popin"); sfx.good(); burst(b);
        note.textContent = g1Rules[kind]; note.classList.add("on");
        say(g1Rules[kind]);
        if (--left2) return;
        line.classList.add("win");
        ctx.later(next, 3400);
      }, last ? "the end of the sentence" : t);
      if (t !== good[k]) b.dataset.ok = 1;
      /* the end mark stays on the same line as the last word */
      if (k === bad.length - 2) { tail.append(b); line.append(tail); } else if (last) tail.append(b); else line.append(b);
    });
    left.append(line);
    right.append(note, el("div", "g1pen", g1Draw.pencil));
    ctx.stage.replaceChildren(book);
    ctx.prompt(total > 1 ? `Find ${total} mistakes. Tap each one.` : cfg.say);
  });
}

/* ---- Silent E: put the e on the end, and the word and its picture change ---- */
function g1SilentE(ctx, cfg) {
  g1Rounds(ctx, sample(cfg.items, Math.min(cfg.n || 5, cfg.items.length)), ([w1, p1, w2, p2], i, next) => {
    const { book, left, right } = g1Book("g1tiles g1k-letter g1sile");
    const pic = g1Pic(p1), top = el("div", "g1top"), ear = btn("g1ear", "🔊", () => say(cur), "Hear the word");
    let cur = w1, placed = false;
    top.append(pic, ear);
    const line = el("div", "g1line");
    [...w1].forEach(c => line.append(el("span", "g1fixed" + ("aeiou".includes(c) ? " g1vow" : ""), c)));
    const slot = el("div", "g1slot");
    line.append(slot);
    const e = btn("g1tile g1etile", "e", () => {
      if (placed) return;
      placed = true; sfx.good();
      const from = e.getBoundingClientRect(), put = el("div", "g1tile set g1etile", "e");
      slot.classList.add("full"); slot.append(put); e.classList.add("used");
      const to = put.getBoundingClientRect();
      put.animate?.([{ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)` }, { transform: "none" }], { duration: 320, easing: "cubic-bezier(.3,1.2,.5,1)" });
      cur = w2;
      const pic2 = g1Pic(p2); pic2.classList.add("popin"); pic.replaceWith(pic2);
      line.classList.add("win", "g1long"); burst(pic2);
      right.replaceChildren(el("div", "g1note on", `<b>${w1}</b> ➜ <b>${w2}</b>`));
      say(w2);
      ctx.later(next, 2300);
    }, "the letter e");
    e.style.setProperty("--k", g1Pal[3]);
    left.append(top, line);
    right.append(el("div", "g1bank", ""));
    right.firstChild.append(e);
    ctx.stage.replaceChildren(book);
    ctx.prompt(cfg.say);
    say(w1);
  });
}

/* ---- tap once for each part (a drum) or each sound (a pad), then check ---- */
function g1TapRound(ctx, q, cfg, done) {
  const { book, left, right } = g1Book("g1tap");
  const top = el("div", "g1top"), dots = el("div", "g1dots"), n = q.parts.split("·").length;
  top.append(g1Pic(q.pic), g1Ear(q.w));
  const word = el("div", "g1lines g1big", cfg.sounds && store.voice ? "&nbsp;" : q.w);
  left.append(top, word, dots);
  let count = 0, over = false;
  const draw = () => dots.replaceChildren(...range(1, count).map(k => { const d = el("i", "popin"); d.style.background = g1Pal[(k * 2) % g1Pal.length]; return d; }));
  const drum = btn("g1drum", cfg.sounds ? g1Draw.pad : g1Draw.drum, () => {
    if (over || count >= 6) return;
    count++; sfx.pop(); draw();
    drum.animate?.([{ transform: "scale(1)" }, { transform: "scale(.92)" }, { transform: "scale(1)" }], 160);
  }, cfg.sounds ? "Tap for one sound" : "Tap the drum");
  const ok = ib("✅", "Check", () => {
    if (over) return;
    if (count !== n) { wrong(drum); count = 0; ctx.later(draw, 350); return; }
    over = true; sfx.good(); burst(dots);
    word.innerHTML = q.parts.split("·").map((p, k) => `<span class="g1part" style="--k:${g1Pal[(k * 2 + 2) % g1Pal.length]}">${p}</span>`).join("");
    word.classList.add("popin");
    say(q.w);
    ctx.later(done, 2100);
  }, "pill go g1check");
  drum.dataset.n = n;
  right.append(drum, ok);
  ctx.stage.replaceChildren(book);
  ctx.prompt(q.say || cfg.say);
  say(q.w);
}
function g1Tap(ctx, cfg) {
  g1Rounds(ctx, sample(cfg.items, Math.min(cfg.n || 6, cfg.items.length)).map(([pic, w, parts]) => ({ pic, w, parts })), (q, i, next) => g1TapRound(ctx, q, cfg, next));
}
/* Sound Detective: by ear. Is the vowel long or short? Then tap out each sound. */
function g1Detective(ctx, cfg) {
  const a = sample(cfg.vowels, cfg.n), b = sample(cfg.sounds, cfg.n), items = [];
  a.forEach((x, k) => { items.push({ v: x }); if (b[k]) items.push({ s: b[k] }); });
  g1Rounds(ctx, items.slice(0, cfg.n * 2), (it, i, next) => {
    if (it.s) return g1TapRound(ctx, { pic: it.s[0], w: it.s[1], parts: it.s[2] }, { sounds: true, say: "Tap one time for each sound you hear. Then tap Check." }, next);
    const [w, v, long] = it.v;
    g1PickRound(ctx, { pic: "👂", hear: w, t: store.voice ? "A long vowel says its name." : `<b>${w}</b>`, q: "Is the vowel long or short?", ok: long ? "long" : "short", no: [long ? "short" : "long"], reveal: `<b>${w}</b> has a ${long ? "long" : "short"} <b>${v}</b>.` }, { say: "Listen to the word. Is the vowel long or short?" }, next);
  });
}

/* ---- sort word cards into baskets: tap a basket, or drag the card to it ---- */
function g1Sort(ctx, cfg) {
  const items = sample(cfg.items, Math.min(cfg.n || 8, cfg.items.length));
  const { book, left, right } = g1Book("g1sort");
  const hold = el("div", "g1hold"), bins = el("div", "g1bins");
  let cur = null, i = 0, busy = false;
  const binEls = cfg.bins.map(([k, icon, name, hint], n) => {
    const e = btn("g1bin", `<span class="ic">${icon}</span><b>${name}</b><small>${hint}</small><span class="in"></span>`, () => drop(k, e), name);
    e.style.setProperty("--k", g1Pal[[5, 0, 3][n]]);
    bins.append(e);
    return e;
  });
  function drop(k, e) {
    if (busy || !cur) return;
    const [w, right2] = items[i];
    if (cur) cur.style.transform = "";
    if (k !== right2) return wrong(e);
    busy = true; sfx.good(); burst(e);
    e.querySelector(".in").append(el("span", "", w));
    cur.remove(); cur = null; i++;
    ctx.later(next, 500);
  }
  function next() {
    busy = false;
    ctx.pips(i, items.length);
    if (i >= items.length) return ctx.done();
    const me = cur = el("div", "g1card popin", items[i][0]);
    hold.replaceChildren(me);
    binEls.forEach((b, k) => b.toggleAttribute("data-ok", cfg.bins[k][0] === items[i][1]));
    let sx, sy;
    me.onpointerdown = ev => { sx = ev.clientX; sy = ev.clientY; try { me.setPointerCapture(ev.pointerId); } catch (e) {} me.classList.remove("popin"); };
    me.onpointermove = ev => { if (sx !== undefined) me.style.transform = `translate(${ev.clientX - sx}px,${ev.clientY - sy}px)`; };
    me.onpointerup = me.onpointercancel = ev => {
      if (sx === undefined) return;
      sx = undefined;
      const hit = binEls.findIndex(b => { const r = b.getBoundingClientRect(); return ev.clientX > r.left && ev.clientX < r.right && ev.clientY > r.top && ev.clientY < r.bottom; });
      if (hit >= 0) drop(cfg.bins[hit][0], binEls[hit]); else me.style.transform = "";
    };
  }
  left.append(hold);
  right.append(bins);
  ctx.stage.replaceChildren(book);
  ctx.prompt(cfg.say);
  next();
}

/* ---- Read Aloud: read to a grown-up, then once more, smoother. The app cannot hear it. ---- */
function g1Aloud(ctx, cfg) {
  const p = pick(cfg.items), { book, left, right } = g1Book("g1story g1aloud");
  left.append(el("h2", "g1head", p.head));
  const body = el("div", "g1lines g1text");
  body.append(g1Pic(p.pic, "g1float"));
  body.insertAdjacentHTML("beforeend", p.text);
  left.append(body);
  const stars = el("div", "g1reads", "<i>1</i><i>2</i>");
  let go = 0;
  const b = ib("📖", "I read it!", () => {
    if (go >= 2) return;
    sfx.good(); burst(b);
    stars.children[go].classList.add("on");
    go++; ctx.pips(go, 2);
    if (go === 2) return ctx.later(() => ctx.done(), 900);
    b.querySelector(".tx").textContent = "I read it again!";
    ctx.prompt("Now read it again. Make it smooth, like talking.");
  }, "pill go g1check");
  right.append(stars, b);
  ctx.stage.replaceChildren(book);
  ctx.pips(0, 2);
  ctx.prompt("Read this out loud to a grown-up.");
}

/* ---- Write About It: sentence starters and tiles. The child chooses, so every finished piece is right. ----
   A piece is { say, head, end, steps: [{ pre, say, opts | from(picks) }] }. */
function g1Write(ctx, cfg) {
  const pieces = sample(cfg.items, Math.min(cfg.n || 1, cfg.items.length)), total = pieces.reduce((s, p) => s + p.steps.length, 0);
  let made = 0;
  g1Rounds(ctx, pieces, (p, pi, next) => {
    const { book, left, right } = g1Book("g1write");
    const picks = [], text = el("div", "g1lines g1text g1mine"), bank = el("div", "g1bank");
    if (p.head) left.append(el("h2", "g1head", p.head));
    left.append(text);
    function draw() {
      ctx.pips(made + picks.length, total);
      text.replaceChildren();
      let open = false, glue = null;
      p.steps.forEach((s, k) => {
        if (open) return;
        /* a full stop or comma stays glued to the words before it */
        const lead = /^[.,!?]/.test(s.pre || "") && glue ? s.pre[0] : "";
        if (lead) glue.append(lead);
        if (s.pre) text.append(el("span", "", s.pre.slice(lead.length)));
        if (k < picks.length) {
          const w = btn("g1wrote", picks[k], () => { sfx.soft(); picks.length = k; draw(); }, "Change it");
          glue = el("span", "g1glue");
          glue.append(w); text.append(glue);
        } else { text.append(el("b", "g1blank", "&nbsp;")); open = true; }
      });
      if (picks.length === p.steps.length && glue) glue.append(p.end === undefined ? "." : p.end);
      bank.replaceChildren(); delete bank.dataset.done;
      if (picks.length === p.steps.length) {
        bank.dataset.done = 1;
        text.classList.add("win"); sfx.good(); burst(text);
        bank.append(ib("➡️", pi === pieces.length - 1 ? "All done" : "Next", () => { made += picks.length; next(); }, "pill go g1check"));
        ctx.prompt(p.read || "You wrote it! Read it out loud.");
        return;
      }
      text.classList.remove("win");
      const s = p.steps[picks.length], opts = s.from ? s.from(picks) : s.opts;
      opts.forEach((o, k) => {
        const b = btn("g1tile", o, () => { sfx.pop(); picks.push(o); draw(); });
        b.style.setProperty("--k", g1Pal[(k * 3 + picks.length) % g1Pal.length]);
        bank.append(b);
      });
      ctx.prompt(s.say || p.say);
    }
    right.append(bank);
    ctx.stage.replaceChildren(book);
    draw();
  });
}

/* ================= the words, sentences and stories ================= */

/* ---- Sentence Builder: [picture, sentence, other right orders] ---- */
const g1Sent = {
  1: [["🐶", "The dog can run."], ["🐸", "A frog can hop."], ["☀️", "The sun is hot."], ["rig:fire", "The truck is red."], ["🐟", "Fish can swim."], ["🐦", "The bird sings."], ["🍎", "I like apples."], ["🌧️", "It is raining."], ["🚌", "The bus is big."], ["🐱", "My cat is soft."], ["🐥", "The chick is little."], ["🌳", "We see a tree."]],
  2: [["🐱", "My cat naps under the bed."], ["🐸", "A frog sat on the log."], ["🍎", "We like apples and plums.", "We like plums and apples."], ["🐦", "The bird is in its nest."], ["rig:dump", "The truck is full of sand."], ["🌧️", "It is wet but we play."], ["🐶", "She wags because she is happy.", "She is happy because she wags."], ["⛅", "The sun is behind a cloud."], ["🐟", "Two fish swim in the pond."], ["🌱", "A seed is in the soil."], ["rig:fire", "A hose is on the truck."], ["🐔", "The hen and her chicks eat."]],
  3: [["🐶", "Where is the little dog?"], ["🚲", "Can Ana ride a bike?"], ["🐸", "Did Tom see the frog?"], ["🍎", "Do you like red apples?"], ["🏠", "Does Mia live in Texas?"], ["rig:fire", "Who drives the fire truck?"], ["🐱", "Is Max under the bed?"], ["🌱", "When will the seeds grow?"], ["🐦", "What does a bird eat?"], ["🚌", "Will Ben ride the bus?"], ["🏖️", "Did Mia go to Florida?"], ["🐥", "How many chicks are there?"]]
};

/* ---- Read and Answer: { pic, text, qs: [[question, right, wrong, wrong]] } ---- */
const g1Stories = {
  1: [
    { pic: "🐶", text: "Pip is a little puppy. She digs a hole in the yard. She hides her red ball in it.", qs: [["Who is Pip?", "a puppy", "a kitten", "a duck"], ["What does Pip hide?", "a ball", "a bone", "a shoe"], ["Where does Pip dig?", "in the yard", "in the park", "in the house"]] },
    { pic: "🌱", text: "Ana has a garden. She plants beans in the soil. She waters them every day.", qs: [["Who has a garden?", "Ana", "Tom", "Pip"], ["What does Ana plant?", "beans", "corn", "plums"], ["Where does she plant them?", "in the soil", "in a cup", "in the sand"]] },
    { pic: "rig:fire", text: "The fire truck is big and red. It has a long hose. It parks at the fire station.", qs: [["What color is the fire truck?", "red", "blue", "green"], ["What does the fire truck have?", "a long hose", "a small bed", "a big sail"], ["Where does it park?", "at the fire station", "at the farm", "at the pond"]] },
    { pic: "🌧️", text: "It is a rainy day. Tom puts on his yellow boots. He jumps in a puddle by the gate.", qs: [["Who puts on boots?", "Tom", "Ana", "Max"], ["What does Tom put on?", "yellow boots", "a red hat", "blue socks"], ["Where is the puddle?", "by the gate", "by the bed", "by the bus"]] },
    { pic: "rig:digger", text: "Sam drives the digger. He scoops up a lot of dirt. He puts it in a dump truck.", qs: [["Who drives the digger?", "Sam", "Ben", "Mia"], ["What does Sam scoop up?", "dirt", "snow", "hay"], ["Where does he put it?", "in a dump truck", "in a pond", "in a box"]] },
    { pic: "🐔", text: "Mia is on the farm. She feeds the hens some corn. The hens run to her.", qs: [["Where is Mia?", "on the farm", "at the store", "on the bus"], ["What does Mia feed the hens?", "corn", "fish", "cake"], ["Who runs to Mia?", "the hens", "the pigs", "the cows"]] },
    { pic: "🦆", text: "A duck swims on the pond. She has six ducklings. They swim in a line behind her.", qs: [["Where does the duck swim?", "on the pond", "in the tub", "in the sea"], ["How many ducklings are there?", "six", "two", "ten"], ["Who swims behind the duck?", "the ducklings", "the frogs", "the fish"]] }
  ],
  2: [
    { pic: "🐶", text: "Pip the puppy cannot find her ball. She looks under the bed. She looks behind the chair. Then she sees it in her water bowl! Pip wags her tail.", qs: [["What is Pip looking for?", "her ball", "her bone", "her bed"], ["Where does Pip find it?", "in her water bowl", "under the bed", "behind the chair"], ["How does Pip feel at the end?", "happy", "sad", "sleepy"]] },
    { pic: "🪱", text: "Ben and his grandpa work in the garden. They pull the weeds and water the plants. A fat worm wiggles in the dirt. Ben laughs. He likes to help.", qs: [["Where does the story happen?", "in the garden", "at the store", "in the kitchen"], ["Who works with Ben?", "his grandpa", "his sister", "his friend"], ["How does Ben feel?", "happy", "mad", "grumpy"]] },
    { pic: "rig:fire", text: "Today a fire truck came to our school. A firefighter let us sit in the big seat. She showed us the long ladder. We all cheered when she rang the bell. It was the best day!", qs: [["Where does the story happen?", "at school", "at the zoo", "at the beach"], ["What did the firefighter show the kids?", "the long ladder", "a new book", "her lunch"], ["How did the kids feel?", "excited", "bored", "sad"]] },
    { pic: "🌧️", text: "Rain tapped on the window all morning. Mia wanted to ride her bike. She sat by the door and sighed. Then the sun came out. Mia grabbed her helmet and ran outside.", qs: [["How does Mia feel when it rains?", "sad", "glad", "silly"], ["What does Mia want to do?", "ride her bike", "read a book", "bake a cake"], ["What happens at the end?", "The sun comes out.", "It starts to snow.", "Mia takes a nap."]] },
    { pic: "🏗️", text: "Sam and his dad stop to watch the building site. A crane lifts a long beam high in the air. A cement mixer pours gray cement. Sam claps his hands. He wants to build things one day too.", qs: [["Where does the story happen?", "at a building site", "at a farm", "at a lake"], ["What does the crane lift?", "a long beam", "a red car", "a big rock"], ["How does Sam feel?", "excited", "sleepy", "grumpy"]] },
    { pic: "🥚", text: "It is early morning on the farm. Ana helps collect the eggs. She puts them in a basket very gently. One egg is still warm. Ana smiles and shows her mom.", qs: [["Where does the story happen?", "on a farm", "in a city", "at a pool"], ["What does Ana collect?", "eggs", "apples", "sticks"], ["How does Ana feel?", "happy", "angry", "bored"]] }
  ],
  3: [
    { pic: "🧦", text: "Pip the puppy wanted to play, but Tom had to clean his room first. Pip picked up a sock and dropped it in the basket. Then she picked up another one. Tom laughed and cleaned faster. Soon the room was neat, and they ran outside to play.", qs: [["Why did Tom have to wait to play?", "He had to clean his room.", "He was sick.", "It was raining."], ["How did Pip help?", "She put socks in the basket.", "She barked at the door.", "She hid the toys."], ["What is the lesson?", "Working together makes a job go faster.", "Puppies should not play.", "Socks belong outside."]] },
    { pic: "🥕", text: "Mia planted carrot seeds in the spring. She wanted carrots right away, but nothing came up. Her grandma said, \"Good things take time.\" So Mia watered the seeds every day and waited. At last, green tops poked out of the soil. In the summer, Mia pulled up sweet orange carrots.", qs: [["Why did nothing come up at first?", "Seeds need time to grow.", "Mia forgot to plant them.", "A bird ate the seeds."], ["What did Mia do while she waited?", "She watered the seeds.", "She dug them up.", "She planted beans."], ["What is the lesson?", "Good things take time.", "Carrots grow in one day.", "Never plant seeds."]] },
    { pic: "rig:fire", text: "The bell rang at the fire station. A cat was stuck high in a tree, and a little boy was crying. The firefighters drove over and raised the long ladder. One firefighter climbed up slowly and spoke softly to the cat. She carried it down safely. The boy hugged his cat and said thank you.", qs: [["Why was the boy crying?", "His cat was stuck in a tree.", "He lost his shoe.", "He fell off his bike."], ["Why did the firefighter speak softly?", "to keep the cat calm", "to let the boy sleep", "because she was tired"], ["What is the lesson?", "Helpers come when we need them.", "Cats should live in trees.", "Ladders are too tall."]] },
    { pic: "⛺", text: "Ben was grumpy because the rain stopped his soccer game. His sister Ana said, \"Let's make a fort!\" They put blankets over the chairs and read books inside with a flashlight. They ate apple slices and told jokes. Ben forgot all about the game. A rainy day can be fun after all.", qs: [["Why was Ben grumpy?", "The rain stopped his game.", "He lost his book.", "Ana took his ball."], ["Why did Ben forget about the game?", "He was having fun.", "He fell asleep.", "He went to school."], ["What is the lesson?", "You can make a bad day better.", "Rain is always bad.", "Never play soccer."]] },
    { pic: "🛝", text: "The crew was building a new playground. Sam the builder measured each board two times before he cut it. A new helper asked, \"Why do you measure twice?\" Sam said, \"If I cut it wrong, I waste the wood.\" When they finished, every board fit just right. The slide and the swings were strong and safe.", qs: [["Why does Sam measure two times?", "so he does not waste wood", "so he can go home early", "because he forgot the number"], ["What was the crew building?", "a playground", "a bridge", "a barn"], ["What is the lesson?", "Careful work turns out right.", "Fast work is always best.", "Wood is hard to find."]] },
    { pic: "🐐", text: "Tom's job on the farm was to close the gate. One day he was in a hurry and left it open. The goats walked out and ate the lettuce in the garden! Tom helped his dad bring the goats back. Then he helped plant new lettuce. Now Tom checks the gate every time.", qs: [["Why did the goats get out?", "Tom left the gate open.", "The fence fell down.", "The goats jumped over."], ["What did the goats eat?", "the lettuce", "the corn", "the hay"], ["What is the lesson?", "Do your job with care.", "Goats are bad pets.", "Gates should stay open."]] }
  ]
};

/* ---- True Stories: fact pages with a heading ---- */
const g1Facts = {
  1: [
    { head: "Fire Trucks", pic: "rig:fire", text: "A fire truck carries water and hoses. It has a tall ladder. Its siren tells cars to move over.", qs: [["What is this page about?", "fire trucks", "farm animals", "rainy days"], ["What does the siren do?", "It tells cars to move over.", "It sprays water.", "It lifts the ladder."], ["What does the picture show?", "a fire truck", "a bus", "a boat"]] },
    { head: "A Seed Grows", pic: "🌱", text: "A seed needs soil, water, and sun. First a root grows down. Then a stem grows up.", qs: [["What is this page about?", "how a seed grows", "how to bake bread", "how birds fly"], ["What does a seed need?", "soil, water, and sun", "milk and bread", "sand and rocks"], ["What grows first?", "a root", "a flower", "a leaf"]] },
    { head: "Diggers", pic: "rig:digger", text: "A digger has a long arm. A bucket at the end scoops up dirt. The driver sits in the cab.", qs: [["What is this page about?", "diggers", "ducks", "trains"], ["What scoops up the dirt?", "the bucket", "the cab", "the driver"], ["Where does the driver sit?", "in the cab", "in the bucket", "on the arm"]] },
    { head: "Frogs", pic: "🐸", text: "Frogs live near water. They have strong back legs for jumping. They catch bugs with a sticky tongue.", qs: [["What is this page about?", "frogs", "fish", "birds"], ["What helps a frog jump?", "strong back legs", "a long tail", "big ears"], ["What do frogs catch?", "bugs", "apples", "fish"]] },
    { head: "Why We Recycle", pic: "♻️", text: "We recycle cans, paper, and glass. Old things are made into new things. This makes less trash.", qs: [["What is this page about?", "recycling", "cooking", "sleeping"], ["What do we recycle?", "cans, paper, and glass", "socks, shoes, and hats", "rocks, sand, and mud"], ["What happens to the old things?", "They are made into new things.", "They are put in a pond.", "They are lost."]] }
  ],
  2: [
    { head: "How a Fire Truck Helps", pic: "rig:fire", text: "A fire truck is like a tool box on wheels. It carries hoses, ladders, and a big tank of water. A pump pushes the water through the hose. Firefighters ride in the front. Lights and a siren tell other drivers to make room.", qs: [["What does the heading tell you?", "what the page is about", "who wrote the page", "how many pages there are"], ["What pushes the water through the hose?", "a pump", "a ladder", "a siren"], ["Why does the truck have a siren?", "to tell drivers to make room", "to wake up the crew", "to play music"]] },
    { head: "From Seed to Plant", pic: "🌱", text: "A seed has a tiny plant inside. When the seed gets water, it swells and cracks open. A root grows down to drink water. A stem grows up to find light. Then green leaves open and make food for the plant.", qs: [["What is this page mostly about?", "how a seed becomes a plant", "how to cook beans", "how rain falls"], ["Why does the stem grow up?", "to find light", "to drink water", "to hide"], ["What do the leaves do?", "make food for the plant", "hold the plant down", "keep bugs away"]] },
    { head: "What a Digger Does", pic: "rig:digger", text: "A digger is a machine that moves dirt. Its long arm bends like your arm. The bucket has teeth to break hard ground. The digger turns and drops the dirt into a dump truck. One digger can do the work of many shovels.", qs: [["What does the heading tell you?", "The page is about diggers.", "The page is about dogs.", "The page is a story."], ["Why does the bucket have teeth?", "to break hard ground", "to chew food", "to hold the driver"], ["What does the picture show?", "a digger", "a dump truck", "a shovel"]] },
    { head: "Why We Recycle", pic: "♻️", text: "Trash does not just go away. It fills up big holes in the ground called landfills. When we recycle, old cans and paper are made into new things. That means less trash and fewer trees cut down. Recycling helps keep the Earth clean.", qs: [["What is this page mostly about?", "why we recycle", "how to plant a tree", "where rain comes from"], ["What is a landfill?", "a big hole filled with trash", "a kind of truck", "a new can"], ["How does recycling help?", "It makes less trash.", "It makes more trash.", "It makes rain."]] },
    { head: "Busy Bees", pic: "🐝", text: "Bees fly from flower to flower. They drink sweet nectar and carry yellow pollen on their legs. Back at the hive, they turn nectar into honey. Bees help plants make seeds and fruit. Without bees, we would have fewer apples and berries.", qs: [["What is this page mostly about?", "what bees do", "how to make jam", "where bears sleep"], ["What do bees make from nectar?", "honey", "milk", "juice"], ["Why do we need bees?", "They help plants make fruit.", "They keep flowers dry.", "They eat weeds."]] }
  ],
  3: [
    { head: "Water Goes Around", pic: "🌧️", text: "The sun warms the water in lakes and seas. Some of the water rises into the air as a gas you cannot see. High in the cold sky, it turns into tiny drops and makes clouds. When the drops get heavy, they fall as rain. The rain runs into streams and back to the lakes and seas. Then it all starts again.", qs: [["What is this page mostly about?", "how water moves around the Earth", "how fish swim", "how to stay dry"], ["Why does rain fall?", "The drops get too heavy.", "The sun pushes it down.", "The clouds get too warm."], ["What kind of page is this?", "facts about real things", "a made-up story", "a poem that rhymes"]] },
    { head: "Tools on a Fire Truck", pic: "rig:fire", text: "A fire truck carries many tools. The ladder helps firefighters reach high places. Hoses carry water from the tank or from a hydrant on the street. Air tanks help firefighters breathe where the air is smoky. Each tool has its own spot so the crew can find it fast.", qs: [["What does the heading tell you?", "The page is about fire truck tools.", "The page is a story about a dog.", "The page tells how to drive."], ["Why does each tool have its own spot?", "so the crew can find it fast", "so the truck looks nice", "so the tools stay dry"], ["What helps firefighters reach high places?", "the ladder", "the hose", "the air tank"]] },
    { head: "Building a Road", pic: "rig:roller", text: "Building a road takes many machines. First, a bulldozer pushes the dirt flat. Next, dump trucks bring loads of small rocks. Then a paver lays down hot, black asphalt. Last, a road roller drives over it to press it smooth. When the road cools, it is hard enough for cars.", qs: [["What is this page mostly about?", "how a road is built", "how cars are fixed", "how rocks are made"], ["Why does the roller drive over the road?", "to press it smooth", "to cool it off", "to paint the lines"], ["Which machine works first?", "the bulldozer", "the road roller", "the dump truck"]] },
    { head: "Why Leaves Change Color", pic: "🍂", text: "In summer, leaves are full of a green color that helps them make food from sunlight. In fall, the days get shorter and cooler. The tree stops making the green color. Then the yellow and orange that were hiding can show. At last the leaves fall, and the tree rests for the winter.", qs: [["What does the heading tell you?", "what the page will explain", "who took the picture", "where the tree lives"], ["Why can we see yellow and orange in fall?", "The green color goes away.", "The rain paints the leaves.", "The leaves get wet."], ["What kind of page is this?", "facts about real things", "a made-up story", "a list of rules"]] },
    { head: "A Can Comes Back", pic: "🥫", text: "What happens to a can after you recycle it? A truck takes it to a recycling center. There, machines sort the cans from the paper and glass. The cans are crushed, melted, and rolled into thin sheets of metal. The sheets are made into new cans. Soon a new can is back on a store shelf!", qs: [["What is this page mostly about?", "what happens to a recycled can", "how to open a can", "how glass is made"], ["Why are the cans melted?", "to make new cans from them", "to throw them away", "to turn them into glass"], ["What happens first?", "A truck takes the can away.", "The can is melted.", "The can goes to a store."]] }
  ]
};

/* ---- Fix the Sentence: [as written, as it should be] ---- */
const g1Mend = {
  1: [["the dog runs fast.", "The dog runs fast."], ["my cat is soft.", "My cat is soft."], ["we like to play.", "We like to play."], ["the sun is hot.", "The sun is hot."], ["i see a red truck.", "I see a red truck."], ["she has a big hat.", "She has a big hat."], ["trucks are very strong.", "Trucks are very strong."], ["it is a rainy day.", "It is a rainy day."], ["he can ride a bike.", "He can ride a bike."], ["frogs hop in the pond.", "Frogs hop in the pond."]],
  2: [["The cat sat on the mat", "The cat sat on the mat."], ["We went to the park", "We went to the park."], ["I like red apples", "I like red apples."], ["The bus is yellow", "The bus is yellow."], ["My dog can jump high", "My dog can jump high."], ["The digger dug a big hole", "The digger dug a big hole."], ["It is time for lunch", "It is time for lunch."], ["Birds make nests in trees", "Birds make nests in trees."], ["the fire truck is red.", "The fire truck is red."], ["we plant seeds in spring.", "We plant seeds in spring."], ["my boots are wet.", "My boots are wet."]],
  3: [["the frog can hop", "The frog can hop."], ["Where is my hat.", "Where is my hat?"], ["Can you see the bird.", "Can you see the bird?"], ["what is your name", "What is your name?"], ["My friend ana has a dog.", "My friend Ana has a dog."], ["We saw tom at the park.", "We saw Tom at the park."], ["I have a cat a dog and a fish.", "I have a cat, a dog, and a fish."], ["We need eggs milk and bread.", "We need eggs, milk, and bread."], ["I see red blue and green kites.", "I see red, blue, and green kites."], ["School starts on monday.", "School starts on Monday."], ["It is hot in july.", "It is hot in July."], ["I lik my bike.", "I like my bike."], ["She haz a red hat.", "She has a red hat."], ["do you like plums", "Do you like plums?"], ["sam and i like trucks.", "Sam and I like trucks."]]
};

/* ---- word building: ["sound|tiles", picture] ---- */
const g1Pairs = {
  1: [["sh|i|p", "🚢"], ["sh|o|p", "🛒"], ["sh|e|l|l", "🐚"], ["ch|o|p", "🪓"], ["ch|i|c|k", "🐥"], ["ch|a|t", "💬"], ["ch|e|s|s", "♟️"]],
  2: [["th|r|ee", "3️⃣"], ["th|i|n|k", "🤔"], ["wh|a|l|e", "🐳"], ["wh|ee|l", "🛞"], ["wh|ea|t", "🌾"], ["th|i|s", "👂"], ["th|a|t", "👂"], ["th|e|n", "👂"], ["wh|e|n", "👂"], ["th|e|m", "👂"]],
  3: [["f|i|sh", "🐟"], ["d|i|sh", "🍽️"], ["b|a|th", "🛁"], ["b|r|u|sh", "🖌️"], ["l|u|n|ch", "🥪"], ["p|ea|ch", "🍑"], ["b|ea|ch", "🏖️"], ["t|ee|th", "🦷"], ["m|a|th", "➕"], ["t|r|a|sh", "🗑️"]]
};
const g1Blends = {
  1: [["st|o|p", "🛑"], ["st|a|r", "⭐"], ["st|e|p", "👣"], ["bl|o|c|k", "🧱"], ["bl|a|c|k", "⚫"], ["fl|a|g", "🚩"], ["fl|y", "🪰"]],
  2: [["tr|ee", "🌳"], ["tr|u|c|k", "🚚"], ["tr|ai|n", "🚂"], ["gr|a|p|e", "🍇"], ["gr|ee|n", "🟢"], ["gr|i|n", "😁"], ["sn|ai|l", "🐌"], ["sn|a|c|k", "🍪"], ["sn|ow", "❄️"]],
  3: [["str|i|n|g", "🧵"], ["str|ee|t", "🛣️"], ["str|aw", "🥤"], ["str|o|n|g", "💪"], ["str|i|p|e", "🦓"], ["spl|a|sh", "💦"], ["scr|u|b", "🧽"], ["scr|ew", "🔩"], ["spr|ay", "🚿"]]
};
const g1Teams = {
  1: [["r|*ai|n", "🌧️"], ["tr|*ai|n", "🚂"], ["sn|*ai|l", "🐌"], ["m|*ai|l", "📬"], ["p|*ai|nt", "🎨"], ["s|*ai|l", "⛵"], ["b|*ee", "🐝"], ["tr|*ee", "🌳"], ["f|*ee|t", "👣"], ["sh|*ee|p", "🐑"], ["wh|*ee|l", "🛞"], ["thr|*ee", "3️⃣"]],
  2: [["b|*oa|t", "⛵"], ["g|*oa|t", "🐐"], ["s|*oa|p", "🧼"], ["c|*oa|t", "🧥"], ["t|*oa|st", "🍞"], ["l|*ea|f", "🍃"], ["s|*ea|l", "🦭"], ["b|*ea|n", "🫘"], ["p|*ea|ch", "🍑"], ["t|*ea", "🍵"], ["b|*ea|ch", "🏖️"]],
  3: [["m|*oo|n", "🌙"], ["sp|*oo|n", "🥄"], ["b|*oo|t", "🥾"], ["b|*oo|k", "📖"], ["h|*ou|se", "🏠"], ["m|*ou|se", "🐭"], ["cl|*ou|d", "☁️"], ["m|*ou|th", "👄"], ["c|*ow", "🐮"], ["*ow|l", "🦉"], ["sn|*ow", "❄️"], ["br|*ow|n", "🟤"]]
};

/* ---- Silent E: [word, picture, word with e, picture] ---- */
const g1E = {
  1: [["can", "🥫", "cane", "🦯"], ["man", "👨", "mane", "🦁"], ["pan", "🍳", "pane", "🪟"], ["plan", "📝", "plane", "✈️"], ["kit", "🧰", "kite", "🪁"], ["pin", "📌", "pine", "🌲"]],
  2: [["not", "🚫", "note", "📝"], ["rod", "🎣", "rode", "🚴"], ["cub", "🐻", "cube", "🧊"], ["tub", "🛁", "tube", "🧪"], ["cut", "✂️", "cute", "🐥"], ["hug", "🤗", "huge", "🐘"]]
};
const g1EPick = [...g1E[1], ...g1E[2]].flatMap(([a, pa, b, pb]) => [{ pic: pa, ok: a, no: [b], t: "___" }, { pic: pb, ok: b, no: [a], t: "___" }]).map(q => ({ ...q, big: true, yes: q.ok }));

/* ---- Word Endings: [sentence, right, wrong, wrong] ---- */
const g1Ends = {
  1: [["The dog ___ fast.", "runs", "run", "running"], ["I ___ to school.", "walk", "walks", "walking"], ["She ___ the ball.", "kicks", "kick", "kicking"], ["We ___ in the pool.", "swim", "swims", "swimming"], ["The bird ___ a song.", "sings", "sing", "singing"], ["They ___ with blocks.", "play", "plays", "playing"], ["He ___ his dog.", "pets", "pet", "petting"], ["The frogs ___ in the pond.", "jump", "jumps", "jumping"], ["My cat ___ on my bed.", "sleeps", "sleep", "sleeping"], ["The sun ___ on us.", "shines", "shine", "shining"]],
  2: [["The dog is ___ fast.", "running", "run", "runs"], ["We are ___ a song.", "singing", "sing", "sings"], ["The baby is ___.", "sleeping", "sleep", "sleeps"], ["I am ___ a book.", "reading", "read", "reads"], ["The ducks are ___.", "swimming", "swim", "swims"], ["She is ___ a cake.", "baking", "bake", "bakes"], ["The rain is ___.", "falling", "fall", "falls"], ["He is ___ the ball.", "kicking", "kick", "kicks"], ["They are ___ a tower.", "building", "build", "builds"], ["The digger is ___ a hole.", "digging", "dig", "digs"]],
  3: [["Yesterday I ___ to the park.", "walked", "walk", "walking"], ["Last night it ___ a lot.", "rained", "rain", "raining"], ["We ___ a tree last week.", "planted", "plant", "planting"], ["Yesterday the dog ___ over the log.", "jumped", "jump", "jumping"], ["Last week she ___ her room.", "painted", "paint", "painting"], ["He ___ me fix my bike yesterday.", "helped", "help", "helping"], ["Yesterday the truck ___ the dirt.", "dumped", "dump", "dumping"], ["Last night Mom ___ the door for us.", "opened", "open", "opening"], ["We ___ at the stars last night.", "looked", "look", "looking"], ["Yesterday the crew ___ the fire truck.", "washed", "wash", "washing"]]
};

/* ---- One or Many: [picture, one, many, wrong spellings] ---- */
const g1Many = {
  1: [["🐱", "cat", "cats", "cates"], ["🐶", "dog", "dogs", "doges"], ["🚚", "truck", "trucks", "truckes"], ["🌳", "tree", "trees", "treees"], ["🐦", "bird", "birds", "birdes"], ["🍎", "apple", "apples", "appls"], ["🐸", "frog", "frogs", "froges"], ["🐔", "hen", "hens", "henes"], ["🐛", "bug", "bugs", "buges"], ["🌸", "flower", "flowers", "floweres"]],
  2: [["📦", "box", "boxes", "boxs"], ["🦊", "fox", "foxes", "foxs"], ["🚌", "bus", "buses", "buss"], ["🍽️", "dish", "dishes", "dishs"], ["🍑", "peach", "peaches", "peachs"], ["🥛", "glass", "glasses", "glasss"], ["🖌️", "brush", "brushes", "brushs"], ["👗", "dress", "dresses", "dresss"], ["⌚", "watch", "watches", "watchs"], ["🥪", "sandwich", "sandwiches", "sandwichs"]],
  3: [["🦶", "foot", "feet", "foots", "feets"], ["🦷", "tooth", "teeth", "tooths", "teeths"], ["🐭", "mouse", "mice", "mouses", "mices"], ["👨", "man", "men", "mans", "mens"], ["👩", "woman", "women", "womans", "womens"], ["🧒", "child", "children", "childs", "childrens"], ["🐑", "sheep", "sheep", "sheeps", "sheepes"], ["🐟", "fish", "fish", "fishs", "fishies"], ["🍃", "leaf", "leaves", "leafs", "leafes"], ["🦌", "deer", "deer", "deers", "deeres"]]
};
const g1Count = ["", "one", "two", "three", "four"];
const g1ManyQ = lv => ({ n: 6, say: "One or many? Pick the word that fits.", make: () => {
  const [pic, one, many2, ...bad] = pick(g1Many[lv]), k = Math.random() < .3 ? 1 : rnd(2, 4), ok = k === 1 ? one : many2;
  const no = [...new Set([one, many2, ...bad])].filter(x => x !== ok).slice(0, 2);
  return { key: one + k, pic: `<span class="g1many">${many(pic, k)}</span>`, t: `I see ${g1Count[k]} ___.`, ok, no };
} });

/* ---- Sight Words ---- */
const g1Sight1 = ["said", "was", "they", "have", "with", "what", "were", "there", "when", "your", "come", "some", "here", "want", "of", "has", "his", "her", "him", "had"];
const g1SightHear = { n: 8, say: "Listen. Tap the word you hear.", make: () => { const w = pick(g1Sight1); return { key: w, pic: "👂", hear: w, t: store.voice ? "" : w, big: true, ok: w, no: sample(g1Sight1.filter(x => x !== w), 3) }; } };
const g1Sight = {
  2: [["We play ___ school.", "after", "again", "any"], ["Please read it ___.", "again", "after", "every"], ["I do not have ___ pets.", "any", "by", "how"], ["I will ___ my mom.", "ask", "old", "any"], ["The dog sat ___ the door.", "by", "how", "any"], ["She ___ not find her hat.", "could", "going", "every"], ["I brush my teeth ___ day.", "every", "over", "again"], ["This card is ___ my friend.", "from", "going", "put"], ["Please ___ me the ball.", "give", "going", "know"], ["We are ___ to the park.", "going", "give", "again"], ["___ do you make a kite?", "How", "Any", "Over"], ["I ___ got a new bike.", "just", "old", "how"], ["I ___ how to ride a bike.", "know", "old", "from"], ["Please ___ the dog in.", "let", "live", "old"], ["Fish ___ in water.", "live", "let", "give"], ["My shoes are too ___.", "old", "once", "any"], ["I fed a goat ___.", "once", "old", "every"], ["Please ___ the door.", "open", "over", "old"], ["The frog jumped ___ the log.", "over", "open", "every"], ["I ___ my hat on.", "put", "by", "how"]],
  3: [["A ball is ___.", "round", "thank", "where"], ["Cars ___ at a red light.", "stop", "them", "very"], ["Please ___ your coat with you.", "take", "thank", "then"], ["I ___ you for the gift.", "thank", "think", "then"], ["The ducks are hungry, so we feed ___.", "them", "then", "their"], ["First we wash our hands. ___ we eat.", "Then", "Them", "Their"], ["I ___ it will rain today.", "think", "thank", "then"], ["We ___ to school.", "walk", "which", "where"], ["Birds can ___ high.", "fly", "may", "very"], ["___ I have a drink, please?", "May", "Many", "Very"], ["I wear a coat ___ it is cold.", "because", "would", "people"], ["I ___ like some milk, please.", "would", "where", "which"], ["You ___ look both ways.", "should", "people", "their"], ["___ is my other shoe?", "Where", "Would", "Many"], ["The kids put on ___ boots.", "their", "them", "then"], ["Many ___ ride the bus.", "people", "should", "because"], ["How ___ apples do you have?", "many", "very", "may"], ["Wash your hands ___ you eat.", "before", "their", "which"], ["An elephant is ___ big.", "very", "many", "may"], ["___ book do you want to read?", "Which", "Where", "Very"]]
};
const g1Rows = (rows, more) => rows.map(([t, ok, ...no]) => ({ t, ok, no, ...more }));

/* ---- Naming, Doing, Describing ---- */
const g1BinN = ["n", "🏷️", "Naming", "a person, place or thing"], g1BinD = ["d", "🏃", "Doing", "something you do"], g1BinA = ["a", "🎨", "Describing", "tells what it is like"];
const g1Nouns = ["dog", "truck", "tree", "apple", "ball", "bird", "house", "boat", "flower", "farmer", "pond", "school"].map(w => [w, "n"]);
const g1Verbs = ["run", "jump", "eat", "dig", "sing", "swim", "read", "hop", "sleep", "climb", "kick", "draw"].map(w => [w, "d"]);
const g1Adjs = ["big", "red", "soft", "tall", "wet", "happy", "round", "little", "loud", "sweet", "fuzzy", "tiny"].map(w => [w, "a"]);
const g1InSent = [["The <mark>dog</mark> barks.", "naming word"], ["Birds <mark>fly</mark> south.", "doing word"], ["I have a <mark>red</mark> kite.", "describing word"], ["The <mark>tall</mark> crane lifts a beam.", "describing word"], ["A frog <mark>jumps</mark> in.", "doing word"], ["The <mark>truck</mark> is loud.", "naming word"], ["We <mark>plant</mark> seeds.", "doing word"], ["My <mark>soft</mark> kitten naps.", "describing word"], ["The <mark>farmer</mark> feeds the hens.", "naming word"], ["Rain <mark>falls</mark> on the roof.", "doing word"], ["I ate a <mark>sweet</mark> plum.", "describing word"], ["The <mark>pond</mark> is deep.", "naming word"]]
  .map(([t, ok]) => ({ t, ok, no: ["naming word", "doing word", "describing word"].filter(x => x !== ok) }));

/* ---- Two-Part Words: [first, picture, second, picture, picture of the whole word] ---- */
const g1Two = [["sun", "☀️", "flower", "🌸", "🌻"], ["rain", "🌧️", "bow", "🎀", "🌈"], ["cup", "☕", "cake", "🎂", "🧁"], ["butter", "🧈", "fly", "🪰", "🦋"], ["pan", "🍳", "cake", "🎂", "🥞"], ["sea", "🌊", "shell", "🐚", "🐚"], ["dog", "🐶", "house", "🏠", "🐶🏠"], ["tooth", "🦷", "brush", "🖌️", "🪥"], ["lady", "👩", "bug", "🐛", "🐞"], ["mail", "✉️", "box", "📦", "📬"], ["bath", "🧼", "tub", "🛁", "🛁"], ["sail", "⛵", "boat", "🚤", "⛵"], ["foot", "🦶", "ball", "⚽", "🏈"], ["snow", "❄️", "man", "👨", "⛄"]];
const g1TwoItems = pics => g1Two.map(([a, pa, b, pb, whole], k) => {
  const other = g1Two[(k + 3) % g1Two.length], x = [[other[1], other[0]], [other[3], other[2]]].filter(p => p[1] !== a && p[1] !== b);
  return pics ? { pic: whole, parts: [[pa, a], [pb, b]], extra: x, joiner: "+", yes: a + b } : { show: a + b, parts: [a, b], extra: x.map(p => p[1]), joiner: "+", yes: a + b };
});
const g1TwoReal = [["sunflower", "sunbox", "flowersun"], ["rainbow", "rainfish", "bowrain"], ["cupcake", "cupbug", "cakecup"], ["starfish", "starboat", "fishstar"], ["butterfly", "butterbox", "flybutter"], ["pancake", "panbrush", "cakepan"], ["seashell", "seatub", "shellsea"], ["doghouse", "dogcake", "housedog"], ["toothbrush", "toothbow", "brushtooth"], ["ladybug", "ladyfish", "buglady"], ["mailbox", "mailshell", "boxmail"], ["bathtub", "bathbow", "tubbath"], ["sailboat", "sailbug", "boatsail"], ["football", "footcake", "ballfoot"], ["snowman", "snowtub", "mansnow"]].map(([ok, ...no]) => ({ t: "Two little words can join to make one real word.", ok, no }));

/* ---- Story Order ---- */
const g1Tales = {
  1: [
    [["🌰", "We plant a seed."], ["🌱", "A sprout comes up."], ["🌻", "A flower blooms."]],
    [["☁️", "Dark clouds come."], ["🌧️", "Rain falls."], ["🌈", "A rainbow shines."]],
    [["🥚", "An egg sits in the nest."], ["🐣", "The egg cracks."], ["🐥", "The chick walks."]],
    [["🍞", "Get the bread."], ["🧀", "Put cheese on it."], ["🥪", "Eat the sandwich."]],
    [["🐕", "The dog is muddy."], ["🛁", "The dog gets a bath."], ["✨", "The dog is clean."]],
    [["🌳", "An apple grows on the tree."], ["🍎", "We pick the apple."], ["🥧", "We bake a pie."]]
  ],
  2: [
    [["🔔", "The bell rings at the station."], ["🚒", "The fire truck drives out."], ["💦", "The crew sprays water."], ["🏠", "The truck drives back home."]],
    [["🚜", "The digger digs a hole."], ["🧱", "The crew lays the bricks."], ["🏠", "The roof goes on top."], ["🔑", "A family moves in."]],
    [["🥚", "A tiny egg sits on a leaf."], ["🐛", "A caterpillar hatches and eats."], ["🫘", "It rests inside a chrysalis."], ["🦋", "A butterfly flies away."]],
    [["⏰", "I wake up."], ["🥣", "I eat breakfast."], ["🪥", "I brush my teeth."], ["🚌", "I ride the bus to school."]],
    [["🌱", "We plant lettuce seeds."], ["💧", "We water them each day."], ["🥬", "We pick the big leaves."], ["🥗", "We eat a salad."]],
    [["❄️", "Snow falls all night."], ["🧤", "We put on warm mittens."], ["⛄", "We build a snowman."], ["☕", "We drink warm cocoa inside."]]
  ],
  3: [
    ["First, Sam gets a pot of soil.", "Next, he pokes a seed into the soil.", "Then he waters it every day.", "At last, a green sprout pops up."],
    ["The puppy sees a mud puddle.", "She jumps right in.", "Now she is brown from nose to tail.", "So Ana gives her a warm bath."],
    ["First, the dump truck backs up to the digger.", "Next, the digger fills it with dirt.", "Then the dump truck drives to the road.", "Last, it tips the dirt out."],
    ["Mia wants to make a card for Gran.", "First, she folds a sheet of paper.", "Next, she draws a big red flower.", "Last, she writes her name inside."],
    ["Dark clouds fill the sky.", "Soon, raindrops begin to fall.", "Then the sun comes back out.", "Now a rainbow is in the sky."],
    ["The hen sits on her eggs.", "One day, the eggs begin to crack.", "Soon, six wet chicks peek out.", "Now the fluffy chicks follow the hen."]
  ]
};

/* ---- Word Meanings ---- */
const g1Mean = {
  1: g1Rows([["red, blue, green, ___", "yellow", "apple", "run"], ["dog, cat, cow, ___", "pig", "tree", "hat"], ["apple, pear, plum, ___", "grape", "spoon", "sock"], ["car, bus, truck, ___", "van", "bed", "leaf"], ["hat, sock, coat, ___", "shoe", "fork", "bird"], ["one, two, three, ___", "four", "big", "more"], ["rose, tulip, daisy, ___", "sunflower", "carrot", "robin"], ["hammer, saw, drill, ___", "wrench", "pillow", "bread"], ["happy, sad, shy, ___", "mad", "soft", "nine"], ["rain, snow, wind, ___", "fog", "rock", "lamp"]], { q: "Which word belongs in this group?" }),
  2: [["The <mark>enormous</mark> truck could not fit in the garage.", "very big", "very small", "very fast"], ["The puppy was <mark>drenched</mark> after her walk in the rain.", "very wet", "very dry", "very sleepy"], ["Ben was <mark>famished</mark>, so he ate two bowls of soup.", "very hungry", "very tired", "very cold"], ["The kitten was <mark>timid</mark> and hid under the bed.", "shy", "loud", "hungry"], ["We heard the <mark>faint</mark> sound of a bird far away.", "hard to hear", "very loud", "very fast"], ["The snail was <mark>sluggish</mark>. It took all day to cross the path.", "slow", "fast", "loud"], ["Be <mark>cautious</mark> when you cross the street. Look both ways.", "careful", "quick", "silly"], ["The glass is <mark>fragile</mark>, so hold it with two hands.", "easy to break", "very heavy", "very old"], ["The sun was so <mark>brilliant</mark> that we wore hats and sunglasses.", "very bright", "very dark", "very cold"], ["Dad was <mark>weary</mark> after digging all day, so he sat down to rest.", "tired", "happy", "hungry"]].map(([t, ok, ...no]) => ({ t, ok, no, q: `What does ${/<mark>(\w+)/.exec(t)[1]} mean?` })),
  3: [["to look for a long time", "stare", "peek", "blink"], ["to take a quick little look", "peek", "stare", "glare"], ["a little bit wet", "damp", "soaked", "dry"], ["very, very big", "huge", "small", "tall"], ["to run as fast as you can", "sprint", "jog", "stroll"], ["to talk very softly", "whisper", "shout", "sing"], ["to talk very loudly", "shout", "whisper", "hum"], ["very, very cold", "freezing", "cool", "warm"], ["very, very happy", "thrilled", "calm", "grumpy"], ["to eat in tiny bites", "nibble", "gulp", "sip"], ["a very light rain", "drizzle", "storm", "flood"], ["to move very slowly", "crawl", "dash", "hop"]].map(([m, ok, ...no]) => ({ t: m, big: true, q: "Which word means this?", ok, no }))
};

/* ---- Sound Detective: [word, vowel, is it long?] and [picture, word, sounds] ---- */
const g1Vowels = {
  1: [["cap", "a", 0], ["cape", "a", 1], ["mad", "a", 0], ["made", "a", 1], ["tap", "a", 0], ["tape", "a", 1], ["cat", "a", 0], ["cake", "a", 1], ["map", "a", 0], ["gate", "a", 1], ["pin", "i", 0], ["pine", "i", 1], ["kit", "i", 0], ["kite", "i", 1], ["lip", "i", 0], ["bike", "i", 1]],
  2: [["hop", "o", 0], ["hope", "o", 1], ["not", "o", 0], ["note", "o", 1], ["mop", "o", 0], ["bone", "o", 1], ["cub", "u", 0], ["cube", "u", 1], ["tub", "u", 0], ["tube", "u", 1], ["sun", "u", 0], ["mule", "u", 1], ["bed", "e", 0], ["bee", "e", 1], ["pet", "e", 0], ["feet", "e", 1], ["hen", "e", 0], ["seed", "e", 1]],
  3: [["rain", "a", 1], ["ran", "a", 0], ["boat", "o", 1], ["box", "o", 0], ["sheep", "e", 1], ["shell", "e", 0], ["coat", "o", 1], ["clock", "o", 0], ["snail", "a", 1], ["snack", "a", 0], ["light", "i", 1], ["lick", "i", 0], ["team", "e", 1], ["ten", "e", 0], ["June", "u", 1], ["jump", "u", 0]]
};
const g1Sounds = {
  1: [["⬆️", "up", "u·p"], ["🐝", "bee", "b·ee"], ["🥚", "egg", "e·gg"], ["🐱", "cat", "c·a·t"], ["☀️", "sun", "s·u·n"], ["🚢", "ship", "sh·i·p"], ["🐟", "fish", "f·i·sh"], ["🌙", "moon", "m·oo·n"], ["🚌", "bus", "b·u·s"], ["🐶", "dog", "d·o·g"], ["🐮", "cow", "c·ow"], ["🧦", "sock", "s·o·ck"]],
  2: [["🐸", "frog", "f·r·o·g"], ["🚩", "flag", "f·l·a·g"], ["🛑", "stop", "s·t·o·p"], ["💡", "lamp", "l·a·m·p"], ["🥛", "milk", "m·i·l·k"], ["✋", "hand", "h·a·n·d"], ["⛺", "tent", "t·e·n·t"], ["⛵", "boat", "b·oa·t"], ["🌧️", "rain", "r·ai·n"], ["🐑", "sheep", "sh·ee·p"], ["❄️", "snow", "s·n·ow"], ["🦆", "duck", "d·u·ck"]],
  3: [["🌱", "plant", "p·l·a·n·t"], ["🚚", "truck", "t·r·u·ck"], ["🐌", "snail", "s·n·ai·l"], ["🟢", "green", "g·r·ee·n"], ["🚂", "train", "t·r·ai·n"], ["☁️", "cloud", "c·l·ou·d"], ["🖌️", "brush", "b·r·u·sh"], ["🦀", "crab", "c·r·a·b"], ["🥁", "drum", "d·r·u·m"], ["💦", "splash", "s·p·l·a·sh"], ["🛣️", "street", "s·t·r·ee·t"], ["😴", "sleep", "s·l·ee·p"]]
};

/* ---- Clap the Parts: [picture, word, parts] ---- */
const g1Claps1 = [["🐱", "cat", "cat"], ["🐶", "dog", "dog"], ["☀️", "sun", "sun"], ["🐸", "frog", "frog"], ["🚚", "truck", "truck"], ["🌳", "tree", "tree"], ["🐯", "tiger", "ti·ger"], ["🍎", "apple", "ap·ple"], ["🐰", "rabbit", "rab·bit"], ["🐶", "puppy", "pup·py"], ["🌸", "flower", "flow·er"], ["rig:digger", "digger", "dig·ger"], ["🐢", "turtle", "tur·tle"], ["🐵", "monkey", "mon·key"], ["🥕", "carrot", "car·rot"], ["✏️", "pencil", "pen·cil"], ["🪟", "window", "win·dow"], ["🌈", "rainbow", "rain·bow"]];
const g1Claps3 = [["🍌", "banana", "ba·na·na"], ["🐘", "elephant", "el·e·phant"], ["🦋", "butterfly", "but·ter·fly"], ["🍅", "tomato", "to·ma·to"], ["☂️", "umbrella", "um·brel·la"], ["🍓", "strawberry", "straw·ber·ry"], ["rig:dozer", "bulldozer", "bull·doz·er"], ["🦘", "kangaroo", "kan·ga·roo"], ["🐙", "octopus", "oc·to·pus"], ["🥔", "potato", "po·ta·to"], ["🚲", "bicycle", "bi·cy·cle"], ["🌻", "sunflower", "sun·flow·er"]];
const g1Claps4 = [["🍉", "watermelon", "wa·ter·mel·on"], ["🐛", "caterpillar", "cat·er·pil·lar"], ["🚁", "helicopter", "hel·i·cop·ter"], ["🐊", "alligator", "al·li·ga·tor"], ["🥑", "avocado", "av·o·ca·do"]];

/* ---- Read Aloud ---- */
const g1Passages = {
  1: [
    { head: "My Dog", pic: "🐶", text: "I have a dog. My dog is big. He can run fast. I love my dog." },
    { head: "The Pond", pic: "🦆", text: "I see a pond. A duck swims on it. A frog sits on a log. It is a nice day." },
    { head: "The Red Truck", pic: "rig:fire", text: "Look at the red truck. It is a fire truck. It has a bell. Ding, ding, ding!" }
  ],
  2: [
    { head: "A Rainy Day", pic: "🌧️", text: "Drip, drop! Rain falls on the roof. Ana puts on her coat and her boots. She runs out to the yard. Splash! She jumps in a puddle. Rainy days are fun." },
    { head: "The Garden", pic: "🌻", text: "Tom has a little garden. He plants seeds in a row. He gives them water each day. Soon green leaves pop up. Tom can't wait to pick his beans." },
    { head: "At the Site", pic: "rig:digger", text: "The digger is hard at work. It scoops up a load of dirt. Then it turns and drops it in the truck. The truck drives away. Soon there will be a new road." }
  ],
  3: [
    { head: "The Lost Mitten", pic: "🧤", text: "Mia looked all over for her blue mitten. It was not in her coat pocket. It was not under her bed. \"Where can it be?\" she asked. Just then, her puppy trotted in with something blue in her mouth. \"You found it!\" Mia laughed. She gave the puppy a big hug." },
    { head: "Morning on the Farm", pic: "🐓", text: "The sun peeks over the hill, and the farm wakes up. The rooster crows from the fence. Cows walk slowly to the barn to be milked. Hens peck at the corn on the ground. Ben fills the water tubs and waves to his dad on the tractor. It will be a busy day." },
    { head: "The Bridge Builders", pic: "🌉", text: "A new bridge is going up over the river. Big trucks bring steel beams to the site. A tall crane lifts each beam into place. Workers in hard hats bolt the beams together. Day by day, the bridge grows longer. One day soon, cars will drive across it." }
  ]
};

/* ---- ABC Order ---- */
const g1AbcWords = ["ant", "bee", "cat", "dog", "egg", "fox", "goat", "hen", "jam", "kite", "leaf", "moon", "nest", "owl", "pig", "rain", "sun", "tree", "van", "web", "yak", "zoo"];
const g1AbcSame = [["bag", "bed", "big", "box", "bus"], ["sand", "seed", "sit", "sock", "sun"], ["pan", "pen", "pig", "pot", "pup"], ["tap", "ten", "tip", "top", "tub"], ["hat", "hen", "hill", "hop", "hug"], ["map", "met", "mix", "mop", "mud"], ["dad", "den", "dig", "dog", "duck"], ["fan", "fed", "fin", "fox", "fun"], ["lap", "leg", "lip", "log", "lunch"]];
const g1AbcStrip = '<span class="g1abc">a b c d e f g h i j k l m n o p q r s t u v w x y z</span>';
const g1Abc = lv => ({ n: 4, kind: "card", make: () => ({ show: g1AbcStrip, parts: (lv === 3 ? sample(pick(g1AbcSame), 4) : sample(g1AbcWords, lv + 2)).sort(), say: lv === 3 ? "These start the same. Look at the next letter. Put them in ABC order." : "Put the words in ABC order." }) });

/* ---- Write About It ---- */
const g1Why = {
  dogs: ["they are playful", "they are soft", "they wag their tails"], apples: ["they are sweet", "they are crunchy", "they are good for me"], trains: ["they are fast", "they are long", "they go far"],
  summer: ["it is warm", "I can swim", "the days are long"], winter: ["I like snow", "I wear my warm hat", "I drink cocoa"], spring: ["flowers bloom", "baby birds hatch", "I can plant seeds"], fall: ["the leaves change color", "apples are ripe", "the air is cool"],
  cat: ["it purrs", "it is soft", "it naps on my lap"], dog: ["it plays fetch", "it is a good friend", "it loves walks"], fish: ["it is calm", "it has pretty colors", "it is fun to watch"],
  "the park": ["I can swing", "I can run", "my friends are there"], "the pond": ["I see ducks", "frogs live there", "I like the water"], "the farm": ["I can feed the hens", "I see big tractors", "the baby goats are cute"]
};
const g1Opinion = (head, pre, topics) => ({ head, say: "What do you think? Pick a tile.", end: ".", steps: [{ pre, opts: topics }, { pre: " because ", say: "Why? Pick your reason.", from: p => g1Why[p[0]] }] });
const g1Know = {
  frogs: ["Frogs can jump far.", "Frogs live near water.", "Frogs eat bugs.", "Baby frogs are tadpoles."],
  "fire trucks": ["Fire trucks carry water.", "Fire trucks have long ladders.", "Fire trucks have loud sirens.", "Firefighters ride in them."],
  "apple trees": ["Apple trees grow from seeds.", "They bloom in spring.", "Apples grow on the branches.", "We pick apples in the fall."],
  bees: ["Bees have six legs.", "Bees make honey.", "Bees live in a hive.", "Bees visit flowers."]
};
const g1FactStep = { pre: " ", say: "Pick a fact to add.", from: p => g1Know[p[0]].filter(f => !p.includes(f)) };
const g1FactPage = { head: "My Fact Page", end: "", read: "You wrote a fact page! Read it out loud.", steps: [{ pre: "I know about ", say: "Pick what to write about.", opts: Object.keys(g1Know) }, { ...g1FactStep, pre: ". " }, g1FactStep, g1FactStep] };
const g1Tale = [
  { head: "My Story", end: ".", read: "You wrote a story! Read it out loud.", steps: [{ pre: "One day, ", say: "Start your story. Who is it about?", opts: ["a puppy", "a kitten", "a duckling"] }, { pre: " went to ", say: "Where does she go?", opts: ["the park", "the pond", "the farm"] }, { pre: ". First, she ", say: "What happens first?", opts: ["met a new friend", "splashed in a puddle", "chased a butterfly"] }, { pre: ". Then she ", say: "What happens next?", opts: ["rolled in the grass", "found a shiny rock", "sniffed the flowers"] }, { pre: ". At the end, she ", say: "How does your story end?", opts: ["ran home for dinner", "fell asleep in the sun", "curled up in her bed"] }] },
  { head: "My Story", end: ".", read: "You wrote a story! Read it out loud.", steps: [{ pre: "Early in the morning, ", say: "Start your story. What is it about?", opts: ["a dump truck", "a digger", "a cement mixer"] }, { pre: " drove to ", say: "Where does it go?", opts: ["the building site", "the new road", "the farm"] }, { pre: ". First, it ", say: "What happens first?", opts: ["waited for the crew", "beeped its horn", "rolled through the mud"] }, { pre: ". Then it ", say: "What happens next?", opts: ["worked hard all day", "helped the crew", "got very dusty"] }, { pre: ". At the end, it ", say: "How does your story end?", opts: ["got a good wash", "parked for the night", "drove back home"] }] }
];

/* ================= the shelves ================= */
const g1ReadLevel = lv => [
  A("read", "🚢", "Sound Pairs", g1Build, { n: 5, items: g1Pairs[lv], extra: ["sh", "ch", "th", "wh"], say: lv === 3 ? "Build the word. Two letters make the last sound." : "Build the word. Two letters make the first sound." }),
  A("read", "🧱", "Blend Builder", g1Build, { n: 5, items: g1Blends[lv], extra: lv === 1 ? ["st", "bl", "fl", "sl", "sp"] : lv === 2 ? ["tr", "gr", "sn", "dr", "br"] : ["str", "spl", "scr", "spr"], say: lv === 3 ? "Build the word. Three sounds start it." : "Build the word. Two sounds start it." }),
  lv < 3 ? A("read", "🪁", "Silent E", g1SilentE, { n: 5, items: g1E[lv], say: "Put the e on the end. Read the new word." }) : A("read", "🪁", "Silent E", g1Pick, { n: 8, items: g1EPick, say: "Look at the picture. Pick the right word." }),
  A("read", "🐝", "Vowel Teams", g1Build, { n: 6, items: g1Teams[lv], bank: [["ai", "ee", "oa"], ["oa", "ea", "ai"], ["oo", "ou", "ow"]][lv - 1], say: "Two vowels work as a team. Pick the team that finishes the word." }),
  A("read", "👂", "Sound Detective", g1Detective, { n: 3, vowels: g1Vowels[lv], sounds: g1Sounds[lv] }),
  A("read", "🥁", "Clap the Parts", g1Tap, { n: 6, items: lv === 1 ? g1Claps1 : lv === 2 ? [...g1Claps3, ...g1Claps1.slice(6, 12)] : [...g1Claps4, ...g1Claps3.slice(0, 6), ...g1Claps1.slice(12)], say: "Say the word. Tap the drum one time for each part. Then tap Check." }),
  lv === 1 ? A("read", "👀", "Sight Words", g1Pick, g1SightHear) : A("read", "👀", "Sight Words", g1Pick, { n: 8, items: g1Rows(g1Sight[lv]), say: "Read the sentence. Pick the word that fits." }),
  A("read", "🏃", "Word Endings", g1Pick, { n: 6, items: g1Rows(g1Ends[lv]), say: "Read the sentence. Pick the word that fits." }),
  A("read", "📦", "One or Many", g1Pick, g1ManyQ(lv)),
  lv === 3 ? A("read", "🌻", "Two-Part Words", g1Pick, { n: 6, items: g1TwoReal, say: "Which one is a real word?" }) : A("read", "🌻", "Two-Part Words", g1Order, { n: 5, kind: "card", items: g1TwoItems(lv === 1), say: lv === 1 ? "Join two words to make the word for the picture." : "Which two words make this word?" }),
  lv === 3 ? A("read", "🧺", "Naming, Doing, Describing", g1Pick, { n: 8, items: g1InSent, say: "Read the sentence. What kind of word is the yellow one?" }) : A("read", "🧺", "Naming, Doing, Describing", g1Sort, { n: lv === 1 ? 8 : 9, bins: lv === 1 ? [g1BinN, g1BinD] : [g1BinN, g1BinD, g1BinA], items: lv === 1 ? [...g1Nouns, ...g1Verbs] : [...g1Nouns.slice(0, 6), ...g1Verbs.slice(0, 6), ...g1Adjs], say: "Read the word. Tap the basket it belongs in." }),
  A("read", "💡", "Word Meanings", g1Pick, { n: 6, items: g1Mean[lv], say: lv === 1 ? "Read the words. Which word belongs with them?" : lv === 2 ? "Read the sentence. What does the yellow word mean?" : "Read it. Pick the word that means this." }),
  A("read", "🧩", "Sentence Builder", g1Sentence, { n: 5, items: g1Sent[lv], say: lv === 3 ? "Make a question about the picture. Names start with a capital." : "Put the words in order to make a sentence." }),
  A("read", "🔍", "Fix the Sentence", g1Fix, { n: 6, items: g1Mend[lv], say: "Tap the mistake." }),
  A("read", "🐣", "Story Order", g1Order, { n: 3, kind: "strip", items: g1Tales[lv].map(parts => ({ parts })), say: "What happens first? Put the story in order." }),
  A("read", "📖", "Read and Answer", g1Story, { n: 2, items: g1Stories[lv] }),
  A("read", "📘", "True Stories", g1Story, { n: 2, items: g1Facts[lv] }),
  A("read", "🎤", "Read Aloud", g1Aloud, { items: g1Passages[lv] })
];
const g1WriteLevel = lv => [
  A("write", "🔤", "ABC Order", g1Order, g1Abc(lv)),
  A("write", "📝", "Write About It", g1Write, lv === 1 ? { n: 3, items: [g1Opinion("What I Like", "I like ", ["dogs", "apples", "trains"]), g1Opinion("My Best Season", "My favorite season is ", ["summer", "winter", "spring", "fall"]), g1Opinion("The Best Pet", "The best pet is a ", ["cat", "dog", "fish"]), g1Opinion("A Good Place", "I like to go to ", ["the park", "the pond", "the farm"])] } : lv === 2 ? { n: 1, items: [g1FactPage] } : { n: 1, items: g1Tale })
];

const G1_READ = { 1: g1ReadLevel(1), 2: g1ReadLevel(2), 3: g1ReadLevel(3) };
const G1_WRITE = { 1: g1WriteLevel(1), 2: g1WriteLevel(2), 3: g1WriteLevel(3) };

return [G1_READ, G1_WRITE];
})();
