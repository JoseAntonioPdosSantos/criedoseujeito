# 0041 — Tela de acesso e recuperação de senha

## Contexto

A entrada do painel era um formulário simples dentro da moldura do painel, e quem esquecia a senha não tinha como voltar.
O protótipo de login aprovado define a nova tela.

## Decisão

- A entrada tem o endereço `/login` (com sessão, leva a `/painel`) e continua também em `/painel`, com o mesmo
  endpoint, cookie e limites. Sem sessão, a moldura do painel some e a
  tela ocupa tudo, com a identidade da plataforma (nunca a de uma loja).
- Cadastro, acesso e senha dividem uma folha (`institucional.css`) e a marca (`cs-monograma`). No acesso a montagem dura
  2,8 s e toca uma vez por sessão do navegador (chave `cs.marca.v1`, só a preferência visual). Não há botão para pausar ou
  repetir: monta e para. O cadastro mantém os 4,8 s
  e ganha o mesmo texto em duas frases.
- Recuperação: `POST /api/v1/shop/auth/recover` e `POST /api/v1/shop/auth/reset`; telas `/painel/recuperar` e
  `/painel/redefinir`.
  - A resposta é a mesma exista ou não a conta, e sai antes de procurar a conta.
  - A página de redefinição confere o link ao abrir (`POST /api/v1/shop/auth/reset/check`), sem gastá-lo; ausente,
    vencido, substituído ou usado mostram o mesmo "Link inválido". 60 conferências por IP a cada 15 min.
  - Aberto o link, o token sai do endereço e do histórico do navegador e fica só na entrada atual da aba
    (`history.state`), para que recarregar não descarte um link bom. Some ao salvar ou ao se mostrar inválido.
  - Token aleatório; o banco guarda só o hash. Vale 30 minutos, uma vez; um pedido novo encerra os anteriores.
  - O token vai depois do `#`, que o navegador não envia: não aparece em log de servidor nem em `Referer`.
  - O endereço do link vem de `MC_PUBLIC_URL`, nunca do cabeçalho `Host`.
  - Trocar a senha encerra todas as sessões da pessoa, em todas as lojas. Não há entrada automática.
  - Limites: 3 pedidos por e-mail a cada 15 min, 20 por endereço IP por hora; 20 trocas por IP a cada 15 min.
- Vale só para quem trabalha numa loja. Conta do cliente e administrador da plataforma ficam como estão.

Os estados das telas (pedido, confirmação, nova senha, link inválido, senha alterada) seguem o protótipo de
recuperação aprovado; evidências em `docs/design/recuperacao`.

## Configuração

O envio usa o mesmo de 0040: `MC_SMTP_URL` e `MC_MAIL_FROM` (ou `MC_MAIL_DIR` em testes). **Sem isso o pedido responde
"Não foi possível enviar o link" para qualquer endereço**, e o programa registra um aviso. Antes de ativar em um ambiente,
confira o envio com uma conta própria e que `MC_PUBLIC_URL` é o endereço HTTPS que as pessoas usam.

## Limites conhecidos

- A falha do servidor de e-mail depois da resposta não chega à tela (só ao log): avisar diria quem tem conta.
- O envio não tem fila nem nova tentativa; a pessoa pede de novo.
- Os contadores de limite ficam na memória do programa.

## Reverter

Voltar o código ao commit anterior. A migração 045 é aditiva (uma tabela e um `GRANT UPDATE (password_hash)`); pode ficar.
Para desfazer também o banco: `DROP TABLE password_reset; REVOKE UPDATE (password_hash) ON app_user FROM mc_app;`
e apagar a linha da 045 no registro de migrações. Senhas já trocadas continuam valendo.
