# Redesign premium do configurador — auditoria e plano

2026-12-08 · **Para aprovação.** Nada de código foi alterado.

## 1. Arquitetura atual

| Camada | O que existe |
|---|---|
| Backend | Go (monólito modular), PostgreSQL com RLS por loja, `net/http`, whatsmeow |
| Telas | HTML, CSS e JavaScript puros, **sem framework e sem build**, embutidos no binário (`apps/api/internal/web`) |
| Páginas | `/{slug}/a` (cliente), `/painel`, `/painel/catalogo` |
| API do cliente | `public/sessions`, `public/me`, `public/catalog`, `public/price-preview` |
| Estado | Um objeto em `link.js`, guardado em `sessionStorage` |
| Desenho | `bolo.js` (SVG), recebe só chaves visuais, sem preço nem texto da loja |
| Preço | Calculado só no servidor, a partir do catálogo publicado |
| Testes | Go cobre preço, isolamento e links. **As telas não têm nenhum teste automatizado** |
| Servidor | CSP `default-src 'self'`; tudo com `Cache-Control: no-store`; sem compressão |
| Ferramentas | bun 1.1 e Node 20/22 disponíveis (o Node do sistema é 12) |

Isso **não é** o Next.js previsto na stack de referência: as telas atuais são provisórias.

### O que o configurador faz hoje (não pode regredir)

- Link pessoal: o token sai da barra de endereço; recarregar mantém sessão e escolhas.
- Estados de link indisponível, cardápio não publicado e falha de rede.
- Tamanho (1 a 3 andares), formato, massa e recheio por andar (ou sabor único), até 2 recheios,
  cobertura, cor, acabamento, decorações com limite e quantidade, retirada ou entrega por região.
- Nada vem marcado, exceto a retirada.
- Preço do servidor, itens "a calcular", peso, fatias, antecedência, composição, termos.
- Alergênicos e aviso de contato cruzado.
- Corte, ampliação, desenho que acompanha as escolhas, Instagram em nova aba.

**Ainda não existe:** data e horário, foto de referência, envio do pedido. Não entram no redesign;
são funções novas (etapas 4 e 5 do plano de implementação).

## 2. Diagnóstico

### Defeitos (corrigir antes de redesenhar)

| # | Defeito | Gravidade | Como foi confirmado |
|---|---|---|---|
| D1 | Se a consulta de preço falha, **alergênicos**, composição e termos do bolo anterior continuam na tela | Alta | Reproduzido |
| D2 | Se a loja republica o catálogo sem uma opção já escolhida, a tela fica em "Preço indisponível" até recarregar | Média | Leitura do código |
| D3 | A cor, depois de marcada, não pode ser desmarcada (inclusive se for paga) | Média | Reproduzido |
| D4 | O rascunho não é separado por loja; na mesma aba, uma loja pode herdar escolhas de outra | Média | Leitura do código |
| D5 | Falha de rede mostra "Failed to fetch", sem botão para tentar de novo | Baixa | Reproduzido |

### Experiência

- O quadro fixo do bolo ocupa **45% a 48% da altura** do celular.
- Página com cerca de 3 telas de altura e 34 botões iguais, sem etapas nem progresso.
- A primeira tela mostra um prato vazio e dois botões desativados.
- Alergênicos e composição do preço ficam no fim; a entrega se mistura às escolhas do bolo.
- Massa não escolhida usa um tom parecido com baunilha e parece escolhida.
- O corte liga e desliga sozinho conforme a opção tocada.
- No desktop, uma coluna estreita de celular.

### Acessibilidade

- Cada escolha faz o leitor de tela reler a seção inteira.
- Escolhas únicas não são anunciadas como exclusivas (deveriam ser botões de opção).
- A descrição do bolo omite cor, cobertura, acabamento e decoração.
- Mudar a quantidade de uma decoração perde o foco.
- Com zoom de 200% ou em paisagem, o quadro fixo pode encobrir o controle em uso.

## 3. Design proposto

Cinco etapas, com ida e volta livres:
**Tamanho e formato → Massa e recheio → Cobertura e acabamento → Decoração → Revisão.**
Quando a data existir, entra antes da primeira.

```
CELULAR                        DESKTOP (≥1024 px)
Loja            Instagram      Loja
[          BOLO          ]     |              | Etapas
[ Inteiro | Corte | Camadas ]  |     BOLO     | Opções (rolam)
1 · 2 · 3 · 4 · 5              |    (fixo)    |
Opções (rolam)                 |    vistas    | Preço · Continuar
Preço            Continuar
```

- Bolo com cerca de 38% da altura; preço e "Continuar" numa barra inferior.
- Andares como abas na etapa de sabores.
- "Alergênicos" ao lado do preço em todas as etapas; texto completo na revisão.
- Opções em linhas com amostra e nome, no lugar das muitas pílulas.
- A revisão avisa que o envio ainda não existe. Sem botão de mentira.
- Movimento curto (120 a 400 ms), só na camada que mudou; respeita "reduzir movimento".

### Cores e tipografia

| Uso | Cor | Contraste sobre marfim |
|---|---|---|
| Texto | Chocolate `#392720` | 13,1 |
| Texto secundário | `#6E5A50` | 6,0 |
| Ação | Burgundy `#A74752` | 5,3 |
| Detalhe decorativo | Champagne `#C4A36B` | **2,2 — não serve para texto** |
| Texto dourado | `#7A5F2E` | 5,6 |
| Borda de controle | `#8F7A6A` | 3,8 |

Fundos: marfim `#FAF6EF` e creme `#F0E6D8`. Títulos em Cormorant Garamond, interface em
DM Sans, **hospedadas no próprio sistema** (a CSP não permite fontes externas).

## 4. Bolo 3D

**Biblioteca:** three.js, versão fixa, sem React. É a única dependência nova que chega ao cliente.

**Geometria gerada por código**, sem modelos prontos nem imagens pagas:
um contorno (redondo ou quadrado) forma os andares; o corte é uma geometria própria com duas faces
internas; massas e recheios são malhas separadas, que se afastam na vista de camadas; escorrido,
flores, morangos e granulado são gerados; materiais PBR variam por cobertura.

**Como entra sem comprometer o que existe:**

1. O objeto que hoje alimenta o desenho SVG passa a ser o contrato único:
   `{shape, cut, color, finish, frosting, decorations, tiers[{sponge, fillings}]}`.
2. Dois renderizadores com a mesma interface: SVG (atual) e 3D. Preço e regras não mudam.
3. O SVG aparece primeiro; o 3D carrega depois, à parte.
4. Volta ao SVG sem WebGL, em falha de carga, perda de contexto, lentidão ou economia de dados.
5. No celular, arrastar na horizontal gira e na vertical rola a página; pinça só em tela cheia.
   Botões de girar e aproximar para quem não usa gestos.

**Expectativa honesta:** o resultado é um "realista estilizado", **não uma fotografia**. Miolo úmido,
chantilly, morangos e flores vistos de perto não ficam fotorrealistas. O aviso
"Ilustração. O bolo real pode variar" continua.

**Servidor:** arquivos com hash no nome e cache longo, compressão gzip. HTML e API continuam
`no-store`. Nenhum contrato de API muda e a CSP permanece como está.

## 5. Plano de implementação

| Fase | Entrega | Depende de | Porte | Aceite |
|---|---|---|---|---|
| **0** | Corrigir D1 a D5 e criar testes de navegador do fluxo atual | — | M | Cada defeito com teste; cenários do item 1 passando |
| **1** | Build com bun e TypeScript, estado e preço em módulos, cache e compressão | 0 | M | Mesma aparência e mesmos testes |
| **2** | Design system e novo layout, ainda com SVG | 1 | G | 320 a 1440 px sem rolagem lateral; WCAG AA; alvos de 44 px |
| **3** | Prova do 3D, isolada: bolo de 2 andares com corte, camadas e giro | 1 (paralela à 2) | M | Ver portão abaixo |
| **4** | 3D completo (formatos, 1 a 3 andares, acabamentos, decorações) integrado | 2 e 3 aprovada | G | Mesmos cenários em 3D e em SVG |
| **5** | Testes em aparelhos, inclusive navegador interno do WhatsApp e Instagram | 4 | P | Sem falha que bloqueie o pedido ou erre preço ou alergênico |

**Portão da fase 3** (metas a validar na própria prova): em um Android simples e um iPhone antigo,
30 quadros por segundo ou mais; código 3D até 200 KB comprimido; primeiro quadro em até 2,5 s;
a página rola com o dedo sobre o bolo; confeiteiras preferem o 3D ao SVG. **Se reprovar, o SVG
continua como padrão.**

### Arquivos

- **Alterados:** `link.html`, `link.js`, `app.css` (separando o que é do painel), `bolo.js`,
  `web.go`, `Makefile`, integração contínua.
- **Novos:** fonte das telas em `apps/api/web/` (estado, preço, vistas, renderizadores SVG e 3D,
  estilos e tokens), testes de navegador, fontes.
- **Dependências:** `three` no cliente; TypeScript, Playwright e axe só no desenvolvimento.
- **Painel da confeiteira e regras comerciais:** não mudam.

## 6. Riscos

| Risco | Mitigação |
|---|---|
| 3D pesado em celular simples | Portão da fase 3, carregamento à parte, volta ao SVG |
| SVG e 3D mostrarem bolos diferentes | Contrato único, paleta e proporções compartilhadas, testes das duas vistas |
| Ajuste artístico do 3D consumir mais que a geometria | Aprovar o visual na prova antes de completar |
| Cliente esperar o bolo idêntico | Aviso permanente; confeiteira aprova o visual |
| Redesign adiar o envio do pedido | Ver decisão 4: **sem ele, a loja ainda não recebe encomendas pelo sistema** |

## 7. Decisões para aprovar

| # | Decisão | Recomendação |
|---|---|---|
| 1 | Introduzir 3D, revendo a decisão 0001 ("não iniciar com 3D complexo") | Sim, condicionado à prova da fase 3 |
| 2 | Evoluir as telas atuais (bun + TypeScript) em vez de migrar já para Next.js | Sim; Next.js fica para depois, sem ser descartado |
| 3 | Identidade: a plataforma atende várias lojas | A paleta pedida vira o tema padrão; depois cada loja define logo e cor |
| 4 | Ordem entre redesign e envio do pedido (data, fotos, finalização) | Fases 0 a 2, depois o pedido, depois o 3D |
| 5 | Mostrar o acréscimo de cada opção | Não agora: hoje os preços por opção não vão ao navegador, e mudar isso altera a API e a política comercial |

Também preciso saber **quais aparelhos reais** podem ser usados no teste do 3D.

## 8. Execução (2026-12-08)

| Fase | Situação |
|---|---|
| 0 | Feita: D1 a D5 corrigidos, com testes |
| 1 | Feita |
| 2 | Feita |
| 3 | **Construída, portão ainda não avaliado:** falta testar em celular real e ouvir confeiteiras |
| 4 | Feita antes do resultado do portão, a pedido; o 3D pode ser desligado sem perder nada |
| 5 | **Parcial:** só Chrome de computador, simulando telas; faltam aparelhos, Safari e os navegadores internos do WhatsApp e do Instagram |

Medido: código 3D com 155 KB comprimidos (meta de 200). Quadros por segundo e tempo até o primeiro
quadro **não foram medidos** em aparelho real. A integração contínua nunca rodou: não há remoto.
