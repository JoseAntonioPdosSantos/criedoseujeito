# 0020 — Conta pessoal do cliente

Status: proposta, em teste na branch `feature/conta-do-cliente`.

## Contexto

Cada loja gerava um link por (loja, telefone). O cliente que pedia em duas lojas tinha dois links soltos, sem foto, sem nome próprio e sem como voltar se perdesse o link.

## Decisão

- Existe uma **conta global do cliente**, identificada pelo telefone (E.164, com as variantes do nono dígito). Tabelas `customer_account`, `account_shop` e `account_session` (globais, sem RLS, como `customer_session`).
- O **link que o sistema envia no WhatsApp** (`Ensure(..., verified=true)`) cria/usa a conta, abre a loja pedida e inicia a sessão da conta (cookie `__Host-mc_account`, 24 h). Só esse link prova que o telefone é de quem o recebeu.
- Um **link feito pela equipe da loja** (telefone digitado no painel) ou de prévia é `phone_verified=false`: abre a loja, **nunca** a conta. Senão uma loja poderia digitar o telefone de outra pessoa e entrar na conta dela.
- Trocar o tipo troca o token: se o dono do número escreve depois, o token que a equipe viu morre; se a equipe pede um link para número já verificado, não recebe o token verificado.
- Abrir o endereço da loja sem link exige **e-mail e senha** (cadastrados pelo cliente, opcionais). Sessão por senha dura 14 dias e exige a senha atual para trocar credenciais ou excluir. Um link pode ser encaminhado: a sessão aberta por link (24 h) só cadastra ou troca e-mail e senha, ou exclui a conta, com um **código enviado ao WhatsApp do número da conta**, pelo WhatsApp de uma das lojas dela. É também a recuperação de senha. Sem nenhuma loja conectada, isso fica indisponível até uma voltar. Trocar credenciais encerra as outras sessões.
- Login: limite por IP e por e-mail, hash de engodo contra enumeração, mensagem única para erro. O e-mail em uso por outra conta responde com texto neutro.
- A conta abre uma loja só se houver link dela, não revogado nem apagado (link expirado por inatividade é reaberto). O tenant vem sempre do servidor.
- A foto é recebida como bytes, decodificada, recortada quadrada, reduzida a 256 px e regravada em JPEG.
- Apagar a conta remove foto, credenciais e vínculos; os pedidos ficam com cada loja. Apagar o cliente numa loja (retenção) desvincula a loja da conta.

## Consequências e limites

- Dados pessoais globais (telefone, nome, e-mail, hash, foto) rompem a regra anterior de que tabelas globais não guardam dado de cliente. Precisa constar na política de privacidade.
- **Número reatribuído**: quem herda um telefone herda a conta (se não houver senha). Mitigação futura: expirar contas sem uso ou confirmar por novo código.
- Não há envio de e-mail: a recuperação é só pelo WhatsApp.
- Links anteriores à migração 018 ficam não verificados; viram verificados (com novo token) na próxima vez que a pessoa pedir pelo WhatsApp.
