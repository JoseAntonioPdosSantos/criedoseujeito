// The days the shop can take this order, as the server says, and the calendar
// that shows them.
import {el} from './dom';
import {moment, slot} from './fuso';

export type Agenda =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ok'; open: boolean; days: string[]; windows: string[]; timezone: string };

export function agendaLoader(onChange: (a: Agenda) => void, onGone: () => void) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let request: AbortController | undefined;
  let asked = '';
  return {
    // body is the order so far: how it is received and its lines.
    ask(order: object, again = false) {
      const body = JSON.stringify(order);
      if (body === asked && !again) return;
      asked = body;
      clearTimeout(timer);
      request?.abort();
      onChange({status: 'loading'});
      timer = setTimeout(async () => {
        const mine = (request = new AbortController());
        try {
          const res = await fetch('/api/v1/public/availability', {method: 'POST', signal: mine.signal,
            headers: {'Content-Type': 'application/json'}, body});
          const data = await res.json();
          if (mine.signal.aborted) return;
          if (data.code === 'LINK_UNAVAILABLE') return onGone();
          if (!res.ok) throw new Error(data.code);
          onChange({status: 'ok', open: data.open, days: data.days, windows: data.windows, timezone: data.timezone});
        } catch {
          if (mine.signal.aborted) return;
          asked = '';
          onChange({status: 'error'});
        }
      }, 300);
    },
  };
}

// Noon keeps the date the same in any time zone.
const date = (iso: string) => new Date(`${iso}T12:00:00`);
export const longDay = (iso: string) => date(iso).toLocaleDateString('pt-BR', {weekday: 'long', day: 'numeric', month: 'long'});
export const timeRange = (window: string) => window.replace('-', ' às ');
const short = (day: string) => `${day.slice(8)}/${day.slice(5, 7)}`;

// "quinta-feira, 10 de março, 09:00 às 12:00", from a day and window of the shop's calendar, in the viewer's zone.
export function slotText(day: string, window: string, shopZone: string) {
  const m = slot(day, window, shopZone);
  return `${longDay(m.day)}, ${m.time}`;
}

// The times offered, as the viewer reads them on the chosen day (or the first free one). A time that falls on
// another date for the viewer says so.
export const windowChoices = (agenda: {days: string[]; windows: string[]; timezone: string}, day: string, chosen: string) => {
  const on = day || agenda.days[0];
  return agenda.windows.map(w => {
    const m = slot(on, w, agenda.timezone);
    return {value: w, name: m.day === on ? m.time : `${m.time} (${short(m.day)})`, checked: w === chosen};
  });
};

// When an order is picked up, in the viewer's zone.
export function orderDay(order: {day: string; startsAt?: string | null; endsAt?: string | null}) {
  return order.endsAt ? moment(order.startsAt, order.endsAt).day : order.day;
}
export function orderWhen(order: {day: string; window: string; startsAt?: string | null; endsAt?: string | null}) {
  if (!order.endsAt) return `${longDay(order.day)}, ${timeRange(order.window)}`;
  const m = moment(order.startsAt, order.endsAt);
  return `${longDay(m.day)}, ${m.time}`;
}

export function calendar(days: string[], chosen: string, month: string, pick: (day: string) => void, turn: (month: string) => void) {
  const months = [...new Set(days.map(d => d.slice(0, 7)))];
  const shown = months.includes(month) ? month : months.find(m => m === chosen.slice(0, 7)) || months[0];
  const at = months.indexOf(shown);
  const first = date(`${shown}-01`);
  const length = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const arrow = (id: string, label: string, text: string, to: string | undefined) =>
    el('button', {type: 'button', id, textContent: text, ariaLabel: label, disabled: !to, onclick: () => turn(to!)});

  const grid = el('div', {className: 'days'},
    ...['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map(d => el('span', {className: 'weekday', textContent: d, ariaHidden: 'true'})),
    ...Array.from({length: first.getDay()}, () => el('span')));
  for (let n = 1; n <= length; n++) {
    const iso = `${shown}-${String(n).padStart(2, '0')}`;
    const input = el('input', {type: 'radio', name: 'day', id: `day-${iso}`, value: iso,
      checked: iso === chosen, disabled: !days.includes(iso), ariaLabel: longDay(iso), onchange: () => pick(iso)});
    grid.append(el('label', {className: 'day'}, input, el('span', {textContent: String(n), ariaHidden: 'true'})));
  }
  return el('fieldset', {className: 'calendar'}, el('legend', {textContent: 'Dia'}),
    el('div', {className: 'month'},
      arrow('month-before', 'Mês anterior', '‹', months[at - 1]),
      el('strong', {textContent: first.toLocaleDateString('pt-BR', {month: 'long', year: 'numeric'}), ariaLive: 'polite'}),
      arrow('month-after', 'Próximo mês', '›', months[at + 1])),
    grid);
}
