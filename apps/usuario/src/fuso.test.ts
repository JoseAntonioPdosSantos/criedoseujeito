import {expect, test} from 'bun:test';
import {instant, moment, setViewerZone, slot} from './fuso';

test('a shop time is the same moment for everyone', () => {
  expect(instant('2026-03-10', '09:00', 'America/Sao_Paulo').toISOString()).toBe('2026-03-10T12:00:00.000Z');
  // Daylight saving is the zone's business, not ours.
  expect(instant('2026-07-10', '09:00', 'Europe/Lisbon').toISOString()).toBe('2026-07-10T08:00:00.000Z');
});

test('each one reads it in their own zone, and the day may change', () => {
  setViewerZone('America/Manaus');
  expect(slot('2026-03-10', '09:00-12:00', 'America/Sao_Paulo')).toEqual({day: '2026-03-10', time: '08:00 às 11:00'});
  setViewerZone('Asia/Tokyo');
  expect(slot('2026-03-10', '14:00-18:00', 'America/Sao_Paulo')).toEqual({day: '2026-03-11', time: '02:00 às 06:00'});
  expect(moment(null, '2026-03-10T21:00:00Z')).toEqual({day: '2026-03-11', time: 'até 06:00'});
});

test('times the clock skips or shows twice follow the server', () => {
  const at = (day: string, time: string) => instant(day, time, 'America/New_York').toISOString().slice(11, 16);
  expect(at('2026-03-08', '02:30')).toBe('07:00');
  expect(at('2026-03-08', '01:30')).toBe('06:30');
  expect(at('2026-11-01', '01:30')).toBe('05:30');
});
