# Contratos e assinaturas: validação (30/12/2026)

Ambiente: máquina de desenvolvimento, PostgreSQL 17 em Docker, dados fictícios, Google Chrome via Playwright.
Nada foi executado em produção; nenhuma cobrança real. **A especificação não está atendida por inteiro**: ver
"Não implementado".

## Comandos

| Comando | O que cobre |
|---|---|
| `make check` | formatação, vet, testes com detector de corrida (inclui `contracts_test.go`, `legacy_test.go`) |
| `sh e2e/run.sh` | navegador, suíte completa (inclui `contratos.spec.mjs`) |
| `ferramentas contracts` / `-apply` | dry-run e abertura dos contratos |

## Resultado

- `make check`: passou.
- Navegador, suíte completa sobre o código final: 185 passaram, 1 ignorado.
- Em uma das três execuções completas, dois testes de telas não alteradas (`agenda` e `editor`) falharam; passaram
  isolados, depois dos testes de contratos e na execução seguinte. São falhas intermitentes.
- CI do repositório: não verificada.

## Migração

Banco temporário com o esquema da `main`, três lojas criadas pelo programa antigo (uma com preço 17,90 pago), depois
migrado. O dry-run listou 3 lojas e gravou 0 contratos; `-apply` abriu 3; repetir abriu 0. Plano, preço, situação,
vencimento e limites ficaram iguais antes e depois; 0 aceites e 0 cobranças criados.

## Matriz

"Testado" = há teste automático que verifica o comportamento. "Parcial" = só parte dele.

| Item | Situação | Observação |
|---|---|---|
| CAT-01, 02, 03, 05, 06 | Testado | |
| CAT-04 | Parcial | arquivamento por plano; não há arquivar versão ou oferta isolada |
| CT-01 a 07 | Testado | CT-05 com a mesma pessoa em duas lojas |
| RN-01 a 08, 10, 11 | Testado | relógio de teste passado à rotina; RN-11 com três execuções concorrentes |
| RN-09 | Parcial | pioneira e protegida; "política individual" só como mudança já existente |
| RN-12 | Testado | datas em teste de unidade e uma renovação após upgrade |
| BEN-01 | Parcial | benefício sem prazo; com prazo não tem teste |
| BEN-02 | Testado | |
| SUB-01 a 09 | Testado | SUB-09 no mesmo vencimento, sem concorrência real; SUB-08 ajusta as datas da fixture |
| SUB-10 | Parcial | lista de encomendas acessível durante restrição; sem encomenda em andamento criada |
| FIN-01 a 09, 11 | Testado | FIN-08 e 09 no webhook de sandbox |
| FIN-10 | Parcial | não existe chamada a provedor; só a repetição de eventos |
| ACE-01 a 04 | Testado | |
| MIG-01, 02, 04 | Testado | |
| MIG-03 | Parcial | repetição testada; falha no meio não simulada |
| SEC-01, 02 | Testado | |
| SEC-03 | Não testado | concorrência nos limites de produtos e usuários |
| UI-01 | Parcial | publicar e preços; arquivar e substituto não são clicados no navegador |
| UI-02 | Parcial | simular e programar; desmarcar exceções não é clicado |
| UI-03 | Testado | |
| UI-04 | Parcial | aceite, contratação, cancelamento, desistência e recusa; troca entre planos pagos só no servidor |
| UI-05 | Parcial | testado no servidor; a troca de loja não é clicada nesta página |
| UI-06 | Parcial | erro do aceite e listas vazias; carregamento e falha de rede não |
| UI-07 | Testado | 1440, 1024, 768, 390 e 320 px sem rolagem lateral |
| UI-08 | Parcial | axe sem violações sérias; sem roteiro de teclado próprio para as telas novas |
| REG-01 a 05 | Testado | pela suíte completa existente |

## Não implementado

- Políticas de renovação permanentes por plano ou grupo, com precedência: há só mudanças programadas por escopo.
- Benefício do tipo desconto; campanhas e elegibilidade de ofertas.
- A dona escolher quais produtos ficam ativos no downgrade; suspensão de usuários excedentes; limite de categorias.
- Telas próprias de auditoria, faturamento e inadimplência (há histórico e cobranças por contrato, filtros e
  indicadores).
- Exportar ou baixar o registro contratual.
- Aviso de regularização; tela de comparação de versões.
- Provedor de pagamento, anual parcelado, reembolso.
- Recursos que já eram só marcação nos planos: identidade visual, relatórios, permissões, exportação,
  automações e suporte.
- Reajuste em lote processa até 1.000 contratos em uma requisição, um a um.

## Decisões pendentes antes de produção

1. Matriz de recursos e limites de Essential, Pro e Business.
2. Texto jurídico do aceite (o atual é **minuta**, `legal_reviewed = false`) e textos dos avisos.
3. Política de inadimplência: 7 dias de tolerância e 30 para encerrar são só valores iniciais.
4. Regra dos produtos excedentes (hoje: desativa os últimos da ordem, desligado).
5. Proteção de preço dos contratos migrados (hoje: 12 meses a partir da migração para mensais).
6. Várias lojas por contratante e transferência de titularidade.
7. Provedor de pagamento real, parcelamento e reembolso.
