// The 3D viewer: camera, light, gestures and drawing on demand. Loaded apart
// from the page, only where WebGL works.
import {
  DirectionalLight, HemisphereLight, NeutralToneMapping, PCFSoftShadowMap, PerspectiveCamera, PMREMGenerator,
  Scene, WebGLRenderer,
} from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {build, type Model} from './model';
import type {Mode, Spec} from './shared';

export interface Viewer {
  update(spec: Spec, mode: Mode): void;
  resize(): void;
  rotate(radians: number): void;
  zoom(factor: number): void;
  reset(): void;
  /** In full screen the finger also tilts and pinches; on the page it only turns. */
  setFull(full: boolean): void;
  dispose(): void;
}

const PITCH = .27, PITCH_MIN = .08, PITCH_MAX = 1.2, ZOOM_MIN = .75, ZOOM_MAX = 2.2;

export function createViewer(canvas: HTMLCanvasElement, hooks: { fail(): void; tap(): void }): Viewer {
  const renderer = new WebGLRenderer({canvas, antialias: true, alpha: true, powerPreference: 'low-power'});
  const modest = (navigator.hardwareConcurrency || 4) <= 4;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, modest ? 1.5 : 2));
  renderer.toneMapping = NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;

  const scene = new Scene();
  const room = new RoomEnvironment();
  const pmrem = new PMREMGenerator(renderer);
  const environment = pmrem.fromScene(room, .04);
  scene.environment = environment.texture;
  scene.environmentIntensity = .6;

  const sun = new DirectionalLight('#FFF3E2', 1.9);
  sun.position.set(-3, 5.5, 3.5);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(modest ? 1024 : 2048);
  sun.shadow.bias = -.0004;
  sun.shadow.normalBias = .02;
  sun.shadow.radius = 4;
  Object.assign(sun.shadow.camera, {left: -2.4, right: 2.4, top: 4.2, bottom: -1.8, near: 1, far: 14});
  // A weak cool fill from the right keeps the shaded side from going flat.
  const fill = new DirectionalLight('#EAF0FF', .35);
  fill.position.set(4, 2.5, 2);
  scene.add(sun, fill, new HemisphereLight('#FFF8EF', '#B79C86', .35));

  const camera = new PerspectiveCamera(26, 1, .1, 60);
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let model: Model | undefined;
  let yaw = 0, pitch = PITCH, zoom = 1, full = false;
  let mode: Mode = 'whole', signature = '';
  let animation: { start: number; length: number; step(t: number): void } | undefined;
  let frame = 0, slow = 0, previous = 0, dead = false;

  // Pixels of the bottom covered by the buttons laid over the drawing.
  function covered(): number {
    const bar = canvas.parentElement?.parentElement?.querySelector<HTMLElement>(':scope > .views');
    if (full || !bar || !bar.offsetHeight) return 0;
    return Math.max(0, canvas.getBoundingClientRect().bottom - bar.getBoundingClientRect().top);
  }

  // Far enough for every point of the drawing's outline, at this tilt and in
  // this shape of screen, with a margin around it.
  function aim() {
    if (!model) return;
    const {clientWidth: w, clientHeight: h} = canvas;
    if (!w || !h) return;
    const bottom = model.bottom ?? -1.08, top = model.height;
    const middle = (bottom + top) / 2;
    const hidden = Math.min(.4, covered() / h);
    const tanY = Math.tan(camera.fov * Math.PI / 360) * (1 - hidden) * .94, tanX = tanY / (1 - hidden) * camera.aspect;
    const cos = Math.cos(pitch), sin = Math.sin(pitch);
    let distance = 0;
    for (let k = 0; k < 16; k++) {
      const a = k / 16 * Math.PI * 2, x = Math.cos(a) * model.radius, z = Math.sin(a) * model.radius;
      for (const y of [bottom - middle, top - middle]) {
        // Across, up and depth of the point, as seen from straight ahead.
        const up = y * cos - z * sin, near = y * sin + z * cos;
        distance = Math.max(distance, near + Math.abs(x) / tanX, near + Math.abs(up) / tanY);
      }
    }
    const d = distance / zoom;
    camera.position.set(Math.sin(yaw) * cos * d, middle + sin * d, Math.cos(yaw) * cos * d);
    camera.lookAt(0, middle, 0);
    // The drawing sits in the part left free.
    if (hidden) camera.setViewOffset(w, h, 0, hidden * h / 2, w, h);
    else camera.clearViewOffset();
  }

  function draw(now: number) {
    frame = 0;
    if (dead) return;
    if (animation) {
      const t = Math.min(1, (now - animation.start) / animation.length);
      animation.step(1 - (1 - Math.max(0, t)) ** 3);
      renderer.shadowMap.needsUpdate = true;
      // A device that cannot animate this gets the drawing instead.
      if (previous && now - previous > 90) slow++;
      previous = now;
      if (t >= 1) { animation = undefined; previous = 0; }
      if (slow > 25) return hooks.fail();
    }
    aim();
    renderer.render(scene, camera);
    canvas.dataset.frames = String(Number(canvas.dataset.frames || 0) + 1);
    if (animation) request();
  }
  const request = () => { if (!frame && !dead) frame = requestAnimationFrame(draw); };

  function animate(length: number, step: (t: number) => void) {
    if (still.matches) { step(1); animation = undefined; } else animation = {start: performance.now(), length, step};
    renderer.shadowMap.needsUpdate = true;
    request();
  }

  function resize() {
    const {clientWidth: w, clientHeight: h} = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    request();
  }

  // --- gestures ------------------------------------------------------------
  const pointers = new Map<number, { x: number; y: number }>();
  let travelled = 0;
  const spread = () => {
    const [a, b] = [...pointers.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  };
  const down = (e: PointerEvent) => {
    if (!pointers.size) travelled = 0;
    pointers.set(e.pointerId, {x: e.clientX, y: e.clientY});
    canvas.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    const last = pointers.get(e.pointerId);
    if (!last) return;
    const before = pointers.size === 2 ? spread() : 0;
    const dx = e.clientX - last.x, dy = e.clientY - last.y;
    pointers.set(e.pointerId, {x: e.clientX, y: e.clientY});
    travelled += Math.abs(dx) + Math.abs(dy);
    if (pointers.size === 2) {
      if (full && before) viewer.zoom(spread() / before);
      return;
    }
    yaw -= dx * .01;
    if (full || e.pointerType === 'mouse') pitch = Math.min(PITCH_MAX, Math.max(PITCH_MIN, pitch + dy * .006));
    request();
  };
  const up = (e: PointerEvent) => {
    if (pointers.delete(e.pointerId) && e.type === 'pointerup' && travelled < 8 && !pointers.size) hooks.tap();
  };
  const wheel = (e: WheelEvent) => {
    if (!full) return; // on the page the wheel scrolls
    e.preventDefault();
    viewer.zoom(Math.exp(-e.deltaY * .0015));
  };
  const lost = (e: Event) => { e.preventDefault(); hooks.fail(); };
  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', wheel, {passive: false});
  canvas.addEventListener('webglcontextlost', lost);
  const watcher = new ResizeObserver(resize);
  watcher.observe(canvas);

  const viewer: Viewer = {
    update(spec, next) {
      const key = JSON.stringify([spec, next]);
      if (key === signature) return;
      const first = !model, opened = next !== mode, grew = model && JSON.parse(signature)[0].tiers.length !== spec.tiers.length;
      signature = key;
      mode = next;
      if (model) { scene.remove(model.group); model.dispose(); }
      model = build(spec, next);
      scene.add(model.group);
      const current = model;
      if (next === 'layers') animate(opened ? 700 : 1, t => current.spread(opened ? t : 1));
      else if (first || grew) animate(450, t => { current.group.position.y = (1 - t) * .18; current.group.scale.setScalar(.96 + .04 * t); });
      else { animation = undefined; renderer.shadowMap.needsUpdate = true; request(); }
      // The slice must face the viewer when it is opened.
      if (opened && next === 'cut') yaw = 0;
    },
    resize,
    rotate(radians) {
      const from = yaw;
      animate(280, t => { yaw = from + radians * t; });
    },
    zoom(factor) {
      zoom = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, zoom * factor));
      request();
    },
    reset() { yaw = 0; pitch = PITCH; zoom = 1; request(); },
    setFull(value) {
      full = value;
      canvas.classList.toggle('full', value);
      if (!value) { pitch = PITCH; zoom = 1; }
      resize();
    },
    dispose() {
      dead = true;
      cancelAnimationFrame(frame);
      watcher.disconnect();
      canvas.removeEventListener('pointerdown', down);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerup', up);
      canvas.removeEventListener('pointercancel', up);
      canvas.removeEventListener('wheel', wheel);
      canvas.removeEventListener('webglcontextlost', lost);
      model?.dispose();
      environment.dispose();
      pmrem.dispose();
      room.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
  resize();
  return viewer;
}
