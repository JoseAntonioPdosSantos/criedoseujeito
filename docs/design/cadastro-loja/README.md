# Cadastro de loja: entrega e conferência

Capturas do teste `e2e/specs/store-signup.spec.mjs` (Chrome, dados fictícios, domínio de
teste `criedoseujeito.example`). Decisão: `docs/decisions/0053-endereco-publico-no-cadastro.md`.

## Capturas

| Estado | Arquivo |
|---|---|
| Etapa 1, computador e celular | `01`, `02` |
| Pessoa física e jurídica selecionadas | `03`, `04` |
| Endereço disponível; em uso com sugestão; sugestão aceita | `05`, `06`, `07` |
| Verificando; falha de comunicação | `08`, `09` |
| Etapa 2, computador e celular | `10`, `11` |
| Voltar; etapa concluída; retorno | `12`, `13`, `14` |
| Loja criada (ambiente de teste) | `15` |

## Conferência por requisito

`S` = `e2e/specs/store-signup.spec.mjs`; `G` = `backend/internal/httpapi/signup_address_test.go`.

| Item | Situação | Onde | Teste | Observação |
|---|---|---|---|---|
| §5 textos e textos removidos | ok | `cadastro.html` | S "header and names" | |
| §6 sem frase do cartão | ok | `cadastro.html` | S "header and names" | regras de cobrança intactas |
| §7 indicador de etapas | ok | `cadastro.{html,js}`, `institucional.css` | S "back and forth" | |
| §8 cartões PF/PJ | ok | idem | S "header and names", larguras | rádios nativos |
| §9 bloco do endereço | ok | idem | S "address follows", larguras | |
| §10 domínio | ok | `comum/domain.go` | `domain_test.go` | `MC_SHOP_DOMAIN` |
| §11 regras do endereço | ok | `tenant/signup.go` | `chosen_slug_test.go` | endereços existentes não mudam |
| §12 disponibilidade | ok | `cadastro.js`, `publication.go` | S (debounce, resposta atrasada, falha, sugestão, corrida), G | limite de 600 consultas por hora por IP, sem teste próprio |
| §13 Continuar | ok | `cadastro.{html,js}` | S | |
| §14 etapa 2 preservada | ok | `cadastro.html` | `signup.spec`, `primeiros-passos.spec` | |
| §15–17 voltar e preservação | ok | `cadastro.js` | S "back and forth" | sem POST ao voltar; senha fora de armazenamento e URL |
| §18 transição e foco | ok | `cadastro.js`, CSS | S "less movement" | |
| §19 um botão principal | ok | `cadastro.html` | S | envio duplicado já era bloqueado |
| §21 larguras 320–1920 | ok | CSS | S, `mobile-audit` | teclado virtual não testado em aparelho |
| §22 acessibilidade | parcial | | axe (WCAG A/AA) e teclado em S | sem leitor de tela real |
| §23 PF, PJ | ok | | S, `confianca.spec` | |
| §23 MEI | parcial | | | segue o caminho de PJ; o simulador de CNPJ não tem uma empresa MEI |
| Confirmação de e-mail | ok | `signup.go` | G, `signup_test.go` | só na API: no ambiente de teste do navegador está desligada |
| Plano padrão fechado | ok | `painel/signup.go`, `org.go`, `admin.go` | G (cadastro) | loja adicional e administração sem teste próprio |

## Decisões e limitações

- "Cadastro com CPF" é o texto pedido, mas o cadastro não pede CPF: ele é pedido na publicação.
- A conferência em navegador foi automatizada, no Chrome. Não houve teste em celular físico.
- Sem `MC_SHOP_DOMAIN` e com endereço provisório, a tela mostra só `/nome-da-loja`.
