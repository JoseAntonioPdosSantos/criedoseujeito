# 0030 — Logo em moldura escolhida e nome sempre ao lado

Status: aceita (2026-12-16)

## Contexto
Em "Aparência e marca", enviar um logo fazia o nome da loja sumir do topo do painel (era logo **ou** nome). A loja não podia escolher como o logo aparece.

## Decisões
- O nome da loja **fica ao lado do logo** por padrão, no painel, na prévia, na página da loja e no app do cliente. Sem logo, continuam as iniciais em círculo.
- A loja escolhe o **formato do logo**: círculo (padrão), quadrado arredondado, retângulo (para logos horizontais) ou sem moldura. Valores fechados (`circle`, `rounded`, `wide`, `free`); qualquer outro vira círculo (`branding.Shape`). Nada que a loja envia vira CSS: o formato é só um atributo `data-forma` de uma lista conhecida.
- Opção **"Esconder o nome ao lado do logo"** para logos que já trazem o nome. O nome continua no código para leitores de tela (`so-leitor` / `sr-only`).
- O formato e a opção ficam na configuração (`identity.logoShape`, `identity.logoHideName`), valem na gestão e na compra e passam pelo mesmo rascunho, publicação e histórico. Revisões antigas, sem esses campos, continuam como antes: círculo e nome visível. Sem migração de banco (a configuração é JSON).

## Fora do escopo
Recorte da imagem (ajustar enquadramento) e outros formatos (hexágono, etc.).
