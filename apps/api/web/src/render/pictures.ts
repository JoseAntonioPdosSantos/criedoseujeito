// Only for drawings.mjs: shows each drawing with a sample of choices.
import {FAMILIES, type Family, type Spec} from './shared';
import {createViewer, type Viewer} from './three';

let viewer: Viewer | undefined;
const sample = (family: Family): Spec => ({
  family, shape: family === 'traditional' ? '' : 'round',
  color: family === 'traditional' ? 'chocolate' : family === 'pot' ? 'ivory' : 'rose',
  finish: family === 'cake' ? 'drip' : 'smooth',
  decorations: family === 'cake' ? ['strawberries'] : family === 'wedding' ? ['flowers'] : family === 'mini' ? ['sprinkles'] : family === 'pot' ? ['cream'] : [],
  frosting: family === 'traditional' ? 'chocolate' : 'buttercream',
  tiers: (family === 'wedding' ? [0, 1, 2] : [0]).map(() => ({
    sponge: family === 'traditional' ? 'carrot' : family === 'pot' ? 'chocolate' : 'vanilla', fillings: family === 'traditional' ? [] : ['brigadeiro', 'strawberry']})),
});

Object.assign(window, {
  FAMILIES,
  picture(family: Family) {
    viewer ??= createViewer(document.querySelector('canvas')!, {fail() {}, tap() {}});
    viewer.update(sample(family), 'whole');
  },
});
