// SVG renderer: shown first, and whenever 3D is not available.
import {COLORS, CUT_FROM, CUT_TO, HEIGHTS, LAYERS, RADII, dripColor, footprint as floorPlan, hue, random, shade} from './shared';

// The cake is a stack of prisms over one footprint (circle or rounded square),
// seen slightly from above: a point (x, z) of the floor plan at height y lands on
// (CX + x, y + z * K). Shapes, cut, drip and decorations all follow from that.
export const Cake = (() => {
  const CX = 200, GROUND = 330, K = .3, TAU = Math.PI * 2, RAD = Math.PI / 180;
  const LIGHT = [-.5, .866];          // from the front, to the left

  const n1 = v => Math.round(v * 10) / 10;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  const poly = pts => 'M' + pts.map(p => `${n1(p[0])} ${n1(p[1])}`).join('L') + 'Z';
  const line = pts => 'M' + pts.map(p => `${n1(p[0])} ${n1(p[1])}`).join('L');
  const dot = (x, y, rx, ry = rx) => `M${n1(x - rx)} ${n1(y)}a${n1(rx)} ${n1(ry)} 0 1 0 ${n1(rx * 2)} 0a${n1(rx)} ${n1(ry)} 0 1 0 ${n1(-rx * 2)} 0Z`;
  const fill = (d, color, extra = '') => `<path d="${d}" fill="${color}"${extra}/>`;
  const stroke = (d, color, width, extra = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;

  // --- geometry -----------------------------------------------------------

  function footprint(shape, r) {
    const at = floorPlan(shape, r);
    // Angles of the silhouette: everything between them, through the front, is visible.
    let right = 0, left = Math.PI;
    for (let d = -80; d <= 80; d++) if (at(d * RAD)[0] > at(right)[0]) right = d * RAD;
    for (let d = 100; d <= 260; d++) if (at(d * RAD)[0] < at(left)[0]) left = d * RAD;
    return {at, right, left};
  }

  const arc = (fp, from, to) => {
    const steps = Math.max(2, Math.ceil(Math.abs(to - from) / (2.5 * RAD)));
    return Array.from({length: steps + 1}, (_, i) => fp.at(from + (to - from) * i / steps));
  };

  // A wall maps u (along its foot, left to right on screen) to a floor point.
  const outerWall = (fp, from, to) => ({u: u => fp.at(from + (to - from) * u), outer: true, length: Math.abs(to - from)});
  const cutWall = (fp, angle, leftward) => {
    const [x, z] = fp.at(angle);
    return {u: u => leftward ? [x * (1 - u), z * (1 - u)] : [x * u, z * u], outer: false};
  };

  const project = (tier, [x, z], v) => [CX + x, tier.base - tier.h * v + z * K];

  // The part of a wall between heights v0 and v1; wave bends the two edges.
  function band(tier, wall, v0, v1, wave = () => 0, u0 = 0, u1 = 1) {
    const steps = 36, top = [], bottom = [];
    for (let i = 0; i <= steps; i++) {
      const u = u0 + (u1 - u0) * i / steps, p = wall.u(u);
      top.push(project(tier, p, v1 + (v1 < 1 ? wave(u, v1) : 0)));
      bottom.push(project(tier, p, v0 + (v0 > 0 ? wave(u, v0) : 0)));
    }
    return poly(top.concat(bottom.reverse()));
  }

  // --- paint --------------------------------------------------------------

  // Light across the visible outer side, as a transparent overlay over any base.
  function lighting(tier, id, gloss) {
    const fp = tier.fp, stops = [], x0 = fp.at(fp.left)[0], x1 = fp.at(fp.right)[0];
    for (let i = 0; i <= 28; i++) {
      const a = fp.left + (fp.right - fp.left) * i / 28;
      const p = fp.at(a - .02), q = fp.at(a + .02), tx = q[0] - p[0], tz = q[1] - p[1];
      const l = (tz * LIGHT[0] - tx * LIGHT[1]) / (Math.hypot(tx, tz) || 1);
      const dark = clamp((.82 - l) * .27, 0, .42);
      const spark = gloss * Math.max(0, l) ** 28 + .16 * Math.max(0, l) ** 4;
      const off = clamp((fp.at(a)[0] - x0) / (x1 - x0), 0, 1);
      stops.push(`<stop offset="${off.toFixed(3)}" stop-color="${spark > dark ? '#FFFDF6' : '#3A1E14'}" stop-opacity="${Math.abs(spark - dark).toFixed(3)}"/>`);
    }
    return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${n1(CX + x0)}" y1="0" x2="${n1(CX + x1)}" y2="0">${stops.join('')}</linearGradient>`;
  }

  // Sponge and filling, as seen where the cake is open (or left naked).
  function layers(tier, wall, v, rnd) {
    const sponge = hue('sponge', v.sponge), fillings = v.fillings.length ? v.fillings.map(f => hue('filling', f)) : [shade(sponge, -.1)];
    const phase = rnd() * TAU, wave = (u, at) => Math.sin(u * 23 + phase + at * 31) * .006 + Math.sin(u * 57 + at * 17) * .004;
    const cuts = [0, .27, .365, .635, .73, 1];
    let s = '';
    for (let k = 0; k < 5; k++) {
      const a = cuts[k], b = cuts[k + 1];
      if (k % 2) {
        const c = fillings[(k >> 1) % fillings.length];
        s += fill(band(tier, wall, a, b, wave), c);
        s += stroke(line(Array.from({length: 19}, (_, i) => project(tier, wall.u(i / 18), b - .012 + wave(i / 18, b)))), shade(c, .4), 1, ' opacity=".7"');
        let bits = '';
        if (v.fillings[(k >> 1) % fillings.length] === 'strawberry') {
          for (let i = 0; i < 9; i++) {
            const [x, y] = project(tier, wall.u(.05 + rnd() * .9), a + (b - a) * (.3 + rnd() * .4));
            bits += dot(x, y, 2.2 + rnd() * 2, 1.4 + rnd());
          }
          s += fill(bits, '#9E2238');
        }
      } else {
        s += fill(band(tier, wall, a, b, wave), sponge);
        // Browned edge under each layer, then the open crumb.
        s += fill(band(tier, wall, a, a + .022, wave), shade(sponge, -.28), ' opacity=".55"');
        let holes = '', lights = '';
        const count = Math.round((b - a) * tier.h * 4.2);
        for (let i = 0; i < count; i++) {
          const [x, y] = project(tier, wall.u(.015 + rnd() * .97), a + .025 + rnd() * (b - a - .04));
          const size = .35 + rnd() ** 3 * 1.7;
          if (rnd() < .6) holes += dot(x, y, size, size * .7);
          else lights += dot(x, y - .8, size * .8, size * .5);
        }
        s += fill(holes, shade(sponge, -.3), ' opacity=".6"') + fill(lights, shade(sponge, .35), ' opacity=".7"');
        if (v.sponge === 'carrot') {
          let flecks = '';
          for (let i = 0; i < 22; i++) {
            const [x, y] = project(tier, wall.u(.03 + rnd() * .94), a + .04 + rnd() * (b - a - .08));
            flecks += `M${n1(x)} ${n1(y)}l${n1(rnd() * 4 - 2)} ${n1(rnd() * 2 - 1)}`;
          }
          s += stroke(flecks, '#B5521C', 1.1);
        }
      }
    }
    return s;
  }

  // A stroke following the wall at a height, bowed up or down.
  const trace = (tier, wall, u0, u1, at, bend, color, width, opacity) => stroke(line(Array.from({length: 13}, (_, i) => {
    const t = i / 12;
    return project(tier, wall.u(u0 + (u1 - u0) * t), clamp(at + Math.sin(t * Math.PI) * bend, .02, .98));
  })), color, width, ` opacity="${opacity.toFixed(2)}"`);

  function texture(tier, wall, look, color, rnd) {
    const light = shade(color, .45), dark = shade(color, -.18);
    let s = '';
    if (look === 'whipped') { // combed in soft horizontal waves
      for (let k = 1; k < 9; k++) {
        const at = k / 9 + (rnd() - .5) * .025, bend = (rnd() - .5) * .035;
        s += trace(tier, wall, 0, 1, at, bend, light, 2.4, .34) + trace(tier, wall, 0, 1, at - .022, bend, dark, 1.1, .16);
      }
    } else if (look === 'buttercream') { // long, light spatula passes
      for (let k = 0; k < (wall.outer ? 18 : 5); k++) {
        const u = rnd() * .7, at = .08 + rnd() * .84, end = Math.min(1, u + .18 + rnd() * .3), bend = (rnd() - .5) * .07;
        s += trace(tier, wall, u, end, at, bend, light, 3 + rnd() * 5, .13) + trace(tier, wall, u, end, at - .04, bend, dark, .9, .11);
      }
    }
    return s;
  }

  // Semi-naked: the layers show through a thin, uneven film of frosting.
  function scrape(tier, wall, color, rnd) {
    let s = fill(band(tier, wall, 0, 1), color, ' opacity=".3"');
    for (let k = 0; k < 60; k++) {
      const u = rnd() * .86, at = .03 + rnd() * .94, end = Math.min(1, u + .06 + rnd() * .22);
      s += trace(tier, wall, u, end, at, (rnd() - .5) * .03, color, 2 + rnd() * 7, .1 + rnd() * .24);
    }
    return s;
  }

  // Beads piped around the foot of a tier.
  function beads(tier, walls, color) {
    let balls = '', glints = '';
    for (const wall of walls.filter(w => w.outer)) {
      const count = Math.max(2, Math.round(wall.length * tier.r / 8.4));
      for (let i = 0; i <= count; i++) {
        const [x, y] = project(tier, wall.u(i / count), .028);
        balls += dot(x, y, 4.3, 3.9);
        glints += dot(x - 1.3, y - 1.3, 1.4, 1.1);
      }
    }
    return fill(balls, shade(color, .12), ` stroke="${shade(color, -.18)}" stroke-width=".7"`) + fill(glints, '#FFFFFF', ' opacity=".7"');
  }

  function drip(tier, walls, color, rnd, id) {
    let s = '';
    for (const wall of walls.filter(w => w.outer)) {
      const lip = (u, at) => Math.sin(u * 37 + at) * .018;
      s += fill(band(tier, wall, .9, 1.001, lip), color);
      const margin = 10 / (wall.length * tier.r);
      let u = margin + rnd() * .04;
      while (u < 1 - margin) {
        const [x, y] = project(tier, wall.u(u), .93);
        const long = tier.h * (.1 + rnd() ** 1.5 * .5), w = 2.6 + rnd() * 2.4;
        u += (13 + rnd() * 13) / (wall.length * tier.r);
        // Not where its shoulders would stick out of the silhouette.
        if (x - w * 1.9 < CX + tier.fp.at(tier.fp.left)[0] || x + w * 1.9 > CX + tier.fp.at(tier.fp.right)[0]) continue;
        s += fill(`M${n1(x - w * 1.8)} ${n1(y)}Q${n1(x - w * .75)} ${n1(y + 3)} ${n1(x - w * .72)} ${n1(y + long - w)}` +
          `C${n1(x - w * 1.35)} ${n1(y + long + w * 1.1)} ${n1(x + w * 1.35)} ${n1(y + long + w * 1.1)} ${n1(x + w * .72)} ${n1(y + long - w)}` +
          `Q${n1(x + w * .75)} ${n1(y + 3)} ${n1(x + w * 1.8)} ${n1(y)}Z`, color);
        s += stroke(`M${n1(x - w * .3)} ${n1(y + 5)}V${n1(y + long - w * .6)}`, '#FFFFFF', 1.1, ' opacity=".32"');
      }
      s += fill(band(tier, wall, .8, 1.001), `url(#${id}-lit)`, ' opacity=".35"');
    }
    return s;
  }

  function top(tier, v, rnd, id, cut) {
    const fp = tier.fp, dripping = v.finish === 'drip';
    const color = dripping ? v.dripColor : hue('color', v.color);
    const outline = cut ? [[0, 0]].concat(arc(fp, CUT_TO, CUT_FROM + TAU)) : arc(fp, 0, TAU);
    const d = poly(outline.map(p => project(tier, p, 1)));
    let s = fill(d, shade(color, dripping ? .02 : .1)) + fill(d, `url(#${id}-top)`);
    if (v.frosting === 'buttercream' || v.frosting === 'whipped') { // a spiral left by the spatula
      let swirl = [];
      for (let i = 0; i <= 150; i++) {
        const a = i / 150 * TAU * 3.2 + rnd() * .02, k = .12 + i / 150 * .74;
        const wraps = ((a % TAU) + TAU) % TAU;
        const inside = cut && wraps > CUT_FROM - .1 && wraps < CUT_TO + .1;
        const [x, z] = fp.at(a);
        if (inside) { s += swirl.length > 1 ? stroke(line(swirl), shade(color, -.12), 1.4, ' opacity=".28"') : ''; swirl = []; continue; }
        swirl.push(project(tier, [x * k, z * k], 1));
      }
      if (swirl.length > 1) s += stroke(line(swirl), shade(color, -.12), 1.4, ' opacity=".28"');
    }
    if (dripping || v.frosting === 'ganache') {
      s += fill(dot(CX - tier.r * .28, tier.base - tier.h - tier.r * K * .3, tier.r * .34, tier.r * K * .24), `url(#${id}-spot)`);
    }
    const rim = cut ? [arc(fp, fp.left, CUT_TO), arc(fp, CUT_FROM, fp.right)] : [arc(fp, fp.left, fp.right)];
    for (const edge of rim) {
      const pts = edge.map(p => project(tier, p, 1));
      s += stroke(line(pts), shade(color, dripping ? .25 : .6), 1.6, ' opacity=".85"');
    }
    return s;
  }

  function tierMarkup(tier, v, i, id) {
    const rnd = random(97 + i * 13), fp = tier.fp, color = hue('color', v.color);
    const walls = v.cut
      ? [outerWall(fp, fp.left, CUT_TO), cutWall(fp, CUT_TO, false), cutWall(fp, CUT_FROM, true), outerWall(fp, CUT_FROM, fp.right)]
      : [outerWall(fp, fp.left, fp.right)];
    const content = {sponge: v.tiers[i].sponge, fillings: v.tiers[i].fillings};
    const gloss = v.frosting === 'ganache' ? .24 : v.frosting === 'buttercream' ? .08 : 0;
    let s = `<defs>${lighting(tier, `${id}${i}-lit`, gloss)}` +
      `<linearGradient id="${id}${i}-top" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#FFFDF6" stop-opacity=".45"/><stop offset=".55" stop-color="#FFFDF6" stop-opacity="0"/><stop offset="1" stop-color="#3A1E14" stop-opacity=".14"/></linearGradient>` +
      `<radialGradient id="${id}${i}-spot"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>`;
    s += top(tier, v, rnd, `${id}${i}`, v.cut);

    for (const wall of walls) {
      const whole = band(tier, wall, 0, 1);
      if (wall.outer) {
        if (v.finish === 'naked') s += layers(tier, wall, content, rnd) + scrape(tier, wall, color, rnd);
        else s += fill(whole, color) + texture(tier, wall, v.frosting, color, rnd);
        s += fill(whole, `url(#${id}${i}-lit)`) + fill(whole, `url(#${id}-floor)`);
      } else {
        s += layers(tier, wall, content, rnd);
        const skin = v.finish === 'naked' ? .015 : .055;
        s += fill(band(tier, wall, 1 - skin, 1), v.finish === 'drip' ? v.dripColor : color);
        // Frosting thickness at the rim, where the knife went through.
        const width = v.finish === 'naked' ? .015 : .06, edge = wall.u(0)[0] === 0 && wall.u(0)[1] === 0;
        s += fill(band(tier, wall, 0, 1, undefined, edge ? 1 - width : 0, edge ? 1 : width), color);
        // The left face turns away from the light.
        s += fill(whole, '#3A1E14', ` opacity="${edge ? .04 : .16}"`) + fill(whole, `url(#${id}-floor)`);
        s += stroke(line([project(tier, wall.u(edge ? 1 : 0), 0), project(tier, wall.u(edge ? 1 : 0), 1)]), shade(color, .45), 1, ' opacity=".8"');
      }
    }
    if (v.finish === 'drip') s += drip(tier, walls, v.dripColor, rnd, `${id}${i}`);
    if (v.finish === 'smooth' && (v.frosting === 'whipped' || v.frosting === 'buttercream')) s += beads(tier, walls, color);
    return s;
  }

  // Soft shadow a tier casts on the one below it.
  function ledgeShadow(lower, upper) {
    let s = '';
    for (const [grow, opacity] of [[1.13, .06], [1.08, .08], [1.035, .12]]) {
      s += fill(poly(arc(upper.fp, 0, TAU).map(([x, z]) => project(lower, [x * grow + 3, z * grow], 1))), '#3A1E14', ` opacity="${opacity}"`);
    }
    return s;
  }

  // --- stand --------------------------------------------------------------

  function stand(rx, id) {
    const ry = rx * (K + .02), y = GROUND + 2, foot = y + ry + 40;
    return `<defs><linearGradient id="${id}-china" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#E9DECF"/><stop offset=".28" stop-color="#FFFEFB"/><stop offset=".62" stop-color="#F6EFE4"/><stop offset="1" stop-color="#D3C3AE"/></linearGradient>` +
      `<linearGradient id="${id}-gold" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8C6A2F"/><stop offset=".25" stop-color="#F1DCA2"/><stop offset=".55" stop-color="#B8944F"/><stop offset=".78" stop-color="#E9CF8C"/><stop offset="1" stop-color="#7D5D28"/></linearGradient>` +
      `<radialGradient id="${id}-shadow"><stop offset="0" stop-color="#4A2C1C" stop-opacity=".3"/><stop offset=".7" stop-color="#4A2C1C" stop-opacity=".1"/><stop offset="1" stop-color="#4A2C1C" stop-opacity="0"/></radialGradient></defs>` +
      fill(dot(CX + 8, foot + 5, rx * .78, 16), `url(#${id}-shadow)`) +
      // foot and stem
      fill(`M${CX - 20} ${y + ry}C${CX - 13} ${y + ry + 20} ${CX - 22} ${foot - 12} ${CX - rx * .42} ${foot}Q${CX} ${foot + 15} ${CX + rx * .42} ${foot}C${CX + 22} ${foot - 12} ${CX + 13} ${y + ry + 20} ${CX + 20} ${y + ry}Z`, `url(#${id}-china)`) +
      stroke(`M${n1(CX - rx * .42)} ${foot}Q${CX} ${foot + 15} ${n1(CX + rx * .42)} ${foot}`, `url(#${id}-gold)`, 2.4) +
      // plate: edge, then surface, with a gold thread around it
      fill(`M${n1(CX - rx)} ${y}v7A${n1(rx)} ${n1(ry)} 0 0 0 ${n1(CX + rx)} ${y + 7}v-7Z`, `url(#${id}-china)`) +
      stroke(`M${n1(CX - rx)} ${y + 7}A${n1(rx)} ${n1(ry)} 0 0 0 ${n1(CX + rx)} ${y + 7}`, `url(#${id}-gold)`, 2.2) +
      fill(dot(CX, y, rx, ry), `url(#${id}-china)`) +
      stroke(dot(CX, y, rx - 5, ry - 3), `url(#${id}-gold)`, 1.1);
  }

  // --- decorations --------------------------------------------------------

  const place = (x, y, scale, turn, inner) =>
    `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(turn)}) scale(${scale.toFixed(2)})">${inner}</g>`;

  const berry = (() => {
    let seeds = '', glints = '';
    for (const [x, y] of [[-6, -15], [1, -17], [7, -14], [-8, -9], [-2, -11], [4, -9], [9, -8], [-5, -4], [2, -3], [7, -2], [-1, 3], [-6, 1], [4, 3]]) {
      seeds += dot(x, y, .75, 1.1);
      glints += dot(x - .4, y - .7, .35);
    }
    return id => fill(dot(2, 7, 11, 3.5), '#3A1E14', ' opacity=".22"') +
      fill('M0 8C-6 6-13-5-12.5-12C-12-19-6-21-1-19C4-21 12-20 12.5-13C13-5 7 5 0 8Z', `url(#${id}-berry)`) +
      fill(seeds, '#F3CF7A', ' opacity=".9"') + fill(glints, '#7E1126', ' opacity=".5"') +
      stroke('M-8.5-13C-9-8-7-3-4 0', '#FFFFFF', 1.8, ' opacity=".45"') +
      fill('M0-18C-3-21-8-23-12-21C-9-19-9-17-10-14C-7-17-4-17-2-15C-1-17 1-17 2-14C4-17 7-17 10-15C9-18 10-20 12-22C8-23 3-21 0-18Z', '#4F7B3A') +
      stroke('M0-19C0-22 1-24 3-25', '#5C7F3F', 1.8);
  })();

  const leaf = (turn, scale) => `<g transform="rotate(${turn}) scale(${scale})">` +
    fill('M0 0C6-8 17-9 27-1C17 8 6 7 0 0Z', '#7E9468') + fill('M0 0C8 1 18 1 27-1C17 8 6 7 0 0Z', '#66805A') +
    stroke('M2 0C10 0 18 0 24-1', '#A9BA91', .8) + '</g>';

  function bloom(id, tone) {
    const petal = 'M0 0C-7-3-9.5-11-6-14.5C-3-17-1-14 0-13C1-14 3-17 6-14.5C9.5-11 7-3 0 0Z';
    const ring = (count, size, turn, color) => Array.from({length: count}, (_, i) =>
      `<g transform="rotate(${turn + i * 360 / count}) scale(${size})">${fill(petal, color, ` stroke="${tone[2]}" stroke-width=".6"`)}${fill(petal, `url(#${id}-petal)`)}</g>`).join('');
    let pollen = '';
    for (let i = 0; i < 9; i++) pollen += dot(Math.cos(i * 2.4) * (1 + i * .3), Math.sin(i * 2.4) * (1 + i * .3), 1);
    // flattened, as seen from the same height as the cake
    return `<g transform="scale(1 .74)">${ring(6, 1.12, 8, tone[0])}${ring(5, .82, 40, tone[1])}${ring(4, .52, 15, tone[0])}${fill(pollen, '#C29A45')}</g>`;
  }
  const BLUSH = ['#F0C3C8', '#E8A9B2', '#C9808B'], CREAM = ['#FFF8EC', '#F8E9D2', '#D3BC98'];

  // A bouquet: leaves underneath, one large bloom and two smaller ones.
  const bouquet = (id, scale) => leaf(188, 1.05) + leaf(338, .95) + leaf(55, .8) +
    `<g transform="translate(-17 3) scale(.68)">${bloom(id, CREAM)}</g>` +
    `<g transform="translate(15 5) scale(.62)">${bloom(id, BLUSH)}</g>` +
    `<g transform="translate(0 -5) scale(${scale})">${bloom(id, BLUSH)}</g>` +
    fill(dot(24, 0, 2.4) + dot(28, 4, 1.8) + dot(-27, -2, 2), '#FFF8EC', ' stroke="#D3BC98" stroke-width=".5"');

  const pearl = (x, y, r, id) => fill(dot(x + 1, y + r * .8, r, r * .45), '#3A1E14', ' opacity=".2"') +
    fill(dot(x, y, r), `url(#${id}-pearl)`);

  const candle = id => fill(dot(1, 1, 7, 2.5), '#3A1E14', ' opacity=".25"') +
    fill('M-3.5 0L-2.8-46Q0-48.5 2.8-46L3.5 0Q0 2 -3.5 0Z', '#FBF3E3', ' stroke="#D9C7A6" stroke-width=".5"') +
    stroke('M-3.4-5L3.3-12M-3.2-17L3.1-24M-3.1-29L3-36M-2.9-40L2.8-45', '#C29A45', 2) +
    stroke('M-1.8-44V-2', '#FFFFFF', 1, ' opacity=".7"') + stroke('M0-47q1-2.5 0-5', '#4A2C1C', 1) +
    fill(dot(0, -60, 17), `url(#${id}-glow)`) +
    fill('M0-70C5-63 6.5-58 4.5-54.5C2.5-51.5-2.5-51.5-4.5-54.5C-6.5-58-3-63 0-70Z', '#F7A936') +
    fill('M0-62C2.5-58.5 3-56 2-54.5C1-53-1-53-2-54.5C-3-56-2-58.5 0-62Z', '#FFF3B8');

  const decorationDefs = id => `<radialGradient id="${id}-berry" cx=".35" cy=".32" r=".75"><stop offset="0" stop-color="#F0606B"/><stop offset=".55" stop-color="#C8253F"/><stop offset="1" stop-color="#861229"/></radialGradient>` +
    `<radialGradient id="${id}-petal" cx=".5" cy="1" r=".9"><stop offset="0" stop-color="#8E3B4A" stop-opacity=".38"/><stop offset=".7" stop-color="#8E3B4A" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".35"/></radialGradient>` +
    `<radialGradient id="${id}-pearl" cx=".34" cy=".3" r=".75"><stop offset="0" stop-color="#FFF8DC"/><stop offset=".4" stop-color="#E2C275"/><stop offset="1" stop-color="#856124"/></radialGradient>` +
    `<radialGradient id="${id}-glow"><stop offset="0" stop-color="#FFD27A" stop-opacity=".6"/><stop offset="1" stop-color="#FFD27A" stop-opacity="0"/></radialGradient>`;

  function decorations(tiers, v, id) {
    const kinds = new Set(v.decorations), upper = tiers[tiers.length - 1], rnd = random(7);
    // A spot on a tier: angle on the floor plan, distance from the centre (0–1).
    const spot = (tier, deg, reach) => {
      const [x, z] = tier.fp.at(deg * RAD);
      return project(tier, [x * reach, z * reach], 1);
    };
    const missing = deg => {
      const a = ((deg % 360) + 360) % 360;
      return v.cut && a > CUT_FROM / RAD - 6 && a < CUT_TO / RAD + 6;
    };
    const size = clamp(upper.r / 90, .86, 1.12);
    const items = []; // painted from the back to the front
    const flat = tiers.map(() => ''); // lying on each tier

    if (kinds.has('sprinkles')) {
      const colors = ['#C9808B', '#C29A45', '#FFF8EC', '#7E9468', '#8E3B4A'];
      tiers.forEach((tier, level) => {
        const above = tiers[level + 1], groups = colors.map(() => ''), pearls = [];
        const from = above ? above.r / tier.r + .06 : 0;
        for (let i = 0; i < (above ? 70 : 120); i++) {
          const deg = rnd() * 360, reach = from + Math.sqrt(rnd()) * (.93 - from), turn = rnd() * Math.PI;
          const [x, y] = spot(tier, deg, reach);
          if (missing(deg)) continue;
          if (i % 17 === 0) pearls.push([x, y, 2.2]);
          else groups[i % colors.length] += `M${n1(x)} ${n1(y)}l${n1(Math.cos(turn) * 4.2)} ${n1(Math.sin(turn) * 2.4)}`;
        }
        flat[level] = groups.map((d, i) => stroke(d, colors[i], 2.1)).join('') + pearls.map(p => pearl(...p, id)).join('');
      });
    }

    if (kinds.has('generic')) {
      for (let deg = 0; deg < 360; deg += 12) {
        if (missing(deg) || (kinds.has('flowers') && deg > 135 && deg < 200)) continue;
        const [x, y] = spot(upper, deg, .86);
        items.push([y, pearl(x, y - 2, (deg % 24 ? 2.6 : 4) * size, id)]);
      }
    }

    const flowers = kinds.has('flowers');
    if (kinds.has('strawberries')) {
      for (let k = 0; k < 10; k++) {
        const deg = k * 36 + 12;
        if (missing(deg) || (flowers && deg > 120 && deg < 235)) continue;
        const [x, y] = spot(upper, deg, kinds.has('generic') ? .6 : .68);
        items.push([y, place(x, y - 4, size * (.86 + rnd() * .2), (rnd() - .5) * 26, berry(id))]);
      }
    }

    if (flowers) {
      const [x, y] = spot(upper, v.cut ? 186 : 160, .6);
      items.push([y + 2, place(x, y - 4, size * 1.12, -4, bouquet(id, 1.12))]);
      const [bx, by] = spot(upper, 318, .6);
      items.push([by, place(bx, by - 2, size * .78, 8, leaf(200, .8) + leaf(345, .8) + bloom(id, CREAM))]);
      if (tiers.length > 1) { // a second arrangement spills onto the bottom tier
        const low = tiers[0], [lx, ly] = spot(low, 22, (1 + tiers[1].r / low.r) / 2);
        items.push([ly + 400, place(lx - 4, ly - 2, size * .95, 10, bouquet(id, 1))]);
      }
    }

    if (kinds.has('candle')) {
      const [x, y] = project(upper, [0, v.cut ? -upper.r * .22 : 0], 1);
      items.push([y, place(x, y, 1.05, 0, candle(id))]);
    }

    return {flat, standing: items.sort((a, b) => a[0] - b[0]).map(i => i[1]).join('')};
  }

  // --- assembly -----------------------------------------------------------

  // The same cake taken apart: every layer lifted, frosting on top of each tier.
  function takenApart(target, v, radii, heights, id) {
    const rnd = random(11), gap = v.tiers.length > 2 ? 9 : 13;
    let y = GROUND, s = '', last;
    v.tiers.forEach((tier, i) => {
      const fp = footprint(v.shape, radii[i]), sponge = hue('sponge', tier.sponge);
      const slabs = LAYERS.slice(1).map((end, k) => {
        const chosen = tier.fillings[(k >> 1) % (tier.fillings.length || 1)];
        const color = k % 2 ? (chosen ? hue('filling', chosen) : shade(sponge, -.12)) : sponge;
        return {h: (end - LAYERS[k]) * heights[i], color, crumb: !(k % 2)};
      });
      slabs.push({h: 7, color: v.finish === 'drip' ? v.dripColor : hue('color', v.color), crumb: false});
      s += `<defs>${lighting({fp}, `${id}${i}-lit`, 0)}</defs>`;
      for (const slab of slabs) {
        const t = {fp, h: slab.h, base: y, r: radii[i]}, wall = outerWall(fp, fp.left, fp.right);
        s += fill(band(t, wall, 0, 1), slab.color) + fill(band(t, wall, 0, 1), `url(#${id}${i}-lit)`);
        s += fill(poly(arc(fp, 0, TAU).map(p => project(t, p, 1))), shade(slab.color, .16));
        if (slab.crumb) {
          let holes = '';
          for (let k = 0; k < 90; k++) {
            const a = rnd() * TAU, reach = Math.sqrt(rnd()) * .94, [x, z] = fp.at(a);
            const [px, py] = project(t, [x * reach, z * reach], 1);
            holes += dot(px, py, .5 + rnd() * 1.4, .4 + rnd() * .7);
          }
          s += fill(holes, shade(slab.color, -.22), ' opacity=".5"');
        }
        y -= slab.h + gap;
      }
      last = {fp, h: 7, base: y + 7 + gap, r: radii[i]};
      y -= gap;
    });
    s += decorations([last], v, id).standing;
    return {markup: s, top: y};
  }

  // v: {shape, mode, color, finish, frosting, decorations: [look],
  //     tiers: [{sponge, fillings: [look]}]}, bottom tier first.
  // id keeps gradient names apart when two cakes are on the same page.
  function render(target, v, id = 'cake') {
    const n = v.tiers.length;
    if (!n) { // nothing chosen yet: the stand waits
      target.setAttribute('viewBox', '44 196 312 244');
      target.innerHTML = `<g>${stand(146, id)}</g>`;
      return;
    }
    const radii = RADII[n - 1], heights = HEIGHTS[n - 1];
    let base = GROUND;
    const tiers = radii.map((r, i) => {
      const t = {r, h: heights[i], base, fp: footprint(v.shape, r)};
      base -= t.h;
      return t;
    });
    const look = {...v, cut: v.mode === 'cut', dripColor: dripColor(v.color)};
    const plate = radii[0] + 30;

    let s = `<defs><linearGradient id="${id}-floor" x1="0" y1="0" x2="0" y2="1"><stop offset=".6" stop-color="#3A1E14" stop-opacity="0"/><stop offset="1" stop-color="#3A1E14" stop-opacity=".16"/></linearGradient>${decorationDefs(id)}</defs>`;
    s += stand(plate, id);
    s += fill(poly(arc(tiers[0].fp, 0, TAU).map(([x, z]) => project(tiers[0], [x * 1.04 + 4, z * 1.04], 0))), '#3A1E14', ' opacity=".13"');
    if (v.mode === 'layers') {
      const apart = takenApart(target, look, radii, heights, id);
      const floor = GROUND + plate * (K + .02) + 66;
      target.setAttribute('viewBox', `${CX - plate - 8} ${n1(apart.top - 40)} ${(plate + 8) * 2} ${n1(floor - apart.top + 40)}`);
      target.innerHTML = `<g>${s}${apart.markup}</g>`;
      return;
    }
    const deco = decorations(tiers, look, id);
    tiers.forEach((tier, i) => {
      if (i) s += ledgeShadow(tiers[i - 1], tier);
      s += tierMarkup(tier, look, i, id) + deco.flat[i];
    });
    s += deco.standing;

    // Frame what was drawn, so a small cake is not lost in the box.
    const roof = base - radii[n - 1] * K - (v.decorations.includes('candle') ? 68 : 34);
    const bottom = GROUND + plate * (K + .02) + 66;
    target.setAttribute('viewBox', `${CX - plate - 8} ${n1(roof)} ${(plate + 8) * 2} ${n1(bottom - roof)}`);
    target.innerHTML = `<g>${s}</g>`;
  }
  return {render};
})();
