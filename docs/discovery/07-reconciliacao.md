# Reconciliação

> **Parcialmente superado** por `12-decisoes-do-cliente.md`, que prevalece.

Premissas de trabalho que prevalecem sobre divergências em 01–06. São propostas até o usuário aprovar.

| # | Tema | Decisão de trabalho |
|---|------|---------------------|
| R1 | Entrada do cliente | Só por link gerado pela loja. Perfil público leva ao WhatsApp. Campo `origem` preparado para entrada espontânea. |
| R2 | Verificação | OTP por SMS no envio final, atrás de interface trocável, com tetos. Fallback manual: o cliente envia um código via wa.me à loja, que confirma (auditado). |
| R3 | Estados e agenda | Rascunho não reserva. Envio com telefone verificado cria pré-reserva atômica com expiração; confirmação converte em reserva. No fallback manual, só ocupa agenda após a verificação. |
| R4 | Capacidade | Pontos de produção por dia; antecedência = a maior entre loja, tamanho e opções. |
| R5 | Preço | Conforme 03: PER_KG, FIXED, PER_UNIT, DELIVERY_ZONE, ON_REQUEST; centavos/gramas; tabela publicada imutável; snapshot em revisões; faixa/piso/teto aceitos; excedente exige novo aceite. |
| R6 | Contraproposta | Confeiteira pode propor alteração (itens, data, valor); vale após aceite do cliente. |
| R7 | Alergias | Alergênicos declarados pela loja sempre visíveis. Campo do cliente: opcional, tabela separada e eliminável, fora do snapshot e dos logs, DESLIGADO até revisão jurídica. |
| R8 | Catálogo | Um bolo por pedido, um andar (modelo preparado), uma massa, até 2 recheios, redondo e quadrado. Sem upload de foto pelo cliente no MVP. |
| R9 | Comercial | Assinatura cobrada fora da plataforma; sinal é só anotação. |
| R10 | Prévia | Precisa de visão de fatia/corte para massa e recheio aparecerem. Renderer usa chaves visuais versionadas da plataforma. |
| R11 | Design x escopo | 04 cita coração e até 3 andares: ficam pós-MVP; vale R8. |
| R12 | Estados do pedido | Valem os nomes da máquina de estados de 01 §5; os de 04 são provisórios. |
| R13 | Formato do link | `/{slug}/a#{token}` (05); substitui `/a/{token}` de 01. |
| R14 | Peso cobrado | É o peso declarado no Tamanho; não há kg livre. `requestedWeightG` de 03 é derivado no servidor. |
| R15 | Envio após verificação manual | O servidor envia, a partir da intenção já aceita, revalidando preço e agenda. |
| R16 | Prévia de preço | Aceita configuração incompleta (parcial, marcada como tal); envio exige completa. |

## Pós-revisão cruzada (11): propostas para os bloqueadores e AR-02..05

08, 09 e 10 foram escritos antes destas decisões; aqui prevalece.

| # | Origem | Decisão de trabalho |
|---|--------|---------------------|
| R17 | B1 | `link_ttl_days` vale para montar. Após o envio, o acesso vale até a data do evento + N dias, recalculado a cada troca de data. |
| R18 | B2 | A loja gera um novo link de acompanhamento para o mesmo atendimento (substitui o anterior, exige telefone verificado). E-mail não leva token. |
| R19 | B3 | Etapa "contato e entrega" na revisão; dados no corpo do envio, nunca no aparelho nem na sessão sem verificação. |
| R20 | B4 | Perfil da loja ganha WhatsApp, capa, cor, texto, cidade e galeria; WhatsApp é exigido para publicar. |
| R21 | B5 | Verificação (C1) é atributo da sessão; a intenção de envio guarda a referência da sessão que gerou o código. |
| R22 | B6 | Suspensão por cobrança: bloqueia links e envios novos; pedidos existentes seguem normalmente. Por abuso: bloqueia tudo. Encerrar só sem pedido aberto, ou cancelando com aviso. |
| R23 | AR-02..05 | Base por tamanho aceita PER_KG ou FIXED; um peso declarado por tamanho e faixa derivada da tolerância; sem acesso de suporte a dados da loja; papel Produção modelado, não exposto. |
