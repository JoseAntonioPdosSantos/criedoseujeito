# 0043 — Várias lojas, empresas e redes de franquia

Data: 2026-12-24. Situação: aceita para esta entrega; as decisões comerciais e jurídicas do fim seguem abertas.

## Contexto

Uma conta tinha, na prática, uma loja. A sessão guardava a loja e todo o painel dependia dela. Era preciso que a
mesma pessoa operasse várias lojas e empresas, convidasse equipe e participasse de redes de franquia, sem enfraquecer
o isolamento entre lojas.

## Decisão

**A loja (`tenant`) continua sendo a única fronteira de isolamento.** Empresa e rede são camadas acima, que agrupam e
nunca dão acesso operacional.

- `company` e `company_establishment`: quem opera. `company_member`: `OWNER` (administra, abre lojas) ou `MANAGER`
  (lista e resumo). Para operar uma loja é preciso `membership` dela.
- `franchise_network` e `franchise_link`: pedido pela empresa, validado por uma pessoa da plataforma, aceito pelo
  franqueado com uma loja que ele escolhe. Qualquer lado desfaz. A rede vê nome, unidade, cidade, operador e página
  pública.
- A sessão identifica a **pessoa**. A loja vai em cada requisição (`X-Shop`, ou `?loja=` em imagens e downloads) e é
  conferida contra o vínculo ativo todas as vezes. Sem escolha e com várias lojas: `409 SHOP_REQUIRED`. Sem acesso:
  `403 SHOP_ACCESS`. Sem loja nenhuma: `401`, como antes.
- **A loja é da aba.** Trocar é carregar outra página, depois de o servidor confirmar o acesso; não há estado global
  de "loja atual" que uma aba possa mudar por baixo da outra.
- Convites guardam só o hash do código, valem uma vez, têm prazo e são revogáveis. O código vai depois do `#`. Só o
  convite enviado por e-mail pelo sistema pode criar conta nova.
- Propriedade só muda por transferência, com senha de quem envia e de quem recebe. Loja bloqueada, suspensa ou com
  caso de risco aberto não é transferida.
- Limite de lojas por pessoa (1 sem comprovação, 2 com identidade, 5 com representação), configurável pela
  administração, com pedido e liberação individual. O plano de cada loja é outra coisa e não muda.
- Lojas que já existiam ficam cada uma na própria empresa. Nada é agrupado por documento ou nome.

## Alternativas descartadas

- **Empresa como tenant**: mudaria a RLS de todo o sistema e permitiria vazamento entre lojas da mesma empresa.
- **Trocar a loja gravando na sessão**: uma aba mudaria o destino das gravações de outra.
- **Loja no caminho da URL** (`/painel/l/{id}/…`): mais explícito, mas obrigaria a refazer todas as rotas e links.
- **Conta por loja**: duplicaria pessoas e senhas e impediria o limite e os sinais de confiança por pessoa.

## Consequências

- Toda rota operacional passa pela mesma conferência; um teste percorre todas as rotas de `routes.txt`.
- Encerrar sessões de uma loja encerra as sessões das pessoas dela, inclusive o que fazem em outras lojas.
- Quem tem várias lojas vê `?loja=` no endereço. O identificador não é segredo e não dá acesso.

## Abertas (não decididas aqui)

- Preço: a loja adicional começa com o mesmo período de teste de uma loja nova. O desconto para várias lojas é só
  uma condição configurável e exibida; nada é cobrado.
- Se a loja adicional deve ter teste gratuito.
- Revisão jurídica dos textos novos dos Termos e da Privacidade, da passagem de dados de clientes numa
  transferência (LGPD) e dos limites de responsabilidade em redes de franquia.
- Telas próprias para o perfil de produção.
- Volta atrás: os testes de API da versão anterior passam sobre o banco migrado. Lojas criadas por ela nesse
  intervalo ficariam sem empresa; o backup feito por `infra/publicar.sh` é a volta completa.
