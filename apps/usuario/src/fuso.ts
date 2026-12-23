// The shop writes its agenda in its own zone; the customer reads every time in theirs (decision 0039).
// Days and windows sent back to the server stay the shop's: only what is shown changes.

let viewer = Intl.DateTimeFormat().resolvedOptions().timeZone;
// The zone chosen in the account, when there is one, wins over the device's.
export const setViewerZone = (zone?: string) => { if (zone) viewer = zone; };
export const viewerZone = () => viewer;

const parts = (at: Date, zone: string) => Object.fromEntries(new Intl.DateTimeFormat('en-US', {timeZone: zone, hourCycle: 'h23',
  year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit'}).formatToParts(at).map(p => [p.type, p.value]));

export const dayIn = (at: Date, zone = viewer) => { const p = parts(at, zone); return `${p.year}-${p.month}-${p.day}`; };
export const clockIn = (at: Date, zone = viewer) => { const p = parts(at, zone); return `${p.hour}:${p.minute}`; };

// The instant of a clock time ("09:00") of a day in a zone, by the same rule as the server: a time shown twice is
// the first of the two, and one the clock skips is the moment of the jump.
export function instant(day: string, time: string, zone: string): Date {
  const wall = Date.parse(`${day}T${time}:00Z`);
  const shows = (at: number) => { const d = new Date(at); return Date.parse(`${dayIn(d, zone)}T${clockIn(d, zone)}:00Z`); };
  const offset = (at: number) => shows(at) - at;
  const [early, late] = [wall - offset(wall - 86_400_000), wall - offset(wall + 86_400_000)].sort((a, b) => a - b);
  const found = [early, late].find(at => shows(at) === wall);
  if (found !== undefined) return new Date(found);
  let jump = early;
  while (offset(jump) === offset(early)) jump += 60_000;
  return new Date(jump);
}

export interface Moment { day: string; time: string; }

// A pickup as the viewer reads it: the day it begins and its times. With only an end, it is "até".
export function moment(start: Date | string | null | undefined, end: Date | string): Moment {
  const to = new Date(end);
  if (!start) return {day: dayIn(to), time: `até ${clockIn(to)}`};
  const from = new Date(start);
  return {day: dayIn(from), time: `${clockIn(from)} às ${clockIn(to)}`};
}

// A window of a day of the shop's calendar ("09:00-12:00") as the viewer reads it.
export function slot(day: string, window: string, shopZone: string): Moment {
  const [from, to] = window.split('-');
  return moment(instant(day, from, shopZone), instant(day, to, shopZone));
}
