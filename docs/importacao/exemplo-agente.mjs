#!/usr/bin/env node
// Exemplo mínimo de agente de importação (decisão 0037). Lê um arquivo JSON com o que o agente coletou do Instagram
// público da empresa e o envia pelo contrato (docs/importacao/contrato-do-agente.md). Não acessa o Instagram.
//
//   CDSJ_URL=http://localhost:8091 CDSJ_KEY=cdsj_imp_... node exemplo-agente.mjs coletado.json [--gravar]
//
// Sem --gravar só faz as prévias (nada é gravado, exceto o envio de fotos para a área de espera).
// coletado.json: { "perfil": {...}, "logo": "logo.png", "produtos": [{ ..., "fotoArquivo": "bolo.jpg" }], "cores": [{"hex":"#...","peso":1}] }
import {readFile} from 'node:fs/promises';
import {dirname, resolve} from 'node:path';

const [file, ...flags] = process.argv.slice(2);
const base = process.env.CDSJ_URL, key = process.env.CDSJ_KEY;
if (!file || !base || !key) { console.error('Uso: CDSJ_URL=... CDSJ_KEY=... node exemplo-agente.mjs coletado.json [--gravar]'); process.exit(2); }
const write = flags.includes('--gravar');
const dir = dirname(resolve(file));

async function call(method, path, body, type = 'application/json') {
  const res = await fetch(`${base}/api/v1/import${path}`, {method, headers: {Authorization: `Bearer ${key}`, ...(body ? {'Content-Type': type} : {})},
    body: body === undefined ? undefined : (type === 'application/json' ? JSON.stringify(body) : body)});
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) throw new Error(`${method} ${path}: ${res.status} ${data?.title ?? text} ${JSON.stringify(data?.errors ?? '')}`);
  return data;
}
const mime = name => (/\.png$/i.test(name) ? 'image/png' : /\.webp$/i.test(name) ? 'image/webp' : 'image/jpeg');

const data = JSON.parse(await readFile(file, 'utf8'));
const caps = await call('GET', '/capabilities');
console.log(`Loja ${caps.shop.slug}: ${caps.usage.products}/${caps.plan.limits?.maxProducts ?? '?'} produtos. Modelos: ${caps.models.map(m => m.key).join(', ')}`);

if (data.perfil && write) await call('PUT', '/profile', data.perfil);
if (data.logo && write) await call('POST', '/brand/logo', await readFile(resolve(dir, data.logo)), mime(data.logo));

const produtos = [];
for (const {fotoArquivo, ...p} of data.produtos ?? []) {
  if (fotoArquivo) p.fotos = [(await call('POST', '/photos', await readFile(resolve(dir, fotoArquivo)), mime(fotoArquivo))).photoId];
  produtos.push(p);
}
for (let i = 0; i < produtos.length; i += 100) {
  const lote = {produtos: produtos.slice(i, i + 100)};
  const prev = await call('POST', '/products/preview', lote);
  console.log('Prévia:', JSON.stringify(prev.summary), prev.products.filter(x => x.action === 'refuse').map(x => `${x.ref}: ${x.reasons.join('; ')}`));
  if (write) console.log('Gravado:', JSON.stringify((await call('PUT', '/products', lote)).summary));
}

if (data.cores?.length) {
  const a = await call('POST', '/theme/analyze', {cores: data.cores});
  console.log('Papéis:', JSON.stringify(a.analysis.roles), a.analysis.adjusted ? `(ajustada: ${JSON.stringify(a.analysis.adjusted)})` : '');
  if (write) console.log('Tema:', JSON.stringify((await call('PUT', '/theme', {modo: 'custom', cores: data.cores, usarAjustada: !!a.analysis.adjusted})).theme));
}
console.log(JSON.stringify(await call('GET', '/status')));
