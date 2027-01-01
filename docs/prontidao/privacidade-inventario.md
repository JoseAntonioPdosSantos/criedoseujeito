# Inventário de privacidade (E-V2-08)

Levantado em 2027-01-01 no código e na configuração de exemplo. Não é parecer jurídico. Nenhum prazo, provedor ou
contato foi preenchido na Política de Privacidade sem evidência.

## Os quatro campos "a preencher"

| Campo | O que o código mostra | O que falta, e de quem |
|---|---|---|
| Prazo dos dados técnicos do WhatsApp (esquema `wa`) | Nenhum expurgo próprio. A biblioteca apaga só os seus buffers (7 e 14 dias) quando usados. `whatsmeow_contacts`, `lid_map`, `chat_settings`, `message_secrets`, `identity_keys`, `sessions` e `sender_keys` não têm data: um prazo por idade não se aplica a elas como estão. | Dono e jurídico decidirem o prazo e o critério. Simulação: `ferramentas wa-retention -days N` (nada é apagado). |
| Provedores e países | A configuração prevê SMTP (`MC_SMTP_URL`), consulta de CNPJ (`MC_CNPJ_PROVIDER`, SERPRO), WhatsApp oficial (`MC_WABA_*`), Turnstile da Cloudflare (`MC_TURNSTILE_*`) e o WhatsApp não oficial. O código não diz qual está contratado em produção, nem onde o servidor fica. | Dono informar hospedagem, provedores contratados e países. |
| Cópias de segurança | `infra/publicar.sh` guarda um só `pg_dump` por banco em `backup/`, com permissão restrita e **sem criptografia**: o da última publicação, mantido até a publicação seguinte (que o substitui depois de ficar pronta). Não há prazo em dias: sem nova publicação, a cópia permanece. Não vale para cópias feitas à mão nem para o volume antigo deixado por `infra/trocar-volume.sh`. | Dono e jurídico: cifragem, local e se cabe um prazo máximo. |
| Encarregado (nome e e-mail) | Nada no código. | Dono indicar. |

## Direitos

| Direito | Onde | Observação |
|---|---|---|
| Ver autorizações e o que há por categoria | `GET /api/v1/account/privacy` | Sessão com senha. Vale com as funções desligadas. |
| Cópia | `POST /api/v1/account/privacy/export` | Pede a senha de novo; 5 por hora; `no-store`; registrada. Lojas que a sessão não pode ver (contenção) ficam de fora e o arquivo diz `partial`. Não inclui foto, avaliações, reclamações, estado da conversa, registros técnicos e cópias de segurança. |
| Retirar consentimento | `DELETE /api/v1/account/privacy/consents/{purpose}` | Alergias são apagadas e permissões encerradas na hora. |
| Excluir a conta | como antes | Pedidos ficam com cada loja pelo prazo dela. |
| Apagar dados numa loja | pela loja, como antes | |

Por link (M1 da revisão), nada disso é oferecido: o link pode ter sido repassado. Quem só tem o link continua
dependendo da loja. Mudar isso é decisão do dono e depende do desenho de login em confirmação.

## Expurgos

- O expurgo de pedidos e links (`internal/retention`) já existia e não foi mudado: roda sozinho, deixa o pedido
  sem identificação e o link marcado como apagado.
- O esquema `wa` só tem simulação.
- Não há bloqueio por ordem legal (legal hold) em nenhum expurgo: depende de definição jurídica.

## Gates humanos

Texto dos consentimentos (`rascunho-1`), Política de Privacidade, prazos, base legal e encarregado continuam sem
revisão jurídica. Presentes e saúde continuam desligados.
