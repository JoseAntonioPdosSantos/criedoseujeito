// A tray of savouries or of sweets: each kind the customer picked, in its own
// shape, as many of each as the share asked for.
import {
  BoxGeometry, BufferGeometry, CapsuleGeometry, CylinderGeometry, type Group, LatheGeometry, type Material,
  SphereGeometry, TorusGeometry, Vector2,
} from 'three';
import {random, shade, type Spec} from './shared';
import type {Tools} from './toppings';

export function fillTray(pieces: NonNullable<Spec['tray']>, tools: Tools, parent: Group): void {
  const {add, standard, glossy} = tools;
  const rnd = random(41);
  const lathe = (points: [number, number][], around = 22, from = 0, length = Math.PI * 2) =>
    new LatheGeometry(points.map(([x, y]) => new Vector2(x, y)), around, from, length);
  // Rings from the middle out: one piece, seven, then the rest at the rim.
  const places: [number, number][] = pieces.length <= 1 ? [[0, 0]] : [[0, 0]];
  for (let i = 0; i < 7; i++) places.push([Math.sin(i * Math.PI * 2 / 7) * .45, Math.cos(i * Math.PI * 2 / 7) * .45]);
  for (let i = 0; i < 16; i++) places.push([Math.sin(i * Math.PI / 8 + .2) * .92, Math.cos(i * Math.PI / 8 + .2) * .92]);

  places.slice(0, Math.max(pieces.length, 1)).forEach(([x, z], i) => {
    const {form, color} = pieces[i % pieces.length];
    const spot = tools.group();
    spot.position.set(x, 0, z);
    spot.rotation.y = Math.atan2(x, z) + (rnd() - .5) * .8;
    parent.add(spot);
    const crust = standard(color, .72), dark = standard(shade(color, -.3), .7), pale = standard(shade(color, .45), .8);
    const put = (g: BufferGeometry, m: Material, px = 0, py = 0, pz = 0) => {
      const made = add(g, m, spot);
      made.position.set(px, py, pz);
      return made;
    };
    const ball = (r: number, m: Material, px = 0, py = r, pz = 0) => put(new SphereGeometry(r, 18, 14), m, px, py, pz);
    const crumbs = (r: number, lift: number) => {
      for (let k = 0; k < 16; k++) { const a = k * 2.4, up = k / 16, o = Math.sqrt(1 - up * up); ball(.012, dark, Math.cos(a) * o * r, lift + up * r, Math.sin(a) * o * r); }
    };
    switch (form) {
      case 'drop': put(lathe([[0, 0], [.1, .015], [.135, .07], [.12, .13], [.075, .19], [.03, .25], [0, .265]]), crust); crumbs(.12, .08); break;
      case 'ball': ball(.115, crust); crumbs(.115, .115); break;
      case 'oval': ball(.1, crust).scale.set(1.35, .85, .95); break;
      case 'roll': put(new CapsuleGeometry(.07, .15, 6, 14), crust, 0, .07).rotation.z = Math.PI / 2; break;
      case 'kibbe': put(lathe([[0, -.15], [.055, -.09], [.085, 0], [.055, .09], [0, .15]]), crust, 0, .085).rotation.z = Math.PI / 2; break;
      case 'half': put(lathe([[0, 0], [.16, 0], [.16, .025], [.1, .075], [0, .095]], 20, -Math.PI / 2, Math.PI), crust, 0, .005, -.05);
        for (let k = 0; k <= 8; k++) ball(.018, dark, Math.sin(-Math.PI / 2 + k * Math.PI / 8) * .155, .015, Math.cos(-Math.PI / 2 + k * Math.PI / 8) * .155 - .05); break;
      case 'flat': put(new BoxGeometry(.26, .055, .17), crust, 0, .03); for (let k = -5; k <= 5; k++) { ball(.014, dark, k * .024, .032, .085); ball(.014, dark, k * .024, .032, -.085); } break;
      case 'churro': for (const dz of [-.045, .045]) { put(new CylinderGeometry(.035, .035, .28, 7), crust, 0, .04, dz).rotation.z = Math.PI / 2; } break;
      case 'pie': put(new CylinderGeometry(.12, .09, .09, 16), crust, 0, .045); ball(.11, dark, 0, .09).scale.y = .28; break;
      case 'open': put(new CylinderGeometry(.14, .14, .05, 20), crust, 0, .025); put(new CylinderGeometry(.085, .085, .02, 20), standard('#7A2E18', .7), 0, .058); break;
      case 'sausage': put(new CylinderGeometry(.075, .075, .2, 16), crust, 0, .075).rotation.z = Math.PI / 2; put(new CapsuleGeometry(.032, .25, 4, 10), standard('#B8402A', .5), 0, .075).rotation.z = Math.PI / 2; break;
      case 'bun': ball(.125, crust, 0, .07).scale.y = .7; ball(.035, glossy(shade(color, -.25), .4), 0, .165); break;
      case 'pizza': put(new CylinderGeometry(.14, .14, .035, 24), standard('#E2B46A', .7), 0, .018); put(new CylinderGeometry(.118, .118, .02, 24), crust, 0, .042);
        for (let k = 0; k < 6; k++) put(new CylinderGeometry(.026, .026, .014, 12), k % 2 ? standard('#F6E3A0', .6) : standard('#4F7B3A', .7), Math.cos(k * 1.05) * .07, .058, Math.sin(k * 1.05) * .07); break;
      case 'burger': ball(.12, crust, 0, .02).scale.y = .35; put(new CylinderGeometry(.125, .125, .035, 18), standard('#5A2E18', .8), 0, .08); put(new CylinderGeometry(.135, .135, .012, 10), standard('#5E9A3A', .7), 0, .105); put(new SphereGeometry(.12, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), crust, 0, .11).scale.y = .75; break;
      case 'hotdog': for (const dz of [-.04, .04]) put(new CapsuleGeometry(.05, .2, 5, 12), crust, 0, .05, dz).rotation.z = Math.PI / 2; put(new CapsuleGeometry(.032, .27, 4, 10), standard('#B8402A', .45), 0, .095).rotation.z = Math.PI / 2; break;
      case 'stick': for (const dz of [-.05, 0, .05]) put(new CylinderGeometry(.022, .022, .3, 8), crust, 0, .025, dz).rotation.z = Math.PI / 2; break;
      case 'square': put(new BoxGeometry(.21, .09, .21), crust, 0, .045); put(new BoxGeometry(.15, .02, .15), pale, 0, .098); for (const [px, pz] of [[-.04, -.04], [.04, .04], [-.04, .04], [.04, -.04]]) ball(.014, dark, px, .11, pz); break;
      case 'crescent': { const c = put(new TorusGeometry(.11, .05, 10, 24, Math.PI * 1.15), crust, 0, .05); c.rotation.x = -Math.PI / 2; for (const a of [0, Math.PI * 1.15]) ball(.035, crust, Math.cos(a) * .11, .05, -Math.sin(a) * .11); break; }
      case 'ring': { put(new TorusGeometry(.09, .04, 10, 24), crust, 0, .09).rotation.x = Math.PI / 2; put(new CylinderGeometry(.09, .09, .09, 20), crust, 0, .045); ball(.05, standard('#E9A8A0', .6), 0, .1); break; }
      case 'boat': { const b = put(new SphereGeometry(.12, 18, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), standard(color, .7, {side: 2}), 0, .08); b.scale.set(1.4, .7, .7); ball(.08, standard('#F1E2B0', .6), 0, .07).scale.set(1.5, .5, .65); break; }
      case 'cup': put(new CylinderGeometry(.11, .09, .1, 20), glossy(color, .25), 0, .05); put(new CylinderGeometry(.095, .095, .012, 20), standard('#D99A3A', .7), 0, .102); break;
      case 'skewer': put(new CylinderGeometry(.007, .007, .36, 6), standard('#D9B47A', .8), 0, .04).rotation.z = Math.PI / 2;
        for (let k = -1; k <= 1; k++) put(new BoxGeometry(.065, .065, .065), k ? crust : standard('#5E9A3A', .6), k * .075, .045).rotation.x = .4; break;
      case 'sandwich': for (const [dy, m] of [[.02, pale], [.055, standard('#5E9A3A', .7)], [.075, standard('#D9786A', .7)], [.11, pale]] as const) put(new CylinderGeometry(.14, .14, dy === .02 || dy === .11 ? .04 : .022, 3), m, 0, dy); break;
      case 'shrimp': { const s = put(new TorusGeometry(.085, .045, 10, 20, Math.PI * 1.35), crust, 0, .05); s.rotation.x = -Math.PI / 2; put(new CylinderGeometry(0, .045, .08, 5), standard('#E4603A', .6), -.04, .05, .085).rotation.x = Math.PI / 2; break; }
      default: { // a sweet in its paper cup
        put(lathe([[0, .004], [.1, .004], [.14, .09]], 18), standard(i % 2 ? '#F6ECDD' : '#B98D46', .7, {side: 2}));
        ball(.115, glossy(color, .5), 0, .115);
        const bit = standard(shade(color, color < '#8' ? .25 : -.22), .5);
        for (let k = 0; k < 18; k++) { const a = k * 2.4, up = .2 + k / 18 * .78, o = Math.sqrt(1 - up * up); ball(.011, bit, Math.cos(a) * o * .116, .115 + up * .116, Math.sin(a) * o * .116); }
      }
    }
  });
}

// What is on the tray before anything is picked.
export const SAMPLE = {
  savory: ['drop:#D08A2E', 'ball:#E3A93F', 'kibbe:#6E3A18', 'half:#D99A3A', 'pie:#D9A04A', 'roll:#B9732A', 'sausage:#C98A3E', 'flat:#E6B04A'],
  sweets: ['sweet:#3E2016', 'sweet:#F3E3BF', 'sweet:#F7F3E6', 'sweet:#B5823F', 'sweet:#C0304A'],
};
export const sample = (family: 'savory' | 'sweets') => Array.from({length: 20}, (_, i) => {
  const [form, color] = SAMPLE[family][i % SAMPLE[family].length].split(':');
  return {form, color};
});
