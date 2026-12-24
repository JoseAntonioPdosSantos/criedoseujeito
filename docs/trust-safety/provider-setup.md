# Integrações externas

Todas opcionais. **Nenhuma foi validada contra o provedor real** nesta entrega: há adaptador real, teste de contrato com
servidor de imitação e, só em teste e desenvolvimento, substitutos locais.

As variáveis vão no `instance.env` da instância (ver `infra/compose.sh`). Segredos nunca entram no repositório.

## E-mail (SMTP)

`MC_SMTP_URL`, `MC_MAIL_FROM`. Usado no cadastro (se `MC_SIGNUP_CONFIRM_EMAIL=on`), na senha e nas confirmações de
contato dos clientes. **Sem isso e sem WhatsApp, ninguém confirma contato: não há avaliação externa nem entrega com
evidência.** Teste local: `MC_MAIL_DIR`.

## CNPJ

| `MC_CNPJ_PROVIDER` | Precisa | Observação |
|---|---|---|
| (vazio) | — | PJ publica só após análise |
| `brasilapi` | — | Serviço comunitário de terceiros, **não é consulta oficial**; a tela mostra a fonte |
| `serpro` | `MC_CNPJ_URL`, `MC_SERPRO_KEY`, `MC_SERPRO_SECRET` | Oficial e pago; confirme a URL e o contrato contratados |

Validar: cadastrar uma PJ com um CNPJ seu e comparar razão social, situação e CNAE com o comprovante da Receita.

## Celular (WhatsApp Cloud API oficial)

`MC_WABA_PHONE_ID`, `MC_WABA_TOKEN`, `MC_WABA_TEMPLATE` (modelo de autenticação aprovado, `pt_BR`, com botão de copiar
código). Sem SMS. Teste local: `MC_SMS_DIR`. Validar com o seu próprio número. Enquanto não houver canal, o celular não
é exigido para publicar (a menos que `MC_REQUIRE_PHONE=on`, que então impede publicar).

## Turnstile

`MC_TURNSTILE_SITE_KEY`, `MC_TURNSTILE_SECRET`, com `MC_PUBLIC_URL` no domínio cadastrado. O servidor confere token,
domínio e ação. Sem as chaves, valem só os limites de tentativas.

## Chaves de comportamento

| Variável | Padrão | Efeito |
|---|---|---|
| `MC_PUBLICATION_GATE` | ligada | `off` volta a publicar ao cadastrar |
| `MC_REQUIRE_PHONE` | — | `on` exige celular mesmo sem canal |
| `MC_TRUST_MODE` | sombra | `review` manda publicação de risco alto para análise |
