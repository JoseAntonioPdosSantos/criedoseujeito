// Helpers of the rehearsal. Every address, number and e-mail is made up.
import {execFileSync} from 'node:child_process';
import {existsSync, readFileSync} from 'node:fs';
import {resolve} from 'node:path';

export const BASE = process.env.ENSAIO_BASE;
export const PASSWORD = 'senha-de-teste-e2e';
export const shops = ['ensaio1', 'ensaio2'];
const repo = resolve(import.meta.dirname, '../..');

export const sql = command => execFileSync('docker', ['compose', '--env-file', `${repo}/.env`, '-f', `${repo}/infra/compose.yml`, 'exec', '-T', 'db', 'psql',
  '-U', 'postgres', '-d', process.env.ENSAIO_DB, '-v', 'ON_ERROR_STOP=1', '-Atqc', command], {stdio: ['ignore', 'pipe', 'pipe']}).toString().trim();

// A browser of its own: keeps the cookies it is given.
export function client() {
  const jar = new Map();
  return async function call(method, path, body, {expect, headers = {}} = {}) {
    const res = await fetch(BASE + path, {method, headers: {'Content-Type': 'application/json',
      Cookie: [...jar].map(([k, v]) => `${k}=${v}`).join('; '), ...headers}, body: body ? JSON.stringify(body) : undefined});
    for (const c of res.headers.getSetCookie()) {
      const [k, v] = c.split(';')[0].split('=');
      if (v) jar.set(k, v); else jar.delete(k);
    }
    const text = await res.text();
    let json = null;
    try { json = JSON.parse(text); } catch {}
    if (expect && !expect.includes(res.status)) throw new Error(`${method} ${path}: ${res.status} ${text.slice(0, 300)}`);
    return {status: res.status, json, text};
  };
}

export async function openLink(token) {
  const call = client();
  await call('POST', '/api/v1/public/sessions', {token}, {expect: [200]});
  return call;
}

const cart = {delivery: false, zoneId: '', extras: [{kind: 'configured', productId: 'docinho', config: {quantity: 1, tiers: 0, answers: []}}]};

export async function placeOrder(call, key) {
  const price = (await call('POST', '/api/v1/public/price-preview', cart, {expect: [200]})).json;
  const days = (await call('POST', '/api/v1/public/availability', cart, {expect: [200]})).json;
  const body = {selection: {delivery: false, zoneId: ''}, extras: cart.extras, catalogVersion: price.catalogVersion, day: days.days[0], window: '09:00-12:00',
    name: 'Pessoa de ensaio', totalCents: price.cart.totalCents, ceilingCents: price.cart.ceilingCents, accepted: true};
  const res = await call('POST', '/api/v1/public/orders', body, {expect: [200, 201], headers: {'Idempotency-Key': key}});
  return {body, ...res};
}

export const knownCode = (shop, phone) => {
  sql(`DELETE FROM phone_code WHERE phone = '${phone}'`);
  sql(`INSERT INTO phone_code (tenant_id, phone, code_hash, expires_at)
    SELECT id, '${phone}', sha256(convert_to(id || '|account|${phone}|123456', 'UTF8')), now() + interval '5 minutes' FROM tenant WHERE slug = '${shop}'`);
};

export async function makeAccount(session, {shop, phone, email}) {
  knownCode(shop, phone);
  await session('PUT', '/api/v1/account/credentials', {email, password: PASSWORD, code: '123456', codeShop: shop}, {expect: [204]});
}

export async function mailToken(to, kind) {
  const file = resolve(process.env.MC_MAIL_DIR, to.replace(/[^a-z0-9@._+-]/g, '_') + '.txt');
  for (let i = 0; i < 100; i++) {
    const found = existsSync(file) && readFileSync(file, 'utf8').match(new RegExp(`/conta#${kind}=([\\w-]+)`))?.[1];
    if (found) return found;
    await new Promise(r => setTimeout(r, 100));
  }
  throw new Error(`no e-mail of ${kind} to ${to}`);
}
