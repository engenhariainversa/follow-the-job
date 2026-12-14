# Decisões — FTJ-18

## 2026-12-14 — Login por código no e-mail, troca de e-mail e encerrar sessões

- **Código de 6 dígitos, 10 minutos, 5 tentativas, 5 envios por hora por endereço.** Guardado como HMAC-SHA256
  com o `JWT_SECRET` (não SHA-256 puro: 10^6 códigos possíveis seriam revertidos na hora a partir de um dump).
  Pedir um código novo invalida o anterior. Além disso, limite por IP em memória (10 pedidos e 10 tentativas de
  login a cada 15 minutos), como o login por senha já fazia.
- **Pedido de código não revela se o e-mail tem conta.** A resposta é a mesma; só os limites aparecem como erro.
- **A senha continua como alternativa ("Entrar com senha").** O código é o padrão da tela de login. Manter a
  senha evita ficar trancado fora se o SMTP cair; desligar a senha fica para quando o login com Google
  (FTJ-23) existir como segunda via.
- **SMTP com os mesmos nomes de variável do termhub** (`SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`,
  `SMTP_PASS`, `EMAIL_FROM`), valores copiados no servidor para `/mnt/hd2tb/follow-the-job/.env`, nunca pelo
  GitHub. `EMAIL_FROM` usa o endereço do termhub com o nome "Follow the Job". Em produção `SMTP_HOST` e
  `EMAIL_FROM` são obrigatórios (compose e checagem do deploy); em dev, sem `SMTP_HOST`, o e-mail vai para o log
  do backend.
- **Sessões numa tabela (`sessions`), id no JWT (`sid`).** O guard confere a sessão a cada requisição; encerrar
  vale na hora. Tokens emitidos antes (sem `sid`) continuam valendo até "Encerrar as outras sessões"
  (`users.sessions_revoked_at`): o deploy não derruba ninguém. "Sair" agora também encerra a sessão na API.
- **Troca de e-mail confirmada por código enviado ao endereço novo**, com aviso ao endereço antigo. O e-mail só
  muda depois do código.
- **E-mail real do dono só no `.env` do servidor (`ADMIN_NEW_EMAIL`)**, aplicado uma vez pelo seed (troca o
  usuário `ADMIN_EMAIL` se o novo estiver livre; depois é no-op). Variável nova em vez de trocar `ADMIN_EMAIL`:
  o seed anterior criaria um segundo usuário se o backend reiniciasse antes do deploy.
- **O seed só cria o dono com o banco vazio.** Antes criava sempre que `ADMIN_EMAIL` não existisse; depois de
  uma troca de e-mail pelo painel isso recriaria um segundo usuário no próximo boot.
- **Tela de conta só no app (`/conta`).** O CMS ganhou o mesmo login por código; os usuários ainda são os mesmos
  nos dois (a separação é o FTJ-23).
