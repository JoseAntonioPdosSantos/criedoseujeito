# Contratos das integrações que ainda não existem (E-V2-19)

Nenhuma fila de eventos, integração de suprimentos, cotação (RFQ) ou módulo econômico novo foi construído. O acesso
MCP da loja existe somente para leitura e desligado (decisão 0066, `docs/mcp/`). Este é o contrato que qualquer um deles terá de cumprir; os testes citados valem hoje.

## Comum a todos

- Desligado por padrão, por variável própria, e com chave de desligamento imediato no banco.
- Credencial própria, de uma loja só, com escopo, validade e revogação. A loja vem da credencial, nunca do pedido.
- Nenhum dado de cliente (nome, telefone, e-mail, endereço, alergia) sai; nenhum custo de uma loja sai para outra.
- Escrita é idempotente, vai para rascunho e é auditada. Publicar, aceitar pedido, gastar ou enviar mensagem
  continua sendo de uma pessoa.

| Integração | Estado | O que vale hoje |
|---|---|---|
| MCP da loja | leitura, desligado | Decisão 0066; sem escrita. A chave de importação (0037) segue só nas rotas `/api/v1/import`. |
| MCP do cliente final | não existe | Nada. |
| Eventos para fora | não existe | Nenhuma rota de evento ou webhook. |
| Suprimentos e fornecedores | não existe | O insumo tem só o campo de origem. Lote, fornecedor e contato cruzado não são modelados: quando forem, mudança neles tem de reter presente confirmado, como mudança de insumo retém hoje. |
| Cotação (RFQ) e marketplace reverso | não existe | Nada. |
| Economia / CMV | fora desta rodada | Custos separados por loja (RLS), sem coluna de dado de cliente. |

## Evidência

`backend/internal/httpapi/integrations_test.go` (só as rotas da 0066; a chave de máquina não alcança rota privada;
custos sem dado pessoal) e `backend/internal/httpapi/import_test.go` (escopo, validade e revogação da chave).
