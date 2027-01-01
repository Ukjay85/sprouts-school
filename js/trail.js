"use strict";
/* The trail inside each building (5–7) and basket (7–8). A shelf can hold more than
   fifty games, so it is cut into short stretches of 6 to 8. Each stretch fits on one
   screen, with no scrolling, and has its own painted place: a pond, a farm, a beach...
   Big arrows walk to the next place, and the little pictures on top jump to any of them. */

const TRAIL_PAL = ["#f2685f", "#ee8420", "#ffd21f", "#5fb04a", "#22b0a8", "#3f9be8", "#8f6fe0", "#f77fb0"];
const TZ_INK = "#2b2350";
const tzAt = (x, y, k, s) => `<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`;
const tzLine = (s, w = 3.5) => `<g stroke="${TZ_INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round">${s}</g>`;
const tzShade = (rx, ry = 9) => `<ellipse cx="0" cy="3" rx="${rx}" ry="${ry}" fill="rgba(43,35,80,.16)"/>`;

/* ---- small things that stand about: every one has its foot at 0,0 ---- */
const tzPine = tzShade(34) + tzLine(`<path d="M-7 0V-26H7V0Z" fill="#8a5a2b"/><path d="M0 -84L40 -20H-40Z" fill="#2f8450"/><path d="M0 -110L32 -54H-32Z" fill="#3b9a5e"/><path d="M0 -132L23 -88H-23Z" fill="#4fb071"/>`) + `<path d="M-6 -116L-14 -98M-10 -84L-20 -66M-12 -48L-26 -30" stroke="#8fdca6" stroke-width="4" stroke-linecap="round" fill="none"/>`;
const tzReeds = tzLine(`<path d="M-14 0Q-18 -40 -12 -70M0 0Q2 -50 -2 -92M14 0Q20 -36 15 -62" fill="none" stroke="#2f7d3a" stroke-width="5"/><path d="M-26 0Q-34 -28 -44 -40Q-24 -34 -18 0ZM26 0Q32 -26 44 -36Q28 -34 18 0Z" fill="#5fb04a"/><rect x="-18" y="-88" width="12" height="28" rx="6" fill="#9a5f32"/><rect x="-8" y="-112" width="12" height="30" rx="6" fill="#8a5a2b"/><rect x="9" y="-80" width="12" height="26" rx="6" fill="#9a5f32"/>`, 3);
const tzDuck = tzLine(`<path d="M-34 -18Q-40 -34 -30 -34Q-20 -28 -4 -28Q2 -28 4 -36Q0 -58 18 -58Q36 -58 34 -40Q32 -30 26 -26Q30 0 0 0Q-28 0 -34 -18Z" fill="#ffd84a"/><path d="M33 -46L50 -40L33 -35Z" fill="#ee8420"/><path d="M-20 -18Q-6 -28 8 -18Q-4 -4 -20 -18Z" fill="#f2b705"/>`) + `<circle cx="22" cy="-46" r="3.4" fill="${TZ_INK}"/><path d="M-44 2Q-20 9 0 4T44 4" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".85"/>`;
const tzLily = (c = "#f77fb0") => tzLine(`<path d="M0 0L30 -7Q28 14 0 14Q-32 14 -32 0Q-32 -13 0 -13Q12 -13 20 -10Z" fill="#4fae58"/>${c ? `<path d="M-14 -6Q-20 -20 -8 -18Q-6 -28 0 -20Q8 -28 8 -17Q20 -18 12 -6Q0 2 -14 -6Z" fill="${c}"/><circle cx="-1" cy="-10" r="4" fill="#ffd21f" stroke="none"/>` : ""}`, 2.6);
const tzFlower = (c, m = "#ffd21f") => `<g>${tzLine(`<path d="M0 0V-44" stroke="#2f7d3a" stroke-width="5"/><path d="M0 -8Q-20 -10 -22 -28Q-2 -26 0 -8ZM0 -14Q18 -14 20 -32Q2 -30 0 -14Z" fill="#5fb04a"/>`, 2.6)}${tzLine([0, 60, 120, 180, 240, 300].map(a => `<ellipse cx="0" cy="-13" rx="8.5" ry="11" transform="translate(0 -56) rotate(${a})" fill="${c}"/>`).join("") + `<circle cy="-56" r="8" fill="${m}"/>`, 2.6)}</g>`;
const tzTulip = c => tzLine(`<path d="M0 0V-40" stroke="#2f7d3a" stroke-width="5"/><path d="M0 0Q-18 -12 -18 -36Q-2 -24 0 0ZM0 0Q18 -12 18 -32Q2 -22 0 0Z" fill="#5fb04a"/><path d="M-15 -66L-7 -56L0 -70L7 -56L15 -66Q20 -38 0 -38Q-20 -38 -15 -66Z" fill="${c}"/>`, 2.6);
const tzSunflower = tzLine(`<path d="M0 0V-92" stroke="#2f7d3a" stroke-width="7"/><path d="M0 -26Q-30 -26 -34 -52Q-6 -52 0 -26ZM0 -40Q28 -40 32 -64Q4 -64 0 -40Z" fill="#5fb04a"/>${range(0, 11).map(i => `<ellipse cx="0" cy="-27" rx="8" ry="15" transform="translate(0 -110) rotate(${i * 30})" fill="${i % 2 ? "#ffd21f" : "#f7b512"}"/>`).join("")}<circle cy="-110" r="18" fill="#8a5a2b"/>`, 2.6) + `<g fill="#5f3b1a"><circle cx="-6" cy="-114" r="2.6"/><circle cx="6" cy="-114" r="2.6"/><circle cx="0" cy="-105" r="2.6"/><circle cx="-8" cy="-105" r="2.2"/><circle cx="8" cy="-105" r="2.2"/></g>`;
const tzCan = tzShade(42) + tzLine(`<path d="M28 -34L62 -62L70 -54L30 -14Z" fill="#2f86d8"/><path d="M-28 -44Q-62 -40 -54 -14Q-48 -2 -28 -8" fill="none" stroke-width="13"/><path d="M-28 -44Q-62 -40 -54 -14Q-48 -2 -28 -8" fill="none" stroke="#5db0f2" stroke-width="6"/><path d="M-30 -52H30L34 0H-34Z" fill="#3f9be8"/><path d="M-32 -26H32" stroke="#bfe6fb" stroke-width="6"/><path d="M58 -68L78 -52" stroke-width="11"/><path d="M58 -68L78 -52" stroke="#bfe6fb" stroke-width="5"/>`);
const tzCone = tzShade(26, 7) + tzLine(`<path d="M-26 0V-8H26V0Z" fill="#d9661a"/><path d="M-16 -8L-5 -54H5L16 -8Z" fill="#f58a2c"/><path d="M-12.500 -23L-9 -38H9L12.500 -23Z" fill="#fff"/>`, 3);
const tzDirt = tzShade(76, 10) + tzLine(`<path d="M-74 0Q-60 -22 -44 -28Q-26 -58 0 -60Q26 -56 40 -32Q60 -24 74 0Z" fill="#a9733f"/>`) + `<path d="M-40 -14q8 -10 18 -6M-8 -40q12 -8 20 2M22 -16q10 -8 18 0" stroke="#c99558" stroke-width="5" fill="none" stroke-linecap="round"/><g fill="#7d5128"><circle cx="-26" cy="-8" r="4"/><circle cx="6" cy="-20" r="4"/><circle cx="44" cy="-8" r="4"/></g>`;
const tzCrane = tzShade(46) + tzLine(`<path d="M-10 0V-190H10V0Z" fill="#ffd21f"/><path d="M-10 -10L10 -34L-10 -58L10 -82L-10 -106L10 -130L-10 -154L10 -178" fill="none" stroke-width="3"/><path d="M-62 -190H140V-176H-62Z" fill="#ffd21f"/><path d="M0 -222L-58 -190M0 -222L120 -190" fill="none" stroke-width="3"/><path d="M-6 -224H6V-190H-6Z" fill="#f2a900"/><rect x="-66" y="-180" width="32" height="26" fill="#8b93a3"/><rect x="8" y="-176" width="26" height="26" rx="4" fill="#bfe6fb"/><path d="M112 -176V-112" fill="none" stroke-width="3"/><rect x="82" y="-112" width="60" height="16" rx="2" fill="#d8433b"/><rect x="-32" y="-10" width="64" height="12" rx="3" fill="#8b93a3"/>`);
const tzFrame = tzShade(96, 10) + tzLine(`<rect x="-88" y="-60" width="176" height="60" fill="#e9a06a"/><path d="M-88 -40H88M-88 -20H88M-60 -60V-40M-20 -60V-40M20 -60V-40M60 -60V-40M-78 -40V-20M-40 -40V-20M0 -40V-20M40 -40V-20M78 -40V-20M-60 -20V0M60 -20V0" fill="none" stroke="#c0703c" stroke-width="3"/><rect x="-88" y="-60" width="176" height="60" fill="none"/><rect x="-24" y="-46" width="48" height="46" fill="#6b4a33"/><path d="M-88 -72H88V-60H-88Z" fill="#8b93a3"/><path d="M-82 -140V-72H-70V-140ZM70 -140V-72H82V-140ZM-6 -140V-72H6V-140Z" fill="#d8433b"/><path d="M-94 -152H94V-140H-94Z" fill="#f2685f"/>`);
const tzBarn = tzShade(98, 11) + tzLine(`<path d="M70 0V-120Q92 -142 114 -120V0Z" fill="#cfd4dc"/><path d="M70 -120Q92 -150 114 -120Z" fill="#7a86a0"/><path d="M70 -90H114M70 -60H114M70 -30H114" stroke-width="2.500" fill="none"/><path d="M-80 0V-76L-54 -116L0 -138L54 -116L80 -76V0Z" fill="#d8433b"/><path d="M-90 -70L-60 -120L0 -146L60 -120L90 -70L80 -66L54 -110L0 -132L-54 -110L-80 -66Z" fill="#fff"/><rect x="-32" y="-58" width="64" height="58" fill="#b8342e"/><path d="M-32 -58L32 0M32 -58L-32 0" stroke="#fff" stroke-width="6"/><rect x="-32" y="-58" width="64" height="58" fill="none"/><path d="M0 -58V0" fill="none"/><rect x="-16" y="-104" width="32" height="26" rx="3" fill="#ffe7a8"/>`) + `<path d="M-68 -60V-8M-56 -70V-8M-44 -70V-8M44 -70V-8M56 -70V-8M68 -60V-8" stroke="#a92d28" stroke-width="2.500" opacity=".55"/>`;
const tzBale = tzShade(38, 8) + tzLine(`<path d="M0 -54H18Q44 -52 44 -27Q44 -2 18 0H0Z" fill="#e0a93a"/><circle cy="-27" r="27" fill="#f6cf62"/><path d="M0 -27m-3 0a7 7 0 1 1 12 5a15 15 0 1 1 6 -14" fill="none" stroke="#c98f22" stroke-width="3.500"/>`);
const tzCow = tzShade(56, 8) + tzLine(`<path d="M-42 0V-34H-28V0ZM-18 0V-30H-6V0ZM16 0V-30H28V0ZM34 0V-34H46V0Z" fill="#fff"/><path d="M-50 -70Q-62 -56 -58 -34" fill="none"/><path d="M-50 -58Q-50 -78 -30 -78H34Q52 -78 52 -56V-40Q52 -26 36 -26H-34Q-50 -26 -50 -42Z" fill="#fff"/><path d="M-34 -78Q-38 -56 -18 -56Q2 -56 -4 -78ZM8 -26Q8 -44 24 -42Q40 -40 36 -26Z" fill="#4a4460" stroke="none"/><path d="M46 -92Q34 -100 32 -88Q38 -80 48 -82ZM86 -92Q98 -100 100 -88Q94 -80 84 -82Z" fill="#fff"/><path d="M46 -94Q66 -104 86 -94L84 -62Q66 -46 48 -62Z" fill="#fff"/><path d="M46 -66Q66 -76 86 -66Q86 -46 66 -46Q46 -46 46 -66Z" fill="#ffc2cf"/>`) + `<g fill="${TZ_INK}"><circle cx="57" cy="-80" r="3.500"/><circle cx="75" cy="-80" r="3.500"/><circle cx="59" cy="-58" r="2.500"/><circle cx="73" cy="-58" r="2.500"/></g>`;
const tzCastle = tzShade(76, 9) + tzLine(`<path d="M-66 0V-54H-54V-62H-44V-54H-34V-62H-26V0ZM66 0V-54H54V-62H44V-54H34V-62H26V0Z" fill="#f0c878"/><path d="M-30 0V-84H-18V-94H-6V-84H6V-94H18V-84H30V0Z" fill="#f7d992"/><path d="M-12 0V-24Q0 -40 12 -24V0Z" fill="#a9733f"/><path d="M0 -94V-128" fill="none"/><path d="M0 -128L28 -118L0 -108Z" fill="#f2685f"/>`) + `<g fill="#d9a94e"><circle cx="-46" cy="-30" r="3"/><circle cx="46" cy="-36" r="3"/><circle cx="-18" cy="-58" r="3"/><circle cx="16" cy="-50" r="3"/><circle cx="50" cy="-14" r="3"/></g>`;
const tzUmbrella = tzShade(40, 7) + tzLine(`<path d="M-3 0V-120H4V0Z" fill="#f6e3b9"/><path d="M-76 -88Q-62 -148 0 -150Q62 -148 76 -88Q0 -108 -76 -88Z" fill="#f2685f"/><path d="M-42 -95Q-32 -140 0 -150Q-14 -128 -14 -99ZM42 -95Q32 -140 0 -150Q14 -128 14 -99Z" fill="#fff"/><path d="M-76 -88Q-62 -148 0 -150Q62 -148 76 -88Q0 -108 -76 -88Z" fill="none"/>`);
const tzBoat = tzLine(`<path d="M-3 -30V-124H3V-30Z" fill="#a9703c"/><path d="M7 -118Q56 -80 60 -40H7Z" fill="#fff"/><path d="M-7 -104Q-40 -72 -44 -40H-7Z" fill="#ffd21f"/><path d="M-58 -30H62Q52 0 34 2H-34Q-52 0 -58 -30Z" fill="#d8433b"/><path d="M-52 -18H57" stroke="#fff" stroke-width="5"/>`) + `<path d="M-74 4Q-54 -4 -36 4T0 4T36 4T74 4" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>`;
const tzShell = tzLine(`<path d="M0 0L-24 -18Q-28 -42 0 -44Q28 -42 24 -18Z" fill="#ffb6a6"/><path d="M0 0L-13 -38M0 0V-43M0 0L13 -38" fill="none" stroke="#d9705c"/>`, 3);
const tzCrab = tzShade(34, 6) + tzLine(`<path d="M-24 -8L-42 -2M-22 -14L-44 -14M24 -8L42 -2M22 -14L44 -14M-20 -26L-34 -42M20 -26L34 -42" fill="none" stroke="#c8402f" stroke-width="5"/><circle cx="-38" cy="-48" r="10" fill="#f2685f"/><circle cx="38" cy="-48" r="10" fill="#f2685f"/><ellipse cy="-16" rx="28" ry="17" fill="#f2685f"/><circle cx="-9" cy="-36" r="6" fill="#fff"/><circle cx="9" cy="-36" r="6" fill="#fff"/><path d="M-8 -12Q0 -5 8 -12" fill="none"/>`, 3) + `<circle cx="-8" cy="-36" r="2.600" fill="${TZ_INK}"/><circle cx="10" cy="-36" r="2.600" fill="${TZ_INK}"/>`;
const tzCabin = tzShade(84, 10) + tzLine(`<rect x="38" y="-138" width="20" height="44" fill="#b9705a"/><rect x="-62" y="-74" width="124" height="74" fill="#c98f4e"/><path d="M-62 -56H62M-62 -38H62M-62 -19H62" fill="none" stroke="#8a5a2b"/><path d="M-80 -70L0 -128L80 -70Z" fill="#3b7f5a"/><rect x="-16" y="-50" width="32" height="50" rx="3" fill="#8a4a2b"/><rect x="28" y="-54" width="24" height="24" rx="3" fill="#ffe7a8"/><rect x="-52" y="-54" width="24" height="24" rx="3" fill="#ffe7a8"/><path d="M40 -54V-30M28 -42H52M-40 -54V-30M-52 -42H-28" fill="none" stroke-width="2.500"/>`);
const tzLog = tzShade(56, 8) + tzLine(`<path d="M-46 -34H40V0H-46Z" fill="#a9703c"/><ellipse cx="42" cy="-17" rx="12" ry="17" fill="#f0cf9a"/><ellipse cx="42" cy="-17" rx="5" ry="8" fill="none"/><path d="M-36 -22H8M-20 -10H22" fill="none" stroke="#7d5128"/><path d="M-34 -34Q-34 -56 -20 -56Q-6 -56 -6 -34Z" fill="#f2685f"/>`) + `<g fill="#fff"><circle cx="-24" cy="-46" r="3.500"/><circle cx="-14" cy="-42" r="3"/></g>`;
const tzMushroom = tzShade(20, 5) + tzLine(`<path d="M-8 0Q-6 -18 -8 -26H8Q6 -18 8 0Z" fill="#fff3da"/><path d="M-26 -24Q-24 -54 0 -54Q24 -54 26 -24Z" fill="#f2685f"/>`, 3) + `<g fill="#fff"><circle cx="-10" cy="-36" r="4.500"/><circle cx="8" cy="-42" r="4"/><circle cx="14" cy="-30" r="3.500"/></g>`;
const tzHouse = (w, r, d) => tzShade(54, 8) + tzLine(`<rect x="-44" y="-70" width="88" height="70" fill="${w}"/><path d="M-56 -66L0 -112L56 -66Z" fill="${r}"/><rect x="-11" y="-38" width="22" height="38" rx="2" fill="${d}"/><rect x="-36" y="-54" width="19" height="19" rx="2" fill="#bfe6fb"/><rect x="17" y="-54" width="19" height="19" rx="2" fill="#bfe6fb"/>`);
const tzStation = tzShade(110, 11) + tzLine(`<rect x="60" y="-150" width="42" height="150" fill="#c43a33"/><path d="M52 -150L81 -178L110 -150Z" fill="#7a86a0"/><circle cx="81" cy="-122" r="13" fill="#ffd21f"/><rect x="-104" y="-96" width="166" height="96" fill="#d8433b"/><rect x="-110" y="-110" width="178" height="16" rx="3" fill="#fff"/><rect x="-92" y="-62" width="66" height="62" fill="#fff3da"/><rect x="-16" y="-62" width="66" height="62" fill="#fff3da"/><path d="M-92 -46H-26M-92 -30H-26M-92 -14H-26M-16 -46H50M-16 -30H50M-16 -14H50" fill="none" stroke-width="2.500"/><path d="M-104 -78H62" stroke="#ffd21f" stroke-width="5"/>`);
const tzPeak = (w, h, c, c2) => `<path d="M${-w} 0L0 ${-h}L${w} 0Z" fill="${c}"/><path d="M0 ${-h}L${w} 0H${w * .16}L${w * .1} ${-h * .45}Z" fill="${c2}"/><path d="M0 ${-h}L${w * .3} ${-h * .7}L${w * .14} ${-h * .62}L${w * .02} ${-h * .72}L${-w * .12} ${-h * .6}L${-w * .3} ${-h * .7}Z" fill="#fff"/><path d="M${-w} 0L0 ${-h}L${w} 0" fill="none" stroke="${TZ_INK}" stroke-width="3.500" stroke-linejoin="round"/>`;
const tzGoat = tzShade(40, 7) + tzLine(`<path d="M-26 0V-24H-16V0ZM14 0V-24H24V0Z" fill="#e8e1d3"/><path d="M-36 -36Q-34 -56 -14 -54H16L22 -74Q34 -86 46 -72L56 -58Q50 -50 38 -54Q34 -22 14 -22H-20Q-38 -22 -36 -36Z" fill="#fffaf0"/><path d="M28 -80Q18 -98 4 -96Q18 -90 20 -74ZM38 -80Q32 -100 18 -104Q30 -92 30 -76Z" fill="#a9703c"/>`, 3) + `<circle cx="38" cy="-68" r="3" fill="${TZ_INK}"/>`;
const tzRig = (k, w) => `<svg x="${-w / 2}" y="${-w * .6}" width="${w}" height="${w * .63}" viewBox="0 0 200 126">${RIG_ART[k][1]()}</svg>`;
const tzTuft = (c = "#3f9440") => `<path d="M-10 0Q-12 -12 -18 -16M0 0Q0 -14 -3 -22M8 0Q10 -12 17 -16" stroke="${c}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
const tzPebble = `<ellipse cx="0" cy="0" rx="16" ry="9" fill="#b9bfca"/><ellipse cx="-4" cy="-3" rx="9" ry="4" fill="#dde1e8"/>`;
const tzStar = tzLine(`<path d="M0 -26L7 -9L26 -8L11 4L17 22L0 12L-17 22L-11 4L-26 -8L-7 -9Z" fill="#f7a24a"/>`, 3);

const tzSchool = tzShade(112, 11) + tzLine(`<path d="M-20 -122V-164H20V-122Z" fill="#fff3da"/><path d="M-30 -160L0 -190L30 -160Z" fill="#3f7fe0"/><path d="M0 -190V-222" fill="none"/><path d="M0 -222L30 -212L0 -202Z" fill="#ffd21f"/><path d="M-11 -134Q-10 -152 0 -152Q10 -152 11 -134Z" fill="#f2b705"/><circle cx="0" cy="-131" r="3.500" fill="#8a5a2b"/><rect x="-96" y="-82" width="192" height="82" fill="#e2574c"/><path d="M-110 -78L0 -132L110 -78Z" fill="#3f7fe0"/><circle cx="0" cy="-98" r="14" fill="#fff"/><path d="M0 -98V-107M0 -98L6 -95" fill="none" stroke-width="3"/><path d="M-20 0V-46Q-20 -60 0 -60Q20 -60 20 -46V0Z" fill="#7a4a2b"/><path d="M0 -58V0" fill="none" stroke-width="2.500"/><rect x="-82" y="-60" width="42" height="34" rx="3" fill="#bfe6fb"/><rect x="40" y="-60" width="42" height="34" rx="3" fill="#bfe6fb"/><path d="M-61 -60V-26M-82 -43H-40M61 -60V-26M40 -43H82" fill="none" stroke-width="2.500"/><path d="M-28 0V-7H28V0Z" fill="#cfd4dc"/>`);
const tzBus = tzShade(98, 9) + tzLine(`<path d="M-90 -14V-82Q-90 -92 -80 -92H56Q66 -92 68 -82L72 -56L90 -48Q94 -46 94 -40V-14Z" fill="#ffc72e"/><path d="M-90 -44H72" stroke-width="4"/><path d="M-90 -30H94" stroke-width="3"/>${[-80, -50, -20].map(x => `<rect x="${x}" y="-80" width="24" height="24" rx="3" fill="#bfe6fb"/>`).join("")}<path d="M42 -80H58L62 -54H42Z" fill="#bfe6fb"/><rect x="12" y="-80" width="22" height="64" rx="3" fill="#ffe08a"/><rect x="82" y="-34" width="12" height="10" rx="3" fill="#fff"/><circle cx="-54" cy="-12" r="16" fill="#3a3d46"/><circle cx="-54" cy="-12" r="6" fill="#cfd4dc"/><circle cx="60" cy="-12" r="16" fill="#3a3d46"/><circle cx="60" cy="-12" r="6" fill="#cfd4dc"/>`);
/* ---- the places ----
   far(w, y): what stands along the skyline. near: little things for the ground,
   dropped into the gaps the path leaves free. pic: the button picture. */
const hills = (w, y, a, b) => `<path d="M0 ${y - 34}Q${w * .16} ${y - 96} ${w * .36} ${y - 48}T${w * .72} ${y - 54}T${w} ${y - 60}V${y + 30}H0Z" fill="${a}"/><path d="M0 ${y - 10}Q${w * .22} ${y - 58} ${w * .5} ${y - 18}T${w} ${y - 24}V${y + 30}H0Z" fill="${b}"/>`;
const TRAIL_PLACES = [
  { id: "pond", ground: ["#8fd36b", "#5fb350"], pic: tzAt(0, 32, .8, tzDuck) + tzAt(-32, 38, .42, tzReeds), picBg: "#7cc8ee",
    far: (w, y) => hills(w, y, "#b5e08f", "#9fd67a") + `<ellipse cx="${w * .5}" cy="${y + 8}" rx="${w * .36}" ry="42" fill="#5a9c48"/><ellipse cx="${w * .5}" cy="${y + 4}" rx="${w * .35}" ry="38" fill="#5fb8e8"/><path d="M${w * .3} ${y - 8}h${w * .09}M${w * .56} ${y + 22}h${w * .1}M${w * .44} ${y - 20}h${w * .07}" stroke="#d5f1ff" stroke-width="5" stroke-linecap="round"/>` + tzAt(w * .4, y + 14, .9, tzDuck) + tzAt(w * .52, y + 10, .55, tzDuck) + tzAt(w * .59, y + 12, .55, tzDuck) + tzAt(w * .7, y + 12, .9, tzLily()) + tzAt(w * .29, y + 18, .8, tzLily("#fff")) + tzAt(w * .155, y + 24, .95, tzReeds) + tzAt(w * .85, y + 26, 1, tzReeds) + g1Tree(w * .04, y + 10, .9, "b") + g1Tree(w * .965, y + 6, .85, ""),
    near: [tzReeds, tzLily(), tzPebble, tzFlower("#fff")] },
  { id: "garden", ground: ["#9ad873", "#66b954"], pic: tzAt(0, 44, .72, tzSunflower) + tzAt(-26, 44, .55, tzTulip("#f2685f")) + tzAt(27, 44, .55, tzTulip("#8f6fe0")), picBg: "#bfe6fb",
    far: (w, y) => hills(w, y, "#b5e08f", "#a4da80") + g1Fence(-10, w + 20, y + 4) + range(0, Math.round(w / 62)).map(i => tzAt(i * 62 + 14, y + 22 + (i % 2) * 6, .92, i % 4 === 1 ? tzSunflower : i % 2 ? tzTulip(TRAIL_PAL[(i * 3) % 8]) : tzFlower(["#f77fb0", "#fff", "#8f6fe0", "#f2685f"][i / 2 % 4]))).join(""),
    near: [tzCan, tzTulip("#f2685f"), tzFlower("#f77fb0"), tzTulip("#ffd21f"), tzFlower("#8f6fe0")] },
  { id: "site", ground: ["#e2bd80", "#c99a5a"], tuft: "#a87c42", pic: tzAt(-14, 46, .42, tzCrane) + tzAt(22, 46, .62, tzCone), picBg: "#bfe6fb",
    far: (w, y) => hills(w, y, "#c6e2a4", "#dcc48e") + tzAt(w * .12, y + 12, .56, tzCrane) + tzAt(w * .4, y + 12, .86, tzFrame) + tzAt(w * .62, y + 18, .9, tzDirt) + tzAt(w * .82, y + 20, 1, tzRig("digger", 170)) + tzAt(w * .97, y + 22, .8, tzCone),
    near: [tzCone, tzDirt, tzPebble, tzCone] },
  { id: "orchard", ground: ["#84cc62", "#4fa84a"], pic: tzAt(0, 46, .74, g1Tree(0, 0, 1, "apple")), picBg: "#bfe6fb",
    far: (w, y) => hills(w, y, "#a9dc86", "#93d072") + [.03, .17, .31, .6, .74].map((f, i) => g1Tree(w * f, y + 14, .84, ["apple", "green", "b"][i % 3])).join("") + G1_HOUSE(w * .9, y + 24, .52) + g1Tree(w * .45, y + 8, .7, "apple"),
    near: [g1Tree(0, 0, .62, "apple"), tzFlower("#fff"), tzLine(`<circle cx="-13" cy="-12" r="12" fill="#d8433b"/><circle cx="13" cy="-12" r="12" fill="#b5d84a"/><circle cx="0" cy="-26" r="12" fill="#f2685f"/><path d="M0 -38V-46" fill="none"/>`, 3), g1Tree(0, 0, .62, "green")] },
  { id: "farm", ground: ["#b4db68", "#85c04e"], pic: tzAt(-8, 42, .6, tzBarn), picBg: "#bfe6fb",
    far: (w, y) => hills(w, y, "#f0d77e", "#a8d672") + `<g stroke="#d9b64f" stroke-width="4" opacity=".7">${range(1, 9).map(i => `<path d="M${w * .02 * i} ${y - 20}V${y - 34 - i * 2}"/>`).join("")}</g>` + tzAt(w * .2, y + 14, 1, tzBarn) + tzAt(w * .46, y + 18, .9, tzCow) + tzAt(w * .66, y + 16, .95, tzBale) + tzAt(w * .74, y + 20, .8, tzBale) + g1Fence(w * .8, w + 30, y + 12) + g1Tree(w * .02, y + 8, .8, ""),
    near: [tzBale, tzFlower("#fff"), tzSunflower, tzBale] },
  { id: "beach", ground: ["#fbe6ae", "#f0cb80"], tuft: "#c9a04e", pic: tzAt(0, 42, .68, tzCastle), picBg: "#6cc3ee",
    far: (w, y) => `<rect y="${y - 74}" width="${w}" height="90" fill="#46a9e0"/><rect y="${y - 74}" width="${w}" height="26" fill="#358fca"/><path d="M0 ${y - 74}H${w}" stroke="#2b7db4" stroke-width="3"/><path d="M${w * .1} ${y - 34}h60M${w * .5} ${y - 44}h44M${w * .8} ${y - 28}h60M${w * .34} ${y - 18}h50" stroke="#bfe9ff" stroke-width="5" stroke-linecap="round"/>` + tzAt(w * .68, y - 30, .8, tzBoat) + tzAt(w * .3, y - 46, .5, tzBoat) + `<path d="M0 ${y + 6}Q${w * .12} ${y - 14} ${w * .25} ${y + 4}T${w * .5} ${y + 4}T${w * .75} ${y + 4}T${w} ${y + 2}V${y + 40}H0Z" fill="#fff"/><path d="M0 ${y + 16}Q${w * .12} ${y - 4} ${w * .25} ${y + 14}T${w * .5} ${y + 14}T${w * .75} ${y + 14}T${w} ${y + 12}V${y + 50}H0Z" fill="#fbe6ae"/>` + tzAt(w * .13, y + 34, .95, tzUmbrella) + tzAt(w * .47, y + 34, .86, tzCastle) + tzAt(w * .87, y + 34, .95, tzCrab),
    near: [tzShell, tzStar, tzCrab, tzPebble] },
  { id: "forest", ground: ["#6fbd5f", "#3f9450"], pic: tzAt(-14, 44, .62, tzPine) + tzAt(22, 46, .62, tzMushroom), picBg: "#bfe6fb",
    far: (w, y) => hills(w, y, "#8ecf8c", "#6fbb74") + range(0, Math.round(w / 74)).map(i => tzAt(i * 76 + 6, y + (i % 2) * 5 - 6, .8 + .14 * (i % 3), tzPine)).join("") + tzAt(w * .5, y + 22, .92, tzCabin) + tzAt(w * .24, y + 24, .8, tzLog) + tzAt(w * .78, y + 26, .9, tzMushroom) + tzAt(w * .83, y + 30, .66, tzMushroom),
    near: [tzMushroom, tzLog, tzAt(0, 0, .74, tzPine), tzMushroom] },
  { id: "mountain", ground: ["#97d484", "#5db06a"], pic: tzAt(0, 32, .5, tzPeak(74, 128, "#8793b8", "#6d79a0")), picBg: "#cfeeff",
    far: (w, y) => tzAt(w * .2, y + 10, 1, tzPeak(170, 190, "#9aa6c9", "#8290b6")) + tzAt(w * .78, y + 10, 1, tzPeak(190, 200, "#8e9ac0", "#7682aa")) + tzAt(w * .5, y + 10, 1, tzPeak(150, 160, "#a9b4d4", "#909dc2")) + `<path d="M0 ${y - 4}Q${w * .25} ${y - 34} ${w * .5} ${y - 6}T${w} ${y - 10}V${y + 30}H0Z" fill="#a5dc90"/>` + [.04, .11, .36, .9, .97].map((f, i) => tzAt(w * f, y + 14 + i % 2 * 6, .7, tzPine)).join("") + tzAt(w * .62, y + 18, .9, tzGoat) + tzAt(w * .72, y + 24, .66, tzGoat),
    near: [tzPebble, tzFlower("#8f6fe0"), tzAt(0, 0, .7, tzPine), tzFlower("#fff")] },
  { id: "town", ground: ["#a6dc82", "#6dbd5c"], pic: tzAt(2, 40, .46, tzStation), picBg: "#bfe6fb",
    far: (w, y) => hills(w, y, "#b5e08f", "#9fd67a") + tzAt(w * .08, y + 6, .95, tzHouse("#ffe7a8", "#3f9be8", "#d8433b")) + tzAt(w * .34, y + 8, .92, tzStation) + tzAt(w * .82, y + 6, .95, tzHouse("#ffd3e0", "#8f6fe0", "#3f9be8")) + tzAt(w * .95, y + 6, .8, tzHouse("#d8f0c8", "#ee8420", "#7a52c7")) + `<path d="M0 ${y + 24}H${w}" stroke="${TZ_INK}" stroke-width="40"/><path d="M0 ${y + 24}H${w}" stroke="#7b8296" stroke-width="33"/><path d="M0 ${y + 24}H${w}" stroke="#ffe27a" stroke-width="4" stroke-dasharray="26 22"/>` + tzAt(w * .62, y + 30, 1, tzRig("fire", 168)),
    near: [tzFlower("#f2685f"), g1Tree(0, 0, .6, ""), tzTulip("#ffd21f"), tzPebble] }
];
/* Neighbouring shelves start in different places, and the first-grade shelves in the orchard. */
const placeFor = (gr, k, z) => TRAIL_PLACES[((gr.g1 ? 3 : 0) + Math.max(0, areasIn(gr).findIndex(a => a.k === k)) * 4 + z) % TRAIL_PLACES.length];

/* the sky, skyline and ground of a place; whoever calls it adds the rest and closes the svg */
const placeBack = (place, W, H, sky) => `<svg class="tzscene" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true"><defs><linearGradient id="tzs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fc6f2"/><stop offset="1" stop-color="#e3f5ff"/></linearGradient><linearGradient id="tzg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${place.ground[0]}"/><stop offset="1" stop-color="${place.ground[1]}"/></linearGradient></defs>
  <rect width="${W}" height="${sky + 20}" fill="url(#tzs)"/>${g1Cloud(W * .24, sky - 84, .8)}${g1Cloud(W * .58, sky - 100, .7)}${g1Cloud(W * .9, sky - 78, .8)}<rect y="${sky}" width="${W}" height="${H - sky}" fill="url(#tzg)"/>${place.far(W, sky)}`;
const placePic = P => `<svg viewBox="-50 -50 100 100" aria-hidden="true"><circle r="50" fill="${P.picBg}"/><path d="M-50 26Q0 14 50 26V50H-50Z" fill="${P.ground[0]}"/>${P.pic}</svg>`;
/* The picture-book pages of the 2–4 room stand in front of the same places. */
function paintBook(r, place) {
  const box = r.querySelector(".bkscene"), main = r.querySelector(".bkmain"), W0 = r.clientWidth, H0 = r.clientHeight;
  if (!box || !W0) return;
  const s = Math.max(.62, Math.min(1.7, W0 / 980)), W = W0 / s, H = H0 / s, sky = (main.offsetTop + parseFloat(getComputedStyle(main).paddingTop)) / s - 14, n = place.near;
  const bits = [[46, sky + 104], [W - 46, sky + 112], [40, H - 26], [W - 44, H - 22]].map(([x, y], i) => tzAt(x, y, .8, n[i % n.length])).join("") + range(0, 13).map(i => tzAt((i * 137 + 60) % W, sky + 50 + (i * 83) % Math.max(60, H - sky - 60), 1, tzTuft(place.tuft))).join("");
  box.innerHTML = placeBack(place, W, H, sky) + bits + "</svg>";
  box.firstChild.style.zoom = s;
}

/* Cut a shelf into stretches of nearly equal length, never more than eight. */
function trailParts(acts) {
  /* a shelf of maps: one page for each map */
  const of = a => (a.act || a).part; if (acts.length > 8 && acts.every(of)) { const o = []; acts.forEach(a => { const l = o[o.length - 1]; if (l && of(l[0]) === of(a)) l.push(a); else o.push([a]); }); return o; }
  const n = Math.ceil(acts.length / 8), out = [];
  for (let i = 0, at = 0; i < n; i++) { const len = Math.floor(acts.length / n) + (i < acts.length % n ? 1 : 0); out.push(acts.slice(at, at + len)); at += len; }
  return out;
}

/* Where the stones go. Wide screens: down one column, up the next, always moving right.
   Tall screens: across and back, always moving down. */
function trailSpots(n, W, H, top, tall, arrows) {
  const pts = [];
  if (tall) {
    const rows = Math.ceil(n / 2), y0 = top + 88, y1 = H - (arrows ? 288 : 175), gap = rows > 1 ? Math.min(250, (y1 - y0) / (rows - 1)) : 0;
    range(0, n - 1).forEach(i => { const r = i >> 1, left = (i % 2 === 0) === (r % 2 === 0), alone = i === n - 1 && n % 2; pts.push([alone ? W * .5 : W * (left ? .27 : .73), y0 + r * gap + (left ? 0 : 14)]); });
  } else {
    const cols = Math.ceil(n / 2), x0 = arrows ? 206 : 150, gap = cols > 1 ? Math.min(270, (W - x0 * 2) / (cols - 1)) : 0, xs = (W - gap * (cols - 1)) / 2, y0 = top + 82, y1 = H - 158;
    range(0, n - 1).forEach(i => { const c = i >> 1, up = (i % 2 === 0) === (c % 2 === 0), alone = i === n - 1 && n % 2; pts.push([xs + c * gap, alone ? (y0 + y1) / 2 : (up ? y0 : y1) + (c % 2 ? 10 : -6)]); });
  }
  return pts;
}

function trail(gr, k, part) {
  const A = areaOf(k), acts = gr.acts.filter(x => x.act.area === k), parts = trailParts(acts), many = parts.length > 1;
  const undone = parts.findIndex(p => p.some(x => !isDone(x)));
  let z = part !== undefined ? part : Math.max(0, undone);
  const r = el("div", "tr tz" + (gr.g1 ? " g1" : "")), head = el("div", "bkhead"), map = el("div", "tzmap"), bar = el("div", "tzbar");
  head.append(btn("round", "⬅️", () => town(gr), "Back to town"), el("h1", "", `<span class="ic">${A.icon}</span><span class="tx">${A.title}</span>`), ...starChip());
  if (many) head.append(bar);
  r.style.setProperty("--c", A.color);
  r.append(map, head);
  screen(r, gr.color, false);

  const go = to => { if (to < 0 || to >= parts.length || to === z) return; sfx.soft(); z = to; draw(); };
  function draw() {
    const W0 = r.clientWidth, H0 = r.clientHeight, tall = W0 < H0 * .86, list = parts[z], n = list.length, place = placeFor(gr, k, z);
    bar.replaceChildren(...(many ? parts.map((p, i) => {
      const P = placeFor(gr, k, i), all = p.every(isDone);
      const b = btn("tzpic" + (i === z ? " on" : "") + (all ? " done" : ""), placePic(P), () => go(i), `Part ${i + 1}: ${P.id}${all ? ", finished" : ""}`);
      if (i === z) b.setAttribute("aria-current", "true");
      return b;
    }) : []));
    const headH = head.offsetHeight, rows = Math.ceil(n / 2);
    const s = tall ? Math.min(W0 / 600, (H0 - headH) / (rows * 232 + (many ? 262 : 155))) : Math.min(1.6, W0 / 980, (H0 - headH) / 590);
    const W = W0 / s, H = H0 / s, sky = headH / s + (tall ? 84 : 104), top = sky + (tall ? 36 : 32), pts = trailSpots(n, W, H, top, tall, many);
    /* the path runs in from the last place and out to the next one */
    const way = [...(z > 0 ? [tall ? [-60, pts[0][1] - 10] : [-60, pts[0][1] + 60]] : []), ...pts, ...(z < parts.length - 1 ? [tall ? [W * .84, H + 60] : [W + 60, H * .62]] : [])];
    let d = "";
    way.forEach(([x, y], i) => {
      if (!i) return d = `M${x} ${y}`;
      const [px, py] = way[i - 1], dx = x - px, dy = y - py;
      d += Math.abs(dy) > Math.abs(dx) ? `C${px + (tall ? 0 : 26)} ${py + dy * .5} ${x - (tall ? 0 : 26)} ${y - dy * .5} ${x} ${y}` : `C${px + dx * .5} ${py + 26} ${x - dx * .5} ${y + 26} ${x} ${y}`;
    });
    const offPath = (x, y) => way.every(([bx, by], i) => {
      if (!i) return true;
      const [ax, ay] = way[i - 1], t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)));
      return Math.hypot(ax + t * (bx - ax) - x, ay + t * (by - ay) - y) > 74;
    });
    /* ground things go only where there is no stone, name or arrow */
    const free = [], busy = pts.map(([x, y]) => [x, y + 30, 128]);
    if (many) busy.push(...(tall ? [[70, H - 70, 100], [W - 70, H - 70, 100]] : [[60, H * .6, 110], [W - 60, H * .6, 110]]));
    for (let y = top + 60, j = 0; y < H + 10; y += 74, j++) for (let x = 24 + (j % 2) * 44; x < W; x += 88) if (busy.every(([a, b, q]) => Math.hypot(a - x, b - y) > q) && pts.every(([a, b]) => Math.abs(a - x) > (tall ? 160 : 118) || y < b || y > b + 215) && offPath(x, y - 14)) free.push([x, y]);
    const stuff = free.map(([x, y], i) => i % 3 === 0 ? tzAt(x, y, .78, place.near[(i / 3) % place.near.length]) : i % 3 === 1 ? tzAt(x, y, 1, tzTuft(place.tuft)) : "").join("");
    const scene = placeBack(place, W, H, sky) + `
      <path d="${d}" fill="none" stroke="${TZ_INK}" stroke-opacity=".28" stroke-width="66" stroke-linecap="round" transform="translate(0 6)"/><path d="${d}" fill="none" stroke="#c9a465" stroke-width="60" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#f8e7bd" stroke-width="48" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-dasharray="1 32"/>${stuff}</svg>`;
    const inner = el("div", "trin" + (tall ? " tall" : ""), scene);
    inner.style.cssText = `width:${W}px;height:${H}px;zoom:${s}`;
    const now = list.findIndex(x => !isDone(x));
    list.forEach((x, i) => {
      const [px, py] = pts[i], at = acts.indexOf(x);
      const b = btn("trstone" + (isDone(x) ? " done" : "") + (i === now ? " now" : ""), `<span class="ic">${x.act.icon}</span><span class="nm">${x.act.name}${lvTag(x, gr)}</span>`,
        () => playActivity(x.act, { ...x.a, color: gr.color }, () => trail(gr, k, z)), x.act.name + (x.tag ? ", " + x.tag : ""));
      b.style.left = px + "px"; b.style.top = py + "px"; b.style.setProperty("--k", TRAIL_PAL[at % TRAIL_PAL.length]);
      inner.append(b);
      if (!at || acts[at - 1].lv !== x.lv) { const f = el("span", "trflag", gr.g1 ? ["🌸", "🍏", "🍎"][x.lv - 1] : String(x.lv)); f.style.left = px - 92 + "px"; f.style.top = py - 78 + "px"; f.setAttribute("aria-label", "Level " + x.lv); inner.append(f); }
      if (i === now) { const p = el("img", "trpup"); p.src = SPROUT; p.alt = ""; p.style.left = px + (!tall ? 104 : px > W * .6 ? -122 : 122) + "px"; p.style.top = py + 74 + "px"; inner.append(p); }
    });
    if (many) {
      const L = btn("tzgo l", "◀", () => go(z - 1), "Place before"), R = btn("tzgo r" + (now < 0 ? " ready" : ""), "▶", () => go(z + 1), "Next place");
      if (z > 0) inner.append(L);
      if (z < parts.length - 1) inner.append(R);
    }
    map.replaceChildren(inner);
  }
  /* a sideways swipe does the same as the arrows */
  let sx = null, sy = 0;
  map.addEventListener("pointerdown", e => { sx = e.clientX; sy = e.clientY; });
  map.addEventListener("pointerup", e => { if (sx === null) return; const dx = e.clientX - sx, dy = e.clientY - sy; sx = null; if (Math.abs(dx) > 90 && Math.abs(dx) > Math.abs(dy) * 1.5) go(z + (dx < 0 ? 1 : -1)); });
  map.addEventListener("pointercancel", () => { sx = null; });
  const onSize = () => r.isConnected ? draw() : removeEventListener("resize", onSize);
  draw();
  addEventListener("resize", onSize);
}

/* everything is loaded: open the front door */
home();

/* Keep the app up to date by itself. When it opens, or is picked up again, look for a newer
   version and load it, but only from the home screen, never in the middle of a game. */
if (VOX_V) {
  let looked = 0, newer = "";
  const swap = () => {
    if (!newer || !document.querySelector("#app .hm") || document.querySelector(".veil")) return;
    /* once per version, so a slow network can never make it reload over and over */
    try { if (sessionStorage.getItem("sprout-ver") === newer) return; sessionStorage.setItem("sprout-ver", newer); } catch (e) { return; }
    location.reload();
  };
  const look = () => {
    if (document.hidden) return;
    if (Date.now() - looked < 60000) return swap();
    looked = Date.now();
    fetch(location.pathname, { cache: "reload" }).then(r => r.ok ? r.text() : "").then(t => {
      const v = (/core\.js\?v=(\w+)/.exec(t) || [])[1];
      if (v && +v > +VOX_V) { newer = v; swap(); }
    }).catch(() => { looked = 0; });
  };
  look();
  document.addEventListener("visibilitychange", look);
  addEventListener("pageshow", look);
  setInterval(look, 5 * 60000);
  new MutationObserver(swap).observe(document.getElementById("app"), { childList: true });
}
