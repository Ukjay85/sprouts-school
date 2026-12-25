"use strict";
/* More shelf work, added to fill the gaps against what preschool and
   kindergarten usually cover: position and size words, counting past 10,
   opposites, syllables, story order, comparing numbers, measuring, coins,
   sight words, story questions, weather, the senses, helpers, the calendar,
   healthy habits, safety, and kindness. Loaded after rooms.js. */

const addTo = (age, ...acts) => AGES.find(a => a.age === age).acts.push(...acts);
const pic = (inner, style = "") => `<svg viewBox="0 0 100 100" style="${style}">${inner}</svg>`;
const wordOpt = x => ({ html: `<span style="font-size:30px">${x}</span>`, cls: "words", label: x });

/* ---------- ages 2 to 4: numbers ---------- */
const TABLE = '<rect x="8" y="46" width="58" height="8" rx="3" fill="#91613c"/><rect x="13" y="54" width="6" height="36" fill="#91613c"/><rect x="55" y="54" width="6" height="36" fill="#91613c"/>';
const WHERE = { on: [37, 35], under: [37, 79], "next to": [84, 79] };
const posQ = { make: () => { const w = pick(Object.keys(WHERE)), thing = pick(["ball", "block"]), draw = k => thing === "ball" ? `<circle cx="${WHERE[k][0]}" cy="${WHERE[k][1]}" r="11" fill="#e8433f"/>` : `<rect x="${WHERE[k][0] - 10}" y="${WHERE[k][1] - 10}" width="20" height="20" rx="3" fill="#2f7fe0" stroke="#2b2350" stroke-width="2"/>`; return { say: `Tap the ${thing} that is ${w} the table.`, opts: choices(w, Object.keys(WHERE), 3, k => ({ html: pic(TABLE + draw(k)), label: "A picture" })), yes: `The ${thing} is ${w} the table.` }; } };
const sizeQ = n => ({ make: () => { const e = pick(CRITTERS.concat(VEHICLES)), big = Math.random() < .5, sizes = n === 2 ? [1.25, .55] : [1.3, .85, .45], right = big ? sizes[0] : sizes[n - 1], word = n === 2 ? (big ? "big" : "little") : (big ? "biggest" : "smallest"); return { say: `Tap the ${word} one.`, opts: shuffle(sizes).map(s => ({ html: `<span style="font-size:${s}em">${e}</span>`, ok: s === right, label: e })), yes: `That is the ${word} one!` }; } });
const lengthQ = { make: () => { const [a, b] = sample([30, 45, 60, 75, 92], 2), long = Math.random() < .5, right = long ? Math.max(a, b) : Math.min(a, b), bar = w => pic(`<rect x="4" y="40" width="${w - 14}" height="20" fill="#ffd21f"/><path d="M${w - 10} 40L${w + 4} 50L${w - 10} 60Z" fill="#f6c9a0"/><rect x="4" y="40" width="8" height="20" fill="#f77fb0"/>`); return { say: long ? "Which pencil is longer?" : "Which pencil is shorter?", opts: [a, b].map(w => ({ html: bar(w), ok: w === right, label: "A pencil" })), yes: long ? "Yes, that one is longer." : "Yes, that one is shorter." }; } };
const HEAVY = [["🐘", "🐭"], ["🚚", "🚲"], ["🪨", "🪶"], ["🍉", "🍓"], ["🐻", "🐥"], ["🚜", "🛴"], ["🐴", "🐱"], ["🧱", "🍃"]];
const heavyQ = { make: () => { const p = pick(HEAVY), heavy = Math.random() < .5, right = p[heavy ? 0 : 1]; return { say: heavy ? "Which one is heavier?" : "Which one is lighter?", opts: shuffle(p).map(e => ({ html: e, ok: e === right })), yes: heavy ? "Yes, that one is heavier." : "Yes, that one is lighter." }; } };
const teenQ = { make: () => { const n = rnd(11, 15), e = pick(FOOD); return { say: "Count them all. How many?", show: `${many(e, 10)}<br>${many(e, n - 10)}`, cls: "text", opts: numbersNear(n, 3, 10), yes: `${n}! Ten and ${n - 10} more.` }; } };

/* ---------- ages 2 to 4: words ---------- */
const OPPOSITES = [["☀️", "🌙"], ["⬆️", "⬇️"], ["😊", "😢"], ["🐘", "🐭"], ["🐇", "🐢"], ["🔊", "🔇"], ["📖", "📕"], ["🧊", "♨️"]];
const OPP_WORD = { "☀️": "day", "🌙": "night", "⬆️": "up", "⬇️": "down", "😊": "happy", "😢": "sad", "🐘": "big", "🐭": "little", "🐇": "fast", "🐢": "slow", "🔊": "loud", "🔇": "quiet", "📖": "open", "📕": "closed", "🧊": "cold", "♨️": "hot" };
/* never big/little and fast/slow together: both are two animals */
const oppPairs = n => () => { let p; do p = sample(OPPOSITES, n); while (p.some(x => x[0] === "🐘") && p.some(x => x[0] === "🐇")); return p; };
const CLAPS = [["🐱", "cat", "cat"], ["🐶", "dog", "dog"], ["☀️", "sun", "sun"], ["🐸", "frog", "frog"], ["🍎", "apple", "ap, ple"], ["🐯", "tiger", "ti, ger"], ["🐰", "rabbit", "rab, bit"], ["🚜", "tractor", "trac, tor"], ["🍌", "banana", "ba, na, na"], ["🐘", "elephant", "el, e, phant"], ["🦋", "butterfly", "but, ter, fly"], ["🍅", "tomato", "to, ma, to"]];
const clapQ = { make: () => { const [e, w, parts] = pick(CLAPS), n = parts.split(",").length; return { say: `Clap the word ${w}. How many claps?`, show: e, opts: [1, 2, 3].map(k => ({ html: `<span style="font-size:.5em">${many("👏", k)}</span>`, ok: k === n, label: k + (k === 1 ? " clap" : " claps") })), yes: `${parts}. ${n} ${n === 1 ? "clap" : "claps"}!` }; } };
const STORIES3 = [["We plant a seed. What happens first?", ["🌰", "🌱", "🌻"], ["seed", "sprout", "flower"]], ["Rain is coming. What happens first?", ["☁️", "🌧️", "🌈"], ["cloud", "rain", "rainbow"]], ["Let's bake. What happens first?", ["🥚", "🥣", "🎂"], ["eggs", "mix", "cake"]], ["A chick is coming. What happens first?", ["🥚", "🐣", "🐥"], ["egg", "hatching", "chick"]]];

/* ---------- ages 2 to 4: the world around us ---------- */
const WEATHER = [card("☀️", "sunny", "The sun is out and it is warm."), card("☁️", "cloudy", "Clouds cover the sky."), card("🌧️", "rainy", "Water drops fall from the clouds."), card("🌬️", "windy", "The air is moving fast."), card("❄️", "snowy", "It is cold and snow falls down.")];
const WEAR = basket("What do we wear in this weather?", [["s", "☀️", "Sunny"], ["r", "🌧️", "Rainy"], ["c", "❄️", "Snowy"]], [["🕶️", "sunglasses", "s"], ["🩳", "shorts", "s"], ["👒", "sun hat", "s"], ["🩴", "sandals", "s"], ["☂️", "umbrella", "r"], ["🥾", "rain boots", "r"], ["🧤", "mittens", "c"], ["🧣", "scarf", "c"], ["🧥", "warm coat", "c"]], 8);
const SENSES = [card("👁️", "see", "We see with our eyes.", "Which one do we see with?"), card("👂", "hear", "We hear with our ears.", "Which one do we hear with?"), card("👃", "smell", "We smell with our nose.", "Which one do we smell with?"), card("👅", "taste", "We taste with our tongue.", "Which one do we taste with?"), card("✋", "touch", "We touch and feel with our hands.", "Which one do we touch with?")];
const SENSE_USE = [["🌸", "smell a flower", "👃"], ["🎵", "hear music", "👂"], ["🍦", "taste ice cream", "👅"], ["🌈", "see a rainbow", "👁️"], ["🧸", "feel a soft teddy bear", "✋"], ["🔔", "hear a bell", "👂"], ["🍋", "taste a lemon", "👅"], ["📖", "see the pictures in a book", "👁️"], ["🧼", "smell the soap", "👃"], ["🐱", "feel a cat's soft fur", "✋"]];
const senseQ = { make: () => { const [e, what, s] = pick(SENSE_USE); return { say: `What do you use to ${what}?`, show: e, opts: choices(s, SENSES.map(c => c.html), 3, x => ({ html: x })), yes: `Yes! That is how you ${what}.` }; } };
const HELPERS = [["🧑‍🚒", "firefighter", "A firefighter puts out fires and keeps people safe.", "🚒"], ["🧑‍⚕️", "doctor", "A doctor helps us stay healthy.", "🩺"], ["🧑‍🏫", "teacher", "A teacher helps us learn.", "📚"], ["👷", "builder", "A builder makes houses and roads.", "🏗️"], ["🧑‍🌾", "farmer", "A farmer grows our food.", "🚜"], ["🧑‍🍳", "cook", "A cook makes meals for people.", "🍳"], ["🧑‍🔧", "mechanic", "A mechanic fixes cars and trucks.", "🔧"]];
const helperCards = HELPERS.map(h => card(h[0], h[1], h[2]));
const helperMatch = n => ({ say: "Match each helper to what they use.", pairs: () => sample(HELPERS, n).map(h => [h[0], h[3]]) });

/* ---------- feelings and kindness ---------- */
const FEEL_WHY = [["The ice cream fell on the ground. How does she feel?", "😢"], ["He got a new puppy! How does he feel?", "😊"], ["It is very late at night. How does she feel?", "😴"], ["A balloon went pop! How does he feel?", "😮"], ["Someone took her toy away. How does she feel?", "😠"], ["He is lying in the grass, watching the clouds. How does he feel?", "😌"], ["Grandma came to visit! How does she feel?", "😊"], ["His best friend moved away. How does he feel?", "😢"]];
const feelQ = { make: () => { const [s, f] = pick(FEEL_WHY), name = FEELINGS.find(c => c.html === f).name; return { say: s, opts: choices(f, FEELINGS.map(c => c.html), 3, x => ({ html: x })), yes: `Yes, ${name}.` }; } };
const KIND_YOUNG = [["Your friend is crying. What can you do?", "🤗", "A hug can help a sad friend.", ["😝", "🙈"]], ["You both want the same truck. What can you do?", "🤝", "You can share and take turns.", ["✊", "😠"]], ["Your friend fell down. What can you do?", "🩹", "You can help, and get a grown-up.", ["😝", "🙈"]], ["A new child wants to play. What can you do?", "👋", "Say hello! Come and play.", ["🙅", "🙈"]], ["It is time to tidy up. What can you do?", "🧹", "Everyone helps to clean up.", ["😴", "🙅"]], ["Your friend made a picture for you. What can you do?", "😊", "Smile and say thank you.", ["😠", "🙈"]]];
const kindQ = { n: 5, make: () => { const [s, ok, yes, no] = pick(KIND_YOUNG); return { say: s, opts: choices(ok, [ok, ...no], 3, x => ({ html: x })), yes }; } };
const KIND_SORT = basket("Is it kind, or not kind?", [["y", "👍", "Kind"], ["n", "👎", "Not kind"]], [["🤗", "hugging a sad friend", "y"], ["🤝", "sharing your toys", "y"], ["🙋", "waiting for your turn", "y"], ["🧹", "helping to clean up", "y"], ["👋", "asking someone to play", "y"], ["🩹", "helping a friend who fell", "y"], ["😝", "laughing at someone", "n"], ["✊", "grabbing a toy", "n"], ["🙅", "saying you can't play", "n"], ["📣", "shouting at a friend", "n"]], 8);
const FEELINGS2 = [card("😃", "excited", "You can't wait for something good."), card("😟", "worried", "You think something might go wrong. Talking about it helps."), card("😳", "shy", "You feel unsure around new people. That is okay."), card("😤", "frustrated", "Something is hard and not working yet. Take a slow breath."), card("🥹", "proud", "You worked hard and did it!"), card("😔", "lonely", "You wish you had someone to be with.")];
const WHAT_DO = [["Two friends both want the last swing.", "Take turns", ["Push to get there first", "Shout until you get it"], "Taking turns is fair for everyone."], ["A new child is standing alone at playtime.", "Ask them to play", ["Walk away", "Point and whisper"], "Asking someone to play is kind."], ["You knocked over a friend's block tower by mistake.", "Say sorry and help rebuild it", ["Run away", "Say it was not you"], "Saying sorry and helping makes it right."], ["You feel angry because the game is hard.", "Take slow breaths and try again", ["Throw the game", "Yell at a friend"], "Slow breaths help your body calm down."], ["Your friend is sad about a lost toy.", "Ask how you can help", ["Laugh", "Say it does not matter"], "Helping shows that you care."], ["You have four crackers. Your friend has none.", "Share some", ["Hide them", "Eat them fast"], "Sharing is a kind thing to do."], ["Someone says something unkind to you.", "Say stop, and walk away", ["Say something unkind back", "Push them"], "You can use your words and ask for help."], ["A friend is still talking and you have something to say.", "Wait for your turn to talk", ["Talk louder", "Cover their mouth"], "Good listeners wait for their turn."]];
const whatDoQ = { make: () => { const [s, ok, no, yes] = pick(WHAT_DO); return { say: "What would you do?", spoken: `${s} What would you do?`, show: s, cls: "text", opts: choices(ok, [ok, ...no], 3, wordOpt), yes }; } };

/* ---------- ages 5 to 7: numbers ---------- */
/* first step: just tap the bigger (or smaller) number */
const bigQ = max => ({ make: () => { const [a, b] = sample(range(1, max), 2), big = Math.random() < .6, r = big ? Math.max(a, b) : Math.min(a, b); return { say: big ? "Tap the bigger number." : "Tap the smaller number.", opts: [a, b].map(x => ({ html: String(x), ok: x === r, label: String(x) })), yes: big ? `${Math.max(a, b)} is greater than ${Math.min(a, b)}.` : `${Math.min(a, b)} is less than ${Math.max(a, b)}.` }; } });
const cmpQ = max => ({ make: () => { const a = rnd(1, max), b = Math.random() < .2 ? a : rnd(1, max), r = a > b ? ">" : a < b ? "<" : "=", words = { ">": "is greater than", "<": "is less than", "=": "is equal to" }; return { say: "Which sign goes in the middle?", show: `${a} ❓ ${b}`, opts: [">", "<", "="].map(s => ({ html: s, ok: s === r, label: words[s] })), yes: `${a} ${words[r]} ${b}.` }; } });
const missQ = max => ({ make: () => { const a = rnd(1, max - 4), k = rnd(1, 3), n = a + k; return { say: "Which number is missing?", show: range(a, a + 4).map(x => x === n ? "❓" : x).join(", "), cls: "text", opts: shuffle([n, ...sample([a - 2, a - 1, a + 5, a + 6].filter(x => x >= 1), 2)]).map(x => ({ html: String(x), ok: x === n, label: String(x) })), yes: `${n}!` }; } });
/* ---------- measure it: slide the ruler under the pencil, then read the number ---------- */
function measureIt(ctx, cfg) {
  const n = cfg.n || 5, U = 100 / 14;   /* the board is 14 units wide; the ruler shows 0 to 10 */
  let r = 0, last = 0;
  (function round() {
    ctx.pips(r, n);
    if (r >= n) return ctx.done();
    let len; do len = rnd(2, 9); while (len === last); last = len;
    const px = rnd(2, 6) / 2, board = el("div", "mboard"), ruler = el("div", "mruler"), pencil = el("div", "mpencil", "<i></i>");
    let rx = px > 2 ? 0 : 3, ry = 62, set = false, grab = null, done = false;
    pencil.style.cssText = `left:${px * U}%;width:${len * U}%`;
    const place = () => { ruler.style.left = rx * U + "%"; ruler.style.top = ry + "%"; };
    range(0, 10).forEach(i => {
      const b = btn("mtick", `<s></s>${i}`, () => {
        if (!set || done) return;
        if (i !== len) { wrong(b); return say("Look where the tip of the pencil ends."); }
        done = true; b.classList.add("hit"); sfx.good(); burst(b); say(`${len} units long.`); r++; ctx.later(round, 1900);
      }, String(i));
      b.style.left = (i + .5) * U * 14 / 11 + "%"; ruler.append(b);
    });
    ruler.addEventListener("pointerdown", ev => {
      if (set) return;
      const q = board.getBoundingClientRect(); grab = [ev.clientX - q.left - rx * U / 100 * q.width, ev.clientY - q.top - ry / 100 * q.height];
      try { ruler.setPointerCapture(ev.pointerId); } catch (e) {} ruler.classList.add("drag");
    });
    ruler.addEventListener("pointermove", ev => {
      if (!grab) return;
      const q = board.getBoundingClientRect();
      rx = Math.max(0, Math.min(3, (ev.clientX - q.left - grab[0]) / q.width * 14)); ry = Math.max(28, Math.min(64, (ev.clientY - q.top - grab[1]) / q.height * 100)); place();
    });
    const drop = () => {
      if (!grab) return;
      grab = null; ruler.classList.remove("drag");
      /* close is good enough: the ruler clicks into place with zero at the end of the pencil */
      if (ry < 48 && Math.abs(rx - (px - .5)) < 1.1) { rx = px - .5; ry = 30; set = true; ruler.classList.add("set"); place(); sfx.pop(); ctx.prompt("Now tap the number where the pencil ends."); }
      else if (ry < 48) say("Line up the zero with the end of the pencil.");
    };
    ["pointerup", "pointercancel"].forEach(t => ruler.addEventListener(t, drop));
    board.append(pencil, ruler); place();
    ctx.stage.replaceChildren(board);
    ctx.prompt("Slide the ruler up under the pencil. Put the zero at the end.");
  })();
}
const measureQ = { make: () => { const n = rnd(2, 9), u = 20, ticks = range(0, 10).map(i => `<path d="M${10 + i * u} 44V56" stroke="#2b2350" stroke-width="2"/><text x="${10 + i * u}" y="70" font-size="11" text-anchor="middle" fill="#2b2350" font-weight="700">${i}</text>`).join(""); return { say: "How many units long is the pencil?", show: `<svg viewBox="0 0 220 76" style="width:min(88vw,460px);height:auto"><rect x="10" y="12" width="${n * u - 12}" height="20" fill="#ffd21f"/><path d="M${n * u - 2} 12L${10 + n * u} 22L${n * u - 2} 32Z" fill="#f6c9a0"/><rect x="10" y="12" width="8" height="20" fill="#f77fb0"/><rect x="4" y="42" width="212" height="32" rx="4" fill="#fff" stroke="#2b2350" stroke-width="2"/>${ticks}</svg>`, opts: numbersNear(n, 3, 1), yes: `${n} units long.` }; } };
const COIN = { penny: [1, "#c97a45", 30], nickel: [5, "#b8bcc4", 35], dime: [10, "#d5d8de", 27], quarter: [25, "#b8bcc4", 42] };
const coin = (k, style = "") => pic(`<circle cx="50" cy="50" r="${COIN[k][2]}" fill="${COIN[k][1]}" stroke="#2b2350" stroke-width="3"/><text x="50" y="57" font-size="20" font-weight="800" text-anchor="middle" fill="#2b2350">${COIN[k][0]}¢</text>`, style);
const coinCards = Object.keys(COIN).map(k => card(coin(k), k, `A ${k} is worth ${COIN[k][0]} ${COIN[k][0] === 1 ? "cent" : "cents"}.`));
const coinQ = (kinds, most) => ({ make: () => { let cs, t; do { cs = range(1, rnd(2, most)).map(() => pick(kinds)).sort((a, b) => COIN[b][0] - COIN[a][0]); t = cs.reduce((s, k) => s + COIN[k][0], 0); } while (t > 50); return { say: "How many cents altogether?", show: cs.map(k => coin(k, "width:124px;height:124px")).join(""), opts: numbersNear(t, 3, 1).map(o => ({ ...o, html: o.html + "¢" })), yes: `${t} cents.` }; } });

/* ---------- ages 5 to 7: words ---------- */
const SIGHT5 = ["the", "and", "to", "you", "it", "in", "is", "see", "we", "my", "like", "go", "can", "me", "up"];
const SIGHT6 = ["said", "was", "they", "have", "with", "what", "were", "there", "when", "your", "come", "some", "here", "little", "want"];
const sightQ = list => ({ make: () => { const w = pick(list); return { say: "Listen. Then find the word.", spoken: `Find the word: ${w}.`, show: store.voice ? "👂" : w, opts: choices(w, list, 4, wordOpt), yes: w, hint: `Listen again. ${w}.` }; } });
const TALES = [["Ben went to the pond. He saw a duck swimming.", "Where did Ben go?", "the pond", ["the shop", "the farm"]], ["Mia has a red kite. She flies it on windy days.", "What does Mia have?", "a kite", ["a bike", "a ball"]], ["The cat sat on the mat. Then it fell asleep.", "Who fell asleep?", "the cat", ["the dog", "the mat"]], ["Sam planted a seed. He gave it water every day.", "What did Sam give the seed?", "water", ["milk", "sand"]], ["It was raining, so Lily took her umbrella.", "Why did Lily take her umbrella?", "It was raining", ["It was sunny", "It was bedtime"]], ["Dad drove the truck to the farm. He picked up hay.", "What did Dad pick up?", "hay", ["apples", "a cow"]], ["Ana lost her hat at the park. Her friend Tom found it.", "Who found the hat?", "Tom", ["Ana", "Dad"]], ["The bird made a nest in the tree. It laid three eggs.", "Where is the nest?", "in the tree", ["on the roof", "in the grass"]]];
const taleQ = { make: () => { const [s, q, ok, no] = pick(TALES); return { say: q, spoken: `${s} ${q}`, show: s, cls: "text", opts: choices(ok, [ok, ...no], 3, wordOpt), yes: ok }; } };

/* ---------- ages 5 to 7: the world around us ---------- */
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const dayOrder = { n: 1, make: () => ({ say: "Put the days of the week in order. Start with Sunday.", items: DAYS.map(d => `<small style="font-size:.45em">${d}</small>`), names: DAYS }) };
const nextQ = (list, word) => ({ make: () => { const i = rnd(0, list.length - 1), after = Math.random() < .6, r = list[(i + (after ? 1 : list.length - 1)) % list.length]; return { say: `Which ${word} comes ${after ? "after" : "before"} ${list[i]}?`, show: "📅", opts: choices(r, list.filter(x => x !== list[i]), 3, wordOpt), yes: `${r} comes ${after ? "after" : "before"} ${list[i]}.` }; } });
const HEALTHY = basket("Is it an every day food, or a sometimes food?", [["y", "💪", "Every day"], ["n", "🍭", "Sometimes"]], [["🍎", "apple", "y"], ["🥕", "carrot", "y"], ["🥦", "broccoli", "y"], ["💧", "water", "y"], ["🥛", "milk", "y"], ["🍌", "banana", "y"], ["🍩", "donut", "n"], ["🍪", "cookie", "n"], ["🍬", "candy", "n"], ["🥤", "soda", "n"], ["🍟", "fries", "n"]], 9);
const SAFE = [["🚸", "Before you cross the street, you…", "stop and look both ways", ["run across fast", "look at your shoes"], "Stop, look both ways, and hold a grown-up's hand."], ["🚲", "When you ride a bike, you…", "wear a helmet", ["close your eyes", "ride in the road"], "A helmet keeps your head safe."], ["🚗", "When you get in the car, you…", "buckle your seat belt", ["stand on the seat", "open the door"], "A seat belt keeps you safe in the car."], ["🍳", "The stove is hot. You…", "stay back and do not touch", ["touch it to check", "climb up"], "Hot things can hurt. Stay back."], ["🛒", "You can't find your grown-up in the shop. You…", "stay where you are and ask a worker", ["go outside", "hide"], "Stay put and ask someone who works there."], ["🧼", "Before you eat, you…", "wash your hands", ["pet the dog", "skip it"], "Clean hands keep germs away."], ["🏊", "At the pool, you…", "only swim with a grown-up watching", ["jump in alone", "run on the wet floor"], "Water is fun when a grown-up is watching."]];
const safeQ = { make: () => { const [e, s, ok, no, yes] = pick(SAFE); return { say: s, show: e, opts: choices(ok, [ok, ...no], 3, wordOpt), yes }; } };

/* ---------- onto the shelves ---------- */
addTo(2, A("math", "🐘", "Big and Little", quiz, { ...sizeQ(2), n: 5 }));
addTo(3,
  A("math", "📍", "On, Under, Next To", quiz, { ...posQ, n: 5 }), A("math", "🐘", "Biggest and Smallest", quiz, { ...sizeQ(3), n: 5 }),
  A("lang", "🌗", "Opposites", matching, { say: "Match the opposites.", pairs: oppPairs(3), words: OPP_WORD }),
  A("stem", "🌦️", "Weather", lesson, { items: WEATHER, n: 4 }), A("life", "🧑‍🚒", "People Who Help Us", lesson, { art: true, items: helperCards, n: 4 }));
addTo(4,
  A("math", "✏️", "Longer or Shorter?", quiz, lengthQ), A("math", "⚖️", "Heavy or Light?", quiz, heavyQ), A("math", "🍇", "Count to 20", quiz, { ...teenQ, n: 5 }),
  A("lang", "👏", "Clap the Word", quiz, clapQ), A("lang", "📚", "Story Order", ordering, steps(STORIES3)), A("lang", "🌗", "More Opposites", matching, { say: "Match the opposites.", pairs: oppPairs(4), words: OPP_WORD }),
  A("stem", "🧥", "What Do I Wear?", sorting, WEAR), A("stem", "👃", "My Five Senses", lesson, { items: SENSES, n: 5 }), A("stem", "👂", "Which Sense?", quiz, senseQ),
  A("life", "🚒", "Helpers and Their Tools", matching, helperMatch(4)));
addTo(5,
  A("math", "🐊", "Greater or Less?", quiz, bigQ(20)), A("math", "💯", "Missing Number", quiz, missQ(50)),
  A("lang", "👀", "Sight Words", quiz, sightQ(SIGHT5)),
  A("life", "📅", "Days of the Week", ordering, dayOrder), A("life", "🥦", "Healthy Foods", sorting, HEALTHY));
addTo(6,
  A("math", "🐊", "Greater or Less to 100", quiz, cmpQ(100)), A("math", "💯", "Missing Number to 100", quiz, missQ(100)), A("math", "📏", "Measure It", measureIt, { n: 5 }), A("math", "🪙", "Coins", lesson, { art: true, items: coinCards, n: 4 }),
  A("lang", "👀", "More Sight Words", quiz, sightQ(SIGHT6)), A("lang", "📚", "Story Questions", quiz, taleQ),
  A("life", "📅", "Which Day?", quiz, nextQ(DAYS, "day")), A("life", "🚸", "Staying Safe", quiz, safeQ));
addTo(7,
  A("math", "🪙", "Count the Coins", quiz, coinQ(["penny", "nickel", "dime", "quarter"], 3)),
  A("life", "🗓️", "Months of the Year", quiz, nextQ(MONTHS, "month")));
addTo(6, A("math", "🪙", "Pennies and Nickels", quiz, coinQ(["penny", "nickel", "dime"], 3)));
