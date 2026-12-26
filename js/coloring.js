"use strict";
/* Coloring books with a crayon box. A child pulls a crayon out of the box, then
   taps a part to fill it or colors by hand.
   Each page is [name, drawing, level]: level 1 is the simplest (a few big parts),
   2 is the usual page, 3 is a detailed scene. The 2–4 room shows levels 1 and 2,
   the 5–7 room shows levels 2 and 3. */

const CRAYONS = [["red", "#e8433f"], ["orange", "#ff8c32"], ["yellow", "#ffd21f"], ["light green", "#8fd14f"], ["green", "#3fae58"], ["teal", "#22b0a8"], ["sky blue", "#6cc4f5"], ["blue", "#2f7fe0"],
  ["indigo", "#3d3aa6"], ["violet", "#8f4fd0"], ["pink", "#f77fb0"], ["peach", "#f6c9a0"], ["brown", "#91613c"], ["gray", "#9aa0a8"], ["black", "#2b2b33"], ["white", "#ffffff"]];

/* a five-point star, big enough for a small finger to tap */
const star = (x, y, r) => `<path d="M${range(0, 9).map(i => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; return `${(x + q * Math.cos(a)).toFixed(1)} ${(y + q * Math.sin(a)).toFixed(1)}`; }).join("L")}Z"/>`;

/* ---- more level 2 pages (the first four of each book are in more.js) ---- */
BOOKS.animals.push(
  ["bird", '<rect x="10" y="170" width="180" height="10"/><path d="M54 104L18 88L26 116L16 134L56 124Z"/><ellipse cx="100" cy="112" rx="48" ry="38"/><circle cx="150" cy="78" r="24"/><path d="M172 72L194 80L172 88Z"/><path d="M70 106Q100 80 128 112Q100 134 70 106Z"/><path class="ln" d="M92 148V170M110 148V170"/><circle class="dot" cx="156" cy="72" r="3.5"/>'],
  ["rabbit", '<ellipse cx="100" cy="170" rx="50" ry="36"/><ellipse cx="82" cy="48" rx="13" ry="36"/><ellipse cx="118" cy="48" rx="13" ry="36"/><ellipse cx="82" cy="52" rx="6" ry="24"/><ellipse cx="118" cy="52" rx="6" ry="24"/><circle cx="100" cy="108" r="42"/><path d="M94 114H106L100 122Z"/><path class="ln" d="M100 122V130M100 130Q92 138 86 132M100 130Q108 138 114 132M72 118H50M128 118H150"/><circle class="dot" cx="86" cy="100" r="4"/><circle class="dot" cx="114" cy="100" r="4"/>'],
  ["ladybug", '<circle cx="100" cy="52" r="24"/><circle cx="100" cy="112" r="62"/><circle cx="72" cy="90" r="11"/><circle cx="128" cy="90" r="11"/><circle cx="66" cy="128" r="11"/><circle cx="134" cy="128" r="11"/><circle cx="86" cy="154" r="8"/><circle cx="114" cy="154" r="8"/><path class="ln" d="M100 50V174M90 32Q82 14 72 16M110 32Q118 14 128 16"/>'],
  ["duck", ground(156) + '<ellipse cx="90" cy="130" rx="62" ry="38"/><circle cx="150" cy="78" r="28"/><path d="M174 74H198L176 92Z"/><path d="M58 124Q92 98 120 128Q90 152 58 124Z"/><circle class="dot" cx="156" cy="70" r="4"/>']
);
BOOKS.go.push(
  ["fire truck", ground(166) + '<rect x="14" y="96" width="130" height="50"/><rect x="20" y="78" width="116" height="10"/><path d="M144 80H176L190 104V146H144Z"/><path d="M150 88H172L182 104H150Z"/><rect x="156" y="68" width="14" height="12"/><rect x="26" y="108" width="40" height="22"/><path class="ln" d="M40 78V88M60 78V88M80 78V88M100 78V88M120 78V88"/>' + wheel(52, 150) + wheel(160, 150)],
  ["tractor", SUN + ground(174) + '<rect x="140" y="60" width="8" height="38"/><rect x="70" y="96" width="96" height="42"/><path d="M40 96V50H100V96Z"/><rect x="50" y="58" width="40" height="28"/>' + wheel(60, 140, 34) + wheel(156, 156, 18)],
  ["cement mixer", ground(166) + '<ellipse cx="76" cy="96" rx="58" ry="30" transform="rotate(-12 76 96)"/><path class="ln" d="M52 74L62 126M82 68L92 120"/><path d="M132 84H164L184 108V130H132Z"/><path d="M138 92H160L172 108H138Z"/><rect x="16" y="130" width="168" height="14"/>' + wheel(46, 150) + wheel(92, 150) + wheel(160, 150)],
  ["airplane", '<circle cx="36" cy="40" r="16"/><circle cx="58" cy="36" r="20"/><circle cx="80" cy="42" r="14"/><path d="M92 94L76 54H96L122 92Z"/><path d="M22 98L8 60H34L52 92Z"/><ellipse cx="100" cy="102" rx="84" ry="22"/><path d="M88 106L60 164H88L126 110Z"/><circle cx="70" cy="98" r="6"/><circle cx="90" cy="98" r="6"/><circle cx="110" cy="98" r="6"/><circle cx="130" cy="98" r="6"/><path d="M150 90Q172 92 180 102H150Z"/>']
);
BOOKS.garden.push(
  ["mushroom", ground(172) + '<path d="M78 108H122L130 176H70Z"/><path d="M30 110A70 62 0 0 1 170 110Z"/><circle cx="70" cy="82" r="10"/><circle cx="104" cy="68" r="12"/><circle cx="136" cy="90" r="9"/>'],
  ["carrot", '<ellipse cx="100" cy="44" rx="10" ry="30"/><ellipse cx="78" cy="50" rx="10" ry="28" transform="rotate(-28 78 50)"/><ellipse cx="122" cy="50" rx="10" ry="28" transform="rotate(28 122 50)"/><path d="M68 72H132L100 188Z"/><path class="ln" d="M82 96H104M98 122H116M90 146H104"/>'],
  ["cactus", SUN + '<rect x="52" y="64" width="18" height="42" rx="9"/><rect x="52" y="90" width="36" height="16" rx="8"/><rect x="130" y="52" width="18" height="42" rx="9"/><rect x="112" y="78" width="36" height="16" rx="8"/><rect x="82" y="40" width="36" height="92" rx="18"/><circle cx="100" cy="36" r="9"/><path d="M62 140H138L128 190H72Z"/><rect x="56" y="128" width="88" height="14"/>'],
  ["apple", ground(178) + '<rect x="97" y="56" width="6" height="34"/><ellipse cx="124" cy="60" rx="20" ry="9" transform="rotate(-25 124 60)"/><path d="M70 82C38 72 22 112 42 152C58 182 84 178 100 170C116 178 142 182 158 152C178 112 162 72 130 82C116 86 108 90 100 90C92 90 84 86 70 82Z"/>']
);
BOOKS.shapes.push(
  ["rocket", star(30, 40, 15) + star(168, 70, 15) + star(36, 120, 13) + star(166, 24, 11) + star(170, 176, 12) + '<path d="M70 110L40 162L70 148Z"/><path d="M130 110L160 162L130 148Z"/><path d="M82 140H118L100 188Z"/><path d="M100 14Q136 60 130 142H70Q64 60 100 14Z"/><circle cx="100" cy="76" r="16"/>'],
  ["ice cream cone", '<path d="M64 100H136L100 192Z"/><circle cx="78" cy="84" r="28"/><circle cx="122" cy="84" r="28"/><circle cx="100" cy="52" r="30"/><circle cx="100" cy="18" r="9"/><path class="ln" d="M76 116L112 162M124 116L88 162"/>'],
  ["kite", '<circle cx="30" cy="150" r="14"/><circle cx="50" cy="146" r="18"/><circle cx="72" cy="152" r="12"/><path d="M100 16L156 84H100Z"/><path d="M100 16L44 84H100Z"/><path d="M44 84L100 170V84Z"/><path d="M156 84L100 170V84Z"/><path class="ln" d="M100 170Q120 180 112 192"/><path d="M104 172L118 166L116 182Z"/>'],
  ["caterpillar", SUN + ground(160) + '<circle cx="36" cy="136" r="22"/><circle cx="72" cy="126" r="22"/><circle cx="108" cy="136" r="22"/><circle cx="142" cy="126" r="22"/><circle cx="172" cy="104" r="26"/><path class="ln" d="M164 80Q160 62 150 62M180 80Q186 62 196 64M164 114Q172 122 182 114"/><circle class="dot" cx="164" cy="98" r="3.5"/><circle class="dot" cx="180" cy="98" r="3.5"/>']
);

/* ---- level 1: a few big parts, for the youngest ---- */
const wedges = range(0, 5).map(k => { const p = a => `${(100 + 78 * Math.cos(a * Math.PI / 3)).toFixed(1)} ${(100 + 78 * Math.sin(a * Math.PI / 3)).toFixed(1)}`; return `<path d="M100 100L${p(k)}A78 78 0 0 1 ${p(k + 1)}Z"/>`; }).join("");
BOOKS.animals.push(["whale", ground(160) + '<path d="M152 112L192 76V144Z"/><ellipse cx="90" cy="118" rx="74" ry="50"/><path class="ln" d="M70 68Q60 42 44 46M70 68Q80 42 96 46M40 132Q52 142 64 134"/><circle class="dot" cx="50" cy="106" r="5"/>', 1]);
BOOKS.go.push(["little car", ground(160) + '<path d="M20 150V112H60L78 82H130L148 112H180V150Z"/><circle cx="62" cy="152" r="20"/><circle cx="140" cy="152" r="20"/>', 1]);
BOOKS.garden.push(["pear", '<rect x="97" y="24" width="6" height="28"/><ellipse cx="122" cy="34" rx="20" ry="9" transform="rotate(-20 122 34)"/><path d="M100 48C74 48 78 92 60 118C36 152 62 188 100 188C138 188 164 152 140 118C122 92 126 48 100 48Z"/>', 1]);
BOOKS.shapes.push(["ball", wedges, 1], ["star", '<g class="pt" style="--k:1.8" transform="translate(10 12) scale(1.8)"><path d="M50 4L63 37L98 39L71 61L80 95L50 76L20 95L29 61L2 39L37 37Z"/></g>', 1]);

/* ---- level 3: scenes built from the pages above, for ages 5 to 7 ---- */
const artOf = name => Object.values(BOOKS).flat().find(p => p[0] === name)[1];
const part = (name, x, y, s) => `<g class="pt" style="--k:${s}" transform="translate(${x} ${y}) scale(${s})">${artOf(name).replace(SUN, "").replace(/<rect x="-2"[^>]*\/>/g, "")}</g>`;
const CLOUD = '<circle cx="34" cy="30" r="11"/><circle cx="50" cy="26" r="14"/><circle cx="66" cy="31" r="10"/>';
BOOKS.animals.push(
  ["farm", SUN + CLOUD + ground(150) + '<rect x="16" y="78" width="70" height="72"/><path d="M10 80L51 44L92 80Z"/><circle cx="51" cy="66" r="7"/><rect x="38" y="108" width="26" height="42"/><path class="ln" d="M38 108L64 150M64 108L38 150"/><rect x="92" y="128" width="5" height="22"/><rect x="92" y="134" width="20" height="5"/>' + part("tractor", 100, 62, .5) + part("duck", 18, 150, .28) + part("flower", 140, 150, .26) + part("flower", 96, 152, .24), 3],
  ["pond", SUN + CLOUD + ground(118) + '<rect x="8" y="64" width="4" height="60"/><ellipse cx="10" cy="60" rx="5" ry="12"/><rect x="22" y="76" width="4" height="48"/><ellipse cx="24" cy="72" rx="5" ry="12"/><ellipse cx="100" cy="152" rx="96" ry="44"/><ellipse cx="150" cy="146" rx="36" ry="8"/><circle cx="40" cy="178" r="12"/><circle cx="68" cy="188" r="8"/><circle cx="40" cy="176" r="4"/>' + part("turtle", 122, 98, .3) + part("duck", 22, 84, .4) + part("fish", 106, 146, .3), 3]
);
BOOKS.go.push(
  ["building site", SUN + ground(160) + '<rect x="30" y="30" width="10" height="130"/><rect x="14" y="30" width="112" height="8"/><rect x="40" y="40" width="18" height="16"/><rect x="100" y="80" width="20" height="16"/><path class="ln" d="M110 38V80M30 60L40 46M30 90L40 76M30 120L40 106"/><rect x="66" y="104" width="50" height="56"/><rect x="72" y="110" width="14" height="14"/><rect x="96" y="110" width="14" height="14"/><rect x="72" y="134" width="14" height="14"/><rect x="96" y="134" width="14" height="14"/>' + part("digger", 114, 85, .44) + part("dump truck", 24, 128, .36) + '<path d="M150 196L158 172L166 196Z"/><path d="M172 196L180 172L188 196Z"/>', 3]
);
BOOKS.garden.push(
  ["garden friends", SUN + ground(166) + part("flower", 0, 68, .55) + part("tulips", 50, 70, .5) + part("sunflower", 92, 58, .6) + part("butterfly", 20, 10, .22) + part("butterfly", 96, 20, .16) + part("ladybug", 96, 168, .14) + part("caterpillar", 132, 150, .3), 3]
);
BOOKS.shapes.push(
  ["shape town", '<circle cx="30" cy="30" r="16"/>' + ground(160) + part("kite", 120, 4, .34) + part("house", 0, 70, .5) + part("train", 96, 84, .5) + '<circle cx="70" cy="34" r="9"/><circle cx="84" cy="30" r="12"/><circle cx="98" cy="35" r="8"/>', 3]
);

/* ---- Construction & Fire Trucks: its own book. The machines that started in
   Cars & Trucks move here, and more are added. ---- */
BOOKS.build = [];
["dump truck", "digger", "cement mixer", "fire truck", "building site"].forEach(n => BOOKS.build.push(...BOOKS.go.splice(BOOKS.go.findIndex(pg => pg[0] === n), 1)));
BOOKS.build.push(
  ["big dump truck", ground(166) + '<path d="M14 60H120L108 130H26Z"/><path d="M124 80H160L184 108V142H124Z"/><rect x="18" y="130" width="168" height="14"/><circle cx="56" cy="150" r="22"/><circle cx="150" cy="150" r="22"/>', 1],
  ["bulldozer", SUN + ground(170) + '<rect x="72" y="80" width="7" height="24"/><rect x="60" y="104" width="90" height="36"/><path d="M92 104V62H140V104Z"/><rect x="100" y="70" width="32" height="24"/><rect x="38" y="126" width="24" height="8"/><path d="M24 108Q10 138 26 168H38V108Z"/><rect x="40" y="140" width="120" height="30" rx="15"/><circle cx="60" cy="155" r="9"/><circle cx="100" cy="155" r="9"/><circle cx="140" cy="155" r="9"/>'],
  ["road roller", SUN + ground(170) + '<rect x="90" y="54" width="64" height="8"/><path d="M96 104V62H148V104Z"/><rect x="104" y="70" width="36" height="24"/><rect x="70" y="104" width="96" height="34"/><path d="M70 112H44V120H70Z"/><circle cx="50" cy="142" r="28"/><circle cx="50" cy="142" r="10"/>' + wheel(150, 146, 24)],
  ["crane truck", ground(166) + '<rect x="154" y="70" width="20" height="14"/><path class="ln" d="M164 38V70"/><rect x="52" y="104" width="50" height="26"/><path d="M60 108L160 30L168 40L74 116Z"/><path d="M138 90H168L186 112V130H138Z"/><path d="M144 98H164L176 112H144Z"/><rect x="14" y="130" width="172" height="14"/>' + wheel(44, 150) + wheel(88, 150) + wheel(162, 150)],
  ["forklift", ground(170) + '<rect x="18" y="118" width="30" height="32"/><path class="ln" d="M18 118L48 150M48 118L18 150"/><path d="M14 150H52V158H14Z"/><rect x="52" y="50" width="8" height="110"/><rect x="82" y="56" width="58" height="8"/><rect x="82" y="64" width="6" height="40"/><rect x="134" y="64" width="6" height="40"/><rect x="60" y="104" width="92" height="44"/>' + wheel(84, 152, 16) + wheel(136, 152, 16)],
  ["front loader", SUN + ground(170) + '<path d="M12 84H46V126H26Q12 112 12 84Z"/><path d="M100 104L46 96L44 106L100 118Z"/><path d="M110 92V52H156V92Z"/><rect x="118" y="60" width="30" height="24"/><rect x="96" y="92" width="70" height="36"/>' + wheel(140, 140, 30) + wheel(70, 146, 24)],
  ["ladder truck", ground(166) + '<rect x="14" y="100" width="130" height="46"/><rect x="24" y="92" width="30" height="10"/><path d="M30 98L150 26L156 36L40 104Z"/><path class="ln" d="M56 82L62 92M78 69L84 79M100 56L106 66M122 43L128 53"/><path d="M144 84H176L190 106V146H144Z"/><path d="M150 92H172L182 106H150Z"/><rect x="156" y="72" width="14" height="12"/><circle cx="100" cy="124" r="14"/><circle cx="100" cy="124" r="5"/>' + wheel(52, 150) + wheel(160, 150)],
  ["fire helmet and hose", '<rect x="96" y="20" width="8" height="14"/><path d="M50 84A50 52 0 0 1 150 84Z"/><path d="M88 42H112L116 70L100 80L84 70Z"/><path d="M30 84H170Q176 98 160 100H40Q24 98 30 84Z"/><path d="M96 148H142L154 140V168L142 160H96Z"/><circle cx="66" cy="154" r="30"/><circle cx="66" cy="154" r="19"/><circle cx="66" cy="154" r="8"/>'],
  ["fire station", CLOUD + ground(170) + '<rect x="98" y="16" width="4" height="34"/><path d="M102 18H130L122 27L130 36H102Z"/><rect x="20" y="50" width="160" height="120"/><rect x="48" y="60" width="64" height="18"/><rect x="36" y="90" width="80" height="80"/><rect x="130" y="66" width="32" height="26"/><rect x="132" y="118" width="30" height="52"/><circle cx="156" cy="146" r="3"/>' + part("fire truck", 42, 113, .34), 3]
);
BOOKS.go.push(
  ["busy road", CLOUD + ground(120) + '<rect x="-4" y="128" width="208" height="46"/><path class="ln" d="M6 151H30M50 151H74M94 151H118M138 151H162M182 151H200"/>' + part("apple tree", 16, 46, .4) + part("airplane", 96, 0, .42) + part("bus", 4, 86, .42) + part("car", 104, 96, .4), 3]
);

/* ---- a small step up for the 2 to 4 room: the same big shapes, with six to
   eight parts to color instead of four or five ---- */
BOOKS.animals.push(
  ["kitten", ground(176) + '<path d="M138 152Q188 146 178 96Q174 82 164 92Q170 130 132 134Z"/><ellipse cx="100" cy="140" rx="46" ry="40"/><path d="M62 62L58 20L94 44Z"/><path d="M138 62L142 20L106 44Z"/><circle cx="100" cy="76" r="42"/><rect x="72" y="112" width="56" height="12" rx="6"/><path class="ln" d="M100 88V94M100 94Q92 102 86 96M100 94Q108 102 114 96M70 86H48M130 86H152"/><circle class="dot" cx="84" cy="70" r="4"/><circle class="dot" cx="116" cy="70" r="4"/>'],
  ["owl", '<rect x="10" y="160" width="180" height="14" rx="7"/><ellipse cx="100" cy="102" rx="56" ry="64"/><path d="M48 84Q20 128 56 154Q66 120 48 84Z"/><path d="M152 84Q180 128 144 154Q134 120 152 84Z"/><circle cx="78" cy="74" r="20"/><circle cx="122" cy="74" r="20"/><path d="M91 90H109L100 108Z"/><circle class="dot" cx="78" cy="74" r="5"/><circle class="dot" cx="122" cy="74" r="5"/>']
);
BOOKS.go.push(
  ["sailboat", SUN + '<path d="M28 122H172L150 164H50Z"/><path d="M-2 152Q24 140 50 152T100 152T150 152T202 152V202H-2Z"/><rect x="97" y="24" width="6" height="98"/><path d="M107 50L162 114H107Z"/><path d="M93 44L44 114H93Z"/><path d="M103 24H128L120 32L128 40H103Z"/>'],
  ["helicopter", '<rect x="26" y="46" width="148" height="9" rx="4.5"/><rect x="96" y="55" width="8" height="14"/><path d="M122 94L186 82V100L126 118Z"/><circle cx="184" cy="90" r="14"/><ellipse cx="84" cy="106" rx="56" ry="40"/><path d="M38 102A46 34 0 0 1 84 72V102Z"/><rect x="36" y="160" width="104" height="9" rx="4.5"/><path class="ln" d="M64 143V160M108 144V160"/>']
);
BOOKS.build.push(
  ["tow truck", ground(166) + '<rect x="14" y="118" width="110" height="26"/><path d="M96 118L34 62L46 52L114 118Z"/><path class="ln" d="M40 58V88"/><circle cx="40" cy="96" r="8"/><path d="M124 84H160L184 108V144H124Z"/><path d="M130 92H156L170 108H130Z"/>' + wheel(46, 150) + wheel(160, 150)]
);
BOOKS.garden.push(
  ["watering can", ground(162) + '<path d="M62 102Q22 100 22 130Q22 158 62 154V142Q36 144 36 130Q36 114 62 114Z"/><path d="M128 122L176 74L186 86L128 148Z"/><rect x="60" y="92" width="70" height="70" rx="8"/><rect x="56" y="84" width="78" height="12" rx="6"/><circle cx="95" cy="130" r="14"/><circle cx="186" cy="112" r="6"/><circle cx="174" cy="134" r="6"/>'],
  ["snail", SUN + ground(170) + '<circle cx="166" cy="128" r="22"/><rect x="24" y="146" width="150" height="24" rx="12"/><circle cx="88" cy="106" r="52"/><circle cx="88" cy="106" r="34"/><circle cx="88" cy="106" r="16"/><path class="ln" d="M160 108Q156 86 146 84M174 108Q180 86 190 86M160 134Q168 142 178 134"/><circle class="dot" cx="160" cy="122" r="3.5"/><circle class="dot" cx="176" cy="122" r="3.5"/>']
);
BOOKS.shapes.push(
  ["lighthouse", '<circle cx="34" cy="34" r="18"/>' + ground(170) + '<path d="M76 72H124L136 170H64Z"/><path d="M72 104H128L132 138H68Z"/><rect x="80" y="44" width="40" height="28"/><path d="M70 44L100 16L130 44Z"/><path d="M90 170V152A10 10 0 0 1 110 152V170Z"/>'],
  ["bucket and ball", SUN + ground(170) + '<path class="ln" d="M36 98Q66 50 96 98"/><path d="M30 104H102L94 170H38Z"/><rect x="26" y="96" width="80" height="13" rx="6.5"/><circle cx="148" cy="130" r="40"/><path d="M148 90Q118 130 148 170Q178 130 148 90Z"/>'],
  ["night sky", '<path d="M70 20A52 52 0 1 0 122 96A42 42 0 0 1 70 20Z"/>' + star(150, 36, 20) + star(176, 96, 14) + star(128, 132, 18) + star(40, 150, 20) + star(92, 170, 13) + star(170, 168, 16)]
);

/* ---- color by number: which crayon each part takes, in drawing order.
   A plain name puts the number in the middle of the part; [name, x, y, size]
   places it by hand where the middle is hidden. ---- */
const NUMBER_KEYS = {
  fish: [["sky blue", 22, 182], "teal", "teal", "orange", ["red", 96, 55, 7], ["red", 98, 146, 6], "yellow"],
  butterfly: [["light green", 100, 186], ["violet", 40, 98], ["violet", 160, 98], ["pink", 50, 124], ["pink", 150, 124], "yellow", "yellow", "yellow", "yellow", "brown"],
  flower: [["sky blue", 30, 30], "green", ["light green", 100, 166], "light green", "light green", ...range(0, 5).map(k => ["pink", 100 + 40 * Math.cos(k * Math.PI / 3), 70 + 40 * Math.sin(k * Math.PI / 3), 9]), "yellow"],
  car: [["sky blue", 40, 40], "yellow", "gray", ["red", 100, 124], "teal", "teal", "yellow", ["black", 56, 130, 7], "gray", ["black", 146, 130, 7], "gray"],
  house: [["sky blue", 30, 30], "yellow", "green", ["brown", 134, 60, 8], ["peach", 70, 158], "red", "brown", "teal", "teal"],
  sailboat: [["sky blue", 150, 30], "yellow", "red", "blue", "brown", ["orange", 124, 100], ["orange", 80, 102], "red"]
};
const NUM_FIRST = Object.keys(NUMBER_KEYS);
function sumFor(n, hard) {
  /* harder: no adding zero, more taking away, and still short enough to fit on a small part */
  if (hard) { const b = rnd(1, Math.max(1, 9 - n)); if (n === 1 || (n < 9 && Math.random() < .6)) return `${n + b}−${b}`; const a = rnd(1, n - 1); return `${a}+${n - a}`; }
  if (Math.random() < .5) { const a = rnd(0, n); return `${a}+${n - a}`; }
  const b = rnd(1, 4); return `${n + b}−${b}`;
}

/* A waxy, speckled look for filled parts. */
const WAX = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="wax" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="4" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.5 1.3" result="a"/><feComposite in="SourceGraphic" in2="a" operator="in"/></filter></svg>';
const levelOf = pg => pg[2] || 2;

function coloring(ctx, cfg) {
  const young = ctx.age <= 4, nums = cfg.numbers;
  const pages = nums ? (cfg.pages || NUM_FIRST).map(n => Object.values(BOOKS).flat().find(pg => pg[0] === n))
    : BOOKS[cfg.book].filter(pg => young ? levelOf(pg) <= 2 : levelOf(pg) >= 2).sort((a, b) => levelOf(a) - levelOf(b));
  const wrap = el("div", "colwrap"), box = el("div", "colbox"), side = el("div", "colside"), thumbs = el("div", "thumbs"), tray = el("div", "crayons"), tools = el("div", "tools");
  let p = 0, palette = CRAYONS, cray = CRAYONS[0], crays = [], mode = nums || young ? "fill" : "draw", cv, g, last = null, pats = {}, left = 0, total = 0, tip = 7, was = mode;
  /* every picture saves itself for the art wall */
  const keeper = artKeeper(ctx, cfg.resume, () => {
    const [base, top] = box.querySelectorAll("svg");
    if (!base || !top || !base.isConnected) return null;
    const a = svgCopy(base), b = svgCopy(top), ink = copyCanvas(cv, 800), name = pages[shown][0];
    return { title: name[0].toUpperCase() + name.slice(1),
      state: { cfg: { book: cfg.book, numbers: cfg.numbers, pages: cfg.pages }, page: name, mode: was, used, ink: used ? ink.toDataURL("image/png") : "",
        fills: [...base.querySelectorAll("*")].map((e, i) => e.dataset.c ? [i, e.dataset.c] : 0).filter(Boolean) },
      img: async () => artFlat([await artImage(a), ink, await artImage(b)], 800, 800) };
  });
  let used = false, shown = 0, from = [0, 0], far = false;
  const art = (i, extra = "") => `<svg ${extra} viewBox="0 0 200 200"><rect class="bg" x="-2" y="-2" width="204" height="204"/>${pages[i][1]}</svg>`;

  /* crayon strokes are drawn with a speckled pattern so they look like wax */
  function pattern(hex) {
    if (pats[hex]) return pats[hex];
    const c = el("canvas"), k = c.getContext("2d");
    c.width = c.height = 96; k.fillStyle = hex; k.fillRect(0, 0, 96, 96);
    k.globalCompositeOperation = "destination-out";
    for (let i = 0; i < 620; i++) { k.globalAlpha = Math.random() * .8 + .2; k.fillRect(Math.random() * 96, Math.random() * 96, 1 + Math.random() * 2.4, 1 + Math.random() * 2.4); }
    return pats[hex] = g.createPattern(c, "repeat");
  }
  const at = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * 200 / b.width, (e.clientY - b.top) * 200 / b.height]; };
  function rub(a, b) {
    const out = mode === "rub", white = out || cray[0] === "white";
    g.globalCompositeOperation = white ? "destination-out" : "source-over";
    g.strokeStyle = white ? "#000" : pattern(cray[1]);
    g.lineWidth = out ? (young ? 20 : tip * 2 + 4) : young ? 11 : tip; g.lineCap = g.lineJoin = "round";
    g.beginPath(); g.moveTo(...a); g.lineTo(b[0] + .01, b[1]); g.stroke();
  }

  function fillTray() {
    crays = palette.map((c, i) => {
      const b = btn("cray", nums ? String(i + 1) : "", () => { cray = c; if (mode === "rub") setMode(was, false); say(nums ? `${i + 1}. ${c[0]}` : c[0]); sfx.pop(); crays.forEach(x => x.classList.toggle("on", x === b)); }, nums ? `Crayon ${i + 1}, ${c[0]}` : c[0] + " crayon");
      b.style.setProperty("--b", c[1]);
      return b;
    });
    tray.replaceChildren(...crays);
    tray.style.gridTemplateColumns = nums ? `repeat(${palette.length}, 1fr)` : "";
    cray = palette[0]; crays[0].classList.add("on");
  }
  /* number every part and keep only the crayons this page needs */
  function numberParts() {
    const key = NUMBER_KEYS[pages[p][0]], names = [...new Set(key.map(k => [].concat(k)[0]))];
    palette = names.map(n => CRAYONS.find(c => c[0] === n));
    const [base, top] = box.querySelectorAll("svg");
    const parts = [...base.querySelectorAll("*")].filter(e => e instanceof SVGGeometryElement && !e.matches(".ln, .dot"));
    left = total = parts.length;
    parts.forEach((e, i) => {
      const [name, x, y, size] = [].concat(key[i]), n = names.indexOf(name) + 1, bb = e.getBBox();
      const label = nums === "plain" ? String(n) : sumFor(n, nums === "sums2"), t = document.createElementNS("http://www.w3.org/2000/svg", "text");
      t.setAttribute("class", "num");
      t.setAttribute("x", x ?? bb.x + bb.width / 2); t.setAttribute("y", y ?? bb.y + bb.height / 2);
      t.setAttribute("font-size", size ? size * (label.length > 1 ? .85 : 1) : Math.max(4.5, Math.min(13, bb.height * .6, bb.width * 1.5 / label.length)));
      t.textContent = label;
      top.append(t);
      e.dataset.n = n; e.numLabel = t;
    });
    ctx.pips(0, total);
  }

  function show() {
    keeper.fresh(); used = false; shown = p;
    /* three layers: filled parts, hand coloring, then the outlines on top */
    box.innerHTML = art(p, `role="img" aria-label="${pages[p][0]} coloring page"`) + "<canvas></canvas>" + art(p, 'class="outline" aria-hidden="true"');
    cv = box.querySelector("canvas");
    const px = Math.round(box.clientWidth * (devicePixelRatio || 1)) || 600;
    cv.width = cv.height = px; g = cv.getContext("2d"); g.scale(px / 200, px / 200); pats = {};
    cv.addEventListener("pointerdown", e => { cv.setPointerCapture(e.pointerId); last = from = at(e); far = false; rub(last, last); used = true; keeper.touch(); });
    cv.addEventListener("pointermove", e => { if (!last) return; const q = at(e); rub(last, q); last = q; if (Math.hypot(q[0] - from[0], q[1] - from[1]) > 5) far = true; });
    /* a tap with the eraser also clears the color of the part under it */
    cv.addEventListener("pointerup", e => {
      if (mode !== "rub" || !last || far) return;
      const base = box.querySelector("svg"), t = document.elementsFromPoint(e.clientX, e.clientY).find(x => x instanceof SVGGeometryElement && base.contains(x));
      if (t && t.dataset.c) { t.style.fill = t.style.filter = ""; delete t.dataset.c; sfx.pop(); }
    });
    ["pointerup", "pointercancel"].forEach(t => cv.addEventListener(t, () => { if (last) keeper.touch(); last = null; }));
    [...thumbs.children].forEach((b, i) => b.classList.toggle("on", i === p));
    if (nums) { numberParts(); fillTray(); }
    setMode(mode, false);
    ctx.prompt(nums && nums !== "plain" ? "Work out the sum on each part. Then use the crayon with that number."
      : nums ? "Color by number! Pick a crayon, then tap the parts with its number."
      : `Color the ${pages[p][0]}! Pull out a crayon, then ${mode === "fill" ? "tap a part" : "color it in"}.`);
  }
  function setMode(m, talk = true) {
    mode = m; if (m !== "rub") was = m;
    cv.style.pointerEvents = m === "fill" ? "none" : "auto";
    rubBtn.classList.toggle("on", m === "rub"); tray.classList.toggle("rest", m === "rub");
    fillBtn.classList.toggle("on", m === "fill"); drawBtn.classList.toggle("on", m === "draw");
    if (talk) ctx.prompt(m === "rub" ? "Rub or tap to erase." : m === "fill" ? "Tap a part to fill it with your crayon." : "Color it in with your crayon.");
  }
  const WHITE = CRAYONS.find(c => c[0] === "white")[1];
  const paintPart = (t, c) => { t.style.fill = c; t.style.filter = c === WHITE ? "" : "url(#wax)"; t.dataset.c = c; };
  /* put a saved picture back the way it was left */
  function putBack(s) {
    const parts = box.querySelector("svg").querySelectorAll("*");
    s.fills.forEach(([i, c]) => { const t = parts[i]; if (!t) return; paintPart(t, c); if (nums && t.numLabel) { t.dataset.ok = 1; t.numLabel.remove(); left--; } });
    if (nums) ctx.pips(total - left, total);
    used = s.used;
    if (s.ink) { const c = cv, k = g; artImage(s.ink).then(i => { if (c !== cv) return; k.save(); k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = "destination-over"; k.drawImage(i, 0, 0, c.width, c.height); k.restore(); }); }
    if (!nums) setMode(s.mode, false);
  }
  box.addEventListener("pointerdown", e => {
    const t = e.target;
    if (mode !== "fill" || !(t instanceof SVGGeometryElement)) return;
    if (nums) {
      if (t.dataset.ok) return;
      if (+t.dataset.n !== palette.indexOf(cray) + 1) { wrong(box); return say(nums !== "plain" ? "Not that crayon. Work out the sum on that part." : `That part is number ${t.dataset.n}.`); }
      t.dataset.ok = 1; t.numLabel.remove(); left--;
      ctx.pips(total - left, total);
      if (!left) ctx.later(ctx.done, 1000);
    }
    paintPart(t, cray[1]);
    keeper.touch();
    sfx.pop();
  });

  pages.forEach((pg, i) => thumbs.append(btn("thumb", art(i, 'aria-hidden="true"') + (nums ? "" : `<span class="lv">${"●".repeat(levelOf(pg))}</span>`), () => { p = i; if (mode === "rub") mode = was; sfx.pop(); show(); }, `${pg[0]}, level ${levelOf(pg)}`)));
  const fillBtn = ib("🪣", "Fill", () => setMode("fill")), drawBtn = ib("🖍️", "Color by hand", () => setMode("draw")), rubBtn = ib("🧽", "Eraser", () => setMode("rub"));
  if (!nums) { fillTray(); tools.append(fillBtn, drawBtn); }
  /* older children can pick a thin, medium or thick crayon tip for finer work */
  if (!nums && !young) {
    const tips = [[2.5, "Thin tip"], [7, "Medium tip"], [14, "Thick tip"]].map(([w, name]) => { const b = btn("pill tipb" + (w === tip ? " on" : ""), `<i style="--t:${Math.round(w * 1.9 + 3)}px"></i>`, () => { tip = w; sfx.pop(); say(name); tips.forEach(x => x.classList.toggle("on", x === b)); if (mode === "fill") setMode("draw", false); }, name); return b; });
    const set = el("div", "tipset"); set.append(...tips); tools.append(set);
  }
  if (!nums) tools.append(rubBtn);
  tools.append(ib("📄", "Start again", () => { if (mode === "rub") mode = was; show(); }));
  if (!nums) tools.append(ib("✅", "All done", () => ctx.done(), "pill go"));
  side.append(thumbs, tray, tools);
  wrap.append(box, side);
  ctx.stage.append(el("div", "", WAX), wrap);
  const old = cfg.resume && pages.findIndex(pg => pg[0] === cfg.resume.state.page);
  if (old >= 0) p = old;
  show();
  if (old >= 0) { keeper.reopen(); putBack(cfg.resume.state); }
}
