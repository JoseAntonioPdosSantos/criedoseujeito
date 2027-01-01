# 0065 — Planos configuráveis pelo administrador: estrutura

Data: 2027-01-01. Estado: aceita. Só a estrutura: nenhum valor, limite ou nome de plano é decidido aqui.
Completa 0027, 0028, 0050, 0051 e 0055, sem substituí-las.

## Decisões

- **Plano é dado.** Nome, descrição, preço mensal e anual, vigência, limites, funções, ordem, destaque, arquivo e
  substituto são cadastrados em Admin → Planos. O programa não tem modelo, preço nem nome de plano; um plano novo parte
  de um em branco ou de uma cópia.
- **Capacidade** é o que o servidor aplica (`internal/plans/capabilities.go`): chave, dono, estado e teste. Só as
  validadas são escolhidas no formulário e mostradas à loja. As planejadas são listadas ao administrador como fora da
  oferta. Incluir uma capacidade nova exige o código que a aplica e o teste.
- **Função não citada numa versão não restringe.** Versões antigas não perdem nada quando uma capacidade passa a
  existir.
- **Janela de relatório** limita o período de uma consulta, não o histórico guardado.
- **Segurança, privacidade, isolamento e alergênicos** não são capacidades de plano.
- **Sugestões** chegam como rascunho: não publicadas, não atribuídas, sem tocar nos planos existentes.
- **Histórico**: toda mudança de configuração grava quem, quando, o antes, o depois, quantas lojas estão no plano e
  quantos contratos em vigor mudaram.
- **Preço de fundador** é configuração, desligada. Quando ligada, vale para o ciclo mensal e para quem nunca pagou; a
  vaga é gravada (`founder_seat`) e a volta ao preço de tabela é programada e aceita junto com a contratação. Pedir o
  cancelamento e desistir não apaga essa volta; outro plano em vigor encerra o benefício, e a vaga não volta.
- **Extras** (usuário e conexão adicionais) e o custo do provedor são registrados; não há cobrança nem oferta deles.
- **Conta por loja**: só premissas declaradas pelo administrador. Premissa ausente deixa o resultado vazio.
- **Relatório da loja** (`/painel/relatorio`): pedidos fechados pela montagem, tempo estimado a partir do que a dona
  declara, margem por produto com cobertura e exclusões, e agenda. Número que não se sustenta não é mostrado, e o de
  custo leva a ressalva de revisão.
- **Recusa por lotação** é contada sem dado pessoal (`capacity_refusal`: referência opaca e dia).

## Conflito com o brief

O brief pede cancelamento e downgrade sem destruição. A 0055 já cumpre isso e vai além: o pedido de um plano menor feito
pela loja só é aceito quando ela cabe nele. Vale a 0055.
