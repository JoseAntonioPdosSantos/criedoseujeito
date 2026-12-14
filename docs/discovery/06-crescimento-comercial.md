# Crie do Seu Jeito — Crescimento e comercial (discovery)

> Seu bolo. Sua criação. Sua experiência. · Data: 2026-12-07 · Nada aqui foi validado com usuárias nem pesquisado em fontes externas.

## 1. Posicionamento
- **Cliente pagante** [PREMISSA]: confeiteira solo ou ateliê pequeno que vende bolo por encomenda e orça por conversa no WhatsApp.
- **Dor a testar:** orçamento em idas e vindas, pedido incompleto, data prometida sem conferir a agenda, cliente que não visualiza o resultado.
- **Promessa:** "Sua cliente monta o bolo e você recebe o pedido completo, com data e estimativa, para confirmar."
- **Diferenciais, em ordem:** pedido estruturado (valor para ela); prévia visual (valor para a cliente e argumento de venda); marca do ateliê em primeiro plano.
- **Não é:** marketplace, delivery, meio de pagamento nem ERP. Sem vitrine que compare confeiteiras no MVP.
- **Não prometer:** aumento de vendas, bolo idêntico à prévia (é ilustrativa) ou integração oficial com WhatsApp/Instagram.

## 2. Onboarding e ativação
Cadastro → aprovação do Super Admin → assistente guiado → link de teste → publicação.

| Passo | Mínimo para publicar |
|---|---|
| Ateliê | nome, slug, WhatsApp, cidade/área, retirada e/ou entrega |
| Catálogo | modelo inicial editável: 1 formato, tamanhos, massas, recheios, cobertura |
| Preço | valores preenchidos por ela (o modelo vem sem preço) e conferência de um bolo de exemplo |
| Agenda | dias, janelas, antecedência mínima, capacidade |
| Alergênicos | revisão obrigatória por ingrediente; o modelo não presume ausência |
| Perfil | foto, texto curto, Instagram opcional |
| Teste | ela monta e envia um pedido de teste, marcado e fora das métricas |

- **Ativada:** publicou e recebeu o 1º pedido real. **Retida** [PREMISSA]: gerencia pedidos pela plataforma em 4 semanas distintas das 8 primeiras.
- **Maior risco:** cadastrar catálogo e preço. Nos pilotos, oferecer configuração assistida e cronometrar; autosserviço só depois de saber onde travam.
- Aprovação sem prazo mata a ativação: ela configura enquanto aguarda; só a publicação fica bloqueada.

## 3. WhatsApp e perfil público
**Duas entradas, um só tipo de atendimento** (resolve link único x entrada espontânea):

| | Convite (confeiteira gera) | Perfil público `/{slug}` |
|---|---|---|
| Origem | `invite` | `public` |
| Token | criado na geração, vinculado ao telefone informado | criado ao iniciar a montagem; telefone vinculado na verificação |
| Uso | conversa já em andamento | bio, indicação, QR |

- Compartilhamento: botão que abre o WhatsApp com texto e link (`wa.me`) [VERIFICAR] ou share nativo; "copiar link" como alternativa. Quem envia é a confeiteira; "enviado" não significa entregue.
- O slug é público; o token não. Link encaminhado não expõe dados pessoais antes da verificação.
- A pré-visualização de links por mensageiros não pode consumir o token nem contar como abertura.
- Link expirado/revogado: tela neutra, com contato do ateliê e opção de pedir novo link.
- Perfil: capa, fotos reais, como funciona, antecedência, área atendida, alergênicos, CTA "Montar meu bolo", Instagram. Com agenda fechada, informar em vez de deixar montar e falhar no fim.

**Verificação de telefone (OTP)**
- Recomendado: **SMS**, só no envio final (o custo recai sobre quem chegou ao fim). Provedor, preço e entregabilidade [VERIFICAR].
- Fallback: após falha, a cliente envia ao WhatsApp do ateliê uma mensagem pronta com código do pedido; a confeiteira confere o número remetente e marca como verificado. Até lá o pedido fica "aguardando verificação" e não pode ser confirmado nem reserva capacidade.
- Obrigatório: validade curta, limite de reenvios e tentativas por telefone/IP/tenant e teto de gasto (abuso de SMS).
- API oficial do WhatsApp: fase posterior, com consentimento, templates e regras da Meta [VERIFICAR].

**Agenda, preço e dados (impacto comercial)**
- Texto do envio: "solicitação enviada", nunca "reservado". Prazo de resposta visível ao enviar [PREMISSA]; a regra de hold é da área de pedidos/arquitetura.
- Exibir "valor estimado" e a política de variação antes do envio.
- Alergias: coletar só o necessário ao pedido; nunca em analytics nem em marketing. Enquadramento LGPD [VERIFICAR].

## 4. Instagram
- A confeiteira informa @usuário ou URL; guardar o **username normalizado** e derivar `https://www.instagram.com/<username>/`.
- Aceitar só host `instagram.com`/`www.instagram.com` com um segmento de perfil; remover query/fragmento; rejeitar posts, reels, outros hosts e encurtadores. Regras de caracteres do username [VERIFICAR].
- Configuração: habilitado, rótulo (padrão "Ver nosso Instagram", com limite de tamanho) e locais: perfil, configurador, confirmação.
- Padrão sugerido: ligado no perfil e na confirmação, **desligado no configurador** (evita fuga no meio da montagem).
- `target="_blank" rel="noopener noreferrer"`; sem redirecionamento automático; sem prometer DM ou mensagem pré-preenchida.
- Navegadores embutidos (Instagram, WhatsApp) podem tratar nova aba e armazenamento de outro modo [VERIFICAR em aparelhos]: salvar o rascunho no servidor, vinculado ao atendimento.

## 5. Eventos de funil
| Evento | Dispara quando | Propriedades além das comuns |
|---|---|---|
| `link_generated` / `link_shared_click` | convite criado / botão de envio tocado | canal |
| `link_opened` | página renderizada e ativa no navegador | estado do link |
| `config_started` | primeira escolha (data ou modalidade) | modalidade |
| `step_completed` | cada etapa | etapa |
| `config_completed` | revisão exibida | faixa de valor |
| `otp_requested` / `otp_verified` / `otp_failed` | verificação | canal, motivo |
| `order_submitted` | aceito pelo servidor | antecedência em dias |
| `order_confirmed` / `order_declined` | ação da confeiteira | motivo, tempo de resposta |
| `instagram_clicked` | toque no CTA | local |

- Comuns: tenant (definido no servidor), id pseudônimo do atendimento, origem, horário. Sem nome, telefone, token, alergias ou texto livre; token fora de logs, referrer e analytics.
- Eventos de pedido saem do servidor. Medir por origem (`invite` x `public`); pedidos de teste excluídos.
- Principais: envio/início, confirmação/envio, tempo até resposta, queda por etapa.

**Retenção, indicação e prova social (pós-MVP, salvo o primeiro item):** QR e link para bio no MVP; depois "repetir bolo", lembrete de data comemorativa (somente com consentimento), indicação entre confeiteiras e depoimentos/fotos com autorização.

## 6. Planos e cobrança (hipóteses, sem preços)
| Hipótese | Prós | Contras |
|---|---|---|
| A. Assinatura única | simples de vender e construir | não acompanha o porte |
| B. Faixas por recursos e equipe | previsível; expansão natural | exige controle de permissões por plano |
| C. Faixas por volume de pedidos | acompanha o valor gerado | pune sazonalidade e incentiva pedir por fora |

- Recomendação: piloto gratuito ou com condição de fundadora, depois **A**; evoluir para B com dados de uso. Sem comissão por pedido (não há pagamento a interceptar).
- Nunca interromper a cliente por limite ou inadimplência: avisar a confeiteira, dar carência, bloquear novos links e honrar atendimentos abertos. Sempre permitir exportar pedidos. Suspensão por abuso é exceção.
- Cobrança no MVP: **fora da plataforma** (ex.: Pix ou boleto emitido manualmente); Super Admin registra plano, vencimento e status. Nota fiscal e obrigações [VERIFICAR].
- Sinal: campo opcional preenchido pela confeiteira ("sinal combinado": valor, data, observação), declaratório, sem processamento nem recibo.
- Custos variáveis a modelar antes do preço: SMS, armazenamento/tráfego de imagens, suporte e configuração assistida.

## 7. Lacunas comerciais
1. Disposição a pagar e alternativas já usadas (formulários, catálogo do WhatsApp, concorrentes): sem pesquisa [VERIFICAR].
2. Canal de aquisição de confeiteiras e custo de suporte por conta.
3. Termos de uso, privacidade, papéis LGPD (plataforma x confeiteira) e responsabilidade por alergênicos [VERIFICAR com jurídico].
4. Cancelamento, remarcação e não comparecimento: política por ateliê, exibida antes do envio.
5. Notificação de pedido novo sem API do WhatsApp: e-mail e painel podem passar despercebidos; testar no piloto.
6. Direitos de fotos e de temas/personagens licenciados pedidos como decoração.

## 8. Nome "Crie do Seu Jeito": risco a verificar
Disponibilidade **não verificada**. Não investir em identidade, domínio impresso ou divulgação antes de:
- [ ] INPI: busca de marca idêntica e semelhante (inclusive "Meu Cake", "MyCake") nas classes aplicáveis a software/SaaS e, se couber, alimentos [VERIFICAR com especialista].
- [ ] Domínios `.com.br` e `.com`.
- [ ] Usuários no Instagram, TikTok, Facebook e YouTube; lojas de aplicativos.
- [ ] Confeitarias ou softwares já operando com nome igual ou parecido.

Risco adicional: nome descritivo pode ter proteção fraca [VERIFICAR]. Manter nome e domínio configuráveis e ter 2 alternativas.

## 9. Validação com confeiteiras piloto
Amostra e metas são [FICTÍCIO], para calibrar com o responsável.

| Fase | O que fazer | Seguir se |
|---|---|---|
| 0. Entrevistas (2 sem.) | 8–10 confeiteiras; reconstruir os últimos pedidos reais; coletar regras de preço | ≥6 relatam a dor e o modelo de preço cobre a maioria delas |
| 1. Protótipo (2 sem.) | 5 confeiteiras e 8 clientes, em celular | ≥6 clientes concluem sem ajuda |
| 2. Piloto fechado (6–8 sem.) | 3–5 ateliês, configuração assistida, pedidos reais | ≥3 ativas; envio/início ≥35%; resposta mediana <24h |
| 3. Cobrança | oferecer assinatura ao fim do piloto | ≥3 aceitam pagar |

Registrar baseline antes (tempo por orçamento, mensagens por pedido) e comparar. Perguntar sobre preço só após o uso. Incluir ao menos um período de data comemorativa, se o calendário permitir.

## 10. Decisões em aberto
| ID | Pergunta | Opções | Recomendação | O que muda |
|---|---|---|---|---|
| GC-01 | Canal do OTP | SMS; API oficial do WhatsApp; só manual | SMS com fallback manual | custo, integração, estado "aguardando verificação" |
| GC-02 | Entrada espontânea no MVP? | só convite; ambos; só público | ambos, com opção "somente convite" por ateliê | perfil público, antiabuso, agenda |
| GC-03 | Cobrança da assinatura | manual externa; gateway recorrente | manual no piloto | módulo subscription e escopo |
| GC-04 | Modelo de plano | A; B; C | A, evoluindo para B | limites e permissões |
| GC-05 | Registrar sinal? | não; campo declaratório; controle financeiro | campo declaratório | dados do pedido, responsabilidade |
| GC-06 | Público-alvo inicial | solo; ateliê com equipe | solo/pequeno | prioridade de equipe e permissões |
| GC-07 | Aviso de pedido novo | painel + e-mail; + SMS; + push web | painel + e-mail, medir no piloto | módulo notification, custo |
| GC-08 | Nome definitivo | manter; trocar | decidir após a seção 8 | marca, domínio, URLs |
