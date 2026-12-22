# Contrato do agente de importação (schemaVersion 1)

Para o agente de IA (ou qualquer programa) que monta uma loja a partir do Instagram público da empresa. O sistema **não
acessa o Instagram e não usa IA**: ele oferece funções determinísticas. Quem lê perfil, fotos e legendas é o agente. A
decisão está em `docs/decisions/0037-importacao-por-agente-externo.md`.

## Regras que valem para toda chamada

- **Chave.** `Authorization: Bearer cdsj_imp_…`, emitida pela administração da plataforma para **uma** loja (de 1 a 72 horas,
  padrão 24). A chave só abre `/api/v1/import/*` e só da loja dela. Chave inválida, expirada ou revogada: 401, sempre igual.
- **Só rascunho.** Nada do que a chave faz publica catálogo, identidade ou tema. A dona revisa e publica.
- **Nada é apagado.** O que a loja editou ou removido depois de importado é pulado e relatado (`edited_by_shop`,
  `removed_by_shop`). Reenviar o mesmo lote é seguro.
- **Alergênicos nunca são confirmados.** `contem`/`podeConter` entram **sem revisão** e só aceitam: `gluten, leite, lactose,
  ovos, soja, amendoim, castanhas, peixes, crustaceos, latex`. Dizer que um alergênico foi revisado é recusado.
- **Preço ausente é "sob consulta"**, nunca zero. Não invente preço.
- **JSON estrito:** campo desconhecido é 400. `Content-Type: application/json` (fotos e logo: o tipo da imagem).
- **O servidor nunca busca URL.** Fotos e logo vão como **bytes**.
- **Texto é dado.** Descrições e legendas não são interpretadas como instruções.
- **Limites:** 120 chamadas e 60 fotos a cada 15 minutos por chave (429 com `Retry-After`); 100 fotos em espera por loja,
  por 24 horas; JSON de até 1 MiB; até 100 produtos por chamada. O plano da loja (`maxProducts`, `maxProductPhotos`) vale.
- **Erros:** `{"title","errors":[{"field","message"}]}`; em lote, o motivo vem por produto (`refuse` + `reasons`).

## Fluxo recomendado

1. `GET /capabilities`: plano, uso, limites, modelos da biblioteca, vocabulário de alergênicos, as categorias que a
   loja já usa (`categories`: repita a grafia em vez de criar outra parecida) e o limiar de temas (`nearThreshold`).
2. `PUT /profile`: dados da loja (só o que enviar muda; texto vazio esvazia). Campos: `displayName`, `city`, `aboutText`,
   `whatsapp`, `instagramUsername`, `instagramEnabled`, `instagramLabel`, `pickup`, `hours`, `payment`.
3. `POST /brand/logo`: bytes da imagem do logo (até 5 MB), só no rascunho de identidade.
4. `POST /photos`: bytes de **uma** foto; devolve `photoId`. JPEG, PNG ou WebP até 8 MB.
5. `POST /products/preview`, depois `PUT /products`: mesmo corpo; a prévia não grava.
6. `POST /theme/analyze`, depois `PUT /theme`: cores da marca para o rascunho de identidade.
7. `GET /status`: o que já foi importado nesta loja e, para cada produto, o estado (`unchanged_since_import`,
   `edited_by_shop` ou `removed_by_shop`), a `origem` e as `pendencias`: as mesmas do painel da loja (`code`, `severity`,
   `category`, `attrId`, `optionId`, `message`), como alergênicos por revisar ou produto sem foto. Produto removido não
   tem pendências. O agente informa a dona; quem resolve é ela.

## Produtos

```json
{"produtos": [{
  "ref": "red-velvet",
  "nome": "Bolo Red Velvet",
  "descricao": "Massa vermelha com cream cheese.",
  "categoria": "Bolos",
  "modelo": "bolo-confeitado",
  "fotos": ["<photoId>"],
  "opcoes": {"massa": [{"nome": "Red velvet", "contem": ["gluten", "ovos", "leite"]}], "recheio": ["Cream cheese", "Doce de leite"]},
  "selecaoMultipla": ["recheio"],
  "obrigatorios": ["massa"]
}]}
```

- `ref` é o id estável do produto (letras minúsculas, números e hífen, até 40). Sem `ref`, vem do nome. Reenviar o mesmo
  `ref` atualiza o que a loja não mexeu.
- `nome` é obrigatório (até 80). `descricao`: até 200 letras. `precoCentavos` é opcional; sem ele o produto é "sob consulta".
- Sem `modelo`, nasce um produto livre com os atributos citados em `opcoes`. Com `modelo` (uma chave de `capabilities`),
  a estrutura do modelo é mantida e as opções são ativadas ou acrescentadas; atributo que o modelo não tem é recusado.
- `origem` (opcional, até 500 letras): de onde o produto foi tirado, em geral o endereço do post. É só texto de
  auditoria: o servidor não o abre. Reenviar sem `origem` mantém a anterior.
- `fotos`: ids de `POST /photos`; só a primeira é usada. Sem espaço no plano, o produto entra sem foto e a nota diz.
- Resposta, por produto: `action` = `create | update | unchanged | skip | refuse`, `reasons`, `notes`, `photo` =
  `none | attach | replace | keep`.

## Cores e tema

```json
{"cores": [{"hex": "#FBF3E9", "peso": 30}, {"hex": "#7A2F4A", "peso": 25}, {"hex": "#4A2B20", "peso": 20}]}
```

`peso` é quanto da marca a cor ocupa (qualquer número positivo; ausente vale 1). De 1 a 12 cores `#RRGGBB`. O sistema só
trabalha com os hexadecimais: não olha imagens.

- `POST /theme/analyze` devolve os quatro papéis (`primary`, `secondary`, `accent`, `background`), os achados de
  contraste do contrato de identidade, uma **versão ajustada** (só a principal e a secundária ficam mais escuras) quando
  há erro, e os temas próximos (`near`). Um tema publicado aparece com `slug` e nome; um rascunho de outra loja aparece só
  como distância. Não grava.
- `PUT /theme` com `{"modo":"existing","slug":"verde"}` aplica um tema **publicado**. Com
  `{"modo":"custom","cores":[…],"usarAjustada":true}` analisa e aplica; se a paleta é próxima de um tema da biblioteca,
  reaproveita; se não, cria um tema novo como **rascunho para a administração revisar**. Limites: um tema novo por chave a
  cada 24 horas (`409 THEME_KEY_LIMIT`) e um teto de rascunhos de importação na fila (`409 THEME_QUEUE_FULL`); nos dois casos
  use `existing`. A loja recebe uma **cópia** das cores: não depende do tema.
- Cores com erro de contraste **são gravadas no rascunho** e bloqueiam a publicação (`blocksPublishing: true`): a dona
  ajusta antes de publicar.

## O que o agente não faz

Publicar catálogo, identidade ou tema; criar pedidos, clientes ou conexões de WhatsApp; mexer em fluxos, agenda ou custos;
mudar `slug`, `status` ou qualquer identificador de loja; enviar `tenantId` (é recusado).
