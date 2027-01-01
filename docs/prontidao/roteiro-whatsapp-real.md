# Roteiro com WhatsApp real (E-V2-14)

**Situação: BLOQUEADO_EXTERNO.** Não há número controlado, aparelho nem a autorização E-G1. Nada foi pareado e nenhuma
mensagem foi enviada. Os testes usam um WhatsApp simulado (`backend/internal/wasim` e o duplo dos testes Go), que não
prova entrega, formatação, navegador interno nem bloqueio de número.

## Antes de começar

- Autorização E-G1 por escrito, com quem executa e até quando.
- Número de loja **de teste** (chip próprio, não o de uma confeiteira) e dois aparelhos de cliente de pessoas da
  equipe, que consentiram. Um Android e um iPhone.
- Instância separada, com dados fictícios, HTTPS público e SMTP de teste. Nunca a instância com dados de clientes.
- Saber que a conexão não oficial pode ter o número suspenso.

## Casos

Para cada um: data, aparelho, versão do sistema e do WhatsApp, commit, resultado, captura sem número nem código.

| # | Passo | Esperado |
| --- | --- | --- |
| 1 | Parear o número da loja pelo painel; reiniciar o `worker` | conecta e continua conectado sem novo QR |
| 2 | Cliente escreve a palavra do menu; escreve outra frase | menu só para a palavra exata |
| 3 | Pedir o link; abrir no navegador interno do WhatsApp (Android e iOS) | montador abre, prévia aparece, sem rolagem lateral |
| 4 | Montar, escolher data, enviar; tocar duas vezes em "Enviar" | um pedido; confirmação chega ao cliente |
| 5 | Voltar ao WhatsApp no meio do montador e retornar | escolhas preservadas |
| 6 | Abrir o Instagram da loja pelo montador | abre fora, o pedido continua |
| 7 | Anexar foto de referência da galeria e da câmera | envia; falha de rede mostra como tentar de novo |
| 8 | Criar conta: pedir o código, digitar; confirmar pelo e-mail | código chega; conta criada; link confirma |
| 9 | Pedir 6 códigos seguidos | limite aplicado, sem nova mensagem |
| 10 | Encaminhar o link a outro aparelho | vê só os pedidos em andamento daquela loja, sem endereço |
| 11 | "Esqueci a senha" | só por e-mail; nada pelo WhatsApp |
| 12 | Loja desconectada; cliente escreve; reconectar | sem resposta em massa acumulada; estado visível no painel |
| 13 | Apagar o pareamento no aparelho | painel mostra desconectado |

O número da plataforma (troca de número e entrada pela vitrine por mensagem) está fora deste roteiro: o dono decidiu
não vincular o cliente a um número da plataforma.
