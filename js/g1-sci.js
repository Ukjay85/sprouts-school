"use strict";
/*g1-wrapped*/ const [G1_SCI] = (() => {

/* The 7–8 room (first grade): the Science shelf.
   Every activity is a short run of rounds. In a round the child changes something and
   watches what happens, taps a part, or answers a question about what they saw.
   Each activity ends with the "here is why / try it at home" card (homeCard in lab.js).
   Loaded after lab.js. Everything here is prefixed g1; the export is G1_SCI at the end. */

/* test hook: the current round leaves a function here that plays it by real clicks */
let g1SciAuto = null;

/* ---------- small drawing helpers (bold outline style) ---------- */
const g1svg = (inner, vb = "0 0 320 180") => `<svg viewBox="${vb}" aria-hidden="true">${inner}</svg>`;
const g1P = (d, fill, sw = 3, more = "") => `<path d="${d}" fill="${fill}" stroke="#2b2350" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" ${more}/>`;
const g1R = (x, y, w, h, fill, rx = 4, sw = 3, more = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="#2b2350" stroke-width="${sw}" ${more}/>`;
const g1C = (x, y, r, fill, sw = 3, more = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="#2b2350" stroke-width="${sw}" ${more}/>`;
const g1E = (x, y, rx, ry, fill, sw = 3, more = "") => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="#2b2350" stroke-width="${sw}" ${more}/>`;
/* a line with a dark edge, for stems, branches and strings */
const g1L = (d, col, w = 5) => `<path d="${d}" fill="none" stroke="#2b2350" stroke-width="${w + 4}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const g1T = (x, y, text, size = 13, fill = "#2b2350", more = "") => `<text x="${x}" y="${y}" font-size="${size}" font-weight="800" text-anchor="middle" fill="${fill}" ${more}>${text}</text>`;
const g1N = n => Math.round(n * 10) / 10;
/* The sun always has exactly seven beams. */
const g1Sun = (x, y, r = 14) => `<g transform="translate(${g1N(x)} ${g1N(y)})">${range(0, 6).map(k => `<path d="M${-r * .3} ${-r * 1.25}L0 ${-r * 1.95}L${r * .3} ${-r * 1.25}Z" transform="rotate(${g1N(k * 360 / 7)})" fill="#ffb21f" stroke="#2b2350" stroke-width="2" stroke-linejoin="round"/>`).join("")}<circle r="${r}" fill="#ffd21f" stroke="#2b2350" stroke-width="3"/></g>`;
const g1W = (icon, word) => (icon ? `<span class="g1i">${icon}</span>` : "") + `<span class="g1w">${word}</span>`;
const g1Card = (e, w) => `<div class="g1scard"><span class="g1e">${e}</span>${w ? `<b>${w}</b>` : ""}</div>`;
const g1Cards = list => `<div class="g1cards">${list.map(c => g1Card(c[0], c[1])).join("")}</div>`;
const g1Cap = t => t.charAt(0).toUpperCase() + t.slice(1);
const g1Wait = t => Math.min(5200, 1300 + String(t || "").length * 45);

/* ---------- the engine: a run of rounds, then the why card ---------- */
function g1Lab(ctx, cfg) {
  const rounds = cfg.rounds();
  let r = 0;
  (function next() {
    if (!ctx.alive()) return;
    ctx.pips(r, rounds.length);
    if (r >= rounds.length) {
      homeCard(ctx, cfg.why, cfg.home);
      g1SciAuto = () => ctx.stage.querySelector(".pill.go").click();
      return;
    }
    rounds[r++](ctx, next);
  })();
}
/* picture on top (or at the left on a short wide screen), then a line of feedback and the buttons */
function g1Frame(ctx, pic) {
  const lab = el("div", "g1lab"), scene = el("div", "g1scene"), side = el("div", "g1side"), note = el("p", "g1snote"), ctl = el("div", "g1ctl");
  note.setAttribute("aria-live", "polite");
  side.append(note, ctl); lab.append(scene, side);
  ctx.stage.replaceChildren(lab);
  const f = { lab, scene, ctl, note,
    show(html) { scene.innerHTML = html; },
    tell(text, good) { note.textContent = text; note.className = "g1snote on" + (good ? " good" : ""); say(text); },
    quiet() { note.textContent = ""; note.className = "g1snote"; },
    extra(html) { side.append(el("div", "g1extra", html)); } };
  if (pic) f.show(pic);
  return f;
}

/* ---- a question with word answers; "pre" is one thing to do first (shine the light) ---- */
const g1Opt = (w, ok) => { const [icon, word, label] = Array.isArray(w) ? w : ["", w]; return { html: word ? g1W(icon, word) : `<span class="g1i pic">${icon}</span>`, label: label || word, ok, pic: !word }; };
const g1Ask = q => (ctx, next) => {
  const f = g1Frame(ctx, q.pic);
  let locked = false;
  if (q.extra) f.extra(q.extra);
  const opts = (q.keep ? q.opts : shuffle(q.opts)).map(o => {
    const b = btn("g1b" + (o.pic ? " picb" : ""), o.html, () => {
      if (locked) return;
      if (!o.ok) { wrong(b); b.classList.add("no"); return f.tell(q.hint || "Try another one."); }
      locked = true; b.classList.add("right"); sfx.good(); burst(b);
      if (q.picYes) f.show(q.picYes);
      const t = q.yes || "Yes!";
      f.tell(t, true); ctx.later(next, g1Wait(t));
    }, o.label);
    return { b, o };
  });
  const ask = () => {
    f.ctl.replaceChildren(...opts.map(x => x.b));
    ctx.prompt(q.say);
    g1SciAuto = () => { opts.filter(x => !x.o.ok).forEach(x => x.b.click()); opts.find(x => x.o.ok).b.click(); };
  };
  if (!q.pre) return ask();
  const pb = btn("g1b go", q.pre.html, () => { sfx.pop(); f.show(q.pre.pic); ask(); }, q.pre.label);
  f.ctl.append(pb);
  ctx.prompt(q.pre.say);
  g1SciAuto = () => pb.click();
};
const g1Q = (pic, say, right, wrongs, yes, hint, picYes, extra) => g1Ask({ pic, say, yes, hint, picYes, extra, opts: [g1Opt(right, true), ...wrongs.map(w => g1Opt(w, false))] });
/* the same baskets every time, kept in order */
const g1Sort = (pic, say, bins, k, yes, hint, picYes, extra) => g1Ask({ pic, say, yes, hint, picYes, extra, keep: true, opts: bins.map((b, i) => g1Opt(b, i === k)) });

/* ---- an experiment: pick settings, press go (or check), watch, try again ---- */
const g1Try = t => (ctx, next) => {
  const f = g1Frame(ctx), s = { ...t.init, run: 0 }, btns = {};
  let busy = false, triedBad = false, sl = null, act = null;
  const draw = () => {
    f.show(g1svg(t.draw(s)));
    Object.keys(btns).forEach(k => btns[k].forEach(x => x[0].classList.toggle("sel", s[k] === x[1])));
  };
  const win = () => {
    busy = true; g1SciAuto = null; sfx.good();
    const y = typeof t.yes === "function" ? t.yes(s) : t.yes;
    f.tell(y, true); ctx.later(next, g1Wait(y) + (t.go ? 300 : 0));
  };
  const arm = () => {
    g1SciAuto = () => {
      const p = !triedBad && t.bad ? t.bad : t.good;
      triedBad = true;
      Object.keys(p).forEach(k => {
        if (sl && t.slider.key === k) { sl.value = p[k]; sl.dispatchEvent(new Event("input")); }
        else btns[k].find(x => x[1] === p[k])[0].click();
      });
      if (act) act.click();
    };
  };
  const judge = () => {
    const c = t.check(s);
    if (c === true) return win();
    if (t.instant && !t.go) { sfx.soft(); f.tell(c); busy = false; return arm(); }
    wrong(f.scene); f.tell(c);
    if (!t.go) { busy = false; return arm(); }
    ctx.later(() => { busy = false; s.run = 0; if (t.resetAll) Object.assign(s, t.init); draw(); arm(); }, 2000);
  };
  const press = () => {
    if (busy) return;
    if (!t.go) return judge();
    busy = true; sfx.pop(); s.run = 1; draw();
    if (t.go.fx) t.go.fx(s);
    ctx.later(judge, t.go.ms(s));
  };
  (t.groups || []).forEach(g => {
    const row = el("div", "g1grp");
    btns[g.key] = g.opts.map(([html, label, val]) => {
      const b = btn("g1b", html, () => {
        if (busy) return;
        s[g.key] = val; sfx.pop(); f.quiet(); draw();
        if (t.act) t.act(s);
        if (t.instant) press();
      }, label);
      row.append(b);
      return [b, val];
    });
    f.ctl.append(row);
  });
  if (t.slider) {
    sl = slide(t.slider.min, t.slider.max, s[t.slider.key], v => { if (busy) { sl.value = s[t.slider.key]; return; } s[t.slider.key] = v; draw(); }, t.slider.label, t.slider.color);
    sl.classList.add("g1slide");
    f.ctl.append(sl);
  }
  if (!t.instant) { act = btn("g1b go", g1W(t.go ? t.go.icon : "✅", t.go ? t.go.label : "Check"), press, t.go ? t.go.label : "Check"); f.ctl.append(act); }
  draw();
  ctx.prompt(t.say);
  arm();
};

/* ---- tap the part: first meet every part, then find the one that does a job ---- */
const g1Zones = z => Object.keys(z).map(k => { const [x, y, w, h] = z[k][0]; return `<rect class="g1z" data-k="${k}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>`; }).join("");
const g1Click = n => n.dispatchEvent(new MouseEvent("click", { bubbles: true }));
const g1Explore = (art, zones, say) => (ctx, next) => {
  const f = g1Frame(ctx, g1svg(art + g1Zones(zones))), keys = Object.keys(zones), seen = new Set(), count = el("div", "g1count");
  const go = btn("g1b go", g1W("➡️", "Next"), () => { sfx.pop(); next(); }, "Next");
  const show = () => { count.textContent = `${seen.size} of ${keys.length} parts found`; };
  f.scene.addEventListener("click", ev => {
    const k = ev.target.dataset && ev.target.dataset.k;
    if (!k) return;
    f.scene.querySelectorAll(".hit").forEach(z => z.classList.remove("hit"));
    ev.target.classList.add("hit", "seen"); sfx.pop(); seen.add(k); show();
    f.tell(zones[k][2]);
    if (seen.size === keys.length && !go.isConnected) f.ctl.append(go);
  });
  f.ctl.append(count); show();
  ctx.prompt(say);
  g1SciAuto = () => { f.scene.querySelectorAll(".g1z").forEach(g1Click); go.click(); };
};
const g1Find = (art, zones, k, say, yes, extra) => (ctx, next) => {
  const f = g1Frame(ctx, g1svg(art + g1Zones(zones)));
  let locked = false;
  if (extra) f.extra(extra);
  f.scene.addEventListener("click", ev => {
    const k2 = ev.target.dataset && ev.target.dataset.k;
    if (!k2 || locked) return;
    if (k2 !== String(k)) { wrong(f.scene); return f.tell(`You tapped ${zones[k2][1]}. Try again.`); }
    locked = true; ev.target.classList.add("hit"); sfx.good(); burst(f.scene);
    f.tell(yes, true); ctx.later(next, g1Wait(yes));
  });
  ctx.prompt(say);
  g1SciAuto = () => { const z = k2 => f.scene.querySelector(`[data-k="${k2}"]`); g1Click(z(Object.keys(zones).find(x => x !== String(k)))); g1Click(z(k)); };
};
/* the match game from the younger rooms, as one round */
const g1Match = (pairs, say) => (ctx, next) => {
  matching({ ...ctx, pips() {}, done: next }, { rounds: 1, pairs: () => pairs, say });
  g1SciAuto = () => {
    const cols = ctx.stage.querySelectorAll(".col"), at = (c, k) => cols[c].querySelector(`[data-p="${k}"]`).closest("button");
    at(0, 0).click(); at(1, 1).click();
    pairs.forEach((_, k) => { at(0, k).click(); at(1, k).click(); });
  };
};

/* =====================================================================
   1. LIGHT AND SHADOWS
   ===================================================================== */
/* name, how much light gets through (2 all, 1 some, 0 none), drawing around (165, 92) */
const G1_THINGS = {
  window: ["glass window", 2, g1R(140, 56, 50, 72, "#bfe7fb", 3, 4, 'fill-opacity=".4"') + '<path d="M165 56V128M140 92H190" stroke="#2b2350" stroke-width="3"/><path d="M147 66L156 78M172 100L180 111" stroke="#fff" stroke-width="3" stroke-linecap="round"/>'],
  water: ["glass of water", 2, '<rect x="146" y="84" width="38" height="42" fill="#4aa3ec" opacity=".4"/>' + g1P("M144 58V122Q144 128 150 128H180Q186 128 186 122V58", "none", 3.5) + '<path d="M152 66V80" stroke="#fff" stroke-width="3" stroke-linecap="round"/>'],
  box: ["clear plastic box", 2, g1R(138, 66, 54, 60, "#fff", 6, 3.5, 'fill-opacity=".25"') + '<path d="M138 80H192" stroke="#2b2350" stroke-width="3"/><path d="M146 90V106" stroke="#fff" stroke-width="3" stroke-linecap="round"/>'],
  tissue: ["tissue paper", 1, g1P("M140 58Q152 52 165 58T190 58V126Q178 132 165 126T140 126Z", "#ffc4da", 3, 'fill-opacity=".85"') + '<path d="M150 70Q160 76 150 86M176 96Q168 104 178 112" fill="none" stroke="#f77fb0" stroke-width="2.5" stroke-linecap="round"/>'],
  curtain: ["thin curtain", 1, g1P("M140 58H190V122Q182 130 174 122T157 122T140 122Z", "#fff", 3, 'fill-opacity=".8"') + '<path d="M152 62V116M165 62V118M178 62V116" stroke="#b8c2d6" stroke-width="2.5" stroke-linecap="round"/><path d="M132 56H198" stroke="#2b2350" stroke-width="6" stroke-linecap="round"/>'],
  wax: ["wax paper", 1, g1P("M142 60H188V124H142Z", "#fff6d6", 3, 'fill-opacity=".85"') + '<path d="M150 72H180M150 84H180M150 96H180M150 108H180" stroke="#e9d7a0" stroke-width="2.5" stroke-linecap="round"/>'],
  wood: ["wood board", 0, g1R(142, 54, 46, 76, "#c48f51") + '<path d="M152 60V122M164 62Q170 90 164 124M178 60V122" fill="none" stroke="#91613c" stroke-width="2.5" stroke-linecap="round"/>'],
  carton: ["cardboard box", 0, g1R(138, 68, 54, 58, "#d9a860") + g1P("M138 68L148 56H182L192 68", "#e9bd84") + '<path d="M165 56V96" stroke="#2b2350" stroke-width="3"/>'],
  rock: ["rock", 0, g1P("M138 126Q130 100 148 78Q170 62 186 86Q200 110 192 126Z", "#9aa0a8") + '<path d="M152 94Q160 86 170 90M166 110Q176 106 182 112" fill="none" stroke="#7d838c" stroke-width="2.5" stroke-linecap="round"/>'],
  book: ["thick book", 0, g1R(144, 56, 42, 72, "#e8433f") + '<path d="M153 56V128" stroke="#2b2350" stroke-width="3"/>' + g1R(160, 70, 18, 14, "#fff", 2, 2.5)]
};
const G1_TORCH = g1R(12, 80, 36, 24, "#e8433f", 6) + g1P("M48 82L62 76V108L48 102Z", "#ffd21f") + g1R(22, 76, 12, 6, "#2b2350", 2, 0);
function g1LightPic(key, on) {
  const [, kind, art] = G1_THINGS[key];
  const lit = on ? `<path d="M62 80L286 4V176L62 104Z" fill="#ffe98a" opacity=".3"/><rect x="286" y="4" width="20" height="172" fill="#fff3a8"/>` : "";
  const behind = !on || kind === 2 ? "" : `<path d="M186 60L286 36V148L186 124Z" fill="#14162b" opacity="${kind ? .3 : .78}"/><rect x="286" y="36" width="20" height="112" fill="${kind ? "#b9b384" : "#2b2f4a"}"/>`;
  return g1svg(`<rect width="320" height="180" fill="#2b2f4a"/><rect y="150" width="320" height="30" fill="#4a4f6e"/><rect x="286" y="4" width="20" height="172" fill="#7d7f96"/>${lit}${behind}
    <rect x="286" y="4" width="20" height="172" fill="none" stroke="#2b2350" stroke-width="3"/><g transform="translate(165 92) scale(.82) translate(-165 -92)">${art}</g>${G1_TORCH}`);
}
const G1_BINS2 = [["💡", "Light goes through"], ["🚫", "Light is blocked"]], G1_BINS3 = [["💡", "All the light"], ["☁️", "Some light"], ["🚫", "No light"]];
const G1_LIGHT_YES = [n => `The ${n} blocks the light. It makes a dark shadow.`, n => `The ${n} lets some light through. The wall is dim.`, n => `The ${n} is see-through. The light goes right through.`];
const g1Shine = (key, three) => {
  const [name, kind] = G1_THINGS[key];
  return g1Ask({ pic: g1LightPic(key, false), keep: true,
    pre: { html: g1W("🔦", "Shine the light"), label: "Shine the light", say: `Shine the light at the ${name}.`, pic: g1LightPic(key, true) },
    say: three ? `How much light gets through the ${name}?` : `Does light go through the ${name}?`,
    opts: (three ? G1_BINS3 : G1_BINS2).map((b, i) => g1Opt(b, three ? i === 2 - kind : i === (kind ? 0 : 1))),
    yes: G1_LIGHT_YES[kind](name), hint: "Look at the wall. Is it bright, dim or dark behind it?" });
};
const g1Kind = k => Object.keys(G1_THINGS).filter(x => G1_THINGS[x][1] === k);

/* the dark room: three things, seen only where the light lands */
const G1_ROOM = {
  ball: ["ball", x => g1C(x, 142, 15, "#e8433f") + `<path d="M${x - 13} 136Q${x} 146 ${x + 13} 136" fill="none" stroke="#fff" stroke-width="3"/>`],
  plant: ["plant", x => g1P(`M${x} 138Q${x - 20} 126 ${x - 16} 108Q${x - 2} 116 ${x} 138Q${x + 2} 112 ${x + 18} 106Q${x + 20} 126 ${x} 138Z`, "#43b05c") + g1P(`M${x - 12} 138H${x + 12}L${x + 8} 157H${x - 8}Z`, "#ee8420")],
  truck: ["toy truck", x => g1R(x - 22, 128, 28, 20, "#2f7fe0", 3) + g1P(`M${x + 6} 148V134H${x + 16}L${x + 22} 142V148Z`, "#ffd21f") + g1C(x - 12, 150, 6, "#3a3d46", 2.5) + g1C(x + 12, 150, 6, "#3a3d46", 2.5)]
};
const G1_SPOTS = [62, 160, 258];
const g1RoomPic = (s, order) => `<rect width="320" height="180" fill="#14162b"/><rect y="158" width="320" height="22" fill="${s.on ? "#2b2f4a" : "#191b33"}"/>
  ${s.on ? `<path d="M${s.lx - 8} 20H${s.lx + 8}L${s.lx + 42} 160H${s.lx - 42}Z" fill="#ffe98a" opacity=".38"/><ellipse cx="${s.lx}" cy="160" rx="44" ry="8" fill="#ffe98a" opacity=".5"/>` : ""}
  ${s.on ? order.map((k, i) => Math.abs(G1_SPOTS[i] - s.lx) <= 30 ? G1_ROOM[k][1](G1_SPOTS[i]) : "").join("") : ""}
  ${g1R(s.lx - 9, 2, 18, 14, "#e8433f", 4)}${g1P(`M${s.lx - 9} 16L${s.lx - 13} 24H${s.lx + 13}L${s.lx + 9} 16Z`, s.on ? "#ffd21f" : "#8d919c")}`;
const g1DarkRoom = want => {
  const order = shuffle(Object.keys(G1_ROOM)), tx = G1_SPOTS[order.indexOf(want)], name = G1_ROOM[want][0];
  return g1Try({ init: { on: 0, lx: tx > 160 ? 40 : 280 }, draw: s => g1RoomPic(s, order),
    groups: [{ key: "on", opts: [[g1W("🌑", "Light off"), "Light off", 0], [g1W("🔦", "Light on"), "Light on", 1]] }],
    slider: { key: "lx", min: 30, max: 290, label: "Move the light", color: "#ffd21f" },
    say: `The room is dark. Find the ${name}. Turn the light on and slide it.`,
    check: s => {
      if (!s.on) return "The light is off, so nothing can be seen. Turn it on.";
      const seen = order.find((k, i) => Math.abs(G1_SPOTS[i] - s.lx) <= 30);
      return seen === want ? true : seen ? `That is the ${G1_ROOM[seen][0]}. Keep looking for the ${name}.` : `No light reaches the ${name} yet. Slide the light.`;
    },
    yes: `You found the ${name}! We can see it because light reaches it.`, bad: { lx: 110 }, good: { on: 1, lx: tx } });
};

/* near light, big shadow (the same sums as Shadow Play in the younger room) */
const g1ShadowTry = spot => {
  const T = shadowH(spot);
  return g1Try({ init: { lx: spot > 60 ? 24 : 100 },
    draw: s => { const H = shadowH(s.lx); return `<rect width="320" height="180" fill="#2b2f4a"/><rect y="150" width="320" height="30" fill="#4a4f6e"/>
      <path d="M${s.lx + 10} 146L290 ${g1N(150 - H)}V150Z" fill="#ffe98a" opacity=".3"/>${g1R(290, 8, 18, 142, "#e9e4d4", 2)}
      <rect x="292" y="${g1N(150 - H)}" width="14" height="${g1N(H)}" rx="5" fill="#3a3d55"/>
      <path d="M278 ${g1N(150 - T)}H312" stroke="#e8433f" stroke-width="4" stroke-dasharray="6 4"/><path d="M266 ${g1N(143 - T)}L278 ${g1N(150 - T)}L266 ${g1N(157 - T)}Z" fill="#e8433f" stroke="#2b2350" stroke-width="2"/>
      ${g1R(154, 130, 8, 20, "#91613c", 2)}${g1C(158, 122, 12, "#43b05c")}
      <g transform="translate(${s.lx - 34} 46)">${g1R(12, 86, 22, 16, "#e8433f", 5)}${g1P("M34 88L44 84V104L34 100Z", "#ffd21f")}</g>`; },
    slider: { key: "lx", min: 20, max: 104, label: "Move the light", color: "#ffd21f" },
    say: "Slide the light. Make the tree's shadow reach the red line.",
    check: s => { const H = shadowH(s.lx); return Math.abs(H - T) <= 4.6 ? true : H < T ? "The shadow is too small. Move the light closer to the tree." : "The shadow is too big. Move the light away from the tree."; },
    yes: s => s.lx > 62 ? "Yes! A close light makes a big shadow." : "Yes! A far light makes a small shadow.",
    bad: { lx: spot > 60 ? 30 : 96 }, good: { lx: spot } });
};
/* a mirror bounces light: it leaves at the same slant it came in */
const g1MirrorPic = (s, up) => {
  const a = s.tilt * 15 * Math.PI / 180, ex = 270 - Math.cos(2 * a) * 120, ey = 90 + Math.sin(2 * a) * 120, hit = s.tilt === (up ? -1 : 1);
  return `<rect width="320" height="180" fill="#2b2f4a"/><rect y="164" width="320" height="16" fill="#4a4f6e"/>
    ${hit ? `<circle cx="166" cy="${up ? 30 : 150}" r="24" fill="#ffe98a" opacity=".6"/>` : ""}
    <path d="M130 46H202" stroke="#91613c" stroke-width="6" stroke-linecap="round"/>${g1P("M166 32Q150 22 152 8Q164 14 166 32Q168 12 182 8Q182 24 166 32Z", "#43b05c")}${g1P("M157 32H175L172 44H160Z", "#ee8420")}
    ${g1C(166, 150, 13, "#2f7fe0")}<path d="M155 145Q166 153 177 145" fill="none" stroke="#fff" stroke-width="3"/>
    <path d="M62 90H270" stroke="#ffe98a" stroke-width="7" stroke-linecap="round" opacity=".85"/><path d="M270 ${s.tilt ? 90 : 97}L${g1N(s.tilt ? ex : 70)} ${g1N(s.tilt ? ey : 97)}" stroke="#ffe98a" stroke-width="7" stroke-linecap="round" opacity=".85"/>
    <path d="M${g1N(270 + 30 * Math.sin(a))} ${g1N(90 + 30 * Math.cos(a))}L${g1N(270 - 30 * Math.sin(a))} ${g1N(90 - 30 * Math.cos(a))}" stroke="#2b2350" stroke-width="13" stroke-linecap="round"/><path d="M${g1N(270 + 28 * Math.sin(a))} ${g1N(90 + 28 * Math.cos(a))}L${g1N(270 - 28 * Math.sin(a))} ${g1N(90 - 28 * Math.cos(a))}" stroke="#cfeefc" stroke-width="6" stroke-linecap="round"/>
    ${G1_TORCH}`;
};
const g1MirrorTry = up => {
  const thing = up ? "plant" : "ball";
  return g1Try({ init: { tilt: 0 }, draw: s => g1MirrorPic(s, up), instant: true,
    groups: [{ key: "tilt", opts: [[g1W("↖️", "Tilt up"), "Tilt the mirror up", -1], [g1W("⬅️", "Flat"), "Hold the mirror flat", 0], [g1W("↙️", "Tilt down"), "Tilt the mirror down", 1]] }],
    say: `Tilt the mirror. Bounce the light onto the ${thing}.`,
    check: s => s.tilt === (up ? -1 : 1) ? true : s.tilt ? `The light bounced the other way. Tilt the mirror toward the ${thing}.` : "The light bounced straight back. Tilt the mirror.",
    yes: `Yes! The mirror bounces the light onto the ${thing}.`, bad: { tilt: up ? 1 : -1 }, good: { tilt: up ? -1 : 1 } });
};
const g1LightRounds = lv => () => {
  if (lv === 1) return [...shuffle([...sample(g1Kind(2), 3), ...sample(g1Kind(0), 3)]).map(k => g1Shine(k, false)),
    g1Q(g1LightPic("rock", true), "Where is the shadow?", "Behind the rock, where light cannot go", ["In front of the rock", "Inside the flashlight"], "Yes! A shadow is the dark place behind a thing that blocks light.")];
  if (lv === 2) {
    const [a, b] = sample(Object.keys(G1_ROOM), 2);
    return [...shuffle([...sample(g1Kind(1), 2), pick(g1Kind(2)), pick(g1Kind(0))]).map(k => g1Shine(k, true)), g1DarkRoom(a), g1DarkRoom(b),
      g1Q(g1svg(g1RoomPic({ on: 0, lx: 160 }, Object.keys(G1_ROOM))), "The light is off. Why can't we see the ball?", "No light reaches it", ["The ball rolled away", "The ball is too small"], "Yes! We only see things when light reaches them.")];
  }
  const [s1, s2] = sample([30, 46, 78, 94], 2), ups = shuffle([true, false]);
  return [g1ShadowTry(s1), g1ShadowTry(s2), g1MirrorTry(ups[0]), g1MirrorTry(ups[1]),
    g1Q(g1svg(g1MirrorPic({ tilt: -1 }, true)), "What does a mirror do to light?", "It bounces the light a new way", ["It soaks up the light", "It lets the light go through"], "Yes! Light bounces off a smooth, shiny mirror."),
    g1Q(g1LightPic("book", true), "How can you make a shadow bigger?", "Move the light closer", ["Move the light far away", "Turn the light off"], "Yes! The closer the light, the bigger the shadow.")];
};
const G1_LIGHT_WHY = {
  1: ["Light goes through clear things like glass. Things like wood and rock block the light. Behind them is a dark place called a shadow.", "Hold a flashlight behind a clear cup, a sheet of paper and a book. Which ones let the light through?"],
  2: ["We can only see a thing when light reaches it. Some things let all the light through, some let a little through, and some let none.", "With a grown-up, sit in a dark room. Turn on a flashlight and point it at one thing at a time. What can you see?"],
  3: ["A shadow gets bigger when the light moves closer. A mirror is smooth and shiny, so light bounces off it and goes a new way.", "Hold a small mirror in a sunbeam and bounce a spot of light onto a wall. Never shine light into anyone's eyes."]
};

/* =====================================================================
   2. SOUND LAB
   ===================================================================== */
const g1Rice = hop => `<g class="${hop ? "g1hop g1hop" + hop : ""}">${[[120, 90], [136, 95], [150, 88], [164, 96], [176, 89], [190, 94], [204, 90], [143, 100], [182, 100]].map((p, i) => `<ellipse class="g1rice" cx="${p[0]}" cy="${p[1]}" rx="5" ry="3" fill="#fff" stroke="#2b2350" stroke-width="2" style="animation-delay:${i * 53 % 160}ms"/>`).join("")}</g>`;
const g1Drum = hop => g1P("M96 94V140Q160 164 224 140V94", "#e8433f") + '<path d="M96 100L112 146L128 104L144 152L160 106L176 152L192 104L208 146L224 100" fill="none" stroke="#ffd21f" stroke-width="3" stroke-linejoin="round"/>' + g1E(160, 94, 64, 15, "#fff3d6") + g1Rice(hop);
const g1DrumPic = s => `<rect width="320" height="180" fill="#dff3e4"/><rect y="150" width="320" height="30" fill="#c48f51"/>${g1Drum(s.hit === 2 ? 3 : s.hit)}
  <g class="${s.hit ? "g1stap" : ""}">${g1L("M262 30L214 70", "#e9bd84", 5)}${g1C(212, 72, 7, "#fff")}</g>`;
const g1DrumTry = loud => g1Try({ init: { hit: 0 }, draw: g1DrumPic, instant: true,
  groups: [{ key: "hit", opts: [[g1W("🪶", "Soft tap"), "Soft tap", 1], [g1W("💥", "Hard tap"), "Hard tap", 2]] }],
  act: s => tone(150, 0, .4, "triangle", s.hit === 2 ? .5 : .07),
  say: loud ? "Tap the drum. Make the rice jump high." : "Now make a soft sound on the drum.",
  check: s => (s.hit === 2) === loud ? true : loud ? "That was a soft sound. The rice jumped only a little. Try a hard tap." : "That was a loud sound! Try a soft tap.",
  yes: loud ? "Yes! A hard tap makes a loud sound. The drum skin shakes a lot, so the rice jumps high." : "Yes! A soft tap makes a soft sound. The drum skin shakes only a little.",
  bad: { hit: loud ? 1 : 2 }, good: { hit: loud ? 2 : 1 } });
const g1StringTry = () => g1Try({ init: { hit: 0 }, instant: true,
  draw: s => `<rect width="320" height="180" fill="#dff3e4"/>${g1R(30, 104, 260, 50, "#c48f51", 10)}${g1C(160, 129, 16, "#2b2350", 0)}${g1P("M52 84L44 104H60Z", "#91613c")}${g1P("M268 84L260 104H276Z", "#91613c")}
    ${s.hit ? `<ellipse class="g1vib" cx="160" cy="84" rx="104" ry="${s.hit === 2 ? 20 : 6}" fill="#ffd21f" opacity=".5"/>` : ""}<g class="${s.hit ? "g1jig" + s.hit : ""}">${g1L("M52 84H268", "#fff", 3)}</g>`,
  groups: [{ key: "hit", opts: [[g1W("🪶", "Soft pluck"), "Soft pluck", 1], [g1W("💥", "Hard pluck"), "Hard pluck", 2]] }],
  act: s => tone(330, 0, .8, "triangle", s.hit === 2 ? .45 : .06),
  say: "Pluck the string. Make a loud sound.",
  check: s => s.hit === 2 ? true : "That was soft. The string shook only a little. Try a hard pluck.",
  yes: "Yes! A hard pluck makes the string shake a lot. Big shakes make loud sounds.", bad: { hit: 1 }, good: { hit: 2 } });
const G1_LOUD = [["🚒", "a fire truck siren", 0], ["🦁", "a lion roaring", 0], ["🥁", "a big drum", 0], ["🚂", "a train horn", 0], ["🐓", "a rooster crowing", 0],
  ["🐈", "a cat purring", 1], ["🍃", "a leaf falling", 1], ["🐁", "a mouse walking", 1], ["💧", "one drop of water", 1], ["🦋", "a butterfly flying", 1]];
const G1_HIGH = [["🐦", "a little bird singing", 0], ["🐁", "a mouse squeaking", 0], ["🐱", "a kitten mewing", 0], ["🐥", "a chick peeping", 0],
  ["🐄", "a cow mooing", 1], ["🚚", "a big truck engine", 1], ["🦁", "a lion roaring", 1], ["🚢", "a big ship horn", 1]];
const g1SoundSort = (list, bins, words) => [...sample(list.filter(x => !x[2]), 2), ...sample(list.filter(x => x[2]), 2)].sort(() => Math.random() - .5)
  .map(it => g1Sort(g1Card(it[0], it[1]), `Think of ${it[1]}. Is it ${words[0]} or ${words[1]}?`, bins, it[2], `Yes! ${g1Cap(it[1])} makes a ${words[it[2]]} sound.`, "Try the other one."));
/* four strings or four pipes: short ones sound high, long ones sound low */
const G1_BARCOL = [["red", "#e8433f"], ["blue", "#2f7fe0"], ["green", "#43b05c"], ["orange", "#ff8c32"]];
const g1BarsTry = (pipe, high) => {
  const lens = sample([40, 52, 64, 76, 88, 100], 4), goal = high ? Math.min(...lens) : Math.max(...lens), what = pipe ? "pipe" : "string";
  return g1Try({ init: { pick: -1 },
    draw: s => `<rect width="320" height="180" fill="#dff3e4"/>${lens.map((len, i) => { const x = 70 + i * 60, on = s.pick === i ? ` class="g1tw" style="animation-duration:${len * 2}ms"` : "";
      return pipe ? `<g${on}>${g1R(x - 15, 22, 30, len * 1.35, G1_BARCOL[i][1], 6)}<ellipse cx="${x}" cy="24" rx="11" ry="4" fill="#2b2350"/></g>` : `<g${on}>${g1L(`M${x} 24V${g1N(24 + len * 1.35)}`, G1_BARCOL[i][1], 4)}${g1C(x, g1N(24 + len * 1.35), 7, "#8d919c")}</g>`; }).join("")}
      ${pipe ? "" : g1R(34, 10, 252, 16, "#91613c", 6)}`,
    groups: [{ key: "pick", opts: G1_BARCOL.map((c, i) => [`<span class="g1dot" style="background:${c[1]}"></span>`, `The ${c[0]} ${what}`, i]) }],
    act: s => tone(30000 / lens[s.pick], 0, .7, pipe ? "sine" : "triangle", .28),
    say: `Tap each color to ${pipe ? "blow a pipe" : "pluck a string"}. Pick the ${high ? "highest" : "lowest"} sound. Then press Check.`,
    check: s => s.pick < 0 ? `Tap a color to ${pipe ? "blow a pipe" : "pluck a string"} first.` : lens[s.pick] === goal ? true : high ? `Listen again. A short ${what} sounds high.` : `Listen again. A long ${what} sounds low.`,
    yes: high ? `Yes! The shortest ${what} makes the highest sound.` : `Yes! The longest ${what} makes the lowest sound.`,
    bad: { pick: lens.findIndex(l => l !== goal) }, good: { pick: lens.indexOf(goal) } });
};
/* two cups and a string */
const g1CupPic = s => {
  const mode = !s.run ? "" : !s.tight ? "loose" : s.clip ? "clip" : "full";
  return `<rect width="320" height="180" fill="#dff3e4"/>${g1L(s.tight ? "M63 90H257" : "M63 90Q160 158 257 90", "#fff", 3)}
    ${g1P("M30 70H66L60 110H36Z", "#f77fb0")}${g1P("M254 70H290L284 110H260Z", "#22b0a8")}
    ${s.clip ? g1R(153, 70, 14, 36, "#ffd21f", 4) + '<path d="M160 76V100" stroke="#2b2350" stroke-width="2.5"/>' : ""}
    ${mode ? `<path class="g1say" d="M22 74Q10 90 22 106M12 66Q-6 90 12 114" fill="none" stroke="#2b2350" stroke-width="3.5" stroke-linecap="round"/><circle class="g1pulse ${mode}" cx="63" cy="90" r="8" fill="#ffd21f" stroke="#2b2350" stroke-width="3"/>` : ""}
    ${mode === "full" ? '<path class="g1hear" d="M298 74Q310 90 298 106M308 66Q326 90 308 114" fill="none" stroke="#2b2350" stroke-width="3.5" stroke-linecap="round"/>' : ""}`;
};
const g1CupGo = { icon: "👆", label: "Tap the cup", ms: () => 1800, fx: () => tone(520, 0, .25, "triangle", .3) };
const g1RadioPic = s => `<rect width="320" height="180" fill="#dff3e4"/><rect y="150" width="320" height="30" fill="#c48f51"/><g transform="translate(64 0)">${g1Drum(s.run ? s.vol : 0)}</g>
  ${g1R(14, 84, 86, 64, "#2f7fe0", 10)}${g1C(44, 116, 20, "#2b2f4a")}${g1C(44, 116, 8, "#8d919c", 2.5)}${g1R(72, 96, 18, 8, "#ffd21f", 3, 2.5)}${g1R(72, 112, 18, 8, "#fff", 3, 2.5)}${g1L("M30 84L22 58", "#8d919c", 3)}
  ${s.run ? range(1, s.vol).map(k => `<path class="g1wave" d="M${104 + k * 12} ${104 - k * 8}Q${116 + k * 12} 116 ${104 + k * 12} ${128 + k * 8}" fill="none" stroke="#2b2350" stroke-width="3.5" stroke-linecap="round" style="animation-delay:${k * 120}ms"/>`).join("") : ""}`;
const g1SoundRounds = lv => () => {
  if (lv === 1) return [g1DrumTry(true), g1DrumTry(false), g1StringTry(), ...g1SoundSort(G1_LOUD, [["🔊", "Loud"], ["🔈", "Soft"]], ["loud", "soft"])];
  if (lv === 2) return [g1BarsTry(false, true), g1BarsTry(false, false), g1BarsTry(true, false), g1BarsTry(true, true),
    ...g1SoundSort(G1_HIGH, [["⬆️", "High"], ["⬇️", "Low"]], ["high", "low"]).slice(0, 3)];
  return [
    g1Try({ init: { tight: 0, clip: 0 }, draw: g1CupPic, go: g1CupGo,
      groups: [{ key: "tight", opts: [[g1W("〰️", "Loose string"), "Loose string", 0], [g1W("➖", "Tight string"), "Tight string", 1]] }],
      say: "Send a sound down the string to the far cup. Then tap the cup.",
      check: s => s.tight ? true : "The string is loose. The shake fades away. Pull it tight.",
      yes: "Yes! The tight string shakes and carries the sound to the far cup.", bad: {}, good: { tight: 1 } }),
    g1Try({ init: { tight: 1, clip: 0 }, draw: g1CupPic, go: g1CupGo,
      groups: [{ key: "clip", opts: [[g1W("➖", "No clip"), "No clip", 0], [g1W("📎", "Clip on"), "Clip on the string", 1]] }],
      say: "Now stop the sound before it gets to the far cup.",
      check: s => s.clip ? true : "The sound went all the way. Put the clip on the string.",
      yes: "Yes! The clip stops the string from shaking, so the sound stops too.", bad: {}, good: { clip: 1 } }),
    g1Q(g1svg(g1CupPic({ tight: 1, run: 0 })), "What carries the sound from cup to cup?", "The shaking string", ["The wind", "The color of the cups"], "Yes! Sound travels along the string as a tiny, fast shake."),
    g1Try({ init: { vol: 1 }, draw: g1RadioPic,
      go: { icon: "▶️", label: "Play", ms: () => 1900, fx: s => [392, 494, 587, 494].forEach((n, i) => tone(n, i * .22, .2, "triangle", [.05, .16, .45][s.vol - 1])) },
      groups: [{ key: "vol", opts: [[g1W("🔈", "Soft"), "Soft music", 1], [g1W("🔉", "Medium"), "Medium music", 2], [g1W("🔊", "Loud"), "Loud music", 3]] }],
      say: "Do not touch the drum! Use the music to make the rice jump high.",
      check: s => s.vol === 3 ? true : "The rice jumps only a little. Make the music louder.",
      yes: "Yes! Loud sound shakes the air. The air shakes the drum skin, and the rice jumps.", bad: {}, good: { vol: 3 } }),
    g1Q(g1svg(g1RadioPic({ vol: 1, run: 0 })), "The music stops. What does the rice do?", "It stays still", ["It jumps higher", "It rolls away"], "Yes! No sound, no shake. The rice stays still."),
    g1Q(g1Card("🔔", "a bell"), "A bell rings. You touch it and the sound stops. Why?", "Your hand stops the shake", ["Your hand is warm", "The bell gets tired"], "Yes! When the shaking stops, the sound stops.")];
};
const G1_SOUND_WHY = {
  1: ["Sound comes from things that shake. A big shake makes a loud sound. A small shake makes a soft sound.", "Put a few grains of rice on a pot lid. Tap the lid softly, then harder, and watch the rice."],
  2: ["A short string shakes fast and sounds high. A long string shakes slowly and sounds low. Pipes work the same way: short is high, long is low.", "Stretch rubber bands of different sizes around an empty box and pluck them. Which sounds highest?"],
  3: ["Sound travels. A shake moves along a string or through the air. When it gets there, it makes other things shake too.", "Make a string phone with two paper cups and a long string. Pull it tight and talk into one cup."]
};

/* =====================================================================
   3. PUSHES AND PULLS
   ===================================================================== */
const G1_GROUND = [["road", "#8d919c", 3], ["grass", "#7cc55c", 2], ["sand", "#e3c27a", 1]];
const g1GroundArt = g => `<rect y="126" width="320" height="54" fill="${G1_GROUND[g][1]}"/><path d="M0 126H320" stroke="#2b2350" stroke-width="3"/>` +
  (g === 1 ? range(0, 15).map(i => `<path d="M${10 + i * 20} 126l-4 -9m4 9l1 -11m-1 11l5 -8" stroke="#3f8f3a" stroke-width="2.5" stroke-linecap="round"/>`).join("")
    : g === 2 ? range(0, 30).map(i => `<circle cx="${6 + i * 10.4}" cy="${132 + i * 7 % 9}" r="1.8" fill="#b98a4e"/>`).join("") : "");
const g1Wagon = g1R(-20, 98, 40, 18, "#e8433f", 5) + g1C(-11, 120, 6.5, "#3a3d46", 2.5) + g1C(11, 120, 6.5, "#3a3d46", 2.5);
const g1CartX = d => 58 + d * 27;
const g1CartPic = (s, T, d) => `<rect width="320" height="180" fill="#cfeefc"/>${g1GroundArt(s.ground || 0)}
  ${range(1, 9).map(n => `<path d="M${g1CartX(n)} 126v10" stroke="#2b2350" stroke-width="3"/>${g1T(g1CartX(n), 160, n, 17, s.ground === 0 || s.ground === undefined ? "#fff" : "#2b2350")}`).join("")}
  <path d="M${g1CartX(T)} 126V78" stroke="#2b2350" stroke-width="4" stroke-linecap="round"/>${g1P(`M${g1CartX(T)} 78L${g1CartX(T) + 22} 87L${g1CartX(T)} 96Z`, "#e8433f")}
  <g transform="translate(58 0)">${range(1, s.push).map(k => g1P(`M-54 ${90 + k * 8}h${8 + s.push * 4}l-5 -5m5 5l-5 5`, "none", 3.5)).join("")}<g${s.run ? ` class="g1roll" style="--x:${d * 27}px;--t:${g1N(.3 + d * .16)}s"` : ""}>${g1Wagon}</g></g>`;
const g1PushOpts = [[g1W("🪶", "Gentle"), "Gentle push", 1], [g1W("👉", "Medium"), "Medium push", 2], [g1W("💥", "Hard"), "Hard push", 3]];
const g1CartTry = (T, rough) => {
  const dist = s => s.push * (rough ? G1_GROUND[s.ground][2] : 2);
  const init = rough ? (T === 6 ? { push: 1, ground: 0 } : { push: 2, ground: 0 }) : { push: T === 2 ? 3 : 1, ground: 0 };
  const good = rough ? [1, 2, 3].flatMap(p => [0, 1, 2].map(g => ({ push: p, ground: g }))).find(x => dist(x) === T) : { push: T / 2 };
  return g1Try({ init, draw: s => g1CartPic(s, T, dist(s)), go: { icon: "▶️", label: "Push", ms: s => 900 + dist(s) * 160 },
    groups: [{ key: "push", opts: g1PushOpts }, ...(rough ? [{ key: "ground", opts: G1_GROUND.map((g, i) => [`<span class="g1dot sq" style="background:${g[1]}"></span><span class="g1w">${g1Cap(g[0])}</span>`, g1Cap(g[0]), i]) }] : [])],
    say: rough ? `Stop the cart at the flag, ${T} ${T === 1 ? "step" : "steps"} away. Pick a push and a ground.` : `Stop the cart at the flag, ${T} steps away. Pick a push.`,
    check: s => { const d = dist(s); return d === T ? true : d > T ? (rough ? "Too far! Try a softer push or rougher ground." : "Too far! Try a softer push.") : rough ? "Not far enough. Try a harder push or smoother ground." : "Not far enough. Try a harder push."; },
    yes: `It stopped at the flag! ${T} ${T === 1 ? "step" : "steps"}.`, bad: {}, good });
};
/* a tractor pushes the cart away or pulls it along */
const g1Tractor = g1R(-24, 98, 34, 20, "#43b05c", 5) + g1R(-22, 80, 18, 20, "#bfe7fb", 4) + g1R(6, 90, 5, 10, "#3a3d46", 2, 2) + g1C(-12, 118, 11, "#3a3d46") + g1C(-12, 118, 4, "#c3c8d1", 2) + g1C(12, 121, 7, "#3a3d46", 2.5);
const g1TowPic = (s, side) => {
  const dir = s.act ? (s.act === 1 ? -side : side) : 0;
  return `<rect width="320" height="180" fill="#cfeefc"/>${g1GroundArt(1)}
    ${g1R(8, 86, 46, 40, "#e8433f", 3)}${g1P("M4 88L31 64L58 88Z", "#c0392b")}${g1R(22, 102, 18, 24, "#fff", 2, 2.5)}<path d="M22 102L40 126M40 102L22 126" stroke="#2b2350" stroke-width="2"/>
    ${g1R(286, 96, 10, 30, "#91613c", 3)}${g1C(291, 78, 24, "#43b05c")}${g1C(282, 72, 4, "#e8433f", 2)}${g1C(298, 84, 4, "#e8433f", 2)}${g1C(294, 66, 4, "#e8433f", 2)}
    <g transform="translate(160 0)"><g${s.run ? ` class="g1roll" style="--x:${dir * 72}px;--t:1.2s"` : ""}><path d="M0 108H${side * 48}" stroke="#2b2350" stroke-width="4"/><g transform="translate(${side * 52} 0)${side > 0 ? " scale(-1 1)" : ""}">${g1Tractor}</g>${g1Wagon}</g></g>`;
};
const g1TowTry = (side, target) => {
  const place = d => d < 0 ? "barn" : "apple tree", need = target === -side ? 1 : 2;
  return g1Try({ init: { act: 0 }, draw: s => g1TowPic(s, side), instant: true, resetAll: true, go: { ms: () => 1700 },
    groups: [{ key: "act", opts: [[g1W("", "Push"), "Push", 1], [g1W("", "Pull"), "Pull", 2]] }],
    say: `Take the cart to the ${place(target)}. Should the tractor push or pull?`,
    check: s => s.act === need ? true : `The cart went to the ${place(-target)}. Try the other one.`,
    yes: need === 1 ? "Yes! A push moves the cart away from the tractor." : "Yes! A pull moves the cart toward the tractor. The cart follows it.",
    bad: { act: 3 - need }, good: { act: need } });
};
const G1_PUSHPULL = [["⚽", "You kick a ball.", 0], ["🚜", "A bulldozer moves dirt out of its way.", 0], ["🛒", "You roll a shopping cart in front of you.", 0], ["🔔", "You press a doorbell.", 0],
  ["🚂", "An engine at the front moves the train cars.", 1], ["🪁", "You tug on a kite string.", 1], ["🐕", "A dog tugs on a rope toy.", 1], ["🧦", "You tug your socks on.", 1]];
const g1PushRounds = lv => () => {
  const still = `<rect width="320" height="180" fill="#cfeefc"/>${g1GroundArt(0)}<g transform="translate(160 0)">${g1Wagon}</g>`;
  if (lv === 1) return [...shuffle([[-1, -1], [-1, 1], [1, -1], [1, 1]]).map(x => g1TowTry(x[0], x[1])),
    ...[...sample(G1_PUSHPULL.filter(x => !x[2]), 2), ...sample(G1_PUSHPULL.filter(x => x[2]), 1)].sort(() => Math.random() - .5)
      .map(it => g1Sort(g1Card(it[0]), `${it[1]} Is that a push or a pull?`, ["Push", "Pull"], it[2], it[2] ? "Yes! That is a pull." : "Yes! That is a push.", "Try the other one. A push moves a thing away. A pull brings it closer."))];
  if (lv === 2) return [...shuffle([2, 4, 6]).map(T => g1CartTry(T, false)),
    g1Q(g1svg(still), "You want the cart to roll far. What kind of push does it need?", "A hard push", ["A gentle push", "No push"], "Yes! A harder push makes the cart go faster and farther."),
    g1Q(g1svg(still), "The cart sits still. What will make it start to move?", "A push or a pull", ["Waiting", "Looking at it"], "Yes! A thing does not start to move by itself. It takes a push or a pull.")];
  return [...sample([1, 2, 3, 4, 6, 9], 4).map(T => g1CartTry(T, true)),
    g1Q(g1svg(still), "You give the same push each time. Where does the cart roll farthest?", "On the smooth road", ["On the grass", "On the sand"], "Yes! Smooth ground rubs less, so the cart rolls farther."),
    g1Q(g1svg(still), "The cart is rolling. What can make it stop?", "A push the other way", ["A push from behind", "Nothing can stop it"], "Yes! A push or a pull can speed a thing up, slow it down, stop it or turn it.")];
};
const G1_PUSH_WHY = {
  1: ["A push moves a thing away from you. A pull moves it toward you. Nothing starts to move until something pushes it or pulls it.", "Find three things at home that you push and three things that you pull. A door can be both!"],
  2: ["A bigger push makes a thing go faster and farther. A small push moves it only a little.", "Roll a ball on the floor with a gentle push, then a harder push. Mark where it stops each time."],
  3: ["Rough ground like sand and grass rubs on the wheels and slows the cart. A smooth road rubs less. That rubbing is called friction.", "Give a toy car the same push on a smooth floor, a rug and a towel. Where does it roll farthest?"]
};

/* =====================================================================
   4. SUN, MOON AND STARS
   ===================================================================== */
const G1_STARS = [[30, 24], [62, 52], [96, 18], [128, 46], [150, 14], [188, 34], [214, 60], [236, 16], [262, 44], [296, 26], [282, 72], [44, 82], [110, 76], [200, 86]];
const g1Arc = h => [g1N(160 - 130 * Math.cos(h / 12 * Math.PI)), g1N(140 - 112 * Math.sin(h / 12 * Math.PI))];
const g1DayName = t => { const h = t % 24; return h < 6 || h > 18 ? "Night" : h <= 10 ? "Morning" : h <= 13 ? "Noon" : h <= 16 ? "Afternoon" : "Evening"; };
function g1SkyPic(s, o = {}) {
  const t = s.t, h = t % 24, day = h >= 6 && h <= 18, up = Math.sin((h - 6) / 12 * Math.PI), off = Math.cos((h - 6) / 12 * Math.PI) * 118;
  const [sx, sy] = g1Arc(h - 6), moonUp = o.moon && t > 18 && t < 30, [mx, my] = moonUp ? g1Arc(t - 18) : [238, 40];
  return `<rect width="320" height="180" fill="${day ? (up < .3 ? "#ffcf9c" : "#8fd0f7") : "#1d2452"}"/>
    ${day ? g1Sun(sx, sy, 15) : G1_STARS.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="${i % 3 ? 1.8 : 2.6}" fill="#fff6c9"/>`).join("") + (o.moon && !moonUp ? "" : g1C(mx, my, 15, "#f4f1de") + `<circle cx="${mx - 5}" cy="${my - 4}" r="3.5" fill="#d9d5bd"/><circle cx="${mx + 5}" cy="${my + 5}" r="2.5" fill="#d9d5bd"/>`)}
    <rect y="140" width="320" height="40" fill="${day ? "#7cc55c" : "#35604a"}"/><path d="M0 140H320" stroke="#2b2350" stroke-width="3"/>
    ${day ? `<ellipse cx="${g1N(160 + off / 2)}" cy="147" rx="${g1N(Math.abs(off) / 2 + 13)}" ry="7" fill="#2b2350" opacity=".4"/>` : ""}
    ${g1R(154, 108, 12, 36, "#91613c", 3)}${g1C(160, 94, 24, day ? "#43b05c" : "#2c6b45")}
    ${o.marks ? g1P("M40 150Q42 132 58 132Q74 134 74 150Z", "#9aa0a8") + `<path d="M264 152V136" stroke="#2f8a43" stroke-width="4" stroke-linecap="round"/>` + [0, 72, 144, 216, 288].map(a => `<circle cx="${g1N(264 + 7 * Math.cos(a * Math.PI / 180))}" cy="${g1N(131 + 7 * Math.sin(a * Math.PI / 180))}" r="5" fill="#f77fb0" stroke="#2b2350" stroke-width="2"/>`).join("") + g1C(264, 131, 4, "#ffd21f", 2) : ""}
    ${o.ew ? g1R(4, 156, 50, 20, "#fff", 8, 2.5) + g1T(29, 171, "East", 14) + g1R(266, 156, 50, 20, "#fff", 8, 2.5) + g1T(291, 171, "West", 14) : ""}
    ${g1R(6, 6, 96, 24, "#fff", 10, 2.5)}${g1T(54, 24, g1DayName(t), 15)}`;
}
const g1SkyTry = (o, say, t0, ok, hint, yes, good, bad) => g1Try({ init: { t: t0 }, draw: s => g1SkyPic(s, o), slider: { key: "t", min: o.moon ? 5 : 4, max: o.moon ? 32 : 22, label: "Move the sun", color: "#ffd21f" },
  say, check: s => ok(s.t) ? true : hint(s.t), yes, good: { t: good }, bad: { t: bad } });
const g1IsNight = t => t % 24 < 6 || t % 24 > 18;
const g1Off = t => Math.cos((t % 24 - 6) / 12 * Math.PI) * 118;
const g1SunRounds = lv => () => {
  const sky = (t, o) => g1svg(g1SkyPic({ t }, o));
  if (lv === 1) return [
    g1SkyTry({}, "It is night. Slide the sun up to make it morning.", 4, t => t >= 6 && t <= 10, t => t < 6 ? "It is still night. Slide the sun up." : "That is too late in the day. Morning is when the sun has just come up.", "Good morning! The sun comes up and the sky gets light.", 7, 15),
    g1SkyTry({}, "Now make it noon. Put the sun at the top of the sky.", 7, t => t >= 11 && t <= 13, () => "Not yet. At noon the sun is at the very top.", "Yes! At noon the sun is at its highest.", 12, 9),
    g1SkyTry({}, "Now make it night.", 12, g1IsNight, () => "The sun is still up. Slide it all the way down.", "Yes! The sun has gone down. The sky is dark and we can see stars.", 21, 16),
    g1Q(sky(21), "What can we see in the sky tonight?", "Stars and the moon", ["The sun", "A blue sky"], "Yes! At night we can see stars. We often see the moon too."),
    g1Q(sky(12), "What gives us light in the day?", "The sun", ["The stars", "The tree"], "Yes! The sun lights up the day."),
    g1Q(sky(17), "The sun goes down. What comes next?", "Night", ["Morning", "Noon"], "Yes! When the sun goes down, night begins.")];
  const m = { marks: true };
  if (lv === 2) return [
    g1SkyTry(m, "Slide the sun. Make the tree's shadow very long.", 12, t => !g1IsNight(t) && Math.abs(g1Off(t)) >= 80, t => g1IsNight(t) ? "There is no sun now, so there is no shadow. Bring the sun up." : "The shadow is still short. Move the sun low in the sky.", "Yes! When the sun is low, shadows are long.", 7, 11),
    g1SkyTry(m, "Now make the shadow as short as you can.", 7, t => t >= 11 && t <= 13, t => g1IsNight(t) ? "There is no sun now, so there is no shadow. Bring the sun up." : "The shadow can get shorter. Move the sun to the top of the sky.", "Yes! At noon the sun is high, so the shadow is short.", 12, 8),
    ...shuffle([["flower", 1], ["rock", -1]]).map(([name, dir]) => g1SkyTry(m, `Make the shadow point at the ${name}.`, 12, t => !g1IsNight(t) && g1Off(t) * dir >= 40, t => g1IsNight(t) ? "There is no sun now, so there is no shadow. Bring the sun up." : "A shadow points away from the sun. Move the sun to the other side.", `Yes! The sun is on one side, and the shadow points the other way, at the ${name}.`, dir > 0 ? 8 : 16, dir > 0 ? 16 : 8)),
    g1Q(sky(8, m), "The sun is on your left. Where is your shadow?", "On my right", ["On my left", "Under my feet"], "Yes! A shadow always points away from the sun."),
    g1Q(sky(17, m), "When are shadows longest?", "Early morning and late in the day", ["At noon", "At night"], "Yes! Shadows are long when the sun is low in the sky.")];
  const e = { ew: true, moon: true };
  return [
    g1SkyTry(e, "Slide to sunset. Where does the sun go down?", 8, t => t >= 17 && t <= 18, t => t < 17 ? "The sun is still high. Slide until it is just going down." : "Too far. It is night now. Slide back to when the sun is just going down.", "Yes! The sun sets in the west. It does that every day.", 18, 13),
    g1SkyTry(e, "Now keep going. Make the moon rise.", 18, t => t >= 19 && t <= 23, t => t < 19 ? "The moon is not up yet. Keep sliding." : "Too far. Slide back to when the moon is just coming up.", "Yes! Tonight the moon comes up in the east. The moon rises and sets, like the sun.", 20, 27),
    g1SkyTry(e, "Slide through the night to the next sunrise.", 21, t => t >= 30, () => "Keep sliding through the night until the sun comes up again.", "A new day! The sun rises in the east again, just like yesterday.", 31, 25),
    g1Q(sky(31, e), "Where will the sun rise tomorrow?", "In the east, the same as today", ["In the west", "Straight overhead"], "Yes! The sun rises in the east every day. It is a pattern."),
    g1Q(sky(12, e), "Where are the stars in the daytime?", "Still there, but the sun is too bright", ["They are all gone", "They are behind the tree"], "Yes! The stars are always there. The bright sun hides them in the day."),
    g1Q(sky(10, e), "The sun is a star. Why does it look so big and bright?", "It is much closer to us", ["It is the only star", "It is the newest star"], "Yes! The sun is the star closest to us. Other stars are very, very far away.")];
};
const G1_SUN_WHY = {
  1: ["The sun gives us light in the day. When the sun goes down it is night, and we can see stars. We often see the moon at night too.", "Look out of a window in the morning and again at bedtime. Draw what you see in the sky each time. Never look right at the sun."],
  2: ["A shadow points away from the sun. When the sun is low, shadows are long. At noon the sun is high, so shadows are short.", "On a sunny day, stand in the same spot in the morning, at noon and late in the day. Ask a grown-up to draw around your shadow with chalk."],
  3: ["Every day the sun rises in the east, crosses the sky and sets in the west. The moon rises and sets too. Stars are always there, but the bright sun hides them in the day.", "Watch where the sun sets from your home for a few evenings. Is it on the same side each time? Never look right at the sun."]
};

/* =====================================================================
   5. PARTS AND JOBS
   Each part: [tap box, name, what it does, question, a "which part helps" problem, the answer]
   ===================================================================== */
const G1_PLANT = { art: `<rect width="320" height="124" fill="#cfeefc"/>${g1Sun(40, 36, 13)}<rect y="124" width="320" height="56" fill="#a9744a"/><path d="M0 124H320" stroke="#2b2350" stroke-width="3"/>
  ${g1L("M160 124V150M160 130L138 152L122 158M160 130L182 152L198 160M160 142L146 168M160 142L176 170", "#f1e2bd", 3)}${g1L("M160 124V52", "#3fae58", 6)}${g1L("M160 114Q178 104 190 104", "#3fae58", 3)}
  ${g1P("M160 100Q130 74 106 90Q130 114 160 100Z", "#43b05c")}${g1P("M160 84Q190 60 212 76Q190 98 160 84Z", "#43b05c")}<path d="M150 98Q130 90 116 91M170 82Q190 76 204 77" fill="none" stroke="#2f8a43" stroke-width="2.5" stroke-linecap="round"/>
  ${g1C(192, 112, 11, "#e8433f")}${g1P("M186 103L192 106L198 103", "none", 3)}
  ${[0, 60, 120, 180, 240, 300].map(a => g1C(g1N(160 + 14 * Math.cos(a * Math.PI / 180)), g1N(38 + 14 * Math.sin(a * Math.PI / 180)), 9.5, "#f77fb0", 2.5)).join("")}${g1C(160, 38, 9, "#ffd21f", 2.5)}`,
  zones: {
    leaf: [[104, 60, 110, 46], "the leaves", "Leaves catch sunlight. They use it to make food for the plant.", "Which part makes food from sunlight?", "The sun is out. Which part catches the light to make food?", "Yes! The leaves make food from sunlight."],
    stem: [[142, 54, 36, 68], "the stem", "The stem holds the plant up. It carries water up to the leaves.", "Which part holds the plant up?", "The wind blows. Which part holds the plant up?", "Yes! The stem holds the plant up."],
    roots: [[112, 126, 96, 50], "the roots", "Roots hold the plant in the ground. They take in water.", "Which part takes in water from the ground?", "The soil is wet. Which part takes the water in?", "Yes! The roots take in water."],
    fruit: [[178, 97, 30, 28], "the fruit", "The fruit keeps the seeds safe inside.", "Which part has seeds inside?", "The plant has made seeds. Which part keeps them safe?", "Yes! The fruit has the seeds inside."],
    flower: [[134, 12, 52, 50], "the flower", "The flower makes seeds. Its bright color brings bees.", "Which part brings the bees?", "A bee flies by. Which part brings it to the plant?", "Yes! The bright flower brings the bees."] } };
const G1_BIRD = { art: `<rect width="320" height="180" fill="#cfeefc"/>${g1L("M10 152Q160 138 310 152", "#91613c", 8)}${g1P("M262 148Q280 132 296 138Q286 152 262 148Z", "#43b05c")}
  <path d="M150 128V144M172 128V144" stroke="#2b2350" stroke-width="7" stroke-linecap="round"/><path d="M150 128V144M172 128V144" stroke="#ff8c32" stroke-width="3.5" stroke-linecap="round"/>${g1L("M140 146H160M162 146H182", "#ff8c32", 3)}
  ${g1P("M100 102L56 122L66 96L96 88Z", "#2f7fe0")}${g1E(150, 96, 54, 36, "#4aa3ec")}<ellipse cx="174" cy="108" rx="26" ry="20" fill="#ffd9a0"/>${g1C(206, 62, 25, "#4aa3ec")}
  ${g1P("M228 54L256 63L228 72Z", "#ff8c32")}${g1C(213, 56, 6, "#fff", 2.5)}<circle cx="214" cy="56" r="2.6" fill="#2b2350"/>${g1P("M110 84Q150 62 180 92Q150 120 110 104Z", "#2f7fe0")}<path d="M126 92Q146 84 162 94" fill="none" stroke="#2b2350" stroke-width="2.5" stroke-linecap="round"/>`,
  zones: {
    wings: [[106, 66, 78, 40], "a wing", "Wings lift the bird so it can fly.", "Which part lifts the bird into the air?", "A cat is near. Which part helps the bird fly away?", "Yes! Wings lift the bird so it can fly."],
    feathers: [[150, 106, 56, 22], "the feathers", "Feathers keep the bird warm and dry.", "Which part keeps the bird warm and dry?", "It starts to rain. What keeps the bird dry?", "Yes! Feathers keep the bird warm and dry."],
    feet: [[134, 128, 54, 26], "the feet", "Its feet grip the branch so it does not fall.", "Which part holds on to the branch?", "The branch sways. Which part holds on tight?", "Yes! Its feet grip the branch."],
    tail: [[52, 84, 50, 42], "the tail", "The tail helps the bird steer in the air.", "Which part helps the bird steer?", "The bird wants to turn in the air. Which part helps it steer?", "Yes! The tail helps the bird steer."],
    beak: [[226, 46, 36, 34], "the beak", "A bird uses its beak to pick up food.", "Which part picks up food?", "The bird sees a seed. Which part picks it up?", "Yes! The beak picks up food."] } };
const G1_RABBIT = { art: `<rect width="320" height="150" fill="#cfeefc"/><rect y="150" width="320" height="30" fill="#7cc55c"/><path d="M0 150H320" stroke="#2b2350" stroke-width="3"/>
  ${g1C(84, 112, 12, "#fff")}${g1E(140, 114, 56, 36, "#c9a27a")}${g1E(112, 138, 32, 13, "#b98d62")}${g1R(176, 122, 13, 30, "#c9a27a", 6)}
  ${g1P("M192 66Q180 22 196 14Q208 30 205 62Z", "#c9a27a")}${g1P("M211 62Q214 18 230 18Q236 42 222 68Z", "#c9a27a")}<path d="M196 28Q194 44 198 58M224 30Q226 46 218 60" fill="none" stroke="#f4a9bd" stroke-width="4" stroke-linecap="round"/>
  ${g1C(206, 86, 26, "#c9a27a")}<circle cx="214" cy="80" r="4.5" fill="#2b2350"/>${g1P("M228 88H236L232 94Z", "#f77fb0", 2)}<path d="M232 96L246 92M232 98L246 102" stroke="#2b2350" stroke-width="2" stroke-linecap="round"/>`,
  zones: {
    fur: [[108, 84, 68, 34], "the fur", "Thick fur keeps the rabbit warm.", "What keeps the rabbit warm?", "It is a cold night. What keeps the rabbit warm?", "Yes! Thick fur keeps the rabbit warm."],
    legs: [[78, 120, 72, 34], "a back leg", "Strong back legs help the rabbit hop away fast.", "Which part helps it hop fast?", "The rabbit must get away. Which part helps it hop fast?", "Yes! Strong back legs help it hop away fast."],
    ears: [[182, 8, 56, 54], "the ears", "Long ears hear danger from far away.", "Which part hears danger?", "A fox is coming. Which part hears it first?", "Yes! Long ears hear danger from far away."],
    nose: [[220, 76, 32, 30], "the nose", "The nose smells food.", "Which part smells food?", "Fresh clover grows near. Which part smells it?", "Yes! The rabbit's nose smells food."] } };
const g1PartFind = (who, k, hard) => g1Find(who.art, who.zones, k, who.zones[k][hard ? 4 : 3] + " Tap it.", who.zones[k][5]);
const g1PartsRounds = lv => () => {
  const who = lv === 1 ? G1_PLANT : lv === 2 ? G1_BIRD : G1_RABBIT, name = lv === 1 ? "plant" : lv === 2 ? "bird" : "rabbit";
  const first = g1Explore(who.art, who.zones, `Tap every part of the ${name} to find out its job.`);
  if (lv < 3) return [first, ...sample(Object.keys(who.zones), 4).map(k => g1PartFind(who, k, false))];
  return [first, ...shuffle([G1_PLANT, G1_BIRD, G1_RABBIT].flatMap(w => sample(Object.keys(w.zones), 2).map(k => g1PartFind(w, k, true))))];
};
const G1_PARTS_WHY = {
  1: ["Each part of a plant has a job. Roots take in water, the stem carries it up, leaves make food from sunlight, and flowers make seeds.", "Look closely at a plant or a weed with its roots. Can you find the roots, the stem, the leaves and a flower?"],
  2: ["Animals have parts that help them live. A bird has wings to fly, a beak to eat, feathers to stay warm and feet to hold on.", "Watch a bird outside or in a picture. What is it doing with its beak, its wings and its feet?"],
  3: ["Plants and animals use their parts to get what they need and to stay safe. Ears and noses find food and danger. Fur and feathers keep bodies warm.", "Pick an animal you like. Name three of its parts and tell what each one helps it do."]
};

/* =====================================================================
   6. ANIMAL BABIES
   ===================================================================== */
const g1Legs = (xs, col, y = 80) => `<path d="${xs.map(x => `M${x} ${y}V92`).join("")}" stroke="#2b2350" stroke-width="7" stroke-linecap="round"/><path d="${xs.map(x => `M${x} ${y}V92`).join("")}" stroke="${col}" stroke-width="3.5" stroke-linecap="round"/>`;
const g1Dot = (x, y, r = 2.4, c = "#2b2350") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const G1_ANIMALS = {
  hen: ["hen", "chick", y => y
    ? g1Legs([44, 54], "#ff8c32", 82) + g1C(48, 66, 20, "#ffd21f") + g1C(64, 44, 14, "#ffd21f") + g1P("M76 41L87 46L76 51Z", "#ff8c32", 2.5) + g1Dot(67, 41) + g1P("M36 64Q47 57 54 66Q47 75 36 71Z", "#f5b800", 2.5)
    : g1Legs([42, 54], "#ff8c32") + g1P("M24 54Q10 42 16 28Q28 38 32 50Z", "#fff") + g1E(46, 62, 27, 20, "#fff") + g1P("M62 28Q64 17 69 25Q72 15 76 25Q82 20 80 31Z", "#e8433f", 2.5) + g1C(70, 39, 12.5, "#fff") + g1P("M81 36L93 40L81 45Z", "#ff8c32", 2.5) + g1P("M77 49Q81 58 73 55Z", "#e8433f", 2) + g1Dot(73, 37) + g1P("M34 58Q48 50 58 60Q50 73 34 67Z", "#e9e4d4", 2.5)],
  duck: ["duck", "duckling", y => { const b = y ? "#ffd21f" : "#b07a4a", d = y ? "#f5b800" : "#8a5a34";
    return g1Legs([42, 56], "#ff8c32", 82) + g1P("M16 50Q20 84 48 84Q78 84 80 62Q62 52 40 60Q28 58 16 50Z", b) + g1C(72, 42, 13, y ? b : d) + g1P("M83 39H96Q99 46 91 47H83Z", "#ff8c32", 2.5) + g1Dot(75, 39) + g1P("M32 66Q46 58 60 66Q50 77 32 72Z", d, 2.5); }],
  sheep: ["sheep", "lamb", y => g1Legs([32, 44, 58, 70], "#3a3d46", 74) + [[34, 58, 14], [66, 58, 14], [50, 52, 16], [42, 66, 13], [58, 66, 13]].map(c => g1C(c[0], c[1], c[2], "#fff")).join("") + `<ellipse cx="50" cy="60" rx="21" ry="13" fill="#fff"/>` + g1E(82, 50, 10, 12, y ? "#fff0e6" : "#3a3d46") + g1E(72, 44, 5, 3, y ? "#fff0e6" : "#3a3d46", 2) + g1Dot(85, 47, 2.2, y ? "#2b2350" : "#fff") + g1C(79, 39, 6, "#fff", 2.5)],
  penguin: ["penguin", "penguin chick", y => y
    ? g1E(40, 91, 8, 4, "#3a3d46", 2.5) + g1E(60, 91, 8, 4, "#3a3d46", 2.5) + g1E(50, 62, 23, 28, "#aab0bd") + g1C(50, 36, 15, "#2b2f4a") + g1E(50, 39, 11, 9, "#fff", 2) + g1Dot(45, 37, 2) + g1Dot(55, 37, 2) + g1P("M47 42H53L50 47Z", "#3a3d46", 2)
    : g1E(40, 91, 8, 4, "#ff8c32", 2.5) + g1E(60, 91, 8, 4, "#ff8c32", 2.5) + g1P("M28 44Q14 62 24 78Q31 64 31 52Z", "#2b2f4a") + g1P("M72 44Q86 62 76 78Q69 64 69 52Z", "#2b2f4a") + g1E(50, 54, 24, 36, "#2b2f4a") + g1E(50, 62, 15, 26, "#fff", 2.5) + g1Dot(43, 32, 2.6, "#fff") + g1Dot(57, 32, 2.6, "#fff") + g1P("M45 38H55L50 47Z", "#ff8c32", 2.5)],
  deer: ["deer", "fawn", y => { const b = y ? "#c98a52" : "#b9793f";
    return g1Legs([28, 38, 58, 68], b, 66) + g1P("M22 54Q12 50 16 62Z", "#fff", 2.5) + g1P("M60 58L69 30H80L75 62Z", b) + g1E(46, 58, 27, 14, b) + g1P("M72 22L65 9L77 16Z", b, 2.5) + g1P("M80 20L83 7L88 19Z", b, 2.5) + g1E(80, 28, 12, 8.5, b) + g1Dot(91, 29, 2.6) + g1Dot(80, 26, 2.2) + (y ? [[34, 54], [45, 59], [56, 53], [40, 63], [52, 64], [28, 60]].map(p => g1Dot(p[0], p[1], 2.6, "#fff")).join("") : ""); }],
  cat: ["cat", "kitten", () => `<path d="M24 74Q6 64 12 44" fill="none" stroke="#2b2350" stroke-width="11" stroke-linecap="round"/><path d="M24 74Q6 64 12 44" fill="none" stroke="#ee8420" stroke-width="5" stroke-linecap="round"/>` + g1Legs([36, 54], "#ee8420", 82) + g1E(44, 70, 24, 17, "#ee8420") + g1P("M55 38L55 20L67 30Z", "#ee8420") + g1P("M72 29L83 20L82 38Z", "#ee8420") + g1C(68, 46, 16, "#ee8420") + g1Dot(62, 45) + g1Dot(74, 45) + g1P("M66 51H70L68 54Z", "#f77fb0", 1.5) + '<path d="M58 52L48 50M58 55L49 57M78 52L88 50M78 55L87 57" stroke="#2b2350" stroke-width="1.6" stroke-linecap="round"/>']
};
const g1Animal = (k, young) => g1svg(young ? `<g transform="translate(50 93) scale(.74) translate(-50 -93)">${G1_ANIMALS[k][2](true)}</g>` : G1_ANIMALS[k][2](false), "0 0 100 100");
const g1An = (k, young, p) => `<span class="g1an" data-p="${p}">${g1Animal(k, young)}<b>${G1_ANIMALS[k][young ? 1 : 0]}</b></span>`;
const g1Family = k => `<div class="g1cards">${g1An(k, false, 0)}${g1An(k, true, 1)}</div>`;
const G1_ALIKE = {
  hen: ["How is the chick like its mother?", "It has a beak and two legs", ["It is white", "It has a red comb"], "Yes! Both have a beak and two legs. The chick is yellow and fluffy."],
  duck: ["How is the duckling like its mother?", "It has a flat bill", ["It is brown", "It is the same size"], "Yes! Both have a flat bill. The duckling is small and yellow."],
  sheep: ["The lamb is smaller. What is the same?", "Both have wool", ["Both are the same size", "Both have a dark face"], "Yes! The lamb and the sheep both have wool."],
  penguin: ["How is the penguin chick different?", "It is gray and fluffy", ["It has a beak", "It has two feet"], "Yes! The chick is gray and fluffy. Later it will be black and white."],
  deer: ["How is the fawn different from its mother?", "It has white spots", ["It has four legs", "It has two ears"], "Yes! A fawn has white spots. They fade as it grows up."],
  cat: ["What will the kitten grow up to be?", "A cat, like its parents", ["A duck", "A sheep"], "Yes! A baby grows up to be the same kind of animal as its parents."]
};
const G1_CARE = {
  hen: ["The chicks are cold. What does the hen do?", "She tucks them under her wings", ["She flies away", "She goes to sleep"], "Yes! A hen keeps her chicks warm under her wings."],
  duck: ["Ducklings follow their mother in a line. Why?", "To stay close and safe", ["To race her", "To hide from her"], "Yes! Staying close to their mother keeps ducklings safe."],
  sheep: ["The lamb calls, \"Baa!\" Why?", "To tell its mother it needs her", ["To scare the sheep", "To fall asleep"], "Yes! A lamb calls, and its mother comes to feed it."],
  penguin: ["Ice is very cold. How does a penguin keep its chick warm?", "The chick sits on its parent's feet", ["The chick swims far away", "The chick digs in the sand"], "Yes! A penguin chick stays warm on its parent's feet."],
  deer: ["The deer goes to find food. What does the fawn do?", "It lies still and hides", ["It runs and calls loudly", "It climbs a tree"], "Yes! A fawn lies still in the grass, where it is hard to see."],
  cat: ["How does a mother cat feed her new kittens?", "They drink her milk", ["She gives them grass", "They find food alone"], "Yes! New kittens drink their mother's milk."]
};
const g1BabyRounds = lv => () => {
  const keys = shuffle(Object.keys(G1_ANIMALS));
  if (lv === 1) return [0, 3].map(i => g1Match(keys.slice(i, i + 3).map((k, p) => [g1An(k, false, p), g1An(k, true, p)]), "Tap a parent. Then tap its baby.")).concat(
    keys.slice(0, 3).map(k => g1Q(`<div class="g1cards">${g1An(k, true, 0)}</div>`, `Who is this baby's parent?`, G1_ANIMALS[k][0], keys.filter(x => x !== k).slice(0, 2).map(x => G1_ANIMALS[x][0]), `Yes! A ${G1_ANIMALS[k][0]} is the parent of a ${G1_ANIMALS[k][1]}.`, "Look at its shape. Try another one.")));
  const src = lv === 2 ? G1_ALIKE : G1_CARE;
  return keys.slice(0, 5).map(k => g1Q(g1Family(k), src[k][0], src[k][1], src[k][2], src[k][3], lv === 2 ? "Look at both pictures. Try another one." : "Think about what keeps the baby safe. Try another one."));
};
const G1_BABY_WHY = {
  1: ["Baby animals look a lot like their parents, so we can match them. Many babies have their own names, like chick, lamb and kitten.", "Look at a picture of you as a baby. How are you the same now? How are you different?"],
  2: ["A baby animal is like its parents, but not exactly the same. It may be smaller, fluffier or a different color. It grows up to be the same kind of animal.", "Look at pictures of animal families. Tell one way the baby is like its parent and one way it is different."],
  3: ["Baby animals need help to live. Parents feed them, keep them warm and keep them safe. Babies help too, by calling out and staying close.", "Watch birds, ducks or pets with a grown-up. What do the parents do for their babies?"]
};

/* =====================================================================
   7. FOUR SEASONS
   ===================================================================== */
const G1_SEASONS = ["spring", "summer", "fall", "winter"];
const G1_SKY = ["#cfeefc", "#8fd0f7", "#ffe2bd", "#dfe6f2"], G1_LAND = ["#a5de7e", "#5fb04a", "#d9b36a", "#fff"];
function g1TreeArt(k, x = 160, y = 150, sc = 1) {
  const crown = (c, extra) => [[-20, -62, 22], [20, -62, 22], [0, -84, 25]].map(p => g1C(p[0], p[1], p[2], c)).join("") + `<circle cx="0" cy="-66" r="18" fill="${c}"/>` + extra;
  const dabs = (cols, r) => [[-26, -68], [-8, -92], [14, -86], [26, -60], [-14, -56], [4, -70], [30, -74], [-30, -54]].map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="${cols[i % cols.length]}" stroke="#2b2350" stroke-width="1.5"/>`).join("");
  const top = k === 0 ? crown("#a8dd7a", dabs(["#f77fb0", "#ffc4da"], 4.5)) : k === 1 ? crown("#43b05c", "") : k === 2 ? crown("#ee8420", dabs(["#e8433f", "#ffd21f"], 4))
    : g1L("M0 -44L-24 -74M0 -44L24 -74M0 -48V-98M-12 -59L-32 -60M12 -59L32 -60M0 -72L-14 -88M0 -72L14 -88", "#91613c", 4) + '<path d="M-27 -78L-21 -76M21 -76L27 -78M-3 -101H3M-34 -64L-28 -62M28 -62L34 -64" stroke="#fff" stroke-width="5" stroke-linecap="round"/>';
  return `<g transform="translate(${x} ${y}) scale(${sc})">${g1P("M-8 0L-6 -48H6L8 0Z", "#91613c")}${top}</g>`;
}
function g1SeasonPic(k, bare) {
  const bits = k === 0 ? [[60, 150], [250, 156], [96, 162]].map(p => `<path d="M${p[0]} ${p[1]}v-10" stroke="#2f8a43" stroke-width="3" stroke-linecap="round"/>` + g1C(p[0], p[1] - 13, 5, "#ffd21f", 2)).join("")
    : k === 1 ? g1Sun(56, 44, 16)
    : k === 2 ? [[70, 150, "#e8433f"], [104, 120, "#ffd21f"], [226, 104, "#ee8420"], [244, 154, "#ee8420"], [206, 160, "#e8433f"], [120, 162, "#ffd21f"]].map(p => g1E(p[0], p[1], 6, 3.5, p[2], 2, `transform="rotate(${p[0] % 50} ${p[0]} ${p[1]})"`)).join("")
    : [[40, 30], [84, 62], [120, 24], [232, 40], [270, 80], [292, 22], [60, 100], [250, 116], [196, 20]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="#fff" stroke="#9fb2cf" stroke-width="1.5"/>`).join("");
  return `<rect width="320" height="180" fill="${G1_SKY[k]}"/><rect y="146" width="320" height="34" fill="${G1_LAND[k]}"/><path d="M0 146H320" stroke="#2b2350" stroke-width="3"/>${bits}${bare ? g1P("M152 150L154 102H166L168 150Z", "#91613c") + g1T(160, 84, "?", 40) : g1TreeArt(k)}`;
}
const G1_TREE_LABEL = ["Tree with new leaves and pink blossoms", "Tree full of green leaves", "Tree with orange and red leaves", "Tree with bare branches"];
const G1_TREE_YES = ["Yes! In spring the tree grows new leaves and blossoms.", "Yes! In summer the tree is full of green leaves.", "Yes! In fall the leaves turn orange and red, and then they drop.", "Yes! In winter the branches are bare."];
const g1TreeOpts = () => G1_SEASONS.map((_, i) => [g1svg(g1SeasonPic(i), "84 36 152 124"), "", G1_TREE_LABEL[i]]);
const g1SeasonBins = ks => ks.map(k => [["🌷", "🍉", "🍂", "❄️"][k], g1Cap(G1_SEASONS[k])]);
const G1_WEAR = [["🧤", "Mittens.", 1, "Yes! Mittens keep hands warm in winter."], ["🧣", "A scarf.", 1, "Yes! A scarf keeps your neck warm in winter."], ["🧥", "A thick coat.", 1, "Yes! A thick coat keeps you warm in winter."], ["🛷", "A sled.", 1, "Yes! A sled slides on winter snow."],
  ["🩳", "Shorts.", 0, "Yes! Shorts keep you cool in summer."], ["🩴", "Sandals.", 0, "Yes! Sandals keep feet cool in summer."], ["👒", "A sun hat.", 0, "Yes! A sun hat gives you shade in summer."], ["🍦", "Ice cream.", 0, "Yes! Ice cream is a cool treat on a hot summer day."]];
const G1_SIGNS = [[["🐣", "Baby birds hatch.", "Yes! Many baby animals are born in spring."], ["🌷", "Flowers start to bloom.", "Yes! Spring rain and sunshine wake up the flowers."]],
  [["🍦", "The days are hot.", "Yes! Summer is the hottest season."], ["🩳", "We wear shorts and sandals.", "Yes! Light clothes keep us cool in summer."]],
  [["🍂", "Leaves turn red and drop.", "Yes! In fall, leaves change color and drop."], ["🐿️", "Squirrels hide nuts.", "Yes! In fall, squirrels store food for winter."]],
  [["❄️", "Snow may fall.", "Yes! Winter is the coldest season."], ["🧤", "We wear mittens.", "Yes! Mittens keep hands warm in winter."]]];
const G1_DAY = [12, 15, 12, 9], G1_PEAK = [56, 24, 56, 92];
const g1DayPic = s => { const k = s.k, p = G1_PEAK[k], w = (140 - p) * 1.15, d = G1_DAY[k] / 24 * 260;
  return `<rect width="320" height="180" fill="${G1_SKY[k]}"/><rect y="140" width="320" height="40" fill="${G1_LAND[k]}"/><path d="M0 140H320" stroke="#2b2350" stroke-width="3"/>
    <path d="M${g1N(150 - w)} 140Q150 ${2 * p - 140} ${g1N(150 + w)} 140" fill="none" stroke="#ee8420" stroke-width="4" stroke-dasharray="3 9" stroke-linecap="round"/>${g1Sun(150, p, 14)}${g1TreeArt(k, 276, 142, .62)}
    ${g1R(30, 152, 260, 20, "#2b2f4a", 8)}${g1R(g1N(160 - d / 2), 152, g1N(d), 20, "#ffd21f", 8)}${g1T(160, 167, "day", 13)}${g1T(52, 166, "night", 11, "#fff")}`; };
const g1DayTry = (say, ok, hint, yes, good, bad, k0) => g1Try({ init: { k: k0 }, draw: g1DayPic, instant: true,
  groups: [{ key: "k", opts: g1SeasonBins([0, 1, 2, 3]).map((b, i) => [g1W(b[0], b[1]), b[1], i]) }], say, check: s => ok(s.k) ? true : hint, yes, good: { k: good }, bad: { k: bad } });
const g1SeasonRounds = lv => () => {
  const pick2 = (list, n) => sample(list, n);
  if (lv === 1) return [...shuffle([0, 1, 2, 3]).map(k => g1Ask({ pic: g1svg(g1SeasonPic(k, true)), picYes: g1svg(g1SeasonPic(k)), say: `It is ${G1_SEASONS[k]}. Which tree fits?`, keep: true,
    opts: g1TreeOpts().map((o, i) => g1Opt(o, i === k)), yes: G1_TREE_YES[k], hint: `Look again. What does a tree look like in ${G1_SEASONS[k]}?` })),
    ...shuffle([...pick2(G1_WEAR.filter(x => x[2]), 2), ...pick2(G1_WEAR.filter(x => !x[2]), 2)]).map(it => g1Sort(g1Card(it[0]), `${it[1]} Summer or winter?`, g1SeasonBins([1, 3]), it[2], it[3], "Try the other one."))];
  if (lv === 2) return [
    ...sample([0, 1, 2, 3], 3).map(k => { const a = G1_SEASONS[k], b = G1_SEASONS[(k + 1) % 4], c = (k + 2) % 4;
      return g1Sort(`<div class="g1strip">${g1svg(g1SeasonPic(k))}${g1svg(g1SeasonPic((k + 1) % 4))}<span class="g1what">?</span></div>`, `${g1Cap(a)}, ${b}, ... What comes next?`, g1SeasonBins([0, 1, 2, 3]), c, `Yes! ${g1Cap(G1_SEASONS[c])} comes after ${b}.`, "Say them in order: spring, summer, fall, winter. Then spring again."); }),
    g1Ask({ pic: g1svg(g1SeasonPic(1)), say: "The tree is full of green leaves. Which tree comes next?", keep: true, opts: g1TreeOpts().map((o, i) => g1Opt(o, i === 2)), yes: "Yes! After summer comes fall. The leaves turn orange and red.", hint: "Summer comes first. Which season is next?" }),
    ...shuffle([0, 1, 2, 3]).map(k => { const it = pick(G1_SIGNS[k]); return g1Sort(g1Card(it[0]), `${it[1]} Which season is it?`, g1SeasonBins([0, 1, 2, 3]), k, it[2], "Try another season."); })];
  return [
    g1DayTry("Tap each season and watch the sun. Find the longest day.", k => k === 1, "Look at the yellow bar. Another season has a longer day.", "Yes! In summer the sun is up for a long time. The days are long.", 1, 3, 0),
    g1DayTry("Now find the season with the shortest day.", k => k === 3, "Look at the yellow bar. Another season has a shorter day.", "Yes! In winter the sun sets early. The days are short.", 3, 1, 1),
    g1DayTry("Find a season when day and night are about the same.", k => k === 0 || k === 2, "Look for a yellow bar that fills about half.", "Yes! In spring and in fall, day and night are about the same.", 2, 1, 3),
    g1Q(g1svg(g1DayPic({ k: 3 })), "It is winter. When does it get dark?", "Early", ["Late", "It never gets dark"], "Yes! Winter days are short, so it gets dark early."),
    g1Q(g1svg(g1DayPic({ k: 0 })), "Winter is over. What happens to the days in spring?", "They get longer", ["They get shorter", "They stay the same"], "Yes! After winter, the days get longer and longer until summer."),
    g1Q(g1svg(g1DayPic({ k: 1 })), "Why can you play outside late in summer?", "The sun sets late", ["The sun sets early", "The moon is brighter"], "Yes! In summer the sun stays up late.")];
};
const G1_SEASON_WHY = {
  1: ["A year has four seasons: spring, summer, fall and winter. The weather changes, and so do the trees and the clothes we wear.", "Look out of a window. What season is it now? Draw a tree the way it looks today."],
  2: ["The seasons always come in the same order: spring, summer, fall, winter. Then spring comes again. It is a pattern that repeats every year.", "Make four drawings of the same tree, one for each season, and put them in order."],
  3: ["In summer the sun is up for a long time, so days are long. In winter the sun sets early, so days are short. In spring and fall, day and night are about the same.", "Notice if it is light or dark at dinner time tonight. Check again in a different season."]
};

/* =====================================================================
   8. ANIMAL HOMES
   ===================================================================== */
const g1Pine = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${g1R(-4, -12, 8, 14, "#91613c", 2, 2.5)}${g1P("M0 -74L-24 -12H24Z", "#2f8a43")}<path d="M-14 -36H14M-9 -54H9" stroke="#2b2350" stroke-width="2" stroke-linecap="round"/></g>`;
const G1_HOMES = {
  forest: ["forest", `<rect width="320" height="180" fill="#cfeefc"/><rect y="118" width="320" height="62" fill="#7cc55c"/><path d="M0 118H320" stroke="#2b2350" stroke-width="3"/>${g1Pine(40, 126)}${g1Pine(84, 120, .8)}${g1Pine(282, 128)}${g1Pine(238, 120, .85)}${g1R(124, 86, 10, 36, "#91613c", 3)}${g1C(129, 70, 26, "#43b05c")}${g1R(196, 96, 9, 28, "#91613c", 3)}${g1C(200, 82, 21, "#5fb04a")}${g1R(40, 150, 60, 16, "#91613c", 8)}${g1E(100, 158, 5, 8, "#e9bd84", 2.5)}`],
  pond: ["pond", `<rect width="320" height="180" fill="#a5de7e"/><rect width="320" height="40" fill="#cfeefc"/><path d="M0 40H320" stroke="#2b2350" stroke-width="3"/>${g1E(160, 112, 122, 50, "#4aa3ec")}<path d="M90 100q10 -6 20 0M196 132q10 -6 20 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
    ${g1P("M92 126A15 9 0 1 0 104 132L98 126Z", "#43b05c", 2.5)}${g1P("M222 100A15 9 0 1 0 234 106L228 100Z", "#43b05c", 2.5)}${g1C(228, 96, 5, "#f77fb0", 2)}
    ${[[30, 96], [44, 84], [286, 92], [272, 78]].map(p => `<path d="M${p[0]} ${p[1] + 40}V${p[1]}" stroke="#2f8a43" stroke-width="4" stroke-linecap="round"/>` + g1R(p[0] - 4, p[1] - 4, 8, 20, "#91613c", 4, 2.5)).join("")}`],
  desert: ["desert", `<rect width="320" height="180" fill="#ffe2bd"/>${g1Sun(266, 40, 15)}${g1P("M-10 132Q70 96 150 126T330 110V190H-10Z", "#e3c27a")}${g1P("M-10 158Q90 136 190 156T330 148V190H-10Z", "#d9b36a")}
    ${g1L("M90 106H74Q66 106 66 98V86", "#43b05c", 8)}${g1L("M102 96H120Q126 96 126 90V78", "#43b05c", 8)}${g1R(86, 62, 20, 78, "#43b05c", 10)}<path d="M96 72V130" stroke="#2f8a43" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="2 7"/>${g1P("M206 150Q204 130 224 130Q244 132 242 150Z", "#9aa0a8")}`],
  ocean: ["ocean", `<rect width="320" height="180" fill="#2f7fe0"/><rect width="320" height="26" fill="#cfeefc"/>${g1P("M-10 30Q10 18 30 30T70 30T110 30T150 30T190 30T230 30T270 30T310 30T350 30V44H-10Z", "#4aa3ec")}<rect x="-4" y="40" width="330" height="20" fill="#4aa3ec"/>
    ${g1P("M-10 160Q80 146 160 158T330 152V190H-10Z", "#e3c27a")}${g1L("M54 158Q44 136 56 118Q66 100 56 84", "#43b05c", 5)}${g1L("M270 156Q282 136 270 120Q260 106 270 92", "#43b05c", 5)}${g1L("M82 160Q90 144 82 130", "#5fb04a", 4)}
    ${[[110, 80, 5], [118, 62, 3.5], [226, 96, 5], [236, 76, 3.5], [180, 60, 3]].map(b => `<circle cx="${b[0]}" cy="${b[1]}" r="${b[2]}" fill="none" stroke="#cfeefc" stroke-width="2.5"/>`).join("")}`]
};
const g1HomePic = (h, emoji) => g1svg(G1_HOMES[h][1] + (emoji && emoji !== "🌵" ? `<text x="160" y="${h === "pond" ? 128 : 124}" font-size="62" text-anchor="middle">${emoji}</text>` : ""));
const g1HomeBins = hs => hs.map(h => [g1svg(G1_HOMES[h][1]), g1Cap(h)]);
const G1_LIVES = [["🦉", "owl", "forest"], ["🦌", "deer", "forest"], ["🐿️", "squirrel", "forest"], ["🦊", "fox", "forest"], ["🐻", "bear", "forest"],
  ["🐳", "whale", "ocean"], ["🐬", "dolphin", "ocean"], ["🐙", "octopus", "ocean"], ["🦀", "crab", "ocean"], ["🐠", "reef fish", "ocean"],
  ["🐸", "frog", "pond"], ["🦆", "duck", "pond"], ["🦫", "beaver", "pond"], ["🐪", "camel", "desert"], ["🦎", "desert lizard", "desert"], ["🌵", "cactus", "desert"]];
const g1HomeSort = (it, hs) => g1Sort(g1Card(it[0], it[1]), `Where does the ${it[1]} ${it[1] === "cactus" ? "grow" : "live"}?`, g1HomeBins(hs), hs.indexOf(it[2]), `Yes! The ${it[1]} ${it[1] === "cactus" ? "grows" : "lives"} in the ${it[2]}.`, hs.length > 2 ? "Try another home." : "Try the other home.", g1HomePic(it[2], it[0]));
const g1HomeRounds = lv => () => {
  const from = h => G1_LIVES.filter(x => x[2] === h);
  if (lv === 1) return shuffle([...sample(from("forest"), 3), ...sample(from("ocean"), 3)]).map(it => g1HomeSort(it, ["forest", "ocean"]));
  const all = ["forest", "pond", "desert", "ocean"];
  if (lv === 2) return shuffle(all.flatMap(h => sample(from(h), 2))).map(it => g1HomeSort(it, all));
  return shuffle([
    g1Sort(g1Card("🐸", "frog"), "A frog must keep its skin wet. Which home gives it water?", g1HomeBins(all), 1, "Yes! The pond gives a frog water, and bugs to eat.", "Which home has fresh water?", g1HomePic("pond", "🐸")),
    g1Sort(g1Card("🐪", "camel"), "A camel can go many days with no drink. Which home fits it?", g1HomeBins(all), 2, "Yes! A camel can live in the dry desert.", "Which home is very dry?", g1HomePic("desert", "🐪")),
    g1Sort(g1Card("🐙", "octopus"), "An octopus needs deep, salty water. Which home is that?", g1HomeBins(all), 3, "Yes! The ocean is deep and salty.", "Which home is the biggest water of all?", g1HomePic("ocean", "🐙")),
    g1Q(g1HomePic("forest", "🐿️"), "What does the forest give a squirrel?", "Nuts to eat and trees to climb", ["Salt water to swim in", "Hot sand to dig in"], "Yes! The forest gives the squirrel food and a safe place."),
    g1Q(g1HomePic("forest", "🦉"), "What does a tree give an owl?", "A safe place to nest", ["A place to swim", "Sand to dig in"], "Yes! An owl nests in a tree, safe and high up."),
    g1Q(g1HomePic("desert", "🌵"), "A cactus keeps water in its thick stem. Why does that help?", "It hardly ever rains in the desert", ["The desert is very wet", "The desert is dark"], "Yes! The cactus saves water for the long dry days."),
    g1Q(g1HomePic("pond", "🦆"), "What does a pond give a duck?", "Water to swim in and plants to eat", ["Tall trees to climb", "Dry sand to hide in"], "Yes! The pond gives the duck water and food.")]).slice(0, 6);
};
const G1_HOME_WHY = {
  1: ["Animals live where they can find what they need. Forest animals find food and shelter among the trees. Ocean animals need salt water to live.", "Look for animal homes near you: a bird nest, a spider web, an ant hill. Look, but do not touch."],
  2: ["The forest, the pond, the desert and the ocean are four kinds of homes. Each animal's body fits the place where it lives.", "Pick one animal. Draw it in its home with the food it eats."],
  3: ["A home gives an animal what it needs: food, water, air and a safe place to rest. If a home cannot give those things, the animal cannot live there.", "Put out a shallow dish of water for birds and watch who visits."]
};

/* =====================================================================
   9. NEEDS AND WANTS
   ===================================================================== */
const G1_NEEDS = [["💧", "clean water", 0, "Yes! Your body needs water every day."], ["🥕", "healthy food", 0, "Yes! Food helps you grow and gives you energy."], ["🏠", "a home", 0, "Yes! A home keeps you safe, warm and dry."], ["🧥", "warm clothes", 0, "Yes! Clothes keep your body warm and safe."], ["🛏️", "sleep", 0, "Yes! Your body needs sleep to grow and rest."], ["🌬️", "air to breathe", 0, "Yes! People, animals and plants all need air."],
  ["🧸", "a new toy", 1, "Yes! A toy is fun, but you can live without it."], ["🍬", "candy", 1, "Yes! Candy is a treat. Your body does not need it."], ["🎈", "a balloon", 1, "Yes! A balloon is fun, but you do not need it."], ["🪁", "a kite", 1, "Yes! A kite is fun to have. It is a want."], ["🍦", "ice cream", 1, "Yes! Ice cream is a treat. It is a want."], ["🪀", "a yo-yo", 1, "Yes! A yo-yo is a toy. It is a want."]];
const G1_NEEDPAIR = [[["🥪", "a sandwich"], ["🧁", "a cupcake"], "Yes! A sandwich is food that helps you grow. A cupcake is a treat."], [["🧥", "a winter coat"], ["🪁", "a kite"], "Yes! A coat keeps you warm. A kite is for fun."],
  [["💧", "water"], ["🥤", "a fizzy drink"], "Yes! Your body needs water. A fizzy drink is a treat."], [["🛏️", "a bed"], ["🧸", "a toy bear"], "Yes! You need a place to sleep. A toy bear is nice to have."],
  [["👟", "shoes"], ["🎈", "a balloon"], "Yes! Shoes keep your feet safe. A balloon is for fun."], [["🍎", "an apple"], ["🍬", "candy"], "Yes! An apple is healthy food. Candy is a treat."]];
const g1NeedRounds = lv => () => {
  const bins = [["❤️", "Need"], ["⭐", "Want"]];
  if (lv === 1) return shuffle([...sample(G1_NEEDS.filter(x => !x[2]), 3), ...sample(G1_NEEDS.filter(x => x[2]), 3)]).map(it => g1Sort(g1Card(it[0], it[1]), `${g1Cap(it[1])}. Is it a need or a want?`, bins, it[2], it[3], "Try the other one. A need is something you must have to live."));
  if (lv === 2) return sample(G1_NEEDPAIR, 5).map(p => { const flip = Math.random() < .5, two = flip ? [p[1], p[0]] : [p[0], p[1]];
    return g1Ask({ pic: g1Cards(two), say: "Which one is the need?", keep: true, opts: two.map(c => g1Opt([c[0], g1Cap(c[1])], c === p[0])), yes: p[2], hint: "That one is nice to have. Which one do you need to stay healthy and safe?" }); });
  return shuffle([
    g1Q(g1Cards([["👟", "shoes"], ["🧸", "a toy"], ["🍬", "candy"]]), "Your shoes have holes. You can buy one thing. What do you pick first?", "New shoes", ["A toy", "Candy"], "Yes! Take care of a need first. Wants can wait."),
    g1Q(g1Card("🐶", "a puppy"), "What does a puppy need to live?", "Food, water and a safe home", ["A ball, a bow and a bell", "Candy and cake"], "Yes! A pet has needs too: food, water, air and a safe place."),
    g1Q(g1Card("🐶", "a puppy"), "Which one is a want for a puppy?", "A squeaky toy", ["Fresh water", "Dog food"], "Yes! A squeaky toy is fun, but a puppy can live without it."),
    g1Q(g1Card("🌱", "a plant"), "What does a plant need to live?", "Water, light and air", ["A toy and a hat", "Milk and bread"], "Yes! Plants need water, light and air to grow."),
    g1Q(g1Cards([["🥕", "food"], ["💧", "water"], ["🏠", "a home"]]), "Who needs food, water and a home?", "All people", ["Only children", "Only grown-ups"], "Yes! All people have the same needs."),
    g1Q(g1Cards([["❤️", "needs"], ["⭐", "wants"]]), "Why do we take care of needs first?", "We must have them to live and be safe", ["They are more fun", "They are bigger"], "Yes! Needs come first. Then we can choose a want.")]).slice(0, 5);
};
const G1_NEED_WHY = {
  1: ["A need is something you must have to live and stay healthy, like food, water, air, sleep and a home. A want is nice to have, but you can live without it.", "Look in a shopping bag at home. Sort what is inside: needs on one side, wants on the other."],
  2: ["Some things look alike. A sandwich and a cupcake are both food, but only one helps you grow strong. Needs keep you healthy and safe.", "At the store, help find three needs on the list before choosing one want."],
  3: ["People take care of needs first. Then they choose wants with what is left. Pets and plants have needs too: food, water, air and a safe place.", "Help care for a plant or a pet this week. Tell what it needs each day."]
};

/* =====================================================================
   10. MAP MAKER
   ===================================================================== */
const G1_PLACES = {
  pond: ["pond", (x, y) => g1E(x, y + 4, 26, 14, "#4aa3ec") + `<path d="M${x - 12} ${y + 2}q6 -4 12 0" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>`],
  barn: ["barn", (x, y) => g1P(`M${x - 20} ${y + 18}V${y - 6}L${x} ${y - 20}L${x + 20} ${y - 6}V${y + 18}Z`, "#e8433f") + g1R(x - 7, y + 2, 14, 16, "#fff", 1, 2.5)],
  forest: ["forest", (x, y) => g1Pine(x - 14, y + 20, .5) + g1Pine(x + 12, y + 20, .5) + g1Pine(x, y + 22, .42)],
  hill: ["hill", (x, y) => g1P(`M${x - 28} ${y + 18}Q${x} ${y - 34} ${x + 28} ${y + 18}Z`, "#b98a4e") + g1P(`M${x - 9} ${y - 6}Q${x} ${y - 20} ${x + 9} ${y - 6}Q${x} ${y - 2} ${x - 9} ${y - 6}Z`, "#fff", 2.5)],
  garden: ["garden", (x, y) => [-16, 0, 16].map((d, i) => `<path d="M${x + d} ${y + 18}V${y}" stroke="#2f8a43" stroke-width="3.5" stroke-linecap="round"/>` + g1C(x + d, y - 4, 7.5, ["#f77fb0", "#ffd21f", "#8f6fe0"][i], 2.5)).join("")],
  house: ["house", (x, y) => g1R(x - 17, y - 4, 34, 22, "#ffd21f", 2) + g1P(`M${x - 23} ${y - 4}L${x} ${y - 22}L${x + 23} ${y - 4}Z`, "#2f7fe0") + g1R(x - 5, y + 4, 10, 14, "#91613c", 1, 2.5)]
};
const g1MapXY = i => [8 + (i % 3) * 76, 6 + (i / 3 | 0) * 56];
/* layout: nine cells, each a place key or null */
function g1Map(layout) {
  const art = `<rect width="320" height="180" fill="#fff8e6"/>${g1R(8, 6, 228, 168, "#c8ebb0", 10, 4)}<path d="M84 8V172M160 8V172M10 62H234M10 118H234" stroke="#fff" stroke-width="3" stroke-dasharray="6 6"/>
    ${layout.map((k, i) => { const [x, y] = g1MapXY(i); return k ? G1_PLACES[k][1](x + 38, y + 30) : ""; }).join("")}
    <g transform="translate(280 64)">${g1C(0, 0, 15, "#fff")}${g1P("M0 -21L5 0H-5Z", "#e8433f", 2.5)}${g1P("M0 21L5 0H-5Z", "#fff", 2.5)}${g1P("M-21 0L0 -5V5Z", "#fff", 2.5)}${g1P("M21 0L0 -5V5Z", "#fff", 2.5)}${g1C(0, 0, 2.5, "#2b2350", 0)}</g>
    ${g1T(280, 38, "N", 17)}${g1T(280, 103, "S", 17)}${g1T(250, 70, "W", 17)}${g1T(310, 70, "E", 17)}`;
  const zones = {};
  layout.forEach((k, i) => { const [x, y] = g1MapXY(i); zones[i] = [[x, y, 76, 56], k ? "the " + G1_PLACES[k][0] : "the grass"]; });
  const key = `<div class="g1key">${layout.filter(Boolean).sort().map(k => `<span>${g1svg(G1_PLACES[k][1](0, 0), "-30 -26 60 50")}${G1_PLACES[k][0]}</span>`).join("")}</div>`;
  return { art, zones, key, at: k => layout.indexOf(k) };
}
const G1_WAYS = [["north", 0, -1], ["east", 1, 0], ["south", 0, 1], ["west", -1, 0]];
const g1MapRounds = lv => () => {
  const names = shuffle(Object.keys(G1_PLACES)), the = k => "the " + G1_PLACES[k][0];
  if (lv === 1) {
    const cells = sample(range(0, 8), 5), layout = range(0, 8).map(i => cells.includes(i) ? names[cells.indexOf(i)] : null), m = g1Map(layout);
    return sample(names.slice(0, 5), 4).map(k => g1Find(m.art, m.zones, m.at(k), `Find ${the(k)}. Use the key. Tap it on the map.`, `Yes! That picture stands for ${the(k)}.`, m.key));
  }
  if (lv === 2) {
    const layout = range(0, 8).map(i => i % 2 || i === 4 ? names[[1, 3, 4, 5, 7].indexOf(i)] : null), m = g1Map(layout), mid = layout[4];
    return shuffle(G1_WAYS).map(w => { const i = 4 + w[1] + w[2] * 3;
      return g1Find(m.art, m.zones, i, `What is ${w[0]} of ${the(mid)}? Tap it.`, `Yes! ${g1Cap(the(layout[i]))} is ${w[0]} of ${the(mid)}.`, m.key); });
  }
  const cells = sample(range(0, 8), 6), layout = range(0, 8).map(i => cells.includes(i) ? names[cells.indexOf(i)] : null), m = g1Map(layout);
  const pairs = shuffle(cells.flatMap(a => cells.filter(b => b !== a).map(b => [a, b, b % 3 - a % 3, (b / 3 | 0) - (a / 3 | 0)])));
  const lined = pairs.filter(p => !p[2] !== !p[3]).slice(0, 2), bent = pairs.filter(p => p[2] && p[3] && !lined.some(l => l[1] === p[1])).slice(0, 2);
  const steps = n => `${Math.abs(n)} ${Math.abs(n) === 1 ? "step" : "steps"}`;
  return [
    ...lined.map(([a, b, dx, dy]) => { const way = G1_WAYS.findIndex(w => w[1] === Math.sign(dx) && w[2] === Math.sign(dy));
      return g1Sort(g1svg(m.art), `Go from ${the(layout[a])} to ${the(layout[b])}. Which way do you go?`, G1_WAYS.map(w => g1Cap(w[0])), way, `Yes! ${g1Cap(the(layout[b]))} is ${G1_WAYS[way][0]} of ${the(layout[a])}.`, "Look at the compass. N is north, E is east, S is south and W is west.", null, m.key); }),
    ...bent.map(([a, b, dx, dy]) => g1Find(m.art, m.zones, b, `Start at ${the(layout[a])}. Go ${steps(dx)} ${dx > 0 ? "east" : "west"} and ${steps(dy)} ${dy > 0 ? "south" : "north"}. Where are you?`, `Yes! You are at ${the(layout[b])}.`, m.key)),
    g1Q(g1svg(m.art), "On this map, which way is up?", "North", ["South", "East"], "Yes! On most maps, north is at the top.", null, null, m.key)];
};
const G1_MAP_WHY = {
  1: ["A map is a picture of a place from above. The key tells what each little picture stands for.", "Draw a map of your bedroom from above. Make a key for the bed, the door and the window."],
  2: ["A compass rose shows the four directions: north, east, south and west. On most maps, north is at the top.", "Ask a grown-up which way is north at your home. What do you see when you face north?"],
  3: ["With a key and a compass rose, you can tell someone how to get from one place to another, step by step.", "Hide a toy. Give a friend directions in steps: two steps forward, one step left. Can they find it?"]
};

/* =====================================================================
   The shelf: every activity on all three levels, easiest first.
   ===================================================================== */
const g1SciAct = (icon, name, rounds, why) => lv => A("sci", icon, name, g1Lab, { lv, rounds: rounds(lv), why: why[lv][0], home: why[lv][1] });
const G1_SCI_LIST = [
  g1SciAct("🛒", "Pushes and Pulls", g1PushRounds, G1_PUSH_WHY),
  g1SciAct("🔦", "Light and Shadows", g1LightRounds, G1_LIGHT_WHY),
  g1SciAct("🥁", "Sound Lab", g1SoundRounds, G1_SOUND_WHY),
  g1SciAct("🌙", "Sun, Moon and Stars", g1SunRounds, G1_SUN_WHY),
  g1SciAct("🌱", "Parts and Jobs", g1PartsRounds, G1_PARTS_WHY),
  g1SciAct("🐣", "Animal Babies", g1BabyRounds, G1_BABY_WHY),
  g1SciAct("🍂", "Four Seasons", g1SeasonRounds, G1_SEASON_WHY),
  g1SciAct("🦉", "Animal Homes", g1HomeRounds, G1_HOME_WHY),
  g1SciAct("⚖️", "Needs and Wants", g1NeedRounds, G1_NEED_WHY),
  g1SciAct("🗺️", "Map Maker", g1MapRounds, G1_MAP_WHY)
];
const G1_SCI = { 1: G1_SCI_LIST.map(f => f(1)), 2: G1_SCI_LIST.map(f => f(2)), 3: G1_SCI_LIST.map(f => f(3)) };


return [G1_SCI];
})();
