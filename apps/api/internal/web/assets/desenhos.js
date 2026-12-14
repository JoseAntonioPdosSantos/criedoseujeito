'use strict';
// The 3D drawings, for the panel: the same choice the customer's page makes (web/src/cake.ts).
const DRAWINGS = {cake: 'Bolo confeitado', wedding: 'Bolo de casamento', traditional: 'Bolo caseiro (furo no meio)', mini: 'Mini bolo na caixa',
  pot: 'Bolo no pote', savory: 'Salgados', sweets: 'Docinhos', box: 'Caixa (outros produtos)'};
const DRAWING_BY_MODEL = {'bolo-confeitado': 'cake', 'bolo-casamento': 'wedding', 'bolo-tradicional': 'traditional',
  'bolo-caseiro': 'traditional', 'bolo-mini': 'mini', 'bolo-baby': 'mini', 'bolo-no-pote': 'pot'};
const drawingOf = type => DRAWINGS[type.drawing] ? type.drawing
  : DRAWING_BY_MODEL[type.origin?.templateKey || type.key]
  || ((type.attributes || []).some(a => a.visual === 'sponge' || a.visual === 'frosting') ? 'cake' : 'box');
const drawingPicture = (type, size = 56) => Object.assign(document.createElement('img'),
  {className: 'drawing', src: `/assets/desenhos/${drawingOf(type)}.png`, alt: '', width: size, height: size});
