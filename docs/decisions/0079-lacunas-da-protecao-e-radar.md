# 0079 — Lacunas da proteção na cozinha e Radar Regulatório

Estado: implementado e desligado (`MC_FEATURE_PROTECT`, `MC_FEATURE_GUIDE`, `MC_FEATURE_GUIDE_MONITOR`). Estende
as decisões 0062 e 0069; não cria outro motor, outro CMS nem outro agendador. Gates G1 a G5 continuam abertos e nada
aqui é parecer jurídico ou sanitário.

## Proteção na cozinha

- Confirmar, entregar e revisar travam o pedido e a conta de quem declarou até o fim da transação: retirada de
  autorização ou nova declaração não entra entre o que se conferiu e o que se grava.
- A cozinha protegida diz quando é preciso reavaliar e sobre quais versões foi a revisão que vale (lista de
  alergênicos, cardápio, orientação aplicada). Continua sem nenhuma afirmação de ausência de risco.

## Radar

- **Fontes**: lista de fontes que se pretende acompanhar, cada uma com última tentativa e última leitura válida.
  Estar na lista não é estar coberta. Os endereços vieram do kit e **não foram conferidos** por ninguém.
- **Coleta**: só arquivos de teste. Continua sem leitor de rede; por isso não há nada que proteger contra SSRF além
  da lista de endereços aceitos no registro. Um leitor real depende de G5 e terá de trazer essa proteção.
- **Execução**: uma por vez em todos os programas (trava consultiva na conexão); leitura parcial ou falha é tentada
  de novo no mesmo dia, até três vezes.
- **"Agente de investigação"**: é uma tarefa do próprio sistema com regras fixas (`regmonitor.Investigate`). Não
  chama modelo nem serviço externo, não busca fonte primária e não conclui vigência, aplicabilidade ou obrigação.
  Compara versões por frases, aponta alergênicos e datas citados, tópicos que usam o mesmo endereço e perguntas
  abertas. Quem decide é uma pessoa com função de revisora.
- **Da observação à orientação**: proposta de mudança ligada a uma observação exige o dossiê daquela versão
  confirmado. Quem propôs ou aprovou não aplica. Se a fonte mudou, o que foi proposto sobre o texto antigo não é
  aprovado nem aplicado.
- O painel fica na curadoria do Guia, na administração da plataforma. Segue a função `guide`; a coleta, a
  `guide_monitor`.

## Para o dono e responsáveis decidirem

- A autorização para avisar a cozinha vale para qualquer loja em que a pessoa pedir (ou for presenteada). Se tiver de
  ser por loja, muda o modelo de consentimento (G2).
- Mudança de orientação tem uma revisão, a técnica. Exigir também a jurídica é decisão de curadoria (G5).
- Bloqueio do preparo: o sistema trava aceite e entrega; não há etapa de "início de preparo" no pedido (G4).
