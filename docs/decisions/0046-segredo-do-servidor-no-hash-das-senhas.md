# 0046 — Segredo do servidor no hash das senhas (pepper)

Data: 2026-12-24. Situação: aceita. Completa a decisão 0045.

## Decisão

`argon2id(HMAC-SHA256(MC_PASSWORD_PEPPER, id da conta + 0x00 + senha), sal aleatório)`, marcado como `argon2id-pep`.

O segredo fica no ambiente do servidor, nunca no banco. Quem obtém só o banco (uma cópia de segurança, uma falha de
consulta) não consegue testar senhas contra os hashes. Quem toma o servidor inteiro tem os dois, e aí a proteção
volta a ser a do argon2id e da própria senha.

Os programas das áreas e os comandos `create-shop` e `create-admin` não funcionam sem ele (ao menos 32 caracteres).
`infra/gen-env.sh` cria um no `.env` quando falta, sem trocar o que existe.

## Consequências

- Hashes anteriores (`argon2id` e `argon2id-uid`) abrem e são convertidos no primeiro acesso.
- **Perder ou trocar o segredo** impede todo mundo de entrar com a senha; seria preciso redefinir. Guarde uma cópia
  fora do banco e separada das cópias dele. Uma troca planejada (aceitar o anterior por um tempo) não foi feita.
- Voltar a uma versão anterior bloqueia quem já teve o hash convertido.
