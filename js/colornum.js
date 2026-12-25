"use strict";
/* More colour-by-number pages, in three steps of difficulty.
   HELD BACK: this file is not listed in index.html yet. To put it in the game, add
   <script src="js/colornum.js"></script> after grade1.js, once its lines are recorded.
   2–4 room: a few big parts, 2 to 4 crayons.  5–7 room: 7 to 12 parts, 4 to 6 crayons.
   7–8 room: 12 to 18 parts, up to 9 crayons, and a sum to work out on every part. */
{
  const wheelKey = (x, hub = "gray") => [["black", x, 137.5, 7], hub];
  const ring = (c, k, n, r, cx, cy, size = 7) => [c, +(cx + r * Math.cos((k / n) * 2 * Math.PI - Math.PI / 2)).toFixed(1), +(cy + r * Math.sin((k / n) * 2 * Math.PI - Math.PI / 2) + 2).toFixed(1), size];
  /* ---- new drawings: fruit and space ---- */
  const dots = (pts, r = 3) => pts.map(([x, y]) => `<circle class="dot" cx="${x}" cy="${y}" r="${r}"/>`).join("");
  BOOKS.garden.push(
    ["banana", '<path d="M38 58L34 40L50 38L60 52Z"/><path d="M38 58C44 132 108 174 172 152C180 149 180 138 172 136C122 142 80 112 60 52C56 44 40 46 38 58Z"/><circle cx="174" cy="144" r="7"/>', 1],
    ["orange", '<rect x="97" y="26" width="6" height="20"/><ellipse cx="122" cy="34" rx="20" ry="9" transform="rotate(-20 122 34)"/><circle cx="100" cy="114" r="70"/>' + dots([[100, 62]]), 1],
    ["strawberry", '<path d="M100 184C60 152 34 112 44 80C52 56 82 56 100 66C118 56 148 56 156 80C166 112 140 152 100 184Z"/><path d="M100 66L68 40L95 50L100 24L105 50L132 40Z"/>' + dots([[78, 96], [122, 96], [100, 112], [72, 124], [128, 124], [86, 150], [114, 150], [100, 168]]), 1],
    ["watermelon", '<path d="M18 70A82 82 0 0 0 182 70Z"/><path d="M34 70A66 66 0 0 0 166 70Z"/>' + dots([[66, 96], [100, 104], [134, 96], [84, 120], [116, 120]], 3.5), 1],
    ["grapes", '<rect x="96" y="18" width="7" height="30"/><path d="M104 40C124 18 156 26 162 50C142 62 116 60 104 40Z"/>' + [[64, 62], [92, 62], [120, 62], [148, 62], [78, 88], [106, 88], [134, 88], [92, 114], [120, 114], [106, 140]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="15"/>`).join("")],
    ["pineapple", '<path d="M92 80Q60 76 42 50Q78 54 98 78Z"/><path d="M108 80Q140 76 158 50Q122 54 102 78Z"/><path d="M96 76Q70 56 62 22Q92 40 100 74Z"/><path d="M104 76Q130 56 138 22Q108 40 100 74Z"/><path d="M100 74Q86 40 100 8Q114 40 100 74Z"/><ellipse cx="100" cy="130" rx="46" ry="58"/><path class="ln" d="M66 98L134 166M62 126L112 182M88 78L140 134M134 98L66 166M138 126L88 182M112 78L60 134"/>'],
    ["fruit bowl", ground(184) + '<path d="M40 106C52 44 128 28 166 72C130 54 84 62 62 112Z"/><path d="M100 44C88 44 90 64 82 76C70 94 82 116 100 116C118 116 130 94 118 76C110 64 112 44 100 44Z"/><circle cx="70" cy="104" r="26"/><ellipse cx="82" cy="76" rx="11" ry="6" transform="rotate(-30 82 76)"/><circle cx="130" cy="104" r="26"/><path d="M28 118H172C168 158 140 178 100 178C60 178 32 158 28 118Z"/><rect x="78" y="176" width="44" height="9"/><circle cx="152" cy="116" r="9"/><circle cx="164" cy="127" r="9"/><circle cx="148" cy="133" r="9"/><circle cx="159" cy="145" r="9"/>', 3]
  );
  BOOKS.shapes.push(
    ["moon and stars", star(34, 44, 16) + star(170, 50, 14) + star(40, 160, 13) + star(164, 158, 16) + '<circle cx="100" cy="100" r="54"/><circle cx="82" cy="82" r="13"/><circle cx="122" cy="110" r="10"/><circle cx="88" cy="128" r="8"/>', 1],
    ["ringed planet", star(28, 36, 13) + star(172, 40, 12) + star(30, 168, 12) + star(170, 164, 13) + '<ellipse cx="100" cy="104" rx="88" ry="24"/><circle cx="100" cy="100" r="50"/><path d="M60 70A50 50 0 0 1 140 70Z"/><path d="M60 130A50 50 0 0 0 140 130Z"/><path d="M12 104A88 24 0 0 0 188 104A88 13 0 0 1 12 104Z"/>'],
    ["satellite", '<path d="M-2 202V170Q100 130 202 170V202Z"/><path d="M40 176Q60 160 84 168Q76 184 52 186Z"/><path d="M130 164Q150 156 166 166Q156 180 136 178Z"/>' + star(30, 30, 12) + star(168, 34, 12) + star(60, 140, 10)
      + [14, 40, 66, 112, 138, 164].map(x => `<rect x="${x}" y="84" width="24" height="40"/>`).join("") + '<rect x="90" y="70" width="22" height="68"/><circle cx="101" cy="54" r="14"/><path class="ln" d="M101 138V150M94 150H108"/>'],
    ["astronaut", star(26, 30, 12) + star(174, 26, 12) + star(22, 150, 11) + star(178, 140, 12) + '<rect x="58" y="88" width="84" height="56" rx="10"/><rect x="74" y="146" width="22" height="34" rx="6"/><rect x="104" y="146" width="22" height="34" rx="6"/><rect x="68" y="176" width="30" height="14" rx="6"/><rect x="102" y="176" width="30" height="14" rx="6"/>'
      + '<rect x="40" y="96" width="34" height="18" rx="9" transform="rotate(25 57 105)"/><rect x="126" y="96" width="34" height="18" rx="9" transform="rotate(-25 143 105)"/><circle cx="40" cy="97" r="10"/><circle cx="160" cy="97" r="10"/><rect x="70" y="90" width="60" height="64" rx="14"/><rect x="84" y="108" width="32" height="20" rx="4"/><circle cx="100" cy="56" r="36"/><ellipse cx="100" cy="58" rx="25" ry="20"/>', 3]
  );
  Object.assign(NUMBER_KEYS, {
    /* ---- new fruit and space pages ---- */
    banana: [["sky blue", 150, 40], "brown", ["yellow", 84, 121], "brown"],
    orange: [["sky blue", 24, 30], ["brown", 100, 35, 5], "green", "orange"],
    strawberry: [["sky blue", 24, 30], ["red", 100, 132, 11], ["green", 100, 47, 7]],
    watermelon: [["sky blue", 24, 30], ["green", 100, 145, 8], ["red", 100, 83, 11]],
    "moon and stars": [["indigo", 100, 22], "yellow", "yellow", "yellow", "yellow", ["yellow", 122, 76], "gray", "gray", "gray"],
    grapes: [["sky blue", 24, 30], ["brown", 99.5, 31, 5], "green", "violet", "indigo", "violet", "indigo", "indigo", "violet", "indigo", "violet", "indigo", "violet"],
    pineapple: [["sky blue", 24, 30], ["light green", 64, 62, 6], ["light green", 136, 62, 6], ["green", 78, 46, 6], ["green", 122, 46, 6], ["light green", 100, 34, 6], "yellow"],
    "ringed planet": [["indigo", 100, 16, 8], "yellow", "yellow", "yellow", "yellow", ["orange", 26, 98, 6], ["yellow", 100, 92, 11], ["peach", 100, 61, 8], ["peach", 100, 141, 8], ["orange", 100, 123, 6]],
    satellite: [["indigo", 60, 50], ["blue", 100, 186], "green", "green", "yellow", "yellow", "yellow", "sky blue", "sky blue", "sky blue", "sky blue", "sky blue", "sky blue", "gray", "orange"],
    astronaut: [["indigo", 156, 62, 9], "yellow", "yellow", "yellow", "yellow", ["gray", 64, 133, 6], ["orange", 85, 164, 7], ["orange", 115, 164, 7], "blue", "blue", ["orange", 60, 105, 6], ["orange", 140, 105, 6], "blue", "blue",
      ["orange", 100, 142, 9], "yellow", ["gray", 100, 29, 7], "sky blue"],
    "fruit bowl": [["sky blue", 24, 30], ["brown", 30, 193, 6], ["yellow", 134, 53, 7], ["light green", 100, 62, 8], ["red", 62, 100], "green", ["orange", 136, 100], ["blue", 92, 150], "blue", "violet", "violet", "violet", "violet"],
    /* ---- easy ---- */
    carrot: [["sky blue", 24, 180], "green", "green", "green", "orange"],
    whale: [["sky blue", 24, 26], "sky blue", "teal", "blue"],
    "little car": [["sky blue", 24, 30], "gray", "red", "black", "black"],
    pear: [["sky blue", 30, 30], ["brown", 100, 39, 6], "green", "yellow"],
    duck: [["sky blue", 24, 30], "green", ["yellow", 108, 153], "yellow", "orange", "orange"],
    apple: [["sky blue", 30, 30], "light green", ["brown", 100, 70, 6], "green", "red"],
    ball: [["sky blue", 16, 18], ["red", 143, 127], ["yellow", 100, 152], ["blue", 57, 127], ["red", 57, 77], ["yellow", 100, 52], ["blue", 143, 77]],
    mushroom: [["sky blue", 24, 30], "green", "peach", ["red", 100, 99], "yellow", "yellow", "yellow"],
    "big dump truck": [["sky blue", 24, 30], "gray", "yellow", "red", ["black", 103, 138, 7], "black", "black"],
    /* ---- medium ---- */
    owl: [["sky blue", 20, 24], "brown", ["peach", 100, 136], "brown", "brown", "yellow", "yellow", "orange"],
    turtle: [["sky blue", 24, 30], "light green", "green", "green", "green", "green", ["brown", 94, 127, 8], "yellow", "orange", "orange"],
    rocket: [["sky blue", 30, 182], "yellow", "yellow", "yellow", "yellow", "yellow", ["red", 60, 146, 7], ["red", 140, 146, 7], ["orange", 100, 156, 8], ["gray", 100, 118], "sky blue"],
    kite: [["sky blue", 24, 30], "pink", "pink", "pink", ["red", 116, 66], ["yellow", 84, 66], ["blue", 84, 108], ["green", 116, 108], "red"],
    cactus: [["sky blue", 24, 30], "yellow", "green", ["green", 76, 99, 6], "green", ["green", 124, 87, 6], "green", "pink", "orange", "brown"],
    "apple tree": [["sky blue", 24, 30], "yellow", "light green", "brown", ["green", 50, 102], ["green", 150, 102], ["green", 100, 37], "red", "red", "red"],
    snail: [["sky blue", 20, 26], "yellow", "light green", "peach", ["peach", 152, 160, 7], ["brown", 88, 65, 8], ["orange", 88, 82, 7], "yellow"],
    helicopter: [["sky blue", 24, 24], "gray", "gray", "orange", "gray", ["red", 98, 124], "sky blue", "black"],
    tractor: [["sky blue", 22, 30], "yellow", "light green", "gray", "green", ["green", 70, 92, 6], "sky blue", ["black", 60, 165, 8], "yellow", ["black", 156, 144.5, 6], "yellow"],
    "fire truck": [["sky blue", 24, 30], "gray", "red", "gray", ["red", 167, 126, 9], "sky blue", "blue", "yellow", ...wheelKey(52), ...wheelKey(160)],
    digger: [["sky blue", 24, 30], "brown", "brown", "yellow", "yellow", "gray", ["yellow", 74, 100, 6], "sky blue", "orange", ["black", 67.5, 157, 7], "gray", "gray", "gray"],
    lighthouse: [["sky blue", 170, 44], "yellow", "green", ["red", 100, 91], "peach", "yellow", "blue", "brown"],
    /* ---- hard ---- */
    "shape quilt": [["sky blue", 100, 5.5, 6], ["red", 18, 19, 6], ["yellow", 40, 41, 10], ["blue", 78, 19, 6], ["orange", 100, 46, 10], ["green", 138, 19, 6], ["pink", 160, 41, 10], ["violet", 18, 79, 6], ["yellow", 40, 101, 10], ["teal", 78, 79, 6], ["red", 100, 101, 10], ["orange", 138, 79, 6], ["blue", 160, 106, 10],
      ["pink", 18, 139, 6], ["green", 40, 161, 10], ["yellow", 78, 139, 6], ["violet", 100, 161, 10], ["sky blue", 138, 139, 6], ["orange", 160, 161, 10]],
    sunflower: [["sky blue", 24, 30], "light green", ["green", 100, 166, 5], "green", ...range(0, 11).map(k => ring(k % 2 ? "orange" : "yellow", k, 12, 43, 100, 66, 6)), "brown"],
    airplane: [["sky blue", 160, 40], ["pink", 30, 44, 6], ["pink", 58, 29, 6], ["pink", 84, 46, 6], "blue", ["orange", 28, 77, 8], ["red", 38, 105, 8], "blue", "yellow", "yellow", "yellow", "yellow", "sky blue"],
    bulldozer: [["sky blue", 24, 30], ["yellow", 168, 32, 9], "brown", "gray", "yellow", ["orange", 116, 100.5, 6], ["sky blue", 116, 82, 9], "gray", ["gray", 27, 138, 6], ["black", 80, 157, 6], "gray", "gray", "gray"],
    "crane truck": [["sky blue", 24, 30], "gray", "orange", ["green", 68, 121, 7], ["yellow", 113, 72, 6], ["blue", 162, 123, 6], "sky blue", ["black", 123, 138.5, 6], ...wheelKey(44), ...wheelKey(88), ...wheelKey(162)],
    "ladder truck": [["sky blue", 24, 30], "gray", "red", "gray", ["gray", 93, 65, 6], ["red", 167, 128, 9], "sky blue", "blue", ["yellow", 100, 115.5, 5], "orange", ...wheelKey(52), ...wheelKey(160)]
  });
  const EASY = ["carrot", "whale", "little car", "pear", "banana", "strawberry", "orange", "duck", "apple", "watermelon", "ball", "moon and stars", "mushroom", "big dump truck"];
  const MID = ["owl", "turtle", "rocket", "kite", "cactus", "apple tree", "snail", "helicopter", "tractor", "fire truck", "digger", "lighthouse", "grapes", "pineapple", "ringed planet", "satellite"];
  const HARD = ["shape quilt", "sunflower", "airplane", "bulldozer", "crane truck", "ladder truck", "astronaut", "fruit bowl"];
  window.NUM_NEW = { EASY, MID, HARD, NEW: ["banana", "orange", "strawberry", "watermelon", "moon and stars", "grapes", "pineapple", "ringed planet", "satellite", "astronaut", "fruit bowl"] };
  addTo(3, A("art", "🔢", "Color by Number", coloring, { numbers: "plain", pages: EASY.slice(0, 8) }));
  addTo(4, A("art", "🔢", "Color by Number", coloring, { numbers: "plain", pages: EASY.slice(4) }));
  addTo(5, A("art", "🔢", "Color by Number", coloring, { numbers: "plain", pages: MID }));
  addTo(9, A("art", "➕", "Color by Sums", coloring, { numbers: "sums", pages: MID.slice(6).concat(HARD.slice(0, 2)) }));
  addTo(10, A("art", "➕", "Color by Sums", coloring, { numbers: "sums2", pages: HARD }));
}
