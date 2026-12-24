import {readFileSync} from 'node:fs';
import {expect} from '@playwright/test';

// O cadastro em duas etapas, como uma pessoa física faz.
export async function fillSignup(page, {shop, email, password = 'uma-senha-bem-longa-7', owner = 'Ana Souza', phone = '(67) 99999-1234'}) {
  await page.getByRole('radio', {name: /Pessoa física/}).check();
  await page.getByLabel('Nome da loja').fill(shop);
  await page.getByRole('button', {name: 'Continuar'}).click();
  await page.getByLabel('Seu nome completo').fill(owner);
  await page.getByLabel('E-mail').fill(email);
  await page.getByLabel('Celular').fill(phone);
  await page.getByLabel('Senha', {exact: true}).fill(password);
}

// Cria a loja e já a publica, para os testes que precisam dela aberta ao público.
export async function signUp(page, who, {publish = true} = {}) {
  await page.goto('/cadastro');
  await fillSignup(page, who);
  await page.getByRole('checkbox').check();
  await page.getByRole('button', {name: 'Criar minha loja'}).click();
  await expect(page).toHaveURL(/\/painel\/comecar$/);
  if (publish) await publishShop(page);
}

// CPF fictício, válido só nos dígitos.
export async function publishShop(page) {
  const headers = {'Content-Type': 'application/json'};
  const cpf = await page.request.put('/api/v1/shop/publication/identity', {headers, data: {cpf: '52998224725'}});
  expect(cpf.ok()).toBeTruthy();
  // The mobile number is confirmed with the code sent to it.
  const phone = `67 9${String(Math.floor(Math.random() * 1e8)).padStart(8, '0')}`;
  const sent = await page.request.post('/api/v1/shop/publication/phone/code', {headers, data: {phone}});
  expect(sent.ok()).toBeTruthy();
  const code = readFileSync(`${process.env.MC_SMS_DIR}/55${phone.replace(/\D/g, '')}.txt`, 'utf8');
  const confirmed = await page.request.post('/api/v1/shop/publication/phone/confirm', {headers, data: {phone, code}});
  expect(confirmed.ok()).toBeTruthy();
  const asked = await page.request.post('/api/v1/shop/publication/request', {headers});
  expect(asked.ok()).toBeTruthy();
}
