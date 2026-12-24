# UX — várias lojas

## Princípios seguidos

- Quem tem uma loja só não ganha passo novo: entra como antes. O botão com o nome da loja é a única novidade.
- Nome e unidade da loja sempre à vista, na barra lateral ou no topo do celular.
- Trocar: tocar no nome, tocar na loja. Mesma página quando o perfil permite.
- Nada de "tenant", "membership" ou "workspace" nas telas.

## Fluxos

| Fluxo | Passos | Onde |
|---|---|---|
| Trocar de loja | 2 toques; pergunta só se há algo não salvo | seletor |
| Loja nova | dados → revisão → "Loja criada. Configure para publicar." | `/painel/empresas/nova-loja` |
| Limite atingido | avisado antes de preencher, com "Solicitar mais lojas" | idem |
| Empresas | Visão geral, Lojas, Equipe, Dados, Assinaturas | `/painel/empresas` |
| Convite | o que é → entrar ou criar conta → aceitar/recusar | `/painel/convite` |
| Rede | pedir → validação → convidar → franqueado escolhe a loja | `/painel/rede` |

## Estados

- Falha ao trocar: a pessoa continua na loja atual, com o motivo.
- Loja que deixou de estar acessível: a tela é coberta e oferece as outras; nada é trocado sozinho.
- Folha na base da tela no celular; janela central no computador; `Esc` fecha e devolve o foco.

## Páginas da plataforma e da loja

Empresas, nova loja, rede e convite usam a identidade institucional (`data-espaco="plataforma"`). As demais usam o
tema da loja da aba.

## Limitações conhecidas

- Não há teste com pessoas reais.
- O perfil de produção ainda não tem telas.
- Zoom de 200% e leitor de tela não foram verificados à mão; a checagem automática (axe) cobre 390 e 1440 px.
