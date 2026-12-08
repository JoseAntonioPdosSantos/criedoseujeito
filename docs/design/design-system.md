# Direção de Design --- Cake Studio

## Personalidade

Sofisticada, contemporânea, sensorial, acolhedora e confiável. O produto
deve parecer um ateliê digital premium, não um painel administrativo
genérico.

## Tokens iniciais

-   Background principal: marfim quente.
-   Superfícies: creme claro.
-   Texto principal: cacau escuro.
-   Texto secundário: taupe.
-   Acentos: rosa queimado e dourado fosco, com uso moderado.
-   Estados: verde para sucesso, âmbar para atenção, vermelho para erro.
-   Tipografia: serif editorial para títulos de marca, sans-serif
    legível para interface.
-   Radius: cartões 12--20px; controles com raio consistente.
-   Motion: transições de 180--350ms, sem bloquear interação.

Os valores exatos de cor, tipografia e espaçamento devem ser validados
com protótipos e contraste WCAG.

## Três áreas

### Cliente

Mobile-first, bolo grande e persistente, opções visuais tocáveis,
stepper, preço visível, resumo e CTA fixo. Fluxo: data → formato/tamanho
→ massa → recheios → cobertura → decoração → revisão → envio.

### Confeiteira

Dashboard operacional, agenda, pedidos por estado, catálogo, editor de
opções, regras de preço, perfil público e Instagram.

### Super Admin

Tabela e filtros, gestão de empresas, aprovação, plano, métricas e
auditoria.

## Configurador visual

MVP em SVG modular com grupos/layers separados: geometria, massa,
recheios, cobertura, cor/textura, decoração e topper. A prévia precisa
refletir a seleção. Fornecer estados de carregamento, indisponibilidade
e erro. Em mobile, preservar área útil para visualização e controles.

## Acessibilidade

Contraste, foco visível, labels, navegação por teclado, alvos de toque,
texto alternativo e respeito a prefers-reduced-motion.
