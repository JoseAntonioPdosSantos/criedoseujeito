# 0009 — Quilos e andares escolhidos separadamente

2026-12-09 · Aceita.

## Contexto

O catálogo tinha **tamanhos fixos**: cada um era uma combinação pronta de andares, com pesos,
fatias, prazo e pontos. Assim "1 andar" valia 1,5 kg, e o cliente não podia pedir um bolo de um
andar mais pesado. Quem não sabe quantos quilos precisa também ficava sem ajuda.

## Decisão

- O cliente escolhe o **peso** (de meio em meio quilo, ou o passo que a loja definir) e o **número
  de andares** (1 a 3), separadamente. O peso não decide os andares.
- A loja define, no catálogo (`sizing`):
  - passo, menor e maior peso;
  - por número de andares: se é oferecido, o **peso mínimo**, a **divisão do peso** entre os andares
    (em %, de baixo para cima, somando 100%), a montagem, os dias e pontos extras;
  - **faixas de peso** com prazo e pontos de produção. A última faixa chega ao maior bolo.
- O servidor valida tudo de novo a cada preço e a cada pedido: peso no passo, dentro dos limites
  da loja e do mínimo dos andares. O navegador manda só o peso e os andares, nunca o preço.
- O preço continua sendo quilo por andar: cada andar pesa a sua parte, e massa e recheio de cada
  andar são cobrados sobre essa parte. A última parte fica com o que sobra do arredondamento.
- "Fatias" deixou de ser declarado: vem do peso dividido pelos gramas da fatia da loja.
- A calculadora ("Conte as pessoas") sugere o **peso** (arredondado para cima ao passo) e o botão
  "Usar X kg" o aplica. Ela só orienta: o preço vem do servidor. Gramas por fatia e por convidado
  são configurados pela loja (`portion`).
- Catálogos salvos antes desta mudança recebem a regra padrão (`DefaultSizing`) ao serem lidos.
  Pedidos já feitos guardam o próprio retrato e não mudam.

## Consequências

- O preço de um bolo de 1 andar com mais quilos agora existe e é previsível.
- O preço fechado por tamanho (`priceCents`) deixou de existir; "preço fechado" continua sendo um
  modelo da loja (`policy.mode`), que fixa o total em vez de variar com a pesagem.
- A loja precisa revisar a divisão por andares e o peso mínimo de cada um: são premissas.
