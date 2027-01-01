# Desempenho de laboratório (E-V2-16)

Medições de 2027-01-01, **em laboratório**. Não há medição de campo, de aparelho real nem de produção.

- Máquina: i7-11370H, 8 núcleos, 31 GiB, Linux 6.8; Chrome 159 sem janela, WebGL por software (SwiftShader); programas
  e banco na mesma máquina. Outros programas do usuário estavam abertos (carga média ao fim de cada série entre 3,5 e
  11,2).
- Rede e processador simulados: 150 ms de latência, 1,6 Mbps de descida, 750 kbps de subida, processador 4 vezes mais
  lento; tela 390x844 com densidade 2; cache vazio.
- 9 execuções por página em cada série; duas séries alternadas de cada versão. Antes: `main` (`0aea167`). Depois:
  `38313b8`, o código desta branch no momento da medição (o que veio depois só muda testes e documentos).
- Repetir: `sh e2e/desempenho.sh <árvore> <rótulo>`; o resultado vai para `e2e/.server/desempenho-<rótulo>.json`.

Mediana (mínimo a máximo), em milissegundos salvo indicação. "Pronto" é quando o conteúdo principal aparece.

| Página e medida | Antes, série 1 | Depois, série 1 | Antes, série 2 | Depois, série 2 |
| --- | --- | --- | --- | --- |
| Vitrine com 100 itens: pronto | 1142 (1092 a 1229) | 1120 (1083 a 1173) | 1131 (1064 a 1180) | 1072 (1063 a 1253) |
| Vitrine: LCP | 1148 | 1104 | 1112 | 1064 |
| Vitrine: CLS | 0,019 | 0,019 | 0,019 | 0,019 |
| Vitrine: busca até filtrar | 573 | 552 | 557 | 543 |
| Vitrine: transferido (KiB) | 89 | 89 | 89 | 89 |
| Montador: pronto | 2072 (2043 a 2228) | 2083 (2065 a 2118) | 2032 (2025 a 2053) | 2024 (2022 a 2037) |
| Montador: LCP | 1808 | 1848 | 1760 | 1752 |
| Montador: **CLS** | **0,228** | **0,228** | **0,228** | **0,228** |
| Montador: abrir o produto até a prévia pronta | 1745 | 1721 | 1476 | 1469 |
| Montador: transferido (KiB) | 378 | 379 | 378 | 379 |
| Meu Espaço, pedidos: pronto | 1659 | 1628 | 1550 | 1562 |
| Meu Espaço: LCP | 676 | 668 | 644 | 648 |
| Meu Espaço: elementos na página | 733 | 842 | 733 | 842 |
| Meu Espaço: transferido (KiB) | 104 | 107 | 104 | 107 |

Carga, 50 pedidos simultâneos por 10 s, de um só endereço:

| Rota | Antes (séries 1 e 2) | Depois (séries 1 e 2) |
| --- | --- | --- |
| Página da loja: respostas por segundo; p95 | 1576; 68 ms / 3991; 17 ms | 2254; 33 ms / 4076; 16 ms |
| Produtos da loja (100): respostas 200 | 1164 e 1164; o resto 429 | 1164 e 1164; o resto 429 |
| Produtos da loja: p95 das respostas 200 | 113 / 46 ms | 78 / 47 ms |

## Leitura

- Nenhuma regressão que se distinga da variação entre séries. Meu Espaço ganhou cerca de 109 elementos e 3 KiB.
- **O montador tem CLS 0,228, acima de 0,1**, antes e depois. É um defeito que já existia e não foi corrigido aqui.
- O limite por endereço da rota de produtos funciona: depois de cerca de 1.160 respostas em 10 s, responde 429. Não
  foi medida carga vinda de muitos endereços, nem escrita concorrente (a concorrência de reserva tem teste em
  `httpapi/orders_test.go`).
- A diferença entre a série 1 e a 2 na página da loja vem da máquina, não do código: não use esses números como
  capacidade.
