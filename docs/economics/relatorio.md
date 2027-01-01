# Custos: o que mudou

Dados sintéticos em todos os exemplos.

## Os sete defeitos da auditoria

| Item | Antes | Depois | Prova |
| --- | --- | --- | --- |
| REG-01 cento | 100 peças a R$ 0,50 mais uma caixa de R$ 2,00 saíam R$ 5.200,00 | R$ 52,00 (50 peças R$ 27,00; 150 R$ 79,00; 200 R$ 104,00) | `costconfig/reg_test.go` |
| REG-02 tamanho | torta de 1 kg e de 2 kg "completas" com o mesmo custo | incompletas até a loja dizer como base e caixa incidem; a parte por peso dobra | `costconfig/reg_test.go` |
| REG-03 valor combinado | a confirmação só recebia "combinado: sim" e o valor se perdia | combinado R$ 180,00, custo R$ 70,00: sobram R$ 110,00 (61,11%); o pedido não é reescrito | `httpapi/costs_reg_test.go` |
| REG-04 base e embalagem | produto sem base nem caixa saía "completo" | pendente até haver ficha ou declaração | `costconfig/reg_test.go` |
| REG-05 nulo | produto sem custo aparecia com contribuição 0 | nulo, no fim da lista, com cobertura dizendo o universo | `httpapi/costs_reg_test.go` |
| REG-06 receita | visão geral somava entrega; fechamento não; "este mês" parava hoje | uma leitura só; entrega à parte; mês inteiro com o que falta entregar | `httpapi/costs_reg_test.go` |
| REG-07 perda | rendimento e correção podiam contar a mesma perda sem aviso | exige a etapa; 90% no preparo e 80% no acabamento dão 72%; o legado é sinalizado | `costing/loss_test.go` |

Os testes de REG-01, REG-02 e REG-04 foram escritos e vistos falhar antes da correção. Os de REG-03, REG-05, REG-06 e
REG-07 foram escritos depois e não foram executados contra o código antigo.

Capturas antes (`db73d1c`) e depois, em computador e celular, em `capturas/`. A tela de precificação mostra o cento:
R$ 5.200,00 antes, R$ 52,00 depois.

Os relatórios que dependiam do custo errado (relatório de 30 dias, MCP de margem e financeiro, previsão de insumos)
leem agora o cálculo corrigido. A ressalva genérica de erro saiu; registros antigos errados continuam excluídos.

## Números conferidos

- Contribuição como meta: custo 70,00, taxas 5%, meta 30% dá 107,70.
- Venda de 120,00 com custo 42,00: CMV 35%, contribuição 72,00 (60%), resultado 57,00 (47,5%) com rateio de 15,00.
- Fechamento: 6.800 + 5.400 − 5.960 = 6.240; sobre 16.212 são 38,49%; teórico 5.972 (36,84%); desvio 268 (1,65 p.p.).
- Rateio: 1.500 / 100 = 15,00; 1.500 / 50 = 30,00; sem volume não há rateio. Equilíbrio: 1.500 / 72 = 21 unidades.
- Orçamento: 5.000 − 3.100 − 250 = 1.650 (33%).

## O que o dono precisa decidir

1. Registrar dinheiro recebido (hoje nulo em toda parte).
2. Mão de obra e energia: entrar como insumo de tempo na ficha, no plano de despesas ou ficar fora.
3. Confirmar que embalagem e base passam a exigir declaração para o custo sair completo.
4. Confirmar que confirmar pedido "a calcular" passa a exigir o valor.
5. Base do período: data de entrega (adotada).
6. Tela para os ajustes de pedidos confirmados.

## O que não foi feito

- Tela de ajustes (só API). Registro de recebimento. Correção dos registros antigos errados (ficam "não conciliados").
- Eventos de custo, frete e cotação futura no Supply, ligação automática com o Protect, simulação própria para
  orçamentos e festas, mapa das capacidades do MCP, ensaio de retorno, teste de carga.
- Custo de pronta entrega continua sem ficha.
- Aparelho real, Safari, leitor de tela, loja piloto e CI remoto não foram testados.

## Resultados

| Comando | Resultado |
| --- | --- |
| `make web` | saiu com 0 |
| `set -a; . ./.env; set +a; make check` | saiu com 0, 50 pacotes, com `-race` |
| `sh e2e/run.sh` (completa) | 258 passaram, 1 pulado, nenhuma falha (15,1 min) |

Não publicado em nenhum ambiente, sem push e sem merge.
