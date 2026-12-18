# 0031 — Modelos predefinidos (presets) de um produto

Status: aceita (2026-12-16)

## Contexto
Os bolos do Primeiro Pedaço CG (27 bolos e tortas) foram cadastrados como **produtos independentes**, cada um com seus próprios atributos (só tamanho "sob consulta" e recado). A ideia original era outra: **um** produto, o Bolo Confeitado, com várias **sugestões de montagem** pré-configuradas, sem estruturas próprias.

Passam a existir três conceitos: **tipo de produto** (a estrutura, da biblioteca), **produto personalizável** (o que a loja vende: opções, preços, regras, alergênicos) e **modelo predefinido** (*preset*: uma configuração inicial de um produto).

## Decisões
- **Um preset não é um produto.** Guarda só: `id`, nome, descrição, ativo, ordem, destaque e a **seleção inicial** (a mesma estrutura de resposta do cliente: quantidade, andares e respostas por atributo/opção). Fica em `product.Type.Presets`, dentro do catálogo JSON (rascunho/publicado, versionado, sob RLS), como decidido na 0013. **Sem migração de banco** para o modelo em si.
- **O produto é a fonte da verdade** de atributos, opções, obrigatoriedade, regras, limites, disponibilidade, preço e alergênicos. O preset só aponta ids. O preço do preset é o do motor, com o preço vigente do produto: montar do zero e montar por modelo nunca discordam.
- **Genérico.** Nada de confeitaria no núcleo (`internal/product/preset.go`): vale para pizza, cesta, buquê. O desenho 3D continua por `drawing`/papéis visuais do produto, não do preset.
- **Seleção parcial é válida.** O que o modelo não responde, o cliente responde. Quantidade e andares omitidos assumem o mínimo do produto (`Type.Start`). Isso permite cadastrar o modelo agora (nome, foto) e configurar depois.
- **Validade vs. erro.** Só o que está malformado (id, nome repetido, tamanhos) recusa salvar. Se o produto mudar (opção desligada ou removida, regra, limite) o modelo fica **"precisa de revisão"**: o painel mostra o motivo (`GET /api/v1/shop/catalog/presets-review`), o cliente **não o vê**, e salvar/publicar o produto não é bloqueado.
- **Cliente.** Produto com modelos ligados e válidos abre uma tela "Como começar": **Criar do zero** ou **escolher um modelo** (foto, nome, descrição, "Estimativa: R$ …" quando o modelo está completo, "Personalizar"). O modelo abre o **mesmo** construtor (3D ou formulário), já preenchido, como **cópia**: nada que o cliente muda altera o modelo. Link direto: `?produto=ID&modelo=ID`.
- **Painel.** `/painel/modelos-predefinidos?produto=ID` (só a dona): criar, editar, duplicar, ligar/desligar, destacar, ordenar, excluir; escolhas só entre opções do produto, com estimativa e alergênicos do motor (`POST /api/v1/shop/catalog/preset-estimate`).
- **Fotos.** Uma foto por produto era a regra. Agora a chave da foto é `produto`, `produto.modelo` (principal) ou `produto.modelo.N` (extras, N de 2 a 5, até 5 por modelo). Mesmo rascunho/publicação, mesma RLS (migração 028 só relaxa o CHECK do identificador). **Cada foto conta no limite do plano** (`maxProductPhotos`, que já é um número de fotos). Fotos de modelo removido saem junto ao salvar o rascunho (e as publicadas, ao publicar).
- **Migração dos dados existentes.** Comando `criedoseujeito fold-presets -slug … -into bolo-personalizado -category "Bolos e tortas" [-except ids] [-apply]`. Sem `-apply` só **simula**. Só dobra produto sem nada próprio (sem preço, andares, lote ou regra; só tamanho sob consulta e texto). Os produtos antigos ficam **desligados, não apagados** (pedidos e referências seguem válidos); a foto de cada um é copiada para o modelo; o resultado vai para o **rascunho**, nunca direto para a publicação. Os modelos nascem **sem respostas**: a configuração é da loja, o sistema não deduz receita pelo nome.

## Consequências e limites
- Produto duplicado leva os modelos junto; as fotos não são copiadas.
- A prévia 3D no painel não existe: o painel mostra estimativa, alergênicos e o que falta; o desenho está no app do cliente e em "Ver como cliente".
- O estimado no cartão usa 1 unidade com a quantidade mínima; o preço final é o do carrinho.

## Atualização: administração agrupada por produto (issue #15)

Só o painel da empresa mudou; o aplicativo do cliente, a vitrine, os contratos e o motor de preço não.

- **Catálogo > Meus produtos:** um cartão por produto (foto, nome, descrição, grupos/etapas, modelos prontos, Rascunho/Publicado/Desligado e pendências). Ação principal "Gerenciar"; "Modelos prontos", "Conferir alergênicos" e "Duplicar" ficam em "Mais ações". "Biblioteca de modelos de produto" e "Entrega e regras gerais" saíram da grade e são comandos à parte.
- **Central do produto:** o editor ganhou a aba "Modelos prontos" (`tabs.presetsHref` não era enviado, por isso a aba nunca aparecia). Ela lista os modelos do próprio produto (foto, resumo, ligado, destaque, revisão) e leva à página própria, que continua sendo o CRUD completo. Migalhas "Catálogo e preços / produto / Modelos prontos" e retorno à aba `&aba=modelos`.
- **Vocabulário:** "modelo de produto" é o da biblioteca (serve para criar produtos); "modelo pronto" é o preset de um produto.
- Nenhuma tabela, entidade ou contrato novo: tudo continua em `Type.Presets` do documento do catálogo.
