// The drawings that are not a layer cake on a stand. Same units and axes as
// model.ts: +z at the viewer, y up, the table's top at y = 0.
import {
  BoxGeometry, BufferGeometry, CapsuleGeometry, CircleGeometry, Color, CylinderGeometry, DoubleSide, Group, LatheGeometry,
  type Material, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, SphereGeometry,
  TorusGeometry, Vector2,
} from 'three';
import {glyphCake} from './glyph';
import {cap, drip, side, slice, type Model} from './model';
import {dust, topping, type Surface} from './toppings';
import {fillTray, sample} from './tray';
import {CUT_FROM, CUT_TO, footprint, hue, random, shade, type Family, type Mode, type Spec} from './shared';
import {cutFace, radial, relief, sponge as spongeTexture} from './textures';

const TAU = Math.PI * 2;
// What stands high over the top and needs room in the picture.
export const TALL = /^(candle|couple|card|stars|animals|bear|columns|text|theme|topper|orn:(butterflies|stars|hearts|rainbow)|candy:lollipop)/;

export function buildFamily(family: Family | 'glyph', spec: Spec, mode: Mode): Model {
  const group = new Group();
  const owned: { dispose(): void }[] = [];
  const own = <T extends { dispose(): void }>(thing: T) => { owned.push(thing); return thing; };
  const standard = (color: string, roughness = .7, extra: Partial<MeshStandardMaterial> = {}) => {
    const material = own(new MeshStandardMaterial({color: new Color(color), roughness, side: DoubleSide}));
    Object.assign(material, extra);
    return material;
  };
  const glossy = (color: string, roughness = .25) =>
    own(new MeshPhysicalMaterial({color: new Color(color), roughness, clearcoat: .7, clearcoatRoughness: .2, side: DoubleSide}));
  const add = (geometry: BufferGeometry, material: Material, x = 0, y = 0, z = 0, parent: Group = group) => {
    const mesh = new Mesh(own(geometry), material);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const lathe = (points: [number, number][], from = 0, length = TAU, segments = 96) =>
    new LatheGeometry(points.map(([x, y]) => new Vector2(x, y)), segments, from, length);
  const plate = (radius: number) => {
    add(lathe([[0, -.09], [radius - .02, -.09], [radius, -.05], [radius - .03, 0], [0, 0]]), glossy('#FBF7F0', .3));
    const hoop = add(new TorusGeometry(radius - .02, .009, 8, 128), standard('#CDA55A', .28, {metalness: 1}), 0, -.035);
    hoop.rotation.x = Math.PI / 2;
  };

  const rnd = random(11);
  const tier = spec.tiers[0] ?? {sponge: 'generic', fillings: []};
  const moving: { object: Group | Mesh; from: number; to: number }[] = [];
  let height = 1, radius = 1.2, bottom = -.12;

  const tools = {
    add: (geometry: BufferGeometry, material: Material, parent: Group) => add(geometry, material, 0, 0, 0, parent),
    standard, glossy, group: () => new Group(), own,
  };
  // What goes on the top: the shop's decorations, the event and the writing.
  const extras = [...spec.decorations, ...(spec.theme ? [`theme:${spec.theme}`] : []), ...(spec.text && !spec.decorations.some(d => d.startsWith('topper')) ? ['text'] : [])];
  const decorate = (on: Surface) => {
    for (const kind of new Set(extras)) topping(kind, on, tools, group, spec.text);
  };

  if (family === 'glyph') {
    radius = 1.3;
    plate(radius);
    decorate(glyphCake(spec, tools, group));
    height = extras.some(k => TALL.test(k)) ? 1.3 : .6;
  } else if (family === 'traditional') {
    // A home-style cake: ring, round, square or rectangular, with the topping
    // the shop sells over it and the filling in the middle.
    const filling = tier.fillings.length ? hue('filling', tier.fillings[0]) : '';
    const shape = spec.shape && spec.shape !== 'generic' ? spec.shape : filling ? 'round' : 'ring';
    const H = .62, R = 1, hole = .27, cut = mode === 'cut';
    radius = 1.22;
    const base = hue('sponge', tier.sponge);
    const crust = standard(shade(base, -.1), .85);
    const color = hue('color', spec.color);
    const kind = spec.frosting;
    const wet = ['ganache', 'chocolate', 'goiabada', 'milk', 'lemon'].includes(kind);
    const coated = ['whipped', 'buttercream', 'fondant'].includes(kind);
    const sifted = kind === 'powdered-sugar' || kind === 'cinnamon';
    const bump = relief(kind);
    const coat = coated ? standard(color, kind === 'fondant' ? .94 : kind === 'buttercream' ? .5 : .75, bump ? {bumpMap: bump, bumpScale: 2.5} : {})
      : glossy(color, kind === 'ganache' ? .3 : .4);
    // Layers of the body: two of crumb with the filling between, when there is one.
    const layers: [number, number, Material][] = coated || !filling ? [[0, H, coated ? coat : crust]]
      : [[0, H * .42, crust], [H * .42, H * .16, glossy(filling, .45)], [H * .58, H * .42, crust]];
    plate(radius);
    let on: Surface;
    if (shape === 'ring') {
      const from = cut ? .62 : 0, length = cut ? TAU - 1.24 : TAU;
      const profile: [number, number][] = [[hole, 0], [R - .06, 0], [R, .08], [R - .02, H * .66], [R - .13, H * .94], [(R + hole) / 2, H], [hole + .11, H * .92], [hole, H * .58], [hole, 0]];
      add(lathe(profile, from, length), coated ? coat : crust);
      if (filling && !coated) add(lathe([[R - .03, H * .4], [R + .012, H * .42], [R + .012, H * .54], [R - .03, H * .56]], from, length), glossy(filling, .45));
      if (cut) {
        const crumb = own(spongeTexture(tier.sponge, 5));
        for (const angle of [from, from + length]) {
          const mid = (R + hole) / 2;
          const face = add(new PlaneGeometry(R - hole - .04, H * .9), standard('#ffffff', .9, {map: crumb}), Math.sin(angle) * mid, H * .47, Math.cos(angle) * mid);
          face.rotation.y = angle - Math.PI / 2;
          if (filling) {
            // A thin slab, so it shows from whichever side the face is seen.
            add(new BoxGeometry(R - hole - .02, H * .16, .016), standard(filling, .5), face.position.x, H * .5, face.position.z).rotation.y = face.rotation.y;
          }
        }
      }
      if (wet) {
        add(lathe([[R - .07, H * .83], [R - .13, H * .955], [(R + hole) / 2, H + .012], [hole + .11, H * .935], [hole + .012, H * .7]].map(([x, y]) => [x, y + .014] as [number, number]), from, length), coat);
        for (let a = from + .15; a < from + length - .1; a += .22 + rnd() * .2) {
          const long = .07 + rnd() * .22;
          add(new CapsuleGeometry(.038 + rnd() * .02, long, 4, 10), coat, Math.sin(a) * (R - .045), H * .83 - long / 2, Math.cos(a) * (R - .045));
        }
      }
      on = {
        at(u, v) {
          const a = u * TAU, inner = hole + .09, r = inner + (R - .17 - inner) * v;
          const off = (r - (R + hole) / 2) / ((R - hole) / 2);
          return [Math.sin(a) * r, H - .07 * off * off + .012, Math.cos(a) * r];
        },
        skip: (x, z) => cut && Math.abs(Math.atan2(x, z)) < .66,
        side: (u, v) => { const a = u * TAU; return cut && Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < .66 ? null : [Math.sin(a) * (R + .01), H * v, Math.cos(a) * (R + .01)]; },
        middle: [0, H, -(R + hole) / 2], radius: R,
      };
    } else {
      const plan = footprint(shape, R);
      const from = cut ? CUT_TO : 0, to = cut ? CUT_FROM + TAU : TAU;
      for (const [y, h, material] of layers) {
        add(side(plan, h, from, to, y + h >= H - .001 ? .05 : .001), material, 0, y);
        add(cap(plan, y + h, from, to, y + h >= H - .001 ? .05 : 0), material);
      }
      if (cut) {
        const content = {sponge: tier.sponge, fillings: tier.fillings};
        const inner = standard('#ffffff', .88, {map: own(cutFace(content, coated || wet ? color : shade(base, -.1), false, 9, spec.syrup))});
        add(slice(plan, CUT_FROM, H), inner);
        add(slice(plan, CUT_TO, H), inner);
      }
      if (wet) {
        add(cap(plan, H + .006, from, to, .045), coat);
        add(drip({r: R, h: H, y: 0, plan}, from, to, random(31)), coat);
      }
      on = {
        at(u, v) {
          const [x, z] = plan(u * TAU);
          return [x * v * .9, H + .006, z * v * .9];
        },
        side(u, v) {
          const a = u * TAU, [x, z] = plan(a), turn = (Math.atan2(z, x) + TAU) % TAU;
          return cut && turn > CUT_FROM - .06 && turn < CUT_TO + .06 ? null : [x * 1.01, H * v, z * 1.01];
        },
        skip(x, z) {
          const a = (Math.atan2(z, x) + TAU) % TAU;
          return cut && a > CUT_FROM - .06 && a < CUT_TO + .06;
        },
        middle: [0, H, cut ? -.3 : 0], radius: shape === 'rectangle' ? .75 : .95,
      };
    }
    // Chantininho is piped; pasta americana is smooth and finished with a border.
    if (kind === 'whipped') {
      const cream = standard(shade(color, .35), .8);
      const profile: [number, number][] = [[0, 0], [.1, .005], [.105, .035], [.07, .052], [.078, .078], [.04, .098], [.045, .12], [0, .155]];
      for (let k = 0; k < 16; k++) {
        const [x, y, z] = on.at(k / 16, shape === 'ring' ? .72 : .97);
        if (!on.skip(x, z)) add(lathe(profile, 0, TAU, 9), cream, x, y - .02, z);
      }
    }
    if (kind === 'fondant' || kind === 'whipped') {
      const bead = standard(kind === 'fondant' ? '#E9C9B4' : shade(color, .3), .45);
      const edge = shape === 'ring' ? (a: number): [number, number] => [Math.sin(a) * R, Math.cos(a) * R] : footprint(shape, R);
      for (let k = 0; k < 90; k++) {
        const [x, z] = edge(k / 90 * TAU);
        if (!on.skip(x, z)) add(new SphereGeometry(.035, 12, 8), bead, x, .035, z);
      }
    }
    if (sifted) dust(on, tools, group, kind === 'cinnamon' ? ['#8A4B22', '#A8672F', '#E9D3AE'] : ['#FFFFFF', '#FBF7EE'], 1100);
    decorate(on);
    // Room above only when something tall stands on it.
    height = H + (extras.some(k => TALL.test(k)) ? .8 : .14);
  } else if (family === 'pot') {
    radius = .9;
    const R = .56, H = 1.2, plastic = spec.pack === 'plastic';
    // The layers as stacked; without a choice yet, sponge and filling in turns.
    const stacked = spec.layers?.length ? spec.layers.slice(0, 8)
      : Array.from({length: 6}, (_, i) => i % 2 ? `filling:${tier.fillings[(i >> 1) % (tier.fillings.length || 1)] ?? 'generic'}` : `sponge:${tier.sponge}`);
    const each = H / Math.max(6, stacked.length);
    const gap = mode === 'layers' ? .14 : 0;
    const wide = (y: number) => plastic ? R - .15 + .15 * Math.min(1, y / H) : R;
    stacked.forEach((key, i) => {
      const [group_, look] = key.split(':') as ['sponge' | 'filling', string];
      const material = group_ === 'filling' ? glossy(hue('filling', look), .45) : standard(hue('sponge', look), .95);
      const y = each * (i + .5) + .03;
      const layer = add(new CylinderGeometry(wide(y + each / 2) - .035, wide(y - each / 2) - .035, each - .004, 48), material, 0, y);
      moving.push({object: layer, from: y, to: y + gap * i});
    });
    const lift = mode === 'layers' ? gap * (stacked.length - 1) : 0;
    const top = each * stacked.length + .03;
    if (mode !== 'layers') {
      const glass = own(new MeshPhysicalMaterial({color: '#EAF4F6', roughness: .05, transparent: true, opacity: plastic ? .16 : .22, side: DoubleSide, depthWrite: false, clearcoat: 1}));
      const wall: [number, number][] = plastic ? [[0, 0], [R - .17, 0], [R - .15, .03], [R, H + .08]]
        : [[0, 0], [R - .05, 0], [R, .06], [R, H + .02], [R - .07, H + .12], [R - .07, H + .2]];
      add(lathe(wall), glass).castShadow = false;
      add(new TorusGeometry(plastic ? R : R - .07, plastic ? .018 : .028, 10, 72), glass, 0, plastic ? H + .08 : H + .2).rotation.x = Math.PI / 2;
      if (spec.pack === 'lid') {
        const lid = add(new CylinderGeometry(R - .04, R - .04, .09, 48), glossy('#C9A24E', .3), .7, .05, .45);
        lid.rotation.y = .4;
      }
    }
    const on: Surface = {
      at: (u, v) => [Math.cos(u * TAU) * v * (R - .12), top + lift, Math.sin(u * TAU) * v * (R - .12)],
      skip: () => false, middle: [0, top + lift, 0], radius: R,
    };
    for (const kind of new Set(extras)) {
      if (kind !== 'cream') { topping(kind, on, tools, group, spec.text); continue; }
      const cream = glossy('#FFFCF4', .55);
      for (let k = 0; k < 4; k++) add(new TorusGeometry(.34 - k * .09, .085 - k * .01, 14, 48), cream, 0, top + .06 + k * .085 + lift).rotation.x = Math.PI / 2;
    }
    height = Math.max(H + .45, top + lift + (extras.some(k => TALL.test(k)) ? .9 : .45));
  } else if (family === 'savory' || family === 'sweets') {
    radius = 1.3;
    height = family === 'savory' ? .65 : .55;
    plate(radius);
    fillTray(spec.tray?.length ? spec.tray : sample(family), tools, group);
  } else {
    // Anything else: a closed box with a ribbon.
    radius = 1.05; height = 1.15;
    const card = standard('#EAD8C0', .8), ribbon = glossy('#8E3F63', .4);
    add(new BoxGeometry(1.4, .62, 1.4), card, 0, .31);
    add(new BoxGeometry(1.48, .16, 1.48), card, 0, .66);
    add(new BoxGeometry(1.5, .81, .2), ribbon, 0, .345);
    add(new BoxGeometry(.2, .81, 1.5), ribbon, 0, .345);
    for (const side of [-1, 1]) {
      const loop = add(new TorusGeometry(.16, .05, 12, 40), ribbon, side * .15, .86);
      loop.rotation.set(0, 0, side * -.6);
    }
    add(new SphereGeometry(.08, 16, 12), ribbon, 0, .8);
  }

  const soft = own(radial([[0, 'rgba(74,44,28,.34)'], [.55, 'rgba(74,44,28,.12)'], [1, 'rgba(74,44,28,0)']]));
  const table = new Mesh(own(new CircleGeometry(radius * 1.15, 64)), own(new MeshBasicMaterial({map: soft, transparent: true, depthWrite: false})));
  table.rotation.x = -Math.PI / 2;
  table.position.set(.06, -.1, 0);
  group.add(table);

  return {
    group, height, radius, bottom,
    spread(t) { for (const m of moving) m.object.position.y = m.from + (m.to - m.from) * t; },
    dispose() { for (const thing of owned) thing.dispose(); },
  };
}
