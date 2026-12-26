"use strict";
/* Chess. The 5–6 room learns the pieces, then plays a very easy game. The 7–8 room plays
   the same game against a Sprout who thinks a little harder at each level.
   Left out on purpose: taking "en passant", which looks like a mistake to a new player.
   A pawn that crosses the board always becomes a queen. */

/* ================= the rules ================= */
/* A position is { N: squares on a side, b: board, t: whose turn, c: castling still allowed }.
   Light pieces are capital letters and move up the board. "" is an empty square. */
const CH_START = { 8: "rnbqkbnr" + "pppppppp" + ".".repeat(32) + "PPPPPPPP" + "RNBQKBNR" };
const chPos = (N, s, t = "w", c = "") => ({ N, b: [...s].map(x => x === "." ? "" : x), t, c });
const chNew = N => chPos(N, CH_START[N], "w", N === 8 ? "KQkq" : "");
const chSide = p => !p ? "" : p < "a" ? "w" : "b";
const chFoe = t => t === "w" ? "b" : "w";
const CH_ROOK = [[0, -1], [1, 0], [0, 1], [-1, 0]], CH_BISH = [[1, -1], [1, 1], [-1, 1], [-1, -1]], CH_ALL = [...CH_ROOK, ...CH_BISH];
const CH_HOP = [[1, -2], [2, -1], [2, 1], [1, 2], [-1, 2], [-2, 1], [-2, -1], [-1, -2]];
const CH_WAYS = { r: CH_ROOK, b: CH_BISH, q: CH_ALL, k: CH_ALL, n: CH_HOP };

function chHit(p, sq, by) {
  const { N, b } = p, x = sq % N, y = sq / N | 0, is = (X, Y, k) => { if (X < 0 || Y < 0 || X >= N || Y >= N) return false; const v = b[Y * N + X]; return v && chSide(v) === by && k.includes(v.toLowerCase()); };
  const d = by === "w" ? 1 : -1;
  if (is(x - 1, y + d, "p") || is(x + 1, y + d, "p")) return true;
  if (CH_HOP.some(([i, j]) => is(x + i, y + j, "n")) || CH_ALL.some(([i, j]) => is(x + i, y + j, "k"))) return true;
  for (let w = 0; w < 8; w++) {
    const [i, j] = CH_ALL[w];
    for (let X = x + i, Y = y + j; X >= 0 && Y >= 0 && X < N && Y < N; X += i, Y += j) { if (b[Y * N + X]) { if (is(X, Y, w < 4 ? "rq" : "bq")) return true; break; } }
  }
  return false;
}
const chCheck = (p, t = p.t) => { const k = p.b.indexOf(t === "w" ? "K" : "k"); return k >= 0 && chHit(p, k, chFoe(t)); };

/* every way the pieces can step, before asking if the king is safe */
function chSteps(p, takes) {
  const { N, b, t } = p, out = [], up = t === "w" ? -1 : 1, home = t === "w" ? N - 2 : 1;
  for (let s = 0; s < N * N; s++) {
    const v = b[s]; if (!v || chSide(v) !== t) continue;
    const k = v.toLowerCase(), x = s % N, y = s / N | 0;
    if (k === "p") {
      const f = s + up * N, Y = y + up;
      if (Y < 0 || Y >= N) continue;
      if (!takes && !b[f]) { out.push([s, f]); if (N === 8 && y === home && !b[f + up * N]) out.push([s, f + up * N]); }
      if (takes && !b[f] && (Y === 0 || Y === N - 1)) out.push([s, f]);
      for (const i of [-1, 1]) if (x + i >= 0 && x + i < N && b[f + i] && chSide(b[f + i]) !== t) out.push([s, f + i]);
      continue;
    }
    for (const [i, j] of CH_WAYS[k]) for (let X = x + i, Y = y + j; X >= 0 && Y >= 0 && X < N && Y < N; X += i, Y += j) {
      const o = b[Y * N + X];
      if (o ? chSide(o) !== t : !takes) out.push([s, Y * N + X]);
      if (o || k === "k" || k === "n") break;
    }
    if (k === "k" && !takes && p.c && s === (t === "w" ? 60 : 4)) {
      const K = t === "w" ? "K" : "k", Q = t === "w" ? "Q" : "q", foe = chFoe(t);
      if (p.c.includes(K) && !b[s + 1] && !b[s + 2] && !chHit(p, s, foe) && !chHit(p, s + 1, foe)) out.push([s, s + 2]);
      if (p.c.includes(Q) && !b[s - 1] && !b[s - 2] && !b[s - 3] && !chHit(p, s, foe) && !chHit(p, s - 1, foe)) out.push([s, s - 2]);
    }
  }
  return out;
}
const CH_CORNER = { 60: "KQ", 63: "K", 56: "Q", 4: "kq", 7: "k", 0: "q" };
function chGo(p, [a, z]) {
  const { N } = p, b = p.b.slice(), v = b[a], k = v.toLowerCase(); let c = p.c;
  b[z] = v; b[a] = "";
  if (k === "p" && ((z / N | 0) === 0 || (z / N | 0) === N - 1)) b[z] = v === "P" ? "Q" : "q";
  if (k === "k" && N === 8 && Math.abs(z - a) === 2) { const r = z > a ? a + 3 : a - 4; b[(a + z) / 2] = b[r]; b[r] = ""; }
  if (c) for (const s of [a, z]) if (CH_CORNER[s]) for (const x of CH_CORNER[s]) c = c.replace(x, "");
  return { N, b, t: chFoe(p.t), c };
}
const chMoves = (p, takes) => chSteps(p, takes).filter(m => !chCheck(chGo(p, m), p.t));

/* ================= how Sprout thinks ================= */
const CH_WORTH = { p: 100, n: 310, b: 320, r: 500, q: 900, k: 0 };
function chScore(p) {
  const { N, b, t } = p, mid = (N - 1) / 2, few = b.filter(Boolean).length < N * 1.6; let s = 0;
  for (let q = 0; q < N * N; q++) {
    const v = b[q]; if (!v) continue;
    const k = v.toLowerCase(), w = chSide(v) === "w", x = q % N, y = q / N | 0, near = mid * 2 - Math.abs(x - mid) - Math.abs(y - mid), far = w ? N - 1 - y : y;
    let g = CH_WORTH[k];
    if (k === "p") g += far * (few ? 14 : 4) + (Math.abs(x - mid) < 1 ? far * 5 : 0);
    else if (k === "n") g += near * 7;
    else if (k === "b") g += near * 4 + (far ? 8 : 0);
    else if (k === "q") g += near;
    else if (k === "k") g += few ? near * 5 : -far * 14 + (N === 8 && !far && (x === 6 || x === 2) ? 28 : 0);
    s += w ? g : -g;
  }
  return t === "w" ? s : -s;
}
const chSort = (p, ms) => ms.map(m => [m, p.b[m[1]] ? CH_WORTH[p.b[m[1]].toLowerCase()] * 10 - CH_WORTH[p.b[m[0]].toLowerCase()] + 9000 : 0]).sort((a, z) => z[1] - a[1]).map(x => x[0]);
/* follow the trades to the end, so a piece is never "won" that is taken straight back */
function chTrade(p, lo, hi, left) {
  const now = chScore(p); if (now >= hi || !left) return now; if (now > lo) lo = now;
  for (const m of chSort(p, chMoves(p, true))) { const s = -chTrade(chGo(p, m), -hi, -lo, left - 1); if (s >= hi) return s; if (s > lo) lo = s; }
  return lo;
}
function chThink(p, deep, lo, hi, ply) {
  if (!deep) return chTrade(p, lo, hi, 4);
  const ms = chMoves(p);
  if (!ms.length) return chCheck(p) ? -100000 + ply : 0;
  for (const m of chSort(p, ms)) { const s = -chThink(chGo(p, m), deep - 1, -hi, -lo, ply + 1); if (s >= hi) return s; if (s > lo) lo = s; }
  return lo;
}
/* the best move; "wobble" mixes in a little chance so games are not all the same */
function chBest(p, deep, wobble = 0, seen) {
  let best = null, top = -1e9;
  for (const m of chSort(p, shuffle(chMoves(p)))) {
    const n = chGo(p, m); let s = -chThink(n, deep - 1, -1e9, -(top - wobble), 1) + Math.random() * wobble;
    if (seen && seen[chKey(n)]) s -= 60;
    if (s > top) { top = s; best = m; }
  }
  return best;
}
const chKey = p => p.t + p.c + p.b.map(x => x || ".").join("");
/* How strong Sprout is: how often she just plays any move, and how far she looks ahead. */
const CH_BOT = [{ any: .88, deep: 1, wobble: 120 }, { any: .68, deep: 1, wobble: 100 }, { any: .5, deep: 1, wobble: 80 }, { any: .28, deep: 1, wobble: 50 }, { any: .12, deep: 2, wobble: 40 }, { any: 0, deep: 2, wobble: 14 }];
function chSprout(p, lv, seen) {
  const ms = chMoves(p), B = CH_BOT[lv]; if (!ms.length) return null;
  if (Math.random() >= B.any) return chBest(p, B.deep, B.wobble, seen);
  /* on the easiest levels her "any move" is a gentle one: she does not take, and does not end the game */
  const soft = lv > 2 ? ms : ms.filter(m => !p.b[m[1]] && chMoves(chGo(p, m)).length);
  return pick(soft.length ? soft : ms);
}
/* why the game is over, or "" */
function chOver(p, seen, quiet) {
  if (!chMoves(p).length) return chCheck(p) ? "mate" : "tie";
  const men = p.b.filter(Boolean).map(x => x.toLowerCase()).filter(x => x !== "k");
  if (!men.length || (men.length === 1 && "nb".includes(men[0])) || quiet >= 100 || Object.values(seen).some(n => n >= 3)) return "tie";
  return "";
}

/* ================= the board and the pieces ================= */
const CH_NAME = { p: "pawn", n: "knight", b: "bishop", r: "rook", q: "queen", k: "king" };
const CH_DEFS = `<defs>
  <linearGradient id="chL" x1="0" x2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#fff3d8"/><stop offset="1" stop-color="#e2bd84"/></linearGradient>
  <linearGradient id="chD" x1="0" x2="1"><stop offset="0" stop-color="#8f7fe0"/><stop offset=".45" stop-color="#5a4bb0"/><stop offset="1" stop-color="#352a78"/></linearGradient>
  <linearGradient id="chFr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b9723c"/><stop offset=".5" stop-color="#98562a"/><stop offset="1" stop-color="#7a4220"/></linearGradient>
  <linearGradient id="chA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fdf0d2"/><stop offset="1" stop-color="#f1d9a8"/></linearGradient>
  <linearGradient id="chB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d79c63"/><stop offset="1" stop-color="#be7f48"/></linearGradient>
</defs>`;
/* Every piece stands in a 100 by 100 square. Three layers: the outline shape, a shine, and small carved lines. */
const CH_FOOT = "M17 90V85Q17 78 27 77H73Q83 78 83 85V90Q83 93 80 93H20Q17 93 17 90Z", CH_RING = y => `<ellipse cx="50" cy="${y}" rx="18" ry="5.500"/>`;
const CH_ART = {
  p: [`<path d="M32 77Q44 67 43 52H57Q56 67 68 77Z"/><circle cx="50" cy="34" r="16"/>${CH_RING(52)}`, "M41 31Q43 24 49 23M42 74Q47 68 47 60", ""],
  r: [`<path d="M30 77L35 44H65L70 77Z"/><path d="M26 44V17Q26 15 28 15H36Q38 15 38 17V24H44V17Q44 15 46 15H54Q56 15 56 17V24H62V17Q62 15 64 15H72Q74 15 74 17V44Z"/>`, "M32 22V38M40 72L42 50", "M27 35H73M36 58H64M41 58V66M52 66V74M59 58V66M34 66H66"],
  n: [`<path d="M28 77Q27 63 45 51Q36 52 30 58Q24 63 18 58Q13 53 18 46L30 31Q34 21 44 17L44 6L56 15Q82 25 78 60Q77 70 73 77Z"/>`, "M35 32Q39 25 46 24M39 72Q41 64 52 56", "M58 20Q74 34 68 64M65 24L74 30M69 36L78 42M70 49L78 54M20 50L26 53"],
  b: [`<path d="M33 77Q46 66 43 53H57Q54 66 67 77Z"/><path d="M50 14Q71 30 65 43Q61 51 50 51Q39 51 35 43Q29 30 50 14Z"/><circle cx="50" cy="11" r="5.500"/>${CH_RING(53)}`, "M39 37Q39 29 46 23M43 73Q47 68 47 62", "M57 21L49 36"],
  q: [`<path d="M31 77Q45 62 42 47H58Q55 62 69 77Z"/><path d="M33 46L22 20L37 31L42 14L50 29L58 14L63 31L78 20L67 46Z"/><circle cx="21" cy="18" r="4.500"/><circle cx="41" cy="12" r="4.500"/><circle cx="59" cy="12" r="4.500"/><circle cx="79" cy="18" r="4.500"/>${CH_RING(48)}`, "M33 32L37 41M42 73Q47 66 47 58", "M37 40H63"],
  k: [`<path d="M31 77Q45 62 42 47H58Q55 62 69 77Z"/><path d="M46 3H54V9H60V16H54V25H46V16H40V9H46Z"/><path d="M34 47Q18 27 33 22Q44 19 50 30Q56 19 67 22Q82 27 66 47Z"/>${CH_RING(48)}`, "M32 30Q34 27 38 27M42 73Q47 66 47 58", "M50 32V42"]
};
const chPiece = v => {
  const [shape, shine, lines] = CH_ART[v.toLowerCase()], lite = v < "a";
  return `<ellipse cx="52" cy="92" rx="37" ry="6" fill="#3a2010" opacity=".28"/><g fill="url(#${lite ? "chL" : "chD"})" stroke="#2b2350" stroke-width="3.600" stroke-linejoin="round" stroke-linecap="round">${shape}<path d="${CH_FOOT}"/></g>
    <path d="${lines || "M30 85H70"}" fill="none" stroke="${lite ? "#a5763d" : "#c9c0ff"}" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" opacity="${lite ? .75 : .7}"/><path d="M25 86H75" stroke="${lite ? "#d9b178" : "#8f82dc"}" stroke-width="2.600" stroke-linecap="round"/>
    <path d="${shine}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="${lite ? .95 : .5}"/>${v.toLowerCase() === "n" ? `<circle cx="42" cy="34" r="3.600" fill="${lite ? "#2b2350" : "#fff"}"/>` : ""}`;
};
/* one piece by itself, for the shelf icon and the row of taken pieces */
const chIcon = (v, cls = "chico") => `<svg class="${cls}" viewBox="0 0 100 100" aria-hidden="true">${CH_DEFS}${chPiece(v)}</svg>`;
const CH_STAR = `<path class="chstar" d="M50 16L60 39L85 41L66 58L72 83L50 69L28 83L34 58L15 41L40 39Z" fill="#ffd21f" stroke="#2b2350" stroke-width="4" stroke-linejoin="round"/>`;

function chBoard(ctx, N, letters, onTap, canDrag) {
  const E = 34, S = N * 100, box = el("div", "chboard"), grain = i => `M${6 + i * 17 % 23} 0Q${22 + i * 13 % 30} 50 ${8 + i * 29 % 34} 100M${58 + i * 11 % 28} 0Q${48 + i * 19 % 34} 46 ${66 + i * 7 % 26} 100`;
  const sq = range(0, N * N - 1), xy = s => [s % N * 100, (s / N | 0) * 100], dark = s => (s % N + (s / N | 0)) % 2 === 1;
  box.innerHTML = `<svg viewBox="${-E} ${-E} ${S + E * 2} ${S + E * 2}" role="group" aria-label="Chess board">${CH_DEFS}
    <rect x="${-E + 2}" y="${-E + 2}" width="${S + E * 2 - 4}" height="${S + E * 2 - 4}" rx="22" fill="url(#chFr)" stroke="#2b2350" stroke-width="4"/>
    <path d="${range(0, 5).map(i => `M${-E + 26} ${-E + 7 + i * 4}Q${S * (.2 + i * .13)} ${-E + 2 + i * 6} ${S + E - 26} ${-E + 8 + i * 4}M${-E + 26} ${S + 7 + i * 5}Q${S * (.75 - i * .11)} ${S + 13 + i * 3} ${S + E - 26} ${S + 6 + i * 5}`).join("")}" fill="none" stroke="#5f3116" stroke-width="1.600" opacity=".4"/>
    <rect x="-5" y="-5" width="${S + 10}" height="${S + 10}" fill="#4a2510"/>
    ${sq.map(s => `<g transform="translate(${xy(s)})"><rect width="100" height="100" fill="url(#${dark(s) ? "chB" : "chA"})"/><path d="${grain(s)}" fill="none" stroke="${dark(s) ? "#9a6031" : "#dcb97c"}" stroke-width="2" opacity=".4"/></g>`).join("")}
    ${letters ? range(0, N - 1).map(i => `<text class="chab" x="${i * 100 + 50}" y="${S + 25}">${"abcdefgh"[i]}</text><text class="chab" x="-19" y="${i * 100 + 59}">${N - i}</text>`).join("") : ""}
    <g class="chmarks"></g><g class="chmen"></g><g class="chtips"></g>
    ${sq.map(s => `<rect class="chsq" data-s="${s}" x="${xy(s)[0]}" y="${xy(s)[1]}" width="100" height="100" fill="transparent" role="button" tabindex="0"/>`).join("")}</svg>`;
  const svg = box.firstChild, men = svg.querySelector(".chmen"), marks = svg.querySelector(".chmarks"), tips = svg.querySelector(".chtips"), rects = [...svg.querySelectorAll(".chsq")];
  let at = {};
  const put = (g, s) => { g.style.transform = `translate(${xy(s)[0]}px, ${xy(s)[1]}px)`; };
  const api = {
    box,
    show(b, stars = []) {
      at = {}; men.replaceChildren();
      b.forEach((v, s) => {
        rects[s].setAttribute("aria-label", `${"abcdefgh"[s % N]}${N - (s / N | 0)}, ${v ? (v < "a" ? "light " : "dark ") + CH_NAME[v.toLowerCase()] : stars.includes(s) ? "star" : "empty"}`);
        if (!v && !stars.includes(s)) return;
        const g = document.createElementNS("http://www.w3.org/2000/svg", "g"); g.setAttribute("class", v ? "chman" : "chgoal"); g.innerHTML = v ? chPiece(v) : CH_STAR; put(g, s); men.append(g); at[s] = g;
      });
    },
    /* slide a piece, then draw the new board */
    slide(a, z, then) { const g = at[a]; if (g) { men.append(g); void g.getBoundingClientRect(); g.classList.add("go"); put(g, z); } ctx.later(then, 330); },
    marks({ sel = -1, dots = [], b = [], last, check = -1, tip } = {}) {
      const R = (s, c) => `<rect x="${xy(s)[0] + 3}" y="${xy(s)[1] + 3}" width="94" height="94" rx="10" class="${c}"/>`;
      marks.innerHTML = (last ? last.map(s => R(s, "chlast")).join("") : "") + (check >= 0 ? R(check, "chcheck") : "") + (sel >= 0 ? R(sel, "chsel") : "") + (tip ? tip.map(s => R(s, "chtip")).join("") : "");
      tips.innerHTML = dots.map(s => b[s] ? `<circle class="chring" cx="${xy(s)[0] + 50}" cy="${xy(s)[1] + 50}" r="43"/>` : `<circle class="chdot" cx="${xy(s)[0] + 50}" cy="${xy(s)[1] + 50}" r="17"/>`).join("");
    },
    rect: s => rects[s]
  };
  /* tap a piece and then a square, or drag the piece there */
  const find = e => { const r = svg.getBoundingClientRect(), k = (S + E * 2) / r.width, x = (e.clientX - r.left) * k - E, y = (e.clientY - r.top) * k - E; return { x, y, s: x < 0 || y < 0 || x >= S || y >= S ? -1 : (y / 100 | 0) * N + (x / 100 | 0) }; };
  let hold = null;
  svg.addEventListener("pointerdown", e => {
    const f = find(e); if (f.s < 0 || hold) return; e.preventDefault();
    const own = canDrag(f.s); onTap(f.s);
    if (own && at[f.s]) { hold = { s: f.s, g: at[f.s], id: e.pointerId, x: f.x, y: f.y, far: false }; try { svg.setPointerCapture(e.pointerId); } catch (x) { /* fine */ } }
  });
  svg.addEventListener("pointermove", e => {
    if (!hold || e.pointerId !== hold.id) return;
    const f = find(e); if (!hold.far && Math.hypot(f.x - hold.x, f.y - hold.y) < 22) return;
    hold.far = true; if (hold.g.parentNode && men.lastChild !== hold.g) men.append(hold.g);
    hold.g.style.transform = `translate(${f.x - 50}px, ${f.y - 62}px)`;
  });
  const drop = e => {
    if (!hold || e.pointerId !== hold.id) return;
    const h = hold, f = find(e); hold = null;
    if (!h.far) return;
    put(h.g, h.s); if (e.type === "pointerup" && f.s >= 0 && f.s !== h.s) onTap(f.s, true);
  };
  svg.addEventListener("pointerup", drop); svg.addEventListener("pointercancel", drop);
  svg.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.dataset.s) { e.preventDefault(); onTap(+e.target.dataset.s); } });
  return api;
}

/* ================= the lessons ================= */
const CH_TEACH = {
  r: "This is the rook. It goes straight: up, down and side to side. Help it get the stars.",
  b: "This is the bishop. It goes corner to corner, and it stays on its own color. Help it get the stars.",
  q: "This is the queen. She goes straight or corner to corner, as far as she wants. Help her get the stars.",
  k: "This is the king. He goes one step, any way he wants. Help him get the stars.",
  n: "This is the knight. It jumps in the shape of an L, and it can hop over other pieces. Help it get the stars.",
  p: "This is the pawn. It goes forward one step, or two steps on its first move. Help it cross the board.",
  pt: "The pawn takes a piece by stepping to the corner. Take the dark pieces with your pawn."
};
const CH_SAFE = {
  r: "The dark rook can get your king. That is check! Move your king to a safe square.",
  b: "The dark bishop can get your king. That is check! Move your king to a safe square.",
  q: "The dark queen can get your king. That is check! Move your king to a safe square."
};
/* a king in check with at least three safe squares to pick from */
function chSafeJob() {
  for (;;) {
    const p = chPos(8, ".".repeat(64)), a = pick(["r", "b", "q"]), k = pick([18, 19, 20, 21, 26, 27, 28, 29, 34, 35, 36, 37, 42, 43, 44, 45]), z = rnd(0, 63), home = (k / 8 | 0) < 4 ? (k % 8 < 4 ? 63 : 56) : (k % 8 < 4 ? 7 : 0);
    if (z === k || home === z || Math.max(Math.abs(z % 8 - k % 8), Math.abs((z / 8 | 0) - (k / 8 | 0))) < 3) continue;
    p.b[k] = "K"; p.b[z] = a; p.b[home] = "k";
    if (chCheck(p) && chMoves(p).length >= 3) return { p, a };
  }
}
/* checkmate in one move, on the full board */
const CH_MATES = [
  "......k. .....ppp ........ ........ ........ ........ .....PPP R.....K.", ".......k R....... ........ ........ ........ ........ .....PPP .R....K.",
  "....k... Q....... ....K... ........ ........ ........ ........ ........", "......rk ......pp .......N ........ ........ ........ .....PPP ......K.",
  "......k. ......pp ........ .......Q ........ ...B.... .....PPP ....R.K.", "k....... ........ .K...... ........ ........ ........ ........ .......R"
];
function chessLesson(ctx, cfg) {
  const jobs = cfg.set.map(k => ({ k })).concat(cfg.take ? shuffle(["r", "b", "q", "n"]).slice(0, cfg.take).map(k => ({ k, take: true })) : [], cfg.mate ? sample(CH_MATES, cfg.mate).map(m => ({ mate: m })) : []);
  let r = 0;
  /* squares this piece can reach on an open board */
  const reach = (N, k, s, b) => { const p = { N, b: b.slice(), t: "w", c: "" }; p.b[s] = k.toUpperCase(); return chSteps(p).filter(m => m[0] === s).map(m => m[1]); };
  (function round() {
    ctx.pips(r, jobs.length);
    if (r >= jobs.length) return ctx.done();
    const J = jobs[r], N = 8, T = J.k === "ks" ? chSafeJob() : null, legal = J.mate || T; let p, stars = [], sel = -1, busy = false, tries = 0;
    if (J.mate) p = chPos(8, J.mate.replace(/ /g, ""));
    else if (T) p = T.p;
    else if (J.k === "p") { p = chPos(N, ".".repeat(64)); p.b[48 + rnd(1, 6)] = "P"; }
    else if (J.k === "pt") {
      let x = rnd(1, 6); p = chPos(N, ".".repeat(64)); p.b[48 + x] = "P";
      range(1, cfg.hard ? 4 : 2).forEach(i => { x += x < 1 ? 1 : x > 6 ? -1 : pick([-1, 1]); p.b[48 - i * 8 + x] = pick(["p", "p", "n", "b", "r"]); });
    }
    else {
      const from = pick(J.k === "k" ? [18, 19, 20, 21, 26, 29, 34, 37, 42, 43, 44, 45] : range(56, 63)), none = Array(64).fill("");
      p = chPos(N, ".".repeat(64)); let s = from; const used = [s];
      range(1, 3).forEach(() => { const o = reach(N, J.k, s, none).filter(z => !used.includes(z)); if (o.length) { s = pick(o); used.push(s); } });
      p.b[from] = J.k.toUpperCase();
      used.slice(1).forEach(z => { if (J.take) p.b[z] = pick(["p", "p", "n", "b"]); else stars.push(z); });
    }
    const first = p, opts = s => legal && !(T && cfg.hard) ? chMoves(p).filter(m => m[0] === s).map(m => m[1]) : chSteps(p).filter(m => m[0] === s).map(m => m[1]);
    const mine = s => chSide(p.b[s]) === "w";
    const bd = chBoard(ctx, N, true, tap, s => !busy && mine(s));
    const draw = last => { bd.show(p.b, stars); bd.marks({ sel, dots: sel >= 0 ? opts(sel) : [], b: p.b.map((v, s) => v || (stars.includes(s) ? "*" : "")), last }); };
    const win = text => { busy = true; sel = -1; sfx.good(); burst(bd.box); say(text); r++; ctx.later(round, 2900); };
    function tap(z) {
      if (busy) return;
      if (mine(z)) { sel = z; sfx.pop(); return draw(); }
      if (sel < 0) return;
      const unsafe = T && chSteps(p).some(m => m[0] === sel && m[1] === z) && !chMoves(p).some(m => m[0] === sel && m[1] === z);
      if (unsafe) { wrong(bd.box); say("That square is not safe for the king. Try again."); return; }
      if (!opts(sel).includes(z)) { wrong(bd.box); return; }
      const m = [sel, z], n = chGo(p, m); busy = true;
      bd.marks({});
      bd.slide(sel, z, () => {
        if (J.mate) {
          if (!chMoves(n).length && chCheck(n)) { p = n; sel = -1; draw(m); return win("Checkmate! The king has no safe square."); }
          sfx.soft(); say(chCheck(n) ? "That is check, but the king can get away. Try again." : "The king is still safe there. Try again.");
          busy = false; sel = -1; draw(); if (++tries >= 2) bd.marks({ tip: chMoves(p).find(q => { const w = chGo(p, q); return !chMoves(w).length && chCheck(w); }) }); return;
        }
        if (T) { p = n; sel = -1; draw(m); return win("Your king is safe!"); }
        if (J.k === "pt" && !p.b[z]) { p = { ...n, t: "w" }; sel = -1; draw(m); sfx.soft(); say("Pawns take on the corner. Try again."); ctx.later(() => { p = first; sel = p.b.indexOf("P"); busy = false; draw(); }, 1900); return; }
        const got = p.b[z] || stars.includes(z); p = { ...n, t: "w" }; stars = stars.filter(s => s !== z); sel = z; busy = false;
        if (got) sfx.good(); else sfx.pop();
        if (J.k === "p") { if (z < N) { sel = -1; draw(m); return win("Your pawn turned into a queen!"); } return draw(m); }
        if (J.take || J.k === "pt" ? !p.b.some(v => chSide(v) === "b") : !stars.length) { draw(m); return win(J.take || J.k === "pt" ? "You took all the pieces!" : `You know how the ${CH_NAME[J.k]} moves!`); }
        draw(m);
      });
    }
    if (!J.mate) sel = p.b.findIndex(v => chSide(v) === "w");
    draw();
    const wrap = el("div", "chess teach"); wrap.append(bd.box);
    ctx.stage.replaceChildren(wrap);
    ctx.prompt(J.mate ? "Can you win in one move? Find checkmate. The dark king must have no safe square." : J.take ? `Take all the dark pieces with your ${CH_NAME[J.k]}.` : T ? CH_SAFE[T.a] : CH_TEACH[J.k]);
  })();
}

/* ================= the game ================= */
function chessGame(ctx, cfg) {
  const N = 8, easy = !!cfg.max, key = "a" + ctx.age;
  store.chess = store.chess || {};
  let p, seen, quiet, n, past, sel, busy, last, over;
  const wrap = el("div", "chess"), side = el("div", "chside"), note = el("div", "chnote"), won = el("div", "chtaken"), lost = el("div", "chtaken"), bar = el("div", "row chbar");
  const bd = chBoard(ctx, N, true, tap, s => !busy && !over && chSide(p.b[s]) === "w");
  const tell = (text, quietly) => { note.textContent = text; if (!quietly) say(text); };
  const start = chNew(N).b, gone = (b, t) => Object.keys(CH_WORTH).flatMap(k => { const v = t === "w" ? k.toUpperCase() : k, d = start.filter(x => x === v).length - b.filter(x => x === v).length; return d > 0 ? Array(d).fill(v) : []; });
  const count = t => p.b.reduce((s, v) => s + (chSide(v) === t ? CH_WORTH[v.toLowerCase()] : 0), 0);
  function fresh() { p = chNew(N); seen = { [chKey(p)]: 1 }; quiet = 0; n = 0; past = []; sel = -1; busy = false; last = null; over = false; }
  function keep() { if (over) delete store.chess[key]; else store.chess[key] = { p, seen, quiet, n, last }; save(); }
  const row = (box, b, t) => { box.innerHTML = gone(b, t).map(v => chIcon(v, "chmini")).join(""); box.classList.toggle("none", !box.innerHTML); };
  function draw(tip) {
    bd.show(p.b);
    bd.marks({ sel, dots: sel >= 0 ? chMoves(p).filter(m => m[0] === sel).map(m => m[1]) : [], b: p.b, last, tip, check: chCheck(p) ? p.b.indexOf(p.t === "w" ? "K" : "k") : -1 });
    row(won, p.b, "b"); row(lost, p.b, "w");
    wrap.classList.toggle("wait", p.t === "b" && !over);
  }
  function tap(z, dragged) {
    if (busy || over || p.t !== "w") return;
    if (chSide(p.b[z]) === "w") {
      if (dragged) return;
      if (!chMoves(p).some(m => m[0] === z)) { sel = -1; draw(); sfx.soft(); return tell(chCheck(p) ? "Save your king first. Try another piece." : "That piece cannot move right now."); }
      sel = z; sfx.pop(); return draw();
    }
    if (sel < 0) return;
    const m = chMoves(p).find(q => q[0] === sel && q[1] === z);
    if (!m) { if (dragged || p.b[z]) sfx.soft(); if (!dragged) sel = -1; return draw(); }
    past.push({ p, seen: { ...seen }, quiet, n, last }); n++;
    play(m);
  }
  function play(m) {
    const me = p.t === "w", v = p.b[m[0]], took = p.b[m[1]], was = p; busy = true; sel = -1; bd.marks({});
    bd.slide(m[0], m[1], () => {
      p = chGo(p, m); last = m; const k = chKey(p); seen[k] = (seen[k] || 0) + 1; quiet = took || v.toLowerCase() === "p" ? 0 : quiet + 1;
      draw(); if (took) { sfx.good(); burst(bd.rect(m[1])); } else sfx.pop();
      const end = chOver(p, seen, quiet) || (easy && !me && n >= cfg.max ? "count" : "");
      if (end) return finish(end, me);
      const check = chCheck(p), queen = v.toLowerCase() === "p" && p.b[m[1]].toLowerCase() === "q", castle = v.toLowerCase() === "k" && Math.abs(m[1] - m[0]) === 2 && was.N === 8;
      if (check) tell(me ? "Check! Sprout has to save her king." : "Check! Save your king.");
      else if (queen) tell(me ? "Your pawn turned into a queen!" : "Sprout's pawn turned into a queen!");
      else if (took) tell(me ? `You took a ${CH_NAME[took.toLowerCase()]}!` : `Sprout took your ${CH_NAME[took.toLowerCase()]}.`);
      else if (castle && me) tell("You castled! Your king has a safe spot.");
      else tell(me ? "Sprout is thinking." : "Your turn.", true);
      if (me) ctx.later(() => { const b = chSprout(p, cfg.bot, seen); if (b) play(b); }, check || queen || took || castle ? 1700 : 750);
      else { busy = false; keep(); }
    });
  }
  function finish(end, me) {
    over = true; busy = true; wrap.classList.remove("wait"); keep();
    const a = count("w"), z = count("b"), w = end === "mate" ? me : end === "count" ? a > z : false, tie = end === "tie" || (end === "count" && a === z);
    if (w) { sfx.win(); burst(bd.box); } else sfx.pop();
    tell(tie ? "It is a tie! Good game!" : end === "mate" ? (w ? "Checkmate! You won the game!" : "Checkmate! Sprout won this one. Good game!") : w ? "Time to count. You have more pieces, so you win!" : "Time to count. Sprout has more pieces this time. Good game!");
    if (ctx.age >= 8) ctx.stars(w ? 3 : tie ? 2 : 1);
    ctx.later(() => ctx.done(), 4600);
  }
  bar.append(
    ib("↩️", "Undo", () => { if (busy || over || !past.length) return; ({ p, seen, quiet, n, last } = past.pop()); sel = -1; sfx.pop(); draw(); keep(); tell("Your turn.", true); }),
    ib("💡", "Hint", () => { if (busy || over) return; const m = chBest(p, p.b.filter(Boolean).length <= 7 ? 3 : 2, 0, seen); if (!m) return; sel = -1; draw(m); tell("Here is a good move."); }),
    ib("🔄", "New game", () => { if (busy && !over) return; if (over) return; fresh(); keep(); sfx.pop(); draw(); tell("Your turn.", true); }));
  const tray = (who, img, box) => { const d = el("div", "chtray"); d.append(el("b", "", img + `<span>${who}</span>`), box); return d; };
  side.append(note, tray("You took", chIcon("K", "chmini"), won), tray("Sprout took", chIcon("k", "chmini"), lost), bar);
  wrap.append(bd.box, side);
  fresh();
  const old = store.chess[key]; let back = false;
  if (old && old.p && old.p.N === N && old.p.t === "w" && old.n > 0) { ({ p, seen, quiet, n, last } = old); back = true; }
  draw(); note.textContent = back ? "Here is the game you started." : "Your turn. You go first.";
  ctx.stage.replaceChildren(wrap);
  ctx.prompt(easy ? "You have the light pieces. Tap a piece to see where it can go. Trap the dark king to win!"
    : "You have the light pieces. Tap a piece, then tap where it goes. Trap the dark king so it has no safe square. That is checkmate!");
}

const CH_KNIGHT = chIcon("N"), CH_PAWN = chIcon("P");
addTo(5, A("puzzle", CH_PAWN, "Chess Lessons", chessLesson, { set: ["p", "pt", "r", "b", "n", "q", "k", "ks"] }), A("puzzle", CH_KNIGHT, "Chess Game", chessGame, { bot: 0, max: 40 }));
addTo(6, A("puzzle", CH_PAWN, "Chess Lessons", chessLesson, { set: ["pt", "ks", "ks"], hard: true, take: 2, mate: 1 }), A("puzzle", CH_KNIGHT, "Chess Game", chessGame, { bot: 1, max: 50 }));
addTo(7, A("puzzle", CH_PAWN, "Chess Lessons", chessLesson, { set: [], take: 2, mate: 2 }), A("puzzle", CH_KNIGHT, "Chess Game", chessGame, { bot: 2, max: 60 }));
addTo(8, A("puzzle", CH_KNIGHT, "Chess Game", chessGame, { bot: 3 }));
addTo(9, A("puzzle", CH_KNIGHT, "Chess Game", chessGame, { bot: 4 }));
addTo(10, A("puzzle", CH_KNIGHT, "Chess Game", chessGame, { bot: 5 }));
