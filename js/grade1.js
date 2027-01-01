"use strict";
/* The 7–8 room (first grade). Three levels: blossom, green apple, red apple.
   Inside the app the levels are kept as "ages" 8, 9 and 10.
   The reading, math, science and thinking shelves live in their own files (g1-*.js);
   this file adds writing, drawing, the carried-over games, and puts the room together. */

/* ---------- writing pad pages for this room ---------- */
Object.assign(STROKES, { ".": [18, "M9 96V97"], "?": [58, "M8 22C10 -8 52 -6 50 22C48 44 28 44 28 70", "M28 96V97"], ",": [20, "M12 94L7 112"], "!": [22, "M11 0V70", "M11 96V97"] });
Object.assign(PADS, {
  g1w1: { name: "Words", g1: true, list: ["cat", "dog", "sun", "hat", "bed", "pig", "bus", "box", "cup", "fox", "red", "run"] },
  g1w2: { name: "Words", g1: true, list: ["fish", "frog", "tree", "ship", "duck", "star", "jump", "truck", "plant", "green", "sleep", "happy"] },
  g1w3: { name: "Sight words", g1: true, list: ["the", "and", "said", "was", "you", "they", "have", "what", "where", "there", "because", "friend"] },
  g1s1: { name: "Sentences", g1: true, list: ["I see a dog.", "The sun is hot.", "A pig is pink.", "I can run.", "We like to hop.", "The bus is big."] },
  g1s2: { name: "Sentences", g1: true, list: ["The frog can jump.", "I see a red truck.", "We plant a seed.", "My dog is happy.", "Rain helps plants.", "A duck can swim."] },
  g1s3: { name: "Sentences", g1: true, list: ["Where is my hat?", "They went to the park.", "I like to read books.", "What did you see?", "The seed grew tall.", "We built a big tower."] },
  g1n1: { name: "Numbers", g1: true, list: ["10", "11", "12", "15", "18", "20", "25", "30", "40", "50"] },
  g1n2: { name: "Numbers", g1: true, list: ["34", "47", "52", "68", "75", "81", "90", "99", "100"] },
  g1n3: { name: "Numbers", g1: true, list: ["101", "105", "110", "112", "115", "118", "119", "120"] }
});

/* ---------- Free Drawing Pad: crayons, three tips, an eraser and undo ---------- */
const G1_INKS = { black: "#2b2350", brown: "#91613c", red: "#e8433f", orange: "#ff8c32", yellow: "#ffcb2b", green: "#43b05c", blue: "#2f7fe0", purple: "#8d5bd0", pink: "#f77fb0" };
function g1Draw(ctx, cfg = {}) {
  const wrap = el("div", "g1draw"), cv = el("canvas", "board g1paper"), g = cv.getContext("2d"), dpr = Math.min(2, devicePixelRatio || 1);
  const inks = el("div", "tools g1inks"), tools = el("div", "tools");
  wrap.append(cv, inks, tools); ctx.stage.append(wrap);
  let W = 0, H = 0, col = G1_INKS.black, tip = 7, rub = false, strokes = cfg.resume ? cfg.resume.state.strokes.map(s => ({ ...s })) : [], cur = null;
  const keeper = artKeeper(ctx, cfg.resume, () => { if (!strokes.length || !cv.isConnected) return null; const c = copyCanvas(cv); return { title: "Drawing", state: { strokes: strokes.map(s => ({ ...s, pts: s.pts.map(q => q.map(v => Math.round(v * 1e4) / 1e4)) })) }, img: async () => artFlat([c], c.width, c.height, "#fffdf6") }; });
  function size() {
    const box = ctx.stage.getBoundingClientRect();
    W = Math.max(220, Math.min(920, box.width - 16)); H = Math.max(170, Math.min(560, box.height - inks.offsetHeight - tools.offsetHeight - 110));
    cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + "px"; cv.style.height = H + "px";
    paint();
  }
  function line(s) {
    g.globalCompositeOperation = s.rub ? "destination-out" : "source-over";
    g.strokeStyle = s.col; g.lineWidth = s.tip * W / 700; g.lineCap = g.lineJoin = "round";
    g.beginPath(); s.pts.forEach(([x, y], i) => i ? g.lineTo(x * W, y * H) : g.moveTo(x * W, y * H));
    if (s.pts.length === 1) g.lineTo(s.pts[0][0] * W + .1, s.pts[0][1] * H);
    g.stroke();
  }
  function paint() { g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); strokes.forEach(line); g.globalCompositeOperation = "source-over"; }
  const at = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height]; };
  cv.addEventListener("pointerdown", e => { cv.setPointerCapture(e.pointerId); cur = { col, tip: rub ? tip * 3 : tip, rub, pts: [at(e)] }; strokes.push(cur); line(cur); keeper.touch(); });
  cv.addEventListener("pointermove", e => { if (!cur) return; cur.pts.push(at(e)); line({ ...cur, pts: cur.pts.slice(-2) }); });
  ["pointerup", "pointercancel"].forEach(t => cv.addEventListener(t, () => { if (cur) keeper.touch(); cur = null; g.globalCompositeOperation = "source-over"; }));
  const inkBtns = [], tipBtns = [];
  const rubBtn = ib("🧽", "Eraser", () => { rub = true; mark(); });
  function mark() { inkBtns.forEach(b => b.classList.toggle("on", !rub && b.dataset.c === col)); tipBtns.forEach(b => b.classList.toggle("on", +b.dataset.t === tip)); rubBtn.classList.toggle("on", rub); }
  Object.entries(G1_INKS).forEach(([n, c]) => { const b = btn("ink", "", () => { col = c; rub = false; mark(); }, n + " crayon"); b.style.setProperty("--b", c); b.dataset.c = c; inkBtns.push(b); inks.append(b); });
  [[3, "Thin tip"], [7, "Medium tip"], [15, "Thick tip"]].forEach(([t, name]) => { const b = btn("pill tipb", `<i style="--t:${Math.max(3, t)}px"></i>`, () => { tip = t; mark(); }, name); b.dataset.t = t; tipBtns.push(b); tools.append(b); });
  tools.append(rubBtn, ib("↩️", "Undo", () => { strokes.pop(); paint(); keeper.touch(); sfx.soft(); }), ib("🗑️", "New page", () => { keeper.fresh(); strokes = []; paint(); sfx.soft(); }));
  mark();
  ctx.later(size, 0);
  const onSize = () => { if (cv.isConnected) size(); };
  addEventListener("resize", onSize); ctx.onExit(() => removeEventListener("resize", onSize));
  ctx.prompt(pick(["Draw anything you like.", "Draw something you saw today.", "Draw your favorite animal."]));
  ctx.freeplay();
}

/* ---------- Grid Copy and Mirror Drawing: pictures made of colored squares ---------- */
const G1_PIX = { r: "#e8433f", o: "#ff8c32", y: "#ffcb2b", g: "#43b05c", b: "#2f7fe0", p: "#8d5bd0", k: "#f77fb0", n: "#91613c", d: "#2b2350" };
const G1_PIX_NAME = { r: "red", o: "orange", y: "yellow", g: "green", b: "blue", p: "purple", k: "pink", n: "brown", d: "black" };
const G1_COPY = {
  4: [["house", [".rr.", "rrrr", "yyyy", "ybby"]], ["sailboat", [".y..", ".yy.", "nnnn", ".nn."]], ["flower", [".kk.", "kyyk", ".kk.", ".g.."]], ["apple", ["..g.", ".rr.", "rrrr", ".rr."]]],
  6: [["fish", ["......", ".oo..o", "oooooo", "odoooo", ".oo..o", "......"]], ["tree", ["..gg..", ".gggg.", "gggggg", ".gggg.", "..nn..", "..nn.."]],
    ["dump truck", ["......", "yyyy..", "yyyyrr", "yyyyrb", "rrrrrr", ".d..d."]], ["sailboat", ["..y...", "..yy..", "..yyy.", "..n...", "nnnnnn", "bbbbbb"]]],
  8: [["fire truck", ["........", "....nnnn", "rrrrrrr.", "rrrrrbbr", "rrrrrbbr", "rrrrrrrr", ".dd..dd.", "........"]],
    ["sunflower", ["..yyyy..", ".yynnyy.", ".ynnnny.", ".yynnyy.", "..yyyy..", "...gg...", "..ggg...", "...gg..."]],
    ["house", ["...rr...", "..rrrr..", ".rrrrrr.", "rrrrrrrr", ".yyyyyy.", ".ybyyby.", ".yynnyy.", ".yynnyy."]]]
};
const G1_MIRROR = {
  1: [["butterfly", ["p....p", "pk..kp", "pkddkp", "pkddkp", "pk..kp", "p....p"]], ["leaf", ["..gg..", ".gggg.", "gggggg", "gggggg", ".gggg.", "..nn.."]], ["apple", ["..nn..", ".rrrr.", "rrrrrr", "rrrrrr", ".rrrr.", "..rr.."]]],
  2: [["butterfly", ["pp....pp", "pkp..pkp", "pkkddkkp", ".pkddkp.", ".pkddkp.", "pkkddkkp", "pkp..pkp", "pp....pp"]],
    ["tree", ["...gg...", "..gggg..", ".gggggg.", "gggggggg", ".gggggg.", "...nn...", "...nn...", "..nnnn.."]],
    ["house", ["...rr...", "..rrrr..", ".rrrrrr.", "rrrrrrrr", ".yyyyyy.", ".ybyyby.", ".yynnyy.", ".yynnyy."]]],
  3: [["flower", [".kk..kk.", "kkkkkkkk", "kkkyykkk", ".kkyykk.", "..kkkk..", "...gg...", ".gggggg.", "...gg..."]],
    ["ladybug", ["..d..d..", "...dd...", ".rrddrr.", "rdrddrdr", "rrrddrrr", "rdrddrdr", ".rrddrr.", "..r..r.."]],
    ["butterfly", ["bb....bb", "byb..byb", "byyddyyb", ".byddyb.", ".byddyb.", "byyddyyb", "byb..byb", "bb....bb"]]]
};
function g1Grid(ctx, cfg) {
  const rounds = cfg.n || 2, pool = shuffle(cfg.mirror ? G1_MIRROR[cfg.lv] : G1_COPY[cfg.size]);
  let r = 0;
  (function round() {
    ctx.pips(r, rounds);
    if (r >= rounds) return ctx.done();
    const [name, rows] = pool[r % pool.length], N = rows.length, want = rows.map(x => [...x]), half = N / 2;
    const fixed = (y, x) => cfg.mirror && x < half, mine = want.map((row, y) => row.map((c, x) => fixed(y, x) ? c : "."));
    const keys = [...new Set(want.flat().filter(c => c !== "."))];
    let ink = keys[0], down = false, done = false;
    const wrap = el("div", "g1grids" + (cfg.mirror ? " mirror" : "")), pal = el("div", "tools g1pal");
    const grid = (cls) => { const g = el("div", "g1grid " + cls); g.style.setProperty("--n", N); return g; };
    const cellEls = [];
    const paintCell = (e, c) => { e.style.background = c === "." ? "" : G1_PIX[c]; e.classList.toggle("on", c !== "."); };
    const board = grid("mine");
    want.forEach((row, y) => row.forEach((c, x) => {
      const e = el("i", "g1cell" + (fixed(y, x) ? " fix" : ""));
      e.dataset.y = y; e.dataset.x = x; paintCell(e, mine[y][x]);
      /* a guide for beginners: a faint dot of the right color in each square to fill */
      if (cfg.mirror && !fixed(y, x) && c !== "." && cfg.lv === 1) { e.classList.add("hint"); e.style.setProperty("--h", G1_PIX[c]); }
      cellEls.push(e); board.append(e);
    }));
    function put(e) {
      if (done || !e || !e.classList || !e.classList.contains("g1cell") || e.classList.contains("fix") || !board.contains(e)) return;
      const y = +e.dataset.y, x = +e.dataset.x;
      if (mine[y][x] === ink) return;
      mine[y][x] = ink; paintCell(e, ink); e.classList.remove("bad");
      if (mine.every((row, yy) => row.every((c, xx) => c === want[yy][xx]))) finish();
    }
    board.addEventListener("pointerdown", e => { down = true; sfx.pop(); put(e.target); e.preventDefault(); });
    board.addEventListener("pointermove", e => { if (down) put(document.elementFromPoint(e.clientX, e.clientY)); });
    const up = () => { down = false; };
    addEventListener("pointerup", up); addEventListener("pointercancel", up); ctx.onExit(() => { removeEventListener("pointerup", up); removeEventListener("pointercancel", up); });
    const palBtns = [];
    const pick1 = (k, b) => { ink = k; palBtns.forEach(x => x.classList.toggle("on", x === b)); };
    keys.forEach(k => { const b = btn("ink", "", () => pick1(k, b), G1_PIX_NAME[k]); b.style.setProperty("--b", G1_PIX[k]); palBtns.push(b); pal.append(b); });
    const rubber = ib("🧽", "Eraser", () => pick1(".", rubber)); palBtns.push(rubber); pal.append(rubber);
    pal.append(ib("🔍", "Check", () => {
      const bad = cellEls.filter(e => !e.classList.contains("fix") && mine[+e.dataset.y][+e.dataset.x] !== want[+e.dataset.y][+e.dataset.x]);
      if (!bad.length) return finish();
      bad.forEach(e => { e.classList.remove("bad"); void e.offsetWidth; e.classList.add("bad"); });
      sfx.soft(); say(bad.length === 1 ? "One square to fix." : "Some squares to fix. Look at the wobbly ones.");
    }));
    palBtns[0].classList.add("on");
    if (cfg.mirror) { wrap.append(board); board.classList.add("fold"); }
    else {
      const model = grid("model");
      want.forEach(row => row.forEach(c => { const e = el("i", "g1cell"); paintCell(e, c); model.append(e); }));
      wrap.append(model, el("span", "g1arrow", "➜"), board);
    }
    function finish() {
      if (done) return; done = true; sfx.good(); burst(board); board.classList.add("won");
      say(`You made ${/^[aeiou]/.test(name) ? "an" : "a"} ${name}!`);
      r++; ctx.later(round, 2300);
    }
    ctx.stage.replaceChildren(wrap, pal);
    ctx.prompt(cfg.mirror ? "Finish the picture. Make the right side match the left side, like a mirror." : "Copy the picture, square by square.");
  })();
}

/* ---------- the room ---------- */
const g1Pad = (icon, name, set) => A("write", icon, name, writingPad, { set, only: true });
const G1_MINE = {
  1: [
    g1Pad("✏️", "Write Words", "g1w1"), g1Pad("📝", "Write a Sentence", "g1s1"), g1Pad("🔢", "Write Numbers", "g1n1"), g1Pad("🖋️", "Cursive Letters", "clower"),
    A("art", "🖍️", "Free Drawing Pad", g1Draw), A("art", "🔲", "Grid Copy", g1Grid, { size: 4, n: 3 }), A("art", "🦋", "Mirror Drawing", g1Grid, { mirror: true, lv: 1 }),
    A("art", "➕", "Color by Sums", coloring, { numbers: "sums" }), ...ART.filter(a => a.eng === "coloring"),
    A("play", "🧩", "Jigsaw Puzzle", jigsaw, { lv: [2, 4] }), A("play", "🔎", "Spot the Difference", sceneDiff, { diffs: 4, n: 3 }),
    A("play", "🐝", "Bee Maze", maze, { size: 10, pics: ["🐝", "🌻"], say: "Help the bee find the flower." }), A("play", "✨", "Dots by Tens", dotToDot, { by: 10 }),
    A("play", "🃏", "Word Memory", memory, wordPairs(WORDS7, 6)), A("play", "🪨", "Load the Truck", loadTruck, { ...loadSumQ(12), n: 4, pile: 15 }), A("play", "🦩", "Move Your Body", moveBreak, { n: 3, times: 10 }),
    A("kitchen", "🍲", "Big Recipe", stove, { n: 2, big: true, stir: true }), A("kitchen", "🍕", "Pizza Shop", pizza, { n: 2, tops: 3, count: [3, 8] }),
    A("puzzle", "🐸", "Sudoku", sudoku, { lv: [5, 8] }), A("puzzle", "🔺", "Number Pyramid", pyramid, { lv: [2, 4] }), A("puzzle", "🚒", "Truck Jam", truckJam, { lv: [3, 5] }), A("puzzle", "🏗️", "Build the Tower", towerMove, { lv: [1, 2], n: 2 })
  ],
  2: [
    g1Pad("✏️", "Write Words", "g1w2"), g1Pad("📝", "Write a Sentence", "g1s2"), g1Pad("🔢", "Write Numbers", "g1n2"), g1Pad("🖋️", "Cursive Capitals", "cupper"),
    A("art", "🖍️", "Free Drawing Pad", g1Draw), A("art", "🔲", "Grid Copy", g1Grid, { size: 6 }), A("art", "🦋", "Mirror Drawing", g1Grid, { mirror: true, lv: 2 }),
    A("play", "🧩", "Jigsaw Puzzle", jigsaw, { lv: [3, 5] }), A("play", "🔎", "Spot the Difference", sceneDiff, { diffs: 5, n: 3 }),
    A("play", "🚒", "Fire Truck Maze", maze, { size: 12, pics: ["🚒", "🏠"], say: "Drive the fire truck to the house." }), A("play", "✨", "Dots by Fives", dotToDot, { by: 5 }),
    A("play", "🃏", "Math Memory", memory, sumPairs(8)), A("play", "🪨", "Load the Truck", loadTruck, { ...loadSumQ(16), n: 5, pile: 18 }),
    A("kitchen", "🍲", "Big Recipe", stove, { n: 3, big: true, stir: true }), A("kitchen", "🧑‍🍳", "My Own Pizza", pizza, { n: 2, free: true }),
    A("puzzle", "🐸", "Sudoku", sudoku, { lv: [7, 10] }), A("puzzle", "🔺", "Number Pyramid", pyramid, { lv: [3, 5] }), A("puzzle", "🚒", "Truck Jam", truckJam, { lv: [4, 6] }), A("puzzle", "🏗️", "Build the Tower", towerMove, { lv: [2, 3] })
  ],
  3: [
    g1Pad("✏️", "Write Sight Words", "g1w3"), g1Pad("📝", "Write a Sentence", "g1s3"), g1Pad("🔢", "Write Numbers to 120", "g1n3"), g1Pad("💌", "Cursive Words", "cwords"),
    A("art", "🖍️", "Free Drawing Pad", g1Draw), A("art", "🔲", "Grid Copy", g1Grid, { size: 8 }), A("art", "🦋", "Mirror Drawing", g1Grid, { mirror: true, lv: 3 }),
    A("play", "🧩", "Jigsaw Puzzle", jigsaw, { lv: [4, 5] }), A("play", "🔎", "Spot the Difference", sceneDiff, { diffs: 5, n: 4 }),
    A("play", "🚀", "Space Maze", maze, { size: 12, pics: ["🚀", "🪐"], say: "Fly the rocket to Saturn." }), A("play", "✨", "Dots by Twos", dotToDot, { by: 2 }),
    A("play", "🚒", "Fire Truck Ladder", rescue, { ...rescueSumQ, floors: 6, n: 5, numbers: true }), A("play", "🪨", "Load the Truck", loadTruck, { ...loadSumQ(20), n: 5, pile: 22 }),
    A("kitchen", "👩‍🍳", "My Big Recipe", stove, { n: 2, free: true, want: 5, stir: true }), A("kitchen", "🍕", "Pizza Shop", pizza, { n: 3, tops: 3, count: [4, 9] }),
    A("puzzle", "🐸", "Sudoku", sudoku, { lv: [9, 11] }), A("puzzle", "🔺", "Number Pyramid", pyramid, { lv: [4, 6] }), A("puzzle", "🚒", "Truck Jam", truckJam, { lv: [5, 6] }), A("puzzle", "🏗️", "Build the Tower", towerMove, { lv: [3, 4] })
  ]
};
/* the shelves written in the other g1 files join in when they are present */
const g1Shelf = (name, lv) => { try { const s = (0, eval)(name); return (s && s[lv]) || []; } catch (e) { return []; } };
[[8, "🌸", "#12908a"], [9, "🍏", "#2456b8"], [10, "🍎", "#c8402f"]].forEach(([age, plant, color], i) => {
  const lv = i + 1;
  AGES.push({ age, plant, color, acts: [...g1Shelf("G1_READ", lv), ...g1Shelf("G1_WRITE", lv), ...g1Shelf("G1_MATH", lv), ...g1Shelf("G2_MATH", lv), ...g1Shelf("G3_MATH", lv), ...g1Shelf("G1_SCI", lv), ...g1Shelf("G1_THINK", lv), ...G1_MINE[lv]] });
});
/* easier thinking games for the 5–7 room */
[5, 6, 7].forEach(age => { const more = g1Shelf("G1_THINK_YOUNG", age); if (more.length) AGES.find(a => a.age === age).acts.push(...more); });
