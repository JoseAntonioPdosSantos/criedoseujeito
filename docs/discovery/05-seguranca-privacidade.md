# Crie do Seu Jeito — Segurança e Privacidade (discovery)

> **Parcialmente superado** por `12-decisoes-do-cliente.md`, que prevalece.

Data: 2026-12-07 · Status: proposta para revisão. Não é parecer jurídico nem atesta conformidade; itens [VERIFICAR] exigem checagem em fonte ou com especialista. Valores numéricos de limites e prazos são [PREMISSA] iniciais, configuráveis.

## 1. Escopo, ativos e fronteiras

- **Ativos:** dados do cliente final (nome, telefone, endereço, restrições alimentares, textos/fotos do bolo), dados comerciais do tenant (preços, agenda, pedidos, clientes), credenciais e sessões, tokens de link, orçamento de SMS, disponibilidade (capacidade de agenda), reputação da marca.
- **Atores hostis:** anônimo na internet, bot de SMS pumping, portador de link repassado, confeiteira concorrente (tenant legítimo), membro de equipe ou ex-membro, conta Super Admin comprometida, fornecedor comprometido.
- **Fronteiras:** navegador → Next.js → API Spring → PostgreSQL / object storage / provedor de SMS. [PREMISSA] API exposta na mesma origem do front (proxy/BFF); autorização sempre na API, nunca só no Next.js.

## 2. Modelo de ameaças priorizado

P0 bloqueia o lançamento; P1 entra no MVP; P2 pode vir logo após.

| ID | P | Ameaça | Mitigação | Risco residual |
|----|---|--------|-----------|----------------|
| T01 | P0 | Acesso cruzado entre tenants (IDOR, consulta sem filtro, referência a opção de outro tenant) | §5: tenant da sessão, filtro na aplicação, RLS, FK composta, testes com 2 tenants; IDs públicos aleatórios (não sequenciais) | Falha em caminho que fuja da RLS (cache, storage, job) |
| T02 | P0 | Vazamento ou adivinhação do link de atendimento (repasse, logs, preview, histórico) | §4: 256 bits, hash no banco, token no fragmento, sem PII antes do OTP, expiração e revogação | Quem recebe o link vê e altera o rascunho |
| T03 | P0 | SMS pumping / bombardeio de OTP (custo e assédio) | §4.3: limites em camadas, teto global com corte, somente Brasil, desafio anti-bot, OTP só no envio | Abuso até o teto diário |
| T04 | P0 | Força bruta de OTP | 6 dígitos, 5 min, 5 tentativas, um código ativo, contador atômico | SIM swap, número reciclado, engenharia social |
| T05 | P0 | Tomada de conta de confeiteira ou Super Admin | §3: Argon2id, MFA, limitação de login, recuperação de uso único, sessão revogável | Phishing em contas sem MFA |
| T06 | P0 | Manipulação de preço, peso ou data pelo navegador | Cliente envia só IDs de opção e quantidades; servidor recalcula, valida pertencimento e combinações, revalida data em transação; chave de idempotência no envio | Erro de configuração de regra pelo próprio tenant |
| T07 | P0 | XSS armazenado (nome, mensagem do bolo, observações, catálogo, SVG, cor) | Escape do React, sem `dangerouslySetInnerHTML`, CSP restritiva, upload de SVG proibido, cor validada por formato, texto do topper só como nó de texto | Dependência vulnerável |
| T08 | P1 | Pedidos falsos esgotando a agenda | Só pedido com telefone verificado ocupa capacidade, com expiração; limite de pedidos pendentes por telefone | Sabotagem com números reais |
| T09 | P1 | Exposição de arquivos (bucket público, EXIF com GPS) | §7 | URL assinada repassada dentro da validade |
| T10 | P1 | PII em logs, APM, e-mails, analytics | §9: lista de proibidos, mascaramento, teste automatizado | Texto livre inesperado |
| T11 | P1 | Abuso interno (equipe ou suporte exporta base de clientes) | Menor privilégio, exportação só pelo dono, auditoria, revogação imediata de sessões | Cópia manual da tela |
| T12 | P1 | CSRF em sessão por cookie | SameSite=Lax, token anti-CSRF, checagem de `Origin`, GET sem efeito | — |
| T13 | P1 | Link malicioso via perfil social (phishing, open redirect) | Guardar apenas o username (`^[A-Za-z0-9._]{1,30}$`) e montar a URL do Instagram no servidor; `rel="noopener noreferrer"`; sem parâmetro de redirect aberto | Perfil legítimo com conteúdo impróprio |
| T14 | P1 | Segredos expostos / dependência comprometida | Segredos em cofre ou variáveis do ambiente, nunca `NEXT_PUBLIC_*`; secret scanning e análise de dependências na CI | Zero-day |
| T15 | P2 | Raspagem de catálogo e preços; DoS em cotação/disponibilidade | Rate limit por IP e atendimento, cache do conteúdo público por tenant | Preço público é, por definição, visível |
| T16 | P2 | Injeção de fórmula em exportação CSV | Prefixar células iniciadas por `= + - @` | — |

SQL: somente consultas parametrizadas; ordenação e filtros dinâmicos por lista permitida. TLS e HSTS em tudo; backups cifrados e com restauração testada.

## 3. Autenticação de equipe e Super Admin

**Comum**
- E-mail verificado + senha com Argon2id (parâmetros conforme recomendação OWASP vigente [VERIFICAR]); mínimo de 12 caracteres, sem regras de composição, bloqueio de senhas vazadas/comuns.
- Sessão opaca no servidor (Spring Session em PostgreSQL), cookie `__Host-`, `HttpOnly`, `Secure`, `SameSite=Lax`. Sem JWT em `localStorage`. Rotação do ID no login e na elevação.
- Login: atraso progressivo após 5 falhas por conta+IP em 15 min; resposta e tempo uniformes; sem bloqueio permanente (evita negar acesso a terceiros).
- Recuperação: token aleatório de uso único, hash no banco, 30 min; resposta idêntica exista ou não a conta; ao redefinir, revoga todas as sessões e notifica. Não recuperar conta por SMS.
- Convite de equipe: uso único, 72 h, preso ao e-mail e ao tenant; remover membro derruba as sessões na hora.

**Confeiteira e equipe:** sessão de 12 h ociosa / 14 dias absoluta (uso em celular na cozinha). MFA TOTP/passkey disponível; obrigatoriedade em D-SEC-04. Reautenticação para exportar clientes, mudar e-mail/senha/MFA e gerir equipe.

**Super Admin**
- Conta separada (não é membership de tenant), criada por comando operacional, sem cadastro público. MFA obrigatório (passkey preferida, TOTP aceito) com códigos de recuperação.
- Host, cookie e cadeia de filtros próprios; sessão de 15 min ociosa / 8 h absoluta; reautenticação para suspender, excluir ou acessar dados de tenant.
- Sem personificação no MVP. Por padrão vê cadastro do tenant, plano e métricas agregadas, **não** clientes nem pedidos. Suporte excepcional: somente leitura, com motivo, prazo (1 h), auditoria e aviso ao tenant; restrições alimentares permanecem ocultas.

## 4. Link de atendimento, sessão do cliente e OTP

### 4.1 Link
- Token de 32 bytes de CSPRNG (base64url). No banco, somente SHA-256 (alta entropia dispensa hash lento). O link é exibido na criação; "reenviar" gera novo token e invalida o anterior.
- Formato: `https://<dominio>/<slug>/a#<token>`. O fragmento não vai para o servidor, logs de acesso, `Referer` nem prévia do WhatsApp. O front troca o token por sessão via `POST` e o remove da barra com `history.replaceState`. `Referrer-Policy: no-referrer`, `noindex`, sem scripts de terceiros nessa rota.
- Vínculos: tenant, atendimento, telefone esperado (quando informado), estado, `expires_at`, `revoked_at`.
- Estados: `ATIVO → ENVIADO` (rascunho congelado; ver status exige telefone verificado); `ATIVO → EXPIRADO | REVOGADO`.
- Validade padrão 7 dias (faixa 1–30), nunca além da data desejada. Inválido, expirado ou revogado: mesma mensagem neutra, orientando a pedir novo link; nenhum dado do atendimento.
- Abrir não consome o link: o cliente pode trocar do navegador interno do WhatsApp para outro; o rascunho fica no servidor.

### 4.2 Sessão do cliente (dois níveis)
| Nível | Obtido por | Permite | Validade |
|-------|-----------|---------|----------|
| C0 | token válido | ver catálogo, editar rascunho, cotar; **sem** PII pré-preenchida (telefone mascarado) | até expirar o link; revogação corta na requisição seguinte |
| C1 | C0 + OTP no telefone | enviar pedido, ver/acompanhar esse pedido, dados de contato e entrega | 30 min ociosa / 24 h absoluta |

Cookie próprio, opaco, `HttpOnly`/`Secure`/`SameSite=Lax`, restrito a um atendimento. Telefone sozinho nunca dá acesso: não existe "ver meus pedidos" só com número e OTP no MVP (número reciclado herdaria histórico). Não há identidade de cliente compartilhada entre tenants.

### 4.3 OTP
**Canal (tensão 1):** SMS por provedor transacional atrás de uma interface, pedido somente no envio final. Fallback sem custo: o cliente toca em um `wa.me` que envia à confeiteira um código curto (nunca o token); ela confere o número remetente e marca "telefone confirmado" (auditado). Enquanto isso o pedido fica "aguardando verificação" e não ocupa agenda. Automação não oficial de WhatsApp: descartada (risco de banimento e de custódia de sessão). E-mail não substitui a verificação de telefone.

| Controle | Limite [PREMISSA] |
|----------|-------------------|
| Código | 6 dígitos CSPRNG, 5 min, uso único; guardado como HMAC com chave do servidor |
| Verificação | 5 tentativas por código; 10 falhas por telefone em 24 h bloqueiam o SMS por 24 h (resta o fallback) |
| Reenvio | intervalo de 60 s, depois 120 s; novo código invalida o anterior |
| Por telefone | 3 envios/h e 5/24 h, somando todos os tenants |
| Por atendimento | 5 envios no total |
| Por IP | 10/h, 30/24 h (folga por CGNAT móvel); desafio anti-bot a partir do 2º envio e sempre na entrada pública |
| Por tenant | 50/dia (ajustável por plano) |
| Plataforma | teto diário [FICTÍCIO: 500]; alerta em 50% e 80%, corte em 100% |
| Números | somente celular brasileiro válido em E.164; bloquear demais destinos também no console do provedor |

- Contadores atômicos no PostgreSQL (sem Redis no MVP) e incrementados **antes** de chamar o provedor; timeout não gera reenvio automático.
- Detecção de pumping: queda da taxa envio→verificação (alerta abaixo de 50% na hora) e concentração em faixas de numeração.
- Com telefone pré-cadastrado pela confeiteira, o SMS vai só para ele; trocar o número exige novo link. Isso reduz muito a superfície de abuso.
- Texto do SMS: marca, código, "não compartilhe"; sem links nem dados do pedido.
- Custo mensal = pedidos × envios médios por pedido × preço unitário [VERIFICAR com provedores]; definir se entra no plano ou é repassado.

## 5. Isolamento multi-tenant

### 5.1 Aplicação
- Origem do tenant: equipe → membership validada na sessão a cada requisição; cliente → atendimento da sessão; público → slug, só leitura de dados publicados; job → registro do próprio job. `tenant_id` em corpo, query ou header é ignorado/rejeitado.
- `TenantContext` obrigatório; repositórios com escopo (ex.: `@TenantId` do Hibernate; SQL nativo não é filtrado e precisa de revisão). Recurso de outro tenant responde 404.
- Autorização por papel **e** por objeto no serviço. DTOs explícitos (sem mass assignment).
- Chaves de cache, de objeto no storage, de idempotência e unicidades incluem o tenant.

### 5.2 RLS no PostgreSQL (recomendada desde a primeira migração)
Papéis: `mc_owner` (Flyway, dono das tabelas, não usado em runtime); `mc_app` (runtime: `NOSUPERUSER NOBYPASSRLS`, não dono, só DML); `mc_platform` (datasource separado do Super Admin, grants e policies próprios, sem `BYPASSRLS`).

```sql
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON orders TO mc_app
  USING      (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
-- início de TODA transação:
SELECT set_config('app.tenant_id', :tenant, true);   -- true = local à transação
```

**Armadilhas a tratar**
- Pool: `SET` de sessão sobrevive à devolução da conexão ao Hikari e vaza para a próxima requisição. Usar apenas escopo de transação, aplicado pelo gerenciador de transações; sem tenant, a policy não retorna nada (falha fechada). `NULLIF` é necessário porque a variável pode voltar como string vazia. Compatível com PgBouncer em modo transação.
- Consultas fora de transação (autocommit) e `open-in-view`: desligar OSIV e exigir transação.
- Superusuário e `BYPASSRLS` ignoram RLS; o dono também, sem `FORCE`. A aplicação deve falhar no boot se o papel de runtime tiver esses atributos.
- Com `FORCE`, migração de dados do Flyway sem tenant altera zero linhas em silêncio: backfill deve iterar por tenant e conferir contagens.
- Checagens de FK e unicidade não passam pela RLS: usar FK composta `(tenant_id, id)` e `UNIQUE (tenant_id, ...)`.
- Views executam com direitos do dono (usar `security_invoker`); views materializadas não têm RLS; revisar `SECURITY DEFINER`; não conceder `TRUNCATE`.
- Descoberta antes de haver tenant (token, login, slug): tabelas de roteamento mínimas, sem PII e sem RLS (ex.: `hash do token → tenant_id, atendimento_id`).
- `@Async`, eventos e agendados não herdam o contexto: passar o tenant explicitamente, uma transação por tenant.

## 6. Matriz de permissões

[PREMISSA] Papéis de equipe: Dona, Atendimento, Produção. C = cria, L = lê, E = edita, — = sem acesso.

| Recurso | Super Admin | Dona | Atendimento | Produção | Cliente C0 | Cliente C1 |
|---------|-------------|------|-------------|----------|------------|------------|
| Empresas: aprovar, suspender, plano | CLE | L (a própria) | — | — | — | — |
| Perfil, Instagram, marca | L | CLE | L | L | L (público) | L (público) |
| Catálogo e disponibilidade | — | CLE | L, E (bloquear datas) | L | L (publicado) | L (publicado) |
| Regras de preço | — | CLE | L | — | só cotação | só cotação |
| Links de atendimento | — | CLE, revoga | CLE, revoga | — | próprio rascunho | próprio |
| Pedidos | — | LE, confirma, preço final | LE, confirma; preço final só se delegado | L, status de produção | cria rascunho | envia, L o próprio |
| Contato e endereço do cliente | — | LE | LE | L (só entrega do dia) | — | LE os seus até o envio |
| Restrições alimentares | — | L | L | L | informa no rascunho, sem reexibir após sair | L as suas |
| Exportar ou anonimizar clientes | — | sim | — | — | — | solicita |
| Equipe | — | CLE | — | — | — | — |
| Métricas | agregadas | do tenant | — | — | — | — |
| Auditoria | plataforma | do tenant | — | — | — | — |

Negar por padrão. Tenant suspenso: links e página pública indisponíveis, equipe sem escrita, exportação preservada.

## 7. Uploads

- Origens: logo e fotos de catálogo (públicas após processamento); foto de referência do cliente (privada; ver D-SEC-05).
- Aceitar JPEG, PNG e WebP (HEIC: avaliar conversão); **sem SVG, PDF ou arquivos compactados**. Validar por conteúdo (magic bytes e decodificação), não por extensão. Até 8 MB e 40 MP; até 3 fotos por pedido.
- Fluxo: autorização → URL de envio de curta duração com restrição de tamanho [VERIFICAR suporte do provedor] → quarentena → recodificação no servidor (remove EXIF/GPS) → publicação. Nome aleatório sob prefixo do tenant; nome original não vira caminho.
- Bucket privado; leitura por URL assinada de 5 min emitida após autorização; domínio de mídia separado, `nosniff`. Rate limit e cota por tenant; órfãos apagados em 24 h. Biblioteca de imagem atualizada e com limite de memória.

## 8. LGPD

### 8.1 Papéis (a validar)
- **Confeiteira: controladora** dos dados dos seus clientes. **Crie do Seu Jeito: operadora**, agindo sob contrato/instruções (cláusulas de tratamento no termo de uso).
- **Crie do Seu Jeito: controladora** de contas de confeiteiras e equipe, cobrança, logs de segurança, antiabuso e métricas próprias.
- Usar dados de cliente final para fins da plataforma (marketing, base cruzada entre lojas) mudaria o papel: **proibido no MVP**.
- Publicar suboperadores (hospedagem, storage, SMS, e-mail, anti-bot); avaliar transferência internacional [VERIFICAR]. Aviso de privacidade no fluxo do cliente, identificando a loja e a plataforma.

### 8.2 Finalidades, bases e retenção (tudo [VERIFICAR] com jurídico)
| Dado | Base proposta | Retenção [PREMISSA] |
|------|---------------|---------------------|
| Rascunho não enviado | procedimentos preliminares a contrato | 30 dias após expirar o link |
| Nome, telefone, endereço, pedido | execução de contrato / preliminares | PII por 12 meses após a entrega; depois anonimizar |
| Registro comercial/fiscal do pedido | obrigação legal ou exercício de direitos | prazo a definir pelo jurídico, sem PII dispensável |
| Restrições e alergias | consentimento específico e destacado | 30 dias após a entrega |
| Fotos de referência | contrato; consentimento se houver pessoas | 90 dias após a entrega |
| OTP e contadores antiabuso | legítimo interesse / prevenção a fraude | código: minutos; contadores: 30 dias |
| Logs de aplicação / de acesso | segurança / obrigação legal (Marco Civil) [VERIFICAR] | 30 dias / 6 meses |
| Auditoria | exercício de direitos, segurança | 12 meses |
| Conta de tenant encerrado | contrato | 30 dias para exportar, depois eliminar |
| Marketing ao cliente | consentimento opcional, desmarcado | até revogar (fora do MVP) |

Backups expiram em 30 dias; manter registro de exclusões para reaplicar após restauração.

**Decisão de arquitetura:** o snapshot imutável do pedido guarda opções, preços e regras. PII, texto livre e restrições ficam em tabelas separadas, anonimizáveis sem alterar o snapshot.

### 8.3 Dado sensível e crianças (tensão 6)
- Alergia ou restrição pode revelar saúde (e algumas dietas, convicção religiosa): tratar como sensível.
- Campo opcional, por pedido (não vira perfil), com consentimento destacado e registrado (versão do texto, data). Sem consentimento, não grava e orienta a falar com a loja. "Nada informado" nunca significa "sem alergias".
- Fora de logs, analytics, URLs, e-mails, SMS, mensagens `wa.me` e visão do Super Admin; cifrado na aplicação; purga automática.
- Exibir alergênicos do catálogo é informação do produto, não dado pessoal; sem prometer ausência de contaminação cruzada.
- Bolos infantis trazem nome, idade ou foto de criança: coletar só o necessário à decoração, informado pelo responsável, sem uso em portfólio sem autorização específica [VERIFICAR art. 14].

### 8.4 Direitos e incidentes
- Titular pede à loja (controladora); a plataforma encaminha o que receber e oferece ferramentas: localizar por telefone dentro do tenant, exportar (JSON/CSV), corrigir, anonimizar, revogar consentimento. Verificar identidade antes (OTP ou confirmação pelo número). Prazos legais [VERIFICAR].
- Exclusão respeita retenções obrigatórias, informando o que fica e por quê.
- Plano de incidente antes do lançamento: contenção, revogação em massa de links/sessões, avaliação, aviso aos controladores e, quando cabível, à ANPD e aos titulares (prazos [VERIFICAR] na regulamentação vigente). Definir canal/encarregado [VERIFICAR dispensa para agente de pequeno porte].

## 9. Auditoria e logs

- **Auditoria** (tabela append-only; runtime só `INSERT`/`SELECT`): quem, papel, tenant, ação, alvo, quando, IP, request ID, motivo, resultado. Antes/depois apenas de campos não pessoais.
- Eventos: login e falhas relevantes, MFA, recuperação, equipe/papéis, criar/revogar link, verificação manual de telefone, confirmação e preço final, mudança de preço/capacidade, exportação/anonimização, consentimento, aprovação/suspensão de tenant, todo acesso de Super Admin a dado de tenant.
- **Logs:** nunca senha, token de link ou sessão, OTP, `Authorization`/cookies, telefone completo (mascarar), endereço, restrições, texto livre, corpo de requisição ou URL assinada. Registrar IDs, tenant e request ID. Mesma limpeza em APM e rastreio de erros; sem session replay no fluxo do cliente.
- Alertas: negações cross-tenant, pico de 401/404 em links, consumo de SMS, exportações, login de Super Admin.

## 10. Testes negativos obrigatórios (critério de aceite na CI)

Integração com PostgreSQL real e **papel `mc_app`** (teste como superusuário passa mesmo sem RLS), sempre com tenants A e B.

1. A lê, altera, apaga ou lista recurso de B por ID, em todos os endpoints: 404, sem efeito.
2. `tenant_id` forjado em corpo/header/query não muda o escopo; opção de catálogo de B em pedido de A é rejeitada.
3. SQL direto sem `app.tenant_id` retorna zero; `INSERT` com tenant alheio falha.
4. Pool de tamanho 1: requisição de A seguida de B ou anônima não herda contexto, inclusive após exceção e rollback.
5. Toda tabela com `tenant_id` tem RLS habilitada e forçada (teste de catálogo do banco).
6. Token alterado, expirado, revogado ou substituído: mesma resposta; revogação derruba sessão aberta.
7. C0 não lê PII nem envia pedido; C1 de um atendimento não acessa outro.
8. OTP: 6ª tentativa, código vencido, reutilizado, anterior ao reenvio ou de outra sessão falham; chamadas paralelas não ultrapassam limites.
9. Limites por telefone, IP, tenant e global bloqueiam sem chamar o provedor; número estrangeiro é recusado.
10. Preço, peso ou total enviados pelo cliente são ignorados; envio duplicado não cria dois pedidos nem consome duas vagas.
11. Cada papel da matriz tenta cada ação negada: 403/404; membro removido perde acesso imediato.
12. Super Admin sem MFA não entra; sessão de tenant não acessa rotas administrativas.
13. Upload: SVG, executável renomeado, bomba de pixels e arquivo grande são rejeitados; saída sem EXIF; objeto de B inacessível a A.
14. Payloads de XSS aparecem inertes; mutação sem CSRF ou com `Origin` alheio falha.
15. Logs de um fluxo completo não contêm token, OTP, telefone completo nem restrições.
16. Anonimização remove PII e preserva valores do snapshot.

Antes do piloto: revisão manual de autorização e, se houver orçamento, teste de invasão independente.

## 11. Decisões em aberto

| ID | Pergunta | Opções | Recomendação | O que muda no produto |
|----|----------|--------|--------------|-----------------------|
| D-SEC-01 | Como verificar o telefone? | (a) SMS + fallback manual; (b) só manual via WhatsApp; (c) API oficial de autenticação do WhatsApp já no MVP | (a); (b) serve a um piloto sem custo | custo por pedido, atrito no envio, trabalho da confeiteira, escopo de integração |
| D-SEC-02 | Quem pode iniciar um pedido (tensão 2)? | (a) só link gerado pela loja; (b) também entrada pública no mini-site | (a) no MVP; (b) depois, desligada por padrão, criando o mesmo "atendimento" | aquisição de clientes, superfície de abuso de SMS e agenda |
| D-SEC-03 | Telefone obrigatório ao gerar o link? | (a) obrigatório; (b) opcional | (a) | um passo a mais para a loja; muito menos repasse e abuso |
| D-SEC-04 | MFA para a dona da loja? | (a) opcional; (b) obrigatório | (a) com incentivo; obrigatório para exportar clientes | atrito no onboarding versus risco de tomada de conta |
| D-SEC-05 | Cliente envia foto de referência no MVP? | (a) não, manda pelo WhatsApp; (b) sim | (a) | elimina upload anônimo, moderação, direitos de imagem e retenção |
| D-SEC-06 | Coletar restrições alimentares? | (a) campo opcional com consentimento; (b) não coletar, só avisar para falar com a loja | (a), se o jurídico validar; senão (b) | segurança alimentar versus tratamento de dado sensível |
| D-SEC-07 | Equipe no MVP? | (a) só a dona; (b) três papéis | (b) se o piloto tiver equipes; modelar papéis desde já | telas de convite e gestão, volume de testes |

Pendências externas antes do lançamento: revisão jurídica (papéis, bases, prazos, termos, DPA), escolha do provedor de SMS (preço, bloqueio geográfico, alertas) e da região de hospedagem.
