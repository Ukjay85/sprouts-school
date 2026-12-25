"use strict";
/* The Puzzle Room: five thinking puzzles. Every puzzle has levels from very easy to hard, remembers
   the level a child reached, and starts there next time. Open to every age. */
const puzLevel = (key, lo, hi) => { store.puz = store.puz || {}; return Math.max(lo, Math.min(hi, store.puz[key] || lo)); };
const puzUp = (key, lvl, hi) => { store.puz = store.puz || {}; store.puz[key] = Math.min(hi, lvl + 1); save(); };
const puzTag = lvl => el("div", "plevel", `Level ${lvl}`);

/* ---- picture sudoku: every row, column (and box) holds each picture once ---- */
const SUDO = [[2, 1], [2, 2], [3, 2], [3, 4], [4, 4], [4, 6], [4, 8], [4, 10], [6, 10], [6, 16], [6, 20]];
const SUDO_PICS = ["🐶", "🐱", "🐰", "🐸", "🐻", "🦊"];
function sudoku(ctx, cfg) {
  const [lo, hi] = cfg.lv, n = cfg.n || 3; let r = 0;
  (function round() {
    ctx.pips(r, n);
    if (r >= n) return ctx.done();
    const lvl = puzLevel("sudoku", lo, hi), [N, blanks] = SUDO[lvl - 1], boxed = N > 3, bw = N === 6 ? 3 : 2, bh = 2;
    const base = (y, x) => boxed ? (y * bw + Math.floor(y / bh) + x) % N : (y + x) % N;
    const perm = g => shuffle(range(0, N / g - 1)).flatMap(b => shuffle(range(0, g - 1)).map(i => b * g + i));
    const rows = boxed ? perm(bh) : shuffle(range(0, N - 1)), cols = boxed ? perm(bw) : shuffle(range(0, N - 1)), sym = shuffle(range(0, N - 1));
    const sol = range(0, N * N - 1).map(k => sym[base(rows[k / N | 0], cols[k % N])]);
    const hide = new Set(sample(range(0, N * N - 1), blanks)), val = sol.map((v, k) => hide.has(k) ? -1 : v);
    const nums = lvl >= 11, pics = nums ? range(1, N).map(String) : sample(SUDO_PICS, N);
    const grid = el("div", "sgrid" + (nums ? " nums" : "")), tray = el("div", "stray");
    grid.style.setProperty("--n", N);
    let sel = val.indexOf(-1), busy = false;
    const boxOf = k => boxed ? Math.floor((k / N | 0) / bh) * 9 + Math.floor(k % N / bw) : -1;
    const cells = val.map((v, k) => {
      const c = btn("scell" + (v >= 0 ? " giv" : ""), "", () => { if (!busy && hide.has(k)) { sel = k; draw(); } }, "Square");
      if (boxed && k % N % bw === bw - 1 && k % N < N - 1) c.classList.add("bx");
      if (boxed && (k / N | 0) % bh === bh - 1 && (k / N | 0) < N - 1) c.classList.add("by");
      grid.append(c); return c;
    });
    const draw = () => cells.forEach((c, k) => { c.textContent = val[k] < 0 ? "" : pics[val[k]]; c.classList.toggle("sel", k === sel); });
    function put(v) {
      if (busy || sel < 0) return;
      if (v < 0) { val[sel] = -1; return draw(); }
      const y = sel / N | 0, x = sel % N;
      const hit = range(0, N * N - 1).find(k => k !== sel && val[k] === v && ((k / N | 0) === y || k % N === x || (boxed && boxOf(k) === boxOf(sel))));
      if (hit !== undefined) {
        wrong(cells[sel]); cells[hit].classList.add("clash"); ctx.later(() => cells[hit].classList.remove("clash"), 900);
        return say((hit / N | 0) === y ? "That one is already in this row." : hit % N === x ? "That one is already in this column." : "That one is already in this box.");
      }
      val[sel] = v; sfx.pop();
      if (!val.includes(-1)) { busy = true; sel = -1; draw(); grid.classList.add("won"); sfx.good(); say("You solved it!"); puzUp("sudoku", lvl, hi); r++; return void ctx.later(round, 1900); }
      sel = val.indexOf(-1, sel) >= 0 ? val.indexOf(-1, sel) : val.indexOf(-1); draw();
    }
    pics.forEach((p, v) => tray.append(btn("scell pick", p, () => put(v), nums ? p : "Picture " + (v + 1))));
    tray.append(btn("scell pick rub", "🧽", () => put(-1), "Rub out"));
    if (nums) tray.classList.add("nums");
    draw();
    ctx.stage.replaceChildren(puzTag(lvl), grid, tray);
    ctx.prompt(`Fill the empty squares. Every row and every column needs each ${nums ? "number" : "animal"} one time.${boxed ? " So does every box." : ""}`);
  })();
}

/* ---- number pyramid: each brick is the sum of the two bricks under it ---- */
const PYR = [[3, 1, 3, 0, 3], [3, 1, 6, 0, 3], [3, 1, 9, 1, 3], [4, 1, 5, 0, 6], [4, 1, 9, 1, 6], [4, 5, 15, 1, 6]];
function pyramid(ctx, cfg) {
  const [lo, hi] = cfg.lv, n = cfg.n || 3; let r = 0;
  (function round() {
    ctx.pips(r, n);
    if (r >= n) return ctx.done();
    const lvl = puzLevel("pyramid", lo, hi), [R, mn, mx, mix, nb] = PYR[lvl - 1], at = (i, j) => i * (i + 1) / 2 + j, T = R * (R + 1) / 2;
    const v = []; range(0, R - 1).forEach(j => v[at(R - 1, j)] = rnd(mn, mx));
    for (let i = R - 2; i >= 0; i--) for (let j = 0; j <= i; j++) v[at(i, j)] = v[at(i + 1, j)] + v[at(i + 1, j + 1)];
    const tri = []; for (let i = 0; i < R - 1; i++) for (let j = 0; j <= i; j++) tri.push([at(i, j), at(i + 1, j), at(i + 1, j + 1)]);
    /* which missing bricks can be worked out from what is showing */
    const canDo = known => tri.map(t => t.filter(k => !known.has(k))).filter(u => u.length === 1).map(u => u[0]);
    const solvable = blank => { const known = new Set(range(0, T - 1).filter(k => !blank.has(k))); for (;;) { const d = canDo(known); if (!d.length) break; d.forEach(k => known.add(k)); } return known.size === T; };
    let blank;
    do blank = new Set(mix ? sample(range(0, T - 1), nb) : range(0, T - R - 1)); while (!solvable(blank));
    const pyr = el("div", "pyr"), opts = el("div", "row popts"); let sel = -1, busy = false, told = false;
    const bricks = [];
    for (let i = 0; i < R; i++) { const row = el("div", "prow"); for (let j = 0; j <= i; j++) { const k = at(i, j), b = btn("brick", "", () => { if (!busy && blank.has(k)) pickBrick(k); }, "Brick"); bricks[k] = b; row.append(b); } pyr.append(row); }
    const draw = () => bricks.forEach((b, k) => { b.textContent = blank.has(k) ? "?" : v[k]; b.classList.toggle("blank", blank.has(k)); b.classList.toggle("sel", k === sel); });
    function pickBrick(k) {
      sel = k; draw();
      const near = shuffle([1, 2, 3, 10, -1, -2, -3, -10]).map(d => v[k] + d).filter(x => x > 0);
      opts.replaceChildren(...shuffle([v[k], ...near.slice(0, 3)]).map(x => {
        const b = btn("pill", x, () => {
          if (busy) return;
          if (x !== v[k]) { wrong(b); if (!told) { told = true; say("Not that one. Add the two bricks under it."); } return; }
          blank.delete(k); sfx.pop();
          if (!blank.size) { busy = true; sel = -1; draw(); opts.replaceChildren(); pyr.classList.add("won"); sfx.good(); say("You built the pyramid!"); puzUp("pyramid", lvl, hi); r++; return void ctx.later(round, 1900); }
          next();
        });
        return b;
      }));
    }
    const next = () => { const known = new Set(range(0, T - 1).filter(k => !blank.has(k))), d = canDo(known); pickBrick(d.length ? d[0] : [...blank][0]); };
    ctx.stage.replaceChildren(puzTag(lvl), pyr, opts);
    next();
    ctx.prompt("Each brick is the sum of the two bricks under it. Fill in the missing bricks.");
  })();
}

/* ---- truck jam: slide the trucks out of the way and free the fire truck ---- */
const JAM = [["1220 5321", "0220 2120 0420 4020 3421", "0220 5221 4020 0520 3320", "1220 2030 3130 3430", "0220 3020 5121 1420", "2220 4320 2331 5421", "0220 4221 3430 0430 0030", "0220 3430 2520 2121 4320", "2220 0120 1030 1430", "0220 3131"], ["0220 1320 2420 4121 2121", "1220 4031 1330 3520", "0220 3221 4221 4520", "0220 0020 2131 4121 5021", "0220 0430 5131 1021 3530", "2220 1120 4131 3530", "2220 4221 3421 5031", "2220 2021 5031 0530 4221", "2220 5121 2120 3331 4121", "1220 3131 1530 2420"], ["1220 5131 3221 0020 4221 0530 4520 0330 0430 1130", "0220 3121 5221 2320 4131 5021 2430 1120", "0220 4420 1120 4121 2420 5021 0321 1020 5221 1320", "1220 0031 0421 3430 2520 3120 4320 3020 1331 2321 5031", "0220 0330 4420 4021 4320 1430 5031 1520", "1220 2430 1130 1530 1320 0321 5231 4021 1030 3221 4221", "0220 0021 3131 4520 0320 2121 5021 4131 1021 0430", "0220 5221 1320 3221 2121 4221 3430", "0220 5121 0330 1421 3121 4231 3020 0421 2420 1020 2520 0120", "0220 0021 3221 3520 5421 2131 1020 4020 1321 0520 5221 0321 4120"], ["0220 1020 3031 0120 5131 3320 2131", "0220 1520 4020 1321 2321 5221 3430 2021 3021 4221", "0220 3030 4121 1520 2430 4320 2121 3121 0421 1020", "1220 0231 3321 0021 5031 4520 2421 1020 4420 2120 0520 4021 4320", "1220 1021 4320 3131 2020 0530 3420 4520 4020 4121", "0220 5021 5421 0120 2520 0320 3221 4031 2231 3420", "2220 5331 1321 0121 2021 3420 4131 5021 2421", "0220 1421 4121 2520 0020 3221 0120 5131 4520 3021", "1220 0320 2021 2530 4020 0020 4320 2430 0421 3221 4121 3021 5421", "2220 0320 5421 1120 1520 4020 5221 3021 3421 4221 0421"], ["1220 5321 4020 4221 4120 3221 2530 1021 2120 0321 1421 3420", "1220 1020 0321 4420 1331 2320 5121 0121 1120 2420 4131 4020 3520", "1220 5131 2020 3430 2520 4221 3121 4520 1321 4021 0121 1120", "1220 4021 2420 4420 0031 3320 3021 5131 1421 1320", "0220 1320 1420 3420 4221 0520 3221 2121 1021 3030 3120", "1220 4020 3031 1330 4221 2430 1530 0120 0020 5231 0231", "0220 5131 2330 3420 0420 0120 1520 2031 4121 4020 0320 4520", "0220 2321 4520 5021 3131 3420 2020 2121 1021 5321 2520 4021", "1220 1321 3221 3130 3420 0031 0520 5221 0321 4221 2021", "0220 4021 4221 0421 5421 1430 3131 1021 1530 2021 0330 5121"], ["0220 1030 5221 1421 3420 0421 3320 2121 3530 4021 2321", "0220 3231 2221 4120 0430 4421 5421 2020 0320 0021 4020 2520", "1220 3131 0320 4021 5021 1530 0121 4520 1020 0421 2321 3430 5221", "0220 3321 4221 0320 5131 4421 2031 3020 0021 1021 1520 3121 0421", "0220 3021 0321 2131 1021 1520 5321 4321 3421 1420 4020 0021", "0220 5421 5221 2421 1020 0021 1321 0421 2121 3420 3221 3520", "0220 4221 4120 0021 2520 3121 0430 4421 2320 2121 3020 5221", "1220 3530 5121 3420 1020 0421 3031 0121 5321 4020 2321", "1220 3130 2021 3320 5231 0520 3421 1320 0121 4520 4020", "0220 3420 2520 0320 4020 1030 0421 3221 5131 4520 3120 4221 2221"]];
const JAM_COLS = ["#ffb020", "#22b0a8", "#8f6fe0", "#5cbdf0", "#43b05c", "#f77fb0", "#ee8420", "#8f97a6", "#c9853f", "#3f86e0", "#a6c93a", "#e07fd0"];
const jamSeen = [];
function truckJam(ctx, cfg) {
  const [lo, hi] = cfg.lv, n = cfg.n || 3; let r = 0;
  (function round() {
    ctx.pips(r, n);
    if (r >= n) return ctx.done();
    const lvl = puzLevel("truckJam", lo, hi), bank = JAM[lvl - 1], fresh = bank.filter(s => !jamSeen.includes(s)), code = pick(fresh.length ? fresh : bank);
    jamSeen.push(code); if (jamSeen.length > 24) jamSeen.shift();
    const start = code.split(" ").map(s => [...s].map(Number)), vs = start.map(v => v.slice());
    const board = el("div", "jam", '<i class="jexit">➡️</i>'), bar = el("div", "row"), count = el("span", "jcount", "0"); let moves = 0, busy = false;
    const els = vs.map((v, i) => {
      const e = el("div", "jv" + (i ? "" : " fire") + (v[3] ? " vert" : "") + (v[2] === 3 ? " long" : ""), "<i></i><b></b>");
      e.style.setProperty("--c", i ? JAM_COLS[(i - 1) % JAM_COLS.length] : "#e5484d");
      e.setAttribute("role", "button"); e.setAttribute("aria-label", i ? "Truck" : "Fire truck");
      board.append(e); return e;
    });
    const place = (i, p) => { const v = vs[i], e = els[i], x = v[3] ? v[0] : p, y = v[3] ? p : v[1]; e.style.left = x * 100 / 6 + "%"; e.style.top = y * 100 / 6 + "%"; e.style.width = (v[3] ? 1 : v[2]) * 100 / 6 + "%"; e.style.height = (v[3] ? v[2] : 1) * 100 / 6 + "%"; };
    const free = i => {
      const g = Array(36).fill(-1); vs.forEach((v, k) => { for (let q = 0; q < v[2]; q++) g[(v[1] + (v[3] ? q : 0)) * 6 + v[0] + (v[3] ? 0 : q)] = k; });
      const v = vs[i], p = v[3] ? v[1] : v[0], cell = q => v[3] ? g[q * 6 + v[0]] : g[v[1] * 6 + q]; let a = p, b = p;
      while (a > 0 && cell(a - 1) < 0) a--;
      while (b + v[2] < 6 && cell(b + v[2]) < 0) b++;
      return [a, b];
    };
    els.forEach((e, i) => {
      let drag = null;
      e.onpointerdown = ev => { if (busy) return; e.setPointerCapture(ev.pointerId); const v = vs[i], [a, b] = free(i); drag = { at: v[3] ? ev.clientY : ev.clientX, p: v[3] ? v[1] : v[0], a, b, now: v[3] ? v[1] : v[0], q: board.clientWidth / 6 }; e.classList.add("held"); };
      e.onpointermove = ev => { if (!drag) return; drag.now = Math.max(drag.a, Math.min(drag.b, drag.p + ((vs[i][3] ? ev.clientY : ev.clientX) - drag.at) / drag.q)); place(i, drag.now); };
      e.onpointerup = e.onpointercancel = () => {
        if (!drag) return;
        const p = Math.round(drag.now), was = drag.p; drag = null; e.classList.remove("held");
        vs[i][vs[i][3] ? 1 : 0] = p; place(i, p);
        if (p !== was) { moves++; count.textContent = moves; sfx.pop(); }
        if (!i && p === 4) { busy = true; e.classList.add("out"); sfx.good(); say("The fire truck is out!"); puzUp("truckJam", lvl, hi); r++; ctx.later(round, 2000); }
      };
    });
    vs.forEach((v, i) => place(i, v[3] ? v[1] : v[0]));
    bar.append(el("span", "jlab", "Moves:"), count, btn("pill", "↩️ Start over", () => { if (busy) return; vs.forEach((v, i) => { v[0] = start[i][0]; v[1] = start[i][1]; place(i, v[3] ? v[1] : v[0]); }); moves = 0; count.textContent = 0; sfx.soft(); }));
    ctx.stage.replaceChildren(puzTag(lvl), board, bar);
    ctx.prompt("Slide the trucks out of the way. Get the red fire truck to the exit!");
  })();
}

/* ---- pipe path: turn the pipes so the water runs from the tap to the flower ---- */
const PIPE = [[3, 0], [3, 1], [4, 1], [4, 2], [5, 2], [6, 2]];
const turn = m => ((m << 1) | (m >> 3)) & 15, DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
function pipes(ctx, cfg) {
  const [lo, hi] = cfg.lv, n = cfg.n || 3; let r = 0;
  (function round() {
    ctx.pips(r, n);
    if (r >= n) return ctx.done();
    const lvl = puzLevel("pipes", lo, hi), [N, mode] = PIPE[lvl - 1], y0 = rnd(0, N - 1), y1 = rnd(0, N - 1), end = y1 * N + N - 1;
    /* a winding path from the left edge to the right edge */
    let path;
    (function walk(c, seen) { seen.push(c); if (c === end) { path = seen.slice(); return true; } for (const d of shuffle([0, 1, 2, 3])) { const x = c % N + DX[d], y = (c / N | 0) + DY[d], k = y * N + x; if (x < 0 || y < 0 || x >= N || y >= N || seen.includes(k)) continue; if (walk(k, seen)) return true; } seen.pop(); return false; })(y0 * N, []);
    const m = Array(N * N).fill(0), dirTo = (a, b) => b === a - N ? 0 : b === a + 1 ? 1 : b === a + N ? 2 : 3;
    path.forEach((c, i) => { const a = i ? dirTo(c, path[i - 1]) : 3, b = i < path.length - 1 ? dirTo(c, path[i + 1]) : 1; m[c] = (1 << a) | (1 << b); });
    const onPath = new Set(path);
    m.forEach((x, k) => { if (!onPath.has(k) && mode) m[k] = pick(mode > 1 ? [5, 3, 3, 7] : [5, 3, 3]); });
    const flow = () => { const wet = new Set(); if (m[y0 * N] & 8) { const q = [y0 * N]; wet.add(q[0]); while (q.length) { const c = q.shift(); for (let d = 0; d < 4; d++) { if (!(m[c] & 1 << d)) continue; const x = c % N + DX[d], y = (c / N | 0) + DY[d], k = y * N + x; if (x < 0 || y < 0 || x >= N || y >= N || wet.has(k) || !(m[k] & 1 << (d + 2) % 4)) continue; wet.add(k); q.push(k); } } } return wet; };
    const solved = w => w.has(end) && !!(m[end] & 2);
    do m.forEach((x, k) => { let t = x; range(0, rnd(0, 3)).forEach(() => t = turn(t)); m[k] = t; }); while (solved(flow()));
    const box = el("div", "pipes"), tiles = []; let busy = false;
    box.style.setProperty("--n", N);
    const sk = ctx.skin || {}, art = sk.pipe || ((mask, wet) => `<svg viewBox="0 0 40 40">${["M20 20V0", "M20 20H40", "M20 20V40", "M20 20H0"].filter((_, d) => mask & 1 << d).map(p => `<path d="${p}" stroke="#2b2350" stroke-width="17"/>`).join("")}${mask ? '<circle cx="20" cy="20" r="8.5" fill="#2b2350"/>' : ""}${["M20 20V0", "M20 20H40", "M20 20V40", "M20 20H0"].filter((_, d) => mask & 1 << d).map(p => `<path d="${p}" stroke="${wet ? "#5cbdf0" : "#c5ccd8"}" stroke-width="10"/>`).join("")}${mask ? `<circle cx="20" cy="20" r="5" fill="${wet ? "#5cbdf0" : "#c5ccd8"}"/>` : ""}</svg>`);
    const tap = el("div", "pend", sk.tap || "🚰"), flower = el("div", "pend", sk.sprout || "🌱");
    function draw() { const w = flow(); tiles.forEach((t, k) => { t.innerHTML = art(m[k], w.has(k)); }); tap.classList.toggle("wet", !!(m[y0 * N] & 8)); return w; }
    for (let y = 0; y < N; y++) {
      box.append(y === y0 ? tap : el("div", "pend"));
      for (let x = 0; x < N; x++) {
        const k = y * N + x, t = btn("ptile" + (m[k] ? "" : " none"), "", () => {
          if (busy || !m[k]) return;
          m[k] = turn(m[k]); sfx.pop();
          if (solved(draw())) { busy = true; flower.innerHTML = sk.flower || "🌻"; flower.classList.add("wet", "grow"); sfx.good(); say("The water made it. The flower can drink!"); puzUp("pipes", lvl, hi); r++; ctx.later(round, 2100); }
        }, "Pipe");
        tiles[k] = t; box.append(t);
      }
      box.append(y === y1 ? flower : el("div", "pend"));
    }
    draw();
    ctx.stage.replaceChildren(puzTag(lvl), box);
    ctx.prompt("Tap a pipe to turn it. Bring the water from the tap to the flower.");
  })();
}

/* ---- who lives where: use the clues to put each animal in its house ---- */
const WHO_HOUSES = [["red", "#e5484d"], ["blue", "#3f86e0"], ["yellow", "#ffcb2b"], ["green", "#43b05c"], ["purple", "#8f6fe0"]];
const WHO_PETS = [["fox", "🦊"], ["owl", "🦉"], ["rabbit", "🐰"], ["bear", "🐻"], ["frog", "🐸"]];
const WHO = [[3, ["in", "not"], 1], [3, ["in", "not", "next", "left"], 1], [4, ["in", "not", "next", "left", "end"], 2], [4, ["not", "next", "left", "end"], 0], [5, ["in", "not", "next", "left", "end"], 1]];
const permsOf = a => a.length < 2 ? [a] : a.flatMap((x, i) => permsOf(a.filter((_, j) => j !== i)).map(p => [x, ...p]));
function whoLives(ctx, cfg) {
  const [lo, hi] = cfg.lv, n = cfg.n || 2; let r = 0;
  (function round() {
    ctx.pips(r, n);
    if (r >= n) return ctx.done();
    const lvl = puzLevel("whoLives", lo, hi), [N, kinds, maxIn] = WHO[lvl - 1], houses = sample(WHO_HOUSES, N), pets = sample(WHO_PETS, N), all = permsOf(range(0, N - 1));
    const ok = (c, p) => c.t === "in" ? p[c.a] === c.h : c.t === "not" ? p[c.a] !== c.h : c.t === "next" ? Math.abs(p[c.a] - p[c.b]) === 1 : c.t === "left" ? p[c.a] < p[c.b] : p[c.a] === 0 || p[c.a] === N - 1;
    let clues;
    for (;;) {
      const sol = shuffle(range(0, N - 1)), pool = [];
      range(0, N - 1).forEach(a => { range(0, N - 1).forEach(h => pool.push({ t: "in", a, h }, { t: "not", a, h })); range(0, N - 1).forEach(b => { if (a !== b) pool.push({ t: "left", a, b }); if (a < b) pool.push({ t: "next", a, b }); }); pool.push({ t: "end", a }); });
      const fits = cs => all.filter(p => cs.every(c => ok(c, p))).length; clues = []; let left = all.length, ins = 0;
      for (const c of shuffle(pool.filter(c => kinds.includes(c.t) && ok(c, sol)))) {
        if (left === 1) break;
        if (c.t === "in" && ins >= maxIn) continue;
        const now = fits([...clues, c]); if (now < left) { clues.push(c); left = now; if (c.t === "in") ins++; }
      }
      if (left !== 1) continue;
      for (let i = clues.length - 1; i >= 0; i--) { const rest = clues.filter((_, j) => j !== i); if (fits(rest) === 1) clues = rest; }
      if (clues.length >= 2 && clues.length <= N + 2) break;
    }
    const sk = ctx.skin || {}, face = a => sk.pet ? sk.pet(pets[a][0]) : pets[a][1], nm = a => pets[a][0], hs = h => houses[h][0], chip = h => `<i class="hc" style="background:${houses[h][1]}"></i>`;
    const text = c => c.t === "in" ? `The ${nm(c.a)} lives in the ${hs(c.h)} house.` : c.t === "not" ? `The ${nm(c.a)} does not live in the ${hs(c.h)} house.` : c.t === "next" ? `The ${nm(c.a)} lives next to the ${nm(c.b)}.` : c.t === "left" ? `The ${nm(c.a)} lives somewhere to the left of the ${nm(c.b)}.` : `The ${nm(c.a)} lives in a house at one end.`;
    const icon = c => face(c.a) + (c.t === "in" ? ` ➡️ ${chip(c.h)}` : c.t === "not" ? ` 🚫 ${chip(c.h)}` : c.t === "next" ? ` ↔️ ${face(c.b)}` : c.t === "left" ? ` ⬅️ ${face(c.b)}` : " ⇤ ⇥");
    const list = el("div", "clues"), street = el("div", "street"), tray = el("div", "row wtray"), at = Array(N).fill(-1); let held = -1, busy = false;
    const cl = clues.map(c => { const b = btn("clue", `<span class="ci">${icon(c)}</span><span>${text(c)}</span>`, () => say(text(c)), "Hear this clue"); list.append(b); return b; });
    const hb = houses.map(([name, col], h) => {
      const b = btn("house", (sk.house || '<i class="roof"></i>') + '<span class="who"></span>', () => {
        if (busy) return;
        if (held < 0) { if (at[h] >= 0) { at[h] = -1; sfx.soft(); draw(); } return; }
        const from = at.indexOf(held); if (from >= 0) at[from] = -1;
        at[h] = held; held = -1; sfx.pop(); draw(); check();
      }, name + " house");
      b.style.setProperty("--c", col); street.append(b); return b;
    });
    const tb = pets.map(([name], a) => { const b = btn("scell pick", face(a), () => { if (busy) return; held = held === a ? -1 : a; draw(); }, name); tray.append(b); return b; });
    function draw() { hb.forEach((b, h) => { b.querySelector(".who").innerHTML = at[h] < 0 ? "" : face(at[h]); }); tb.forEach((b, a) => { b.classList.toggle("sel", held === a); b.classList.toggle("used", at.includes(a) && held !== a); }); cl.forEach(b => b.classList.remove("bad")); }
    function check() {
      if (at.includes(-1)) return;
      const p = []; at.forEach((a, h) => p[a] = h);
      const bad = clues.map((c, i) => ok(c, p) ? -1 : i).filter(i => i >= 0);
      if (bad.length) { bad.forEach(i => cl[i].classList.add("bad")); wrong(street); return say("Not quite. Look at the red clues and try again."); }
      busy = true; street.classList.add("won"); sfx.good(); say("Everyone is home!"); puzUp("whoLives", lvl, hi); r++; ctx.later(round, 2000);
    }
    draw();
    ctx.stage.replaceChildren(puzTag(lvl), list, street, tray);
    ctx.prompt("Read the clues. Tap an animal, then tap its house.");
  })();
}

/* ---- Build the Tower: a crane moves the floors of a building between three pads, one floor at a time.
   A bigger floor can never sit on a smaller one. Build the whole tower on the star pad.
   Levels: [floors, mixed-up start]. 3 floors takes 7 moves, 4 takes 15, 5 takes 31. ---- */
const BT_LV = [[3, 0], [4, 0], [5, 1], [5, 0]];
const BT_X = [112, 320, 528], BT_GROUND = 338, BT_H = 36;
function towerMove(ctx, cfg) {
  const [lo, hi] = cfg.lv, n = cfg.n || 1; let r = 0;
  (function round() {
    ctx.pips(r, n);
    if (r >= n) return ctx.done();
    const lvl = puzLevel("tower", lo, hi), [N, mixed] = BT_LV[lvl - 1], GOAL = 2;
    const code = p => p.reduce((t, v, i) => t + v * 3 ** i, 0), top = (p, a) => p.indexOf(a);
    const nexts = p => { const o = []; for (let a = 0; a < 3; a++) { const i = top(p, a); if (i < 0) continue; for (let b = 0; b < 3; b++) { const j = top(p, b); if (b !== a && (j < 0 || j > i)) { const q = p.slice(); q[i] = b; o.push([q, a, b]); } } } return o; };
    /* how many moves every layout is from the finished tower */
    const goal = Array(N).fill(GOAL), dist = new Map([[code(goal), 0]]);
    for (const q = [goal]; q.length;) { const p = q.shift(), d = dist.get(code(p)); nexts(p).forEach(([x]) => { if (!dist.has(code(x))) { dist.set(code(x), d + 1); q.push(x); } }); }
    let start = Array(N).fill(0);
    if (mixed) do start = range(0, N - 1).map(() => rnd(0, 2)); while (dist.get(code(start)) < 17 || dist.get(code(start)) > 24 || start[N - 1] === GOAL || new Set(start).size < 3);
    const best = dist.get(code(start));
    let pos = start.slice(), held = -1, from = 0, crane = 0, moves = 0, hist = [], busy = false, told = 0;
    const wOf = i => 62 + i * 26;
    const floor = i => {
      const w = wOf(i), c = ["#3f9be8", "#f77fb0", "#ee8420", "#5fb04a", "#8f6fe0"][i % 5], k = i + 2, gap = (w - 16) / k;
      const wins = range(0, k - 1).map(j => `<rect x="${(-w / 2 + 8 + j * gap + (gap - 11) / 2).toFixed(1)}" y="-9" width="11" height="15" rx="2.5" fill="#cfeefc" stroke="#2b2350" stroke-width="2"/>`).join("");
      const roof = i ? "" : `<path d="M-37 -17L0 -40L37 -17Z" fill="#c9503f" stroke="#2b2350" stroke-width="4" stroke-linejoin="round"/><path d="M0 -40V-58" stroke="#2b2350" stroke-width="3.5" stroke-linecap="round"/><path d="M0 -58L17 -52L0 -46Z" fill="#ffd21f" stroke="#2b2350" stroke-width="2.5" stroke-linejoin="round"/>`;
      return `<g class="btblk" data-i="${i}">${roof}<rect x="${-w / 2}" y="-17" width="${w}" height="34" rx="6" fill="${c}" stroke="#2b2350" stroke-width="4"/><rect x="${-w / 2 + 5}" y="-14" width="${w - 10}" height="4" rx="2" fill="#fff" opacity=".4"/>${wins}<rect x="${-w / 2 + 3}" y="11" width="${w - 6}" height="4" fill="#2b2350" opacity=".16"/></g>`;
    };
    const pad = a => `<g class="btpad${a === GOAL ? " goal" : ""}" data-a="${a}" role="button" tabindex="0" aria-label="${a === GOAL ? "Star pad" : "Pad " + (a + 1)}">
      <rect x="${BT_X[a] - 100}" y="66" width="200" height="318" fill="transparent"/>
      <rect class="slab" x="${BT_X[a] - 96}" y="${BT_GROUND - 2}" width="192" height="24" rx="7" fill="${a === GOAL ? "#7fd08a" : "#c9ced9"}" stroke="#2b2350" stroke-width="4"/>
      ${a === GOAL ? `<path transform="translate(${BT_X[a]} ${BT_GROUND + 10}) scale(.62)" d="M0 -14L4.1 -4.9L14 -4.3L6.4 2.2L8.7 12L0 6.8L-8.7 12L-6.4 2.2L-14 -4.3L-4.1 -4.9Z" fill="#ffd21f" stroke="#2b2350" stroke-width="3" stroke-linejoin="round"/>` : `<path d="M${BT_X[a] - 60} ${BT_GROUND + 10}h120" stroke="#2b2350" stroke-width="3" stroke-dasharray="10 9" stroke-linecap="round" opacity=".35"/>`}</g>`;
    const scene = el("div", "btscene");
    scene.innerHTML = `<svg viewBox="0 0 640 400" role="img" aria-label="Building site with three pads and a crane">
      <defs><linearGradient id="btsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd8fb"/><stop offset="1" stop-color="#e6f6ff"/></linearGradient><clipPath id="btclip"><rect width="640" height="400" rx="22"/></clipPath></defs>
      <g clip-path="url(#btclip)"><rect width="640" height="400" fill="url(#btsky)"/>
      <g fill="#fff" opacity=".95"><ellipse cx="150" cy="118" rx="44" ry="15"/><ellipse cx="176" cy="106" rx="28" ry="15"/><ellipse cx="470" cy="150" rx="50" ry="16"/><ellipse cx="444" cy="138" rx="28" ry="15"/></g>
      <path d="M0 300Q110 236 240 284T470 270T640 290V400H0Z" fill="#a9dc8c"/><path d="M0 322Q160 286 330 314T640 304V400H0Z" fill="#8ccb72"/>
      <rect y="352" width="640" height="48" fill="#d9a465"/><path d="M0 352H640" stroke="#2b2350" stroke-width="4"/>
      <g fill="#b98447">${range(0, 13).map(i => `<ellipse cx="${24 + i * 46}" cy="${372 + i % 3 * 8}" rx="${6 + i % 2 * 3}" ry="2.6"/>`).join("")}</g>
      <g stroke="#2b2350" stroke-width="3" stroke-linejoin="round">${[214, 424].map(x => `<path d="M${x} 352l7 -24h4l7 24Z" fill="#ff8a3a"/><path d="M${x + 3.6} 340h10.8" stroke="#fff" stroke-width="3.5"/>`).join("")}</g>
      <g stroke="#2b2350" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <rect x="14" y="40" width="22" height="312" fill="#ffcb2b"/><path d="M14 80l22 34M36 80l-22 34M14 150l22 34M36 150l-22 34M14 220l22 34M36 220l-22 34M14 290l22 34M36 290l-22 34" stroke-width="2.5" fill="none"/>
        <rect x="6" y="30" width="628" height="18" rx="5" fill="#ffcb2b"/><path d="${range(0, 14).map(i => `M${50 + i * 40} 46l20 -14l20 14`).join("")}" stroke-width="2.5" fill="none"/>
        <rect x="4" y="50" width="42" height="30" rx="6" fill="#ffe27a"/><rect x="11" y="56" width="16" height="14" rx="3" fill="#cfeefc" stroke-width="3"/></g>
      ${[0, 1, 2].map(pad).join("")}
      <g class="bttrol"><path class="btcable" d="M0 52V84" stroke="#2b2350" stroke-width="3.5"/><rect x="-20" y="42" width="40" height="15" rx="5" fill="#e5484d" stroke="#2b2350" stroke-width="4"/><path d="M-7 84h14v7a7 7 0 0 1 -14 0Z" fill="#8f97a6" stroke="#2b2350" stroke-width="3" stroke-linejoin="round"/></g>
      ${range(0, N - 1).map(floor).join("")}</g></svg>`;
    const svg = scene.firstChild, blk = [...svg.querySelectorAll(".btblk")], pads = [...svg.querySelectorAll(".btpad")], trol = svg.querySelector(".bttrol");
    const stat = el("div", "btstat"), bar = el("div", "row btbar");
    function draw() {
      for (let a = 0; a < 3; a++) range(0, N - 1).filter(i => pos[i] === a).reverse().forEach((i, h) => { blk[i].style.transform = `translate(${BT_X[a]}px, ${BT_GROUND - 2 - (h + .5) * BT_H}px)`; blk[i].classList.remove("held"); });
      if (held >= 0) { blk[held].style.transform = `translate(${BT_X[crane]}px, ${held ? 112 : 150}px)`; blk[held].classList.add("held"); }
      trol.style.transform = `translate(${BT_X[crane]}px, 0px)`; trol.classList.toggle("has", held >= 0);
      stat.innerHTML = `Moves <b>${moves}</b><i>Fewest ${best}</i>`;
    }
    const putBack = () => { if (held >= 0) { pos[held] = from; crane = from; held = -1; } };
    function tap(a) {
      if (busy) return;
      if (held < 0) {
        const i = top(pos, a);
        if (i < 0) return wrong(pads[a]);
        held = i; from = crane = a; pos[i] = -1; sfx.pop(); return draw();
      }
      if (a === from) { putBack(); sfx.pop(); return draw(); }
      const j = top(pos, a);
      if (j >= 0 && j < held) { wrong(blk[held]); if (Date.now() - told > 5000) { told = Date.now(); say("That floor is too big to go there. A big floor can never sit on a smaller one."); } return; }
      hist.push([held, from]); pos[held] = a; crane = a; held = -1; moves++; sfx.pop(); draw();
      if (pos.every(v => v === GOAL)) {
        busy = true; sfx.good(); scene.classList.add("won"); puzUp("tower", lvl, hi); r++;
        say(moves <= best ? "You built the tower in the fewest moves! That is great thinking!" : "You built the tower! Next time, try to use fewer moves.");
        ctx.later(round, 3600);
      }
    }
    pads.forEach((g, a) => { g.addEventListener("click", () => tap(a)); g.addEventListener("keydown", ev => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); tap(a); } }); });
    bar.append(stat,
      ib("↩️", "Undo", () => { if (busy) return; if (held >= 0) putBack(); else if (hist.length) { const [i, a] = hist.pop(); pos[i] = a; crane = a; moves--; } else return; sfx.pop(); draw(); }),
      ib("💡", "Hint", () => {
        if (busy) return; putBack(); draw();
        const d = dist.get(code(pos)), m = nexts(pos).find(([x]) => dist.get(code(x)) === d - 1); if (!m) return;
        say("Here is a good move. Watch the pads light up.");
        pads[m[1]].classList.add("glow"); ctx.later(() => pads[m[2]].classList.add("glow"), 900); ctx.later(() => pads.forEach(g => g.classList.remove("glow")), 2800);
      }),
      ib("🔄", "Start over", () => { if (busy) return; pos = start.slice(); held = -1; crane = 0; moves = 0; hist = []; sfx.pop(); draw(); }));
    draw();
    ctx.stage.replaceChildren(puzTag(lvl), scene, bar);
    ctx.prompt(mixed ? "The floors are mixed up. Build the whole tower on the star pad. Tap a pad to lift its top floor, then tap where it goes. A big floor can never sit on a smaller one."
      : "Move the whole tower to the star pad. Tap a pad to lift its top floor, then tap where it goes. A big floor can never sit on a smaller one.");
  })();
}

addTo(4, A("puzzle", "🐸", "Picture Sudoku", sudoku, { lv: [1, 4] }), A("puzzle", "🚰", "Pipe Path", pipes, { lv: [1, 2] }), A("puzzle", "🚒", "Truck Jam", truckJam, { lv: [1, 2] }));
addTo(5, A("puzzle", "🐸", "Picture Sudoku", sudoku, { lv: [2, 7] }), A("puzzle", "🚰", "Pipe Path", pipes, { lv: [1, 3] }), A("puzzle", "🚒", "Truck Jam", truckJam, { lv: [1, 3] }), A("puzzle", "🔺", "Number Pyramid", pyramid, { lv: [1, 2] }));
addTo(6, A("puzzle", "🐸", "Picture Sudoku", sudoku, { lv: [5, 9] }), A("puzzle", "🚰", "Pipe Path", pipes, { lv: [3, 5] }), A("puzzle", "🚒", "Truck Jam", truckJam, { lv: [2, 5] }), A("puzzle", "🔺", "Number Pyramid", pyramid, { lv: [1, 4] }), A("puzzle", "🏠", "Who Lives Where", whoLives, { lv: [1, 3] }));
addTo(7, A("puzzle", "🐸", "Sudoku", sudoku, { lv: [5, 11] }), A("puzzle", "🚰", "Pipe Path", pipes, { lv: [3, 6] }), A("puzzle", "🚒", "Truck Jam", truckJam, { lv: [3, 6] }), A("puzzle", "🔺", "Number Pyramid", pyramid, { lv: [2, 6] }), A("puzzle", "🏠", "Who Lives Where", whoLives, { lv: [1, 5] }));
