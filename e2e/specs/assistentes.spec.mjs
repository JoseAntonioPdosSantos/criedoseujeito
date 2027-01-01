// Access by assistants (decision 0066). Off by default: the first test shows that the suite's own programs answer
// nothing of it. The other runs a second set of the same programs with it on, and walks from the request of an
// application to the end of the connection, on a phone and on a wide screen.
import {test, expect} from './base.mjs';
import AxeBuilder from '@axe-core/playwright';
import {execFileSync, spawn} from 'node:child_process';
import {createHash, randomBytes} from 'node:crypto';
import {createServer} from 'node:http';
import {mkdirSync, openSync} from 'node:fs';
import {resolve} from 'node:path';

const password = 'senha-de-teste-e2e';
const ON = 'http://127.0.0.1:8096';
const BACK = 'http://127.0.0.1:8095/callback';
const work = resolve('.server');
const sql = command => execFileSync('docker', ['compose', '--env-file', '../.env', '-f', '../infra/compose.yml', 'exec', '-T', 'db', 'psql',
  '-U', 'postgres', '-d', 'mc_e2e', '-v', 'ON_ERROR_STOP=1', '-c', command]);

let programs = [];
let application;
let client;
test.beforeAll(async () => {
  mkdirSync(`${work}/run-mcp`, {recursive: true});
  const env = {...process.env, MC_FEATURE_MCP: 'on', MC_ADDR: '127.0.0.1:8096', MC_PUBLIC_URL: ON, MC_RUN_DIR: `${work}/run-mcp`};
  programs = ['usuario', 'loja', 'painel', 'admin', 'proxy'].map(name => {
    const log = openSync(`${work}/${name}-mcp.log`, 'w');
    return spawn(`${work}/bin/${name}`, [], {env, stdio: ['ignore', log, log]});
  });
  // Stands in for the application that receives the answer.
  application = createServer((_, res) => res.end('<!doctype html><title>Aplicativo</title><p>Conectado</p>'));
  await new Promise(done => application.listen(8095, '127.0.0.1', done));
  client = execFileSync(`${work}/bin/ferramentas`, ['mcp-client', 'add', '-name', 'Assistente de teste', '-redirect', 'http://127.0.0.1/callback'])
    .toString().trim().split(' ').pop();
  sql(`INSERT INTO account_identity (user_id, email_verified_at) SELECT id, now() FROM app_user WHERE email = 'assistente@exemplo.test'
    ON CONFLICT (user_id) DO UPDATE SET email_verified_at = now()`);
  await expect.poll(async () => (await fetch(`${ON}/readyz`).catch(() => null))?.status, {timeout: 20_000}).toBe(204);
});
// Only what this spec started.
test.afterAll(() => {
  for (const p of programs) p.kill();
  application?.close();
});

async function checked(page, what) {
  if (process.env.SHOTS) await page.screenshot({path: `${process.env.SHOTS}/assistente-${what.replace(/ /g, '-')}.png`, fullPage: true});
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow, `horizontal overflow: ${what}`).toBeLessThanOrEqual(0);
  const results = await new AxeBuilder({page}).analyze();
  expect(results.violations.filter(v => ['serious', 'critical'].includes(v.impact)).map(v => v.id + ': ' + v.nodes.map(n => n.target.join(' ')).join(', ')), what).toEqual([]);
}

const ask = (token, method, params = {}) => fetch(`${ON}/mcp/business`, {
  method: 'POST',
  headers: {'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', 'Mcp-Protocol-Version': '2025-11-25',
    ...(token && {Authorization: `Bearer ${token}`})},
  body: JSON.stringify({jsonrpc: '2.0', id: 1, method, params}),
});

test('off by default: nothing answers', async ({request}) => {
  for (const path of ['/oauth/conexoes', '/.well-known/oauth-authorization-server', '/.well-known/oauth-protected-resource/mcp/business']) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
  expect((await request.post('/mcp/business', {data: {}})).status()).toBe(404);
});

for (const [size, viewport] of [['telefone', {width: 390, height: 844}], ['tela larga', {width: 1280, height: 800}]]) {
  test(`connect, read and end the connection: ${size}`, async ({page}) => {
    await page.setViewportSize(viewport);
    const refused = await ask(null, 'tools/list');
    expect(refused.status).toBe(401);
    expect(refused.headers.get('www-authenticate')).toContain('resource_metadata=');

    const verifier = randomBytes(32).toString('base64url');
    const query = new URLSearchParams({response_type: 'code', client_id: client, redirect_uri: BACK, state: 'xyz',
      scope: 'production:read orders:read finance:read', resource: `${ON}/mcp/business`, code_challenge_method: 'S256',
      code_challenge: createHash('sha256').update(verifier).digest('base64url')});
    await page.goto(`${ON}/oauth/authorize?${query}`);
    await checked(page, `entrar ${size}`);
    await page.getByLabel('E-mail').fill('assistente@exemplo.test');
    await page.getByLabel('Senha').fill(password);
    await page.getByRole('button', {name: 'Entrar'}).click();

    await expect(page.getByRole('heading', {name: 'Autorizar acesso'})).toBeVisible();
    await expect(page.getByRole('checkbox')).toHaveCount(3);
    await page.getByRole('checkbox', {name: /Valores do mês/}).uncheck();
    await checked(page, `autorizar ${size}`);
    await page.getByLabel('Confirme sua senha').fill(password);
    await page.getByRole('button', {name: 'Autorizar'}).click();
    await page.waitForURL(url => url.href.startsWith(BACK));
    const back = new URL(page.url());
    expect(back.searchParams.get('state')).toBe('xyz');
    expect(back.searchParams.get('iss')).toBe(ON);

    const res = await fetch(`${ON}/oauth/token`, {method: 'POST', body: new URLSearchParams({grant_type: 'authorization_code',
      code: back.searchParams.get('code'), client_id: client, redirect_uri: BACK, code_verifier: verifier, resource: `${ON}/mcp/business`})});
    expect(res.status).toBe(200);
    const token = await res.json();
    expect(token.scope).toBe('production:read orders:read');
    const list = await (await ask(token.access_token, 'tools/list')).json();
    expect(list.result.tools.map(t => t.name).sort()).toEqual(['business_producao_da_semana', 'business_resumo_do_dia']);
    const day = await (await ask(token.access_token, 'tools/call', {name: 'business_resumo_do_dia', arguments: {}})).json();
    expect(day.result.structuredContent.status).toBe('ok');

    await page.goto(`${ON}/oauth/conexoes`);
    await expect(page.getByText('Resumo do dia e do dia seguinte, respondida').first()).toBeVisible();
    await checked(page, `conexoes ${size}`);
    await page.getByRole('button', {name: 'Encerrar conexão de Assistente de teste'}).click();
    await expect(page.getByRole('button', {name: /Encerrar conexão/})).toHaveCount(0);
    expect((await ask(token.access_token, 'tools/list')).status).toBe(401);
  });
}

test('saying no sends the application away empty-handed', async ({page}) => {
  const query = new URLSearchParams({response_type: 'code', client_id: client, redirect_uri: BACK, resource: `${ON}/mcp/business`,
    code_challenge_method: 'S256', code_challenge: createHash('sha256').update('x'.repeat(43)).digest('base64url')});
  await page.goto(`${ON}/oauth/authorize?${query}`);
  await page.getByLabel('E-mail').fill('assistente@exemplo.test');
  await page.getByLabel('Senha').fill(password);
  await page.getByRole('button', {name: 'Entrar'}).click();
  await page.getByRole('button', {name: 'Negar'}).click();
  await page.waitForURL(url => url.href.startsWith(BACK));
  expect(new URL(page.url()).searchParams.get('error')).toBe('access_denied');
});
