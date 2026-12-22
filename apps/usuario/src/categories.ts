// The row of categories over a step with more than one question: it takes the
// customer to each one and marks where they are. Every question stays on the
// page, so nothing required can be left hidden. The categories are the ones the
// product really has.
import {el} from './dom';
import {icon} from './icons';

export interface Category { id: string; name: string; icon: string; done: boolean; }

export function createCategories(topOfContent: () => number) {
  let current = '', held = false;
  let bar: HTMLElement | undefined;
  let blocks: HTMLElement[] = [];
  let frame = 0;

  function mark(id: string) {
    current = id;
    for (const b of bar?.querySelectorAll('button') ?? []) {
      if (b.dataset.category === id) b.setAttribute('aria-current', 'true');
      else b.removeAttribute('aria-current');
      // In a long row, the one in use stays in sight.
      if (b.dataset.category === id && (b.offsetLeft < bar!.scrollLeft || b.offsetLeft + b.offsetWidth > bar!.scrollLeft + bar!.clientWidth)) {
        bar!.scrollLeft = b.offsetLeft - 16;
      }
    }
  }
  // The category is the last one that has reached the top of what can be read.
  function follow() {
    frame = 0;
    if (held || !bar?.isConnected) return;
    const limit = topOfContent() + 40;
    const reached = blocks.filter(b => b.getBoundingClientRect().top <= limit).at(-1) ?? blocks[0];
    if (reached) mark(reached.dataset.question!);
  }
  const later = () => { if (!frame) frame = requestAnimationFrame(follow); };
  const release = () => { held = false; };
  addEventListener('scroll', later, {passive: true});
  addEventListener('wheel', release, {passive: true});
  addEventListener('touchmove', release, {passive: true});

  return {
    // blocks are the questions on screen, in the order of the categories.
    build(list: Category[], shown: HTMLElement[]): HTMLElement {
      blocks = shown;
      bar = el('nav', {className: 'cats'}, ...list.map(c => {
        const button = el('button', {type: 'button', onclick: () => {
          const target = blocks.find(b => b.dataset.question === c.id);
          if (!target) return;
          held = true;
          mark(c.id);
          scrollBy({top: target.getBoundingClientRect().top - topOfContent() - 8,
            behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
          target.querySelector<HTMLElement>('input:not(:disabled),textarea,button:not(:disabled)')?.focus({preventScroll: true});
        }}, icon(c.icon), el('span', {textContent: c.name}), ...(c.done ? [el('span', {className: 'sr', textContent: ' (feito)'})] : []));
        button.dataset.category = c.id;
        if (c.done) button.dataset.done = '1';
        return button;
      }));
      bar.setAttribute('aria-label', 'Categorias');
      for (const b of blocks) b.addEventListener('focusin', () => mark(b.dataset.question!));
      mark(list.some(c => c.id === current) ? current : list[0]?.id ?? '');
      queueMicrotask(() => mark(current)); // once on the page, the row can bring it into sight
      return bar;
    },
  };
}
