// Surfaces painted on canvases in the browser: no image files are downloaded.
import {CanvasTexture, RepeatWrapping, SRGBColorSpace} from 'three';
import {LAYERS, hue, random, shade, type Spec} from './shared';

type Paint = (ctx: CanvasRenderingContext2D, w: number, h: number) => void;

export function canvas(w: number, h: number, paint: Paint, color: boolean): CanvasTexture {
  const el = document.createElement('canvas');
  el.width = w;
  el.height = h;
  paint(el.getContext('2d')!, w, h);
  const texture = new CanvasTexture(el);
  if (color) texture.colorSpace = SRGBColorSpace;
  texture.wrapS = RepeatWrapping;
  texture.anisotropy = 4;
  return texture;
}

const blob = (ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, color: string) => {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
};

// Crumb: open holes and lighter grains over the sponge colour.
function crumb(ctx: CanvasRenderingContext2D, y0: number, y1: number, w: number, sponge: string, look: string, rnd: () => number) {
  ctx.fillStyle = sponge;
  ctx.fillRect(0, y0, w, y1 - y0);
  const count = (w * (y1 - y0)) / 70;
  for (let i = 0; i < count; i++) {
    const x = rnd() * w, y = y0 + rnd() * (y1 - y0), r = .6 + rnd() ** 3 * 4;
    if (rnd() < .6) blob(ctx, x, y, r, r * .7, shade(sponge, -.2 - rnd() * .15));
    else blob(ctx, x, y - 1, r * .8, r * .5, shade(sponge, .2 + rnd() * .2));
  }
  if (look === 'carrot') {
    ctx.strokeStyle = '#B5521C';
    ctx.lineWidth = 2;
    for (let i = 0; i < count / 25; i++) {
      const x = rnd() * w, y = y0 + rnd() * (y1 - y0);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + rnd() * 10 - 5, y + rnd() * 5 - 2);
      ctx.stroke();
    }
  }
}

// The inside of a tier, bottom layer at the bottom of the canvas.
function layers(ctx: CanvasRenderingContext2D, w: number, h: number, tier: Spec['tiers'][number], rnd: () => number, syrup = '') {
  const sponge = hue('sponge', tier.sponge);
  const y = (v: number) => h * (1 - v);
  crumb(ctx, 0, h, w, sponge, tier.sponge, rnd);
  if (syrup) { // soaks down from the top of each sponge layer
    for (let k = 0; k < 5; k += 2) {
      const top = y(LAYERS[k + 1]), depth = (y(LAYERS[k]) - top) * .6;
      const wet = ctx.createLinearGradient(0, top, 0, top + depth);
      wet.addColorStop(0, syrup);
      wet.addColorStop(1, `${syrup}00`);
      ctx.fillStyle = wet;
      ctx.fillRect(0, top, w, depth);
    }
  }
  for (let k = 0; k < 5; k++) {
    const a = LAYERS[k], b = LAYERS[k + 1];
    if (!(k % 2)) { // browned edge under each sponge layer
      ctx.fillStyle = shade(sponge, -.28);
      ctx.globalAlpha = .5;
      ctx.fillRect(0, y(a + .02), w, h * .02);
      ctx.globalAlpha = 1;
      continue;
    }
    const look = tier.fillings.length ? tier.fillings[(k >> 1) % tier.fillings.length] : '';
    const color = look ? hue('filling', look) : shade(sponge, -.1);
    const wave = (x: number, at: number) => Math.sin(x / w * 21 + at * 30) * h * .006 + Math.sin(x / w * 57 + at * 17) * h * .004;
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 8) ctx.lineTo(x, y(b) + wave(x, b));
    for (let x = w; x >= 0; x -= 8) ctx.lineTo(x, y(a) + wave(x, a));
    ctx.fill();
    ctx.strokeStyle = shade(color, .35);
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 8) ctx.lineTo(x, y(b) + wave(x, b) + 3);
    ctx.stroke();
    if (look === 'strawberry') {
      for (let i = 0; i < w / 40; i++) blob(ctx, rnd() * w, y(a + (b - a) * (.3 + rnd() * .4)), 5 + rnd() * 6, 3 + rnd() * 3, '#9E2238');
    }
  }
}

// One cut face: u = 0 at the centre of the cake, 1 at its outside.
export function cutFace(tier: Spec['tiers'][number], skin: string, naked: boolean, seed: number, syrup = ''): CanvasTexture {
  return canvas(512, 384, (ctx, w, h) => {
    layers(ctx, w, h, tier, random(seed), syrup);
    ctx.fillStyle = skin;
    ctx.fillRect(0, 0, w, h * (naked ? .02 : .055));
    ctx.fillRect(w * (naked ? .985 : .945), 0, w, h);
  }, true);
}

// Semi-naked side: layers under a thin, uneven film of frosting.
export function nakedSide(tier: Spec['tiers'][number], color: string, seed: number, cover = .3): CanvasTexture {
  return canvas(1536, 384, (ctx, w, h) => {
    const rnd = random(seed);
    layers(ctx, w, h, tier, rnd);
    ctx.fillStyle = color;
    ctx.globalAlpha = cover;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = color;
    ctx.lineCap = 'round';
    for (let i = 0; i < 260; i++) {
      const x = rnd() * w, y = rnd() * h, len = 40 + rnd() * 180;
      ctx.globalAlpha = .1 + rnd() * .25;
      ctx.lineWidth = 5 + rnd() * 26;
      for (const shift of [0, -w]) { // wraps around the cake
        ctx.beginPath();
        ctx.moveTo(x + shift, y);
        ctx.quadraticCurveTo(x + shift + len / 2, y + rnd() * 10 - 5, x + shift + len, y);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }, true);
}

export function sponge(look: string, seed: number): CanvasTexture {
  const texture = canvas(512, 512, (ctx, w, h) => crumb(ctx, 0, h, w, hue('sponge', look), look, random(seed)), true);
  texture.wrapT = RepeatWrapping;
  return texture;
}

// Height map of the frosting: combed waves (whipped) or spatula passes (buttercream).
const reliefs = new Map<string, CanvasTexture>();
export function relief(frosting: string): CanvasTexture | null {
  if (frosting !== 'whipped' && frosting !== 'buttercream') return null;
  // Painted once: the same map serves every rebuild of the model.
  let made = reliefs.get(frosting);
  if (!made) reliefs.set(frosting, made = paintRelief(frosting));
  return made;
}

function paintRelief(frosting: string): CanvasTexture {
  return canvas(1024, 256, (ctx, w, h) => {
    const rnd = random(5);
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, w, h);
    ctx.lineCap = 'round';
    if (frosting === 'whipped') {
      for (let k = 1; k < 10; k++) {
        for (const [dy, tone, width] of [[0, '#b4b4b4', 12], [11, '#585858', 8]] as const) {
          ctx.strokeStyle = tone;
          ctx.lineWidth = width;
          ctx.beginPath();
          for (let x = 0; x <= w; x += 8) ctx.lineTo(x, k * h / 10 + dy + Math.sin(x / w * Math.PI * 2 * 5 + k * 2) * 4);
          ctx.stroke();
        }
      }
      return;
    }
    for (let i = 0; i < 150; i++) {
      const x = rnd() * w, y = rnd() * h, len = 60 + rnd() * 220, bend = rnd() * 36 - 18, tone = 128 + Math.round(rnd() * 90 - 45);
      ctx.strokeStyle = `rgb(${tone},${tone},${tone})`;
      ctx.lineWidth = 6 + rnd() * 18;
      for (const shift of [0, -w]) {
        ctx.beginPath();
        ctx.moveTo(x + shift, y);
        ctx.quadraticCurveTo(x + shift + len / 2, y + bend, x + shift + len, y);
        ctx.stroke();
      }
    }
  }, false);
}

export function radial(stops: [number, string][]): CanvasTexture {
  return canvas(128, 128, (ctx, w) => {
    const gradient = ctx.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    for (const [at, color] of stops) gradient.addColorStop(at, color);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, w);
  }, true);
}

export function candleStripes(): CanvasTexture {
  return canvas(64, 256, (ctx, w, h) => {
    ctx.fillStyle = '#FBF3E3';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#C29A45';
    ctx.lineWidth = 12;
    for (let y = -w; y < h + w; y += 44) {
      ctx.beginPath();
      ctx.moveTo(0, y + w * .6);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  }, true);
}
