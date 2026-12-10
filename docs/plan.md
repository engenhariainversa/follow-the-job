# Plano: Follow the Job

Pedido do Pedro (áudio no chat do termhub, 10/12/2026): painel para gerenciar as vagas a que se candidata,
com app, CMS e landing, repositório público em `engenhariainversa/follow-the-job` e produção no jarvis em
`*.soupedrogoiano.dev`.

## MVP (entregue)

- **Candidatura**: empresa, vaga, link, local, faixa salarial, data, status, origem (ativo/passivo + detalhe),
  canal de envio (formulário, e-mail, LinkedIn candidatura simplificada, LinkedIn mensagem, indicação,
  WhatsApp, outro + detalhe), currículo enviado, o que respondi, contato, data e resumo da primeira resposta,
  anotações.
- **Follow-ups**: histórico de contatos enviados e recebidos (data, canal, nota). Um contato recebido marca a
  primeira resposta e move "Candidatado"/"Sem resposta" para "Em processo".
- **Alerta de follow-up**: candidatura aberta sem nenhum contato há 7 dias ou mais.
- **Painel**: total, em aberto, com resposta, taxa de resposta, pendências de follow-up; distribuição por status,
  por origem (com taxa de resposta de cada uma) e por canal.
- **Lista** com busca e filtros (status, origem, canal, só pendentes de follow-up).
- **CMS**: conteúdo da landing (hero, destaques, rodapé) com rascunho e publicação; catálogo de currículos
  (nome, versão, idioma, link, observações, arquivar).
- **Landing** pública com o conteúdo publicado no CMS.
- **API GraphQL** com login (JWT), limite de tentativas por IP, erros com código HTTP coerente.
- Deploy contínuo no jarvis, CI de PR em runner do GitHub.

## Backlog (cards no termhub, projeto FTJ)

1. Integração com o termhub pelas APIs (API de runs / MCP para usar LLM): tokens de API, MCP server do Follow
   the Job e uso de LLM via termhub (resumir vaga, sugerir respostas, follow-up).
2. Automação de preencher e enviar formulários de candidatura (navegador automatizado, com revisão humana antes
   do envio).
3. Importar vaga a partir do link (título, empresa, local) com LLM.
4. Upload do arquivo do currículo (hoje é um link).
5. Lembretes de follow-up (e-mail/WhatsApp/notificação do termhub).
6. Importação em lote (CSV/planilha) do histórico de candidaturas.
7. Troca de senha e sessão (logout global) no painel.
8. Backup diário do Postgres de produção.
9. Domínio próprio (quando houver) e SEO da landing.
