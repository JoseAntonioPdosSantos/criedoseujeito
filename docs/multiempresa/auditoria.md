# Auditoria independente e correções

Uma revisão de segurança, feita por um segundo agente só com leitura do código, depois da primeira versão. Cada
achado foi conferido no código antes de corrigir.

| # | Gravidade | Achado | Correção | Prova |
|---|---|---|---|---|
| 1 | Alta | Transferir uma loja bloqueada a "limpava" | Recusada no convite e no aceite (bloqueio, suspensão, caso aberto) | `TestTransferAndRevocationLeaveNothingBehind` |
| 2 | Alta | O antigo dono seguia como responsável em quatro consultas | Só vínculo ativo | revisão de código |
| 3 | Média | Selo de CNPJ do antigo dono permanecia | Selo só do CNPJ declarado hoje | revisão de código |
| 4 | Média | Corte do WhatsApp e da chave podia falhar calado | Chave na própria transação; WhatsApp independente da requisição, com aviso | revisão de código |
| 5 | Média | Contatos pessoais ficavam publicados na loja transferida | Limpos | `TestTransferAndRevocationLeaveNothingBehind` |
| 6 | Média | Trocar o CPF não desfazia a prova nas outras lojas | Desfaz em todas | revisão de código |
| 7 | Média | Convites sobreviviam à troca de senha e à remoção | Revogados | `TestTransferAndRevocationLeaveNothingBehind` (remoção) |
| 8 | Baixa | Entrar de novo perdia a loja do endereço | O endereço é mantido | navegador |
| 9 | Baixa | Sem e-mail, o link revelava se havia conta | Não revela | revisão de código |
| 10 | Baixa | Duas contas do mesmo CPF podiam disputar a última vaga | Trava pelo documento comprovado | revisão de código |
| 11 | Baixa | Contas antigas sem linha de identidade ficavam sem a prova | Criada na migração e na confirmação | `TestExistingShopsEachGetTheirCompany` |
| 12 | Baixa | E-mail mascarado podia ser reconstruído pela busca | Só e-mail completo; leitura do mapa auditada | revisão de código |
| 13 | Baixa | Rede validada podia mudar de nome sozinha | Renomear bloqueado enquanto há rede | revisão de código |

"Revisão de código" quer dizer que não há teste específico para aquele achado.

Sem problema, segundo a revisão: conferência da loja por requisição, IDOR nas rotas de empresa/equipe/rede, elevação
de papel, uso único e prazo dos convites, CSRF, XSS nas telas novas, papel de plataforma e migração sem concessão
nova ao papel da aplicação além de `app_user.last_tenant_id`. A análise de concorrência foi estática.
