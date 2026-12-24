# Relatório de validação

Data: 24/12/2026. Ambiente: Linux, PostgreSQL em Docker, Google Chrome 159, dados fictícios, sem produção.

## Antes da mudança (main 913f73b)

Suíte de navegador: 145 passaram, 1 pulado. Testes Go passando.

## Resultado final

| Verificação | Comando | Resultado |
|---|---|---|
| Formatação, `vet`, testes com detector de corrida | `make check` | passou |
| Testes Go | `GOFLAGS=-v make test` | 315 passaram, 0 falharam, 0 pulados, 30 pacotes |
| Tipos do app do cliente | `bun --bun x tsc --noEmit` | sem erros |
| Navegador | `make e2e` | 148 passaram, 1 pulado, 0 falharam (commit 4cfbb5d) |
| Migração sobre base antiga | `db` `ShopsFromBeforeStayPublished` | passou |
| Volume | 3000 avaliações na lista pública | cerca de 10 ms, uma página |

## Telas e tamanhos

`e2e/specs/confianca.spec.mjs` confere falta de rolagem lateral em 1440×900, 1280×800, 768×1024, 390×844 e 360×800, além
de erros de página e respostas 5xx. Só o Chrome foi testado. As imagens (antes e depois) foram revisadas e ficam fora
do repositório, na pasta local de trabalho.

## Defeitos achados e corrigidos na própria validação

Cliente perdia o acesso aos pedidos com a loja fora do ar; `compose` não passava o SMTP às áreas do cliente; formulário
de avaliação dizia que o nome era opcional; central mostrava avaliação “undefined”; rolagem lateral nos pedidos em
360 px; `#avaliar` reabria o diálogo ao recarregar; selo verde e texto “pode receber pedidos” em loja fora do ar; preço
quebrado em duas linhas; cartões de tipo de vendedor desalinhados; dois testes antigos quebrados pela mudança.

## O que não foi validado

- CNPJ (Serpro ou BrasilAPI), WhatsApp oficial, Turnstile e SMTP reais: só imitações locais e testes de contrato.
- Confirmação de e-mail no cadastro: desligada por decisão do responsável.
- Outros navegadores, leitor de tela e carga na central.
- Revisão jurídica de Termos, Privacidade e identificação do fornecedor.
- O CI do repositório é conferido no pull request.
