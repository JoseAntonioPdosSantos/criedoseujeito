import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { event, search } from './cdsj';

const body = readFileSync(`${import.meta.dir}/../testdata/body.json`, 'utf8');
const header = readFileSync(`${import.meta.dir}/../testdata/signature.txt`, 'utf8');
const now = new Date(1_800_000_000 * 1000);

test('the shared vector', async () => {
  expect((await event(header, body, 'whsec_exemplo', now)).data.protocol).toBe('ABC123');
  expect(event(header, body, 'outro', now)).rejects.toThrow();
  expect(event(header, body + ' ', 'whsec_exemplo', now)).rejects.toThrow();
  expect(event(header, body, 'whsec_exemplo', new Date(now.getTime() + 3_600_000))).rejects.toThrow();
});

test('search', async () => {
  const get = (async (url: string) => new Response(JSON.stringify({ criterios: url, resultados: [], total: 0 }))) as unknown as typeof fetch;
  expect((await search('http://x.test/', { cidade: 'Aracaju' }, get)).criterios).toBe('http://x.test/api/v1/public/discover?cidade=Aracaju');
});
