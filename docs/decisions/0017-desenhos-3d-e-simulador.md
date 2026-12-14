# 0017 — Um desenho 3D por tipo de produto e simulador da loja

- **Data:** 2026-12-13
- **Contexto:** o 3D só representava o bolo confeitado, e a loja não tinha como ver o cardápio como o
  cliente vê sem publicar e gerar um link para si mesma.
- **Decisão:**
  - O produto ganha o campo `drawing`, escolhido no painel: confeitado, casamento, caseiro, mini na
    caixa, pote, salgados, docinhos e caixa. Vazio, segue o modelo de origem.
  - Os desenhos são geometria gerada em código (sem arquivos de terceiros). As imagens usadas nas listas
    são fotos deles, geradas por `apps/api/web/drawings.mjs` e versionadas.
  - Simulador em "Ver como cliente": a própria página do cliente numa moldura de celular, por um link
    de prévia (`customer_link.preview`). Mostra o rascunho, recusa pedido, reserva e foto, e não conta
    como cliente. Só a página do cliente pode ser emoldurada, e só pelo mesmo endereço.
- **Componentes** (2026-12-14): toda opção que aparece no produto muda o desenho: formato (inclusive
  número e letra), massa, recheio, calda (visível no corte e nas camadas), cobertura, cor, acabamento,
  decoração, acessório, finalidade do evento e embalagem. O nome da opção é lido primeiro
  (`web/src/looks.ts`), porque é o que há de mais preciso; o desenho escolhido no painel responde pelos
  nomes desconhecidos. Corte e Camadas só aparecem onde há o que mostrar. `looks.test.ts` falha se uma
  opção de modelo ou da biblioteca não tiver desenho.
  - O que o cliente escreve (nome, texto do topo) é pintado numa plaquinha enquanto é digitado. É o único
    texto livre que chega ao desenho e só vira pixel em um canvas.
  - Salgados e docinhos mostram os tipos escolhidos, na proporção das quantidades (`render/tray.ts`).
  - O tamanho escolhido muda a escala do desenho.
  - Produto criado pela loja, sem desenho escolhido nem modelo de origem, ganha o desenho pelo nome
    ("salgados", "docinhos", "pote"…).
  - Tudo é geometria própria; a internet serviu só de referência de aparência.
- **Limites desta versão:** os desenhos são ilustrativos e não usam fotos da loja. "Esculpido /
  Personalizado" e "Tema personalizado" não têm como ser desenhados. O bolo de número ou letra mostra o
  algarismo ou a inicial digitados apenas se houver pergunta de idade, número, inicial ou texto; sem ela,
  mostra "1" ou "A". Sem WebGL, fica o desenho plano do bolo confeitado.
