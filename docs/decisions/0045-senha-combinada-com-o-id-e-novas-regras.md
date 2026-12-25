# 0045 — Senha combinada com o id do usuário e novas regras

Data: 2026-12-24. Situação: aceita. Substitui a regra de 10 caracteres.

## Regras da senha

Mínimo de 6 caracteres, com letra, número e caractere especial. São recusadas sequências de três (123, cba), três
repetidos (aaa), quatro teclas vizinhas (qwer) e as senhas comuns. Valem onde uma senha é criada: cadastro,
redefinição, convite, conta do cliente e linha de comando. Quem já tem senha continua entrando.

## Hash

`argon2id(HMAC-SHA256(id do usuário, senha), sal aleatório)`, marcado como `argon2id-uid`.

O dado escolhido foi o **id da conta**: toda conta tem, nunca muda e existe para equipe, clientes e administradores.
CPF e CNPJ foram descartados: podem ser corrigidos (a senha deixaria de abrir), muitos usuários não os informam e o
CPF é guardado cifrado. E-mail e celular mudam.

O que isso protege: um hash copiado para outra conta não a abre. O que não protege: quem obtém o banco obtém também o
id, então a força contra adivinhação continua vindo do argon2id e da própria senha. Um segredo do servidor somado ao
cálculo ("pepper") protege contra o vazamento só do banco: foi adotado em seguida, na decisão 0046.

## Consequências

- Hashes antigos são convertidos no primeiro acesso bem-sucedido.
- **Voltar a uma versão anterior** impede a entrada de quem já teve o hash convertido ou criado depois: essas pessoas
  precisariam redefinir a senha.
- O mínimo de 6 é menor que o anterior e que a recomendação do NIST (SP 800-63B), de ao menos 8. O limite de
  tentativas de entrada continua valendo.
