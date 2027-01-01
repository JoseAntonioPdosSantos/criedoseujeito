// A second set of the programs, with the platform's WhatsApp stood in for by backend/internal/wasim: no real number
// exists. Only what is started here is stopped.
import {expect} from '@playwright/test';
import {execFileSync, spawn} from 'node:child_process';
import {mkdirSync, openSync} from 'node:fs';
import {resolve} from 'node:path';

export const ON = 'http://127.0.0.1:8093';
const SIM = 'http://127.0.0.1:8092';
export const password = 'senha-de-teste-e2e';
export const sql = command => execFileSync('docker', ['compose', '--env-file', '../.env', '-f', '../infra/compose.yml', 'exec', '-T', 'db', 'psql',
  '-U', 'postgres', '-d', 'mc_e2e', '-v', 'ON_ERROR_STOP=1', '-c', command]);

export async function startSimulated() {
  const work = resolve('.server');
  mkdirSync(`${work}/run-wasim`, {recursive: true});
  execFileSync('go', ['build', '-o', `${work}/bin/wasim`, './internal/wasim'], {cwd: resolve('../backend')});
  const env = {...process.env, MC_ADDR: '127.0.0.1:8093', MC_PUBLIC_URL: ON, MC_RUN_DIR: `${work}/run-wasim`, MC_WORKER_SOCKET: `${work}/run-wasim/worker.sock`};
  const programs = ['wasim', 'usuario', 'loja', 'painel', 'admin', 'proxy'].map(name => {
    const log = openSync(`${work}/${name}-wasim.log`, 'w');
    return spawn(`${work}/bin/${name}`, [], {env, stdio: ['ignore', log, log]});
  });
  await expect.poll(async () => (await fetch(`${ON}/readyz`).catch(() => null))?.status, {timeout: 30_000}).toBe(204);
  return () => { for (const p of programs) p.kill(); };
}

// The QR code was read by the platform's phone.
export const scan = async () => expect((await fetch(`${SIM}/scan`, {method: 'POST'})).status).toBe(204);

// A message from a number to the platform; returns what it answers.
export async function writes(from, text) {
  const res = await fetch(`${SIM}/message`, {method: 'POST', body: JSON.stringify({from, text})});
  expect(res.status).toBe(200);
  return ((await res.json()).replies || []).join('\n');
}

// The last code a shop sent to a number.
export const shopCode = async number => {
  const sent = (await (await fetch(`${SIM}/sent`)).json()) || [];
  return sent.filter(m => m.startsWith(number + ' ')).pop()?.match(/é (\d{6})/)?.[1];
};
