// Chooses what shows the cake: the drawing first, 3D when it can. Both receive
// the same description.
import {Cake} from './render/svg';
import type {Mode, Spec} from './render/shared';
import type {Viewer} from './render/three';

export type Kind = 'svg' | '3d';

const PREFERENCE = 'cake.renderer';
const supported = () => {
  try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; }
};
const savesData = () => !!(navigator as any).connection?.saveData;
const preference = () => { try { return localStorage.getItem(PREFERENCE); } catch { return null; } };

export function createStage(box: HTMLElement, svg: SVGSVGElement, hooks: { change(kind: Kind, can3d: boolean): void; tap(): void }) {
  let viewer: Viewer | undefined;
  let canvas: HTMLCanvasElement | undefined;
  let spec: Spec | undefined, mode: Mode = 'whole';
  let kind: Kind = 'svg', full = false, loading = false, broken = !supported();

  function paint() {
    if (!spec) return;
    if (kind === '3d' && viewer) viewer.update(spec, mode);
    else Cake.render(svg, {...spec, mode}, 'cake');
    box.dataset.mode = mode;
  }

  function use(next: Kind) {
    kind = next;
    box.dataset.renderer = next;
    svg.toggleAttribute('hidden', next === '3d');
    if (canvas) canvas.hidden = next !== '3d';
    paint();
    hooks.change(next, !broken);
  }

  function fail() {
    broken = true;
    viewer?.dispose();
    viewer = undefined;
    canvas?.remove();
    canvas = undefined;
    use('svg');
  }

  async function start3d() {
    if (broken || loading) return;
    if (viewer) return use('3d');
    loading = true;
    try {
      const {createViewer} = await import('./render/three');
      canvas = document.createElement('canvas');
      canvas.setAttribute('aria-hidden', 'true'); // the box carries the description
      box.append(canvas);
      viewer = createViewer(canvas, {fail, tap: hooks.tap});
      viewer.setFull(full);
      use('3d');
      viewer.resize();
      box.dataset.ready = '3d';
    } catch (e) {
      console.warn('3D indisponível', e);
      fail();
    } finally {
      loading = false;
    }
  }

  svg.addEventListener('click', () => hooks.tap());

  return {
    start() {
      use('svg');
      // With data saving, 3D only when asked for.
      if (preference() !== 'svg' && !savesData()) void start3d();
    },
    show(next: Spec, view: Mode) {
      spec = next;
      mode = view;
      paint();
    },
    toggle() {
      const next: Kind = kind === '3d' ? 'svg' : '3d';
      try { localStorage.setItem(PREFERENCE, next); } catch { /* private mode */ }
      if (next === '3d') void start3d();
      else use('svg');
    },
    rotate: (radians: number) => viewer?.rotate(radians),
    zoom: (factor: number) => viewer?.zoom(factor),
    reset: () => viewer?.reset(),
    setFull(value: boolean) {
      full = value;
      viewer?.setFull(value);
    },
  };
}
