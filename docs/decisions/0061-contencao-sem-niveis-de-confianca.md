# 0061 — Contenção e endurecimento da identidade do cliente, sem mudar quem acessa o quê

## Contexto

O adendo de prontidão (E-V2-02, 03 e 04) pedia níveis de confiança, fator forte contra o golpe do link e junção com
controle das duas contas. **O dono decidiu manter o comportamento atual e não implementar essas três mudanças.** Esta
decisão registra o que continua valendo, o que foi aceito e o que foi feito no restante (E-V2-05, 06 e 07).

## O que continua como na 0057 e na 0060

1. O código enviado pela loja identifica o cliente e vale onde já valia, inclusive para ver pedidos de outras lojas.
2. O código enviado pelo cliente, seguido de "SIM", continua sendo prova. Não há passkey nem senha adicional.
3. A junção de contas continua pedindo a prova do número novo e a confirmação explícita, sem exigir as duas contas e sem
   período de espera.

## Riscos abertos

| Risco | O que pode acontecer | O que existe hoje |
|---|---|---|
| A2, golpe do link com mensagem pronta | A vítima envia o código de outra pessoa e responde "SIM": quem armou entra na conta dela, passa a ver todas as lojas ou, na troca de número, absorve conta, pedidos e endereços | Aviso na resposta da plataforma, "SIM" do mesmo número, uso único, 10 minutos, limites, chaves de desligar, aviso por e-mail da troca |
| A3, loja lê o código que envia | Quem controla o WhatsApp de uma loja confirma uma sessão como o cliente, vê pedidos de outras lojas, cadastra senha ou exclui a conta | Código de uso único e com limite de tentativas; registro da confirmação; chave `space` |

Não há, com o comportamento mantido, controle técnico que feche A2 ou A3. O dono aceitou o A2 por ora. Para o **A3** ele
pediu solução, e um desenho (link valendo só para o próprio pedido; outros pedidos e lojas exigindo login) está em
confirmação com ele. **Nada desse desenho está implementado**; quando for decidido, terá registro próprio.

## O que foi feito

- **Limites duráveis** no banco (`rate_limit`, chave em HMAC), iguais entre instâncias e após reinício. Os números não
  mudaram. Se o banco não responde, a tentativa é recusada.
- **Trilha** das ações sensíveis (`security_event`): ação, resultado, conta e id da requisição, por 180 dias; sem
  código, telefone, nome ou e-mail. O programa só acrescenta e expurga; não lê nem altera.
- **Sessão só de link** (não confirmada) encerra apenas as outras de mesma natureza e as sessões daquela loja (B6).
- **Troca de número**: travas na mesma ordem de quem cria um link, com nova tentativa em impasse (B2); o contato muda
  só em pedidos em andamento, os encerrados guardam o da época; **permissões para presentear dadas à conta juntada
  deixam de ser transferidas** (altera a 0060); fica um registro mínimo da conta juntada (`account_tombstone`); os
  e-mails das contas envolvidas recebem um aviso sem número nem link.
- **Nono dígito**: só é retirado quando o dígito seguinte é de celular (B3).
- **Chaves de contenção** `space`, `platform_proof` e `number_change`, **ligadas por padrão**; qualquer valor diferente
  de vazio ou `on`, a chave da plataforma ou a falha ao lê-la desligam. Pedidos nas lojas e exclusão de conta continuam.

## Ameaças e controles

| Ameaça | Controle | Resíduo |
|---|---|---|
| Adivinhar senha ou código, inclusive em várias instâncias ou após reinício | limites duráveis, tentativas por código, vencimento | força bruta distribuída por muitos endereços; um terceiro pode esgotar o limite de um e-mail e atrasar o dono |
| Link de atendimento repassado | só vê a loja do link até confirmar; não encerra sessões fortes | quem tem o link e o código confirma (A3) |
| Golpe do "SIM" | ver A2 | **aberto** |
| Operador de loja como impostor | ver A3 | **aberto** |
| Dados de uma loja vistos por outra | RLS forçada, loja nunca escolhida pelo navegador | `guide_feedback` sem RLS (B4 da revisão) |
| Incidente em curso no acesso global | chaves por função, imediatas com `ferramentas switch` | desligar não desfaz o que já foi feito |
| Repúdio ou investigação | trilha sem dado pessoal | consulta à trilha só pelo administrador do banco |
| Vazamento por log ou trilha | nada de código ou contato | o esquema `wa` guarda número e nome sem prazo (M3) |

## Reversão

A migração 064 só acrescenta, para o programa anterior poder rodar sobre ela (não testado nesta rodada). Voltar ao programa anterior devolve os limites à
memória, retira as chaves novas e a trilha. Voltar uma troca de número já feita exige atuação manual.
