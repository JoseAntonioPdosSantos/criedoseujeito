# 0059 — Guia da Loja e curadoria editorial

Estado: implementado atrás de chave desligada. Gate G5 (revisores jurídico e técnico designados) **não aconteceu**:
nada está semeado, aprovado ou publicado, e a chave não deve ser ligada para lojas reais.

## Decisão

- Módulo `internal/guide` no monólito, sem serviço novo, sem login novo e sem dependência nova.
- `MC_FEATURE_GUIDE=on` liga; ausente, todas as rotas respondem 404 (antes da autenticação), as páginas não são
  servidas, o menu não mostra o item e nenhuma tela faz chamada ao Guia. `ferramentas switch guide off` desliga na
  hora, sem reiniciar (`platform_switch`).
- Loja: **Desenvolvimento do negócio > Guia da Loja**, só no painel autenticado. O indicador do menu vai na resposta de
  `/shop/lifecycle`, já lida por todas as telas.
- Administração: **Conteúdo > Curadoria do Guia**.
- Conteúdo é global (não é de uma loja): tabelas `guide_*` de curadoria são gravadas só pelo papel `mc_platform`.
  Perfil da operação e progresso são da loja, com RLS forçada; o progresso é por pessoa dentro da loja.
- Migração `059_guide.sql`. A 060 já existia quando esta foi escrita. O migrador aplica todo arquivo ainda não
  registrado, em ordem de nome, e confere o resumo de cada um: um banco que já tem a 060 recebe a 059 depois. A 059 não
  depende da 060 nem o contrário. Coberto por `TestGuideMigrationArrivesAfterALaterOne`.

## Editorial

- Funções: `AUTHOR`, `REVIEWER_LEGAL`, `REVIEWER_TECHNICAL`, `PUBLISHER`, atribuídas por administrador da plataforma.
  `VIEWER` não recebe função e não escreve nem com linha gravada à mão.
- Quem já editou um tópico nunca revisa nem publica esse tópico. Quem revisou não publica a mesma versão.
- Estados: rascunho, em revisão, correção pedida, aprovada, publicada, substituída, retirada, arquivada. "Expirada" e
  "suspensa" não são estados gravados: a versão publicada deixa de aparecer quando passa a data de revisão ou quando uma
  fonte perde a verificação ou a vigência.
- Obrigação normativa exige fonte do tipo norma, com dispositivo, e revisão jurídica. Conteúdo sobre alimento exige
  revisão técnica. Os dois casos juntos exigem as duas.
- Versão guarda cópia das fontes. A aplicação não tem permissão para alterar conteúdo nem apagar versão ou parecer.
- Editar o rascunho arquiva a versão em revisão ou aprovada. Restaurar cria versão nova, que passa por revisão e
  publicação; é recusado se a fonte não valer mais ou a data de revisão tiver passado.
- Retirada de emergência: publicador ou administrador, com motivo. Não há cache (`no-store`).
- Endereços de fonte: só `https` em `gov.br` e `leg.br`. O servidor **nunca busca** o endereço (não há superfície de
  SSRF); a conferência é humana e registra o que foi visto.
- Texto é texto puro: sem HTML, sem endereço, sem caracteres de controle. A ação de um cartão é escolhida de uma lista.

## Loja

- Aplicabilidade tem três respostas: aplica, não se aplica, indeterminada. Regra estadual ou municipal sem local
  informado não é mostrada, e a tela diz que isso não significa que não exista.
- No máximo três ações na visão geral e dois cartões ao lado de uma tarefa.
- A revisão de alergênicos pendente vem do rascunho do catálogo; ler, adiar ou dispensar não altera o catálogo.
- Permissões: dono e atendimento leem e registram o próprio progresso; só o dono informa o perfil; produção recebe 403.
- Métricas são contagens diárias por tópico, sem loja nem pessoa. O comentário de retorno passa por remoção de e-mail,
  @ e números longos.
- Nenhuma IA gera ou resume conteúdo no produto.

## Limites conhecidos

- O domínio só invalida a conferência de alergênicos quando `contém` ou `pode conter` são editados. Troca de
  fornecedor, receita ou processo não gera sinal; não há cadastro de fornecedor.
- "Revisões concluídas originadas no card" não é medido: só a abertura da ação.
- Não há monitor de alteração de fontes, cadência de rechecagem nem aviso aos responsáveis.
- Preferência de frequência é só "depois" (7 dias) e "dispensar" (até versão nova).
- País é fixo (Brasil).
- Um administrador pode dar funções a si mesmo. A separação vale por tópico, entre contas; com uma só pessoa nada é
  publicado.

## A confirmar com o proprietário

1. Quem são os revisores jurídico e técnico (G5).
2. Atendimento pode ver o Guia e o cartão de alergênicos, e produção não. Serve?
3. Se um administrador poder se dar funções é aceitável ou se precisa de segunda pessoa.
