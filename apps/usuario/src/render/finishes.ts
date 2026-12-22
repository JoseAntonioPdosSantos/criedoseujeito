// The finishes a shop sells for the side of a cake: painted surfaces, relief and
// what is piped or applied on it.
import {
  BufferGeometry, CanvasTexture, CatmullRomCurve3, CircleGeometry, Color, DoubleSide, Euler, type Group, LatheGeometry,
  type Material, Mesh, MeshPhysicalMaterial, PlaneGeometry, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3,
} from 'three';
import {random, shade} from './shared';
import {canvas} from './textures';

type Ctx = CanvasRenderingContext2D;
const W = 1024, H = 256;

const dot = (ctx: Ctx, x: number, y: number, rx: number, ry: number, color: string, turn = 0) => {
  ctx.fillStyle = color;
  for (const shift of [0, -W, W]) { // the side goes all the way round
    ctx.beginPath();
    ctx.ellipse(x + shift, y, rx, ry, turn, 0, Math.PI * 2);
    ctx.fill();
  }
};
const stroke = (ctx: Ctx, points: [number, number][], color: string, width: number) => {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.stroke();
};

// What is painted over the base colour, by finish.
const PAINT: Record<string, (ctx: Ctx, color: string, rnd: () => number) => void> = {
  ombre(ctx, color) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, shade(color, .75));
    g.addColorStop(.5, color);
    g.addColorStop(1, shade(color, -.35));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  },
  'ombre-side'(ctx, color) {
    const g = ctx.createLinearGradient(0, 0, W, 0);
    [[0, shade(color, -.3)], [.25, color], [.5, shade(color, .7)], [.75, color], [1, shade(color, -.3)]].forEach(([at, c]) => g.addColorStop(at as number, c as string));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  },
  marble(ctx, color, rnd) {
    for (let i = 0; i < 40; i++) dot(ctx, rnd() * W, rnd() * H, 30 + rnd() * 80, 10 + rnd() * 30, `${shade(color, rnd() < .5 ? -.2 : .5)}55`, rnd() - .5);
    for (let i = 0; i < 16; i++) {
      let x = rnd() * W, y = rnd() * H;
      const points: [number, number][] = [[x, y]];
      for (let k = 0; k < 9; k++) points.push([x += 12 + rnd() * 26, y += rnd() * 46 - 23]);
      stroke(ctx, points, i % 4 ? shade(color, -.45) : '#C9A14A', 1 + rnd() * 3);
    }
  },
  watercolor(ctx, color, rnd) {
    const tones = [shade(color, -.3), '#E7A6B8', '#9CC4E4', '#F2D08A', '#B9D8A6'];
    for (let i = 0; i < 46; i++) {
      const x = rnd() * W, y = rnd() * H, r = 26 + rnd() * 70;
      for (let k = 3; k > 0; k--) dot(ctx, x, y, r * k / 3, r * k / 4, `${tones[i % tones.length]}2E`);
    }
  },
  brush(ctx, color, rnd) {
    const tones = [shade(color, -.4), shade(color, .65), '#C9A14A'];
    for (let i = 0; i < 46; i++) {
      const x = rnd() * W, y = rnd() * H;
      for (let k = 0; k < 4; k++) stroke(ctx, [[x, y + k * 5], [x + 60 + rnd() * 50, y - 14 + k * 5]], `${tones[i % 3]}CC`, 4);
    }
  },
  painting(ctx, _, rnd) {
    for (let i = 0; i < 14; i++) {
      const x = i * W / 14 + rnd() * 30, y = H * .35 + rnd() * H * .45, tone = ['#C2516B', '#E08A3C', '#8E5BC0'][i % 3];
      stroke(ctx, [[x, H], [x + 6, y + 30], [x, y]], '#4F7B3A', 4);
      dot(ctx, x + 18, y + 40, 18, 7, '#6E9A52', -.6);
      for (let k = 0; k < 6; k++) dot(ctx, x + Math.cos(k) * 15, y + Math.sin(k) * 15, 11, 11, tone);
      dot(ctx, x, y, 8, 8, '#F2C14E');
    }
  },
  airbrush(ctx, color, rnd) {
    const tones = [shade(color, -.45), '#E4317F', '#2F5BC4'];
    for (let i = 0; i < 26; i++) {
      const x = rnd() * W, y = rnd() < .5 ? 0 : H, g = ctx.createRadialGradient(x, y, 0, x, y, 130);
      g.addColorStop(0, `${tones[i % 3]}88`);
      g.addColorStop(1, `${tones[i % 3]}00`);
      ctx.fillStyle = g;
      ctx.fillRect(x - 130, y - 130, 260, 260);
    }
  },
  transfer(ctx) {
    for (let x = 0; x < W; x += 56) {
      for (let y = 20; y < H; y += 56) {
        const cx = x + (y % 112 ? 28 : 0);
        for (let k = 0; k < 5; k++) dot(ctx, cx + Math.cos(k * 1.26) * 12, y + Math.sin(k * 1.26) * 12, 7, 7, '#5A2F1A');
        dot(ctx, cx, y, 6, 6, '#C9A14A');
      }
    }
  },
  mirror(ctx, color, rnd) { // the swirls poured glaze leaves
    for (let i = 0; i < 34; i++) dot(ctx, rnd() * W, rnd() * H, 40 + rnd() * 120, 6 + rnd() * 20, `${shade(color, rnd() < .5 ? -.3 : .65)}88`, (rnd() - .5) * .8);
  },
  rainbow(ctx) {
    ['#E4465B', '#F2913D', '#F5D033', '#58B368', '#3D8FD6', '#8E5BC0'].forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(0, i * H / 6, W, H / 6 + 1); });
  },
  reveal(ctx) { // half pink, half blue
    for (const [x, c] of [[0, '#F3B6CB'], [W / 4, '#A9CCEB'], [W / 2, '#F3B6CB'], [W * 3 / 4, '#A9CCEB']] as const) { ctx.fillStyle = c; ctx.fillRect(x, 0, W / 4 + 1, H); }
  },
  craquele(ctx, color, rnd) {
    for (let i = 0; i < 130; i++) {
      let x = rnd() * W, y = rnd() * H;
      const points: [number, number][] = [[x, y]];
      for (let k = 0; k < 4; k++) points.push([x += rnd() * 56 - 28, y += rnd() * 44 - 22]);
      stroke(ctx, points, shade(color, -.45), 2);
    }
  },
  wood(ctx, color, rnd) {
    ctx.fillStyle = '#A06A3E';
    ctx.fillRect(0, 0, W, H);
    for (let x = 0; x < W; x += 9) stroke(ctx, Array.from({length: 9}, (_, k) => [x + Math.sin(k * .9 + x) * 4, k * H / 8] as [number, number]), rnd() < .5 ? '#6E4324' : '#BB8556', 2 + rnd() * 3);
    for (let x = 0; x < W; x += 128) stroke(ctx, [[x, 0], [x, H]], '#4A2A14', 5);
  },
  basket(ctx, color) {
    for (let y = 0, row = 0; y < H; y += 36, row++) {
      for (let x = (row % 2) * 40 - 80; x < W; x += 80) {
        ctx.fillStyle = shade(color, -.08);
        ctx.fillRect(x, y + 4, 60, 28);
        stroke(ctx, [[x, y + 6], [x + 60, y + 6]], shade(color, .5), 4);
        stroke(ctx, [[x, y + 31], [x + 60, y + 31]], shade(color, -.4), 5);
      }
    }
    for (let x = 0; x < W; x += 40) stroke(ctx, [[x, 0], [x, H]], shade(color, -.25), 7);
  },
  lace(ctx) {
    for (let x = 0; x < W; x += 64) {
      for (const y of [H * .3, H * .72]) {
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 4;
        for (const r of [26, 14]) { ctx.beginPath(); ctx.arc(x + 32, y, r, 0, Math.PI * 2); ctx.stroke(); }
        for (let k = 0; k < 8; k++) dot(ctx, x + 32 + Math.cos(k * .785) * 34, y + Math.sin(k * .785) * 34, 5, 5, '#FFFFFF');
      }
    }
    for (const y of [H * .06, H * .51, H * .95]) stroke(ctx, [[0, y], [W, y]], '#FFFFFF', 4);
  },
  geometric(ctx, color, rnd) {
    const tones = [color, shade(color, -.3), shade(color, .55), '#C9A14A'];
    for (let x = 0; x < W; x += 64) {
      for (let y = 0; y < H; y += 64) {
        for (const up of [true, false]) {
          ctx.fillStyle = tones[Math.floor(rnd() * (rnd() < .12 ? 4 : 3))];
          ctx.beginPath();
          ctx.moveTo(x, y); ctx.lineTo(x + 64, y + 64); ctx.lineTo(up ? x + 64 : x, up ? y : y + 64);
          ctx.fill();
        }
      }
    }
  },
  comb(ctx, color) {
    for (let y = 8; y < H; y += 20) { stroke(ctx, [[0, y], [W, y]], shade(color, -.22), 7); stroke(ctx, [[0, y + 8], [W, y + 8]], shade(color, .45), 4); }
  },
  waves(ctx, color) {
    for (let y = 10; y < H; y += 44) {
      const wave = (dy: number) => Array.from({length: 130}, (_, k) => [k * 8, y + dy + Math.sin(k * .25) * 12] as [number, number]);
      stroke(ctx, wave(0), shade(color, -.25), 11);
      stroke(ctx, wave(13), shade(color, .5), 8);
    }
  },
  fabric(ctx, color) {
    for (let x = 0; x < W; x += 16) stroke(ctx, [[x, 0], [x, H]], `${shade(color, -.3)}88`, 3);
    for (let y = 0; y < H; y += 16) stroke(ctx, [[0, y], [W, y]], `${shade(color, .55)}AA`, 3);
  },
  grainy(ctx, color, rnd) {
    for (let i = 0; i < 2600; i++) dot(ctx, rnd() * W, rnd() * H, 3, 3, shade(color, rnd() < .5 ? -.3 : .5));
  },
  spatula(ctx, color, rnd) {
    for (let i = 0; i < 90; i++) {
      const x = rnd() * W, y = rnd() * H, len = 50 + rnd() * 130;
      stroke(ctx, [[x, y], [x + len / 2, y - 18], [x + len, y - 6]], `${shade(color, rnd() < .5 ? -.18 : .5)}B0`, 6 + rnd() * 14);
    }
  },
  rustic(ctx, color, rnd) {
    for (let i = 0; i < 70; i++) dot(ctx, rnd() * W, rnd() * H, 18 + rnd() * 44, 8 + rnd() * 18, `${shade(color, rnd() < .5 ? -.2 : .55)}99`, rnd() * 3);
  },
};

export interface Wall { map: CanvasTexture | null; rough?: number; metal?: number; clear?: number; }

/** How the side looks. The map carries the colour, so the material stays white. */
export function wall(finish: string, color: string): Wall {
  const paint = PAINT[finish];
  const map = paint ? canvas(W, H, ctx => {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, W, H);
    paint(ctx, color, random(finish.length * 131));
  }, true) : null;
  if (finish === 'mirror') return {map, rough: .03, clear: 1};
  if (finish === 'metallic') return {map, rough: .22, metal: .45, clear: 1};
  if (finish === 'pearl') return {map, rough: .18, metal: .45, clear: .8};
  if (finish === 'velvet') return {map, rough: 1};
  return {map};
}

export interface Side {
  /** A point of the side: angle, how far outwards, height from the tier's foot. */
  at(a: number, out: number, y: number): Vector3;
  from: number;
  to: number;
  r: number;
  h: number;
}
export interface PipeTools {
  add(geometry: BufferGeometry, material: Material, parent: Group): Mesh;
  own<T extends {dispose(): void}>(thing: T): T;
}

/** What is piped or stuck on the side of a tier. */
export function pipe(finish: string, side: Side, color: string, filling: string, tools: PipeTools, parent: Group): void {
  const material = (c: string, roughness = .7, metalness = 0) =>
    tools.own(new MeshPhysicalMaterial({color: new Color(c), roughness, metalness, side: DoubleSide}));
  const cream = material(shade(color, .7), .75), gold = material('#F2CD6B', .3, .5), silver = material('#E6EAF0', .25, .5);
  const rnd = random(finish.length * 71);
  const {from, to, r, h} = side;
  const span = to - from;
  const around = (step: number) => Array.from({length: Math.max(1, Math.floor(span * r / step))}, (_, k, ) => from + step / r * (k + .5));
  const put = (geometry: BufferGeometry, m: Material, at: Vector3, turn?: Euler) => {
    const made = tools.add(geometry, m, parent);
    made.position.copy(at);
    if (turn) made.rotation.copy(turn);
    return made;
  };
  const facing = (a: number) => new Euler(0, Math.PI / 2 - a, 0);
  const tube = (points: Vector3[], radius: number, m: Material) =>
    tools.add(new TubeGeometry(new CatmullRomCurve3(points), Math.max(8, points.length * 4), radius, 8), m, parent);
  const drop = new LatheGeometry([[0, 0], [.05, .012], [.052, .035], [.03, .065], [0, .1]].map(([x, y]) => new Vector2(x, y)), 10);
  const shells = (y: number, out: number) => {
    for (const a of around(.085)) put(drop.clone(), cream, side.at(a, out, y), facing(a)).rotateZ(Math.PI / 2.4);
  };
  const swags = (y: number) => {
    for (const a of around(.34)) {
      const half = .15 / r;
      if (a - half >= from && a + half <= to) tube([0, .25, .5, .75, 1].map(t => side.at(a - half + t * half * 2, .016, y - Math.sin(t * Math.PI) * .09)), .018, cream);
    }
  };

  if (finish === 'rosettes') {
    for (const [row, y] of [[0, h * .28], [1, h * .72]]) {
      for (const a of around(.19)) {
        const at = side.at(a + row * .09 / r, .012, y);
        for (const [ring, size] of [[.07, .022], [.038, .02], [.012, .016]]) put(new TorusGeometry(ring, size, 8, 20), cream, at, facing(a));
      }
    }
  } else if (finish === 'ruffles') {
    for (let k = 0; k < 4; k++) {
      const y = h * (.14 + k * .23), steps = Math.floor(span * r / .05);
      tube(Array.from({length: steps + 1}, (_, i) => side.at(from + span * i / steps, .012 + (i % 2) * .03, y + (i % 2) * .035)), .022, cream);
    }
  } else if (finish === 'shells') {
    shells(.03, .03);
    shells(h * .5, .02);
    shells(h - .03, .012);
  } else if (finish === 'scales') {
    const disc = new CircleGeometry(.085, 20, Math.PI, Math.PI);
    const tones = [material(color, .6), material(shade(color, -.14), .6), material(shade(color, .35), .6)];
    for (let row = 0; row < 6; row++) {
      for (const a of around(.15)) put(disc.clone(), tones[row % 3], side.at(a + (row % 2) * .075 / r, .012 + row * .002, h - row * h / 6.4), facing(a));
    }
    disc.dispose();
  } else if (finish === 'lambeth') {
    shells(.03, .03);
    shells(h - .02, .014);
    swags(h * .82);
    swags(h * .5);
  } else if (finish === 'borders') {
    const bead = new SphereGeometry(.038, 12, 8);
    for (const y of [.035, h - .03]) for (const a of around(.08)) put(bead.clone(), cream, side.at(a, .014, y));
    bead.dispose();
    swags(h * .72);
  } else if (finish === 'floral') {
    const petals = [material('#F3B6C4', .7), material('#FFF4E4', .7)], heart = material('#E2B752', .4, .5);
    const petal = new SphereGeometry(.034, 10, 8);
    for (const [i, a] of around(.26).entries()) {
      const y = h * (i % 2 ? .66 : .34);
      for (let k = 0; k < 5; k++) {
        const turn = k * Math.PI * .4;
        put(petal.clone(), petals[i % 2], side.at(a + Math.cos(turn) * .045 / r, .012, y + Math.sin(turn) * .045), facing(a)).scale.set(1, 1, .35);
      }
      put(new SphereGeometry(.022, 8, 6), heart, side.at(a, .03, y));
    }
    petal.dispose();
  } else if (finish === 'gold-leaf' || finish === 'silver-leaf') {
    const leaf = finish === 'gold-leaf' ? gold : silver;
    for (let k = 0; k < 90; k++) {
      const a = from + rnd() * span, y = h * (.05 + rnd() * .9);
      put(new PlaneGeometry(.04 + rnd() * .1, .025 + rnd() * .06), leaf, side.at(a, .008 + rnd() * .006, y), facing(a)).rotateZ(rnd() * 3);
    }
  } else if (finish === 'fault-line') {
    // A crack around the middle that shows what is inside, edged in gold.
    const inside = material(filling, .5), steps = Math.floor(span * r / .04);
    const edge = (dir: number) => Array.from({length: steps + 1}, (_, i) => side.at(from + span * i / steps, .02, h * (.5 + dir * .15) + (rnd() - .5) * .06));
    const low = edge(-1), high = edge(1);
    tube(low, .016, gold);
    tube(high, .016, gold);
    const bit = new SphereGeometry(.04, 8, 6);
    for (let k = 0; k < steps * 4; k++) {
      const a = from + rnd() * span;
      put(bit.clone(), k % 7 ? inside : gold, side.at(a, -.012, h * (.38 + rnd() * .24))).scale.setScalar(.7 + rnd() * .5);
    }
    bit.dispose();
  }
  drop.dispose();
}
