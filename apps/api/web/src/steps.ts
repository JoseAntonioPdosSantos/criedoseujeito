// The pages of the builder. Long lists get a page each; short ones share, so a
// shop with two finishes does not make the customer tap through an empty page.
export type ListGroup = 'sponge' | 'filling' | 'frosting' | 'color' | 'finish';
export interface Page {
  kind: 'size' | 'list' | 'decoration' | 'date' | 'review';
  name: string;
  groups: ListGroup[]; // only a list page has any
}

export const MANY = 8; // more options than this is a long list
const ORDER: ListGroup[] = ['sponge', 'filling', 'frosting', 'color', 'finish'];
const LABEL: Record<ListGroup, string> = {sponge: 'Massa', filling: 'Recheio', frosting: 'Cobertura', color: 'Cor', finish: 'Acabamento'};

// Three or more groups on a page get a short name that fits the step bar.
const join = (names: string[]) => names.length > 2 ? 'Montagem'
  : names.length === 2 ? `${names[0]} e ${names[1].toLowerCase()}` : names[0];

export function layout(count: (group: ListGroup) => number): Page[] {
  const lists: ListGroup[][] = [];
  let previousShort = false;
  for (const group of ORDER) {
    const n = count(group);
    if (n === 0) continue; // nothing to choose (colour is optional)
    const short = n <= MANY;
    if (short && previousShort) lists[lists.length - 1].push(group);
    else lists.push([group]);
    previousShort = short;
  }
  return [
    {kind: 'size', name: 'Tamanho', groups: []},
    ...lists.map((groups): Page => ({kind: 'list', name: join(groups.map(g => LABEL[g])), groups})),
    {kind: 'decoration', name: 'Decoração', groups: []},
    {kind: 'date', name: 'Data', groups: []},
    {kind: 'review', name: 'Revisão', groups: []},
  ];
}
