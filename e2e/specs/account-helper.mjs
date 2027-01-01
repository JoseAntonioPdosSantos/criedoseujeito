// The customer's account in the browser tests (decision 0063): made from the session of a shop's link, with the code
// sent to the phone, and confirmed by the link of the e-mail. No WhatsApp sends the code here and no mail leaves:
// a known code is written where the server keeps them, and the messages are files.
import {expect} from '@playwright/test';
import {execFileSync} from 'node:child_process';
import {existsSync, readFileSync} from 'node:fs';
import {resolve} from 'node:path';

export const sql = command => execFileSync('docker', ['compose', '--env-file', '../.env', '-f', '../infra/compose.yml', 'exec', '-T', 'db', 'psql',
  '-U', 'postgres', '-d', 'mc_e2e', '-v', 'ON_ERROR_STOP=1', '-c', command]);

export const knownCode = (shop, phone) => {
  sql(`DELETE FROM phone_code WHERE phone = '${phone}'`);
  sql(`INSERT INTO phone_code (tenant_id, phone, code_hash, expires_at)
    SELECT id, '${phone}', sha256(convert_to(id || '|account|${phone}|123456', 'UTF8')), now() + interval '5 minutes' FROM tenant WHERE slug = '${shop}'`);
};

const mailFile = to => resolve('.server/mail', to.toLowerCase().replace(/[^a-z0-9@._+-]/g, '_') + '.txt');

// The token of the last link of a kind sent to an address; the message may still be on its way.
export async function mailToken(to, kind) {
  const found = () => existsSync(mailFile(to)) && readFileSync(mailFile(to), 'utf8').match(new RegExp(`/conta#${kind}=([\\w-]+)`))?.[1];
  await expect.poll(() => !!found(), {message: `e-mail of ${kind} to ${to}`}).toBe(true);
  return found();
}

// The page holds the session of a link of the shop. Afterwards it is signed in, with the e-mail confirmed.
export async function createAccount(page, {shop, phone, email, password = 'senha-de-teste-e2e'}) {
  if (!page.url().startsWith('http')) await page.goto('/conta');
  knownCode(shop, phone);
  const call = (method, path, body) => page.evaluate(async ({method, path, body}) => {
    const res = await fetch('/api/v1/account' + path, {method, headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)});
    return {status: res.status, text: await res.text()};
  }, {method, path, body});
  expect(await call('PUT', '/credentials', {email, password, code: '123456', codeShop: shop})).toEqual({status: 204, text: ''});
  expect(await call('POST', '/email/confirm', {token: await mailToken(email, 'confirmar')})).toEqual({status: 204, text: ''});
}
