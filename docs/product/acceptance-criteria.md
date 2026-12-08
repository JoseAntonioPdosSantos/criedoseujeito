# Critérios de Aceite do MVP

## Cliente

-   Jornada utilizável em smartphones a partir de 360px de largura.
-   Data, horário e entrega/retirada selecionáveis.
-   Prévia visual atualiza ao alterar formato, massa, recheio, cobertura
    e decoração.
-   Preço estimado e peso aparecem de forma persistente.
-   Resumo corresponde à configuração selecionada.
-   Rascunho não se perde ao navegar entre etapas.
-   Link expirado/revogado apresenta orientação segura.
-   Pedido só é enviado após validações e revalidação da
    disponibilidade.
-   Instagram abre em nova aba e preserva a página/rascunho.

## Confeiteira

-   Pode configurar catálogo e opções.
-   Pode definir regras de cobrança.
-   Pode configurar calendário e capacidade.
-   Pode ativar/desativar Instagram e editar URL/CTA.
-   Pode revisar e confirmar pedido.
-   Alterações de catálogo não reescrevem pedidos antigos.

## Super Admin

-   Pode aprovar, suspender e reativar empresas.
-   Pode visualizar indicadores globais sem expor dados indevidos.
-   Ações administrativas são auditadas.

## Segurança

-   Usuário de tenant A não acessa dados do tenant B.
-   Token não é previsível e pode expirar/revogar.
-   OTP tem limite de tentativas e validade.
-   Uploads são validados.
-   Segredos não são versionados.

## Qualidade

-   Testes automatizados de preço, disponibilidade concorrente,
    autorização e fluxo de pedido.
-   Testes E2E mobile.
-   Acessibilidade básica validada.
-   Estados de erro e rede lenta tratados.
