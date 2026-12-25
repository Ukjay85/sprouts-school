"use strict";
/* More colour-by-number pages, in three steps of difficulty.
   HELD BACK: this file is not listed in index.html yet. To put it in the game, add
   <script src="js/colornum.js"></script> after grade1.js, once its lines are recorded.
   2–4 room: a few big parts, 2 to 4 crayons.  5–7 room: 7 to 12 parts, 4 to 6 crayons.
   7–8 room: 12 to 18 parts, up to 9 crayons, and a sum to work out on every part. */
{
  const wheelKey = (x, hub = "gray") => [["black", x, 137.5, 7], hub];
  const ring = (c, k, n, r, cx, cy, size = 7) => [c, +(cx + r * Math.cos((k / n) * 2 * Math.PI - Math.PI / 2)).toFixed(1), +(cy + r * Math.sin((k / n) * 2 * Math.PI - Math.PI / 2) + 2).toFixed(1), size];
  Object.assign(NUMBER_KEYS, {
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
  const EASY = ["carrot", "whale", "little car", "pear", "duck", "apple", "ball", "mushroom", "big dump truck"];
  const MID = ["owl", "turtle", "rocket", "kite", "cactus", "apple tree", "snail", "helicopter", "tractor", "fire truck", "digger", "lighthouse"];
  const HARD = ["shape quilt", "sunflower", "airplane", "bulldozer", "crane truck", "ladder truck"];
  window.NUM_NEW = { EASY, MID, HARD };
  addTo(3, A("art", "🔢", "Color by Number", coloring, { numbers: "plain", pages: EASY.slice(0, 5) }));
  addTo(4, A("art", "🔢", "Color by Number", coloring, { numbers: "plain", pages: EASY.slice(3) }));
  addTo(5, A("art", "🔢", "Color by Number", coloring, { numbers: "plain", pages: MID }));
  addTo(9, A("art", "➕", "Color by Sums", coloring, { numbers: "sums", pages: MID.slice(6).concat(HARD.slice(0, 2)) }));
  addTo(10, A("art", "➕", "Color by Sums", coloring, { numbers: "sums2", pages: HARD }));
}
