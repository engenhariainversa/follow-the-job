# Overlay com `networks: !reset [default]` passa local e falha no runner do GitHub

**Sintoma:** no job `production-images`, `docker compose ... -f deploy/docker-compose.ci.yml build` falhou em 0 s
com `service "app" refers to undefined network proxy: invalid compose project`. O mesmo comando passava no
jarvis (Compose v5) e o `config` mostrava os serviços só na rede `default`.

**Causa:** o Compose do `ubuntu-latest` é mais antigo e não aplica o `!reset` com valor numa lista de
`networks` do serviço da mesma forma: os serviços continuavam presos à rede `proxy`, que o overlay tinha
removido do topo com `proxy: !reset null`.

**Correção:** o overlay não mexe nas redes dos serviços; redefine a rede de topo como do próprio projeto,
`networks: { proxy: { external: false } }` (vira `tmp-ftj-<id>_proxy`). Override de escalar funciona em toda
versão. `container_name: !reset null` segue no overlay.

**Evidência:** corrigido · card FTJ-22 · PR #2
