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
- **Limites desta versão:** os desenhos são ilustrativos. Eles mudam com as escolhas quando o produto é
  montado em passos (perguntas de massa ou cobertura); nos demais, o 3D é um exemplo fixo. Salgados,
  docinhos e caixa não mudam. Sem WebGL, o montador mostra o desenho plano do bolo confeitado.
  Publicar o catálogo continua necessário para o cliente ver as mudanças.
