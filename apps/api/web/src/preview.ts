// The product's 3D drawing on the screen where it is configured, for those
// that are not built step by step: it follows the choices and turns with the
// finger. Without WebGL, or when the phone asks to save data, the picture stays.
import type {Spec} from './render/shared';
import type {Viewer} from './render/three';
import {el} from './dom';

let box: HTMLElement | undefined, shown = '', viewer: Viewer | undefined, wanted: Spec | undefined;

export function preview3d(product: string, name: string, spec: Spec): HTMLElement {
  const family = spec.family ?? 'box';
  // A wedding cake is shown with its tiers from the start.
  wanted = family === 'wedding' && spec.tiers.length < 2 ? {...spec, tiers: [0, 1, 2].map(() => spec.tiers[0])} : spec;
  if (box && shown === product) {
    viewer?.update(wanted, 'whole');
    return box; // the same element survives repaints
  }
  viewer?.dispose();
  viewer = undefined;
  shown = product;
  const picture = el('img', {src: `/assets/desenhos/${family}.png`, alt: ''});
  const made = box = el('div', {className: 'preview3d', role: 'img'}, picture);
  made.setAttribute('aria-label', `Desenho ilustrativo de ${name}`);
  if (!(navigator as any).connection?.saveData) void start(made, picture);
  return made;
}

async function start(made: HTMLElement, picture: HTMLElement) {
  try {
    if (!document.createElement('canvas').getContext('webgl2')) return;
    const {createViewer} = await import('./render/three');
    if (box !== made) return;
    const canvas = el('canvas', {ariaHidden: 'true'});
    made.append(canvas);
    const fail = () => { canvas.remove(); picture.hidden = false; };
    viewer = createViewer(canvas, {fail, tap() {}});
    viewer.update(wanted!, 'whole');
    picture.hidden = true;
    viewer.resize();
  } catch (e) {
    console.warn('3D indisponível', e);
  }
}
