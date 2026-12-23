const cfg = WEDDING_CONFIG;
const $ = (id) => document.getElementById(id);
const setText = (id, text) => { $(id).textContent = text || ""; };

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

/* ---------- Fonts ---------- */
document.documentElement.dataset.fonts = cfg.fonts || "royal";
const fontVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/* ---------- Theme ---------- */
const root = document.documentElement.style;
root.setProperty("--bg", cfg.theme.background);
root.setProperty("--paper", cfg.theme.paper);
root.setProperty("--ink", cfg.theme.ink);
root.setProperty("--muted", cfg.theme.muted);
root.setProperty("--accent", cfg.theme.accent);
root.setProperty("--gold", cfg.theme.gold);
root.setProperty("--red", cfg.theme.button);

/* ---------- Text content ---------- */
const { partner1, partner2 } = cfg.couple;
// Monogram logo (see monogram.js) on the cover and in the thank-you section
["crestLetters", "crestLetters2"].forEach(id => {
  const crest = $(id).parentElement;
  crest.classList.add("crest-logo");
  if (cfg.monogramImage) {
    const logo = el("img");
    logo.src = cfg.monogramImage;
    logo.alt = `${partner1[0]} & ${partner2[0]} monogram`;
    crest.replaceChildren(logo);
    return;
  }
  const [ma, mb] = cfg.monogramLetters || [partner1[0], partner2[0]];
  crest.innerHTML = monogramSVG({ a: ma, b: mb, variant: cfg.monogram });
});

setText("coverEyebrow", cfg.cover.eyebrow);
setText("coverName1", partner1.split(" ")[0]);   // cover shows first names only
setText("coverName2", partner2.split(" ")[0]);
setText("coverBlessing", cfg.cover.blessing);
$("coverBlessing").hidden = !cfg.cover.blessing;
/* ---------- Cover artwork ----------
   A painted-style garden scene drawn in code (sky, hanging leaves, hills,
   flower bed, doves) so no image is needed. Put your own painting in
   PHOTOS.coverBackground to replace it. */
const NS = "http://www.w3.org/2000/svg";
let seed = 11;
const rnd = () => {           // small seeded random: scene looks the same every load
  seed = (seed + 0x6D2B79F5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const pick = (list) => list[Math.floor(rnd() * list.length)];
const node = (parent, tag, attrs = {}) => {
  const n = document.createElementNS(NS, tag);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  parent.appendChild(n);
  return n;
};

function buildCoverArt() {
  const art = $("coverArt");
  if (PHOTOS.coverBackground) {
    art.style.backgroundImage = `url("${PHOTOS.coverBackground}")`;
    art.classList.add("has-photo");
    return;
  }
  const builders = { royal: buildRoyalArt, garden: buildGardenArt, rajasthani: buildRajasthaniArt };
  const theme = builders[cfg.cover.theme] ? cfg.cover.theme : "royal";
  $("cover").classList.add(`theme-${theme}`);
  builders[theme](art);
  if (theme !== "royal") addDoves(art);
}

/* ---------- Royal ivory & gold cover ----------
   Ivory paper, a fine double gold frame with corner flourishes,
   gold-foil names with a slow shine, and drifting gold dust. */
function buildRoyalArt(art) {
  const corner = `<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" aria-hidden="true">
    <path d="M14 80 V28 A14 14 0 0 1 28 14 H80" stroke-width="1"/>
    <path d="M20 46 C20 30 30 20 46 20" stroke-width=".8" stroke-dasharray="1.5 3" stroke-linecap="round"/>
    <path d="M14 58 C22 52 22 44 14 38 C6 44 6 52 14 58 Z M58 14 C52 22 44 22 38 14 C44 6 52 6 58 14 Z" stroke-width=".9"/>
    <path d="M8 1 L15 8 L8 15 L1 8 Z" fill="currentColor" stroke="none"/>
    <circle cx="28" cy="28" r="2.2" fill="currentColor" stroke="none"/>
  </svg>`;
  const flourish = `<svg viewBox="0 0 200 40" fill="none" stroke="currentColor" aria-hidden="true">
    <path d="M62 20 C72 20 76 11 84 11 C90 11 92 18 88 21 C85 23 82 20 84 18" stroke-width="1"/>
    <path d="M138 20 C128 20 124 11 116 11 C110 11 108 18 112 21 C115 23 118 20 116 18" stroke-width="1"/>
    <path d="M100 4 L110 20 L100 36 L90 20 Z" fill="#f6eedb" stroke-width="1"/>
    <path d="M100 13 L104.5 20 L100 27 L95.5 20 Z" fill="currentColor" stroke="none"/>
    <circle cx="56" cy="20" r="1.6" fill="currentColor" stroke="none"/><circle cx="144" cy="20" r="1.6" fill="currentColor" stroke="none"/>
  </svg>`;
  const frame = el("div", "royal-frame");
  ["tl", "tr", "bl", "br"].forEach(pos => {
    const c = el("div", `royal-corner ${pos}`);
    c.innerHTML = corner;
    frame.appendChild(c);
  });
  ["top", "bottom"].forEach(pos => {
    const o = el("div", `royal-flourish ${pos}`);
    o.innerHTML = flourish;
    frame.appendChild(o);
  });
  art.appendChild(frame);

  for (let i = 0; i < 34; i++) {
    const d = el("span", "dust");
    d.style.left = `${6 + rnd() * 88}%`;
    d.style.top = `${10 + rnd() * 85}%`;
    d.style.setProperty("--s", `${2 + rnd() * 3.5}px`);
    d.style.setProperty("--t", `${7 + rnd() * 6}s`);
    d.style.setProperty("--d", `${-rnd() * 12}s`);
    art.appendChild(d);
  }
}

function buildGardenArt(art) {
  const GREENS = ["#8ea66f", "#a2b784", "#7b9460", "#b7c698", "#93ab78"];
  const PINKS = ["#f1a7a7", "#f7c6bf", "#fbdcd3", "#e98f95", "#fff2ec", "#f4b9b3"];
  const W = 430, H = 860;

  const svg = node(art, "svg", { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: "xMidYMid slice", "aria-hidden": "true" });
  const defs = node(svg, "defs");
  const soft = node(defs, "filter", { id: "soft", x: "-10%", y: "-10%", width: "120%", height: "120%" });
  node(soft, "feGaussianBlur", { stdDeviation: "1.1" });
  const haze = node(defs, "filter", { id: "haze", x: "-10%", y: "-30%", width: "120%", height: "160%" });
  node(haze, "feGaussianBlur", { stdDeviation: "7" });
  const mist = node(defs, "linearGradient", { id: "mist", x1: "0", y1: "0", x2: "0", y2: "1" });
  node(mist, "stop", { offset: "0", "stop-color": "#fdf1ea", "stop-opacity": "0" });
  node(mist, "stop", { offset: "1", "stop-color": "#fdf1ea", "stop-opacity": ".92" });

  // soft clouds
  const clouds = node(svg, "g", { filter: "url(#haze)", fill: "#fff", opacity: ".55" });
  [[90, 150, 70, 16], [320, 120, 80, 18], [230, 250, 100, 20], [60, 330, 60, 12]].forEach(([x, y, rx, ry]) =>
    node(clouds, "ellipse", { cx: x, cy: y, rx, ry }));

  // distant hills
  const hills = node(svg, "g", { filter: "url(#haze)" });
  [["#c9bfdc", 640, .7], ["#d9c7d6", 668, .75], ["#c8d5c0", 700, .7]].forEach(([c, y, o]) =>
    node(hills, "path", { fill: c, opacity: o, d: `M-20 ${y} C 70 ${y - 46}, 150 ${y - 8}, 230 ${y - 38} S 390 ${y - 52}, 450 ${y - 14} L450 ${H} L-20 ${H}Z` }));

  // flower bed along the bottom
  const bed = node(svg, "g", { filter: "url(#soft)" });
  for (let i = 0; i < 150; i++) {                       // leaves first
    const x = rnd() * W, y = 690 + rnd() * 190;
    node(bed, "ellipse", {
      cx: x, cy: y, rx: 5 + rnd() * 4, ry: 13 + rnd() * 9, fill: pick(GREENS),
      opacity: .85, transform: `rotate(${-70 + rnd() * 140} ${x} ${y})`
    });
  }
  for (let i = 0; i < 40; i++) {                        // tall white/pink spikes (lupins)
    const x = rnd() * W, base = 700 + rnd() * 110, tall = 5 + Math.floor(rnd() * 5);
    for (let k = 0; k < tall; k++)
      node(bed, "circle", { cx: x + (rnd() - .5) * 4, cy: base - k * 9, r: Math.max(2.5, 7 - k * .7), fill: pick(["#fff7f2", "#fbdcd3", "#e9c9e0", "#f7c6bf"]), opacity: .92 });
  }
  const blooms = [];
  for (let i = 0; i < 230; i++) blooms.push({ x: rnd() * W, y: 700 + Math.pow(rnd(), .75) * 170, c: pick(PINKS) });
  blooms.sort((a, b) => a.y - b.y).forEach(({ x, y, c }) => {   // back to front
    const r = 6 + ((y - 700) / 170) * 15 * (.6 + rnd() * .6);
    node(bed, "circle", { cx: x, cy: y, r, fill: c, opacity: .9 });
    node(bed, "circle", { cx: x, cy: y, r: r * .42, fill: "#e98f95", opacity: .45 });
  });
  node(svg, "rect", { x: 0, y: 700, width: W, height: H - 700, fill: "url(#mist)" });

  // hanging garland vines in both top corners
  const vine = (x0, len, side, delay) => {
    const g = node(svg, "g", { class: "vine", style: `transform-origin:${x0}px 0; animation-delay:${delay}s; --r:${side * 1.8}deg` });
    const steps = Math.floor(len / 15);
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      pts.push([x0 + Math.sin(t * 3.4 + x0) * 9 + t * 14 * side, t * len]);
    }
    node(g, "path", { d: "M" + pts.map(p => p.join(" ")).join(" L"), fill: "none", stroke: "#85996a", "stroke-width": 1.4, opacity: .8 });
    pts.forEach(([x, y], i) => {
      if (i === 0) return;
      const size = 1 - (i / steps) * .35;
      [-1, 1].forEach(s => node(g, "ellipse", {
        cx: x + s * 6, cy: y, rx: 5 * size, ry: 12.5 * size, fill: pick(GREENS), opacity: .93,
        transform: `rotate(${s * (35 + rnd() * 25)} ${x} ${y})`
      }));
      if (i % 5 === 0) node(g, "circle", { cx: x, cy: y + 2, r: 3.2, fill: pick(PINKS), opacity: .95 });
    });
    node(g, "circle", { cx: x0, cy: 6, r: 11, fill: pick(PINKS), opacity: .9 });
    node(g, "circle", { cx: x0 + 7, cy: 12, r: 7, fill: pick(PINKS), opacity: .9 });
    node(g, "circle", { cx: x0 - 6, cy: 13, r: 6, fill: "#fff2ec", opacity: .95 });
  };
  [[6, 250], [34, 170], [62, 220], [92, 130], [124, 175], [152, 70]].forEach(([x, l], i) => vine(x, l, 1, -i * .8));
  [[W - 8, 190], [W - 36, 255], [W - 64, 150], [W - 94, 215], [W - 126, 100], [W - 154, 140]].forEach(([x, l], i) => vine(x, l, -1, -i * .9));

  // big leaves / ferns in the lower corners
  const frond = (x, y, angle, len, flip) => {
    const g = node(svg, "g", { class: "frond", style: `transform-origin:${x}px ${y}px; --r:${flip * 2}deg` });
    const rad = angle * Math.PI / 180, dx = Math.cos(rad), dy = Math.sin(rad);
    node(g, "path", { d: `M${x} ${y} L${x + dx * len} ${y + dy * len}`, stroke: "#7f9564", "stroke-width": 2, fill: "none" });
    for (let i = 1; i < 15; i++) {
      const t = i / 15, px = x + dx * len * t, py = y + dy * len * t, sz = 1 - t * .55;
      [-1, 1].forEach(s => node(g, "ellipse", {
        cx: px - dy * s * 8 * sz, cy: py + dx * s * 8 * sz, rx: 3.2 * sz, ry: 12 * sz, fill: pick(GREENS), opacity: .95,
        transform: `rotate(${angle + 90 + s * -35} ${px - dy * s * 8 * sz} ${py + dx * s * 8 * sz})`
      }));
    }
  };
  frond(-4, 760, -62, 150, 1); frond(-4, 790, -32, 130, 1); frond(6, 700, -80, 100, 1);
  frond(W + 4, 745, -118, 150, -1); frond(W + 4, 790, -148, 130, -1); frond(W - 6, 690, -100, 95, -1);

}

function addDoves(art) {
  const doveSVG = `<svg viewBox="0 0 60 40" aria-hidden="true">
    <path d="M3 22 L12 23 L4 30Z" fill="#fff"/>
    <path d="M10 24 C18 17 32 16 44 20 C50 22 54 20 58 15 C57 25 48 31 36 31 C26 32 16 31 10 24Z" fill="#fff"/>
    <circle cx="51" cy="18" r="4.4" fill="#fff"/><path d="M54.5 18 L59 19 L54.5 20Z" fill="#f2b8a8"/>
    <path class="wing" d="M26 22 C26 7 38 -1 53 2 C45 8 39 14 35 24Z" fill="#fff" stroke="#e6edf5" stroke-width=".8"/>
  </svg>`;
  ["d1", "d2"].forEach(cls => {
    const d = document.createElement("div");
    d.className = `dove ${cls}`;
    d.innerHTML = doveSVG;
    art.appendChild(d);
  });
}

/* ---------- Rajasthani cover ----------
   Dusk sky, palace (haveli) skyline with lit windows, a marigold toran across
   the top and a scalloped mehrab arch holding the names. All drawn in code. */
function buildRajasthaniArt(art) {
  const W = 430, H = 860;
  const MAROON = "#5a1327", MAROON2 = "#7b2037", HAZE = "#a63c55", GOLD = "#e0b04f";
  const MARIGOLDS = ["#ff9f1c", "#ffb703", "#f77f00", "#ffc233", "#ff8a1f"];
  const LEAVES = ["#4f7d3a", "#62934a", "#3e6a30"];

  /* ----- palace skyline, anchored to the bottom ----- */
  const scene = node(art, "svg", { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: "xMidYMax slice", "aria-hidden": "true" });
  const defs = node(scene, "defs");
  const sun = node(defs, "radialGradient", { id: "sun", cx: ".5", cy: ".5", r: ".5" });
  node(sun, "stop", { offset: "0", "stop-color": "#fff0b8", "stop-opacity": ".95" });
  node(sun, "stop", { offset: ".45", "stop-color": "#ffc46b", "stop-opacity": ".45" });
  node(sun, "stop", { offset: "1", "stop-color": "#ff9a5a", "stop-opacity": "0" });
  const blur = node(defs, "filter", { id: "rhaze", x: "-20%", y: "-50%", width: "140%", height: "200%" });
  node(blur, "feGaussianBlur", { stdDeviation: "6" });

  node(scene, "circle", { cx: 215, cy: 700, r: 260, fill: "url(#sun)" });
  const streaks = node(scene, "g", { filter: "url(#rhaze)", fill: "#ffd9b0", opacity: ".35" });
  [[80, 470, 90, 8], [350, 430, 100, 9], [200, 560, 130, 7]].forEach(([x, y, rx, ry]) => node(streaks, "ellipse", { cx: x, cy: y, rx, ry }));

  const dome = (g, cx, base, w, h, fill) => {
    node(g, "path", { fill, d: `M${cx - w} ${base} C ${cx - w} ${base - h * 1.25}, ${cx + w} ${base - h * 1.25}, ${cx + w} ${base} Z` });
    node(g, "rect", { x: cx - 1.2, y: base - h * .94 - 9, width: 2.4, height: 10, fill });
    node(g, "circle", { cx, cy: base - h * .94 - 10, r: 2.6, fill });
  };
  const chhatri = (g, cx, base, w, h, fill) => {          // small pillared pavilion with a dome
    const ph = h * .5;
    node(g, "rect", { x: cx - w - 2, y: base - 4, width: 2 * w + 4, height: 4, fill });
    for (let i = 0; i < 4; i++) node(g, "rect", { x: cx - w + (i * (2 * w - 3)) / 3, y: base - 4 - ph, width: 3, height: ph, fill });
    node(g, "rect", { x: cx - w - 2, y: base - 7 - ph, width: 2 * w + 4, height: 3, fill });
    dome(g, cx, base - 7 - ph, w + 1, h * .5, fill);
  };
  const crenels = (g, x0, x1, y, fill) => {
    for (let x = x0; x < x1; x += 14) node(g, "rect", { x, y: y - 7, width: 8, height: 7, fill });
  };
  const win = (g, x, y, i) => node(g, "path", {
    class: "win", style: `--d:${-(i % 5) * .6}s`, fill: "#ffc45a",
    d: `M${x} ${y + 14} V${y + 6} A5 5 0 0 1 ${x + 10} ${y + 6} V${y + 14} Z`
  });

  // farther buildings (lighter)
  const back = node(scene, "g", { fill: HAZE, opacity: ".9" });
  node(back, "rect", { x: -10, y: 705, width: 450, height: 160 });
  node(back, "rect", { x: 68, y: 585, width: 48, height: 165 }); dome(back, 92, 585, 26, 38, HAZE);
  node(back, "rect", { x: 314, y: 572, width: 48, height: 178 }); dome(back, 338, 572, 26, 40, HAZE);
  chhatri(back, 128, 640, 12, 30, HAZE); chhatri(back, 302, 640, 12, 30, HAZE);

  // front palace wall and corner towers
  const front = node(scene, "g", { fill: MAROON });
  node(front, "rect", { x: -10, y: 745, width: 450, height: 130 });
  crenels(front, -10, 440, 745, MAROON);
  node(front, "path", { d: "M-10 768 H440", fill: "none", stroke: GOLD, "stroke-width": 1.5, "stroke-dasharray": "2 6", "stroke-linecap": "round", opacity: .55 });
  node(front, "rect", { x: 6, y: 560, width: 56, height: 190 });
  node(front, "rect", { x: 2, y: 556, width: 64, height: 8 });
  chhatri(front, 34, 556, 18, 40, MAROON);
  node(front, "rect", { x: 368, y: 540, width: 56, height: 210 });
  node(front, "rect", { x: 364, y: 536, width: 64, height: 8 });
  chhatri(front, 396, 536, 18, 40, MAROON);
  [[18, 590], [18, 632], [380, 572], [380, 614]].forEach(([x, y], i) => win(scene, x, y, i));
  [[84, 610], [100, 640], [326, 600], [342, 630]].forEach(([x, y], i) => win(scene, x, y, i + 2));

  /* ----- stars and the marigold toran, anchored to the top ----- */
  const top = node(art, "svg", { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: "xMidYMin slice", "aria-hidden": "true" });
  for (let i = 0; i < 30; i++)
    node(top, "circle", { class: "star", cx: rnd() * W, cy: 90 + rnd() * 250, r: .7 + rnd() * 1.1, fill: "#fff6dc", style: `--d:${-rnd() * 4}s` });

  const swags = 5, step = (W + 20) / swags;
  const marigold = (g, x, y, size) => {
    const c = pick(MARIGOLDS);
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      node(g, "circle", { cx: x + Math.cos(a) * size * .62, cy: y + Math.sin(a) * size * .62, r: size * .5, fill: c });
    }
    node(g, "circle", { cx: x, cy: y, r: size * .62, fill: c });
    node(g, "circle", { cx: x, cy: y, r: size * .28, fill: "#d9560b", opacity: .55 });
  };
  const bell = (g, x, y) => {
    node(g, "path", { fill: GOLD, d: `M${x - 6} ${y + 10} Q${x - 6} ${y} ${x} ${y - 2} Q${x + 6} ${y} ${x + 6} ${y + 10} Z` });
    node(g, "circle", { cx: x, cy: y + 12, r: 2, fill: "#b9852a" });
  };
  for (let i = 0; i < swags; i++) {
    const x0 = -10 + i * step, x2 = x0 + step, x1 = (x0 + x2) / 2, y0 = 8, y1 = 62;
    node(top, "path", { d: `M${x0} ${y0} Q${x1} ${y1} ${x2} ${y0}`, fill: "none", stroke: "#8a5a1a", "stroke-width": 1.4 });
    for (let t = .03; t < 1; t += .058) {
      const px = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * x1 + t * t * x2;
      const py = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * y1 + t * t * y0;
      const dx = 2 * (1 - t) * (x1 - x0) + 2 * t * (x2 - x1), dy = 2 * (1 - t) * (y1 - y0) + 2 * t * (y0 - y1);
      const ang = Math.atan2(dy, dx) * 180 / Math.PI;
      node(top, "ellipse", { cx: px, cy: py + 7, rx: 3, ry: 8, fill: pick(LEAVES), transform: `rotate(${ang + 90 + (rnd() - .5) * 40} ${px} ${py + 7})` });
      marigold(top, px, py, 5.2 + rnd() * 1.6);
    }
  }
  for (let i = 1; i < swags; i++) {                       // hanging strands with brass bells
    const x = -10 + i * step, len = 40 + ((i * 17) % 26);
    const strand = node(top, "g", { class: "vine", style: `transform-origin:${x}px 8px; animation-delay:${-i * .9}s; --r:${i % 2 ? 2.2 : -2.2}deg` });
    node(strand, "path", { d: `M${x} 8 V${8 + len}`, stroke: "#8a5a1a", "stroke-width": 1.2 });
    for (let y = 16; y < len; y += 11) marigold(strand, x, y, 5 - (y / len) * 1.2);
    bell(strand, x, 8 + len + 2);
  }

  /* ----- the mehrab arch that holds the names ----- */
  const inner = document.querySelector(".cover-inner");
  const arch = document.createElementNS(NS, "svg");
  arch.setAttribute("class", "arch-svg");
  arch.setAttribute("viewBox", "0 0 340 510");
  arch.setAttribute("aria-hidden", "true");
  inner.prepend(arch);

  const outline = () => {                                  // pointed arch with scalloped (foiled) edge
    const R = 300, cx = 310, cy = 268, N = 9;
    const t1 = Math.acos((170 - cx) / R);
    const left = [];
    for (let i = 0; i <= N; i++) {
      const t = Math.PI + (t1 - Math.PI) * i / N;
      left.push([cx + R * Math.cos(t), cy - R * Math.sin(t)]);
    }
    const right = left.slice(0, -1).reverse().map(([x, y]) => [340 - x, y]);
    const pts = [...left, ...right];
    let d = `M10 510 L10 ${cy} `;
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
      const r = Math.hypot(x1 - x0, y1 - y0) * .53;
      d += `A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)} `;
    }
    return d + "L330 510 Z";
  };
  const shape = outline();
  const adefs = node(arch, "defs");
  const fill = node(adefs, "linearGradient", { id: "archFill", x1: "0", y1: "0", x2: "0", y2: "1" });
  node(fill, "stop", { offset: "0", "stop-color": "#fff9ea" });
  node(fill, "stop", { offset: "1", "stop-color": "#fde4b8" });
  const about = (s) => `translate(170 300) scale(${s}) translate(-170 -300)`;

  node(node(arch, "g", { transform: about(1.035) }), "path", { d: shape, fill: "none", stroke: GOLD, "stroke-width": 1, opacity: ".55" });
  node(arch, "path", { d: shape, fill: "url(#archFill)", stroke: GOLD, "stroke-width": 3.5, "stroke-linejoin": "round" });
  const ring = node(arch, "g", { transform: about(.925), fill: "none" });
  node(ring, "path", { d: shape, stroke: "#8e1f3a", "stroke-width": 1, opacity: ".5" });
  node(ring, "path", { d: shape, stroke: "#c9892f", "stroke-width": 2.2, "stroke-dasharray": "1.5 5", "stroke-linecap": "round" });

  const mandala = node(arch, "g", { fill: "none", stroke: GOLD, opacity: ".24" });
  for (let k = 0; k < 16; k++)
    node(mandala, "ellipse", { cx: 170, cy: 262, rx: 8, ry: 38, transform: `rotate(${k * 22.5} 170 300)` });
  [16, 52, 82].forEach(r => node(mandala, "circle", { cx: 170, cy: 300, r }));

  const base = node(arch, "g");
  node(base, "rect", { x: 10, y: 486, width: 320, height: 24, fill: MAROON2 });
  node(base, "path", { d: "M10 486 H330", stroke: GOLD, "stroke-width": 2 });
  node(base, "path", { d: "M18 498 H322", stroke: GOLD, "stroke-width": 2, "stroke-dasharray": "2 5", "stroke-linecap": "round" });

  const finial = node(arch, "g", { fill: GOLD });                // small kalash on the apex
  node(finial, "circle", { cx: 170, cy: -7, r: 5 });
  node(finial, "path", { d: "M170 -12 L166 -19 L174 -19 Z" });
  node(finial, "circle", { cx: 170, cy: -22, r: 2.2 });
}

buildCoverArt();

setText("inviteLine1", cfg.invite.line1);
setText("inviteLine2", cfg.invite.line2);
// First name in calligraphy, surname as small capitals underneath
const [first1, ...last1] = partner1.split(" ");
const [first2, ...last2] = partner2.split(" ");
setText("name1", first1);
setText("surname1", last1.join(" "));
setText("name2", first2);
setText("surname2", last2.join(" "));
// break before the "&" so each parent's full name stays on one line
setText("parents1", cfg.couple.partner1Parents.replace(" & ", "\n& "));
setText("parents2", cfg.couple.partner2Parents.replace(" & ", "\n& "));
setText("grandparents1", (cfg.couple.partner1Grandparents || "").replace(" & ", "\n& "));
setText("grandparents2", (cfg.couple.partner2Grandparents || "").replace(" & ", "\n& "));

setText("storyEyebrow", cfg.story.eyebrow);
setText("storyHeading", cfg.story.heading);
setText("storyText", cfg.story.text);
if (PHOTOS.proposal) $("proposalImg").src = PHOTOS.proposal;
else $("proposalImg").parentElement.hidden = true;

setText("galleryEyebrow", cfg.gallery.eyebrow);
setText("galleryHeading", cfg.gallery.heading);

setText("scratchEyebrow", cfg.scratch.eyebrow);
setText("scratchHeading", cfg.scratch.heading);
setText("scratchAfter", cfg.scratch.afterText);
setText("dateDay", cfg.wedding.day);
setText("dateMonth", cfg.wedding.month);
setText("dateYear", cfg.wedding.year);

setText("countdownEyebrow", cfg.countdown.eyebrow);
setText("countdownHeading", cfg.countdown.heading);

setText("familiesHeading", cfg.families.heading);
if (PHOTOS.families) $("familiesImg").src = PHOTOS.families;
else $("familiesImg").parentElement.hidden = true;

setText("rsvpHeading", cfg.rsvp.heading);
setText("rsvpText", cfg.rsvp.text);
setText("wishHeading", cfg.wishes.heading);
setText("wishText", cfg.wishes.text);
setText("thanksHeading", cfg.thankYou.heading);
setText("thanksText", cfg.thankYou.text);

/* ---------- Cover / open ---------- */
/* ---------- Palace gate ----------
   Carved ivory facade with an arch-shaped hole; two wooden doors sit behind it,
   so the facade shapes them. The doors swing inward on tap, then the view pushes
   through into the cover. */
function doorSVG(side) {
  const W = 163, H = 700, id = `door${side}`;
  const cols = 2, rows = 8, margin = 10, rail = 12;
  const pw = (W - margin * 2 - rail * (cols - 1)) / cols, ph = (H - margin * 2 - rail * (rows - 1)) / rows;
  let grain = "", panels = "", studs = "";
  for (let i = 0; i < 46; i++) {
    const x = rnd() * W, w1 = (rnd() - .5) * 7, w2 = (rnd() - .5) * 7;
    grain += `<path d="M${x.toFixed(1)} 0 C${(x + w1).toFixed(1)} 230 ${(x + w2).toFixed(1)} 470 ${x.toFixed(1)} ${H}" opacity="${(.1 + rnd() * .2).toFixed(2)}"/>`;
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = margin + c * (pw + rail), y = margin + r * (ph + rail);
      panels += `<rect x="${x}" y="${y}" width="${pw}" height="${ph}" fill="#8f3a0f"/>
        <path d="M${x} ${y + ph} V${y} H${x + pw}" fill="none" stroke="#5e2408" stroke-width="2"/>
        <path d="M${x} ${y + ph} H${x + pw} V${y}" fill="none" stroke="#efa35c" stroke-width="1.4"/>
        <rect x="${x + 7}" y="${y + 7}" width="${pw - 14}" height="${ph - 14}" fill="url(#${id}p)" stroke="#a8480f" stroke-width="1"/>
        <path d="M${x + pw / 2} ${y + ph / 2 - 15} L${x + pw / 2 + 11} ${y + ph / 2} L${x + pw / 2} ${y + ph / 2 + 15} L${x + pw / 2 - 11} ${y + ph / 2}Z" fill="#b9520f" stroke="#8f3a0f" stroke-width="1"/>
        <circle cx="${x + pw / 2}" cy="${y + ph / 2}" r="3.4" fill="url(#${id}b)" stroke="#6e4512" stroke-width=".5"/>`;
    }
    const y = margin + r * (ph + rail) - rail / 2;
    if (r) [margin / 2 + 1, W / 2, W - margin / 2 - 1].forEach(x => {
      studs += `<circle cx="${x}" cy="${y}" r="2.8" fill="url(#${id}b)" stroke="#6e4512" stroke-width=".6"/>`;
    });
  }
  const knocker = `<circle cx="121" cy="424" r="7" fill="url(#${id}b)" stroke="#6e4512"/>
    <circle cx="121" cy="436" r="11" fill="none" stroke="url(#${id}b)" stroke-width="3.4"/>
    <circle cx="121" cy="424" r="2.4" fill="#6e4512"/>`;
  // brass strap hinges on the outer edge
  const hinges = [130, 350, 570].map(y => `<path d="M0 ${y - 6} H58 C66 ${y - 6} 72 ${y} 78 ${y} C72 ${y} 66 ${y + 6} 58 ${y + 6} H0Z" fill="url(#${id}b)" stroke="#6e4512" stroke-width=".7"/><circle cx="14" cy="${y}" r="2" fill="#6e4512"/><circle cx="34" cy="${y}" r="2" fill="#6e4512"/><circle cx="54" cy="${y}" r="2" fill="#6e4512"/>`).join("");
  const flip = side === "right" ? `transform="translate(${W} 0) scale(-1 1)"` : "";
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="${id}w" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#bd4f17"/><stop offset=".5" stop-color="#df7428"/><stop offset="1" stop-color="#c2531a"/></linearGradient>
      <linearGradient id="${id}p" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#e57f31"/><stop offset="1" stop-color="#c8591b"/></linearGradient>
      <linearGradient id="${id}s" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#3a1404" stop-opacity=".28"/><stop offset=".35" stop-color="#3a1404" stop-opacity="0"/><stop offset="1" stop-color="#3a1404" stop-opacity=".22"/></linearGradient>
      <linearGradient id="${id}b" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#f6dc90"/><stop offset="1" stop-color="#a8762a"/></linearGradient>
    </defs>
    <g ${flip}>
      <rect width="${W}" height="${H}" fill="url(#${id}w)"/>
      ${panels}
      <g fill="none" stroke="#6e2a0a" stroke-width="1">${grain}</g>
      ${studs}${hinges}${knocker}
      <rect x="${W - 3}" width="3" height="${H}" fill="#7a3009"/>
      <rect width="${W}" height="${H}" fill="url(#${id}s)"/>
    </g>
  </svg>`;
}

function facadeSVG() {
  const hole = "M52 830 L52 540 L62 528 L62 508 L76 496 L76 476 L88 464 L88 318 C88 252 132 190 215 148 C298 190 342 252 342 318 L342 464 L354 476 L354 496 L368 508 L368 528 L378 540 L378 830 Z";
  const LINE = "#c7a56f", DEEP = "#a9844c";
  const rosette = (cx, cy) => {
    let p = "";
    for (let k = 0; k < 8; k++) p += `<ellipse cx="${cx}" cy="${cy - 15}" rx="5.5" ry="11" transform="rotate(${k * 45} ${cx} ${cy})"/>`;
    return `<g fill="#f7ecd6" stroke="${LINE}" stroke-width="1.2">${p}<circle cx="${cx}" cy="${cy}" r="6.5" fill="#e8d3ab"/></g>`;
  };
  const capital = (x) => `<g fill="#f6ead3" stroke="${LINE}" stroke-width="1.3">
      <rect x="${x}" y="452" width="36" height="9"/><rect x="${x + 3}" y="461" width="30" height="46"/>
      <rect x="${x + 8}" y="468" width="20" height="32" fill="#efdfc3"/><rect x="${x}" y="507" width="36" height="10"/>
      <path d="M${x + 6} 517 V800 M${x + 30} 517 V800" fill="none"/>
    </g>`;
  let toran = `<path d="M112 244 Q215 292 318 244" fill="none" stroke="#7a5a1a" stroke-width="1.4"/>`;
  for (let t = 0; t <= 1.001; t += .05) {
    const x = (1 - t) * (1 - t) * 112 + 2 * (1 - t) * t * 215 + t * t * 318, y = (1 - t) * (1 - t) * 244 + 2 * (1 - t) * t * 292 + t * t * 244;
    toran += `<ellipse cx="${x.toFixed(1)}" cy="${(y + 8).toFixed(1)}" rx="2.6" ry="7" fill="#4f7d3a"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6.4" fill="${Math.round(t * 20) % 2 ? "#ffb703" : "#f77f00"}"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.4" fill="#d9560b"/>`;
  }
  [[112, 244, 40], [160, 263, 30], [215, 268, 36], [270, 263, 30], [318, 244, 40]].forEach(([x, y, len]) => {
    toran += `<path d="M${x} ${y} V${y + len}" stroke="#7a5a1a" stroke-width="1"/>`;
    for (let d = 10; d <= len; d += 10) toran += `<circle cx="${x}" cy="${y + d}" r="4.2" fill="${d % 20 ? "#ffb703" : "#f77f00"}"/>`;
    toran += `<path d="M${x - 5} ${y + len + 10} Q${x - 5} ${y + len + 2} ${x} ${y + len + 1} Q${x + 5} ${y + len + 2} ${x + 5} ${y + len + 10}Z" fill="#e0b04f"/>`;
  });
  let band = "";
  for (let x = 30; x <= 400; x += 20) band += `<path d="M${x} 66 L${x + 6} 72 L${x} 78 L${x - 6} 72Z"/>`;
  return `<svg viewBox="0 0 430 860" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="gateStone" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbf3e2"/><stop offset=".55" stop-color="#f4e7cf"/><stop offset="1" stop-color="#ead8b8"/></linearGradient>
      <filter id="gateShade" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="7"/></filter>
    </defs>
    <path d="${hole}" fill="none" stroke="#2f1204" stroke-width="20" opacity=".55" filter="url(#gateShade)"/>
    <path d="M0 0H430V860H0Z ${hole}" fill="url(#gateStone)" fill-rule="evenodd"/>
    <rect x="12" y="50" width="406" height="798" fill="none" stroke="${LINE}" stroke-width="1.4"/>
    <rect x="18" y="56" width="394" height="786" fill="none" stroke="${LINE}" stroke-width=".7" opacity=".7"/>
    <g fill="${LINE}" opacity=".75">${band}</g>
    <path d="M18 88 H412" stroke="${LINE}" stroke-width="1.2"/>
    <g transform="translate(215 540) scale(1.14 1.07) translate(-215 -540)"><path d="${hole}" fill="none" stroke="#d6bd92" stroke-width="1.6"/></g>
    ${rosette(62, 205)}${rosette(368, 205)}
    ${capital(14)}${capital(380)}
    <rect x="0" y="826" width="430" height="34" fill="#ecdcbf" stroke="${LINE}" stroke-width="1.2"/>
    <path d="${hole}" fill="none" stroke="${DEEP}" stroke-width="13"/>
    <path d="${hole}" fill="none" stroke="#fbf2e0" stroke-width="10"/>
    <path d="${hole}" fill="none" stroke="${LINE}" stroke-width="1.6"/>
    ${toran}
  </svg>`;
}

function setupGate() {
  const gate = $("gate");
  if (!cfg.gate) { gate.remove(); return; }
  document.body.classList.add("gate-closed", "locked");
  history.scrollRestoration = "manual";               // always start from the first screen
  const stage = el("div", "gate-stage");
  const doors = el("div", "gate-doors");
  ["left", "right"].forEach(side => {
    const door = el("div", `gate-door ${side}`);
    door.innerHTML = doorSVG(side);
    doors.appendChild(door);
  });
  const facade = el("div", "gate-facade");
  facade.innerHTML = facadeSVG();
  const plaque = el("div", "gate-plaque");
  plaque.append(
    el("p", "gate-names", `${partner1.split(" ")[0]} & ${partner2.split(" ")[0]}`),
    el("p", "gate-sub", cfg.gateSubtitle)
  );
  const tap = el("button", "gate-tap", cfg.gateButton);
  tap.type = "button";
  stage.append(el("div", "gate-glow"), doors, facade, plaque, tap);
  gate.appendChild(stage);
  gate.classList.add("ready");

  gate.addEventListener("click", () => {
    if (gate.classList.contains("opening")) return;
    gate.classList.add("opening");
    playMusic();
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTimeout(() => document.body.classList.remove("gate-closed"), still ? 0 : 1000);  // cover content starts as the doors clear
    setTimeout(() => {
      gate.hidden = true;
      document.body.classList.remove("locked");
      window.scrollTo(0, 0);
      document.dispatchEvent(new Event("inviteopen"));
    }, still ? 0 : 2500);
  });
}
setupGate();


/* ---------- Auto scroll + blinking "scroll down" hint ---------- */
// The page glides down by itself so guests don't miss anything. Any touch, wheel or key
// pauses it; it carries on after a few quiet seconds and stops at the end of the page.
(function setupAutoScroll() {
  const opts = Object.assign({ enabled: true, speed: 40, resumeAfter: 5 }, cfg.autoScroll);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (new URLSearchParams(location.search).has("video")) return;   // ?video → clean recording, no auto scroll / hint

  const hint = el("button", "scroll-hint");
  hint.type = "button";
  hint.setAttribute("aria-label", "Scroll down");
  hint.innerHTML = `<span class="scroll-hint-text">Scroll</span>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l6 6 6-6M6 12l6 6 6-6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  hint.hidden = true;
  document.body.appendChild(hint);

  let running = false, pos = 0, last = 0, resumeTimer = 0;
  const atBottom = () => window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
  const typing = () => /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "");
  const refreshHint = () => { hint.hidden = document.body.classList.contains("locked") || atBottom(); };

  function frame(t) {
    if (!running) return;
    const dt = Math.min((t - last) / 1000, 0.25);   // cap so a stalled frame never jumps far
    last = t;
    if (atBottom()) { running = false; refreshHint(); return; }
    if (!typing() && !document.hidden) {
      pos += opts.speed * dt;
      window.scrollTo({ top: pos, behavior: "instant" });
    }
    requestAnimationFrame(frame);
  }
  function start() {
    if (!opts.enabled || still || running || atBottom()) return;
    running = true;
    pos = window.scrollY;
    last = performance.now();
    requestAnimationFrame(frame);
  }
  function pause() {
    running = false;
    clearTimeout(resumeTimer);
    resumeTimer = setTimeout(start, opts.resumeAfter * 1000);
  }

  ["touchstart", "wheel", "mousedown", "keydown"].forEach(type =>
    window.addEventListener(type, e => { if (!(e.target instanceof Node && hint.contains(e.target))) pause(); }, { passive: true }));
  window.addEventListener("scroll", refreshHint, { passive: true });
  window.addEventListener("resize", refreshHint);

  hint.addEventListener("click", () => {
    clearTimeout(resumeTimer);
    running = false;
    window.scrollBy({ top: window.innerHeight * 0.8, behavior: "smooth" });
    resumeTimer = setTimeout(start, 900);   // keep gliding once the jump finishes
  });

  function begin() { refreshHint(); setTimeout(start, 2500); }   // let the first screen be seen first
  if (cfg.gate) document.addEventListener("inviteopen", begin, { once: true });
  else if (document.readyState === "complete") begin();
  else window.addEventListener("load", begin, { once: true });
})();


/* ---------- Gallery carousel ---------- */
const carousel = $("carousel");
const dots = $("dots");
PHOTOS.gallery.filter(Boolean).forEach((src, i) => {
  const slide = el("div", "slide");
  const img = el("img");
  img.src = src;
  img.alt = `Memory ${i + 1}`;
  img.loading = "lazy";
  slide.appendChild(img);
  carousel.appendChild(slide);
  const dot = el("button", "dot");
  dot.setAttribute("aria-label", `Photo ${i + 1}`);
  dot.addEventListener("click", () => slide.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" }));
  dots.appendChild(dot);
});
if (!carousel.children.length) $("gallerySection").hidden = true;

function updateCarousel() {
  const center = carousel.scrollLeft + carousel.clientWidth / 2;
  let best = 0, bestDist = Infinity;
  [...carousel.children].forEach((slide, i) => {
    const d = Math.abs(slide.offsetLeft + slide.offsetWidth / 2 - center);
    if (d < bestDist) { bestDist = d; best = i; }
  });
  [...carousel.children].forEach((s, i) => s.classList.toggle("active", i === best));
  [...dots.children].forEach((d, i) => d.classList.toggle("active", i === best));
}
carousel.addEventListener("scroll", () => requestAnimationFrame(updateCarousel), { passive: true });

// gentle auto-advance; pauses while the guest is touching the carousel
let carouselPaused = false;
["pointerdown", "touchstart"].forEach(t => carousel.addEventListener(t, () => { carouselPaused = true; }, { passive: true }));
["pointerup", "touchend", "pointercancel"].forEach(t => carousel.addEventListener(t, () => { setTimeout(() => { carouselPaused = false; }, 2500); }, { passive: true }));
setInterval(() => {
  const slides = [...carousel.children];
  if (carouselPaused || slides.length < 2 || document.hidden) return;
  const r = carousel.getBoundingClientRect();
  if (r.bottom < 0 || r.top > innerHeight) return; // only while on screen
  const i = slides.findIndex(s => s.classList.contains("active"));
  const next = slides[(i + 1) % slides.length];
  carousel.scrollTo({ left: next.offsetLeft - (carousel.clientWidth - next.offsetWidth) / 2, behavior: "smooth" });
}, 3200);

/* ---------- Falling petals ---------- */
const petals = $("petals");
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  for (let i = 0; i < 14; i++) {
    const kind = { royal: "petal gold", rajasthani: i % 2 ? "petal marigold" : "petal" }[cfg.cover.theme] || "petal";
    const p = el("span", kind);
    p.style.left = `${Math.random() * 100}%`;
    p.style.setProperty("--d", `${10 + Math.random() * 8}s`);
    p.style.setProperty("--delay", `${-Math.random() * 14}s`);
    p.style.setProperty("--sway", `${30 + Math.random() * 50}px`);
    p.style.transform = `scale(${.7 + Math.random() * .8})`;
    petals.appendChild(p);
  }
}
window.addEventListener("load", updateCarousel);
updateCarousel();

/* ---------- Scratch to reveal ---------- */
(function setupScratch() {
  const wrap = $("scratchWrap");
  const canvas = $("scratchCanvas");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const heart = new Path2D("M50 90 C 20 68, 0 50, 0 27 C 0 11, 12 0, 27 0 C 37 0, 45 6, 50 14 C 55 6, 63 0, 73 0 C 88 0, 100 11, 100 27 C 100 50, 80 68, 50 90 Z");
  let w, h, dpr, startCount = 0, done = false, scratching = false, last = null, moves = 0;

  function draw() {
    dpr = window.devicePixelRatio || 1;
    w = wrap.clientWidth; h = wrap.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.save();
    ctx.scale(w / 100, h / 92);
    const grad = ctx.createLinearGradient(0, 0, 100, 92);
    grad.addColorStop(0, "#e6c467");
    grad.addColorStop(.5, cfg.theme.gold);
    grad.addColorStop(1, "#b88a2e");
    ctx.fillStyle = grad;
    ctx.fill(heart);
    ctx.restore();
    ctx.fillStyle = "rgba(255,255,255,.92)";
    ctx.textAlign = "center";
    ctx.font = `${fontVar("--names-style")} 400 ${Math.round(w * .13)}px ${fontVar("--names")}`;
    ctx.fillText("Scratch", w / 2, h * .42);
    ctx.font = `600 ${Math.round(w * .045)}px ${fontVar("--caps")}`;
    ctx.fillText("T O   R E V E A L", w / 2, h * .53);
    startCount = countFilled();
  }

  function countFilled() {
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let n = 0;
    for (let i = 3; i < data.length; i += 64) if (data[i] > 0) n++;
    return n;
  }

  function point(e) {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  function scratch(p) {
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineWidth = 38; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo((last || p).x, (last || p).y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    last = p;
    if (++moves % 8 === 0 && countFilled() < startCount * .45) finish();
  }

  function finish() {
    if (done) return;
    done = true;
    canvas.classList.add("cleared");
    wrap.classList.add("revealed");
    burstHearts(wrap);
  }

  canvas.addEventListener("pointerdown", (e) => { wrap.classList.add("touched"); scratching = true; last = null; canvas.setPointerCapture(e.pointerId); scratch(point(e)); });
  canvas.addEventListener("pointermove", (e) => { if (scratching && !done) scratch(point(e)); });
  ["pointerup", "pointercancel"].forEach(t => canvas.addEventListener(t, () => { scratching = false; last = null; }));

  (document.fonts
    ? Promise.all([document.fonts.load(`${fontVar("--names-style")} 20px ${fontVar("--names")}`), document.fonts.load(`600 12px ${fontVar("--caps")}`)]).catch(() => {})
    : Promise.resolve()).then(draw);
})();

function burstHearts(target) {
  for (let i = 0; i < 18; i++) {
    const h = el("span", "burst", "♥");
    h.style.setProperty("--x", `${(Math.random() - .5) * 320}px`);
    h.style.setProperty("--y", `${-80 - Math.random() * 220}px`);
    h.style.animationDelay = `${Math.random() * .25}s`;
    target.appendChild(h);
    setTimeout(() => h.remove(), 1800);
  }
}

/* ---------- Countdown ---------- */
const target = new Date(cfg.wedding.dateISO).getTime();
function setTick(id, value) {
  const node = $(id);
  if (node.textContent === value) return;
  node.textContent = value;
  node.classList.remove("tick");
  void node.offsetWidth; // restart the little roll animation
  node.classList.add("tick");
}
function updateCountdown() {
  const s = Math.max(0, Math.floor((target - Date.now()) / 1000));
  setTick("days", String(Math.floor(s / 86400)).padStart(2, "0"));
  setTick("hours", String(Math.floor((s % 86400) / 3600)).padStart(2, "0"));
  setTick("minutes", String(Math.floor((s % 3600) / 60)).padStart(2, "0"));
  setTick("seconds", String(s % 60).padStart(2, "0"));
}
updateCountdown();
setInterval(updateCountdown, 1000);

/* ---------- Events ----------
   Each function gets an arch-topped card with its own illustration:
   ring = rings & sparkles, mehendi = henna mandala, haldi = brass urli & marigolds,
   wedding = mandap with sacred fire. Set `theme` per event in config.js. */
const EVENT_THEMES = ["ring", "mehendi", "haldi", "wedding"];
const DAY_WORDS = ["One", "Two", "Three", "Four", "Five"];
let gradId = 0;

function eventScene(theme, showCouple = true) {
  const W = 300, H = 360, uid = ++gradId;
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.setAttribute("preserveAspectRatio", "xMidYMid slice");
  svg.setAttribute("aria-hidden", "true");
  const INK = "#3a2823", SKIN_G = "#d9a47f", SKIN_B = "#eabb98", SHADE = "#c48a66", HAIR = "#1c1210";

  const add = (markup) => svg.insertAdjacentHTML("beforeend", markup);
  const marigold = (x, y, r, c = pick(["#ff9f1c", "#ffb703", "#f77f00"])) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="#b9560a" stroke-width=".6"/><circle cx="${x}" cy="${y}" r="${r * .62}" fill="none" stroke="#c9620c" stroke-width=".7" stroke-dasharray="1.4 1.4"/><circle cx="${x}" cy="${y}" r="${r * .25}" fill="#b9560a"/>`;
  const garlandStrand = (x, len, r, top = 0) => {
    let m = `<path d="M${x} ${top} V${top + len}" stroke="#7a5a1a" stroke-width=".9"/>`;
    for (let y = top + r; y <= top + len; y += r * 1.8) m += marigold(x, y, r);
    return `<g class="ev-sway" style="transform-origin:${x}px ${top}px; --r:${x % 2 ? 2 : -2}deg; animation-delay:${-(x % 5)}s">${m}</g>`;
  };
  const flameArt = (x, y, s) => `<circle cx="${x}" cy="${y - s}" r="${s * 2.6}" fill="#ffd36b" opacity=".35"/>
    <path class="ev-flame" fill="#f77f00" stroke="${INK}" stroke-width=".7" d="M${x} ${y} C${x - s} ${y - s * .7} ${x - s * .3} ${y - s * 1.5} ${x} ${y - s * 2.4} C${x + s * .3} ${y - s * 1.5} ${x + s} ${y - s * .7} ${x} ${y}Z"/>
    <path class="ev-flame" fill="#ffe08a" d="M${x} ${y} C${x - s * .5} ${y - s * .4} ${x - s * .15} ${y - s} ${x} ${y - s * 1.5} C${x + s * .15} ${y - s} ${x + s * .5} ${y - s * .4} ${x} ${y}Z"/>`;

  // a limb: ink outline with the colour inside, so it reads as hand-drawn
  const limb = (d, w, c) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 1.8}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const hand = (x, y, deg, skin, henna) => {
    const fingers = [-13, -4, 5, 14].map((a, i) => limb(`M${a * .55} -8 L${a} ${-22 + Math.abs(i - 1.5) * 2}`, 4.4, skin)).join("");
    return `<g transform="translate(${x} ${y}) rotate(${deg}) scale(.74)">
      ${limb("M12 0 Q15 -7 19 -11", 4.6, skin)}${fingers}
      <ellipse cx="0" cy="0" rx="10.5" ry="11.5" fill="${skin}" stroke="${INK}" stroke-width=".9"/>
      ${henna ? `<g fill="none" stroke="#7a2f14" stroke-width=".9"><circle cx="0" cy="0" r="4.6"/><circle cx="0" cy="0" r="1.6" fill="#7a2f14"/><path d="M-6 -8 L-7 -18 M-2 -9 L-2 -20 M2 -9 L3 -19 M6 -8 L8 -17 M-7 5 Q0 11 7 5"/></g>` : ""}
    </g>`;
  };

  const patterns = {
    chevron: (bg, line) => `<rect width="22" height="15" fill="${bg}"/><path d="M0 7.5 L11 0 L22 7.5 M0 15 L11 7.5 L22 15" fill="none" stroke="${line}" stroke-width="1.5"/>`,
    booti: (bg, line) => `<rect width="20" height="20" fill="${bg}"/><g fill="${line}"><circle cx="5" cy="5" r="1.5"/><circle cx="15" cy="15" r="1.5"/><path d="M15 2 l2 3 l-2 3 l-2 -3Z M5 12 l2 3 l-2 3 l-2 -3Z" opacity=".75"/></g>`,
    plain: (bg, line) => `<rect width="20" height="20" fill="${bg}"/><path d="M0 20 L20 0" stroke="${line}" stroke-width=".4" opacity=".35"/>`
  };
  const patternDef = (name, kind, bg, line) => {
    const size = kind === "chevron" ? 'width="22" height="15"' : 'width="20" height="20"';
    return `<pattern id="${name}${uid}" patternUnits="userSpaceOnUse" ${size}>${patterns[kind](bg, line)}</pattern>`;
  };

  /* The couple, close together like a portrait: he stands behind her with an arm
     around her waist, her hand on his chest. Faces stay minimal, as in hand-painted invites. */
  const couple = (o) => {
    if (!showCouple) return "";
    const gold = o.gold || "#c9973f";
    const safa = o.safa ? `
      <path d="M166 80 C158 54 184 36 210 42 C230 48 232 72 222 88 C210 76 186 72 166 80Z" fill="${o.safa}" stroke="${INK}" stroke-width="1.2"/>
      <path d="M170 70 C186 56 208 54 224 66 M176 56 C192 46 208 46 220 54" fill="none" stroke="${gold}" stroke-width="1.6"/>
      <path d="M198 44 C194 28 202 14 208 8 C212 20 210 34 204 44Z" fill="${gold}" stroke="${INK}" stroke-width=".8"/>
      <circle cx="199" cy="48" r="3.4" fill="#fff" stroke="${INK}" stroke-width=".7"/>
      <path d="M222 84 C236 104 238 136 232 164 L222 160 C226 134 222 110 214 92Z" fill="${o.safa}" stroke="${INK}" stroke-width="1"/>` : `
      <path d="M167 88 C158 60 184 42 208 48 C226 54 228 78 219 94 C216 84 209 76 198 74 C186 76 175 76 171 80Z" fill="${HAIR}"/>
      <path d="M176 66 C188 56 204 56 214 64" fill="none" stroke="#4a342c" stroke-width="1.1"/>`;
    const veil = o.veil ? `
      <path d="M102 112 C90 78 124 56 150 72 C166 96 170 150 172 200 C150 186 142 150 146 112 C140 96 128 88 116 94 C110 98 105 104 102 112Z" fill="${o.veil}" opacity=".88" stroke="${gold}" stroke-width="2"/>
      <path d="M100 118 C84 150 70 210 60 300 L84 300 C90 240 100 180 112 140Z" fill="${o.veil}" opacity=".82" stroke="${gold}" stroke-width="2"/>` : "";
    const varmala = o.varmala ? `
      <path d="M116 158 Q126 214 138 160" fill="none" stroke="#7a5a1a" stroke-width=".8"/>
      <path d="M184 146 Q200 226 216 146" fill="none" stroke="#7a5a1a" stroke-width=".8"/>
      ${[[116, 160], [119, 176], [123, 190], [129, 196], [134, 184], [137, 168]].map(([x, y], i) => marigold(x, y, 4.6, i % 2 ? "#fff6ea" : "#e0344f")).join("")}
      ${[[184, 150], [188, 170], [193, 188], [200, 198], [207, 188], [212, 170], [216, 150]].map(([x, y], i) => marigold(x, y, 4.8, i % 2 ? "#fff6ea" : "#e0344f")).join("")}` : "";
    const glasses = `<g fill="none" stroke="${INK}" stroke-width="1.3"><rect x="173" y="82" width="15" height="11" rx="4"/><rect x="194" y="82" width="15" height="11" rx="4"/><path d="M188 86 H194 M209 86 L217 88"/></g>`;
    return `<g filter="url(#ink${uid})">
      <!-- her hair behind -->
      <path d="M106 100 C86 104 72 136 78 170 C82 196 64 214 74 250 C90 240 104 222 110 196 C114 170 110 148 114 128Z" fill="${HAIR}"/>
      <!-- him -->
      <path d="M186 124 L186 150 Q200 160 214 148 L212 116Z" fill="${SHADE}" stroke="${INK}" stroke-width="1"/>
      <path d="M150 190 C158 158 178 148 192 148 Q202 160 214 148 C244 152 266 172 272 206 L296 364 L130 364Z" fill="url(#gk${uid})" stroke="${INK}" stroke-width="1.3"/>
      <path d="M186 146 Q200 162 216 146 L214 138 Q200 150 188 138Z" fill="${o.collar || gold}" stroke="${INK}" stroke-width=".9"/>
      <path d="M201 158 V282" fill="none" stroke="${gold}" stroke-width="1.8"/>
      ${[172, 192, 212, 232, 252].map(y => `<circle cx="201" cy="${y}" r="1.8" fill="${gold}" stroke="${INK}" stroke-width=".4"/>`).join("")}
      <path d="M218 96 q6 -3 6 5 q-1 8 -7 7Z" fill="${SKIN_G}" stroke="${INK}" stroke-width=".9"/>
      <path d="M169 88 C168 70 186 62 200 64 C214 66 219 80 218 96 C216 116 204 132 190 132 C178 130 168 112 169 88Z" fill="${SKIN_G}" stroke="${INK}" stroke-width="1.1"/>
      <path d="M170 106 C173 122 183 134 195 132 C207 129 216 116 218 102 C213 111 207 115 199 113 C191 111 183 113 178 112 C174 111 172 109 170 106Z" fill="#2c1e19"/>
      <path d="M181 96 q-4 6 1 7" fill="none" stroke="${SHADE}" stroke-width="1.2" stroke-linecap="round"/>
      ${safa}${glasses}
      <!-- her -->
      <path d="M114 136 L112 160 Q124 172 138 160 L136 136Z" fill="${SHADE}" stroke="${INK}" stroke-width="1"/>
      <path d="M84 206 C90 176 106 164 114 160 Q124 178 138 160 C152 164 168 180 172 210 L170 252 C180 300 194 344 202 364 L44 364 C56 324 76 284 84 252Z" fill="url(#bd${uid})" stroke="${INK}" stroke-width="1.3"/>
      <path d="M84 252 C110 262 146 262 170 252 L171 262 C146 272 110 272 83 262Z" fill="${gold}" stroke="${INK}" stroke-width=".8"/>
      <path d="M114 160 Q124 182 138 160" fill="${SKIN_B}" stroke="${INK}" stroke-width=".9"/>
      <path d="M113 164 Q124 192 139 164" fill="none" stroke="${gold}" stroke-width="2.2"/>
      <path d="M116 168 Q124 198 136 168" fill="none" stroke="${gold}" stroke-width="1.1"/><circle cx="125" cy="186" r="3" fill="${gold}" stroke="${INK}" stroke-width=".5"/>
      ${o.floral ? [[113, 164], [118, 174], [125, 180], [132, 174], [138, 164]].map(([x, y]) => marigold(x, y, 4.4)).join("") : ""}
      <path d="M103 106 C102 86 118 78 134 82 C147 86 151 102 148 118 C145 134 134 145 123 143 C111 140 103 124 103 106Z" fill="${SKIN_B}" stroke="${INK}" stroke-width="1.1"/>
      <path d="M133 112 q5 5 0 8" fill="none" stroke="${SHADE}" stroke-width="1.2" stroke-linecap="round"/>
      <path d="M126 128 q6 3 11 -1" fill="none" stroke="#b5475a" stroke-width="2" stroke-linecap="round"/>
      <circle cx="131" cy="97" r="1.5" fill="#b3122f"/>
      <path d="M101 112 C94 80 122 62 144 72 C158 82 156 102 150 116 C148 100 138 92 126 90 C116 94 107 102 101 112Z" fill="${HAIR}"/>
      <path d="M150 100 C160 124 152 152 160 180 C148 190 138 172 138 150 C140 132 146 116 150 100Z" fill="${HAIR}"/>
      <path d="M154 120 C158 136 154 150 158 170 M108 90 C116 80 130 76 142 78" fill="none" stroke="#4a342c" stroke-width="1"/>
      <circle cx="104" cy="126" r="3.4" fill="${gold}" stroke="${INK}" stroke-width=".6"/><path d="M104 130 V138" stroke="${gold}" stroke-width="1.6"/>
      ${o.tikka ? `<path d="M128 72 V86" stroke="${gold}" stroke-width="1.4"/><circle cx="128" cy="88" r="2.8" fill="${gold}"/>` : ""}
      ${veil}${varmala}
      <!-- his arm around her waist -->
      <path d="M244 166 C272 186 286 230 270 262 C254 290 214 298 188 296 L186 268 C208 268 230 258 236 236 C240 216 234 196 226 182Z" fill="url(#gk${uid})" stroke="${INK}" stroke-width="1.3"/>
      <path d="M187 267 L189 297" stroke="${gold}" stroke-width="5"/>
      ${o.watch ? `<path d="M178 268 L180 296" stroke="#1f1a18" stroke-width="5"/>` : ""}
      ${hand(166, 282, -96, SKIN_G, false)}
      <!-- her arm up to his chest -->
      ${limb("M92 226 C94 258 128 262 182 214", 11.5, SKIN_B)}
      <path d="M90 190 C76 206 78 232 88 244 L104 236 C100 222 102 206 110 190Z" fill="url(#bd${uid})" stroke="${INK}" stroke-width="1.2"/>
      <g stroke="${o.floral ? "#ffb703" : gold}" stroke-width="2.6" stroke-linecap="round"><path d="M164 224 L172 234 M169 220 L177 230"/></g>
      ${hand(189, 206, 50, SKIN_B, o.henna)}
      ${o.ring ? `<circle cx="195" cy="193" r="2.6" fill="none" stroke="${gold}" stroke-width="2"/><path class="ev-twinkle" fill="#fff" stroke="${gold}" stroke-width=".6" d="M208 172 Q208 180 216 180 Q208 180 208 188 Q208 180 200 180 Q208 180 208 172Z"/>` : ""}
    </g>`;
  };

  const defsFor = (o) => `<defs>
      <filter id="ink${uid}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="1.8"/></filter>
      <filter id="grain${uid}"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .22  0 0 0 0 .12  0 0 0 .16 0"/></filter>
      ${patternDef("gk", o.gPat, o.g1, o.gLine)}${patternDef("bd", o.bPat, o.b1, o.bLine)}
    </defs>`;
  const paper = `<rect width="${W}" height="${H}" filter="url(#grain${uid})" opacity=".55"/>`;

  if (theme === "mehendi") {
    const o = { gPat: "booti", g1: "#a9c4ad", gLine: "#5f8a6a", g2: "#a9c4ad", collar: "#d9a441", bPat: "chevron", b1: "#e8743b", bLine: "#fbe3c8", henna: true, watch: true, gold: "#c9973f" };
    let top = "", lattice = "";
    for (let x = 34; x < 300; x += 46) lattice += `<path d="M${x} 60 V360" stroke="#b9a98e" stroke-width="1.4"/><path d="M${x + 6} 60 V360" stroke="#d8ccb6" stroke-width=".8"/>`;
    for (let y = 250; y < 360; y += 22) lattice += `<path d="M0 ${y} H300" stroke="#cdbfa6" stroke-width="1"/>`;
    [[30, 62, "#e8467c", "#ffc233"], [76, 44, "#17a2a8", "#ff8a3c"], [122, 36, "#ffc233", "#e8467c"], [178, 36, "#e8467c", "#17a2a8"], [226, 46, "#ff8a3c", "#ffc233"], [272, 64, "#17a2a8", "#e8467c"]].forEach(([x, y, c1, c2], i) => {
      top += `<g class="ev-sway" style="transform-origin:${x}px 0px; --r:${i % 2 ? 2 : -2}deg; animation-delay:${-i * .7}s">
        <path d="M${x} 0 V${y}" stroke="#7a5a1a" stroke-width="1"/>
        <path d="M${x - 11} ${y + 14} Q${x} ${y - 9} ${x + 11} ${y + 14}Z" fill="${c1}" stroke="${INK}" stroke-width=".8"/>
        <path d="M${x - 8} ${y + 14} V${y + 40} M${x} ${y + 14} V${y + 46} M${x + 8} ${y + 14} V${y + 40}" stroke="${c2}" stroke-width="3"/>
        <circle cx="${x}" cy="${y + 48}" r="3" fill="${c1}" stroke="${INK}" stroke-width=".6"/></g>`;
    });
    let flowers = "";
    for (let x = 6; x < 300; x += 18) flowers += `<path d="M${x} 8 q8 10 16 0" fill="#7fa06c" stroke="${INK}" stroke-width=".5"/>${marigold(x + 4, 7, 6, pick(["#e8467c", "#f28fb0", "#ffb703", "#fff6ea"]))}`;
    add(defsFor(o) + `<rect width="${W}" height="${H}" fill="#fbf6ec"/>${lattice}${top}${flowers}${couple(o)}${paper}`);
  } else if (theme === "haldi") {
    const o = { gPat: "plain", g1: "#fffaf0", gLine: "#d9c9a3", g2: "#fffaf0", collar: "#f2b705", bPat: "booti", b1: "#ffd23f", bLine: "#d98e04", floral: true, gold: "#d98e04" };
    let specks = "";
    for (let i = 0; i < 420; i++) specks += `<circle cx="${(rnd() * W).toFixed(1)}" cy="${(rnd() * H).toFixed(1)}" r="${(.5 + rnd() * 1.6).toFixed(1)}" fill="${pick(["#e39a00", "#fff1a8", "#c97f00", "#ffe066"])}" opacity="${(.4 + rnd() * .5).toFixed(2)}"/>`;
    add(defsFor(o) + `<rect width="${W}" height="${H}" fill="#fbc716"/>${specks}
      ${garlandStrand(18, 120, 6)}${garlandStrand(46, 76, 5.5)}${garlandStrand(256, 72, 5.5)}${garlandStrand(284, 118, 6)}
      ${couple(o)}
      <g fill="#e8a400" opacity=".85"><circle cx="232" cy="214" r="5"/><circle cx="244" cy="232" r="2.6"/><circle cx="222" cy="186" r="2.4"/></g>${paper}`);
  } else if (theme === "wedding") {
    const o = { gPat: "booti", g1: "#fff4dc", gLine: "#c9973f", g2: "#fff4dc", collar: "#c9973f", safa: "#b3122f", bPat: "booti", b1: "#b3122f", bLine: "#f0c868", veil: "#d81e3f", varmala: true, tikka: true, gold: "#c9973f" };
    add(defsFor(o) + `<rect width="${W}" height="${H}" fill="#f6efe0"/>
      <g opacity=".55" stroke="#c9a98e" stroke-width="1" fill="#ecd6c6">
        <path d="M52 250 V150 H100 V250Z"/><path d="M58 150 C58 118 94 118 94 150Z"/><path d="M76 118 V104"/>
        <path d="M214 250 V136 H272 V250Z"/><path d="M222 136 C222 96 264 96 264 136Z"/><path d="M243 96 V80"/>
        <path d="M100 250 V180 H214 V250Z"/>
      </g>
      <path d="M0 260 C60 240 240 240 300 260 V360 H0Z" fill="#dbe4c9"/>
      <g fill="#a9c29a" stroke="#7a9a74" stroke-width="1"><rect x="10" y="36" width="12" height="324"/><rect x="278" y="36" width="12" height="324"/></g>
      <path d="M0 36 Q150 2 300 36 L300 48 Q150 16 0 48Z" fill="#8fae85" stroke="#6f8f6a" stroke-width="1"/>
      ${garlandStrand(36, 84, 5, 40)}${garlandStrand(264, 84, 5, 40)}
      ${couple(o)}
      <path d="M232 340 L238 318 L276 318 L282 340Z" fill="#d7d2c8" stroke="${INK}" stroke-width="1"/><path d="M238 318 H276" stroke="#8a8478" stroke-width="2"/>
      ${flameArt(250, 318, 7)}${flameArt(264, 318, 7)}${flameArt(257, 318, 11)}${paper}`);
  } else {                                                   // ring ceremony
    const o = { gPat: "plain", g1: "#fbf3e6", gLine: "#d9c6a4", g2: "#fbf3e6", collar: "#c9973f", bPat: "booti", b1: "#ee9ab2", bLine: "#fff1f4", ring: true, gold: "#c9973f" };
    let roses = "";
    for (let t = 0; t <= 1.001; t += .065) {
      const x = 300 * t, y = 40 - Math.sin(t * Math.PI) * 26 + (t * 37 % 1) * 8;
      roses += `<path d="M${x} ${y} q10 12 20 2" fill="#8fae85" stroke="${INK}" stroke-width=".5"/>
        <circle cx="${x}" cy="${y}" r="10" fill="${pick(["#ef9fb3", "#f7c5d0", "#fbe0e4"])}" stroke="${INK}" stroke-width=".7"/><path d="M${x - 5} ${y} a5 5 0 1 1 5 5 a3 3 0 1 1 -3 -3" fill="none" stroke="#c9637c" stroke-width=".9"/>`;
    }
    add(defsFor(o) + `<rect width="${W}" height="${H}" fill="#fdeef0"/>
      <circle cx="150" cy="150" r="130" fill="#fff" opacity=".7"/>
      <path d="M30 360 V130 C30 60 270 60 270 130 V360" fill="none" stroke="#e9b7c4" stroke-width="3"/><path d="M42 360 V132 C42 76 258 76 258 132 V360" fill="none" stroke="#f3d3db" stroke-width="1.5"/>
      ${roses}${couple(o)}${paper}`);
  }
  return svg;
}

/* ---------- Add to calendar ---------- */
const calStamp = (iso) => new Date(iso).toISOString().replace(/[-:]|\.\d{3}/g, "");
const calTitle = (ev) => `${first1} & ${first2} – ${ev.title}`;
const calPlace = (loc) => [loc.name, loc.address].filter(Boolean).join(", ");
const calDetails = (ev, loc) => [ev.time, loc.mapUrl ? `Map: ${loc.mapUrl}` : ""].filter(Boolean).join("\n");

function googleCalendarUrl(ev, loc) {
  const q = new URLSearchParams({
    action: "TEMPLATE", text: calTitle(ev), dates: `${calStamp(ev.start)}/${calStamp(ev.end)}`,
    location: calPlace(loc), details: calDetails(ev, loc)
  });
  return `https://calendar.google.com/calendar/render?${q}`;
}

function downloadIcs(ev, loc) {
  const esc = (s) => String(s).replace(/\\/g, "\\\\").replace(/([,;])/g, "\\$1").replace(/\n/g, "\\n");
  // calendar files wrap long lines at 75 characters, continuing with a leading space
  const fold = (line) => {
    const parts = [];
    for (let rest = line, first = true; rest.length; first = false) {
      const size = first ? 75 : 74;
      parts.push((first ? "" : " ") + rest.slice(0, size));
      rest = rest.slice(size);
    }
    return parts.join("\r\n");
  };
  const ics = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Wedding Invitation//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${calStamp(ev.start)}-${ev.theme}@wedding-invite`,
    `DTSTAMP:${calStamp(new Date().toISOString())}`,
    `DTSTART:${calStamp(ev.start)}`, `DTEND:${calStamp(ev.end)}`,
    `SUMMARY:${esc(calTitle(ev))}`, `LOCATION:${esc(calPlace(loc))}`, `DESCRIPTION:${esc(calDetails(ev, loc))}`,
    "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${esc(calTitle(ev))}`, "TRIGGER:-P1D", "END:VALARM",
    "END:VEVENT", "END:VCALENDAR"
  ].map(fold).join("\r\n") + "\r\n";
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
  const a = el("a");
  a.href = url;
  a.download = `${ev.title.replace(/\s+/g, "-")}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

function calendarControl(ev, loc) {
  const wrap = el("div", "ev-cal");
  const toggle = el("button");
  toggle.type = "button";
  toggle.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 2v3H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2V2h-2v3H9V2H7zm-2 8h14v10H5V10z"/></svg>';
  toggle.append("Add to Calendar");
  const menu = el("div", "ev-cal-menu");
  menu.hidden = true;
  const google = el("a", "", "Google Calendar");
  google.href = googleCalendarUrl(ev, loc); google.target = "_blank"; google.rel = "noopener";
  const apple = el("button", "", "Apple / Outlook");
  apple.type = "button";
  apple.addEventListener("click", () => downloadIcs(ev, loc));
  menu.append(google, apple);
  toggle.addEventListener("click", () => { menu.hidden = !menu.hidden; });
  wrap.append(toggle, menu);
  return wrap;
}

const eventsBox = $("events");
let lastDate = null;
const ICONS = {
  time: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 10.6 3.6 2.1-1 1.7L11 13.7V6h2v6.6z"/></svg>',
  place: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>'
};
function detailRow(icon, main, extra) {
  const row = el("div", "ev-row");
  const mark = el("span", "ev-icon");
  mark.innerHTML = ICONS[icon];
  const text = el("div");
  text.append(el("p", "ev-main", main));
  if (extra) text.append(el("p", "ev-extra", extra));
  row.append(mark, text);
  return row;
}

cfg.events.forEach(ev => {
  const loc = LOCATIONS[ev.location] || {};
  const photo = PHOTOS.events[ev.photo];
  const theme = EVENT_THEMES.includes(ev.theme) ? ev.theme : "ring";

  if (ev.date !== lastDate) {                               // date pill, once per day
    lastDate = ev.date;
    const pill = el("div", "ev-date-pill reveal");
    pill.append(el("span", "", `${ev.day}, ${ev.date}`));
    eventsBox.appendChild(pill);
  }

  const card = el("article", `event reveal ${theme}`);
  const art = el("div", "ev-art");
  if (!(photo && ev.artFull)) art.appendChild(eventScene(theme, !photo));   // with your own art, only the backdrop is drawn
  if (photo) {
    const img = el("img", ev.artFull ? "ev-art-img full" : "ev-art-img");
    img.src = photo;
    img.alt = `${ev.title} illustration`;
    img.loading = "lazy";
    art.appendChild(img);
  }

  const [mainTime, ...note] = ev.time.split("·").map(s => s.trim());
  const body = el("div", "ev-body");
  body.append(el("h3", "ev-title", ev.title));
  if (ev.subtitle) body.append(el("p", "ev-sub", ev.subtitle));
  body.append(detailRow("time", mainTime, note.join(" · ")));
  if (loc.name) body.append(detailRow("place", loc.name, loc.address));
  if (ev.dressCode) body.append(el("p", "ev-dress", `Dress code: ${ev.dressCode}`));

  const links = el("div", "ev-links");
  if (ev.start && ev.end) links.append(calendarControl(ev, loc));
  if (loc.mapUrl) {
    const a = el("a", "ev-link");
    a.href = loc.mapUrl; a.target = "_blank"; a.rel = "noopener";
    a.innerHTML = ICONS.place;
    a.append("View Map");
    links.append(a);
  }
  body.append(links);
  card.append(art, body);
  eventsBox.appendChild(card);
});

/* ---------- Families ---------- */
const familiesBox = $("families");
cfg.families.sides.forEach(side => {
  const col = el("div", "family");
  col.append(el("p", "caps", side.title));
  side.groups.forEach(g => {
    if (g.label) col.append(el("p", "caps label", g.label));
    // names: a string, or a list shown one name per line
    [].concat(g.names).forEach(n => col.append(el("p", "family-names", n)));
  });
  familiesBox.appendChild(col);
});

/* ---------- Photo album: guest uploads + photographer QR ---------- */
setText("albumEyebrow", cfg.album.eyebrow);
setText("albumHeading", cfg.album.heading);
setText("albumIntro", cfg.album.intro);
setText("uploadText", cfg.album.uploadText);

const MAX_UPLOAD_MB = 40;
const uploadBtn = $("uploadBtn");
const uploadInput = $("uploadInput");

function readAsBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1]);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

// Plain-text POST keeps it a "simple" request, so Apps Script needs no CORS preflight.
async function uploadToDrive(file, who) {
  const stamp = new Date().toISOString().slice(0, 16).replace("T", " ").replace(":", ".");
  const res = await fetch(ALBUM.uploadScriptUrl, {
    method: "POST",
    body: JSON.stringify({ name: `${who} - ${stamp} - ${file.name}`, type: file.type, file: await readAsBase64(file) })
  });
  const reply = await res.json();
  if (!reply.ok) throw new Error(reply.error || "upload failed");
}

function uploadRow(file) {
  const li = el("li", "waiting");
  const status = el("span", "status", "Waiting…");
  li.append(el("span", "fname", file.name), status);
  $("uploadList").appendChild(li);
  return {
    start() { li.className = "uploading"; status.textContent = "Uploading…"; },
    done() { li.className = "done"; status.textContent = "Added ✓"; },
    fail(msg) { li.className = "fail"; status.textContent = msg; }
  };
}

if (ALBUM.uploadScriptUrl) {
  uploadBtn.addEventListener("click", () => uploadInput.click());
  uploadInput.addEventListener("change", async () => {
    const files = [...uploadInput.files];
    uploadInput.value = "";
    if (!files.length) return;
    const who = $("uploaderName").value.trim() || "Guest";
    const rows = files.map(uploadRow);
    uploadBtn.disabled = true;
    setText("uploadNote", "");
    let added = 0;
    for (let i = 0; i < files.length; i++) {          // one at a time: kinder to phone data
      if (files[i].size > MAX_UPLOAD_MB * 1024 * 1024) { rows[i].fail(`Too big (max ${MAX_UPLOAD_MB} MB)`); continue; }
      rows[i].start();
      try { await uploadToDrive(files[i], who); rows[i].done(); added++; }
      catch { rows[i].fail("Failed — try again"); }
    }
    uploadBtn.disabled = false;
    uploadBtn.textContent = "Upload More";
    if (added) {
      setText("uploadNote", `Thank you! ${added} ${added === 1 ? "memory" : "memories"} added to our album 💛`);
      burstHearts($("uploadCard"));
    }
  });
} else if (ALBUM.guestUploadFolder) {
  // No upload script yet: open the shared Drive folder instead
  $("uploaderNameField").hidden = true;
  uploadBtn.textContent = "Upload to our Google Drive";
  uploadBtn.addEventListener("click", () => window.open(ALBUM.guestUploadFolder, "_blank", "noopener"));
  setText("uploadNote", "Opens our shared Google Drive folder — tap ＋ New → File upload.");
} else {
  $("uploadCard").hidden = true;
}

function renderQR(text) {
  if (!window.qrcode) return false;                   // library blocked/offline: just show the button
  const qr = qrcode(0, "M");
  qr.addData(text);
  qr.make();
  $("qrCode").innerHTML = qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
  return true;
}
if (ALBUM.photographerAlbum) {
  setText("albumText", cfg.album.readyText);
  $("albumBtn").href = ALBUM.photographerAlbum;
  if (!renderQR(ALBUM.photographerAlbum)) $("qrFrame").hidden = true;
} else {
  setText("albumText", cfg.album.comingSoonText);
  $("albumBtn").hidden = true;
  $("qrFrame").classList.add("pending");
  if (renderQR(`${partner1} & ${partner2} — album coming soon`)) $("qrFrame").append(el("span", "qr-soon", "Coming soon"));
  else $("qrFrame").hidden = true;
}

/* ---------- RSVP ---------- */
// help contacts under the button: name + visible number, tap to call
const contacts = (cfg.rsvp.contacts || []).filter(c => c.name && c.phone);
contacts.forEach(c => {
  const digits = c.phone.replace(/[^\d+]/g, "");
  const a = el("a", "contact");
  a.href = `tel:${digits.startsWith("+") ? digits : "+91" + digits.slice(-10)}`;
  a.append(el("span", "contact-name", c.name), el("span", "contact-phone", c.phone));
  $("contactGrid").appendChild(a);
});
$("rsvpContacts").hidden = !contacts.length;

let guests = 1;
const NOT_ATTENDING = "I will not be attending";
const checks = $("rsvpEvents");
[...cfg.events.map(e => e.title), NOT_ATTENDING].forEach(name => {
  const label = el("label", "check");
  const box = el("input");
  box.type = "checkbox"; box.value = name;
  label.append(box, el("span", "", name));
  checks.appendChild(label);
});
checks.addEventListener("change", (e) => {
  const boxes = [...checks.querySelectorAll("input")];
  if (e.target.value === NOT_ATTENDING && e.target.checked) boxes.forEach(b => { if (b !== e.target) b.checked = false; });
  else if (e.target.checked) boxes.find(b => b.value === NOT_ATTENDING).checked = false;
});

function setGuests(n) {
  guests = Math.min(cfg.rsvp.maxGuests, Math.max(1, n));
  $("guestCount").textContent = guests;
}
$("guestMinus").addEventListener("click", () => setGuests(guests - 1));
$("guestPlus").addEventListener("click", () => setGuests(guests + 1));

function openWhatsApp(text) {
  window.open(`https://wa.me/${cfg.rsvp.whatsappNumber}?text=${encodeURIComponent(text)}`, "_blank");
}

$("rsvpForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const picked = [...checks.querySelectorAll("input:checked")].map(b => b.value);
  if (!picked.length) { checks.classList.add("shake"); setTimeout(() => checks.classList.remove("shake"), 500); return; }
  const name = $("rsvpName").value.trim();
  const attending = picked.includes(NOT_ATTENDING)
    ? "Sorry, I will not be able to attend."
    : `Attending: ${picked.join(", ")}\nGuests: ${guests}`;
  openWhatsApp(`RSVP for ${partner1} & ${partner2}'s wedding\nName: ${name}\n${attending}`);
});

/* ---------- Wishes ---------- */
$("wishMsg").addEventListener("input", () => setText("wishCount", String($("wishMsg").value.length)));
$("wishForm").addEventListener("submit", (e) => {
  e.preventDefault();
  openWhatsApp(`💌 Wishes for ${partner1} & ${partner2}\n\n${$("wishMsg").value.trim()}\n\n— ${$("wishName").value.trim()}`);
});

/* ---------- Reveal on scroll ---------- */
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach(n => observer.observe(n));

/* ---------- Music ---------- */
const music = $("music");
const musicBtn = $("musicBtn");
let musicPausedByGuest = false;
function playMusic() {
  if (!cfg.music.enabled || !music.paused || musicPausedByGuest) return;
  music.volume = 0;
  music.play().then(() => {
    musicBtn.textContent = "❚❚";
    const fade = setInterval(() => {                 // gentle 2.5s fade-in
      music.volume = Math.min(.7, music.volume + .028);
      if (music.volume >= .7) clearInterval(fade);
    }, 100);
  }).catch(() => {});
}
if (cfg.music.enabled && cfg.music.url) {
  music.src = cfg.music.url;
  musicBtn.hidden = false;
  musicBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (music.paused) { musicPausedByGuest = false; playMusic(); }
    else { musicPausedByGuest = true; music.pause(); musicBtn.textContent = "♫"; }
  });
  // On by default: try right away (works where the browser allows autoplay),
  // otherwise start on the guest's first tap/touch/key anywhere on the page.
  playMusic();
  const startOnGesture = () => {
    playMusic();
    if (!music.paused || musicPausedByGuest) ["pointerdown", "touchend", "click", "keydown"].forEach(t => document.removeEventListener(t, startOnGesture, true));
  };
  ["pointerdown", "touchend", "click", "keydown"].forEach(t => document.addEventListener(t, startOnGesture, true));

  // Keep looping while the invite is open; hush while the guest is in another app/tab
  let pausedForBackground = false;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && !music.paused) { pausedForBackground = true; music.pause(); }
    else if (!document.hidden && pausedForBackground) { pausedForBackground = false; playMusic(); }
  });
}
