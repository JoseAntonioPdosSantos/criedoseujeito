# 0018 — Estúdio de prévia no painel e novo desenho da página do cliente

- **Data:** 2026-12-14
- **Contexto:** "Ver como cliente" usava uma moldura de celular no meio de uma página estreita, com a maior
  parte da tela vazia, e não mostrava tablet nem computador. Havia um novo desenho
  aprovado para a página do cliente.
- **Decisão — painel:**
  - A rota usa toda a área útil: cabeçalho e ferramentas compactos, e a prévia no restante. O menu lateral
    pode ser recolhido.
  - A prévia continua sendo a própria página do cliente em um `iframe` do mesmo endereço, com a mesma CSP.
    Cada aparelho é a largura real do `iframe` (390×844, 768×1024, 1440×900 ou a que a loja informar); a
    escala só encaixa a tela no espaço. No computador a janela simulada cresce até ocupar a área.
  - A largura da área de trabalho, não a do monitor, decide: a partir de 1200px dá para comparar computador e
    celular lado a lado; abaixo de 900px as ferramentas secundárias ficam em "Ajustes".
  - Trocar de aparelho não recarrega a página, então as escolhas continuam. A segunda tela da comparação
    abre depois da primeira, na mesma visita, e parte do que já foi escolhido; depois cada uma segue sozinha.
  - Modo, proporção e menu recolhido ficam no navegador. Zoom e tamanhos informados não são guardados.
- **Decisão — página do cliente:**
  - Cartão único para o desenho, com as vistas sobre ele; saudação, aviso de prévia, rodapé com valor
    estimado e avanço em destaque. Só os tokens de cor existentes, então a identidade de cada empresa vale.
  - As categorias de uma etapa com mais de uma pergunta levam até cada pergunta e marcam onde a pessoa está.
    Todas as perguntas continuam na página: nada obrigatório fica escondido atrás de uma aba.
  - Duas colunas a partir de 900px, inclusive nos produtos de uma tela só.
  - Favoritos, sacola, "dicas" e "mais vendidos" da imagem de referência não existem no produto e não foram
    criados.
- **Limites desta versão:** a prévia roda em um navegador de computador, então toque, teclado virtual e áreas
  seguras de um aparelho real só aparecem abrindo o link no próprio celular. As duas telas da comparação não
  se sincronizam em tempo real.

## Envio simulado pela prévia (2026-12-14)

Na prévia, "Enviar pedido" e a reserva de pronta entrega seguem até o fim: o servidor aplica as mesmas
regras de um pedido real, sobre o rascunho, e desfaz a transação. A resposta traz o número "PRÉVIA", a
marca `simulated` e a mensagem que o cliente receberia. Não há pedido, vaga ocupada, estoque reservado
nem mensagem enviada. Fotos de referência continuam recusadas, porque seriam gravadas em disco.
Isto substitui, para pedido e reserva, a recusa descrita na ADR 0017.
