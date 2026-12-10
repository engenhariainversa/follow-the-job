# Teste E2E pega o `role=alert` errado no Next

**Sintoma:** `page.waitForSelector('[role=alert]')` retorna na hora com `textContent` vazio, antes de a server
action responder; o resto do teste dispara cliques com o form ainda pendente.

**Causa:** o Next injeta o `next-route-announcer` com `role="alert"` (aria-live) em toda página.

**Correção:** mirar o elemento da página: `p[role=alert]` / `p[role=status]`.

**Evidência:** corrigido · E2E local de 10/12/2026
