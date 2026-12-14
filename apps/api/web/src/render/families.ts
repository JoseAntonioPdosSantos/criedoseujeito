// The drawings that are not a layer cake on a stand. Same units and axes as
// model.ts: +z at the viewer, y up, the table's top at y = 0.
import {
  BoxGeometry, BufferGeometry, CapsuleGeometry, CircleGeometry, Color, CylinderGeometry, DoubleSide, Group, LatheGeometry,
  type Material, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, SphereGeometry,
  TorusGeometry, Vector2,
} from 'three';
import type {Model} from './model';
import {dripColor, hue, random, shade, type Family, type Mode, type Spec} from './shared';
import {radial, sponge as spongeTexture} from './textures';

const TAU = Math.PI * 2;

export function buildFamily(family: Family, spec: Spec, mode: Mode): Model {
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

  if (family === 'traditional') {
    // A ring cake with the topping running over it.
    const R = .98, hole = .26, H = .66;
    radius = 1.22; height = 1.05;
    plate(radius);
    const from = mode === 'cut' ? .62 : 0, length = mode === 'cut' ? TAU - 1.24 : TAU;
    const profile: [number, number][] = [[hole, 0], [R - .06, 0], [R, .08], [R - .04, H * .62], [R - .18, H * .92], [(R + hole) / 2, H], [hole + .12, H * .9], [hole, H * .55], [hole, 0]];
    const crumb = own(spongeTexture(tier.sponge, 5));
    add(lathe(profile, from, length), standard(shade(hue('sponge', tier.sponge), -.08), .85));
    if (mode === 'cut') {
      // The two faces show the crumb.
      for (const angle of [from, from + length]) {
        const face = add(new PlaneGeometry(R - hole - .05, H * .86), standard('#ffffff', .9, {map: crumb}), 0, H * .46);
        const mid = (R + hole) / 2 - .02;
        face.position.set(Math.sin(angle) * mid, H * .46, Math.cos(angle) * mid);
        face.rotation.y = angle - Math.PI / 2;
      }
    }
    const icing = spec.frosting === 'generic' ? dripColor(spec.color) : hue('color', spec.color);
    const glaze = glossy(icing, .3);
    add(lathe([[R - .11, H * .79], [R - .18, H * .93], [(R + hole) / 2, H + .012], [hole + .12, H * .91], [hole + .015, H * .7]].map(([x, y]) => [x, y + .014] as [number, number]), from, length), glaze);
    for (let a = from + .15; a < from + length - .1; a += .24 + rnd() * .2) {
      const long = .08 + rnd() * .2;
      const drop = add(new CapsuleGeometry(.04 + rnd() * .018, long, 4, 10), glaze);
      drop.position.set(Math.sin(a) * (R - .08), H * .82 - long / 2, Math.cos(a) * (R - .08));
    }
  } else if (family === 'pot') {
    radius = .9; height = 1.75;
    const R = .56, H = 1.2;
    const layers = 6;
    const gap = mode === 'layers' ? .14 : 0;
    for (let i = 0; i < layers; i++) {
      const filling = tier.fillings[(i >> 1) % (tier.fillings.length || 1)];
      const color = i % 2 ? (filling ? hue('filling', filling) : hue('filling', 'generic')) : hue('sponge', tier.sponge);
      const layer = add(new CylinderGeometry(R - .03, R - .03, H / layers - .004, 48), i % 2 ? glossy(color, .45) : standard(color, .9), 0, H / layers * (i + .5) + .03);
      moving.push({object: layer, from: layer.position.y, to: layer.position.y + gap * i});
    }
    const lift = mode === 'layers' ? gap * (layers - 1) : 0;
    height += lift;
    const glass = own(new MeshPhysicalMaterial({color: '#EAF4F6', roughness: .05, transparent: true, opacity: .22, side: DoubleSide, depthWrite: false, clearcoat: 1}));
    if (mode !== 'layers') {
      const jar = add(lathe([[0, 0], [R - .05, 0], [R, .06], [R, H + .02], [R - .07, H + .12], [R - .07, H + .2]]), glass);
      jar.castShadow = false;
      const lip = add(new TorusGeometry(R - .07, .028, 10, 72), glass, 0, H + .2);
      lip.rotation.x = Math.PI / 2;
    }
    const cream = glossy(hue('color', spec.color), .55);
    for (let k = 0; k < 4; k++) {
      const swirl = add(new TorusGeometry(.36 - k * .09, .085 - k * .01, 14, 48), cream, 0, H + .07 + k * .085 + lift);
      swirl.rotation.x = Math.PI / 2;
    }
  } else if (family === 'savory') {
    radius = 1.3; height = .7;
    plate(radius);
    const crust = [standard('#C9822F', .75), standard('#D9973F', .75), standard('#B56F27', .8)];
    const coxinha = lathe([[0, 0], [.13, .02], [.17, .09], [.15, .17], [.09, .26], [.035, .34], [0, .36]], 0, TAU, 28);
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8;
      add(coxinha.clone(), crust[i % 3], Math.sin(a) * .93, 0, Math.cos(a) * .93).rotation.y = a;
    }
    coxinha.dispose();
    for (let i = 0; i < 5; i++) { // round ones
      const a = i * TAU / 5 + .4;
      add(new SphereGeometry(.15, 20, 16), crust[(i + 1) % 3], Math.sin(a) * .47, .14, Math.cos(a) * .47);
    }
    const half = lathe([[0, 0], [.2, 0], [.2, .03], [.14, .08], [0, .1]], -Math.PI / 2, Math.PI, 24);
    for (let i = 0; i < 3; i++) add(half.clone(), standard('#E6B45C', .6), (i - 1) * .13, .015 + i * .06, (i - 1) * .05).rotation.y = i * .7 - .6;
    half.dispose();
  } else if (family === 'sweets') {
    radius = 1.3; height = .6;
    plate(radius);
    const kinds = [{ball: '#3E2016', bit: '#5A3020'}, {ball: '#F3E3BF', bit: '#FFFBF0'}, {ball: '#B8485E', bit: '#F4C7CF'}, {ball: '#4A2A1C', bit: '#D9B565'}];
    const paper = standard('#F6ECDD', .9), gold = standard('#B98D46', .5, {metalness: .6});
    const places: [number, number][] = [[0, 0]];
    for (let i = 0; i < 6; i++) places.push([Math.sin(i * TAU / 6) * .46, Math.cos(i * TAU / 6) * .46]);
    for (let i = 0; i < 11; i++) places.push([Math.sin(i * TAU / 11 + .2) * .93, Math.cos(i * TAU / 11 + .2) * .93]);
    places.forEach(([x, z], i) => {
      const kind = kinds[i % kinds.length];
      add(lathe([[0, .004], [.13, .004], [.19, .12]], 0, TAU, 20), i % 2 ? paper : gold, x, 0, z);
      add(new SphereGeometry(.155, 22, 16), glossy(kind.ball, .5), x, .15, z);
      for (let k = 0; k < 16; k++) {
        const a = rnd() * TAU, up = .25 + rnd() * .75, out = Math.sqrt(1 - up * up);
        const bit = add(new CapsuleGeometry(.008, .024, 3, 6), standard(kind.bit, .5), x + Math.cos(a) * out * .157, .15 + up * .157, z + Math.sin(a) * out * .157);
        bit.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3);
      }
    });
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
