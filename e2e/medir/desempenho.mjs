// Laboratory measurements (see ../desempenho.sh). Made-up data. Every run is a new browser context, so the cache is
// cold. Network and processor are slowed by Chrome itself: this says how the versions compare on this machine, not
// how any real phone behaves.
import {chromium} from '@playwright/test';
import {execFileSync} from 'node:child_process';
import os from 'node:os';

const BASE = 'http://127.0.0.1:8099', password = 'senha-de-teste-e2e';
const RUNS = Number(process.env.RUNS || 9);
const NET = {latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8}; // slow 4G
const CPU = 4;
const sql = command => execFileSync('docker', ['compose', '--env-file', '../.env', '-f', '../infra/compose.yml', 'exec', '-T', 'db', 'psql',
  '-U', 'postgres', '-d', 'mc_medida', '-v', 'ON_ERROR_STOP=1', '-c', command], {stdio: 'pipe'});

function client() {
  let cookie = '';
  return async (method, path, body, headers = {}) => {
    const res = await fetch(BASE + path, {method, headers: {'Content-Type': 'application/json', Cookie: cookie, ...headers}, body: body && JSON.stringify(body)});
    const got = res.headers.getSetCookie().map(c => c.split(';')[0]).join('; ');
    if (got) cookie = [cookie, got].filter(Boolean).join('; ');
    const text = await res.text();
    if (!res.ok) throw new Error(`${method} ${path}: ${res.status} ${text.slice(0, 200)}`);
    return text ? JSON.parse(text) : null;
  };
}
const plain = (id, name, position) => ({id, name, summary: 'Feito sob encomenda.', active: true, position, baseCents: 3000, basePerKgCents: null,
  quantity: {min: 1, max: 10, step: 1}, groups: [], attributes: [], rules: []});

async function shop(slug, shape) {
  const call = client();
  await call('POST', '/api/v1/shop/auth/login', {email: `${slug}@exemplo.test`, password});
  let {draft} = await call('GET', '/api/v1/shop/catalog');
  const doc = draft.document;
  for (const o of doc.productTypes.flatMap(t => t.attributes.flatMap(a => a.options))) {
    if (o.edible) Object.assign(o, {allergensReviewed: true, contains: ['leite'], mayContain: []});
  }
  doc.productTypes = shape(doc.productTypes);
  ({draft} = await call('PUT', '/api/v1/shop/catalog', {revision: draft.revision, document: doc}));
  await call('POST', '/api/v1/shop/catalog/publish', {revision: draft.revision});
  await call('PUT', '/api/v1/shop/settings', {displayName: `Loja ${slug}`, city: 'Recife', whatsapp: '(81) 91234-5678'});
  await call('PUT', '/api/v1/shop/schedule', {capacity: Array(7).fill(1000), windows: ['09:00-12:00'], horizonDays: 45, holdHours: 48});
  return call;
}

// ---- data: 100 products in one shop; one customer with an account and 40 orders in two shops
await shop('lotada', () => Array.from({length: 100}, (_, i) => plain(`item-${i}`, `Doce número ${String(i).padStart(3, '0')}`, i)));
const phone = '+5581900007301';
const links = [];
for (const slug of ['medida1', 'medida2']) {
  const owner = await shop(slug, types => [...types, plain('docinho', 'Docinho de festa', types.length)]);
  const url = new URL((await owner('POST', '/api/v1/shop/links', {phone, name: 'Nina'})).url);
  links.push(url.pathname + url.hash);
}
sql(`INSERT INTO customer_account (id, phone, name, email, password_hash)
  SELECT id, '${phone}', 'Nina', 'nina@exemplo.test', password_hash FROM app_user WHERE email = 'medida1@exemplo.test'`);
sql(`DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'customer_account' AND column_name = 'email_verified_at')
  THEN UPDATE customer_account SET email_verified_at = now(); END IF; END $$`);
sql(`UPDATE customer_link SET phone_verified = true, account_id = (SELECT id FROM customer_account WHERE phone = '${phone}') WHERE phone = '${phone}'`);
sql(`INSERT INTO account_shop (account_id, tenant_id, link_id) SELECT account_id, tenant_id, id FROM customer_link WHERE phone = '${phone}'`);
sql(`INSERT INTO customer_order (tenant_id, link_id, protocol, status, day, time_window, points, total_cents, floor_cents, ceiling_cents, partial, snapshot, hold_expires_at, idempotency_key, request_hash, created_at)
  SELECT l.tenant_id, l.id, 'M' || substr(md5(l.id::text || n), 1, 5), 'CONFIRMADO', current_date + 3, '09:00-12:00', 1, 3000, 3000, 3000, false,
    '{"items":[],"zone":"","extras":[{"title":"Docinho de festa","details":[],"total":3000}]}', now() + interval '1 day', 'medida-chave-000000-' || n, '\\x00', now() - n * interval '1 hour'
  FROM customer_link l, generate_series(1, 20) n WHERE l.phone = '${phone}'`);
sql(`INSERT INTO order_pii (tenant_id, order_id, contact_name, phone, address, notes) SELECT tenant_id, id, 'Nina', '${phone}', '', '' FROM customer_order`);

// ---- browser
const browser = await chromium.launch({channel: 'chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']});
const observers = () => {
  window.__m = {lcp: 0, cls: 0, long: 0};
  new PerformanceObserver(l => { for (const e of l.getEntries()) window.__m.lcp = e.startTime; }).observe({type: 'largest-contentful-paint', buffered: true});
  new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__m.cls += e.value; }).observe({type: 'layout-shift', buffered: true});
  new PerformanceObserver(l => { for (const e of l.getEntries()) window.__m.long += Math.max(0, e.duration - 50); }).observe({type: 'longtask', buffered: true});
};

async function measure({prepare, path, ready, act}) {
  const samples = [];
  for (let i = 0; i < RUNS; i++) {
    const context = await browser.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 2, isMobile: true, hasTouch: true, baseURL: BASE, timezoneId: 'America/Sao_Paulo'});
    const page = await context.newPage();
    if (prepare) await prepare(page);
    const cdp = await context.newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.setCacheDisabled', {cacheDisabled: false});
    await cdp.send('Network.emulateNetworkConditions', {offline: false, ...NET});
    await cdp.send('Emulation.setCPUThrottlingRate', {rate: CPU});
    let bytes = 0, requests = 0;
    cdp.on('Network.loadingFinished', e => { bytes += e.encodedDataLength; requests++; });
    await page.addInitScript(observers);
    const start = Date.now();
    await page.goto(path, {waitUntil: 'commit'});
    await ready(page);
    const usable = Date.now() - start;
    // A font the page declares may stay asked for and never used; the wait does not depend on it for ever.
    await page.waitForLoadState('networkidle', {timeout: 15000}).catch(() => {});
    await page.waitForTimeout(500);
    const m = await page.evaluate(() => ({...window.__m, fcp: performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? 0,
      nodes: document.getElementsByTagName('*').length}));
    let interaction = 0;
    if (act) {
      const t = Date.now();
      await act(page);
      interaction = Date.now() - t;
    }
    samples.push({usableMs: usable, fcpMs: m.fcp, lcpMs: m.lcp, cls: m.cls, blockingMs: m.long, interactionMs: interaction, kib: bytes / 1024, requests, domNodes: m.nodes});
    await context.close();
  }
  const summary = {};
  for (const key of Object.keys(samples[0])) {
    const v = samples.map(s => s[key]).sort((a, b) => a - b);
    const round = x => key === 'cls' ? Math.round(x * 1000) / 1000 : Math.round(x);
    summary[key] = {median: round(v[v.length >> 1]), min: round(v[0]), max: round(v[v.length - 1])};
  }
  return summary;
}

// Concurrent requests to the server alone, without the browser or the slowed network.
async function load(path, headers, concurrency = 50, seconds = 10) {
  const times = [], statuses = {};
  const end = Date.now() + seconds * 1000;
  await Promise.all(Array.from({length: concurrency}, async () => {
    while (Date.now() < end) {
      const t = performance.now();
      const res = await fetch(BASE + path, {headers});
      await res.arrayBuffer();
      statuses[res.status] = (statuses[res.status] || 0) + 1;
      if (res.ok) times.push(performance.now() - t);
    }
  }));
  times.sort((a, b) => a - b);
  const at = q => Math.round(times[Math.floor(q * (times.length - 1))] ?? 0);
  return {concurrency, seconds, answered: times.length, statuses, perSecond: Math.round(times.length / seconds), p50Ms: at(0.5), p95Ms: at(0.95), p99Ms: at(0.99)};
}

const signedIn = async page => {
  const res = await page.request.post('/api/v1/account/login', {data: {email: 'nina@exemplo.test', password}});
  if (!res.ok()) throw new Error('login ' + res.status());
};
const out = {
  label: process.env.LABEL, commit: process.env.COMMIT, at: new Date().toISOString(),
  machine: {cpu: os.cpus()[0].model, cores: os.cpus().length, memoryGiB: Math.round(os.totalmem() / 2 ** 30), os: os.release(), browser: browser.version(), headless: true, loadAverageAtEnd: os.loadavg().map(x => Math.round(x * 10) / 10)},
  conditions: {network: NET, cpuSlowdown: CPU, viewport: '390x844@2', cache: 'cold', runs: RUNS},
  pages: {
    vitrine100: await measure({path: '/lotada', ready: p => p.locator('#grid .sf-tile').first().waitFor({state: 'attached', timeout: 60000}),
      act: async p => { await p.locator('#search').fill('número 099'); await p.waitForFunction(() => document.querySelectorAll('#grid .sf-tile').length === 1); }}),
    montador: await measure({path: links[0], ready: p => p.locator('#product-bolo-confeitado').waitFor({timeout: 60000}),
      act: async p => { await p.locator('#product-bolo-confeitado').click(); await p.locator('#viewport[data-ready]').waitFor({timeout: 60000}); }}),
    meuEspaco: await measure({prepare: signedIn, path: '/conta#pedidos', ready: p => p.locator('#orders .order-row').first().waitFor({timeout: 60000})}),
  },
  load: {
    productsOf100: await load('/api/v1/public/shops/lotada/products', {}),
    shopPage: await load('/lotada', {}),
  },
};
await browser.close();
console.log(JSON.stringify(out, null, 1));
