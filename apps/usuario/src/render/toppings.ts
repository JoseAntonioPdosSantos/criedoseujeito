// What goes on top: each complement and ornament a shop sells, over any surface.
// Flowers, pearls, strawberries, confetti and the candle of the layer cakes are
// richer and live in model.ts.
import {
  BoxGeometry, BufferGeometry, CapsuleGeometry, CircleGeometry, Color, CylinderGeometry, DodecahedronGeometry, DoubleSide, ExtrudeGeometry, type Group,
  LatheGeometry, type Material, Mesh, MeshStandardMaterial, PlaneGeometry, Shape, SphereGeometry, TorusGeometry, Vector2,
} from 'three';
import {random} from './shared';
import {canvas} from './textures';

export interface Surface {
  /** A point of the top: u runs around (0 to 1), v from the inner edge to the rim. */
  at(u: number, v: number): [x: number, y: number, z: number];
  /** True where the top is missing (the cut slice). */
  skip(x: number, z: number): boolean;
  /** A point of the side, for what is stuck on it; u runs around. */
  side?(u: number, v: number): [x: number, y: number, z: number] | null;
  /** Where one tall ornament stands. */
  middle: [number, number, number];
  radius: number;
}
export interface Tools {
  add(geometry: BufferGeometry, material: Material, parent: Group): Mesh;
  standard(color: string, roughness?: number, extra?: object): Material;
  glossy(color: string, roughness?: number): Material;
  group(): Group;
  own<T extends {dispose(): void}>(thing: T): T;
}

// The kinds model.ts draws in its own, richer way; all the others are drawn here.
export const RICH = ['strawberries', 'flowers', 'sprinkles', 'candle', 'generic'];

// A sign with writing on it: what the customer typed, or a word of the event.
function label(tools: Tools, parent: Group, text: string, at: [number, number, number], width: number, paper = '#FFF9EE', ink = '#5A2A4A') {
  const words = text.split(/\s+/), lines: string[] = [''];
  for (const word of words) {
    const last = lines[lines.length - 1];
    if (last && (last + ' ' + word).length > 14 && lines.length < 3) lines.push(word);
    else lines[lines.length - 1] = last ? `${last} ${word}` : word;
  }
  const height = width * (.28 + lines.length * .2);
  const map = tools.own(canvas(512, Math.round(512 * height / width), (ctx, w, h) => {
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#C9A14A';
    ctx.lineWidth = 14;
    ctx.strokeRect(14, 14, w - 28, h - 28);
    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const size = Math.min(78, (w - 70) / Math.max(...lines.map(l => l.length || 1)) * 1.8, (h - 40) / lines.length * .8);
    ctx.font = `700 ${size}px sans-serif`;
    lines.forEach((l, i) => ctx.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * size * 1.15, w - 60));
  }, true));
  const material = tools.own(new MeshStandardMaterial({map, roughness: .8, side: DoubleSide}));
  const sign = tools.add(new PlaneGeometry(width, height), material, parent);
  sign.position.set(at[0], at[1] + height / 2, at[2]);
  return height;
}

export function topping(spec: string, on: Surface, tools: Tools, parent: Group, text = ''): void {
  const [kind, variant = ''] = spec.split(':');
  const rnd = random(kind.length * 977 + kind.charCodeAt(0));
  const {add, standard, glossy} = tools;
  const area = Math.min(1.6, Math.max(.45, on.radius * on.radius));
  // Spreads n pieces over the top, evenly enough and always the same.
  const scatter = (n: number, make: () => Mesh | Group, lift: number, tilt = true) => {
    const count = Math.round(n * area);
    for (let k = 0; k < count; k++) {
      const [x, y, z] = on.at((k * .618 + rnd() * .05) % 1, Math.sqrt((k + .5) / count) * .94 + rnd() * .04);
      if (on.skip(x, z)) continue;
      const piece = make();
      piece.position.set(x, y + lift, z);
      if (tilt) piece.rotation.set((rnd() - .5) * .9, rnd() * Math.PI * 2, (rnd() - .5) * .9);
    }
  };
  const mesh = (geometry: BufferGeometry, material: Material) => add(geometry, material, parent);
  const at = (part: BufferGeometry, material: Material, x: number, y: number, z: number, into = parent) => {
    const made = add(part, material, into);
    made.position.set(x, y, z);
    return made;
  };
  const holder = (x: number, y: number, z: number) => {
    const made = tools.group();
    made.position.set(x, y, z);
    parent.add(made);
    return made;
  };
  const [mx, my, mz] = on.middle;

  // Pieces set around the top, a little in from the edge.
  const ringed = (n: number, make: (x: number, y: number, z: number, k: number) => void, v = .72) => {
    for (let k = 0; k < n; k++) {
      const [x, y, z] = on.at((k + .5) / n, v);
      if (!on.skip(x, z)) make(x, y, z, k);
    }
  };
  const ball = (r: number, m: Material, x: number, y: number, z: number, into = parent) => at(new SphereGeometry(r, 16, 12), m, x, y, z, into);
  const star = (r: number) => {
    const shape = new Shape();
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI / 5 + Math.PI / 2, d = i % 2 ? r * .42 : r;
      if (i) shape.lineTo(Math.cos(a) * d, Math.sin(a) * d); else shape.moveTo(Math.cos(a) * d, Math.sin(a) * d);
    }
    return new ExtrudeGeometry(shape, {depth: .02, bevelEnabled: false});
  };
  const heart = () => {
    const shape = new Shape();
    shape.moveTo(0, -.07);
    shape.bezierCurveTo(-.11, 0, -.06, .09, 0, .035);
    shape.bezierCurveTo(.06, .09, .11, 0, 0, -.07);
    return new ExtrudeGeometry(shape, {depth: .025, bevelEnabled: false});
  };
  const stick = (x: number, y: number, z: number, h: number) => at(new CylinderGeometry(.006, .006, h, 6), standard('#C9A26B', .8), x, y + h / 2, z);

  if (kind === 'fruit') {
    const shiny = (c: string) => glossy(c, .3);
    if (variant === 'grape' || variant === 'blueberry') {
      const m = shiny(variant === 'grape' ? '#6E2E7A' : '#33407E'), r = variant === 'grape' ? .052 : .04;
      ringed(9, (x, y, z) => { for (let i = 0; i < 4; i++) ball(r, m, x + Math.cos(i * 2) * r, y + r + (i > 2 ? r : 0), z + Math.sin(i * 2) * r); });
    } else if (variant === 'cherry') {
      const m = shiny('#A30F2D'), stem = standard('#5E7D33', .7);
      ringed(10, (x, y, z, k) => { ball(.06, m, x, y + .055, z); at(new CylinderGeometry(.005, .005, .12, 5), stem, x + .02, y + .16, z).rotation.z = -.4 + (k % 2) * .2; });
    } else if (variant === 'raspberry' || variant === 'blackberry') {
      const m = shiny(variant === 'raspberry' ? '#C2204E' : '#2B1430');
      ringed(10, (x, y, z) => { for (let i = 0; i < 11; i++) { const a = i * 2.4, h = i / 11 * .08; ball(.022, m, x + Math.cos(a) * (.04 - h * .25), y + .02 + h, z + Math.sin(a) * (.04 - h * .25)); } });
    } else if (variant === 'kiwi' || variant === 'lemon' || variant === 'orange') {
      const [skin, flesh, core] = variant === 'kiwi' ? ['#7A5A2E', '#86B63C', '#F3F0CF'] : variant === 'lemon' ? ['#C9D13A', '#F2EE8A', '#FFFDE0'] : ['#E8730C', '#FBA531', '#FFE6B8'];
      ringed(9, (x, y, z, k) => {
        const piece = holder(x, y, z);
        at(new CylinderGeometry(.11, .11, .03, 22), standard(skin, .7), 0, .025, 0, piece);
        at(new CylinderGeometry(.095, .095, .036, 22), glossy(flesh, .4), 0, .027, 0, piece);
        at(new CylinderGeometry(.028, .028, .04, 12), standard(core, .6), 0, .028, 0, piece);
        piece.rotation.set((k % 2 - .5) * .35, k, (k % 3 - 1) * .2);
      });
    } else if (variant === 'mango') {
      const m = glossy('#F6A11E', .45);
      ringed(14, (x, y, z, k) => at(new BoxGeometry(.1, .08, .1), m, x, y + .04, z).rotation.set(k * .4, k, k * .2), .7);
    } else if (variant === 'pineapple') {
      const m = glossy('#F4CF3A', .45);
      ringed(12, (x, y, z, k) => { const p = at(new CylinderGeometry(.1, .1, .05, 3), m, x, y + .03, z); p.rotation.set(0, k * 1.3, (k % 2) * .25); });
    } else if (variant === 'peach') {
      const m = glossy('#F59A4A', .4);
      ringed(10, (x, y, z, k) => { const p = at(new TorusGeometry(.08, .036, 8, 18, Math.PI * .9), m, x, y + .03, z); p.rotation.set(-Math.PI / 2 + .5, 0, k * .9); });
    } else if (variant === 'fig') {
      ringed(8, (x, y, z, k) => {
        const piece = holder(x, y, z);
        at(new SphereGeometry(.09, 18, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), glossy('#5A2350', .45), 0, .085, 0, piece);
        at(new CircleGeometry(.088, 20), standard('#D9607A', .6, {side: DoubleSide}), 0, .086, 0, piece).rotation.x = -Math.PI / 2;
        at(new CircleGeometry(.042, 16), standard('#F3D9A8', .6, {side: DoubleSide}), 0, .088, 0, piece).rotation.x = -Math.PI / 2;
        piece.rotation.set((k % 2 - .5) * .4, k, 0);
      });
    } else if (variant === 'physalis') {
      const fruit = glossy('#F59E14', .3), husk = standard('#D9BE7A', .8);
      ringed(9, (x, y, z) => {
        ball(.055, fruit, x, y + .055, z);
        for (let i = 0; i < 3; i++) { const leaf = ball(.06, husk, x + Math.cos(i * 2.1) * .06, y + .09, z + Math.sin(i * 2.1) * .06); leaf.scale.set(.5, 1.1, .12); leaf.rotation.set(Math.sin(i * 2.1) * .6, -i * 2.1, -Math.cos(i * 2.1) * .6); }
      });
    }
  } else if (kind === 'candy') {
    const choco = glossy('#4A2413', .35), white = glossy('#F6ECD4', .35), wafer = standard('#D9A960', .7);
    if (variant === 'mm') {
      const tones = ['#E02E2E', '#F5D033', '#2F9E44', '#2D6FD6', '#F08A2C', '#6B3A22'].map(c => glossy(c, .2));
      scatter(70, () => { const m = mesh(new SphereGeometry(.045, 12, 8), tones[Math.floor(rnd() * 6)]); m.scale.y = .45; return m; }, .022);
    } else if (variant === 'chocolates') {
      scatter(26, () => mesh(new BoxGeometry(.09, .045, .09), rnd() < .5 ? choco : glossy('#7A4A28', .35)), .03);
    } else if (variant === 'bombom' || variant === 'truffle' || variant === 'brigadeiro' || variant === 'beijinho') {
      const body = variant === 'beijinho' ? white : variant === 'truffle' ? standard('#5A3320', 1) : choco;
      const bit = variant === 'beijinho' ? standard('#FFFFFF', .8) : variant === 'brigadeiro' ? standard('#2E170D', .5) : standard('#8A5A38', .8);
      ringed(10, (x, y, z) => {
        ball(.085, body, x, y + .08, z);
        if (variant === 'bombom') at(new TorusGeometry(.04, .007, 6, 16), standard('#E2B752', .3, {metalness: .8}), x, y + .16, z).rotation.x = Math.PI / 2;
        else for (let k = 0; k < 14; k++) { const a = k * 2.4, up = .2 + (k / 14) * .75, o = Math.sqrt(1 - up * up); ball(.012, bit, x + Math.cos(a) * o * .086, y + .08 + up * .086, z + Math.sin(a) * o * .086); }
      });
    } else if (variant === 'ferrero') {
      const gold = standard('#D9AE4A', .35, {metalness: .85}), cup = standard('#6B3A22', .8);
      ringed(10, (x, y, z) => { at(new CylinderGeometry(.075, .05, .04, 16), cup, x, y + .02, z); at(new DodecahedronGeometry(.085, 1), gold, x, y + .1, z); });
    } else if (variant === 'kinder') {
      ringed(9, (x, y, z, k) => { const p = holder(x, y, z); at(new BoxGeometry(.2, .06, .09), choco, 0, .03, 0, p); at(new BoxGeometry(.2, .035, .09), white, 0, .077, 0, p); p.rotation.y = k * .9; });
    } else if (variant === 'kitkat') {
      const bar = glossy('#6B3A1E', .4);
      for (let k = 0; k < 26; k++) { // fingers standing around the side
        const p = on.side?.(k / 26, .5);
        if (p) at(new BoxGeometry(.085, .42, .05), bar, p[0], p[1], p[2]).rotation.y = Math.atan2(p[0], p[2]);
      }
      ringed(6, (x, y, z, k) => at(new BoxGeometry(.2, .05, .07), bar, x, y + .03, z).rotation.y = k, .5);
    } else if (variant === 'oreo') {
      const black = standard('#1E1410', .7);
      ringed(9, (x, y, z, k) => {
        const p = holder(x, y + .1, z);
        for (const [dy, m, h] of [[-.028, black, .035], [0, white, .022], [.028, black, .035]] as const) at(new CylinderGeometry(.1, .1, h, 24), m, 0, dy, 0, p);
        p.rotation.set(1.1, k * .7, 0);
      });
    } else if (variant === 'bis' || variant === 'wafer') {
      const m = variant === 'bis' ? choco : wafer;
      ringed(10, (x, y, z, k) => at(new BoxGeometry(.07, .24, .05), m, x, y + .11, z).rotation.set((k % 2) * .25, k, .2), .6);
    } else if (variant === 'macaron') {
      const tones = ['#F3A7B8', '#BFE3C0', '#F6DE8E', '#C9B6E6'];
      ringed(8, (x, y, z, k) => {
        const p = holder(x, y + .09, z), m = standard(tones[k % 4], .6);
        for (const dy of [-.032, .032]) { const half = ball(.095, m, 0, dy, 0, p); half.scale.y = .42; }
        at(new CylinderGeometry(.08, .08, .022, 20), white, 0, 0, 0, p);
        p.rotation.set(.9, k * .8, 0);
      });
    } else if (variant === 'meringue') {
      const m = standard('#FBE6BE', .75);
      ringed(11, (x, y, z) => at(new LatheGeometry([[0, 0], [.085, .005], [.09, .035], [.05, .08], [.02, .12], [0, .16]].map(([px, py]) => new Vector2(px, py)), 9), m, x, y, z));
    } else if (variant === 'marshmallow') {
      ringed(16, (x, y, z, k) => at(new CylinderGeometry(.052, .052, .085, 16), standard(k % 2 ? '#FFFDF8' : '#F7BBCB', .8), x, y + .045, z).rotation.set(k % 3 * .5, k, .3), .65);
    } else if (variant === 'lollipop') {
      const tones = ['#E4465B', '#3D8FD6', '#F2913D', '#58B368'];
      ringed(7, (x, y, z, k) => { stick(x, y, z, .3 + (k % 3) * .08); const d = at(new CylinderGeometry(.085, .085, .035, 24), glossy(tones[k % 4], .25), x, y + .34 + (k % 3) * .08, z); d.rotation.x = Math.PI / 2; }, .45);
    } else if (variant === 'cookie' || variant === 'biscuit') {
      const dough = standard(variant === 'cookie' ? '#C08A4A' : '#E3B56A', .85);
      ringed(9, (x, y, z, k) => {
        const p = holder(x, y + .1, z);
        if (variant === 'cookie') { at(new CylinderGeometry(.11, .11, .035, 16), dough, 0, 0, 0, p); for (let i = 0; i < 6; i++) ball(.018, choco, Math.cos(i * 1.4) * .06, .022, Math.sin(i * 1.4) * .06, p); }
        else at(heart(), dough, 0, 0, 0, p).rotation.x = -Math.PI / 2;
        p.rotation.set(variant === 'cookie' ? .9 : 1.2, k, 0);
      });
    } else if (variant === 'donut') {
      const glazes = ['#F28AB2', '#6B3A22', '#F6ECD4', '#8FD0E8'];
      ringed(7, (x, y, z, k) => { const p = holder(x, y + .05, z); at(new TorusGeometry(.085, .045, 12, 24), standard('#D99A4E', .7), 0, 0, 0, p).rotation.x = Math.PI / 2; at(new TorusGeometry(.085, .04, 10, 24), glossy(glazes[k % 4], .3), 0, .016, 0, p).rotation.x = Math.PI / 2; p.rotation.z = (k % 2) * .25; });
    } else if (variant === 'basket') {
      ringed(8, (x, y, z) => { at(new CylinderGeometry(.11, .075, .1, 14, 1, true), standard('#5A2F1A', .5, {side: DoubleSide}), x, y + .05, z); for (let i = 0; i < 3; i++) ball(.038, glossy('#C01F3A', .35), x + Math.cos(i * 2.1) * .035, y + .09, z + Math.sin(i * 2.1) * .035); });
    } else if (variant === 'plaques') {
      ringed(9, (x, y, z, k) => at(new BoxGeometry(.15, .24, .018), k % 2 ? choco : white, x, y + .11, z).rotation.set((rnd() - .5) * .5, k * 1.9, (rnd() - .5) * .4), .6);
    } else if (variant === 'arabesque') {
      ringed(10, (x, y, z, k) => { stick(x, y, z, .06); at(new TorusGeometry(.09, .014, 8, 24, Math.PI * 1.6), choco, x, y + .14, z).rotation.set(0, -k * .63, k); }, .7);
    } else if (variant === 'lace') {
      const sugar = standard('#FFFFFF', .7);
      ringed(28, (x, y, z, k) => at(new TorusGeometry(.055, .008, 6, 16), sugar, x, y + .045 + (k % 2) * .03, z).rotation.y = -k * Math.PI / 14, .98);
    } else if (variant === 'threads') {
      scatter(34, () => { const t = mesh(new TorusGeometry(.08 + rnd() * .1, .006, 5, 20, Math.PI * (.6 + rnd())), choco); t.rotation.x = Math.PI / 2; t.rotation.z = rnd() * 6; return t; }, .03, false);
    }
  } else if (kind === 'crumble') {
    const bits = [standard('#C99A5B', .9), standard('#A8743C', .9)];
    scatter(240, () => mesh(new DodecahedronGeometry(.018 + rnd() * .016, 0), bits[rnd() < .5 ? 0 : 1]), .018);
  } else if (kind === 'pearls') {
    const m = variant === 'gold' ? standard('#E2B752', .25, {metalness: .9}) : variant === 'silver' ? standard('#D9DDE3', .2, {metalness: .9})
      : variant === 'crisp' ? standard('#C08A4A', .3, {metalness: .5}) : glossy('#FDF9F2', .15);
    if (variant === 'crisp') scatter(90, () => mesh(new SphereGeometry(.022 + rnd() * .012, 10, 8), m), .02);
    else { ringed(36, (x, y, z) => ball(.034, m, x, y + .032, z), .95); scatter(26, () => mesh(new SphereGeometry(.026, 10, 8), m), .026); }
  } else if (kind === 'dust') {
    const colors = variant === 'gold' ? ['#E2B752', '#F4DC94'] : variant === 'silver' ? ['#D9DDE3', '#FFFFFF'] : variant === 'glitter' ? ['#E2B752', '#E4317F', '#3D8FD6', '#FFFFFF']
      : variant === 'pearl' ? ['#FBF3FA', '#E8F0FB'] : ['#E4317F', '#2F5BC4', '#F5D033', '#2F9E44'];
    const flakes = colors.map(c => standard(c, variant === 'paint' ? .6 : .2, {metalness: variant === 'paint' ? 0 : .8}));
    scatter(260, () => {
      const flake = mesh(new CircleGeometry(.008 + rnd() * (variant === 'paint' ? .04 : .016), 6), flakes[Math.floor(rnd() * flakes.length)]);
      flake.rotation.x = -Math.PI / 2;
      return flake;
    }, .009, false);
  } else if (kind === 'side') { // stuck all over the side
    const m = variant === 'granulado' ? [standard('#3A1F12', .6), standard('#5A3320', .6)] : [standard('#4A2413', .5), standard('#6B3A22', .5)];
    for (let k = 0; k < 420; k++) {
      const p = on.side?.(rnd(), .04 + rnd() * .92);
      if (!p) continue;
      const bit = variant === 'granulado' ? mesh(new CapsuleGeometry(.009, .036, 3, 6), m[k % 2])
        : mesh(new TorusGeometry(.03, .008, 5, 8, Math.PI * 1.3), m[k % 2]);
      bit.position.set(...p);
      bit.rotation.set(rnd() * 3, Math.atan2(p[0], p[2]), rnd() * 3);
    }
  } else if (kind === 'leaves') {
    const m = standard(variant === 'sugar' ? '#BFD8A8' : '#4F8A45', variant === 'sugar' ? .5 : .75);
    ringed(16, (x, y, z, k) => { const l = ball(.08, m, x, y + .025, z); l.scale.set(1.4, .16, .65); l.rotation.set((k % 2) * .3, -k * .45, .15); });
  } else if (kind === 'orn') {
    const pink = glossy('#D6457F', .4), gold = standard('#E2B752', .3, {metalness: .8});
    if (variant === 'bows' || variant === 'ribbons') {
      const bow = (x: number, y: number, z: number, turn: number) => {
        const p = holder(x, y, z);
        for (const s of [-1, 1]) { at(new TorusGeometry(.06, .022, 8, 20), pink, s * .058, .05, 0, p).rotation.z = s * .5; at(new BoxGeometry(.03, .13, .012), pink, s * .035, -.02, 0, p).rotation.z = s * .55; }
        ball(.028, pink, 0, .042, 0, p);
        p.rotation.y = turn;
      };
      if (variant === 'bows') ringed(7, (x, y, z, k) => bow(x, y, z, k * .9), .7);
      else {
        for (let k = 0; k < 70; k++) { const p = on.side?.(k / 70, .3); if (p) at(new BoxGeometry(.1, .085, .012), pink, ...p).rotation.y = Math.atan2(p[0], p[2]); }
        const front = on.side?.(.25, .3);
        if (front) bow(front[0] * 1.02, front[1], front[2] * 1.02, 0);
      }
    } else if (variant === 'butterflies') {
      const wings = ['#F28AB2', '#8FB8F0', '#F5D033', '#B99AE0'];
      ringed(7, (x, y, z, k) => {
        const p = holder(x, y + .12 + (k % 3) * .09, z), m = standard(wings[k % 4], .5, {side: DoubleSide});
        for (const s of [-1, 1]) { const a = at(new CircleGeometry(.075, 18), m, s * .055, .025, 0, p); a.rotation.y = s * .6; a.scale.set(1, .85, 1); at(new CircleGeometry(.048, 16), m, s * .042, -.045, 0, p).rotation.y = s * .6; }
        at(new CapsuleGeometry(.01, .09, 3, 6), standard('#3A2418', .7), 0, 0, 0, p);
        p.rotation.y = (k % 3 - 1) * .5;
        stick(x, y, z, .1 + (k % 3) * .09);
      }, .6);
    } else if (variant === 'stars') {
      ringed(9, (x, y, z, k) => { stick(x, y, z, .1 + (k % 3) * .1); at(star(.09), gold, x, y + .18 + (k % 3) * .1, z).rotation.y = (k % 3 - 1) * .4; }, .6);
    } else if (variant === 'hearts') {
      const red = glossy('#C9204A', .3);
      ringed(10, (x, y, z, k) => { stick(x, y, z, .06 + (k % 3) * .07); at(heart(), k % 2 ? red : pink, x, y + .13 + (k % 3) * .07, z).rotation.y = (k % 3 - 1) * .4; }, .65);
    } else if (variant === 'rainbow') {
      ['#E4465B', '#F2913D', '#F5D033', '#58B368', '#3D8FD6', '#8E5BC0'].forEach((c, i) => at(new TorusGeometry(.42 - i * .045, .024, 8, 40, Math.PI), standard(c, .5), mx, my + .01, mz));
      for (const s of [-1, 1]) for (const [dx, r] of [[-.06, .06], [.03, .09], [.11, .055]]) ball(r, standard('#FBFDFF', .9), mx + s * .34 + dx, my + r * .6, mz);
    }
  } else if (kind === 'topper') {
    const gold = standard('#C9A14A', .3, {metalness: .8});
    const sign = (words: string, width: number, high: number, paper?: string, ink?: string) => {
      stick(mx - width * .32, my, mz, high);
      stick(mx + width * .32, my, mz, high);
      label(tools, parent, words, [mx, my + high - .02, mz + .012], width, paper, ink);
    };
    if (variant === 'wedding') return topping('couple', on, tools, parent);
    if (variant === 'name') sign(text || 'Seu nome', 1.15, .26);
    else if (variant === 'birthday') sign(text || 'Parabéns!', 1.15, .3, '#FCE8EF', '#B0245C');
    else if (variant === 'plaque') sign(text || 'Feliz dia!', 1.05, .18);
    else if (variant === 'age') { // a numeral candle
      stick(mx, my, mz, .1);
      const high = label(tools, parent, (text.match(/\d{1,3}/) || ['7'])[0], [mx, my + .1, mz], .5, '#F6C9D6', '#8E1F4E');
      ball(.04, standard('#FFB43A', .4, {emissive: new Color('#FF9A1F'), emissiveIntensity: 1.4}), mx, my + .17 + high, mz).scale.set(1, 1.7, 1);
    } else if (variant === 'figure') {
      [['#3D8FD6', -.2], ['#E4465B', .02], ['#58B368', .22]].forEach(([tone, dx]) => {
        const p = holder(mx + (dx as number), my, mz);
        at(new CapsuleGeometry(.065, .09, 6, 14), standard(tone as string, .6), 0, .11, 0, p);
        ball(.07, standard('#F0C29C', .7), 0, .27, 0, p);
        for (const s of [-1, 1]) ball(.011, standard('#20140C', .4), s * .028, .28, .064, p);
        at(new SphereGeometry(.075, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2.3), gold, 0, .285, -.008, p);
      });
    }
  } else if (kind === 'theme') {
    const soft = (c: string) => standard(c, .7);
    if (variant === 'baby') { // a bottle and two booties
      const glass = glossy('#BFE0F2', .2), teat = soft('#E9B57A');
      at(new CylinderGeometry(.07, .07, .22, 20), glass, mx - .14, my + .11, mz);
      at(new CylinderGeometry(.052, .072, .045, 20), soft('#F4B6C8'), mx - .14, my + .24, mz);
      ball(.035, teat, mx - .14, my + .29, mz).scale.y = 1.4;
      for (const dx of [.05, .2]) { at(new CapsuleGeometry(.045, .07, 4, 12), soft('#F6C9D6'), mx + dx, my + .045, mz).rotation.x = Math.PI / 2; at(new CylinderGeometry(.048, .048, .08, 14), soft('#F6C9D6'), mx + dx, my + .09, mz - .035); }
    } else if (variant === 'reveal') {
      stick(mx, my, mz, .24);
      label(tools, parent, 'Menino ou menina?', [mx, my + .22, mz + .01], .95, '#FFF9EE', '#5A2A4A');
      for (const [s, c] of [[-1, '#F28AB2'], [1, '#6FB4EA']] as const) { stick(mx + s * .46, my, mz, .34); ball(.085, glossy(c, .25), mx + s * .46, my + .42, mz).scale.y = 1.2; }
    } else if (variant === 'baptism') { // a cross and a dove
      const white = soft('#FFFDF8'), g = standard('#C9A14A', .3, {metalness: .8});
      at(new BoxGeometry(.05, .4, .035), g, mx - .1, my + .2, mz);
      at(new BoxGeometry(.22, .05, .035), g, mx - .1, my + .28, mz);
      const dove = holder(mx + .2, my + .16, mz);
      ball(.08, white, 0, 0, 0, dove).scale.set(1.4, .8, .8);
      ball(.045, white, .1, .06, 0, dove);
      for (const s of [-1, 1]) { const w = ball(.085, white, -.02, .05, s * .07, dove); w.scale.set(1, .15, .9); w.rotation.x = s * -.7; }
      at(new CylinderGeometry(0, .018, .05, 6), soft('#F2913D'), .155, .055, 0, dove).rotation.z = -Math.PI / 2;
    } else if (variant === 'month') {
      stick(mx - .1, my, mz, .12);
      label(tools, parent, (text.match(/\d{1,2}/) || ['1'])[0] + ' mês', [mx - .1, my + .1, mz], .62, '#E8F4FB', '#2F5BC4');
      for (const [dx, c] of [[.24, '#F5D033'], [.38, '#F28AB2']] as const) { stick(mx + dx, my, mz, .28); ball(.075, glossy(c, .25), mx + dx, my + .35, mz).scale.y = 1.2; }
    } else if (variant === 'wedding') return topping('couple', on, tools, parent);
    else if (variant === 'birthday') return topping('topper:birthday', on, tools, parent, text);
  } else if (kind === 'text') { // what the customer asked to be written, on a sign
    stick(mx - .2, my, mz + .12, .1);
    stick(mx + .2, my, mz + .12, .1);
    label(tools, parent, text, [mx, my + .08, mz + .132], 1.15);
  } else if (kind === 'knife') { // the serving set, laid beside the cake
    const steel = standard('#D5D9DF', .2, {metalness: .9}), grip = glossy('#8E3F63', .4);
    for (const [s, wide] of [[-1, .07], [1, .16]] as const) {
      const p = holder(s * (on.radius + .24), -.04, .35);
      at(new BoxGeometry(wide, .014, .44), steel, 0, 0, -.12, p);
      at(new CapsuleGeometry(.032, .28, 4, 10), grip, 0, .012, .25, p).rotation.x = Math.PI / 2;
      p.rotation.y = -s * .5;
    }
  } else if (kind === 'gift') { // the wrapping it goes in, beside the cake
    const p = holder(on.radius + .3, -.04, .1), ribbon = glossy('#8E3F63', .4);
    at(new BoxGeometry(.34, .3, .34), standard('#EAD8C0', .8), 0, .15, 0, p);
    at(new BoxGeometry(.35, .31, .06), ribbon, 0, .152, 0, p);
    at(new BoxGeometry(.06, .31, .35), ribbon, 0, .152, 0, p);
    for (const s of [-1, 1]) at(new TorusGeometry(.055, .018, 8, 20), ribbon, s * .05, .33, 0, p).rotation.z = s * .5;
    p.rotation.y = .35;
  } else if (kind === 'sprinkles') {
    const tones = ['#C9808B', '#C29A45', '#FFF8EC', '#7E9468', '#8E3B4A'].map(t => standard(t, .45));
    scatter(150, () => { const m = mesh(new CapsuleGeometry(.01, .04, 3, 6), tones[Math.floor(rnd() * tones.length)]); m.rotation.z = Math.PI / 2; return m; }, .02);
  } else if (kind === 'strawberries') {
    const skin = glossy('#C01F3A', .35), leaf = standard('#4F7B3A', .7);
    const body = [[0, 0], [.04, .014], [.085, .065], [.11, .13], [.1, .18], [.055, .215], [0, .21]].map(([x, y]) => new Vector2(x, y));
    for (let k = 0; k < 7; k++) {
      const [x, y, z] = on.at(k / 7 + .03, .7);
      if (on.skip(x, z)) continue;
      at(new LatheGeometry(body, 22), skin, x, y, z);
      at(new CylinderGeometry(.05, .01, .022, 7), leaf, x, y + .218, z);
    }
  } else if (kind === 'flowers') {
    const petals = (variant === 'sunflower' ? ['#F5C21B', '#F0A81A'] : variant === 'lavender' ? ['#A98BD6', '#C9B6E6'] : ['#F6B9C4', '#FFF4E4']).map(c => standard(c, .7));
    const eye = standard(variant === 'sunflower' ? '#5A3315' : '#C29A45', .5), leaf = standard('#738C5E', .75);
    [[.0, .55], [.36, .7], [.66, .5]].forEach(([u, v], k) => {
      const [x, y, z] = on.at(u, v);
      if (on.skip(x, z)) return;
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3;
        at(new SphereGeometry(.07, 14, 10), petals[k % 2], x + Math.cos(a) * .075, y + .03, z + Math.sin(a) * .075).scale.set(1, .4, 1);
      }
      at(new SphereGeometry(variant === 'sunflower' ? .065 : .04, 12, 8), eye, x, y + .055, z);
      at(new SphereGeometry(.07, 10, 8), leaf, x + .14, y + .012, z + .06).scale.set(1.4, .18, .7);
    });
  } else if (kind === 'candle') {
    const wax = standard('#F4D6DC', .5), flame = standard('#FFB43A', .4, {emissive: new Color('#FF9A1F'), emissiveIntensity: 1.4});
    for (const dx of [-.14, 0, .14]) {
      at(new CylinderGeometry(.022, .026, .32, 14), wax, mx + dx, my + .16, mz);
      at(new SphereGeometry(.028, 12, 10), flame, mx + dx, my + .37, mz).scale.set(1, 1.7, 1);
    }
  } else if (kind === 'generic') {
    const pearl = standard('#D9B565', .22, {metalness: .9});
    for (let k = 0; k < 24; k++) {
      const [x, y, z] = on.at(k / 24, .92);
      if (!on.skip(x, z)) at(new SphereGeometry(.035, 14, 10), pearl, x, y + .03, z);
    }
  } else if (kind === 'granulado') {
    const bits = [standard('#3A1F12', .55), standard('#5A3320', .55)];
    scatter(230, () => { const m = mesh(new CapsuleGeometry(.011, .045, 3, 6), bits[rnd() < .5 ? 0 : 1]); m.rotation.z = Math.PI / 2; return m; }, .02);
  } else if (kind === 'chips') {
    const chip = glossy('#2E1608', .45);
    scatter(46, () => mesh(new LatheGeometry([[0, 0], [.04, 0], [.026, .028], [0, .05]].map(([x, y]) => new Vector2(x, y)), 12), chip), .004, false);
  } else if (kind === 'shavings') {
    const curl = standard('#4A2413', .5);
    scatter(48, () => mesh(new TorusGeometry(.04 + rnd() * .02, .009, 6, 12, Math.PI * (1 + rnd() * .6)), curl), .025);
  } else if (kind === 'coconut') {
    const flake = [standard('#FFFDF6', .8), standard('#F4EBD6', .8)];
    scatter(240, () => mesh(new BoxGeometry(.012 + rnd() * .014, .005, .05 + rnd() * .04), flake[rnd() < .6 ? 0 : 1]), .022);
  } else if (kind === 'raisins') {
    const skin = [glossy('#3B1420', .5), glossy('#5A2A16', .5)];
    scatter(34, () => { const m = mesh(new SphereGeometry(.042, 10, 8), skin[rnd() < .5 ? 0 : 1]); m.scale.set(1.25, .7, .85); return m; }, .02);
  } else if (kind === 'nuts') {
    const meat = [standard('#A8733F', .7), standard('#C08A4E', .7)];
    scatter(30, () => { const m = mesh(new DodecahedronGeometry(.058, 0), meat[rnd() < .5 ? 0 : 1]); m.scale.set(1.2, .65, .9); return m; }, .025);
  } else if (kind === 'fruits') {
    const kiwi = glossy('#86B63C', .4), core = standard('#F3F0CF', .6), orange = glossy('#EF8A17', .4), berry = glossy('#3B3A78', .35), red = glossy('#C8213C', .35);
    for (let k = 0; k < 14; k++) {
      const [x, y, z] = on.at(k / 14, k % 2 ? .52 : .78);
      if (on.skip(x, z)) continue;
      const piece = holder(x, y, z);
      if (k % 4 === 0) { // a slice of kiwi
        at(new CylinderGeometry(.11, .11, .035, 20), kiwi, 0, .03, 0, piece);
        at(new CylinderGeometry(.038, .038, .04, 14), core, 0, .032, 0, piece);
        piece.rotation.set((rnd() - .5) * .5, 0, (rnd() - .5) * .5);
      } else if (k % 4 === 1) { // an orange segment
        at(new TorusGeometry(.07, .034, 8, 16, Math.PI), orange, 0, .02, 0, piece).rotation.x = -.35;
        piece.rotation.y = rnd() * 6;
      } else if (k % 4 === 2) {
        for (let i = 0; i < 3; i++) at(new SphereGeometry(.042, 14, 10), berry, Math.cos(i * 2.1) * .045, .035, Math.sin(i * 2.1) * .045, piece);
      } else {
        at(new SphereGeometry(.075, 18, 12), red, 0, .055, 0, piece).scale.set(1, .85, 1);
      }
    }
  } else if (kind === 'cream') { // piped dollops of chantilly
    const cream = standard('#FFFCF4', .65);
    const dollop = [[0, 0], [.085, .005], [.09, .03], [.06, .045], [.068, .065], [.036, .082], [.04, .1], [0, .135]].map(([x, y]) => new Vector2(x, y));
    for (let k = 0; k < 9; k++) {
      const [x, y, z] = on.at(k / 9, .78);
      if (!on.skip(x, z)) at(new LatheGeometry(dollop, 9), cream, x, y, z);
    }
  } else if (kind === 'card') {
    const [x, y, z] = on.at(.08, .45);
    const piece = holder(x, y, z);
    at(new BoxGeometry(.34, .23, .014), standard('#FFF9EE', .6), 0, .32, 0, piece);
    at(new BoxGeometry(.27, .016, .006), standard('#B8793A', .4), 0, .36, .012, piece);
    at(new BoxGeometry(.2, .016, .006), standard('#B8793A', .4), 0, .31, .012, piece);
    at(new CylinderGeometry(.006, .006, .22, 6), standard('#B8793A', .5), 0, .11, 0, piece);
    piece.rotation.y = -.25;
  } else if (kind === 'gold') {
    const leaf = standard('#E2B752', .28, {metalness: .85});
    scatter(70, () => mesh(new PlaneGeometry(.035 + rnd() * .05, .03 + rnd() * .035), leaf), .014);
  } else if (kind === 'couple') {
    const skin = standard('#E8B891', .7), dark = standard('#2B2430', .6), white = standard('#FFFDF8', .5), hair = standard('#4A2A18', .8);
    const figure = (dx: number, bride: boolean) => {
      const piece = holder(mx + dx, my, mz);
      at(new LatheGeometry((bride ? [[0, 0], [.13, 0], [.09, .12], [.04, .24], [.05, .33], [0, .34]] : [[0, 0], [.055, 0], [.05, .2], [.07, .31], [0, .34]])
        .map(([x, y]) => new Vector2(x, y)), 24), bride ? white : dark, 0, 0, 0, piece);
      at(new SphereGeometry(.055, 18, 14), skin, 0, .39, 0, piece);
      at(new SphereGeometry(.06, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), hair, 0, .395, -.008, piece);
    };
    figure(-.085, false);
    figure(.085, true);
  } else if (kind === 'columns') { // small white pillars standing around the cake
    const marble = standard('#FAF6EE', .45);
    for (const deg of [40, 140, 220, 320]) {
      const a = deg * Math.PI / 180, x = Math.sin(a) * on.radius * 1.14, z = Math.cos(a) * on.radius * 1.14;
      at(new CylinderGeometry(.042, .048, .52, 16), marble, x, .28, z);
      at(new CylinderGeometry(.07, .07, .035, 16), marble, x, .02, z);
      at(new CylinderGeometry(.07, .07, .035, 16), marble, x, .55, z);
    }
  } else if (kind === 'bear') {
    const fur = standard('#B47B46', .9), muzzle = standard('#E9CDA4', .9), dark = standard('#2A1A10', .5);
    const piece = holder(mx, my, mz);
    const ball = (r: number, m: Material, x: number, y: number, z: number) => at(new SphereGeometry(r, 18, 14), m, x, y, z, piece);
    ball(.13, fur, 0, .12, 0);
    ball(.105, fur, 0, .31, .01);
    ball(.048, muzzle, 0, .285, .1);
    for (const s of [-1, 1]) {
      ball(.042, fur, s * .075, .4, 0);
      ball(.05, fur, s * .12, .14, .05);
      ball(.058, fur, s * .085, .04, .09);
      ball(.011, dark, s * .038, .33, .103);
    }
    ball(.015, dark, 0, .3, .148);
  } else if (kind === 'animals') { // lion, elephant and giraffe heads on sticks
    const stick = standard('#C9A26B', .8), eye = standard('#20140C', .4);
    [['#E8A33D', '#9A5A1C'], ['#9FA9B8', '#C7CEDA'], ['#F1C24F', '#9A6A24']].forEach(([face, trim], i) => {
      const a = (i - 1) * .8, x = mx + Math.sin(a) * on.radius * .45, z = mz + Math.cos(a) * on.radius * .1;
      const piece = holder(x, my, z);
      at(new CylinderGeometry(.008, .008, .3, 6), stick, 0, .15, 0, piece);
      const head = standard(face, .7), other = standard(trim, .7);
      if (i === 0) at(new TorusGeometry(.1, .038, 10, 24), other, 0, .36, -.01, piece);
      at(new SphereGeometry(.095, 18, 14), head, 0, .36, 0, piece);
      for (const s of [-1, 1]) {
        at(new SphereGeometry(i === 1 ? .07 : .032, 14, 10), i === 1 ? other : head, s * (i === 1 ? .11 : .065), i === 1 ? .37 : .445, -.02, piece);
        at(new SphereGeometry(.012, 8, 6), eye, s * .035, .38, .09, piece);
      }
      if (i === 1) at(new CapsuleGeometry(.022, .08, 4, 8), head, 0, .3, .1, piece).rotation.x = -.5;
      if (i === 2) for (const s of [-1, 1]) at(new CylinderGeometry(.009, .009, .07, 6), other, s * .035, .47, 0, piece);
    });
  } else if (kind === 'stars') { // clouds and stars
    const cloud = standard('#FBFDFF', .9), gold = standard('#F2C14E', .35, {metalness: .5}), stick = standard('#C9A26B', .8);
    const star = new Shape();
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI / 5 + Math.PI / 2, r = i % 2 ? .045 : .11;
      if (i) star.lineTo(Math.cos(a) * r, Math.sin(a) * r); else star.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    for (const [x, h] of [[-.4, .42], [.05, .62], [.42, .36]]) {
      at(new CylinderGeometry(.006, .006, h, 6), stick, mx + x * on.radius, my + h / 2, mz);
      at(new ExtrudeGeometry(star, {depth: .025, bevelEnabled: false}), gold, mx + x * on.radius, my + h + .08, mz);
    }
    for (const [x, z] of [[-.3, .3], [.35, .18]]) {
      const piece = holder(mx + x * on.radius, my, mz + z * on.radius);
      for (const [dx, r] of [[-.08, .065], [0, .1], [.09, .072]]) at(new SphereGeometry(r, 16, 12), cloud, dx, r * .75, 0, piece);
    }
  }
}

// A fine layer sifted over the top and a little down the side: icing sugar, or
// sugar with cinnamon.
export function dust(on: Surface, tools: Tools, parent: Group, tones: string[], amount: number): void {
  const rnd = random(23);
  const materials = tones.map(t => tools.standard(t, 1));
  const count = Math.round(amount * Math.min(1.8, Math.max(.5, on.radius * on.radius)));
  for (let k = 0; k < count; k++) {
    const [x, y, z] = on.at(rnd(), Math.sqrt(rnd()));
    if (on.skip(x, z)) continue;
    const speck = tools.add(new CylinderGeometry(.006 + rnd() * .014, .006 + rnd() * .014, .004, 6), materials[k % materials.length], parent);
    speck.position.set(x, y + .006 + rnd() * .006, z);
  }
}
