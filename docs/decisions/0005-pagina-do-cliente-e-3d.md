# 0005 — Página do cliente em TypeScript, com 3D e desenho de reserva

2026-12-08 · Aceita. Ajusta a decisão 0001 ("não iniciar com 3D complexo") e adia o Next.js da 0003.

## Decisão

- A página do cliente é TypeScript sem framework, compilada com bun e servida pelo próprio Go.
- three.js gera o bolo por código, sem modelos nem imagens baixadas.
- Dois renderizadores recebem a mesma descrição (`src/render/shared.ts`): SVG e 3D. Só chaves
  visuais chegam a eles, nunca preço ou texto da loja.
- O SVG aparece primeiro e é a reserva: sem WebGL2, falha de carga, perda de contexto, animação
  lenta ou economia de dados. O cliente também pode trocar pelo botão "3D".
- O 3D só desenha quando algo muda.
- Arquivos compilados têm hash no nome, cache longo e gzip; HTML e API continuam `no-store`.
  A CSP não mudou e nenhum contrato de API mudou.

## Consequências

- Quem muda o código do front precisa rodar `make web` e versionar o resultado; a integração
  contínua confere.
- Um visual novo no catálogo precisa ser feito nos dois renderizadores.
- Migrar para Next.js continua possível: estado, preço e renderizadores não dependem da interface.
