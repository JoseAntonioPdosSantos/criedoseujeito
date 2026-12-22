// Builds the cake as 3D geometry. Units are the drawing's divided by 100;
// +z points at the viewer, y is up, the stand's plate is at y = 0.
import {
  BoxGeometry, BufferGeometry, CapsuleGeometry, CircleGeometry, Color, CylinderGeometry, DoubleSide, Float32BufferAttribute, Group,
  InstancedMesh, LatheGeometry, type Material, Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial,
  MeshStandardMaterial, Object3D, PlaneGeometry, Quaternion, Shape, ShapeGeometry, SphereGeometry, Sprite,
  SpriteMaterial, TorusGeometry, Vector2, Vector3, Euler, type Texture,
} from 'three';
import {CUT_FROM, CUT_TO, HEIGHTS, LAYERS, RADII, dripColor, footprint, hue, random, shade, type Mode, type Spec} from './shared';
import {TALL, buildFamily} from './families';
import {pipe, wall as finishWall} from './finishes';
import {RICH, dust, topping, type Surface} from './toppings';
import {candleStripes, cutFace, nakedSide, radial, relief, sponge as spongeTexture} from './textures';

const TAU = Math.PI * 2, EDGE = .045;
type Plan = (a: number) => [number, number];
export interface Tier { r: number; h: number; y: number; plan: Plan; }

// --- geometry --------------------------------------------------------------

// A point of the floor plan pulled towards the centre by `inset` (negative pushes out).
export function ring(plan: Plan, a: number, inset: number, y: number): [number, number, number] {
  const [x, z] = plan(a), k = 1 - inset / Math.hypot(x, z);
  return [x * k, y, z * k];
}

// Sheet of rows × columns of points, with texture coordinates.
function sheet(rows: [number, number, number][][], uv: (row: number, col: number) => [number, number]): BufferGeometry {
  const position: number[] = [], uvs: number[] = [], index: number[] = [];
  const cols = rows[0].length;
  rows.forEach((row, i) => row.forEach((p, j) => { position.push(...p); uvs.push(...uv(i, j)); }));
  for (let i = 0; i < rows.length - 1; i++) {
    for (let j = 0; j < cols - 1; j++) {
      const a = i * cols + j, b = a + 1, c = a + cols, d = c + 1;
      index.push(a, b, c, b, d, c);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(position, 3));
  geometry.setAttribute('uv', new Float32BufferAttribute(uvs, 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

// Angles run downwards so the faces of the sheet look outwards.
const angles = (from: number, to: number, steps: number) => Array.from({length: steps + 1}, (_, j) => to - (to - from) * j / steps);

// Side wall with a rounded top edge.
export function side(plan: Plan, h: number, from: number, to: number, edge = EDGE): BufferGeometry {
  const profile: [number, number][] = [[0, 0], [h * .33, 0], [h * .66, 0], [h - edge, 0]];
  for (let k = 1; k <= 5; k++) {
    const t = k / 5 * Math.PI / 2;
    profile.push([h - edge + edge * Math.sin(t), edge * (1 - Math.cos(t))]);
  }
  const around = angles(from, to, 180);
  return sheet(profile.map(([y, inset]) => around.map(a => ring(plan, a, inset, y))),
    (i, j) => [j / 180, profile[i][0] / h]);
}

// Flat cap at height y, optionally with the slice missing.
export function cap(plan: Plan, y: number, from: number, to: number, inset: number): BufferGeometry {
  const position: number[] = [0, y, 0], uvs: number[] = [.5, .5], index: number[] = [];
  const around = angles(from, to, 160);
  around.forEach((a, j) => {
    const p = ring(plan, a, inset, y);
    position.push(...p);
    uvs.push(.5 + p[0] / 3, .5 - p[2] / 3);
    if (j) index.push(0, j, j + 1);
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(position, 3));
  geometry.setAttribute('uv', new Float32BufferAttribute(uvs, 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

// One of the two faces left by the missing slice, from the centre to the outside.
export function slice(plan: Plan, angle: number, h: number): BufferGeometry {
  const outline: [number, number][] = [[0, 0], [1, 0], [1, h - EDGE]];
  const [x, z] = plan(angle), radius = Math.hypot(x, z);
  for (let k = 1; k <= 5; k++) {
    const t = k / 5 * Math.PI / 2;
    outline.push([1 - EDGE * (1 - Math.cos(t)) / radius, h - EDGE + EDGE * Math.sin(t)]);
  }
  outline.push([0, h]);
  const position: number[] = [], uvs: number[] = [], index: number[] = [];
  outline.forEach(([u, y], i) => {
    position.push(x * u, y, z * u);
    uvs.push(u, y / h);
    if (i > 1) index.push(0, i - 1, i);
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(position, 3));
  geometry.setAttribute('uv', new Float32BufferAttribute(uvs, 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

// Chocolate running over the edge: one continuous skin whose lower border drips.
export function drip(tier: Tier, from: number, to: number, rnd: () => number): BufferGeometry {
  const columns = 560, around = angles(from, to, columns);
  const length: number[] = [0];
  for (let j = 1; j <= columns; j++) {
    const a = tier.plan(around[j - 1]), b = tier.plan(around[j]);
    length.push(length[j - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  const drops: [number, number, number][] = []; // centre, half width, length
  for (let s = .06 + rnd() * .1; s < length[columns] - .05; s += .13 + rnd() * .15) {
    drops.push([s, .028 + rnd() * .024, tier.h * (.1 + rnd() ** 1.5 * .5)]);
  }
  const hang = length.map(s => {
    let d = .045 + .012 * Math.sin(s * 23);
    for (const [c, w, long] of drops) {
      const x = Math.abs(s - c) / w;
      if (x < 1) d = Math.max(d, long * (1 - x ** 4));
    }
    return d;
  });
  const rows = 14;
  return sheet(Array.from({length: rows + 1}, (_, i) => around.map((a, j) => {
    if (i < 5) { // over the rounded edge
      const t = (4 - i) / 4 * Math.PI / 2;
      return ring(tier.plan, a, EDGE * (1 - Math.cos(t)) - .006, tier.h - EDGE + EDGE * Math.sin(t) + .006);
    }
    const t = (i - 4) / (rows - 4);
    const thick = .006 + .02 * Math.sqrt(Math.max(0, 1 - t ** 6)) * Math.min(1, hang[j] * 6);
    return ring(tier.plan, a, i === rows ? 0 : -thick, tier.h - EDGE - hang[j] * t);
  })), (i, j) => [j / columns, 1 - i / rows]);
}

// --- model -----------------------------------------------------------------

export interface Model {
  group: Group;
  /** Lowest point; the stand's foot when missing. */
  bottom?: number;
  height: number;
  radius: number;
  /** Moves layers apart; t from 0 to 1. Only the layers view uses it. */
  spread(t: number): void;
  dispose(): void;
}

// The size shows against the other sizes of the shop: the camera is fitted to
// the middle of the range, so a bigger choice really looks bigger.
export function build(spec: Spec, mode: Mode): Model {
  const made = shape(spec, mode), scale = spec.scale ?? 1;
  if (scale === 1) return made;
  const group = new Group();
  made.group.scale.setScalar(scale);
  group.add(made.group);
  return {...made, group, bottom: (made.bottom ?? -1.08) * Math.max(1, scale), height: made.height * Math.max(1.04, scale), radius: made.radius * 1.06};
}

function shape(spec: Spec, mode: Mode): Model {
  const family = spec.family ?? 'cake';
  if (spec.shape === 'number' || spec.shape === 'letter') return buildFamily('glyph', spec, mode);
  if (family !== 'cake' && family !== 'wedding' && family !== 'mini') return buildFamily(family, spec, mode);
  const group = new Group();
  const owned: { dispose(): void }[] = [];
  const own = <T extends { dispose(): void }>(thing: T) => { owned.push(thing); return thing; };
  const textures = new Map<string, Texture>();
  const texture = <T extends Texture>(key: string, make: () => T): T => {
    if (!textures.has(key)) textures.set(key, own(make()));
    return textures.get(key) as T;
  };
  const standard = (color: string, roughness = .7, extra: Partial<MeshStandardMaterial> = {}) => {
    const material = own(new MeshStandardMaterial({color: new Color(color), roughness, side: DoubleSide}));
    Object.assign(material, extra);
    return material;
  };
  // Frosting is soft and velvety: a little sheen at grazing angles, no shine.
  const creamy = (color: string, roughness: number, extra: Partial<MeshPhysicalMaterial> = {}) => {
    const material = own(new MeshPhysicalMaterial({color: new Color(color), roughness, side: DoubleSide, sheen: .5, sheenRoughness: .6, sheenColor: new Color('#FFF6EA')}));
    Object.assign(material, extra);
    return material;
  };
  const glossy = (color: string, roughness = .22, clearcoat = .8) =>
    own(new MeshPhysicalMaterial({color: new Color(color), roughness, clearcoat, clearcoatRoughness: .18, side: DoubleSide}));
  const add = (geometry: BufferGeometry, material: Material, parent: Object3D = group, shadows = true) => {
    const mesh = new Mesh(own(geometry), material);
    mesh.castShadow = shadows;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  const tools = {
    add: (geometry: BufferGeometry, material: Material, parent: Group) => add(geometry, material, parent),
    standard, glossy: (c: string, r = .3) => glossy(c, r), group: () => new Group(), own,
  };

  const color = hue('color', spec.color), running = dripColor(spec.color);
  const bump = relief(spec.frosting);
  const wet = ['ganache', 'chocolate', 'goiabada', 'milk', 'lemon'].includes(spec.frosting);
  // Icing sugar and cinnamon are sifted over the bare cake.
  const sifted = spec.frosting === 'powdered-sugar' || spec.frosting === 'cinnamon';
  const bare = sifted ? hue('sponge', spec.tiers[0]?.sponge ?? 'generic') : '';
  const frosting: Material = sifted ? standard(shade(bare, -.1), .85)
    : wet ? glossy(color, spec.frosting === 'ganache' ? .22 : .3)
    : spec.frosting === 'fondant' ? standard(color, .92)
    : creamy(color, spec.frosting === 'buttercream' ? .55 : spec.frosting === 'whipped' ? .82 : .68,
      bump ? {bumpMap: bump, bumpScale: spec.frosting === 'whipped' ? .9 : 1.4} : {});
  // The finish paints the side, changes how it shines or pipes something on it.
  // A reveal cake is half pink and half blue unless a finish says otherwise.
  const style = spec.finish !== 'smooth' ? spec.finish : spec.frosting === 'mirror' ? 'mirror' : spec.sheen === 'rainbow' ? 'rainbow' : spec.theme === 'reveal' ? 'reveal' : 'smooth';
  const surfaced = sifted ? undefined : finishWall(style, color);
  const metal = spec.sheen === 'metal' ? .5 : spec.sheen === 'pearl' ? .4 : 0;
  const dressed: Material = surfaced && (surfaced.map || surfaced.rough !== undefined || metal)
    ? own(new MeshPhysicalMaterial({color: new Color(surfaced.map ? '#ffffff' : color), map: surfaced.map ? own(surfaced.map) : null,
      roughness: surfaced.rough ?? (metal ? .3 : .6), metalness: surfaced.metal ?? metal, clearcoat: surfaced.clear ?? (wet ? .7 : 0)}))
    : frosting;
  // Finishes that go over the top as well as around the side.
  const whole = ['marble', 'watercolor', 'wood', 'mirror', 'metallic', 'pearl', 'velvet', 'rustic', 'spatula', 'grainy', 'airbrush', 'craquele', 'smooth'].includes(style);
  const lid = whole ? dressed : frosting;
  const rim = spec.finish === 'sharp' ? .008 : spec.finish === 'rounded' ? .12 : EDGE;
  const chocolate = glossy(running, .36, .3); // glossy, without mirroring the room

  const count = spec.tiers.length;
  const plate = count ? RADII[count - 1][0] / 100 + .3 : 1.46;
  if (family === 'mini') box(plate);
  else stand(plate);

  let top = 0;
  const tiers: Tier[] = spec.tiers.map((_, i) => {
    const r = RADII[count - 1][i] / 100, h = HEIGHTS[count - 1][i] / 100;
    const tier = {r, h, y: top, plan: footprint(spec.shape, r)};
    top += h;
    return tier;
  });

  const moving: { object: Object3D; from: number; to: number }[] = [];
  const cut = mode === 'cut';
  // The missing slice: what remains goes the long way round from one face to the other.
  const from = cut ? CUT_TO : 0, to = cut ? CUT_FROM + TAU : TAU;

  if (mode === 'layers') {
    let lift = 0;
    const gap = count > 2 ? .09 : .13;
    tiers.forEach((tier, i) => {
      const content = spec.tiers[i];
      const crumbs = texture(`sponge-${content.sponge}`, () => spongeTexture(content.sponge, 3));
      const parts = LAYERS.slice(1).map((end, k) => {
        const chosen = content.fillings[(k >> 1) % (content.fillings.length || 1)];
        if (!(k % 2)) return {h: (end - LAYERS[k]) * tier.h, material: standard('#ffffff', .9, {map: crumbs}), soaked: true};
        const tint = chosen ? hue('filling', chosen) : shade(hue('sponge', content.sponge), -.12);
        return {h: (end - LAYERS[k]) * tier.h, material: glossy(tint, .4)};
      });
      parts.push({h: .07, material: spec.finish === 'drip' ? chocolate : lid as any});
      let y = tier.y;
      // The syrup shows as a wet film over each layer of sponge.
      const wetted = spec.syrup ? parts.flatMap(p => 'soaked' in p ? [p, {h: .014, material: glossy(spec.syrup!, .12)}] : [p]) : parts;
      for (const part of wetted) {
        const slab = new Group();
        const edge = Math.min(EDGE, part.h * .45);
        add(side(tier.plan, part.h, 0, TAU, edge), part.material, slab);
        add(cap(tier.plan, part.h, 0, TAU, edge), part.material, slab);
        add(cap(tier.plan, 0, 0, TAU, 0), part.material, slab);
        slab.position.y = y;
        group.add(slab);
        moving.push({object: slab, from: y, to: y + lift});
        y += part.h;
        lift += gap;
      }
    });
    if (tiers.length) {
      const last = tiers[tiers.length - 1], lid = new Group();
      decorate([{...last, y: last.y + .07}], lid);
      group.add(lid);
      moving.push({object: lid, from: 0, to: lift - gap});
    }
    top += lift;
  } else {
    tiers.forEach((tier, i) => {
      const holder = new Group();
      holder.position.y = tier.y;
      group.add(holder);
      const content = spec.tiers[i];
      const naked = spec.finish === 'naked' || spec.finish === 'semi-naked';
      const cover = spec.finish === 'naked' ? .05 : .42;
      const wall = naked ? standard('#ffffff', .85, {map: texture(`naked-${i}`, () => nakedSide(content, color, 40 + i, cover))}) : dressed;
      add(side(tier.plan, tier.h, from, to, rim), wall, holder);
      add(cap(tier.plan, tier.h, from, to, rim), spec.finish === 'drip' ? chocolate : spec.finish === 'naked' ? standard(shade(hue('sponge', content.sponge), -.05), .9) : lid, holder);
      if (cut) {
        const inner = standard('#ffffff', .88, {map: texture(`cut-${i}`, () => cutFace(content, spec.finish === 'drip' ? running : color, naked, 60 + i, spec.syrup))});
        add(slice(tier.plan, CUT_FROM, tier.h), inner, holder);
        add(slice(tier.plan, CUT_TO, tier.h), inner, holder);
      }
      if (spec.finish === 'drip') add(drip(tier, from, to, random(31 + i)), chocolate, holder);
      pipe(spec.finish, {at: (a, out, y) => new Vector3(...ring(tier.plan, a, -out, y)), from: cut ? CUT_TO : 0, to: cut ? CUT_FROM + TAU : TAU, r: tier.r, h: tier.h},
        color, hue('filling', content.fillings[0] ?? 'generic'), {add: (geometry, material, parent) => add(geometry, material, parent), own}, holder);
      if (style === 'smooth' && (spec.frosting === 'whipped' || spec.frosting === 'buttercream')) beads(tier, holder);
      if (style === 'smooth' && (spec.frosting === 'whipped' || spec.frosting === 'meringue') && i === tiers.length - 1 && !spec.decorations.length && !spec.text && !spec.theme) rosettes(tier, holder);
    });
    if (tiers.length) decorate(tiers, group);
  }
  if (family === 'wedding' && tiers.length && mode !== 'layers') wedding();

  // What tells a wedding cake apart: a string of pearls around the foot of every
  // tier and two rings on top.
  function wedding() {
    const pearl = standard('#F3EBDD', .18, {metalness: .55});
    for (const tier of tiers) {
      const places: Vector3[] = [];
      const start = cut ? CUT_TO : 0, end = cut ? CUT_FROM + TAU : TAU - .001;
      const total = Math.round((end - start) * tier.r / .058);
      for (let k = 0; k <= total; k++) places.push(new Vector3(...ring(tier.plan, start + (end - start) * k / total, -.022, tier.y + .028)));
      instances(new SphereGeometry(.028, 14, 10), pearl, places.map(p => ({p})), group);
    }
    const gold = standard('#CDA55A', .25, {metalness: 1});
    const last = tiers[tiers.length - 1];
    for (const [x, turn] of [[-.085, .5], [.085, -.5]]) {
      const hoop = add(new TorusGeometry(.16, .022, 16, 72), gold);
      hoop.position.set(x, last.y + last.h + .17, cut ? -last.r * .25 : 0);
      hoop.rotation.y = turn;
    }
  }

  // A small cake travels in its open box, not on a stand.
  function box(radius: number) {
    const kraft = standard('#C9A27A', .85), side = radius * 1.95;
    add(new BoxGeometry(side, .08, side), kraft).position.y = -.04;
    for (const [x, z, w, d] of [[0, -side / 2, side, .05], [-side / 2, 0, .05, side], [side / 2, 0, .05, side]]) {
      add(new BoxGeometry(w, .22, d), kraft).position.set(x, .03, z);
    }
    const lid = add(new BoxGeometry(side, side * .5, .05), kraft);
    lid.position.set(0, side * .23, -side / 2 - .1);
    lid.rotation.x = -.22;
    if (spec.pack === 'kit') { // the card that goes with a gift
      const tag = add(new BoxGeometry(.42, .28, .015), standard('#FFF9EE', .8));
      tag.position.set(side * .34, .16, side / 2 + .06);
      tag.rotation.set(-.25, -.2, .08);
      const seal = add(new SphereGeometry(.05, 14, 10), glossy('#C9204A', .3));
      seal.position.set(side * .34, .17, side / 2 + .09);
    }
    if (spec.pack === 'bow' || spec.pack === 'kit') {
      const ribbon = glossy('#8E3F63', .4);
      add(new BoxGeometry(side + .03, .09, .03), ribbon).position.set(0, .02, side / 2);
      for (const turn of [-1, 1]) {
        const loop = add(new TorusGeometry(.13, .035, 10, 32), ribbon);
        loop.position.set(turn * .13, .06, side / 2 + .04);
        loop.rotation.z = turn * -.5;
      }
    }
  }

  // The top of a tier, for what is spread over it.
  function surface(tier: Tier, above?: Tier): Surface {
    const inner = above ? Math.min(.9, above.r / tier.r + .06) : 0;
    return {
      at(u, v) {
        const a = u * TAU, [x, z] = tier.plan(a), k = (inner + (.9 - inner) * v);
        return [x * k, tier.y + tier.h, z * k];
      },
      skip(x, z) {
        const a = (Math.atan2(z, x) + TAU) % TAU;
        return cut && a > CUT_FROM - .06 && a < CUT_TO + .06;
      },
      side(u, v) {
        const a = u * TAU;
        return cut && a > CUT_FROM - .06 && a < CUT_TO + .06 ? null : ring(tier.plan, a, -.012, tier.y + tier.h * v);
      },
      middle: [0, tier.y + tier.h, cut ? -tier.r * .3 : 0],
      radius: tier.r,
    };
  }

  // Piped swirls around the edge: what tells chantininho apart at a glance.
  function rosettes(tier: Tier, parent: Object3D) {
    const cream = creamy(shade(color, .25), .8);
    const profile = [[0, 0], [.07, .004], [.074, .025], [.05, .038], [.056, .056], [.03, .07], [.032, .086], [0, .11]].map(([x, y]) => new Vector2(x, y));
    const on = surface(tier);
    const count = Math.round(tier.r * 14);
    for (let k = 0; k < count; k++) {
      const [x, y, z] = on.at(k / count, .93);
      if (!on.skip(x, z)) add(new LatheGeometry(profile, 9), cream, parent).position.set(x, y, z);
    }
  }

  function beads(tier: Tier, parent: Object3D) {
    const places: Vector3[] = [];
    const start = cut ? CUT_TO : 0, end = cut ? CUT_FROM + TAU : TAU - .001;
    const total = Math.round((end - start) * tier.r / .068);
    for (let k = 0; k <= total; k++) places.push(new Vector3(...ring(tier.plan, start + (end - start) * k / total, -.01, .03)));
    instances(new SphereGeometry(.036, 14, 10), standard(shade(color, .1), .6), places.map(p => ({p})), parent);
  }

  function instances(geometry: BufferGeometry, material: Material,
    items: { p: Vector3; r?: Euler; s?: number; c?: string }[], parent: Object3D) {
    if (!items.length) return;
    const mesh = new InstancedMesh(own(geometry), material, items.length);
    const matrix = new Matrix4(), rotation = new Quaternion();
    items.forEach(({p, r, s = 1, c}, k) => {
      matrix.compose(p, rotation.setFromEuler(r || new Euler()), new Vector3(s, s, s));
      mesh.setMatrixAt(k, matrix);
      if (c) mesh.setColorAt(k, new Color(c));
    });
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    own(mesh);
    parent.add(mesh);
  }

  function stand(radius: number) {
    const china = glossy('#FBF7F0', .3);
    const gold = standard('#CDA55A', .28, {metalness: 1});
    const lathe = (points: [number, number][]) => new LatheGeometry(points.map(([x, y]) => new Vector2(x, y)), 96);
    add(lathe([[0, -.09], [radius - .02, -.09], [radius, -.065], [radius, -.015], [radius - .025, 0], [0, 0]]), china);
    add(lathe([[radius * .5, -.8], [radius * .49, -.775], [radius * .26, -.7], [.24, -.54], [.17, -.34], [.22, -.09]]), china);
    for (const [r, y, thickness] of [[radius - .06, .001, .006], [radius, -.04, .012], [radius * .5, -.795, .014]]) {
      const hoop = add(new TorusGeometry(r, thickness, 8, 128), gold, group, false);
      hoop.rotation.x = Math.PI / 2;
      hoop.position.y = y;
    }
  }

  function decorate(on: Tier[], parent: Object3D) {
    const kinds = new Set(spec.decorations), upper = on[on.length - 1], rnd = random(7);
    const spot = (tier: Tier, deg: number, reach: number, lift = 0) => {
      const [x, z] = tier.plan(deg * Math.PI / 180);
      return new Vector3(x * reach, tier.y + tier.h + lift, z * reach);
    };
    const missing = (deg: number) => {
      const a = (((deg % 360) + 360) % 360) * Math.PI / 180;
      return cut && a > CUT_FROM - .1 && a < CUT_TO + .1;
    };
    const scale = Math.min(1.12, Math.max(.86, upper.r / .9));
    const flowers = kinds.has('flowers');
    const holder = parent as Group;
    if (sifted) {
      const tones = spec.frosting === 'cinnamon' ? ['#8A4B22', '#A8672F', '#E9D3AE'] : ['#FFFFFF', '#FBF7EE'];
      on.forEach((tier, level) => dust(surface(tier, on[level + 1]), tools, holder, tones, 900));
    }
    // The shop's decorations, then the event and what was asked to be written.
    const extras = [...kinds, ...(spec.theme ? [`theme:${spec.theme}`] : []), ...(spec.text && !spec.decorations.some(d => d.startsWith('topper')) ? ['text'] : [])];
    for (const kind of extras) {
      if (RICH.includes(kind)) continue;
      // What covers the side goes on every tier; the rest stands on the top one.
      if (kind.startsWith('side:') || kind === 'orn:ribbons') on.forEach(tier => topping(kind, surface(tier), tools, holder, spec.text));
      else topping(kind, surface(upper), tools, holder, spec.text);
    }

    if (kinds.has('sprinkles')) {
      const tones = ['#C9808B', '#C29A45', '#FFF8EC', '#7E9468', '#8E3B4A'];
      const bits: { p: Vector3; r: Euler; c: string }[] = [];
      on.forEach((tier, level) => {
        const above = on[level + 1], inner = above ? above.r / tier.r + .08 : 0;
        for (let k = 0; k < (above ? 110 : 190); k++) {
          const deg = rnd() * 360, reach = inner + Math.sqrt(rnd()) * (.92 - inner), turn = rnd() * TAU;
          if (!missing(deg)) bits.push({p: spot(tier, deg, reach, .012), r: new Euler(Math.PI / 2, 0, turn), c: tones[k % tones.length]});
        }
      });
      instances(new CapsuleGeometry(.009, .036, 3, 6), standard('#ffffff', .45), bits, parent);
    }

    if (kinds.has('generic')) {
      const pearls: { p: Vector3; s: number }[] = [];
      for (let deg = 0; deg < 360; deg += 12) {
        if (missing(deg) || (flowers && deg > 135 && deg < 200)) continue;
        const s = deg % 24 ? .65 : 1;
        pearls.push({p: spot(upper, deg, .86, .035 * s), s});
      }
      instances(new SphereGeometry(.038, 20, 14), standard('#D9B565', .22, {metalness: .9}), pearls, parent);
    }

    if (kinds.has('strawberries')) {
      const skin = glossy('#C01F3A', .35), leaves = standard('#4F7B3A', .7);
      const body = new LatheGeometry([[0, 0], [.035, .012], [.075, .055], [.102, .115], [.108, .16], [.09, .2], [.05, .222], [0, .214]]
        .map(([x, y]) => new Vector2(x, y)), 28);
      const seed = new SphereGeometry(.006, 6, 4);
      const seedMaterial = standard('#F0CB74', .5);
      const sepal = new ShapeGeometry(leafShape(.085, .032));
      for (let k = 0; k < 10; k++) {
        const deg = k * 36 + 12;
        if (missing(deg) || (flowers && deg > 120 && deg < 235)) continue;
        const berry = new Group();
        add(body, skin, berry);
        const seeds: { p: Vector3 }[] = [];
        for (let i = 0; i < 34; i++) {
          const v = .2 + (i / 34) * .68, a = i * 2.4;
          const y = v * .214;
          const radius = y < .115 ? .035 + (y - .012) * .65 : .108 - Math.max(0, y - .16) * .5;
          seeds.push({p: new Vector3(Math.cos(a) * radius, y, Math.sin(a) * radius)});
        }
        instances(seed, seedMaterial, seeds, berry);
        for (let i = 0; i < 6; i++) {
          const leaf = add(sepal, leaves, berry);
          leaf.rotation.set(-Math.PI / 2 + .25, 0, i * TAU / 6, 'YXZ');
          leaf.position.y = .22;
        }
        add(new CylinderGeometry(.008, .012, .06, 6), leaves, berry).position.set(.006, .245, 0);
        berry.position.copy(spot(upper, deg, kinds.has('generic') ? .6 : .68, -.012));
        berry.rotation.set((rnd() - .5) * .35, rnd() * TAU, (rnd() - .5) * .35);
        berry.scale.setScalar(scale * (.9 + rnd() * .2));
        parent.add(berry);
      }
    }

    if (flowers) {
      const blush = ['#F8C9D0', '#F2AEBB'], cream = ['#FFFBF2', '#FBEBD0'];
      const petal = petalGeometry();
      const leaf = new ShapeGeometry(leafShape(.27, .085), 12);
      const green = standard('#738C5E', .75);
      const pollen = standard('#C29A45', .4, {metalness: .6});
      const bloom = (tones: string[]) => {
        const flower = new Group();
        // A little light of their own, so petals do not turn grey in each other's shade.
        const materials = tones.map(t => standard(t, .72, {emissive: new Color(t).multiplyScalar(.14)}));
        [[8, 1.02, .32, 0], [7, .88, .72, 1], [6, .7, 1.05, 0], [5, .52, 1.3, 1], [3, .38, 1.45, 0]].forEach(([petals, size, tilt, tone], ringIndex) => {
          for (let i = 0; i < petals; i++) {
            const holder = new Group();
            holder.rotation.y = i * TAU / petals + ringIndex * .5;
            const mesh = add(petal, materials[tone], holder);
            mesh.rotation.x = -tilt;
            mesh.scale.setScalar(size);
            mesh.position.y = ringIndex * .012;
            flower.add(holder);
          }
        });
        const heart: { p: Vector3 }[] = [];
        for (let i = 0; i < 11; i++) heart.push({p: new Vector3(Math.cos(i * 2.4) * i * .0026, .088, Math.sin(i * 2.4) * i * .0026)});
        instances(new SphereGeometry(.011, 8, 6), pollen, heart, flower);
        return flower;
      };
      const bouquet = (at: Vector3, size: number, turn: number, full: boolean) => {
        const holder = new Group();
        holder.position.copy(at);
        holder.rotation.y = turn;
        holder.scale.setScalar(size);
        for (const angle of full ? [.2, 2.5, 4.3] : [.4, 3.4]) {
          const mesh = add(leaf, green, holder);
          mesh.rotation.set(-Math.PI / 2 + .08, 0, angle, 'YXZ');
          mesh.position.y = .014;
        }
        const main = bloom(full ? blush : cream);
        main.position.y = .055;
        main.rotation.x = .6; // faces whoever is looking
        main.scale.setScalar(full ? 1.15 : .8);
        holder.add(main);
        if (full) {
          for (const [x, z, s, tones] of [[-.17, .05, .66, cream], [.15, .09, .6, blush]] as const) {
            const small = bloom(tones as string[]);
            small.position.set(x, .032, z);
            small.rotation.set(.55, 0, -x * 2);
            small.scale.setScalar(s);
            holder.add(small);
          }
        }
        parent.add(holder);
      };
      bouquet(spot(upper, cut ? 188 : 158, .55), scale * 1.55, .3, true);
      bouquet(spot(upper, 318, .6), scale * 1.25, 2.1, false);
      if (on.length > 1) { // a second arrangement spills onto the bottom tier
        const low = on[0];
        bouquet(spot(low, 24, (1 + on[1].r / low.r) / 2), scale * 1.25, 1.1, true);
      }
    }

    if (kinds.has('candle')) {
      const candle = new Group();
      candle.position.set(0, upper.y + upper.h, cut ? -upper.r * .22 : 0);
      const wax = standard('#ffffff', .5, {map: texture('candle', candleStripes)});
      add(new CylinderGeometry(.028, .034, .46, 24), wax, candle).position.y = .23;
      add(new CylinderGeometry(.004, .004, .045, 6), standard('#3A2418', 1), candle).position.y = .48;
      const flame = new LatheGeometry([[0, 0], [.026, .018], [.034, .042], [.022, .08], [.006, .118], [0, .13]]
        .map(([x, y]) => new Vector2(x, y)), 24);
      add(flame, own(new MeshBasicMaterial({color: '#FFB43A', toneMapped: false})), candle, false).position.y = .495;
      const glow = new Sprite(own(new SpriteMaterial({
        map: texture('glow', () => radial([[0, 'rgba(255,214,130,.75)'], [1, 'rgba(255,214,130,0)']])),
        depthWrite: false, toneMapped: false,
      })));
      glow.position.y = .55;
      glow.scale.setScalar(.42);
      candle.add(glow);
      parent.add(candle);
    }
  }

  // The soft shadow the stand leaves on the table.
  const table = new Mesh(own(new PlaneGeometry(plate * 2.1, plate * 2.1)), own(new MeshBasicMaterial({
    map: texture('table', () => radial([[0, 'rgba(74,44,28,.34)'], [.55, 'rgba(74,44,28,.12)'], [1, 'rgba(74,44,28,0)']])),
    transparent: true, depthWrite: false,
  })));
  table.rotation.x = -Math.PI / 2;
  table.position.set(.08, family === 'mini' ? -.09 : -.81, 0);
  group.add(table);

  return {
    group,
    bottom: family === 'mini' ? -.15 : undefined,
    height: (count ? top : .1) + ([...spec.decorations, spec.text ? 'text' : '', spec.theme ? 'theme' : ''].some(k => TALL.test(k)) ? .66 : family === 'wedding' ? .42 : .26),
    radius: family === 'mini' ? plate * 1.22 : plate,
    spread(t) { for (const m of moving) m.object.position.y = m.from + (m.to - m.from) * t; },
    dispose() { for (const thing of owned) thing.dispose(); },
  };
}

function leafShape(length: number, width: number): Shape {
  const shape = new Shape();
  shape.moveTo(0, 0);
  shape.quadraticCurveTo(length * .45, width, length, 0);
  shape.quadraticCurveTo(length * .45, -width, 0, 0);
  return shape;
}

// A cupped petal growing from the origin towards +z.
function petalGeometry(): BufferGeometry {
  const geometry = new CircleGeometry(1, 24);
  const position = geometry.getAttribute('position');
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), y = position.getY(i);
    const along = (y + 1) / 2; // 0 at the base, 1 at the tip
    const px = x * .07 * (.35 + along * .8);
    position.setXYZ(i, px, along ** 2 * .045 + px * px * 4, along * .125);
  }
  geometry.computeVertexNormals();
  return geometry;
}
