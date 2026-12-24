"use strict";
/* Coloring books, the match game and dot cards. */

/* Dots in tidy groups, so children learn to see "how many" at a glance. */
const dots = n => `<span class="tf" style="--c:${n < 4 ? n : n === 4 ? 2 : n <= 6 ? 3 : 5}" role="img" aria-label="${n} dots">${"<i></i>".repeat(n)}</span>`;

/* ---- match game: everything is face up; tap one, then its partner ---- */
function matching(ctx, cfg) {
  const n = cfg.rounds || (ctx.age <= 4 ? 4 : 3); let r = 0;
  (function round() {
    ctx.pips(r, n);
    if (r >= n) return ctx.done();
    const pairs = cfg.pairs(), cols = el("div", "cols");
    let sel = null, left = pairs.length;
    [0, 1].forEach(side => {
      const col = el("div", "col");
      shuffle(pairs.map((p, k) => ({ h: p[side], k }))).forEach(it => {
        const b = btn("opt sm", it.h, () => {
          if (b.classList.contains("right")) return;
          if (cfg.words && cfg.words[it.h]) say(cfg.words[it.h]);
          if (!sel || sel.side === side) { sel?.b.classList.remove("sel"); sel = { b, side, k: it.k }; b.classList.add("sel"); return sfx.pop(); }
          if (sel.k !== it.k) { wrong(b); sel.b.classList.remove("sel"); sel = null; return; }
          [b, sel.b].forEach(x => { x.classList.remove("sel"); x.classList.add("right"); x.style.setProperty("--pair", ["#f2685f", "#22b0a8", "#ffd21f", "#8f6fe0", "#ee8420", "#f77fb0"][it.k % 6]); burst(x); });
          sel = null; sfx.good();
          if (!--left) { r++; ctx.later(round, 1000); }
        });
        col.append(b);
      });
      cols.append(col);
    });
    ctx.stage.replaceChildren(cols);
    ctx.prompt(cfg.say);
  })();
}

/* ---- coloring books: pick a color, tap a part to fill it ---- */
const wheel = (x, y, r = 18) => `<circle cx="${x}" cy="${y}" r="${r}"/><circle cx="${x}" cy="${y}" r="${r * .4}"/>`;
const ground = y => `<rect x="-2" y="${y}" width="204" height="${202 - y}"/>`;
const SUN = '<circle cx="168" cy="32" r="18"/>';
const petals = range(0, 5).map(k => `<circle cx="${(100 + 30 * Math.cos(k * Math.PI / 3)).toFixed(1)}" cy="${(70 + 30 * Math.sin(k * Math.PI / 3)).toFixed(1)}" r="20"/>`).join("");
const tulip = (x, y) => `<path d="M${x - 16} ${y}L${x - 8} ${y + 12}L${x} ${y}L${x + 8} ${y + 12}L${x + 16} ${y}V${y + 24}A16 16 0 0 1 ${x - 16} ${y + 24}Z"/>`;
const QS = ['<circle cx="30" cy="30" r="19"/>', '<path d="M30 9L51 49H9Z"/>', '<rect x="13" y="13" width="34" height="34"/>', '<path d="M30 8L50 30L30 52L10 30Z"/>'];
const quilt = range(0, 8).map(k => `<g transform="translate(${10 + k % 3 * 60} ${10 + (k / 3 | 0) * 60})"><rect width="60" height="60"/>${QS[k % 4]}</g>`).join("");

const BOOKS = {
  animals: [
    ["fish", '<circle cx="22" cy="58" r="9"/><circle cx="14" cy="34" r="6"/><path d="M148 100L190 64V136Z"/><path d="M68 66Q95 28 124 68Z"/><path d="M80 136Q98 162 116 137Z"/><ellipse cx="92" cy="100" rx="62" ry="40"/><path class="ln" d="M64 76Q78 100 64 124"/><circle class="dot" cx="50" cy="90" r="5"/>'],
    ["cat", '<path d="M48 86L54 26L96 60Z"/><path d="M152 86L146 26L104 60Z"/><circle cx="100" cy="112" r="62"/><ellipse cx="78" cy="102" rx="9" ry="12"/><ellipse cx="122" cy="102" rx="9" ry="12"/><path d="M92 122H108L100 132Z"/><path class="ln" d="M100 132Q90 146 80 138M100 132Q110 146 120 138M66 126H40M66 134L42 142M134 126H160M134 134L158 142"/>'],
    ["butterfly", '<ellipse cx="62" cy="76" rx="44" ry="38"/><ellipse cx="138" cy="76" rx="44" ry="38"/><ellipse cx="68" cy="136" rx="32" ry="28"/><ellipse cx="132" cy="136" rx="32" ry="28"/><circle cx="56" cy="74" r="14"/><circle cx="144" cy="74" r="14"/><circle cx="66" cy="138" r="9"/><circle cx="134" cy="138" r="9"/><ellipse cx="100" cy="104" rx="9" ry="50"/><path class="ln" d="M96 58Q84 34 72 34M104 58Q116 34 128 34"/>'],
    ["turtle", ground(164) + '<ellipse cx="60" cy="146" rx="14" ry="20"/><ellipse cx="128" cy="146" rx="14" ry="20"/><path d="M30 128L10 138L32 140Z"/><circle cx="168" cy="112" r="22"/><path d="M26 136A70 66 0 0 1 162 136Z"/><circle cx="94" cy="98" r="16"/><circle cx="60" cy="118" r="11"/><circle cx="128" cy="118" r="11"/><circle class="dot" cx="176" cy="106" r="3.5"/>']
  ],
  go: [
    ["car", SUN + ground(150) + '<path d="M14 142V108H48L68 74H132L152 108H186V142Z"/><path d="M72 82H97V106H58Z"/><path d="M103 82H128L142 106H103Z"/><circle cx="178" cy="118" r="6"/>' + wheel(56, 144, 20) + wheel(146, 144, 20)],
    ["dump truck", SUN + ground(166) + '<path d="M14 70H116L104 128H26Z"/><path d="M122 84H160L182 110V140H122Z"/><path d="M130 92H156L170 110H130Z"/><rect x="20" y="128" width="164" height="14"/>' + wheel(48, 150) + wheel(92, 150) + wheel(158, 150)],
    ["digger", ground(170) + '<path d="M150 172Q175 132 200 172Z"/><path d="M112 108L150 44L162 52L128 116Z"/><path d="M150 44L186 92L176 100L146 60Z"/><path d="M170 96H196L190 124H172Z"/><path d="M48 104V60H92L100 104Z"/><rect x="56" y="68" width="28" height="26"/><rect x="40" y="104" width="90" height="36"/><rect x="30" y="140" width="110" height="30" rx="15"/><circle cx="50" cy="155" r="9"/><circle cx="85" cy="155" r="9"/><circle cx="120" cy="155" r="9"/>'],
    ["bus", SUN + ground(160) + '<rect x="14" y="62" width="172" height="88" rx="12"/><rect x="26" y="76" width="30" height="30"/><rect x="64" y="76" width="30" height="30"/><rect x="102" y="76" width="30" height="30"/><rect x="142" y="76" width="32" height="62"/><rect x="14" y="116" width="120" height="10"/>' + wheel(52, 152) + wheel(120, 152)]
  ],
  garden: [
    ["flower", ground(176) + '<rect x="96" y="100" width="8" height="80"/><ellipse cx="76" cy="146" rx="22" ry="10" transform="rotate(25 76 146)"/><ellipse cx="124" cy="136" rx="22" ry="10" transform="rotate(-25 124 136)"/>' + petals + '<circle cx="100" cy="70" r="18"/>'],
    ["apple tree", SUN + ground(172) + '<path d="M88 180V110H112V180Z"/><circle cx="70" cy="92" r="36"/><circle cx="130" cy="92" r="36"/><circle cx="100" cy="60" r="40"/><circle cx="68" cy="96" r="8"/><circle cx="130" cy="100" r="8"/><circle cx="100" cy="58" r="8"/>'],
    ["tulips", '<rect x="97" y="72" width="6" height="58"/><path d="M58 94L64 92L84 130H76Z"/><path d="M142 94L136 92L116 130H124Z"/>' + tulip(100, 34) + tulip(56, 54) + tulip(144, 54) + '<path d="M60 140H140L128 190H72Z"/><rect x="54" y="128" width="92" height="14"/>'],
    ["sunflower", ground(176) + '<rect x="96" y="96" width="8" height="84"/><ellipse cx="72" cy="140" rx="26" ry="11" transform="rotate(20 72 140)"/>' + range(0, 11).map(k => `<ellipse cx="100" cy="30" rx="9" ry="20" transform="rotate(${k * 30} 100 66)"/>`).join("") + '<circle cx="100" cy="66" r="24"/>']
  ],
  shapes: [
    ["house", SUN + ground(176) + '<rect x="126" y="50" width="16" height="34"/><rect x="50" y="96" width="100" height="84"/><path d="M36 98L100 40L164 98Z"/><rect x="88" y="130" width="24" height="50"/><rect x="60" y="110" width="22" height="22"/><rect x="118" y="110" width="22" height="22"/>'],
    ["sailboat", '<circle cx="34" cy="34" r="18"/>' + ground(150) + '<path d="M30 130H170L148 166H52Z"/><rect x="97" y="34" width="6" height="96"/><path d="M106 40L160 120H106Z"/><path d="M94 56L50 120H94Z"/>'],
    ["shape quilt", quilt],
    ["train", ground(168) + '<rect x="10" y="96" width="70" height="56"/><rect x="22" y="106" width="20" height="20"/><rect x="50" y="106" width="20" height="20"/><rect x="92" y="110" width="76" height="42"/><rect x="96" y="70" width="34" height="40"/><rect x="102" y="78" width="20" height="18"/><path d="M142 110V84H160V110Z"/><path d="M168 152L190 152L168 128Z"/>' + wheel(28, 156, 12) + wheel(62, 156, 12) + wheel(112, 156, 12) + wheel(148, 156, 12)]
  ]
};
