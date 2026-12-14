// The product's 3D drawing on the screen where it is configured, for those
// that are not built step by step: it turns with the finger. Where there is no
// WebGL, or the phone asks to save data, the picture stands in.
import type {Family, Spec} from './render/shared';
import {el} from './dom';

let box: HTMLElement | undefined, shown: Family | undefined, viewer: {dispose(): void} | undefined;

export function preview3d(family: Family, name: string): HTMLElement {
  if (box && shown === family) return box; // the same element survives repaints
  viewer?.dispose();
  viewer = undefined;
  shown = family;
  const picture = el('img', {src: `/assets/desenhos/${family}.png`, alt: ''});
  const made = box = el('div', {className: 'preview3d', role: 'img'}, picture);
  made.setAttribute('aria-label', `Desenho ilustrativo de ${name}`);
  if (!(navigator as any).connection?.saveData) void start(made, picture, family);
  return made;
}

async function start(made: HTMLElement, picture: HTMLElement, family: Family) {
  try {
    if (!document.createElement('canvas').getContext('webgl2')) return;
    const {createViewer} = await import('./render/three');
    if (box !== made) return;
    const canvas = el('canvas', {ariaHidden: 'true'});
    made.append(canvas);
    const spec: Spec = {family, shape: 'round', color: family === 'traditional' ? 'cocoa' : 'ivory', finish: 'smooth', frosting: 'buttercream',
      decorations: family === 'wedding' ? ['flowers'] : [],
      tiers: (family === 'wedding' ? [0, 1, 2] : [0]).map(() => ({sponge: 'vanilla', fillings: ['brigadeiro']}))};
    const fail = () => { canvas.remove(); picture.hidden = false; };
    const made3d = createViewer(canvas, {fail, tap() {}});
    viewer = made3d;
    made3d.update(spec, 'whole');
    picture.hidden = true;
    made3d.resize();
  } catch (e) {
    console.warn('3D indisponível', e);
  }
}
