# 0007 — Fotos de referência do cliente

2026-12-09 · Aceita.

## Contexto

A ilustração do configurador não mostra o estilo, o acabamento nem o tema que o cliente tem em
mente. Uma foto anexada ao pedido mostra. Receber arquivo de desconhecido exige cuidado.

## Decisão

- Até **3 fotos** por pedido, opcionais, na etapa de revisão.
- A foto é enviada **sozinha**, antes do pedido, e recebe um número. O pedido leva só os números.
  Assim o envio do pedido continua pequeno e repetível (chave de idempotência).
- O navegador reduz a foto (1600 px, JPEG) antes de enviar. Isso corrige a rotação do celular,
  retira os metadados e converte HEIC/WebP. O servidor **não confia nisso**.
- O servidor valida **pelo conteúdo** (só JPEG ou PNG de verdade, até 8 MB e 40 milhões de
  pixels), decodifica, reduz a 1600 px, coloca sobre fundo branco e grava de novo como JPEG.
  Tudo o que estava escondido no arquivo (localização, câmera, texto anexado) não chega ao disco.
- O arquivo fica em **pasta privada** (`MC_UPLOAD_DIR`, padrão `data/uploads`), uma pasta por loja,
  nome aleatório, permissão só do programa. Nada é servido por caminho: a loja abre a foto por
  `GET /api/v1/shop/orders/{id}/photos/{foto}`, com sessão, e o banco confirma que a foto é do
  pedido daquela loja (RLS). Resposta com `nosniff`, sem cache e com `sandbox`.
- O banco guarda só quem enviou, o pedido e o tamanho (`order_photo`, com RLS). Uma foto só muda
  uma vez, de solta para anexada; depois disso não muda nem se apaga (gatilho).
- Limites: 3 fotos soltas por link, 12 envios por 15 minutos por link. Fotos que não entraram em
  pedido são apagadas depois de 24 horas, quando o próximo envio acontece.
- Só cliente com link válido envia; só o dono do link anexa ou remove a própria foto solta.

## Ficou para depois

- **Retenção e apagamento**: as fotos de pedidos recusados, expirados ou antigos ainda não têm
  prazo para sair do disco. Foto de pessoa é dado pessoal. É pré-requisito do piloto e deve
  apagar arquivo e linha junto com os dados do pedido.
- Armazenamento em nuvem (S3) quando houver hospedagem; hoje é disco local.
- Foto não enviada na hora (conexão ruim) não tem fila de reenvio.
- Rotação por EXIF só é corrigida pelo navegador; o servidor, ao receber JPEG cru de celular,
  não gira a imagem.
- Antivírus: a regravação da imagem já descarta o que não é pixel.
