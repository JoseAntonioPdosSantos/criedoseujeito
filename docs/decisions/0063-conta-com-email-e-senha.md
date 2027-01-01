# 0063 — A conta do cliente é e-mail e senha; o link e o código da loja servem só para pedidos

Decisão do dono do produto. Substitui, no que for diferente, a 0057 (conta universal), a 0060 (confirmação de sessão por
link e prova pela plataforma fora da troca de número) e a 0061 (o desenho do A3 que estava em confirmação).

## Decisão

1. **Conta** = e-mail **e** senha. Nasce a partir do link ou código de uma loja, que mostram a posse do telefone (pede o
   código enviado ao número). Sem conta, o pedido continua ligado ao número e se pede normalmente.
2. **E-mail confirmado por link**: token aleatório, só o hash guardado, uso único, 48 horas, reenvio limitado. Confirma
   por um botão, não por abrir a página. Até confirmar, a pessoa continua pedindo, mas não vê pedidos de outras lojas,
   não exclui a conta e não troca de número. E-mail novo pede nova confirmação. Quem já tinha senha fica como não
   confirmado e recebe o link no próximo login.
3. **Esqueci a senha**: só pelo link enviado ao e-mail da conta (30 minutos, uso único, mesma resposta exista ou não a
   conta, limite durável). Trocar encerra todas as sessões, inclusive as das lojas, e vale como confirmação do e-mail.
   Código ou link de loja e o número da plataforma não criam nem trocam senha ou e-mail de conta que já tem senha.
4. **Link ou código sem login**: o pedido sendo feito e os pedidos em andamento daquela loja. "Em andamento" é enviado
   (aguardando a loja) ou confirmado até **7 dias depois da data**, para dar tempo de confirmar a entrega, avaliar ou
   reclamar. Sem endereço, sem histórico, sem outras lojas, sem @, perfil, privacidade, sessões ou exclusão. Vale
   também para sessões abertas antes desta decisão, inclusive as "confirmadas" por código.
5. **Logado com e-mail confirmado** vê tudo. Abrir um link de loja logado não rebaixa nem substitui a sessão. Se o link
   for de outro telefone, a conta continua como está, a página da loja mostra só os pedidos em andamento daquele link e
   diz por quê; nada é juntado.
6. **Pedidos e lojas se ligam à conta pelo número**, automaticamente, como antes. Não há vínculo loja a loja por login.
7. Logo depois da senha, o **@ é oferecido** (opcional), com até três sugestões livres tiradas do nome, e o aviso de que
   é permanente.
8. **Troca de número**: logado com senha e e-mail confirmado, mais a prova do número novo.

Nada aqui depende do número da plataforma. As rotas de confirmar sessão por mensagem ou por código de loja foram
retiradas; o que resta da prova por mensagem (entrada pela vitrine e troca de número) continua inerte sem pareamento.
A coluna `account_session.confirmed_at` deixou de conceder acesso.

## Risco aceito

Quem controla o WhatsApp de uma loja lê o código que ele envia e pode **criar a conta de um cliente antes dele**, com um
e-mail próprio: depois de confirmar, veria os pedidos que o número fez em outras lojas. O dono avaliou e **aceitou** este
risco. Conta que já tem senha não pode ser tomada assim.

## Riscos que continuam

| Risco | Situação |
|---|---|
| E-mail digitado errado na criação | quem recebe o link pode confirmar e redefinir a senha; o dono não tem como voltar sozinho |
| E-mail não confirmado ocupa o endereço | o dono do endereço recupera com "Esqueci a senha" e passa a entrar naquela conta |
| "E-mail já em uso" ao criar | revela que o endereço existe, só a quem tem sessão de link e código, com limite |
| Loja abre pedidos pelo código da vitrine | continua: a sessão criada serve só para pedidos daquela loja |
| Golpe do "SIM" (A2, 0061) | aberto, inerte sem número da plataforma pareado |
| Quem só tem pedidos, sem conta | não exclui dados sozinho; pede ao contato da Política de Privacidade ou à loja |
| Aparelho compartilhado com a conta aberta | quem usa o aparelho vê a conta até "Sair" (sessão de 14 dias) |

## Operação e reversão

O e-mail passa a ser necessário para a conta do cliente: `MC_SMTP_URL` e `MC_MAIL_FROM` (ou `MC_MAIL_DIR` em teste).
Sem eles a conta é criada mas não confirma, e "Esqueci a senha" responde `503`. A migração 067 só acrescenta. Voltar ao
programa anterior devolve o acesso antigo por link e código, e um e-mail trocado por ele continuaria marcado como confirmado.
