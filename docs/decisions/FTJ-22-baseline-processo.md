# Decisões — FTJ-22

## 2026-12-10 — Processo do agente e formato de decisões

- **`CLAUDE.md` segue o modelo da skill `monorepo-setup`, mantendo as regras próprias do repo.** Entraram o
  processo do agente (spec → plano → PR → produção, parar só em decisão de produto ou bloqueio real), regras
  de env, migrations aditivas, build/testes e trabalho em paralelo. Ficaram as regras do repo público
  (`deploy.yml` sem gatilho de PR, nada de dado real) e o `useFormAction`.
- **Merge só com autorização do Pedro.** O modelo da skill deixa o dono escolher entre o agente mesclar ou
  a automação; aqui a política é "pr": o agente abre o PR com CI verde e espera, porque merge na `main`
  publica em produção.
- **Decisões em `docs/decisions/`, um arquivo por card.** O antigo `docs/decisions.md` virou
  `docs/decisions/MVP-criacao-do-projeto.md` sem mudança de conteúdo, para não reescrever história.
- **README de lições no formato da skill**, com o campo "Como evitar" e a busca no `search_memory` do termhub.
- **`.claude/worktrees/` no `.gitignore`**: os agentes em paralelo criam worktrees dentro do checkout.
