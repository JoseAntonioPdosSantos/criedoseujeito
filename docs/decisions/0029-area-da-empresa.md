# 0029 — Área da empresa e "Sair" em todas as telas

Status: aceita (2026-12-16)

## Contexto
O "Sair" existia só no fim da tela WhatsApp do painel; nas demais telas a dona não tinha como encerrar a sessão. Também não havia onde cadastrar os dados do negócio (quem é, contato, endereço).

## Decisões
- **"Sair"** fica no fim do menu lateral de **todas** as telas do painel (`sair.js`): encerra a sessão no servidor (`POST /api/v1/shop/auth/logout`) e volta para a entrada.
- **Minha empresa** (`/painel/empresa`, só a dona): razão social ou nome completo, responsável, **CPF ou CNPJ** (inclusive o CNPJ alfanumérico, em uso desde julho de 2026), e-mail e telefone de contato, endereço completo (CEP, rua, número, complemento, bairro, cidade, UF).
- **Privacidade (LGPD):** o documento, o e-mail e o telefone de contato e o endereço são **privados**. O endereço só aparece na página da loja se a dona marcar "Mostrar o endereço na minha página" (`addressPublic`), e então só como uma linha de texto. O atendente não lê nem altera nada disso (`GET/PUT /api/v1/shop/company`, só `owner`). Toda gravação vai para o log de auditoria (`COMPANY_UPDATED`).
- **Validação na aplicação** (`tenant.NormalizeCompany`): CPF e CNPJ com dígitos verificadores (e recusa de sequência repetida), e-mail, telefone, CEP de 8 números, UF da lista. O banco tem só as restrições de formato das colunas (migração 027, sem função).
- A cidade continua sendo a mesma coluna da "Apresentação da loja"; os dois lugares gravam o mesmo dado.

## Fora do escopo
Busca de endereço por CEP (chamaria um serviço externo), nota fiscal, e dados de cobrança da assinatura.
