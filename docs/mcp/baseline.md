# Situação antes do acesso por MCP

Data: 2027-01-01. Base: branch `feat/prontidao`, commit `88d63e5`.

- `make check` (gofmt, vet e testes com detector de corrida) passou antes de qualquer mudança, com Go 1.26.0.
- Não havia servidor MCP nem rota OAuth. A única credencial de máquina era a chave de importação (0037).
- Última migração: 068. Última decisão: 0065.
- Identidade: 0063. Planos: 0065. Processos: 0038.
- Fora do controle de versão e preservados: material de planejamento e documentos soltos do dono.

## Conflitos encontrados entre o material de planejamento e o repositório

| Assunto | Repositório | Resolução |
|---|---|---|
| Proteções de identidade previstas | identidade pela 0063 | decisão do dono; consumo de identidade de cliente desligado |
| Direitos por plano | sistema configurável (0065) | nenhum nome, preço ou limite em código |
| `signup` e endereços de loja | `mcp` e `oauth` podiam ser nomes de loja | reservados |
| Teste que proibia rotas `/mcp` e `/oauth` | `integrations_test.go` | passa a permitir só as desta decisão |
