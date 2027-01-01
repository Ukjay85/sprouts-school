"use strict";
/* What is on the shelves for each age. Add or change activities here. */

const AREAS = {
  life: ["🧺 Everyday Skills", "#f0a030"], kitchen: ["🍳 Kitchen", "#e2603a"], puzzle: ["🧩 Puzzles", "#4f67d8"], zoo: ["🦁 Animals", "#5f9e2f"], maps: ["🌎 Geography", "#1f8fc9"], sense: ["🌈 Senses", "#f06a9b"], lang: ["🔤 Letters & Words", "#3f86e0"],
  math: ["🔢 Numbers", "#e8574a"], stem: ["🔬 Science & Building", "#35a564"], art: ["🎨 Coloring & Art", "#1fa6a0"], music: ["🎵 Music", "#b8439c"], play: ["🎈 Games", "#8d5bd0"],
  /* shelves of the 7–8 room (first grade) */
  read: ["📖 Reading", "#2f6fd6"], write: ["✏️ Writing", "#b96a24"], math1: ["🔢 1st Grade Math", "#d3453a"], math2: ["🧮 2nd Grade Math", "#c2571a"], math3: ["✖️ 3rd Grade Math", "#a8327e"], sci: ["🔬 Science", "#2c9957"], think: ["🧠 Thinking", "#7449c2"]
};
/* Real-world versions of each shelf, shown to grown-ups and at break time. */
const HOME_IDEAS = {
  life: "Pour dry rice or water between two small jugs over a tray.",
  kitchen: "Wash plastic cups and plates together in a bowl of soapy water, then dry them.",
  puzzle: "Do a jigsaw together, or play a board game where you plan your moves.",
  zoo: "Go for an animal walk. Look for birds, squirrels and bugs, and count the ones you see.",
  maps: "Draw a simple map of your home together. Mark the bedroom, the kitchen and the front door.",
  sense: "Sort a pile of buttons, socks or blocks by color, then by size.",
  lang: "Draw letters with one finger in a tray of salt or flour.",
  math: "Count real things together: stairs, apple slices, spoons at the table.",
  stem: "Fill a bowl with water and test what sinks and what floats.",
  music: "Tap a beat on a pot with a wooden spoon and take turns copying each other.",
  art: "Color on paper with chunky crayons and name the colors together.",
  play: "Play a memory game with pairs of socks or playing cards.",
  read: "Read a page of a picture book together, taking turns with each sentence.",
  write: "Write a shopping list or a short note together and read it back.",
  math1: "Count out coins, or add up the dots on two dice.",
  math2: "Measure things around the home with a ruler, and count the change after buying something small.",
  math3: "Share snacks fairly between plates, and work out the area of a table top in square tiles or sticky notes.",
  sci: "Go outside and look at your shadow in the morning and again in the afternoon.",
  think: "Build a marble run or a bridge from cardboard tubes and tape, test it, and fix what fails."
};
const A = (area, icon, name, engine, cfg) => ({ area, icon, name, eng: engine.name, run: ctx => engine(ctx, cfg || {}) });

/* ---------- word and picture lists ---------- */
const FIRST = { A: ["🍎", "apple"], B: ["🐻", "bear"], C: ["🐱", "cat"], D: ["🐶", "dog"], E: ["🥚", "egg"], F: ["🐟", "fish"], G: ["🐐", "goat"], H: ["🎩", "hat"], J: ["🫙", "jar"], K: ["🔑", "key"], L: ["🦁", "lion"], M: ["🌙", "moon"], N: ["👃", "nose"], O: ["🐙", "octopus"], P: ["🐷", "pig"], R: ["🌈", "rainbow"], S: ["☀️", "sun"], T: ["🐢", "turtle"], U: ["☂️", "umbrella"], V: ["🎻", "violin"], W: ["🐳", "whale"], Y: ["🪀", "yo-yo"], Z: ["🦓", "zebra"] };
const LETTERS = Object.keys(FIRST);
const ANIMALS = [["🐶", "dog", "Woof woof!"], ["🐱", "cat", "Meow!"], ["🐮", "cow", "Moo!"], ["🐷", "pig", "Oink oink!"], ["🐑", "sheep", "Baa!"], ["🦆", "duck", "Quack quack!"], ["🐸", "frog", "Ribbit!"], ["🦁", "lion", "Roar!"], ["🐓", "rooster", "Cock a doodle doo!"], ["🐴", "horse", "Neigh!"]];
const CRITTERS = [..."🐶🐱🐰🦊🐻🐼🐸🐵🐷🐥🦁🐯"];
const FOOD = [..."🍎🍌🍓🍇🍉🍊🍐🥕🌽🍒"];
const CVC = [["cat", "🐱"], ["dog", "🐶"], ["sun", "☀️"], ["pig", "🐷"], ["bus", "🚌"], ["bed", "🛏️"], ["fox", "🦊"], ["box", "📦"], ["van", "🚐"], ["bug", "🐛"], ["hat", "🎩"], ["cup", "🥤"]];
const WORDS6 = [["fish", "🐟"], ["frog", "🐸"], ["star", "⭐"], ["moon", "🌙"], ["tree", "🌳"], ["duck", "🦆"], ["ship", "🚢"], ["milk", "🥛"], ["bird", "🐦"], ["cake", "🎂"]];
const WORDS7 = [["apple", "🍎"], ["train", "🚂"], ["horse", "🐴"], ["cloud", "☁️"], ["whale", "🐳"], ["truck", "🚚"], ["turtle", "🐢"], ["flower", "🌻"], ["rabbit", "🐰"], ["pencil", "✏️"]];
const VEHICLES = [..."🚗🚌🚂🚜🚚🚒🚲⛵🚁🚐"];
const RHYMES = [["🐱 cat", "🎩 hat"], ["🐝 bee", "🌳 tree"], ["⭐ star", "🚗 car"], ["🌙 moon", "🥄 spoon"], ["🦊 fox", "📦 box"], ["🐶 dog", "🐸 frog"], ["🏠 house", "🐭 mouse"], ["🐻 bear", "🍐 pear"], ["🐐 goat", "⛵ boat"]];
const READ6 = [["The frog is green.", "🐸"], ["I see a big ship.", "🚢"], ["The sun is hot.", "☀️"], ["A pig is pink.", "🐷"], ["This is my hat.", "🎩"], ["The bus can go fast.", "🚌"], ["A fish can swim.", "🐟"], ["I sleep in my bed.", "🛏️"]];
const READ7 = [["I have eight arms and live in the sea.", "🐙"], ["I am yellow and black, and I make honey.", "🐝"], ["I carry my house on my back.", "🐌"], ["You use me when it is raining.", "☂️"], ["I have a very long neck.", "🦒"], ["I fly high and take people to space.", "🚀"], ["I have a long trunk and big ears.", "🐘"], ["I am cold and white, and I fall in winter.", "❄️"]];

/* ---------- lesson cards ---------- */
const card = (html, name, fact, ask) => ({ html, name, fact, ask });
const colorCards = Object.keys(COLORS).map(c => card(shape("circle", COLORS[c]), c));
const shapeCards = (names, c = "#8d5bd0") => names.map(n => card(shape(n, c), n, undefined, `Show me the ${n}.`));
const letterCards = f => LETTERS.map(l => ({ html: f(l), name: f(l), say: `This is ${l}. ${l}, as in ${FIRST[l][1]}.`, ask: `Show me ${l}, as in ${FIRST[l][1]}.` }));
const FEELINGS = [card("😊", "happy"), card("😢", "sad"), card("😠", "angry"), card("😌", "calm"), card("😴", "sleepy"), card("😮", "surprised")];
const BODY = [card("👁️", "eye"), card("👂", "ear"), card("👃", "nose"), card("👄", "mouth"), card("✋", "hand"), card("🦶", "foot")];
const SEASONS = [card("🌷", "spring", "New leaves and flowers grow."), card("🏖️", "summer", "The days are long and hot."), card("🍂", "fall", "Leaves change color and drop."), card("❄️", "winter", "The days are short and cold.")];
const GO = [card("🚗", "car"), card("🚌", "bus"), card("🚂", "train"), card("🚜", "tractor"), card("🚚", "truck"), card("🏗️", "crane"), card("🚲", "bicycle"), card("⛵", "sailboat"), card("✈️", "airplane")];
const GARDEN = [card("🌻", "sunflower", "A sunflower turns to face the sun."), card("🌷", "tulip", "A tulip grows from a bulb in spring."), card("🌹", "rose", "A rose smells sweet and has thorns."), card("🌵", "cactus", "A cactus stores water inside."), card("🌳", "tree", "A tree has a trunk, branches and leaves."), card("🍀", "clover", "Clover grows low in the grass.")];
const SOLIDS = [card(solid("cube"), "cube", "Six flat square sides. It can stack."), card(solid("sphere"), "sphere", "Round all over, like a ball. It rolls!"), card(solid("cone"), "cone", "Round at the bottom with a point on top."), card(solid("cylinder"), "cylinder", "Like a can. It can roll and stack.")];
const PLANT = [card("🫚", "root", "Roots drink water from the soil."), card("🎋", "stem", "The stem holds the plant up tall."), card("🍃", "leaf", "Leaves use sunlight to make food."), card("🌸", "flower", "Flowers help make new seeds."), card("🍎", "fruit", "Fruit keeps the seeds safe inside.")];
const MACHINES = [card("🛞", "wheel", "A wheel helps heavy things roll."), card("🛝", "ramp", "A ramp helps things slide up and down."), card("🏗️", "pulley", "A pulley uses a rope and a wheel to lift things."), card("🔩", "screw", "A screw twists to hold things tight."), card("⚖️", "lever", "A lever tips on one point to lift things.")];
const SPACE = [card("☀️", "Sun", "The Sun is a star. It gives us light and heat.", "Show me the Sun."), card("🌍", "Earth", "Earth is our home. It is mostly covered in water."), card("🌕", "Moon", "The Moon travels around Earth about once a month.", "Show me the Moon."), card("🪐", "Saturn", "Saturn has rings made of ice and rock."), card("☄️", "comet", "A comet is a ball of ice and dust with a long tail.", "Show me the comet.")];
const MONEY = [card("🌎", "planet", "Land and sea together make our planet, Earth."), card("🏞️", "river", "A river is water that flows across the land."), card("🏝️", "island", "An island has water all the way around it."), card("🏜️", "desert", "A desert gets very little rain."), card("🏔️", "mountain", "A mountain is land that rises very high.")];

/* ---------- question makers ---------- */
const many = (e, n) => Array(n).fill(e).join("");
const dotQ = max => ({ make: () => { const n = rnd(1, max), e = pick(FOOD); return { say: "How many do you see? Tap the same number of dots.", show: many(e, n), opts: shuffle(range(1, max)).map(k => ({ html: `<span class="dotopt">${many("<i></i>", k)}</span>`, ok: k === n, label: String(k) })), yes: `${n}!` }; } });
const countQ = max => ({ make: () => { const n = rnd(1, max), e = pick(FOOD); return { say: "How many do you see?", show: many(e, n), opts: numbersNear(n, 3, 1, max), yes: `${n}!` }; } });
const shadowQ = n => ({ make: () => { const s = sample(CRITTERS.concat(FOOD), n), r = s[0]; return { say: "What made this shadow?", show: `<span class="dark">${r}</span>`, opts: choices(r, s, n, x => ({ html: x })) }; } });
const oddQ = groups => ({ make: () => { const [a, b] = sample(groups, 2), odd = pick(b), g = sample(a, 3); return { say: "Which one does not belong?", opts: choices(odd, [odd, ...g], 4, x => ({ html: x })) }; } });
const ODD_EASY = [[..."🐶🐱🐰🐻"], [..."🍎🍌🍓🍇"], [..."🚗🚌🚂🚜"], [..."🌸🌻🌷🌹"]];
const ODD_HARD = [[..."🐟🐙🐳🦀"], [..."🐦🦋🐝🦆"], [..."🐘🦒🦓🦏"], [..."🎻🥁🎺🎸"], [..."🔨🪚🔧🪛"]];
const patternQ = units => ({ make: () => { const [a, b, c] = sample(["🔴", "🔵", "🟡", "🟢", "⭐", "🍎", "🐸"], 3), u = [...pick(units)].map(k => ({ A: a, B: b, C: c })[k]), len = u.length * 2 + rnd(0, u.length - 1), seq = range(0, len).map(i => u[i % u.length]); return { say: "What comes next?", show: seq.slice(0, len).join(" ") + " ❓", opts: choices(seq[len], [...new Set([a, b, c])], 3, x => ({ html: x })) }; } });
const numPatternQ = steps => ({ make: () => { const s = pick(steps), a = rnd(0, 9), n = a + s * 4; return { say: "What number comes next?", show: range(0, 3).map(i => a + s * i).join(", ") + ", ❓", opts: numbersNear(n, 4), yes: `${n}! We are counting by ${s}.` }; } });
const addQ = (max, pics) => ({ make: () => { const a = rnd(1, max - 1), b = rnd(1, max - a), e = pick(FOOD); return { say: `${a} plus ${b}. How many altogether?`, show: pics ? `${many(e, a)} ➕ ${many(e, b)}` : `${a} + ${b} = ❓`, opts: numbersNear(a + b), yes: `${a} plus ${b} equals ${a + b}.` }; } });
/* two-digit plus one-digit with no carrying, to 30 */
const addEasyQ = { make: () => { const a = rnd(11, 25), room = Math.min(9 - a % 10, 30 - a), b = room < 1 ? 0 : rnd(1, room); if (!b) return addEasyQ.make(); return { say: `${a} plus ${b}. How many altogether?`, show: `${a} + ${b} = ❓`, opts: numbersNear(a + b), yes: `${a} plus ${b} equals ${a + b}.` }; } };
const subQ = (max, pics) => ({ make: () => { const a = rnd(3, max), b = rnd(1, a - 1), e = pick(FOOD); return { say: `${a} take away ${b}. How many are left?`, show: pics ? many(e, a - b) + `<span style="opacity:.25">${many(e, b)}</span>` : `${a} − ${b} = ❓`, opts: numbersNear(a - b), yes: `${a} minus ${b} equals ${a - b}.` }; } });
const timesQ = { make: () => { const r = rnd(2, 5), c = rnd(2, 5), e = pick(FOOD); return { say: `${r} rows of ${c}. How many?`, show: range(1, r).map(() => many(e, c)).join("<br>") , cls: "text", opts: numbersNear(r * c), yes: `${r} times ${c} equals ${r * c}.` }; } };
const moreQ = max => ({ make: () => { const [a, b] = sample(range(1, max), 2), e = pick(FOOD), w = n => ({ html: `<span style="font-size:36px;max-width:200px">${many(e, n)}</span>`, ok: n === Math.max(a, b), label: n + " pieces" }); return { say: "Tap the group with more.", opts: [w(a), w(b)] }; } });
const soundQ = { make: () => { const l = pick(LETTERS), pool = LETTERS.map(k => FIRST[k]), r = FIRST[l]; return { say: `Which one starts with ${l}?`, show: l + l.toLowerCase(), opts: choices(r, pool, 3, x => ({ html: x[0], label: x[1] })), yes: `${r[1]} starts with ${l}!` }; } };
const splitR = s => { const i = s.indexOf(" "); return [s.slice(0, i), s.slice(i + 1)]; };
const rhymeQ = { make: () => { const p = pick(RHYMES), [e, w] = splitR(p[0]), rs = RHYMES.map(x => x[1]); return { say: `What rhymes with ${w}?`, show: e, opts: choices(p[1], rs, 3, x => ({ html: splitR(x)[0], label: splitR(x)[1] })), yes: `${w}, ${splitR(p[1])[1]}. They rhyme!` }; } };
const readQ = list => ({ make: () => { const r = pick(list); return { say: "Read it. Then find the picture.", show: r[0], cls: "text", opts: choices(r, list, 4, x => ({ html: x[1] })), yes: r[0] }; } });
const animalQ = { make: () => { const r = pick(ANIMALS); return { say: `Who says ${r[2]}`, opts: choices(r, ANIMALS, 3, x => ({ html: x[0], label: x[1] })), yes: `The ${r[1]} says ${r[2]}` }; } };
const needQ = { make: () => pick([["It is raining!", "☂️", ["🕶️", "🍦"]], ["It is cold outside!", "🧤", ["🩳", "🕶️"]], ["Time to brush your teeth!", "🪥", ["🔨", "⚽"]], ["Time to eat soup!", "🥄", ["✏️", "🧦"]], ["Your hands are dirty!", "🧼", ["🎩", "🍌"]], ["It is time for bed!", "🛏️", ["🚲", "🥁"]], ["The sun is so bright!", "🕶️", ["🧤", "🧣"]]]), n: 5 };
const needWrap = { n: 5, make: i => { const [s, ok, no] = needQ.make(i); return { say: `${s} What do you need?`, opts: choices(ok, [ok, ...no], 3, x => ({ html: x })) }; } };
const clockQ = mins => ({ make: () => { const m = pick(mins), h = rnd(1, 12), f = (a, b) => `${a}:${String(b).padStart(2, "0")}`, r = f(h, m), pool = [r]; while (pool.length < 3) { const x = f(rnd(1, 12), pick(mins)); if (!pool.includes(x)) pool.push(x); } return { say: "What time is it?", show: clock(h, m), opts: choices(r, pool, 3, x => ({ html: x, cls: "words" })), yes: m ? `${h} ${m}` : `${h} o'clock` }; } });
const fracQ = { make: () => { const F = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4]], r = pick(F), W = { 2: "halves", 3: "thirds", 4: "quarters" }; return { say: `Find the pie with ${r[0]} of ${r[1]} equal parts colored in.`, show: `${r[0]} of ${r[1]} parts`, cls: "text", opts: choices(r, F, 3, x => ({ html: pie(...x), label: "A pie" })) }; } };
const mathBubble = () => { const s = rnd(5, 10), mk = n => { const a = rnd(0, n); return `${a}+${n - a}`; }; return { say: `Pop the bubbles that make ${s}!`, yes: () => mk(s), no: () => mk(pick([s - 2, s - 1, s + 1, s + 2])) }; };
const letterBubble = f => () => { const l = pick(LETTERS); return { say: `Pop the letter ${f(l)}!`, yes: () => f(l), no: () => f(pick(LETTERS.filter(x => x !== l))) }; };
const numBubble = max => () => { const n = rnd(1, max); return { say: `Pop the number ${n}!`, yes: () => String(n), no: () => { let k; do k = rnd(1, max); while (k === n); return String(k); } }; };

/* ---------- pairs, orders, baskets ---------- */
const same = (list, n) => ({ pairs: (k = n) => sample(list, k).map(x => [x, x]) });
const mumBaby = n => ({ say: "Match the big letter to the little letter.", pairs: () => sample(LETTERS, n).map(l => [l, l.toLowerCase()]) });
const wordPairs = (list, n) => ({ say: "Match the word to its picture.", pairs: () => sample(list, n).map(([w, p]) => [`<small style="font-size:.5em">${w}</small>`, p]) });
const sumPairs = n => ({ say: "Match the problem to its answer.", pairs: () => sample(range(4, 16), n).map(s => { const a = rnd(1, s - 1); return [`<small style="font-size:.55em">${a}+${s - a}</small>`, s]; }) });
const tower = n => ({ tower: true, n: 2, make: () => ({ say: "Build the tower. Start with the biggest block!", items: range(0, n - 1).map(i => { const s = 116 - i * (96 / n); return `<div class="block" style="width:${s}px;height:${n > 6 ? s * .5 : s * .62}px"></div>`; }) }) });
const orderNums = (gen, text) => ({ n: 3, make: () => { const items = gen(); return { say: text, items: items.map(String), names: items.map(String) }; } });
const steps = list => ({ n: list.length, make: i => ({ say: list[i][0], items: list[i][1], names: list[i][2] }) });
const LIFE = [["Put the butterfly's life in order.", ["🥚", "🐛", "🫘", "🦋"], ["egg", "caterpillar", "chrysalis", "butterfly"]], ["Put the chicken's life in order.", ["🥚", "🐣", "🐥", "🐔"], ["egg", "hatching", "chick", "hen"]], ["How does a tree grow?", ["🌰", "🌱", "🪴", "🌳"], ["seed", "sprout", "small plant", "big tree"]]];
const colorBins = cs => cs.map(c => ({ k: c, name: c, html: shape("circle", COLORS[c]).replace("<svg", '<svg width="56" height="56"'), color: COLORS[c] }));
const colorSort = (cs, n) => ({ n, say: "Put each one in the basket with the same color.", bins: colorBins(cs), items: cs.flatMap(c => ["circle", "star", "heart", "square"].map(s => ({ k: c, html: shape(s, COLORS[c]) }))) });
const shapeSort = { n: 8, say: "Put each shape in its basket.", bins: ["circle", "square", "triangle"].map(s => ({ k: s, name: s, html: shape(s, "#b9b2cc").replace("<svg", '<svg width="56" height="56"') })), items: ["circle", "square", "triangle"].flatMap(s => ["red", "blue", "green", "orange"].map(c => ({ k: s, html: shape(s, COLORS[c]) }))) };
const basket = (say, bins, rows, n) => ({ say, n, bins: bins.map(([k, html, name]) => ({ k, html, name })), items: rows.map(([html, name, k, why]) => ({ html, name, k, why })) });
const LIVING = basket("Is it living, or not living?", [["y", "🌱", "Living"], ["n", "🧱", "Not living"]], [["🐶", "dog", "y"], ["🌳", "tree", "y"], ["🐛", "caterpillar", "y"], ["🌻", "sunflower", "y"], ["🐟", "fish", "y"], ["🪨", "rock", "n"], ["🚗", "car", "n"], ["🧸", "teddy bear", "n"], ["🪑", "chair", "n"], ["⚽", "ball", "n"]]);
const HOMES = basket("Where does each animal live?", [["w", "🌊", "Water"], ["l", "🌾", "Land"]], [["🐟", "fish", "w"], ["🐙", "octopus", "w"], ["🐳", "whale", "w"], ["🐬", "dolphin", "w"], ["🐮", "cow", "l"], ["🐘", "elephant", "l"], ["🐰", "rabbit", "l"], ["🦁", "lion", "l"]]);
const RECYCLE = basket("Help sort the trash!", [["p", "📄", "Paper"], ["b", "🍃", "Compost"], ["g", "🥫", "Metal & glass"]], [["📰", "newspaper", "p"], ["📦", "box", "p"], ["✉️", "envelope", "p"], ["🍌", "banana peel", "b"], ["🍎", "apple core", "b"], ["🥚", "egg shell", "b"], ["🥫", "can", "g"], ["🫙", "jar", "g"], ["🍾", "bottle", "g"]]);
const MAGNET = basket("Will a magnet pull it?", [["y", "🧲", "Yes"], ["n", "🚫", "No"]], [["📎", "steel paper clip", "y", "Steel sticks to a magnet."], ["🔩", "steel bolt", "y", "Steel sticks to a magnet."], ["🔧", "steel wrench", "y", "Steel sticks to a magnet."], ["🪵", "wood", "n", "Wood does not stick."], ["🧦", "sock", "n", "Cloth does not stick."], ["🥛", "glass of milk", "n", "Glass does not stick."], ["🧽", "sponge", "n", "A sponge does not stick."]], 7);
const MATTER = basket("Is it a solid, a liquid, or a gas?", [["s", "🧊", "Solid"], ["l", "💧", "Liquid"], ["g", "💨", "Gas"]], [["🪨", "rock", "s"], ["🧱", "brick", "s"], ["🪵", "wood", "s"], ["🥛", "milk", "l"], ["🍯", "honey", "l"], ["🌧️", "rain", "l"], ["🎈", "air in a balloon", "g"], ["♨️", "steam", "g"], ["🌬️", "wind", "g"]]);
const CIRCUIT = basket("Will electricity flow through it and light the bulb?", [["y", "💡", "Yes"], ["n", "🔌", "No"]], [["🪙", "metal coin", "y", "Metal lets electricity flow."], ["🔑", "metal key", "y", "Metal lets electricity flow."], ["🥄", "metal spoon", "y", "Metal lets electricity flow."], ["🪵", "wood", "n", "Wood stops electricity."], ["🧤", "rubber glove", "n", "Rubber stops electricity."], ["🧸", "teddy bear", "n", "Cloth stops electricity."], ["🧴", "plastic bottle", "n", "Plastic stops electricity."]], 7);
const EVENODD = { n: 8, say: "Even numbers make pairs. Odd numbers have one left over.", bins: [{ k: 0, html: "👯", name: "Even" }, { k: 1, html: "🧍", name: "Odd" }], items: range(1, 20).map(n => ({ k: n % 2, html: String(n) })) };

const TRAVEL = basket("How does it travel?", [["l", "🛣️", "Land"], ["w", "🌊", "Water"], ["a", "☁️", "Air"]], [["🚗", "car", "l"], ["🚌", "bus", "l"], ["🚂", "train", "l"], ["🚜", "tractor", "l"], ["⛵", "sailboat", "w"], ["🚢", "ship", "w"], ["🛶", "canoe", "w"], ["✈️", "airplane", "a"], ["🚁", "helicopter", "a"]]);

/* ---------- match games and quick-look cards ---------- */
const COLOR_THINGS = [["red", "🍓"], ["yellow", "🍌"], ["green", "🐸"], ["orange", "🥕"], ["blue", "🐳"], ["purple", "🍇"], ["pink", "🌸"], ["brown", "🐻"]];
const sameMatch = (list, n) => ({ say: "Find the two that are the same.", pairs: () => sample(list, n).map(x => [x, x]) });
const colorMatch = n => ({ say: "Match each color to something that color.", pairs: () => sample(COLOR_THINGS, n).map(([c, e]) => [shape("circle", COLORS[c]), e]) });
const shadowMatch = n => ({ say: "Match each one to its shadow.", pairs: () => sample(CRITTERS.concat(VEHICLES), n).map(x => [x, `<span class="dark">${x}</span>`]) });
const countMatch = (max, n) => ({ say: "Match each number to its dots.", pairs: () => sample(range(1, max), n).map(k => [String(k), dots(k)]) });
const snapQ = (max, ms) => ({ make: () => { const n = rnd(1, max); return { say: "Quick look! How many dots?", show: dots(n), flash: ms, opts: numbersNear(n, 3, 1), yes: `${n}!` }; } });

const ART = [
  A("art", "🐟", "Animal Coloring Book", coloring, { book: "animals" }), A("art", "🚗", "Cars & Trucks Coloring Book", coloring, { book: "go" }), A("art", "🚒", "Construction & Fire Trucks", coloring, { book: "build" }),
  A("art", "🌷", "Garden Coloring Book", coloring, { book: "garden" }), A("art", "🏠", "Shapes Coloring Book", coloring, { book: "shapes" }), A("art", "🖍️", "Painting", painting)
];

/* ---------- the rooms ---------- */
const AGES = [
  { age: 2, plant: "🌰", color: "#ef6a4c", acts: [
    A("life", "🫗", "Pouring", pouring, { near: 16, speed: .7 }), A("life", "🧼", "Wash Hands", ordering, steps([["Let's wash our hands! What comes first?", ["🚰", "🧼", "👐"], ["water on", "soap", "all clean"]]])),
    A("sense", "🎨", "Colors", lesson, { items: colorCards.slice(0, 4), n: 3 }),
    A("sense", "🧺", "Color Baskets", sorting, colorSort(["red", "blue"], 6)), A("music", "🎵", "Xylophone", xylophone), A("sense", "🧱", "Block Tower", towerGame, { n: 3 }),
    A("lang", "🐮", "Who Says Moo?", quiz, { ...animalQ, n: 5 }), A("lang", "👃", "My Body", lesson, { art: true, items: BODY, n: 3 }), A("lang", "〰️", "First Lines", writingPad, { set: "lines" }),
    A("math", "🍓", "One, Two, Three", quiz, { ...dotQ(3), n: 5 }), A("stem", "🔎", "Shadow Match", quiz, { ...shadowQ(2), n: 5 }),
    A("lang", "🚗", "Things That Go", lesson, { art: true, items: GO, n: 3 }),
    A("play", "🧩", "Match Game", matching, sameMatch(CRITTERS, 3)), A("play", "🃏", "Memory", memory, same(CRITTERS, 2)), A("play", "🚚", "Truck Match", matching, sameMatch(VEHICLES, 3)),
    A("play", "🫧", "Bubble Pop", bubbles, { pics: CRITTERS, secs: 9 }), A("play", "🐰", "Peekaboo", peek, { say: "Tap the animals when they peek out!", pop: () => pick(CRITTERS), ms: 2600, n: 8 }), ...ART ] },
  { age: 3, plant: "🌱", color: "#dd8f00", acts: [
    A("life", "🫗", "Pouring", pouring, { near: 12, speed: .8 }), A("life", "☂️", "What Do I Need?", quiz, needWrap),
    A("sense", "🧱", "Pink Tower", towerGame, { n: 5 }), A("sense", "🧺", "Color Baskets", sorting, colorSort(["red", "blue", "yellow"], 8)), A("sense", "🔺", "Shapes", lesson, { art: true, items: shapeCards(["circle", "square", "triangle", "star", "heart"]), n: 4 }), A("sense", "🟦", "Shape Baskets", sorting, shapeSort), A("music", "🎵", "Xylophone", xylophone),
    A("lang", "🔤", "Meet the Letters", lesson, { items: letterCards(l => l), n: 3 }), A("lang", "🐮", "Animal Sounds", quiz, animalQ), A("lang", "✏️", "Trace Lines", writingPad, { set: "lines" }),
    A("math", "🍎", "Count to 5", quiz, countQ(5)), A("math", "🍇", "Which Has More?", quiz, moreQ(5)), A("math", "👀", "Quick Look", quiz, { ...snapQ(4, 2500), n: 5 }),
    A("stem", "🧪", "Color Lab", colorLab), A("stem", "🐳", "Animal Homes", sorting, HOMES), A("stem", "🌻", "In the Garden", lesson, { art: true, items: GARDEN, n: 3 }), A("stem", "🚜", "Things That Go", lesson, { art: true, items: GO, n: 4 }),
    A("play", "🧩", "Color Match", matching, colorMatch(4)), A("play", "🌗", "Shadow Match Game", matching, shadowMatch(4)), A("play", "🚚", "Truck Memory", memory, same(VEHICLES, 3)),
    A("play", "🃏", "Memory", memory, same(CRITTERS, 3)), A("play", "🔎", "Shadow Match", quiz, shadowQ(3)), A("play", "🫧", "Bubble Pop", bubbles, { pics: CRITTERS, n: 12 }), A("play", "🐹", "Peekaboo", peek, { say: "Tap the animals when they peek out!", pop: () => pick(CRITTERS), ms: 2000 }), ...ART ] },
  { age: 4, plant: "🌿", color: "#3a9f4c", acts: [
    A("life", "🫗", "Careful Pouring", pouring, { near: 8, speed: .9 }), A("life", "🥪", "Get It in Order", ordering, steps([["Wash your hands. What comes first?", ["🚰", "🧼", "🫧", "🧻"], ["water", "soap", "scrub", "dry"]], ["Get ready for bed!", ["🛁", "🪥", "📖", "😴"], ["bath", "brush teeth", "story", "sleep"]]])),
    A("sense", "🧱", "Pink Tower", towerGame, { n: 7 }), A("sense", "🧊", "Solid Shapes", lesson, { art: true, items: SOLIDS }), A("music", "🎵", "Copy the Tune", xylophone, { copy: 3 }),
    A("lang", "🔤", "Letter Sounds", lesson, { items: letterCards(l => l + l.toLowerCase()), n: 4 }), A("lang", "🍎", "First Sounds", quiz, soundQ), A("lang", "✏️", "Write ABC", writingPad, { set: "upper" }), A("math", "🔢", "Write Numbers", writingPad, { set: "num" }),
    A("math", "🍓", "Count to 10", quiz, countQ(10)), A("math", "🔢", "Number Line-Up", ordering, orderNums(() => { const a = rnd(1, 5); return range(a, a + 4); }, "Put the numbers in order. Smallest first!")), A("math", "🔴", "Patterns", quiz, patternQ(["AB", "AAB"])), A("math", "👀", "Quick Look", quiz, snapQ(5, 2000)), A("math", "🧩", "Count Match", matching, countMatch(6, 4)),
    A("stem", "🌊", "Sink or Float?", sinkFloat), A("stem", "🧪", "Color Lab", colorLab), A("stem", "🌱", "Living or Not?", sorting, LIVING), A("stem", "🍂", "Seasons", lesson, { items: SEASONS }), A("stem", "🚁", "Land, Water or Air?", sorting, TRAVEL), A("stem", "🌻", "In the Garden", lesson, { art: true, items: GARDEN, n: 5 }),
    A("play", "🌗", "Shadow Match Game", matching, shadowMatch(5)),
    A("play", "🃏", "Memory", memory, same(CRITTERS.concat(FOOD), 6)), A("play", "🫧", "Letter Pop", bubbles, { goal: letterBubble(l => l), n: 6 }), A("play", "✨", "Dot to Dot", dotToDot), A("play", "🐭", "Maze", maze, { size: 5, pics: ["🐭", "🧀"], say: "Help the mouse find the cheese!" }), A("play", "🤔", "Odd One Out", quiz, oddQ(ODD_EASY)), ...ART ] },
  { age: 5, plant: "🌷", color: "#1f86cc", acts: [
    A("life", "♻️", "Recycling Helper", sorting, RECYCLE), A("life", "🕐", "O'Clock", quiz, clockQ([0])),
    A("sense", "🧱", "Tall Pink Tower", towerGame, { n: 10 }), A("music", "🎵", "Copy the Tune", xylophone, { copy: 4 }), A("sense", "🛑", "More Shapes", lesson, { art: true, items: shapeCards(["rectangle", "oval", "diamond", "pentagon", "hexagon"]), n: 5 }),
    A("lang", "🅰️", "Build a Word", buildWord, { words: CVC, extra: 2 }), A("lang", "🎤", "Rhyme Time", quiz, rhymeQ), A("lang", "🍎", "First Sounds", quiz, soundQ), A("lang", "✏️", "Write abc", writingPad, { set: "lower" }), A("math", "🔢", "Write Numbers", writingPad, { set: "num" }),
    A("math", "➕", "Adding", quiz, addQ(8, true)), A("math", "➖", "Taking Away", quiz, subQ(8, true)), A("math", "📿", "Golden Beads", goldenBeads, { min: 11, max: 29 }), A("math", "👀", "Quick Look", quiz, snapQ(8, 1800)), A("math", "🔢", "Number Line-Up", ordering, orderNums(() => sample(range(1, 20), 5).sort((a, b) => a - b), "Put the numbers in order. Smallest first!")),
    A("stem", "🚚", "Code the Truck", robot, { size: 4, rocks: 2 }), A("stem", "🦋", "Life Cycles", ordering, steps(LIFE)), A("stem", "🌻", "Parts of a Plant", lesson, { art: true, items: PLANT, n: 5 }), A("stem", "🌉", "Bridge Builder", bridge, { len: 8, extra: 1 }), A("stem", "🌊", "Sink or Float?", sinkFloat), A("stem", "🔴", "Patterns", quiz, patternQ(["ABC", "AAB", "ABB"])),
    A("art", "🔢", "Color by Number", coloring, { numbers: "plain" }), A("play", "🃏", "Big and Little Letters", memory, mumBaby(6)), A("play", "🫧", "Number Pop", bubbles, { goal: numBubble(20), n: 7, secs: 7 }), A("play", "✨", "Dot to Dot", dotToDot), A("play", "🐰", "Maze", maze, { size: 7, pics: ["🐰", "🥕"], say: "Help the rabbit find the carrot!" }), ...ART ] },
  { age: 6, plant: "🌻", color: "#7a52c7", acts: [
    A("life", "🕜", "Tell the Time", quiz, clockQ([0, 30])), A("life", "♻️", "Recycling Helper", sorting, RECYCLE), A("music", "🎵", "Copy the Tune", xylophone, { copy: 5 }),
    A("lang", "🅱️", "Build a Word", buildWord, { words: WORDS6, extra: 3 }), A("lang", "📖", "Read and Find", quiz, readQ(READ6)), A("lang", "🎤", "Rhyme Time", quiz, rhymeQ), A("lang", "✏️", "Write Words", writingPad, { set: "words" }), A("lang", "🖋️", "First Cursive", writingPad, { set: "clower" }),
    A("math", "➕", "Adding to 20", quiz, addQ(20)), A("math", "➖", "Take Away", quiz, subQ(15)), A("math", "📿", "Golden Beads", goldenBeads, { min: 30, max: 99 }), A("math", "👯", "Even or Odd?", sorting, EVENODD), A("math", "👀", "Quick Look", quiz, snapQ(10, 1500)), A("math", "🐾", "Number Patterns", quiz, numPatternQ([1, 2, 5, 10])),
    A("stem", "🚚", "Code the Truck", robot, { size: 5, rocks: 5 }), A("stem", "🧲", "Magnet Test", sorting, MAGNET), A("stem", "🛞", "Simple Machines", lesson, { art: true, items: MACHINES, n: 5 }), A("stem", "⚖️", "Balance It", balance, { parts: 2, max: 8 }), A("stem", "🌉", "Bridge Builder", bridge, { len: 10, extra: 2 }), A("stem", "🦋", "Life Cycles", ordering, steps(LIFE)),
    A("art", "➕", "Color by Sums", coloring, { numbers: "sums" }), A("play", "🃏", "Word Memory", memory, wordPairs(WORDS6, 6)), A("play", "✨", "Skip-Count Dots", dotToDot, { by: 2 }), A("play", "🫧", "Math Bubbles", bubbles, { goal: mathBubble, n: 6 }), A("play", "🐝", "Maze", maze, { size: 9, pics: ["🐝", "🌻"], say: "Help the bee find the flower!" }), A("play", "🤔", "Odd One Out", quiz, oddQ(ODD_HARD)), ...ART ] },
  { age: 7, plant: "🌳", color: "#cf4387", acts: [
    A("life", "🕒", "Tell the Time", quiz, clockQ([0, 15, 30, 45])), A("life", "🥧", "Fractions", quiz, fracQ), A("music", "🎵", "Copy the Tune", xylophone, { copy: 6 }),
    A("lang", "🔠", "Spell It", buildWord, { words: WORDS7, extra: 4 }), A("lang", "📖", "Riddle Reading", quiz, readQ(READ7)), A("lang", "🖋️", "Cursive Capitals", writingPad, { set: "cupper" }), A("lang", "💌", "Cursive Words", writingPad, { set: "cwords" }),
    A("math", "➕", "Bigger Sums", quiz, addEasyQ), A("math", "➖", "Bigger Take Away", quiz, subQ(20)), A("math", "✖️", "Rows and Groups", quiz, timesQ), A("math", "📿", "Golden Beads to 999", goldenBeads, { min: 101, max: 499 }), A("math", "🐾", "Number Patterns", quiz, numPatternQ([2, 3, 4, 5, 10])),
    A("stem", "🚚", "Truck Turns", robot, { size: 5, rocks: 5, turns: true }), A("stem", "💡", "Light the Bulb", sorting, CIRCUIT), A("stem", "💧", "Solid, Liquid, Gas", sorting, MATTER), A("stem", "🪐", "Space", lesson, { items: SPACE, n: 5 }), A("stem", "🌍", "Our Earth", lesson, { art: true, items: MONEY, n: 5 }), A("stem", "⚖️", "Balance It", balance, { parts: 3, max: 6 }),
    A("play", "🃏", "Math Memory", memory, sumPairs(8)), A("play", "🫧", "Math Bubbles", bubbles, { goal: mathBubble, n: 8, secs: 7 }), A("play", "🐹", "Even Peekaboo", peek, { say: "Tap only the even numbers!", pop: () => rnd(1, 20), ok: t => t % 2 === 0, ms: 2800 }), A("play", "🚀", "Space Maze", maze, { size: 12, pics: ["🚀", "🪐"], say: "Fly the rocket to Saturn!" }), A("play", "✨", "Count by Fives Dots", dotToDot, { by: 5 }), ...ART ] }
];
