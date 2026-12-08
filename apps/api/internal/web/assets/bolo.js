'use strict';
// Drawing only: it receives the platform's look keys, never prices or text typed
// by the shop, so nothing from the catalogue becomes markup.
const COLORS = {
  sponge: {generic: '#D9B98C', vanilla: '#EBCB8B', chocolate: '#6B4030', 'red-velvet': '#9C3440', carrot: '#D98B3A'},
  filling: {generic: '#E8D5B0', brigadeiro: '#43241A', 'milk-powder': '#F3E6BF', strawberry: '#D9667A', 'dulce-de-leche': '#B9793B'},
  color: {ivory: '#F7EEDC', rose: '#E8B7BC', cocoa: '#5A362A', blue: '#BCD0DC', green: '#C3D3B8'},
};

const Cake = (() => {
  const hue = (group, key) => COLORS[group][key] || COLORS[group].generic || COLORS[group].ivory;
  const shade = (hex, f) => '#' + [1, 3, 5].map(i => {
    const c = parseInt(hex.slice(i, i + 2), 16), v = f < 0 ? c * (1 + f) : c + (255 - c) * f;
    return Math.round(v).toString(16).padStart(2, '0');
  }).join('');

  // v: {shape, cut, color, finish, decorations: [look], tiers: [{sponge, fillings: [look]}]}
  function svg(v) {
    const n = v.tiers.length, round = v.shape === 'round';
    const widths = [[110], [120, 82], [128, 94, 62]][n - 1], h = [96, 76, 62][n - 1];
    let y = 290;
    const tiers = widths.map((rx, i) => { const t = {i, cx: 180, rx, ry: rx * .24, h, y}; y -= h; return t; });
    const frosting = hue('color', v.color);
    const filling = (i, k) => { const f = v.tiers[i].fillings; return f.length ? hue('filling', f[k % f.length]) : '#F4ECDF'; };

    const edge = (t, x) => t.y - t.h + (round ? t.ry * Math.sqrt(Math.max(0, 1 - ((x - t.cx) / t.rx) ** 2)) : 0);
    const topPath = ({cx, rx, ry, y, h}) => round
      ? `M${cx - rx} ${y - h}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0Z`
      : `M${cx - rx} ${y - h}H${cx + rx}L${cx + rx * .84} ${y - h - ry * 1.3}H${cx - rx * .84}Z`;
    const sidePath = ({cx, rx, ry, y, h}) => round
      ? `M${cx - rx} ${y - h}V${y}A${rx} ${ry} 0 0 0 ${cx + rx} ${y}V${y - h}Z`
      : `M${cx - rx} ${y - h}H${cx + rx}V${y}H${cx - rx}Z`;
    const band = ({cx, rx, ry}, from, to) => round
      ? `M${cx - rx} ${from}A${rx} ${ry} 0 0 0 ${cx + rx} ${from}V${to}A${rx} ${ry} 0 0 1 ${cx - rx} ${to}Z`
      : `M${cx - rx} ${from}H${cx + rx}V${to}H${cx - rx}Z`;

    function outside(t) {
      let s = `<path d="${sidePath(t)}" fill="${frosting}"/>`;
      if (v.finish === 'naked') {
        const step = t.h / 5;
        for (let k = 0; k < 5; k++) {
          s += `<path d="${band(t, t.y - t.h + k * step, t.y - t.h + (k + 1) * step)}" fill="${k % 2 ? filling(t.i, k >> 1) : hue('sponge', v.tiers[t.i].sponge)}" opacity=".85"/>`;
        }
      }
      s += `<path d="${sidePath(t)}" fill="url(#vol)"/><path d="${topPath(t)}" fill="${shade(frosting, .18)}" stroke="${shade(frosting, -.12)}"/>`;
      if (v.finish === 'drip') {
        const c = v.color === 'cocoa' ? '#F3E6BF' : '#43241A', steps = 40;
        let d = `M${t.cx - t.rx} ${edge(t, t.cx - t.rx)}`;
        for (let k = 0; k <= steps; k++) { const x = t.cx - t.rx + k * 2 * t.rx / steps; d += `L${x} ${edge(t, x)}`; }
        for (let k = steps; k >= 0; k--) {
          const x = t.cx - t.rx + k * 2 * t.rx / steps, drop = k % 4 === 2 ? [24, 14, 30, 18][(k >> 2) % 4] : 6;
          d += `Q${x + t.rx / steps} ${edge(t, x) + drop * 1.35} ${x} ${edge(t, x) + 5}`;
        }
        s += `<path d="${d}Z" fill="${c}"/><path d="${topPath(t)}" fill="${c}"/>`;
      }
      return s;
    }

    function inside(t) {
      const x = t.cx - t.rx, w = t.rx * 2, skin = v.finish === 'naked' ? 2 : 7, sponge = hue('sponge', v.tiers[t.i].sponge);
      let s = `<rect x="${x}" y="${t.y - t.h}" width="${w}" height="${t.h}" rx="3" fill="${frosting}" stroke="${shade(frosting, -.2)}"/>`;
      let top = t.y - t.h + skin;
      [3, 1, 3, 1, 3].forEach((part, k) => {
        const height = (t.h - skin * 2) * part / 11;
        s += `<rect x="${x + skin}" y="${top}" width="${w - skin * 2}" height="${height}" fill="${k % 2 ? filling(t.i, k >> 1) : sponge}"/>`;
        top += height;
      });
      return s;
    }

    function decoration(t, kind, index) {
      const top = t.y - t.h, spots = [];
      if (kind === 'none') return '';
      if (kind === 'candle') {
        return `<rect x="${t.cx - 4}" y="${top - 38}" width="8" height="36" rx="2" fill="#9E4A52"/><path d="M${t.cx} ${top - 54}q9 11 0 16q-9-5 0-16" fill="#F2A93B"/>`;
      }
      for (let k = 0; k < 9; k++) {
        const a = (k / 9) * Math.PI * 2 + index * .35, reach = .7 - index * .18;
        // The cut view has no visible top: decorations rest on the edge.
        spots.push(v.cut ? [t.cx - t.rx * .8 + k * t.rx * .2, top - 4 - index * 6]
          : [t.cx + Math.cos(a) * t.rx * reach, top - (round ? 0 : t.ry * .65) + Math.sin(a) * t.ry * reach * .9]);
      }
      spots.sort((a, b) => a[1] - b[1]);
      return spots.map(([x, y], k) => {
        if (kind === 'strawberries') return `<path d="M${x} ${y + 4}c-9-6-11-14-5-17 3-2 5 0 5 0s2-2 5 0c6 3 4 11-5 17Z" fill="#C4384B"/><path d="M${x - 5} ${y - 13}l5 3 5-3-5-2Z" fill="#4C7A45"/>`;
        if (kind === 'flowers') {
          return [0, 1, 2, 3, 4].map(p => `<circle cx="${x + Math.cos(p * 1.257) * 5}" cy="${y - 5 + Math.sin(p * 1.257) * 4}" r="4" fill="${k % 2 ? '#F4D3D7' : '#FFFDF9'}" stroke="#9E4A52" stroke-width=".5"/>`).join('') + `<circle cx="${x}" cy="${y - 5}" r="2.5" fill="#B08D4F"/>`;
        }
        if (kind === 'sprinkles') {
          return [0, 1, 2, 3, 4, 5].map(p => `<rect x="${x - 12 + ((p * 7 + k * 5) % 22)}" y="${y - 5 + ((p * 3 + k) % 7)}" width="6" height="2.4" rx="1.2" transform="rotate(${(p * 47 + k * 31) % 180} ${x} ${y})" fill="${['#9E4A52', '#B08D4F', '#4C7A45', '#2F5675'][(p + k) % 4]}"/>`).join('');
        }
        return `<circle cx="${x}" cy="${y - 3}" r="3.5" fill="#B08D4F"/>`;
      }).join('');
    }

    return `<defs><linearGradient id="vol"><stop offset="0" stop-color="#2E1E17" stop-opacity=".22"/><stop offset=".35" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#2E1E17" stop-opacity=".28"/></linearGradient></defs>` +
      `<ellipse cx="180" cy="300" rx="162" ry="30" fill="#FFFDF9" stroke="#E4D8C8"/><g>${tiers.map(v.cut ? inside : outside).join('')}${v.decorations.map((d, i) => decoration(tiers[n - 1], d, i)).join('')}</g>`;
  }
  return {svg};
})();
