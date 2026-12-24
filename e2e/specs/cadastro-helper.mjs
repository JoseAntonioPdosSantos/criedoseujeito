import {expect} from '@playwright/test';

// O cadastro em duas etapas, como uma pessoa física faz.
export async function fillSignup(page, {shop, email, password = 'uma-senha-bem-longa', owner = 'Ana Souza', phone = '(67) 99999-1234'}) {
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
  const asked = await page.request.post('/api/v1/shop/publication/request', {headers});
  expect(asked.ok()).toBeTruthy();
}
