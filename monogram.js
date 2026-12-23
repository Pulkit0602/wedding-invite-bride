/* P & K monogram in a few styles (rose-gold to suit the blush/ivory invite;
   tone "light" = champagne gold for dark backgrounds).
     wreath  — laurel wreath with a lotus on top, initials on a diagonal
     arch    — scalloped mehrab (jharokha) arch with P & K inside
     mandala — lotus-petal mandala ring with P | K
     minimal — fine diamond frame with Roman capitals P | K
     peacock — peacock-teal calligraphy P & K in a lavender flower wreath,
               butterflies above and two peacocks facing each other below
   Used by the invite (cover + thank-you) and monogram.html (print). Returns an SVG string. */
let monogramCount = 0;

function monogramSVG({ a = "P", b = "K", names = "", date = "", tone = "rose", variant = "arch", devaFont = "amita" } = {}) {
  const id = `mg${++monogramCount}`;
  const withText = Boolean(names || date);
  const H = withText ? 490 : 400;
  const g = `url(#${id}g)`;
  const stops = variant === "peacock"
    ? [["0", "#0b5068"], [".35", "#1696ab"], [".5", "#4fc4c6"], [".7", "#1a8ea6"], ["1", "#0c5a72"]]
    : tone === "light"
    ? [["0", "#c7a06a"], [".35", "#f3dfb8"], [".5", "#fff3da"], [".68", "#e2c28d"], ["1", "#b38a55"]]
    : [["0", "#7e4d2c"], [".32", "#b37d52"], [".5", "#dfb487"], [".68", "#ab744b"], ["1", "#7a4628"]];
  const f = (n) => n.toFixed(1);
  const serifItalic = `font-family="'Cormorant Garamond', Georgia, serif" font-style="italic" font-weight="500"`;
  const roman = `font-family="Cinzel, Georgia, serif" font-weight="500"`;

  // almond-shaped leaf/petal from (x,y) along unit vector (dx,dy)
  const leaf = (x, y, dx, dy, L, wide = .34) => {
    const W = L * wide, nx = -dy, ny = dx;
    const q = (s, w) => `${f(x + dx * L * s + nx * w)} ${f(y + dy * L * s + ny * w)}`;
    return `M${f(x)} ${f(y)} C${q(.25, W)} ${q(.72, W * .75)} ${q(1, 0)} C${q(.72, -W * .75)} ${q(.25, -W)} ${f(x)} ${f(y)}Z`;
  };
  const diamond = (x, y, r) => `M${x} ${y - r} L${x + r} ${y} L${x} ${y + r} L${x - r} ${y}Z`;

  const variants = {
    wreath() {
      const R = 150, C = 200, start = 110, end = 252;
      const pt = (deg, r = R) => [C + r * Math.cos(deg * Math.PI / 180), C + r * Math.sin(deg * Math.PI / 180)];
      let leaves = "", berries = "";
      for (let deg = start + 4, i = 0; deg < end; deg += 7.2, i++) {
        const t = (deg - start) / (end - start), [x, y] = pt(deg), r = deg * Math.PI / 180;
        const tx = -Math.sin(r), ty = Math.cos(r), ox = Math.cos(r), oy = Math.sin(r), L = 25 * (1 - .45 * t);
        leaves += leaf(x, y, tx * .72 + ox * .69, ty * .72 + oy * .69, L) + leaf(x, y, tx * .72 - ox * .69, ty * .72 - oy * .69, L * .92);
        if (i % 3 === 1) { const [bx, by] = pt(deg + 2.5, R + 15 * (1 - .4 * t)); berries += `<circle cx="${f(bx)}" cy="${f(by)}" r="${f(2.8 - t)}"/>`; }
      }
      const [ex, ey] = pt(end), te = end * Math.PI / 180, [sx, sy] = pt(start);
      leaves += leaf(ex, ey, -Math.sin(te), Math.cos(te), 16);
      const branch = `<path d="M${f(sx)} ${f(sy)} A${R} ${R} 0 0 1 ${f(ex)} ${f(ey)}" fill="none" stroke="${g}" stroke-width="2.2" stroke-linecap="round"/><path d="${leaves}"/>${berries}`;
      const lotus = [[-62, 13], [-32, 20], [0, 26], [32, 20], [62, 13]].map(([ang, L]) => {
        const r = (ang - 90) * Math.PI / 180; return leaf(200, 58, Math.cos(r), Math.sin(r), L);
      }).join("");
      return `<g fill="${g}">
        <circle cx="200" cy="200" r="122" fill="none" stroke="${g}" stroke-width="1" opacity=".6"/>
        <circle cx="200" cy="200" r="129" fill="none" stroke="${g}" stroke-width="2.2" stroke-dasharray=".1 7" stroke-linecap="round" opacity=".8"/>
        <g>${branch}</g><g transform="translate(400 0) scale(-1 1)">${branch}</g>
        <path d="${lotus}"/><path d="M184 60 Q200 67 216 60" fill="none" stroke="${g}" stroke-width="1.6" stroke-linecap="round"/>
        <g fill="none" stroke="${g}" stroke-width="1.8" stroke-linecap="round">
          <path d="M200 352 C190 340 176 342 178 351 C180 360 192 357 200 352 C208 357 220 360 222 351 C224 342 210 340 200 352Z"/>
          <path d="M198 354 Q193 366 184 373 M202 354 Q207 366 216 373"/>
        </g>
        <g ${serifItalic} font-size="136" text-anchor="middle"><text x="156" y="204">${a}</text><text x="250" y="284">${b}</text></g>
        <path d="M138 296 L262 104" stroke="${g}" stroke-width="1.3" stroke-linecap="round"/>
        <path d="${diamond(200, 200, 7)}"/>
      </g>`;
    },

    arch() {
      // pointed arch with a scalloped edge, 250 wide, springing at y=190
      const R = 230, cx = 75 + R, cy = 190, N = 8;
      const t1 = Math.acos((200 - cx) / R), left = [];
      for (let i = 0; i <= N; i++) { const t = Math.PI + (t1 - Math.PI) * i / N; left.push([cx + R * Math.cos(t), cy - R * Math.sin(t)]); }
      const pts = [...left, ...left.slice(0, -1).reverse().map(([x, y]) => [400 - x, y])];
      const outline = (inset) => {
        const sc = (x) => 200 + (x - 200) * (1 - inset / 125);
        let d = `M${sc(75)} 372 L${sc(75)} ${cy + inset * .9} `;
        for (let i = 1; i < pts.length; i++) {
          const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], r = Math.hypot(x1 - x0, y1 - y0) * .55 * (1 - inset / 125);
          d += `A${f(r)} ${f(r)} 0 0 1 ${f(sc(x1))} ${f(y1 + inset * .9)} `;
        }
        return d + `L${sc(325)} 372`;
      };
      return `<g fill="none" stroke="${g}" stroke-linecap="round" stroke-linejoin="round">
          <path d="${outline(0)}" stroke-width="3.2"/>
          <path d="${outline(11)}" stroke-width="2.8" stroke-dasharray=".1 6.5"/>
          <path d="M60 372 H340" stroke-width="2.6"/><path d="M80 383 H320" stroke-width="1.4" opacity=".8"/>
        </g>
        <g fill="${g}">
          <circle cx="200" cy="14" r="5.5"/><path d="M200 7 L196 -1 L204 -1Z"/><circle cx="200" cy="-4" r="2.2"/>
          ${[-48, 0, 48].map(ang => { const r = (ang - 90) * Math.PI / 180; return `<path d="${leaf(200, 304, Math.cos(r), Math.sin(r), ang ? 16 : 22, .4)}"/>`; }).join("")}
          <path d="${diamond(150, 298, 3)}${diamond(250, 298, 3)}"/>
          <g ${serifItalic} font-size="118" text-anchor="middle"><text x="146" y="250">${a}</text><text x="258" y="250">${b}</text></g>
          <text x="203" y="232" ${serifItalic} font-size="40" text-anchor="middle">&amp;</text>
        </g>`;
    },

    mandala() {
      let petals = "", inner = "";
      for (let k = 0; k < 24; k++) {
        const r = (k * 15 - 90) * Math.PI / 180;
        petals += leaf(200 + Math.cos(r) * 132, 200 + Math.sin(r) * 132, Math.cos(r), Math.sin(r), 34, .42);
        const r2 = (k * 15 - 82.5) * Math.PI / 180;
        inner += leaf(200 + Math.cos(r2) * 118, 200 + Math.sin(r2) * 118, Math.cos(r2), Math.sin(r2), 16, .45);
      }
      return `<g fill="none" stroke="${g}" stroke-linecap="round">
          <path d="${petals}" stroke-width="1.5"/>
          <path d="${inner}" stroke-width="1"/>
          <circle cx="200" cy="200" r="131" stroke-width="1.4"/>
          <circle cx="200" cy="200" r="112" stroke-width="2.2" stroke-dasharray=".1 6.2"/>
          <circle cx="200" cy="200" r="100" stroke-width="1" opacity=".7"/>
          <path d="M200 146 V254" stroke-width="1.2"/>
        </g>
        <g fill="${g}">
          <path d="${diamond(200, 140, 4)}${diamond(200, 260, 4)}"/>
          <g ${roman} font-size="80" text-anchor="middle"><text x="160" y="229">${a}</text><text x="242" y="229">${b}</text></g>
        </g>`;
    },

    peacock() {
      let s = 11;                                           // seeded random so the wreath is identical every time
      const rr = () => (s = (s * 9301 + 49297) % 233280) / 233280;
      const pick = (list) => list[Math.floor(rr() * list.length)];
      const u = (k) => `url(#${id}${k})`;
      const isDeva = (ch) => /[ऀ-ॿ]/.test(ch);

      // watercolour flower: five soft petals (white heart, coloured edge) and a golden centre
      const flower = (x, y, r, tint) => {
        let p = "";
        for (let k = 0; k < 5; k++) {
          const deg = k * 72 + rr() * 10, ang = deg * Math.PI / 180;
          const cx = x + Math.cos(ang) * r * .52, cy = y + Math.sin(ang) * r * .52;
          p += `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(r * .52)}" ry="${f(r * .36)}" transform="rotate(${f(deg)} ${f(cx)} ${f(cy)})"/>`;
        }
        return `<g fill="${u(tint)}">${p}</g><circle cx="${f(x)}" cy="${f(y)}" r="${f(r * .2)}" fill="#f2c95c"/>`;
      };

      // left half of the wreath, rising from the bottom to the upper left (mirrored for the right)
      const R = 134, C = [200, 194], start = 112, end = 232;
      const pt = (deg, r = R) => [C[0] + r * Math.cos(deg * Math.PI / 180), C[1] + r * Math.sin(deg * Math.PI / 180)];
      let leaves = "", blooms = "";
      for (let deg = start + 2, i = 0; deg < end; deg += 5.5, i++) {
        const [x, y] = pt(deg), r = deg * Math.PI / 180, t = (deg - start) / (end - start);
        const tx = -Math.sin(r), ty = Math.cos(r), ox = Math.cos(r), oy = Math.sin(r), side = i % 2 ? 1 : -1;
        leaves += `<path d="${leaf(x, y, tx * .7 + ox * .71 * side, ty * .7 + oy * .71 * side, 19 * (1 - .45 * t))}"/>`;
        if (i % 3 === 0) leaves += `<path d="${leaf(x, y, tx * .85 - ox * .5 * side, ty * .85 - oy * .5 * side, 12 * (1 - .4 * t))}"/>`;
        if (i % 2 === 0 || rr() > .55) {
          const [fx, fy] = pt(deg + 1.5, R + (rr() - .45) * 16);
          blooms += flower(fx, fy, 9 - 4 * t + rr() * 2.5, pick(["pl", "pl", "pp", "pk"]));
          if (rr() > .55) blooms += flower(fx + (rr() - .5) * 16, fy + (rr() - .5) * 16, 5, pick(["pl", "pp", "pk"]));
        }
      }
      const [tx0, ty0] = pt(end);
      for (let k = 0; k < 5; k++) blooms += `<ellipse cx="${f(tx0 + 3 + k * 2.6)}" cy="${f(ty0 - 5 - k * 7)}" rx="${f(3 - k * .35)}" ry="${f(4.4 - k * .4)}" fill="${u(k % 2 ? "pl" : "pk")}"/>`;
      const [sx, sy] = pt(start), [ex, ey] = pt(end);
      const branch = `<path d="M${f(sx)} ${f(sy)} A${R} ${R} 0 0 1 ${f(ex)} ${f(ey)}" fill="none" stroke="#5e8f68" stroke-width="1.6" stroke-linecap="round"/>
        <g fill="${u("lf")}">${leaves}</g>${blooms}`;

      const butterfly = (x, y, rot, sc) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sc})">
          <path d="M0 -1 C-6 -12 -15 -10 -13 -3 C-12 2 -5 1 0 -1Z M0 -1 C6 -12 15 -10 13 -3 C12 2 5 1 0 -1Z" fill="${u("w")}"/>
          <path d="M0 0 C-4 4 -9 7 -8 3 C-7 0 -3 0 0 0Z M0 0 C4 4 9 7 8 3 C7 0 3 0 0 0Z" fill="#9b84ee"/>
          <circle cx="-8" cy="-5" r="1.4" fill="#fff" opacity=".7"/><circle cx="8" cy="-5" r="1.4" fill="#fff" opacity=".7"/>
          <path d="M0 -6 V5 M0 -6 L-3 -11 M0 -6 L3 -11" stroke="#b8862f" stroke-width=".9" fill="none" stroke-linecap="round"/>
        </g>`;

      // peacock facing right with feet at (0,0); a fan of feathers with golden "eyes"
      const peacock = (x, y, dir) => {
        // feathers droop down and back from the body, fanning from 22° to 72° below horizontal
        const feathers = [[22, 54], [34, 60], [46, 62], [58, 58], [72, 50]].map(([deg, L], k) => {
          const r = deg * Math.PI / 180, bx = -5, by = -12, fx = bx - Math.cos(r) * L, fy = by + Math.sin(r) * L;
          const mx = (bx + fx) / 2 - Math.sin(r) * 6, my = (by + fy) / 2 - Math.cos(r) * 6;
          return `<path d="M${bx} ${by} Q${f(mx)} ${f(my)} ${f(fx)} ${f(fy)}" fill="none" stroke="${u("tail")}" stroke-width="${3.6 - k * .2}" stroke-linecap="round"/>
            <ellipse cx="${f(fx)}" cy="${f(fy)}" rx="5.4" ry="4" fill="${u("gold")}"/>
            <ellipse cx="${f(fx)}" cy="${f(fy)}" rx="3.6" ry="2.7" fill="#17a2a8"/>
            <ellipse cx="${f(fx)}" cy="${f(fy)}" rx="1.7" ry="1.3" fill="#1b2f7a"/>`;
        }).join("");
        return `<g transform="translate(${x} ${y}) scale(${dir} 1)">
          ${feathers}
          <ellipse cx="-2" cy="-20" rx="9" ry="13" transform="rotate(-25 -2 -20)" fill="${u("b")}"/>
          <ellipse cx="-5" cy="-17" rx="5" ry="8" transform="rotate(-25 -5 -17)" fill="#2fb5a5" opacity=".55"/>
          <path d="M1 -29 C6 -37 3 -45 8 -51" fill="none" stroke="${u("b")}" stroke-width="5.6" stroke-linecap="round"/>
          <path d="M3 -31 C6 -37 4 -43 7 -48" fill="none" stroke="#5fd6d0" stroke-width="1.2" opacity=".8" stroke-linecap="round"/>
          <circle cx="9" cy="-52" r="4.4" fill="#1b46a6"/><circle cx="10.6" cy="-53" r="1.1" fill="#fff"/><circle cx="10.8" cy="-53" r=".5" fill="#111"/>
          <path d="M12.8 -52.5 L17.8 -50.6 L12.8 -49.4 Z" fill="#e0a83e"/>
          <path d="M8 -56 L5 -62.5 M9 -56.5 L9 -64 M10 -56 L13 -62.5" stroke="#1b46a6" stroke-width=".8"/>
          <circle cx="5" cy="-63" r="1.3" fill="${u("gold")}"/><circle cx="9" cy="-64.6" r="1.3" fill="${u("gold")}"/><circle cx="13" cy="-63" r="1.3" fill="${u("gold")}"/>
          <path d="M-3 -8 L-4 0 M2 -9 L2 0" stroke="#9a7238" stroke-width="1.1" stroke-linecap="round"/>
        </g>`;
      };

      // initials: Devanagari gets a calligraphic Devanagari face, Latin gets script + serif (like the reference)
      const DEVA = {
        amita: `font-family="Amita, 'Tiro Devanagari Hindi', serif" font-weight="400"`,
        rozha: `font-family="'Rozha One', 'Tiro Devanagari Hindi', serif" font-weight="400"`,
        tiro: `font-family="'Tiro Devanagari Hindi', serif" font-style="italic" font-weight="400"`
      };
      const deva = DEVA[devaFont] || DEVA.amita;
      const faceA = isDeva(a) ? `${deva} font-size="${isDeva(b) ? 118 : 132}"` : `font-family="'Great Vibes', cursive" font-size="176"`;
      const faceB = isDeva(b) ? `${deva} font-size="104"` : `font-family="'Cormorant Garamond', Georgia, serif" font-weight="500" font-size="138"`;
      const [ax, ay] = isDeva(a) ? (isDeva(b) ? [152, 214] : [150, 222]) : [160, 226];
      const [bx, by] = isDeva(b) ? [258, 240] : [252, 228];
      const letters = `<text x="${ax}" y="${ay}" ${faceA} text-anchor="middle">${a}</text><text x="${bx}" y="${by}" ${faceB} text-anchor="middle">${b}</text>`;
      const swash = `<path d="M292 230 C306 252 286 268 240 268 C190 268 150 256 126 268 C112 275 116 292 132 289" stroke-width="2.6"/>
          <path d="M278 265 C246 272 206 266 172 262" stroke-width="4.2"/>`;

      let dust = "";
      for (let k = 0; k < 18; k++) {
        const ang = rr() * Math.PI * 2, rad = 70 + rr() * 90;
        dust += `<circle cx="${f(200 + Math.cos(ang) * rad)}" cy="${f(190 + Math.sin(ang) * rad * .9)}" r="${f(.8 + rr() * 1.4)}"/>`;
      }

      return `<defs>
          <radialGradient id="${id}pl"><stop offset="0" stop-color="#ffffff"/><stop offset=".4" stop-color="#ddd2fb"/><stop offset="1" stop-color="#9580e4"/></radialGradient>
          <radialGradient id="${id}pp"><stop offset="0" stop-color="#ffffff"/><stop offset=".4" stop-color="#d3e3ff"/><stop offset="1" stop-color="#6a92e6"/></radialGradient>
          <radialGradient id="${id}pk"><stop offset="0" stop-color="#ffffff"/><stop offset=".4" stop-color="#ffd9e6"/><stop offset="1" stop-color="#e98aae"/></radialGradient>
          <linearGradient id="${id}lf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9fd0a6"/><stop offset="1" stop-color="#4a8a60"/></linearGradient>
          <linearGradient id="${id}b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1d3fa3"/><stop offset=".6" stop-color="#1867b0"/><stop offset="1" stop-color="#0f949c"/></linearGradient>
          <linearGradient id="${id}tail" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16806a"/><stop offset=".6" stop-color="#36ad7c"/><stop offset="1" stop-color="#c9b04a"/></linearGradient>
          <linearGradient id="${id}w" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7fb4ff"/><stop offset="1" stop-color="#a98af5"/></linearGradient>
          <linearGradient id="${id}gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a8762a"/><stop offset=".5" stop-color="#f3d58c"/><stop offset="1" stop-color="#b07a2a"/></linearGradient>
          <linearGradient id="${id}ink" gradientUnits="userSpaceOnUse" x1="110" y1="80" x2="300" y2="290">
            <stop offset="0" stop-color="#0b5068"/><stop offset=".38" stop-color="#1696ab"/><stop offset=".55" stop-color="#78dcd8"/><stop offset=".72" stop-color="#1a8ea6"/><stop offset="1" stop-color="#0c5a72"/>
          </linearGradient>
          <radialGradient id="${id}wa"><stop offset="0" stop-color="#ffd3c4" stop-opacity=".75"/><stop offset="1" stop-color="#ffd3c4" stop-opacity="0"/></radialGradient>
          <radialGradient id="${id}wb"><stop offset="0" stop-color="#c8b4f6" stop-opacity=".5"/><stop offset="1" stop-color="#c8b4f6" stop-opacity="0"/></radialGradient>
          <radialGradient id="${id}wc"><stop offset="0" stop-color="#9fe3df" stop-opacity=".45"/><stop offset="1" stop-color="#9fe3df" stop-opacity="0"/></radialGradient>
        </defs>
        <ellipse cx="200" cy="200" rx="135" ry="125" fill="${u("wa")}"/>
        <ellipse cx="105" cy="250" rx="85" ry="100" fill="${u("wb")}"/>
        <ellipse cx="305" cy="140" rx="85" ry="90" fill="${u("wc")}"/>
        <ellipse cx="300" cy="275" rx="65" ry="75" fill="${u("wb")}"/>
        <g fill="${u("gold")}" opacity=".8">${dust}</g>
        <g>${branch}</g><g transform="translate(400 0) scale(-1 1)">${branch}</g>
        ${butterfly(82, 80, -18, 1.15)}${butterfly(320, 94, 22, .95)}
        <path d="M126 354 Q200 366 274 354" fill="none" stroke="#5e8f68" stroke-width="2" stroke-linecap="round"/>
        <path fill="${u("lf")}" d="${leaf(148, 358, -.6, .8, 12)}${leaf(252, 358, .6, .8, 12)}${leaf(200, 361, 0, 1, 11)}"/>
        ${peacock(176, 356, 1)}${peacock(224, 356, -1)}
        <g transform="translate(1.8 2.2)" fill="${u("gold")}" opacity=".85">${letters}</g>
        <g transform="translate(1.8 2.2)" fill="none" stroke="${u("gold")}" stroke-linecap="round" opacity=".85">${swash}</g>
        <g fill="${u("ink")}">${letters}</g>
        <g fill="none" stroke="${u("ink")}" stroke-linecap="round">${swash}</g>`;
    },

    minimal() {
      return `<g fill="none" stroke="${g}">
          <path d="${diamond(200, 200, 150)}" stroke-width="1.6"/>
          <path d="${diamond(200, 200, 138)}" stroke-width=".8" opacity=".7"/>
          <path d="M200 140 V260" stroke-width="1.2"/>
        </g>
        <g fill="${g}">
          <path d="${diamond(200, 50, 6)}${diamond(200, 350, 6)}${diamond(50, 200, 6)}${diamond(350, 200, 6)}${diamond(200, 134, 3)}${diamond(200, 266, 3)}"/>
          <g ${roman} font-size="96" text-anchor="middle"><text x="150" y="234">${a}</text><text x="252" y="234">${b}</text></g>
        </g>`;
    }
  };

  const text = withText ? `
    <text x="200" y="438" text-anchor="middle" font-family="Cinzel, Georgia, serif" font-weight="600" font-size="17" letter-spacing="5" fill="${g}">${names}</text>
    <path d="M150 455 H186 M214 455 H250" stroke="${g}" stroke-width="1"/>
    <path d="${diamond(200, 455, 5)}" fill="${g}"/>
    <text x="200" y="484" text-anchor="middle" ${serifItalic} font-size="21" letter-spacing="2" fill="${g}">${date}</text>` : "";

  return `<svg class="monogram-svg" viewBox="0 -10 400 ${H + 10}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${a} &amp; ${b} monogram">
    <defs>
      <linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="40" y1="20" x2="360" y2="${H - 20}">
        ${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("")}
      </linearGradient>
    </defs>
    ${(variants[variant] || variants.arch)()}${text}
  </svg>`;
}
