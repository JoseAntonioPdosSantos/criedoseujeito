// A number or letter cake: two layers of sponge cut in that shape, cream piped
// between them and on top. Which digit or letter comes from what was typed.
import {BoxGeometry, type BufferGeometry, CylinderGeometry, type Group, LatheGeometry, type Material, Vector2} from 'three';
import {hue, shade, type Spec} from './shared';
import type {Surface, Tools} from './toppings';

// Strokes on a grid 2 wide and 4 tall, one string of points per stroke.
const FONT: Record<string, string> = {
  0: '00 20 24 04 00', 1: '03 14 10', 2: '04 24 22 00 20', 3: '04 24 20 00|22 02', 4: '04 02 22|24 20', 5: '24 04 02 22 20 00',
  6: '24 04 00 20 22 02', 7: '04 24 10', 8: '00 20 24 04 00|02 22', 9: '22 02 04 24 20 00',
  A: '00 03 14 23 20|02 22', B: '00 04 14 23 12 21 10 00|02 12', C: '24 04 00 20', D: '00 04 14 23 21 10 00', E: '24 04 00 20|02 12',
  F: '24 04 00|02 12', G: '24 04 00 20 22 12', H: '04 00|24 20|02 22', I: '04 24|14 10|00 20', J: '24 21 10 01', K: '04 00|24 02 20',
  L: '04 00 20', M: '00 04 12 24 20', N: '00 04 20 24', O: '00 20 24 04 00', P: '00 04 24 22 02', Q: '00 20 24 04 00|11 20',
  R: '00 04 24 22 02 20', S: '24 04 02 22 20 00', T: '04 24|14 10', U: '04 00 20 24', V: '04 10 24', W: '04 00 12 20 24',
  X: '00 24|04 20', Y: '04 12 24|12 10', Z: '04 24 00 20',
};

export function glyphOf(shape: string, text = ''): string {
  const found = shape === 'number' ? /\d/.exec(text)?.[0] : /[A-Za-z]/.exec(text.normalize('NFD'))?.[0]?.toUpperCase();
  return found ?? (shape === 'number' ? '1' : 'A');
}

/** Builds the cake and answers where its decorations go. */
export function glyphCake(spec: Spec, tools: Tools, parent: Group): Surface {
  const {add, standard, glossy} = tools;
  const strokes = FONT[glyphOf(spec.shape, spec.text)].split('|').map(s => s.split(' ').map(p => [
    Number(p[0]) * .58, (2 - Number(p[1])) * .48] as const)); // x across, z towards the viewer
  // Centred on the plate, whatever the width of the sign.
  const across = strokes.flat().map(p => p[0]), middleX = (Math.min(...across) + Math.max(...across)) / 2;
  for (const stroke of strokes) stroke.forEach((p, i) => { stroke[i] = [p[0] - middleX, p[1]]; });
  const sponge = standard(hue('sponge', spec.tiers[0]?.sponge ?? 'vanilla'), .9);
  const filling = spec.tiers[0]?.fillings[0];
  const cream = glossy(filling ? hue('filling', filling) : shade(hue('color', spec.color), .2), .5);
  const wide = .34;
  const slab = (y: number, h: number, material: Material) => {
    for (const stroke of strokes) {
      stroke.forEach(([x, z], i) => {
        add(new CylinderGeometry(wide / 2, wide / 2, h, 24), material, parent).position.set(x, y, z);
        const next = stroke[i + 1];
        if (!next) return;
        const bar: BufferGeometry = new BoxGeometry(wide, h, Math.hypot(next[0] - x, next[1] - z));
        const made = add(bar, material, parent);
        made.position.set((x + next[0]) / 2, y, (z + next[1]) / 2);
        made.rotation.y = Math.atan2(next[0] - x, next[1] - z);
      });
    }
  };
  // Dollops along the strokes, evenly spaced.
  const spots: [number, number][] = [];
  for (const stroke of strokes) {
    for (let i = 0; i < stroke.length - 1; i++) {
      const [x, z] = stroke[i], [nx, nz] = stroke[i + 1], steps = Math.max(1, Math.round(Math.hypot(nx - x, nz - z) / .19));
      for (let k = 0; k < steps; k++) spots.push([x + (nx - x) * k / steps, z + (nz - z) * k / steps]);
    }
    spots.push([...stroke[stroke.length - 1]] as [number, number]);
  }
  const dollop = (y: number, material: Material) => {
    const profile = [[0, 0], [.085, .005], [.09, .03], [.06, .045], [.066, .065], [.032, .085], [0, .12]].map(([x, h]) => new Vector2(x, h));
    for (const [x, z] of spots) add(new LatheGeometry(profile, 9), material, parent).position.set(x, y, z);
  };
  slab(.07, .13, sponge);
  dollop(.135, cream);
  slab(.29, .13, sponge);
  const top = standard(shade(hue('color', spec.color), .15), .75);
  dollop(.355, top);
  const middle = spots[Math.floor(spots.length / 2)];
  return {
    at: (u, v) => { const [x, z] = spots[Math.floor(u * spots.length) % spots.length]; return [x + (v - .5) * .08, .44, z + (v - .5) * .08]; },
    skip: () => false,
    middle: [middle[0], .44, middle[1]],
    radius: .8,
  };
}
