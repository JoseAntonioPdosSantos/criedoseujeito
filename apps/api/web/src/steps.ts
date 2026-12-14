// The pages of the builder, from the product's own questions. Long lists get a
// page each; short ones share, so a shop with two finishes does not make the
// customer tap through an empty page.
import type {PQuestion, ProductType} from './types';

export interface Page {
  kind: 'size' | 'list' | 'decoration' | 'date' | 'review';
  name: string;
  questions: string[]; // ids asked on the page
}

export const MANY = 8; // more options than this is a long list

// Three or more questions on a page get a short name that fits the step bar.
const join = (names: string[]) => names.length > 2 ? 'Montagem'
  : names.length === 2 ? `${names[0]} e ${names[1].toLowerCase()}` : names[0];

// Questions about how big and which shape; decoration and what follows it
// (such as the words on a topper) come last.
const kindOf = (a: PQuestion) => a.interaction === 'size' || a.visual === 'shape' ? 'size' : a.visual === 'decoration' ? 'decoration' : 'list';

export function layout(t: ProductType): Page[] {
  const lists: PQuestion[][] = [];
  const size: string[] = [], extra: string[] = [];
  let previousShort = false;
  for (const a of t.attributes) {
    const kind = kindOf(a);
    if (kind === 'size') { size.push(a.id); continue; }
    if (kind === 'decoration' || (a.visibleWhen ?? []).some(c => extra.includes(c.attr))) { extra.push(a.id); continue; }
    const short = a.options.length <= MANY && a.interaction !== 'split';
    if (short && previousShort) lists[lists.length - 1].push(a);
    else lists.push([a]);
    previousShort = short;
  }
  return [
    ...(size.length || (t.tiers && t.tiers.max > t.tiers.min) ? [{kind: 'size', name: 'Tamanho', questions: size} as Page] : []),
    ...lists.map((list): Page => ({kind: 'list', name: join(list.map(a => a.name)), questions: list.map(a => a.id)})),
    ...(extra.length ? [{kind: 'decoration', name: 'Decoração', questions: extra} as Page] : []),
    {kind: 'date', name: 'Data', questions: []},
    {kind: 'review', name: 'Revisão', questions: []},
  ];
}
