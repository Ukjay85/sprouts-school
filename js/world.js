/* Animals around the world (ages 5 to 7): a world map to tap, and the animals that live on each continent. */
Object.assign(ANIMAL_ART, {
  /* ---------- Africa ---------- */
  rhino: () => { const G = "#a9a8b8", D = "#85849a", L = "#cbcad8", H = "#efe4d2";
    return anQuad({ fill: G, shade: D, dark: "#6d6c84", hoof: "#6d6c84", lw: 40, near: [120, 242], far: [160, 208], ly: 200, sy: 192,
      body: "M96 146 C92 104 128 78 174 82 C204 92 232 78 262 92 C292 104 300 134 296 162 C292 204 262 220 214 220 L158 220 C114 218 96 190 96 146Z",
      tail: anLine("M290 130 C308 134 310 152 306 166", 12) + anLine("M290 130 C308 134 310 152 306 166", 4, G) + anLine("M306 166 l-5 12 M306 166 l5 12", 5),
      marks: `<path d="M172 86 C160 116 166 160 182 196 M250 92 C238 122 240 150 250 180" fill="none" stroke="${D}" stroke-width="5" stroke-linecap="round"/><path d="M190 100 Q214 98 234 100" fill="none" stroke="${L}" stroke-width="9" stroke-linecap="round"/>`,
      head: `${anPart("M58 70 C40 62 32 40 42 26 C60 28 74 44 76 60Z", G, `<path d="M60 64 C48 56 44 44 47 36 C58 40 66 50 68 60Z" fill="#e0aeb6"/>`)}${anPart("M134 70 C152 62 160 40 150 26 C132 28 118 44 116 60Z", G, `<path d="M132 64 C144 56 148 44 145 36 C134 40 126 50 124 60Z" fill="#e0aeb6"/>`)}
      ${anPart("M50 88 C50 62 72 50 96 50 C120 50 142 62 142 88 C142 112 150 128 148 146 C146 170 122 180 96 180 C70 180 46 170 44 146 C42 128 50 112 50 88Z", G, `<path d="M36 152 Q96 192 156 144 V190 H36Z" fill="${D}"/><path d="M62 74 Q70 60 84 60" fill="none" stroke="${L}" stroke-width="7" stroke-linecap="round"/>`)}
      ${anEll(66, 142, 6, 8, "#5c5a72")}${anEll(126, 142, 6, 8, "#5c5a72")}${anLine("M70 160 Q96 173 122 160")}
      ${anPart("M83 98 C86 82 91 70 96 60 C101 70 107 82 109 98 Q96 104 83 98Z", H, '<path d="M97 56 H114 V106 H101Z" fill="#cdbb9f"/>', 4)}${anPart("M74 146 C78 128 80 112 92 94 C100 112 116 126 118 146 Q96 158 74 146Z", H, '<path d="M94 84 C98 108 108 124 104 154 H122 V84Z" fill="#cdbb9f"/><path d="M80 138 Q96 146 112 138" fill="none" stroke="#cdbb9f" stroke-width="4"/>', 4.5)}
      ${anEye(66, 100, 8.5)}${anEye(126, 100, 8.5)}` }); },
  cheetah: () => { const Y = "#f8c768", D = "#dca03e", C = "#fff3dc", K = "#4a3440";
    const dots = [[150, 128], [168, 120], [188, 126], [206, 118], [226, 124], [244, 120], [160, 144], [180, 146], [200, 142], [218, 146], [238, 142], [256, 138], [150, 162], [172, 164], [194, 162], [212, 166], [232, 162], [252, 160], [122, 178], [250, 180], [264, 158]];
    return anQuad({ fill: Y, shade: D, dark: "#bb842e", belly: C, lw: 23, near: [112, 240], far: [140, 214], ly: 186, sy: 192,
      body: "M98 150 C94 116 122 108 164 112 C214 102 262 106 272 144 C276 178 258 194 224 192 C200 184 178 196 150 200 C112 202 100 184 98 150Z",
      tail: anLine("M264 132 C300 138 296 176 306 190 C310 198 304 204 296 200", 19) + anLine("M264 132 C300 138 296 176 306 190 C310 198 304 204 296 200", 10, Y) + anLine("M290 154 l8 -3 M293 170 l9 -2", 5, K) + anLine("M305 192 C308 198 303 203 297 200", 9, K),
      marks: `<g fill="${K}">${dots.map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="4.6" ry="3.9"/>`).join("")}</g>`,
      after: [112, 240].map(x => `<g fill="${K}"><circle cx="${x + 9}" cy="206" r="3.2"/><circle cx="${x + 15}" cy="218" r="3"/><circle cx="${x + 8}" cy="228" r="2.8"/></g>`).join(""),
      head: `${anPart("M58 74 C46 64 48 44 62 42 C74 44 82 54 82 64Z", Y, anEll(64, 57, 8, 8, K), 4.5)}${anPart("M134 74 C146 64 144 44 130 42 C118 44 110 54 110 64Z", Y, anEll(128, 57, 8, 8, K), 4.5)}
      ${anPart("M50 104 C50 72 72 56 96 56 C120 56 142 72 142 104 C142 134 122 154 96 154 C70 154 50 134 50 104Z", Y, `<path d="M62 142 C62 122 82 116 96 124 C110 116 130 122 130 142 L124 164 H68Z" fill="${C}"/><g fill="${K}"><circle cx="82" cy="70" r="3.5"/><circle cx="96" cy="66" r="3.5"/><circle cx="110" cy="70" r="3.5"/><circle cx="89" cy="80" r="3.2"/><circle cx="103" cy="80" r="3.2"/><circle cx="58" cy="116" r="3"/><circle cx="134" cy="116" r="3"/></g>`)}
      ${anLine("M79 108 C84 118 80 130 74 138 M113 108 C108 118 112 130 118 138", 5.5, K)}${anNose(96, 118, 10, "#6e3b3f")}${anSmile(96, 126, 11)}${anEye(74, 98)}${anEye(118, 98)}` }); },
  gorilla: () => { const K = "#5a5468", D = "#423d50", L = "#7d768e", F = "#8f8494", M = "#a59aa8";
    const arm = f => `<g${f ? ' transform="matrix(-1 0 0 1 320 0)"' : ""}>${anPart("M112 112 C74 112 52 148 48 190 C46 212 40 224 44 238 C48 254 88 256 94 240 C98 222 96 206 104 190 C116 172 128 150 126 130Z", K, `<path d="M96 120 C78 150 84 190 72 246 H110 V120Z" fill="${D}"/><path d="M36 234 H100 V260 H36Z" fill="${F}"/><path d="M66 150 Q58 166 57 184" fill="none" stroke="${L}" stroke-width="7" stroke-linecap="round"/>`)}${anLine("M56 252 V242 M68 254 V243 M80 252 V242", 3.5)}</g>`;
    return `${anPart("M98 150 C98 118 128 104 160 104 C192 104 222 118 222 150 C228 200 212 240 160 240 C108 240 92 200 98 150Z", K, `<path d="M204 104 Q234 180 170 246 H240 V104Z" fill="${D}"/>${anPart("M118 158 C120 140 142 138 160 146 C178 138 200 140 202 158 C202 180 184 186 160 180 C136 186 118 180 118 158Z", F, "", 0)}<path d="M160 148 V178" stroke="${D}" stroke-width="4" stroke-linecap="round"/><path d="M134 204 Q160 214 186 204" fill="none" stroke="${L}" stroke-width="5" stroke-linecap="round"/>`)}
    ${[0, 1].map(f => `<g${f ? ' transform="matrix(-1 0 0 1 320 0)"' : ""}>${anPart("M112 252 C96 250 98 226 118 220 C140 214 156 226 154 244 Q152 252 144 252Z", K, `<path d="M96 240 H160 V260 H96Z" fill="${F}"/>`)}${anLine("M112 252 V245 M122 252 V244", 3.5)}</g>`).join("")}${arm(0)}${arm(1)}
    <g class="an-head">${anPart("M106 98 C94 96 92 78 104 76 L114 80 V98Z", F, "", 4.5)}${anPart("M214 98 C226 96 228 78 216 76 L206 80 V98Z", F, "", 4.5)}
    ${anPart("M106 92 C104 48 130 14 160 14 C190 14 216 48 214 92 C214 126 192 146 160 146 C128 146 106 126 106 92Z", K, `<path d="M190 14 Q222 80 176 150 H224 V14Z" fill="${D}"/><path d="M160 72 C142 58 120 66 120 86 C120 98 126 102 122 114 C122 136 142 142 160 142 C178 142 198 136 198 114 C194 102 200 98 200 86 C200 66 178 58 160 72Z" fill="${M}"/><path d="M146 30 Q160 24 174 30" fill="none" stroke="${L}" stroke-width="7" stroke-linecap="round"/>`)}
    ${anLine("M126 74 Q142 66 156 77 M164 77 Q178 66 194 74", 5, D)}${anEye(142, 88, 7.5)}${anEye(178, 88, 7.5)}${anPart("M144 112 C142 100 152 98 160 102 C168 98 178 100 176 112 Q168 118 160 113 Q152 118 144 112Z", "#6f6577", "", 3.5)}${anEll(152, 109, 3.4, 3, AN_INK)}${anEll(168, 109, 3.4, 3, AN_INK)}${anLine("M138 125 Q160 138 182 125")}</g>`; },
  ostrich: () => { const K = "#4a4358", KL = "#6b6280", W = "#fffaf2", S = "#ddd4e4", P = "#eab9a6", PD = "#cf917d";
    const leg = (x, c, k) => anLine(`M${x} 158 L${x + k} 204 L${x - 2} 244 M${x - 2} 246 H${x - 26} M${x - 2} 246 L${x - 12} 252`, 15) + anLine(`M${x} 158 L${x + k} 204 L${x - 2} 244 M${x - 2} 246 H${x - 26} M${x - 2} 246 L${x - 12} 252`, 7, c);
    return `${leg(222, PD, 8)}${leg(186, P, 8)}
    <g class="an-tail">${anPart("M252 96 C262 74 284 66 292 78 C306 78 312 94 302 104 C310 116 300 132 288 130 C278 140 262 134 254 124Z", W, `<path d="M258 104 Q280 92 298 92 M258 114 Q280 114 298 118" fill="none" stroke="${S}" stroke-width="5" stroke-linecap="round"/>`)}</g>
    ${anPart("M88 34 C96 28 108 32 110 44 C112 74 114 96 136 106 L146 146 C108 146 90 112 88 44Z", P, `<path d="M100 28 C106 70 108 108 146 122 V150 H130 C104 130 94 90 94 60 H88Z" fill="${PD}" opacity=".55"/>`)}
    ${anPart("M124 128 C120 92 158 74 200 76 C242 76 272 92 270 124 C266 162 234 176 194 174 C156 174 128 160 124 128Z", K, `<path d="M116 146 Q200 190 280 122 V186 H116Z" fill="#363045"/><path d="M160 92 Q190 82 220 90" fill="none" stroke="${KL}" stroke-width="8" stroke-linecap="round"/>`)}
    <g class="an-wing">${anPart("M158 116 C176 98 220 102 246 112 C256 118 252 128 244 128 C250 138 240 146 230 142 C230 154 216 158 206 150 C196 158 182 152 178 144 C162 144 152 130 158 116Z", K, `<path d="M214 100 H262 V164 H190 Q202 146 196 136 Q220 130 214 100Z" fill="${W}"/><path d="M172 118 Q190 110 208 116" fill="none" stroke="${KL}" stroke-width="6" stroke-linecap="round"/><path d="M222 124 H242 M212 138 H228" stroke="${S}" stroke-width="5" stroke-linecap="round"/>`)}</g>
    <g class="an-head">${anLine("M96 14 L92 4 M106 13 V2 M115 17 L121 7", 5)}${anPart("M72 28 C54 26 38 32 32 40 C42 48 62 50 78 46Z", "#f2a65a", '<path d="M28 40 Q56 40 80 38 V54 H28Z" fill="#d98436"/>', 4.5)}${anPart("M68 34 C70 14 92 8 108 12 C124 18 128 36 118 48 C106 58 84 58 74 50 C68 46 66 40 68 34Z", P, `<path d="M112 10 Q124 40 92 62 H132 V10Z" fill="${PD}" opacity=".6"/>`)}${anEye(95, 30, 9)}${anCheek(98, 48, 7)}</g>`; },
  crocodile: () => { const G = "#76b45a", D = "#55913f", L = "#a5d684", Y = "#eaf0b4";
    const foot = (x, c) => anPart(`M${x} 206 C${x - 8} 222 ${x - 10} 234 ${x - 20} 240 C${x - 28} 252 ${x - 14} 254 ${x} 253 H${x + 26} C${x + 36} 246 ${x + 34} 224 ${x + 34} 206`, c) + anLine(`M${x - 10} 252 V246 M${x} 253 V246`, 3.5);
    return `${foot(150, D)}${foot(236, D)}
    <g class="an-tail">${anPart("M226 156 L240 144 L250 158 L262 152 L270 166 L283 164 L288 180 L300 182 L302 198 C312 208 316 224 314 236 C300 222 272 222 226 222Z", G, `<path d="M226 200 Q286 196 320 238 V244 H226Z" fill="${Y}"/><path d="M244 170 Q268 176 288 200" fill="none" stroke="${D}" stroke-width="5" stroke-linecap="round" stroke-dasharray="8 12"/>`)}</g>
    ${anPart("M98 190 L112 150 L126 160 L136 142 L150 156 L160 138 L174 153 L186 138 L198 153 L211 140 L222 156 L236 146 L248 166 C258 186 256 212 242 224 C216 236 150 238 120 230 C104 222 96 208 98 190Z", G, `<path d="M90 212 Q170 222 262 204 V244 H90Z" fill="${Y}"/><path d="M130 224 V232 M156 224 V236 M182 222 V236 M208 220 V234" stroke="#c9d486" stroke-width="5"/><g fill="${D}"><ellipse cx="160" cy="180" rx="9" ry="6"/><ellipse cx="188" cy="174" rx="9" ry="6"/><ellipse cx="216" cy="182" rx="9" ry="6"/><ellipse cx="176" cy="198" rx="8" ry="5"/><ellipse cx="206" cy="200" rx="8" ry="5"/></g>`)}
    ${foot(120, G)}${foot(212, G)}
    <g class="an-head">${anPart("M144 146 C140 126 118 122 108 136 C98 148 86 156 66 158 C46 158 38 150 24 152 C8 156 4 172 8 186 C12 204 34 210 66 212 C100 216 134 214 146 196 C156 180 154 160 144 146Z", G, `<path d="M0 188 C40 198 88 196 126 184 L160 180 V224 H0Z" fill="${Y}"/><path d="M52 166 Q74 168 94 160" fill="none" stroke="${L}" stroke-width="6" stroke-linecap="round"/>`)}
    ${anPart("M36 190 L41 200 L47 191Z M66 192 L72 202 L77 192Z", "#fff", "", 3)}${anLine("M10 186 C44 198 92 196 124 182 Q134 176 132 168", 4.5)}${anEll(22, 163, 3.5, 3, "#35602a")}${anEll(34, 161, 3.5, 3, "#35602a")}<circle cx="122" cy="146" r="14" fill="#fff" stroke="${AN_INK}" stroke-width="4"/>${anEye(120, 147, 8)}${anCheek(108, 172, 9)}</g>`; },
  meerkat: () => { const T = "#dcae78", D = "#b98750", C = "#fff0d8", K = "#5d4038";
    return `<g class="an-tail">${anLine("M196 224 C236 246 264 224 274 190", 19)}${anLine("M196 224 C236 246 264 224 274 190", 10, T)}${anLine("M271 200 L274 190", 10, K)}</g>
    ${anPart("M126 128 C122 118 198 118 194 128 C208 164 216 200 206 232 C198 250 122 250 114 232 C104 200 112 164 126 128Z", T, `<path d="M184 116 Q214 190 178 254 H222 V116Z" fill="${D}"/>${anEll(158, 194, 27, 48, C)}<path d="M190 164 l12 -3 M194 182 l14 -2 M194 200 l14 0" stroke="${D}" stroke-width="5" stroke-linecap="round"/>`)}
    ${anPart("M138 252 H106 C92 250 94 236 108 236 L132 234 C144 238 146 250 138 252Z", T, "", 4.5)}${anPart("M182 252 H214 C228 250 226 236 212 236 L188 234 C176 238 174 250 182 252Z", T, "", 4.5)}${anLine("M106 251 V245 M116 252 V245 M204 252 V245 M214 251 V245", 3.5)}
    <g class="an-hands">${anPart("M128 140 C112 156 118 184 138 190 C148 194 156 188 154 180 C150 172 142 170 140 162 L146 146Z", T, "", 4.5)}${anPart("M192 140 C208 156 202 184 182 190 C172 194 164 188 166 180 C170 172 178 170 180 162 L174 146Z", T, "", 4.5)}${anLine("M143 190 V183 M176 190 V183", 3.5)}</g>
    <g class="an-head">${anPart("M104 84 C90 84 86 66 98 60 C108 60 114 68 114 78Z", K, "", 4.5)}${anPart("M216 84 C230 84 234 66 222 60 C212 60 206 68 206 78Z", K, "", 4.5)}
    ${anPart("M100 78 C100 42 128 22 160 22 C192 22 220 42 220 78 C220 98 202 106 188 124 C180 136 172 142 160 142 C148 142 140 136 132 124 C118 106 100 98 100 78Z", T, `<path d="M128 108 Q160 92 192 108 L186 150 H134Z" fill="${C}"/><path d="M146 34 Q160 30 174 34" fill="none" stroke="#f3cf9f" stroke-width="7" stroke-linecap="round"/><ellipse cx="131" cy="82" rx="19" ry="16" fill="${K}" transform="rotate(-18 131 82)"/><ellipse cx="189" cy="82" rx="19" ry="16" fill="${K}" transform="rotate(18 189 82)"/>`)}
    ${anRing(133, 81, 11)}${anRing(187, 81, 11)}${anEye(134, 82, 7.5)}${anEye(186, 82, 7.5)}${anNose(160, 116, 10)}${anSmile(160, 124, 9)}</g>`; },
  /* ---------- Australia ---------- */
  kangaroo: () => { const B = "#cf8a55", D = "#a9683a", L = "#e8ae7c", C = "#fff0dc";
    return `<g class="an-tail">${anPart("M200 176 C236 188 262 224 306 228 C318 232 316 250 302 252 C252 256 214 244 186 226Z", B, `<path d="M186 214 Q240 246 320 240 V262 H186Z" fill="${D}"/>`)}</g>
    ${anPart("M112 96 C134 86 158 96 170 122 C202 136 232 168 228 206 C224 236 198 246 166 242 C132 240 114 214 116 182 C116 156 100 126 112 96Z", B, `<path d="M96 100 C122 118 128 150 128 176 C130 210 146 232 164 246 H96Z" fill="${C}"/><path d="M172 130 Q200 148 212 172" fill="none" stroke="${L}" stroke-width="8" stroke-linecap="round"/>`)}
    ${anPart("M126 134 C146 130 156 142 150 154 C140 166 122 164 112 176 C104 186 88 180 92 166 C98 150 112 140 126 134Z", B, `<path d="M84 162 H108 V190 H84Z" fill="#6d4636"/>`, 4.5)}
    <g class="an-hands">${anPart("M126 176 C116 168 118 156 126 154 C132 156 136 162 136 168Z M152 170 C156 160 164 156 168 162 C170 170 164 176 158 180Z", B, "", 4)}${anPart("M122 186 C122 170 134 164 144 166 C158 168 164 176 162 190 C160 204 148 208 140 208 C130 206 122 200 122 186Z", B, anEll(137, 199, 13, 9, C), 4)}${anEye(133, 184, 4.6)}${anEye(150, 185, 4.6)}${anNose(140, 194, 5)}</g>
    ${anPart("M116 202 C130 212 154 210 170 196 C178 216 170 238 150 240 C130 238 116 222 116 202Z", L, `<path d="M112 208 Q140 222 174 202" fill="none" stroke="${D}" stroke-width="5"/>`, 4.5)}
    ${anPart("M160 208 C162 176 188 162 212 170 C238 182 242 220 222 238 C216 248 212 252 204 252 L112 252 C98 250 100 236 114 236 L166 234 C160 226 158 218 160 208Z", B, `<path d="M96 244 H230 V262 H96Z" fill="${D}"/><path d="M184 186 Q204 178 218 190" fill="none" stroke="${L}" stroke-width="7" stroke-linecap="round"/>`)}
    <g class="an-head" ><g transform="translate(26 6) scale(.78)">${anPart("M66 70 C44 50 38 14 50 -4 C72 6 86 34 88 62Z", B, `<path d="M68 60 C54 44 50 22 54 8 C66 18 76 38 78 56Z" fill="#f3b9a7"/>`)}${anPart("M126 70 C148 50 154 14 142 -4 C120 6 106 34 104 62Z", B, `<path d="M124 60 C138 44 142 22 138 8 C126 18 116 38 114 56Z" fill="#f3b9a7"/>`)}
    ${anPart("M56 90 C56 64 76 54 96 54 C116 54 136 64 136 90 C136 120 122 152 96 152 C70 152 56 120 56 90Z", B, `<path d="M70 128 Q96 106 122 128 L120 160 H72Z" fill="${C}"/><path d="M84 65 Q96 61 108 65" fill="none" stroke="${L}" stroke-width="7" stroke-linecap="round"/>`)}${anNose(96, 126, 12)}${anSmile(96, 136, 10)}${anEye(75, 98, 9.5)}${anEye(117, 98, 9.5)}</g></g>`; },
  koala: () => { const G = "#a9afc0", D = "#868ca2", L = "#cdd2de", W = "#fbf9ff";
    const leaf = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})">${anPart("M0 0 C-12 -14 -10 -36 4 -46 C14 -32 12 -12 0 0Z", "#6fb65a", '<path d="M1 -2 L4 -40" stroke="#4d8f3e" stroke-width="3"/>', 3.5)}</g>`;
    return `${anPart("M36 232 H284 Q296 242 284 252 H36 Q24 242 36 232Z", "#b58a68", '<path d="M50 246 H190 M214 240 H270" stroke="#8d6547" stroke-width="4" stroke-linecap="round"/>')}
    ${anPart("M98 192 C98 156 124 138 156 138 C190 138 214 156 214 192 C214 224 194 238 156 238 C118 238 98 224 98 192Z", G, `<path d="M190 136 Q218 190 172 244 H226 V136Z" fill="${D}"/>${anEll(152, 196, 33, 36, W)}`)}
    <g class="an-hands">${leaf(82, 176, -34)}${leaf(88, 170, 4)}${leaf(80, 188, -72)}${anLine("M84 172 L96 216", 7)}${anLine("M84 172 L96 216", 3, "#6b8f45")}${anPart("M112 164 C92 170 78 184 82 198 C88 208 104 206 110 198 L130 190Z", G, "", 4.5)}</g>${anPart("M202 164 C220 176 226 200 212 210 C200 214 192 206 190 196 L184 178Z", G, "", 4.5)}
    ${anPart("M128 240 C104 244 92 234 98 220 C106 208 130 210 138 222 C144 232 138 240 128 240Z", G, anEll(114, 228, 9, 7, "#6d7288"), 4.5)}${anPart("M182 240 C206 244 218 234 212 220 C204 208 180 210 172 222 C166 232 172 240 182 240Z", G, anEll(196, 228, 9, 7, "#6d7288"), 4.5)}
    <g class="an-head">${anPart(anFluff(76, 66, 34, 32, 10, 1.05), G, anEll(78, 68, 19, 18, "#f6cdd3"))}${anPart(anFluff(236, 66, 34, 32, 10, 1.05), G, anEll(234, 68, 19, 18, "#f6cdd3"))}
    ${anPart("M88 90 C88 50 120 34 156 34 C192 34 224 50 224 90 C224 130 194 150 156 150 C118 150 88 130 88 90Z", G, `<path d="M196 36 Q232 100 172 158 H236 V36Z" fill="${D}" opacity=".7"/><path d="M116 136 Q156 116 196 136 V160 H116Z" fill="${W}"/><path d="M140 46 Q156 42 172 46" fill="none" stroke="${L}" stroke-width="8" stroke-linecap="round"/>`)}
    ${anPart("M140 98 C140 80 146 72 156 72 C166 72 172 80 172 98 C172 114 166 120 156 120 C146 120 140 114 140 98Z", "#4b4560", '<path d="M150 82 Q147 90 148 98" fill="none" stroke="#8b84a4" stroke-width="5" stroke-linecap="round"/>', 4)}${anLine("M142 130 Q156 140 170 130")}${anEye(118, 90, 9)}${anEye(194, 90, 9)}${anCheek(110, 114)}${anCheek(202, 114)}</g>`; },
  emu: () => { const B = "#8d6a50", D = "#6a4c38", L = "#b18d6e", N = "#7aa9c9", G = "#8b8278";
    const leg = (x, c) => { const d = `M${x} 176 L${x + 6} 212 L${x - 4} 244 M${x - 4} 246 H${x - 28} M${x - 4} 246 L${x - 16} 252 M${x - 4} 246 H${x + 8}`; return anLine(d, 14) + anLine(d, 6, c); };
    const f = (x, y) => `<path d="M${x} ${y} q3 14 12 20" fill="none" stroke="${L}" stroke-width="5" stroke-linecap="round"/>`;
    return `${leg(220, "#6f675f")}${leg(182, G)}
    ${anPart("M84 44 C94 38 106 42 108 54 C108 76 118 92 142 100 L144 146 C110 138 86 100 84 52Z", N, `<path d="M96 84 C112 104 130 112 150 112 V150 H118 L92 100Z" fill="${B}"/>`)}
    ${anPart("M116 122 C122 92 164 80 206 84 C250 86 284 112 296 156 C290 154 286 158 284 168 C276 162 270 166 266 178 C258 172 250 176 246 188 C236 180 228 184 222 194 C212 184 204 188 196 194 C188 182 178 186 170 188 C164 176 154 178 148 176 C144 164 136 164 130 160 C120 148 114 136 116 122Z", B, `<path d="M112 148 Q210 188 300 140 V204 H112Z" fill="${D}"/>${f(150, 106)}${f(178, 98)}${f(206, 98)}${f(234, 108)}${f(258, 124)}${f(164, 132)}${f(194, 130)}${f(222, 136)}${f(248, 148)}`)}
    <g class="an-head">${anLine("M90 20 L84 8 M100 18 L98 5 M110 22 L114 9", 5)}${anPart("M70 38 C54 36 38 42 32 50 C44 56 62 58 76 54Z", "#5b5464", "", 4.5)}${anPart("M66 44 C66 24 84 16 100 18 C118 20 124 38 116 52 C108 64 84 66 74 58 C68 54 66 50 66 44Z", N, `<path d="M78 14 C98 28 108 28 128 40 V10Z" fill="${D}"/>`)}${anEye(93, 42, 9)}${anCheek(97, 59, 6)}</g>`; },
  platypus: () => { const B = "#94664a", D = "#714a33", L = "#b88764", C = "#e6c19c", K = "#5c6f8c", KL = "#8297b5";
    const web = (x, c) => anPart(`M${x} 210 C${x - 4} 226 ${x - 12} 236 ${x - 26} 242 C${x - 34} 252 ${x - 22} 254 ${x - 8} 253 H${x + 22} C${x + 32} 248 ${x + 32} 224 ${x + 30} 210`, c, `<path d="M${x - 40} 236 H${x + 40} V260 H${x - 40}Z" fill="${K}"/>`, 4.5) + anLine(`M${x - 14} 252 L${x - 6} 243 M${x + 1} 252 L${x + 4} 243`, 3.5);
    return `<g class="an-tail">${anPart("M224 170 C250 150 290 156 308 178 C318 198 306 220 280 224 C254 226 236 220 222 210Z", D, '<path d="M236 168 L290 222 M256 160 L306 208 M278 158 L312 190 M296 164 L250 222 M272 156 L234 206 M312 184 L280 224" stroke="#5a3826" stroke-width="4"/>')}</g>
    ${web(158, D)}${web(226, D)}
    ${anPart("M86 156 C96 124 144 118 186 126 C226 132 252 156 250 190 C246 220 214 232 170 232 C120 234 84 214 82 184Z", B, `<path d="M76 200 Q170 236 260 186 V244 H76Z" fill="${C}"/><path d="M150 142 Q184 138 212 152" fill="none" stroke="${L}" stroke-width="9" stroke-linecap="round"/>`)}${web(130, B)}${web(206, B)}
    <g class="an-head">${anPart("M96 158 C70 146 40 150 18 164 C6 176 10 196 26 202 C52 212 80 206 104 196Z", K, `<path d="M4 184 Q56 200 110 178 V216 H4Z" fill="#475874"/><path d="M34 168 Q52 160 74 162" fill="none" stroke="${KL}" stroke-width="7" stroke-linecap="round"/>`)}${anLine("M18 186 Q58 200 94 184", 4)}${anEll(36, 174, 3, 2.4, AN_INK)}${anEll(48, 171, 3, 2.4, AN_INK)}
    ${anPart("M82 160 C80 128 106 108 136 110 C166 114 176 144 168 172 C158 200 126 210 104 202 C90 194 84 178 82 160Z", B, `<path d="M150 104 Q176 160 120 214 H186 V104Z" fill="${D}" opacity=".55"/><path d="M114 122 Q126 116 138 120" fill="none" stroke="${L}" stroke-width="7" stroke-linecap="round"/>`)}${anRing(110, 148, 12)}${anEye(109, 149, 8.5)}${anCheek(116, 176, 9)}</g>`; },
  wombat: () => { const B = "#a98672", D = "#856553", L = "#c9a994", M = "#d9bca8";
    return anQuad({ fill: B, shade: D, dark: "#6a4e3f", lw: 38, near: [112, 230], far: [150, 200], ly: 212, sy: 198,
      body: "M88 156 C86 106 128 92 180 94 C240 90 284 110 286 160 C288 206 262 226 220 228 L152 228 C108 226 88 200 88 156Z",
      marks: `<path d="M170 110 Q212 102 246 116" fill="none" stroke="${L}" stroke-width="9" stroke-linecap="round"/>`,
      head: `${anPart("M54 84 C40 70 42 46 56 40 C72 46 82 58 82 70Z", B, `<path d="M58 78 C50 68 50 56 57 50 C66 56 72 64 72 72Z" fill="#edbfae"/>`)}${anPart("M136 84 C150 70 148 46 134 40 C118 46 108 58 108 70Z", B, `<path d="M132 78 C140 68 140 56 133 50 C124 56 118 64 118 72Z" fill="#edbfae"/>`)}
      ${anPart("M34 118 C32 80 62 60 95 60 C128 60 158 80 156 118 C156 154 128 172 95 172 C62 172 34 154 34 118Z", B, `<path d="M132 62 Q164 120 102 180 H168 V62Z" fill="${D}" opacity=".7"/><path d="M58 158 C58 132 78 126 95 126 C112 126 132 132 132 158 V180 H58Z" fill="${M}"/><path d="M80 72 Q95 68 110 72" fill="none" stroke="${L}" stroke-width="8" stroke-linecap="round"/>`)}
      ${anPart("M74 128 C74 114 84 110 95 110 C106 110 116 114 116 128 C116 140 106 144 95 144 C84 144 74 140 74 128Z", "#5d4650", '<path d="M84 118 Q95 113 106 118" fill="none" stroke="#a08896" stroke-width="4" stroke-linecap="round"/>', 4)}${anSmile(95, 146, 13)}${anEye(64, 106, 8.5)}${anEye(126, 106, 8.5)}${anCheek(52, 134)}${anCheek(138, 134)}` }); },
  kookaburra: () => { const W = "#fff7e8", S = "#e6d8c6", B = "#8a5f43", D = "#684530", U = "#52b4dc", K = "#4f4350";
    return `${anPart("M36 232 H284 Q296 242 284 252 H36 Q24 242 36 232Z", "#b58a68", '<path d="M50 246 H190 M214 240 H270" stroke="#8d6547" stroke-width="4" stroke-linecap="round"/>')}
    <g class="an-tail">${anPart("M214 178 L292 206 C300 214 294 228 284 226 L206 214Z", "#c98352", `<path d="M232 180 L224 222 M252 188 L244 226 M272 196 L264 230" stroke="${D}" stroke-width="7"/><path d="M286 200 L278 232 L300 232 V204Z" fill="${W}"/>`)}</g>
    ${anPart("M106 126 C130 112 186 116 212 150 C232 180 226 218 188 230 C144 240 106 220 100 180 C98 160 98 140 106 126Z", W, `<path d="M94 196 Q150 246 234 186 V246 H94Z" fill="${S}"/><path d="M116 164 q8 7 16 0 M112 184 q8 7 16 0 M126 202 q8 7 16 0" fill="none" stroke="#d2bfa8" stroke-width="4.500" stroke-linecap="round"/>`)}
    <g class="an-wing">${anPart("M156 138 C186 130 220 154 240 190 C244 200 236 208 226 204 C200 206 166 200 154 176 C148 160 148 146 156 138Z", B, `<g fill="${U}"><ellipse cx="172" cy="156" rx="11" ry="7" transform="rotate(24 172 156)"/><ellipse cx="190" cy="170" rx="10" ry="6" transform="rotate(30 190 170)"/><ellipse cx="168" cy="174" rx="8" ry="6"/></g><path d="M186 188 Q210 194 232 194 M204 174 Q220 184 232 192" fill="none" stroke="${D}" stroke-width="5" stroke-linecap="round"/>`)}</g>
    ${[140, 172].map(x => anLine(`M${x} 224 V238 M${x + 10} 226 V239 M${x - 9} 226 V238`, 11) + anLine(`M${x} 224 V238 M${x + 10} 226 V239 M${x - 9} 226 V238`, 5, "#d9a066")).join("")}
    <g class="an-head">${anPart("M88 82 C64 74 34 76 14 90 C32 98 62 106 92 104Z", K, '<path d="M8 90 Q50 94 96 92 V116 H8Z" fill="#e8c78f"/>', 4.5)}${anLine("M16 90 Q56 95 92 91", 3.5)}
    ${anPart("M76 92 C72 54 102 28 138 28 C176 30 202 58 196 96 C192 128 164 142 134 140 C100 140 78 124 76 92Z", W, `<path d="M96 24 C120 48 160 44 204 62 L190 22Z" fill="${B}"/><path d="M84 82 C116 66 160 72 204 92 L200 112 C164 94 124 92 92 98Z" fill="${B}"/><path d="M100 136 Q150 146 200 104 V150 H100Z" fill="${S}"/>`)}
    ${anRing(120, 84, 13)}${anEye(119, 85, 9.5)}${anCheek(116, 114, 9)}</g>`; }
});
Object.assign(ANIMAL_SETS, {
  northamerica: ["bison", "moose", "eagle", "skunk", "armadillo", "prairiedog"], southamerica: ["llama", "toucan", "sloth", "jaguar", "capybara", "anteater"], europe: ["hedgehog", "badger", "ibex", "stork", "puffin", "lynx"],
  asia: ["panda", "tiger", "camel", "orangutan", "peacock", "redpanda"], antarctica: ["emperor", "chinstrap", "seal", "orca", "albatross", "skua"], africa: ["rhino", "cheetah", "gorilla", "ostrich", "crocodile", "meerkat"], australia: ["kangaroo", "koala", "emu", "platypus", "wombat", "kookaburra"]
});
/* the full name, for animals whose picture name is short */
const WORLD_NAME = { eagle: "bald eagle", prairiedog: "prairie dog", redpanda: "red panda", emperor: "emperor penguin", chinstrap: "chinstrap penguin" };
const wName = k => WORLD_NAME[k] || k;
Object.assign(ANIMAL_FACT, {
  rhino: "A rhino has big horns on its nose.", cheetah: "The cheetah is the fastest runner on land.", gorilla: "A gorilla walks on its feet and its knuckles.", ostrich: "The ostrich is the biggest bird in the world.", crocodile: "A mother crocodile carries her babies gently in her mouth.", meerkat: "Meerkats stand up tall to look all around.",
  kangaroo: "A kangaroo hops on its two big back legs.", koala: "A koala lives up in the trees and eats the leaves.", emu: "The emu is a very tall bird that cannot fly.", platypus: "A platypus has a bill like a duck and a tail like a beaver.", wombat: "A wombat digs long tunnels to live in.", kookaburra: "The call of a kookaburra sounds like laughing.",
  bison: "A bison has a big, shaggy coat to keep it warm in the snow.", moose: "A moose is the biggest kind of deer.", eagle: "A bald eagle builds a huge nest up high in a tree.", skunk: "A skunk makes a very stinky smell to stay safe.", armadillo: "An armadillo wears a hard shell on its back.", prairiedog: "Prairie dogs live together in towns under the ground.",
  llama: "A llama carries things up the mountains for people.", toucan: "A toucan picks fruit with its long, bright beak.", sloth: "A sloth hangs in the trees and moves very slowly.", jaguar: "A jaguar is a big cat that loves to swim.", capybara: "A capybara looks like a giant guinea pig.", anteater: "An anteater eats ants with its very long tongue.",
  hedgehog: "A hedgehog rolls up into a prickly ball to stay safe.", badger: "A badger digs a home with many rooms under the ground.", ibex: "An ibex climbs steep, rocky mountains.", stork: "A stork builds a big nest of sticks, sometimes on a rooftop.", puffin: "A puffin has a bright, colorful beak and can swim under the water.", lynx: "A lynx has big, furry feet for walking on the snow.",
  panda: "A panda eats bamboo almost all day long.", tiger: "Every tiger has its own special stripes.", camel: "This kind of camel has two humps on its back.", orangutan: "An orangutan swings through the trees with its long arms.", peacock: "A peacock opens his tail like a giant fan.", redpanda: "A red panda wraps up in its fluffy tail to stay warm.",
  emperor: "The emperor penguin is the biggest penguin in the world.", chinstrap: "A chinstrap penguin has a thin black line under its chin.", seal: "A seal has thick fat called blubber to keep it warm in icy water.", orca: "An orca swims with its family, called a pod.", albatross: "An albatross has the longest wings of any bird.", skua: "A skua is a strong brown bird that makes its nest on the ground."
});
const WORLD_ASK = {
  rhino: "Who has big horns on its nose?", cheetah: "Who is the fastest runner on land?", gorilla: "Who walks on its knuckles?", ostrich: "Who is the biggest bird in the world?", crocodile: "Who carries her babies gently in her mouth?", meerkat: "Who stands up tall to look all around?",
  kangaroo: "Who hops on two big back legs?", koala: "Who lives in the trees and eats the leaves?", emu: "Which tall bird cannot fly?", platypus: "Who has a bill like a duck and a tail like a beaver?", wombat: "Who digs long tunnels to live in?", kookaburra: "Whose call sounds like laughing?",
  bison: "Who has a big, shaggy coat to keep it warm in the snow?", moose: "Who is the biggest kind of deer?", eagle: "Who builds a huge nest up high in a tree?", skunk: "Who makes a very stinky smell to stay safe?", armadillo: "Who wears a hard shell on its back?", prairiedog: "Who lives in a town under the ground?",
  llama: "Who carries things up the mountains for people?", toucan: "Who picks fruit with a long, bright beak?", sloth: "Who hangs in the trees and moves very slowly?", jaguar: "Which big cat loves to swim?", capybara: "Who looks like a giant guinea pig?", anteater: "Who eats ants with a very long tongue?",
  hedgehog: "Who rolls up into a prickly ball to stay safe?", badger: "Who digs a home with many rooms under the ground?", ibex: "Who climbs steep, rocky mountains?", stork: "Who builds a big nest of sticks, sometimes on a rooftop?", puffin: "Who has a bright, colorful beak and can swim under the water?", lynx: "Who has big, furry feet for walking on the snow?",
  panda: "Who eats bamboo almost all day long?", tiger: "Who has its own special stripes?", camel: "Who has two humps on its back?", orangutan: "Who swings through the trees with its long arms?", peacock: "Who opens his tail like a giant fan?", redpanda: "Who wraps up in its fluffy tail to stay warm?",
  emperor: "Who is the biggest penguin in the world?", chinstrap: "Who has a thin black line under its chin?", seal: "Who has thick blubber to keep it warm in icy water?", orca: "Who swims with its family, called a pod?", albatross: "Who has the longest wings of any bird?", skua: "Which strong brown bird makes its nest on the ground?"
};

/* ---------- the world map: real places, drawn from longitude and latitude; colors as on a Montessori map ---------- */
const WM_XY = (lon, lat) => [(lon + 170) / 360 * 1000, 285 - lat * 3.1];
/* a soft closed line through the points */
const wmPath = s => {
  const p = s.trim().split(/\s+/).map(q => WM_XY(...q.split(",").map(Number))), n = p.length, f = v => v.toFixed(1);
  let d = "M" + p[0].map(f).join(" ");
  p.forEach((b, i) => { const a = p[(i + n - 1) % n], c = p[(i + 1) % n], e = p[(i + 2) % n], t = 7; d += `C${f(b[0] + (c[0] - a[0]) / t)} ${f(b[1] + (c[1] - a[1]) / t)} ${f(c[0] - (e[0] - b[0]) / t)} ${f(c[1] - (e[1] - b[1]) / t)} ${f(c[0])} ${f(c[1])}`; });
  return d + "Z";
};
const WORLD = {
  northamerica: { name: "North America", fill: "#ffa24a", dark: "#dd7a22", at: [250, 138], fact: "North America reaches from the icy north down to warm beaches.",
    land: ["-168,66 -162,70 -156,71 -141,70 -128,70 -115,68 -100,68 -94,72 -84,69 -82,67 -87,64 -94,60 -92,57 -82,55 -80,51 -78,57 -77,62 -70,61 -64,59 -60,55 -56,52 -65,49 -61,46 -66,44 -70,42 -75,38 -76,35 -81,31 -80,26 -83,29 -90,29.5 -97,27 -97,21 -91,18.5 -87,21 -88,16 -83,14.5 -83,10 -78,8.5 -81,7.5 -86,11 -92,14.5 -97,15.8 -105,20 -109,26 -113,31 -110,23 -115,29 -118,34 -122,37 -124,41 -124,48 -130,54 -136,58 -147,60.5 -154,58 -162,55 -158,59 -165,61 -161,64",
      "-45,60 -52,65 -55,70 -68,76 -60,81 -35,83 -20,80 -22,71 -38,65", "-64,63 -72,64 -76,68 -88,72 -80,74 -68,69", "-117,70 -105,69 -104,73 -116,73", "-84,22.500 -75,20 -78,23"] },
  southamerica: { name: "South America", fill: "#ff94bd", dark: "#df6394", at: [308, 330], fact: "South America has the biggest rain forest in the world.",
    land: ["-77,8 -72,12 -62,10.500 -52,5 -50,0 -44,-2.500 -35,-6 -37,-12 -39,-17 -41,-22 -48,-26 -53,-33 -58,-35 -57,-38 -62,-39 -65,-43 -66,-47 -69,-51 -66,-55 -72,-53 -75,-47 -73,-38 -71,-30 -70,-19 -76,-14 -81,-6 -80,-2 -77,4"] },
  europe: { name: "Europe", fill: "#f2675f", dark: "#cb4038", at: [548, 122], fact: "Europe sits right next to Asia.",
    land: ["-9,37 -9,43 -2,43.500 -1,46 -4.500,48.500 2,51 8,54 8,57 10.500,57.500 11,54 19,54.500 22,58 29,60 22,61 25,65.500 21,65 17,61 18,59 15,56 12.500,56 11,59 5.500,59 5,62 14,67.500 25,71 41,67 36,64.500 44,66 46,68.500 60,69 62,62 58,54 52,51 48,47 47,42 41,42.500 37,45 34,45 30,46 28,42 26,40.500 23,40 23,36.500 19,41 13,45.500 18,40 16,38 11,43 8,44 3,43 0,39 -2,36.700 -5.500,36",
      "-5,50 1,51 0,53 -2,57 -5,58.500 -4,54", "-10,52 -6,52.500 -6,55 -9,54", "-24,65 -18,63.500 -14,65 -18,66.500"] },
  africa: { name: "Africa", fill: "#6cc35f", dark: "#459a3c", at: [530, 268], fact: "Africa is home to the lion, the elephant and the giraffe.",
    land: ["-6,35.500 10,37 11,34 20,31 25,32 32,31 34,27 37,21 39,15 43,11.500 51,12 49,6 43,-1 39,-6 40,-13 35,-20 35,-24 32,-28 27,-34 19,-34.500 17,-29 13,-20 12,-14 13,-7 9,-1 9,4 5,6 -2,5 -8,4.500 -13,9 -17,15 -16,22 -10,29.500", "49,-12 50,-16 47,-25 44,-24 44,-17"] },
  asia: { name: "Asia", fill: "#ffd84d", dark: "#e0ac1c", at: [752, 130], fact: "Asia is the biggest continent.",
    land: ["60,69 70,73 80,73 100,77 113,74 130,71.500 140,72.500 160,70 178,69 189,66 179,62.500 170,60 163,59 162,55 157,51 156,57 163,62 155,59 142,59 135,54.500 141,52 140,48 132,43 128,39 129,35.500 126,35 125,39.500 121,40 118,39 122,37 119,35 122,30 117,23.500 108,21 106,18 109,12 105,9 101,13 101,8 104,1.500 101,3 98,9 98,16 94,16 91,22 87,21 80,15 80,12 77.500,8 74,15 72.500,20 67,24 57,26 51,29.500 48,30 51,25 56,25.500 60,22 52,16 44,12.500 39,21 35,28 35,36 27,37 26.500,40 35,42 41,41.500 47,42 48,47 52,51 58,54 62,62",
      "131,32 136,34 141,36 142,42 146,44 141,45.500 139,38 133,35", "95,5 105,-3 105,-6 100,0", "109,1 117,7 118,1 115,-4 110,-2", "121,18 126,8 123,8 120,14", "105,-6.500 114,-7.500 114,-9 106,-8", "120,1 125,1 121,-5 119,-3"] },
  australia: { name: "Australia", fill: "#c98a5c", dark: "#a1643a", at: [838, 420], fact: "Australia is the smallest continent.",
    land: ["114,-22 122,-18 126,-14 131,-11.500 136,-12 136,-15.500 140,-17.500 142,-10.500 146,-19 153,-26 152,-32 150,-37.500 146,-39 140,-38 137,-35 134,-33 130,-31.500 124,-33 118,-35 115,-34", "131,-1 141,-3 150,-10 143,-9 138,-7", "145,-41 148,-41 147,-44", "173,-35 178,-38 173,-42 167,-46.500 171,-42"] },
  antarctica: { name: "Antarctica", fill: "#ffffff", dark: "#c3d8ec", at: [540, 536], fact: "Antarctica is the coldest place on Earth.",
    land: ["-168,-77 -150,-76 -125,-73 -100,-72 -75,-72 -62,-65 -58,-66 -64,-75 -35,-77 -10,-71 20,-70 50,-67 80,-68 110,-66 140,-67 165,-71 172,-77 187,-78 187,-94 -168,-94"] }
};
const WM_ORDER = Object.keys(WORLD);
/* little pictures on the land and in the sea */
const wmDecor = () => {
  const o = `stroke="${AN_INK}" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round"`;
  const mt = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" ${o}><path d="M-17 0L0 -26L17 0Z" fill="#9a8fb0"/><path d="M-7 -15L0 -26L7 -15L2 -12L-2 -16Z" fill="#fff"/></g>`;
  const pine = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" ${o}><path d="M0 0V-6"/><path d="M-9 -5L0 -25L9 -5Z" fill="#3a9a5b"/></g>`;
  const palm = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" ${o}><path d="M0 0Q4 -10 1 -18" fill="none" stroke-width="4"/><path d="M1 -18Q-10 -26 -14 -14Q-6 -18 1 -18Q0 -30 12 -28Q6 -22 1 -18Q14 -22 15 -11Q8 -17 1 -18Z" fill="#49b04f"/></g>`;
  const wave = (x, y) => `<path d="M${x} ${y}q8 -8 16 0t16 0" fill="none" stroke="#dff5ff" stroke-width="4" stroke-linecap="round" opacity=".85"/>`;
  return { land: mt(158, 150) + mt(176, 166, .8) + pine(212, 92) + pine(228, 98, .9) + pine(292, 122) + palm(350, 314, .85) + palm(366, 306, .8) + mt(272, 336, .8) + mt(277, 372, .7) + pine(600, 98, .8) + pine(614, 104, .8) + mt(712, 188) + mt(736, 192, .85) + pine(740, 82) + pine(800, 84) + pine(822, 88, .9) + palm(748, 232, .9) + palm(522, 306, .9) + palm(548, 312, .9) + `<path d="M318 44Q346 32 376 40Q372 58 356 74Q342 62 336 54Q326 52 318 44Z" fill="#fff"/><path d="M334 44l10 5l10 -5M346 58l8 4" fill="none" stroke="#c3d8ec" stroke-width="3.500" stroke-linecap="round"/>`,
    sea: [[40, 240], [92, 300], [180, 360], [60, 420], [150, 470], [400, 200], [430, 300], [410, 420], [500, 462], [640, 330], [690, 420], [760, 470], [900, 250], [950, 300], [930, 470], [410, 130]].map(p => wave(...p)).join("") + `<g transform="translate(420 366)" ${o}><path d="M-24 0H24L16 13H-16Z" fill="#e8574a"/><path d="M0 -2V-38" /><path d="M3 -37L24 -6H3Z" fill="#fff"/><path d="M-3 -31L-18 -6H-3Z" fill="#ffd21f"/></g><g transform="translate(672 384)" ${o}><path d="M-30 4C-28 -18 14 -22 26 -2C32 -4 34 -12 42 -14C44 -6 38 2 28 8C16 18 -26 18 -30 4Z" fill="#5a8fd8"/><path d="M-29 6C-14 16 8 16 24 9C8 20 -24 18 -29 6Z" fill="#d9ecff" stroke="none"/><circle cx="-18" cy="-1" r="2.500" fill="${AN_INK}" stroke="none"/><path d="M-8 -18Q-8 -30 -16 -30M-8 -18Q-8 -30 0 -30" fill="none" stroke="#fff" stroke-width="4"/></g>` };
};
let wmId = 0;
/* opts.names: show the names; opts.pals: animals to stand on their continent */
const worldMap = (opts = {}) => {
  const id = "wm" + (++wmId), dec = wmDecor();
  const label = k => { const c = WORLD[k], w = c.name.length * 10.500 + 22; return `<g class="wmname" transform="translate(${c.at[0]} ${c.at[1]})"><rect x="${-w / 2}" y="-15" width="${w}" height="29" rx="14.500" fill="#fff" stroke="${AN_INK}" stroke-width="3"/><text y="6.500" text-anchor="middle" font-size="19" font-weight="800" fill="${AN_INK}">${c.name}</text></g>`; };
  return `<svg class="wmsvg${opts.names ? " names" : ""}" viewBox="0 0 1000 570"><defs><linearGradient id="${id}s" x2="0" y2="1"><stop stop-color="#58bdf0"/><stop offset="1" stop-color="#2f93d6"/></linearGradient></defs><rect width="1000" height="570" fill="url(#${id}s)"/>${dec.sea}
  ${WM_ORDER.map(k => { const c = WORLD[k], ds = c.land.map(wmPath); return `<g class="wmc" data-c="${k}" role="button" tabindex="0" aria-label="${opts.names ? c.name : "Land"}"><path class="wmhit" d="${ds.join("")}"/><path d="${ds.join("")}" transform="translate(0 7)" fill="${c.dark}" stroke="${AN_INK}" stroke-width="4" stroke-linejoin="round"/><path class="wmland" d="${ds.join("")}" fill="${c.fill}" stroke="${AN_INK}" stroke-width="4" stroke-linejoin="round"/></g>`; }).join("")}
  <ellipse cx="614" cy="154" rx="6" ry="13" fill="#4db0e6" stroke="${AN_INK}" stroke-width="3" pointer-events="none"/><g pointer-events="none">${dec.land}</g>
  ${(opts.pals || []).map(([k, x, y, s]) => `<g class="wmpal" pointer-events="none" transform="translate(${x} ${y})"><svg width="${s}" height="${s * .825}" viewBox="0 0 320 264" overflow="visible">${anPic(k)}</svg></g>`).join("")}<g pointer-events="none">${WM_ORDER.map(k => `<g class="wmlab" data-l="${k}">${label(k)}</g>`).join("")}</g>
  <g class="wmplane" pointer-events="none"><g stroke="${AN_INK}" stroke-width="3.500" stroke-linejoin="round"><path d="M-8 4L-26 30H-12L16 4Z" fill="#e8574a"/><path d="M-40 -4L-50 -26H-36L-22 -6Z" fill="#e8574a"/><path d="M-46 0C-40 -12 20 -16 40 -8C52 -2 50 8 38 10C10 16 -40 12 -46 0Z" fill="#fff"/><path d="M-2 -10L-18 -30H-6L18 -11Z" fill="#ff8375"/></g><g fill="#5fc1ee"><circle cx="-14" cy="-1" r="3.500"/><circle cx="0" cy="-2" r="3.500"/><circle cx="14" cy="-2" r="3.500"/><path d="M28 -7Q40 -6 42 0H28Z"/></g></g></svg>`;
};
function wmPut(ctx, opts, tap) {
  voxWarm(["Find Africa.", "That is the emu.", "Where shall we go? Tap a place on the map.", "Who picks fruit with a long, bright beak?", "Where does the bald eagle live?"]);   /* one line from each file of map recordings */
  const box = el("div", "wmap", worldMap(opts));
  const at = k => box.querySelector(`.wmc[data-c="${k}"]`);
  box.querySelectorAll(".wmc").forEach(g => { const go = () => tap(g.dataset.c, g); g.addEventListener("click", go); g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } }); });
  return { box, at, shake: g => { g.classList.remove("shake"); void g.getBoundingClientRect(); g.classList.add("shake"); }, name: k => box.querySelector(`.wmlab[data-l="${k}"]`).classList.add("on"), glow: (k, on = true) => at(k).classList.toggle("glow", on) };
}

/* ---------- where each set lives ---------- */
const WORLD_SCENE = k => anScene(k === "africa" ? "wild" : k, true);

/* ================= Animals Around the World: pick a place on the map, meet who lives there, then answer clues ================= */
/* the animal that stands for each place, and where it stands on the map: x, y, size */
const WORLD_TRIP = { northamerica: ["bison", 178, 58, 78], southamerica: ["toucan", 268, 246, 74], europe: ["hedgehog", 514, 46, 70], africa: ["gorilla", 496, 178, 80], asia: ["panda", 712, 40, 84], australia: ["kangaroo", 806, 336, 74], antarctica: ["emperor", 650, 474, 78] };
const WM_AT = { northamerica: [235, 150], southamerica: [308, 330], europe: [560, 122], africa: [545, 256], asia: [760, 140], australia: [838, 400], antarctica: [540, 520] };
const aOr = k => (/^[aeiou]/.test(wName(k)) ? "an " : "a ") + wName(k);
/* two trips to a game. The checks stay on from day to day until all seven places have been seen, then the map starts fresh */
function worldTrip(ctx, cfg) {
  const places = Object.keys(WORLD_TRIP), asks = cfg.asks || 3, stops = cfg.stops || 2, total = stops * (6 + asks);
  let trips = 0, from = [430, 250];
  if (!Array.isArray(store.trips) || places.every(k => store.trips.includes(k))) store.trips = [];
  map();
  function map() {
    let busy = false; const been = store.trips, left = places.filter(k => !been.includes(k));
    if (trips >= stops || !left.length) return ctx.done();
    const M = wmPut(ctx, { names: true, pals: places.map(k => WORLD_TRIP[k]) }, go), row = el("div", "row wmcards"), plane = M.box.querySelector(".wmplane");
    const fly = p => { plane.style.transform = `translate(${p[0]}px, ${p[1]}px)`; };
    fly(from); left.forEach(k => M.glow(k));
    places.forEach(k => { const b = btn("wmcard" + (been.includes(k) ? " been" : ""), animalArt(WORLD_TRIP[k][0]) + `<span>${WORLD[k].name}</span>`, () => go(k), WORLD[k].name); b.style.setProperty("--c", k === "antarctica" ? "#cfe6fa" : WORLD[k].fill); row.append(b); });
    ctx.stage.replaceChildren(M.box, row); ctx.pips(trips * (6 + asks), total);
    ctx.prompt(trips ? "Where shall we go next? Tap a place on the map." : "Where shall we go? Tap a place on the map.");
    function go(k) {
      if (busy) return;
      busy = true; sfx.pop(); places.forEach(p => M.glow(p, false)); from = WM_AT[k]; fly(from);
      say(`Let's fly to ${WORLD[k].name}!`);
      ctx.later(() => { M.box.style.setProperty("--zx", WM_AT[k][0] / 10 + "%"); M.box.style.setProperty("--zy", WM_AT[k][1] / 5.7 + "%"); M.box.classList.add("zoom"); }, 1300);
      anAfter(ctx, 2100, () => visit(k));
    }
  }
  function visit(place) {
    const list = shuffle(ANIMAL_SETS[place]), order = shuffle(list).slice(0, asks), base = trips * (6 + asks), met = new Set(), cells = {};
    const wrap = el("div", "zoo", WORLD_SCENE(place)), grid = el("div", "zoogrid");
    let goal = null, found = 0, miss = 0, busy = false;
    list.forEach(k => { cells[k] = btn("zb", animalArt(k, "", true) + `<span class="zn">${wName(k)}</span>`, () => tap(k), wName(k)); grid.append(cells[k]); });
    wrap.append(grid); ctx.stage.replaceChildren(wrap); ctx.pips(base, total);
    ctx.prompt(`Welcome to ${WORLD[place].name}! Tap each animal to meet it.`);
    function tap(k) {
      if (busy) return;
      if (!goal) {
        anGo(cells[k]); sfx.pop(); say(`This is ${aOr(k)}. ${ANIMAL_FACT[k]}`);
        if (met.has(k)) return;
        met.add(k); cells[k].classList.add("met"); ctx.pips(base + met.size, total);
        if (met.size === 6) { busy = true; anAfter(ctx, 2200, ask); }
        return;
      }
      if (k !== goal) { miss++; wrong(cells[k]); say(`That is the ${wName(k)}. ${WORLD_ASK[goal]}`); if (miss >= 2) cells[goal].classList.add("glow"); return; }
      busy = true; cells[k].classList.remove("glow"); anGo(cells[k]); sfx.good(); burst(cells[k]); found++; ctx.pips(base + 6 + found, total);
      say(`Yes! ${ANIMAL_FACT[k]}`); anAfter(ctx, 1900, ask);
    }
    function ask() {
      if (found >= asks) { trips++; if (!store.trips.includes(place)) store.trips.push(place); save(); return map(); }
      goal = order[found]; miss = 0; busy = false; ctx.prompt(WORLD_ASK[goal]);
    }
  }
}

/* ================= Find the Continents: Sprout names one, you tap it, and its name appears ================= */
function findContinents(ctx) {
  const order = shuffle(WM_ORDER), M = wmPut(ctx, {}, tap); let i = 0, miss = 0, busy = false;
  M.box.classList.add("quiet"); ctx.stage.replaceChildren(M.box); ask();
  function ask() {
    ctx.pips(i, order.length);
    if (i >= order.length) return ctx.done();
    miss = 0; busy = false; const q = `Find ${WORLD[order[i]].name}.`;
    ctx.prompt(q, i ? q : "The big pieces of land are called continents. " + q);
  }
  function tap(k, g) {
    if (busy) return;
    const goal = order[i];
    if (k !== goal) { miss++; sfx.soft(); M.shake(g); say(`That is ${WORLD[k].name}. Find ${WORLD[goal].name}.`); if (miss >= 2) M.glow(goal); return; }
    busy = true; M.glow(k, false); M.name(k); M.at(k).classList.add("found"); sfx.good(); burst(M.at(k)); i++;
    say(`Yes! That is ${WORLD[k].name}. ${WORLD[k].fact}`); anAfter(ctx, 1900, ask);
  }
}

/* ================= Where Does It Live? An animal waits in the corner; tap the continent it comes from ================= */
/* only animals with one clear home on the map: no orca (every ocean), rhino or crocodile (Africa and Asia) */
const WORLD_HOME = { northamerica: ["bison", "eagle", "prairiedog"], southamerica: ["llama", "toucan", "sloth", "capybara", "anteater"], europe: ["hedgehog", "badger", "ibex"], africa: ["cheetah", "gorilla", "ostrich", "meerkat", "giraffe", "zebra", "hippo"], asia: ["panda", "tiger", "orangutan", "peacock", "redpanda"], australia: ANIMAL_SETS.australia, antarctica: ["emperor", "chinstrap"] };
function worldHome(ctx) {
  const order = shuffle(Object.entries(WORLD_HOME).map(([c, l]) => [sample(l, 1)[0], c]));
  const M = wmPut(ctx, { names: true }, tap), card = el("div", "wmwho"); let i = 0, miss = 0, busy = false;
  M.box.append(card); ctx.stage.replaceChildren(M.box); ask();
  function ask() {
    ctx.pips(i, order.length);
    if (i >= order.length) return ctx.done();
    miss = 0; busy = false; const k = order[i][0];
    card.innerHTML = animalArt(k) + `<span>${wName(k)}</span>`; card.classList.remove("gone");
    ctx.prompt(`Where does the ${wName(k)} live?`);
  }
  function tap(c, g) {
    if (busy) return;
    const [k, home] = order[i], H = WORLD[home].name;
    if (c !== home) { miss++; sfx.soft(); M.shake(g); say(miss < 2 ? `That is ${WORLD[c].name}. Try another place.` : `The ${wName(k)} lives in ${H}. Tap ${H}.`); if (miss >= 2) M.glow(home); return; }
    busy = true; M.glow(home, false); card.classList.add("gone"); sfx.good(); burst(M.at(home));
    const [, x, y, z] = WORLD_TRIP[home];
    M.box.querySelector("svg.wmsvg").insertAdjacentHTML("beforeend", `<g class="wmpal in" pointer-events="none"><svg x="${x}" y="${y}" width="${z}" height="${z * .825}" viewBox="0 0 320 264" overflow="visible">${anPic(k)}</svg></g>`);
    i++; say(`Yes! The ${wName(k)} lives in ${H}. ${ANIMAL_FACT[k]}`); anAfter(ctx, 1900, ask);
  }
}

/* ---------- onto the Animals shelf (ages 5 to 7) ---------- */
const WM_ICON = `<svg class="animal wmicon" viewBox="0 0 320 264" aria-hidden="true">${(() => { const d = k => WORLD[k].land.slice(0, 1).map(wmPath).join(""); return `<clipPath id="wmglobe"><circle cx="160" cy="132" r="118"/></clipPath><circle cx="160" cy="132" r="118" fill="#4db4ec"/><g clip-path="url(#wmglobe)"><g transform="translate(-330 -128) scale(.98)" stroke="${AN_INK}" stroke-width="5">${["africa", "europe", "asia", "southamerica"].map(k => `<path d="${d(k)}" fill="${WORLD[k].fill}"/>`).join("")}</g><path d="M200 0Q300 130 180 264H320V0Z" fill="${AN_INK}" opacity=".13"/></g><circle cx="160" cy="132" r="118" fill="none" stroke="${AN_INK}" stroke-width="9"/><path d="M76 84Q94 50 126 38" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" opacity=".8"/>`; })()}</svg>`;
AGES.find(a => a.age === 5).acts.push(A("zoo", animalArt("kangaroo"), "Animals Around the World", worldTrip, { asks: 3, stops: 2 }));
AGES.find(a => a.age === 6).acts.push(A("zoo", WM_ICON, "Find the Continents", findContinents), A("zoo", animalArt("koala"), "Where Does It Live?", worldHome));
