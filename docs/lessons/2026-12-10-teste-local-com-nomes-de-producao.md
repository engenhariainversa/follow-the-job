# Teste local da stack de produção não pode ser derrubado: o hook do jarvis protege `follow-the-job-*`

**Sintoma:** `docker compose down -v` na pasta do projeto foi recusado pelo hook
`protect-prod-containers.py`: "acts on the production compose project … Throwaway containers must be named
th-*/test-*/tmp-*".

**Causa:** a stack de teste subiu com o `docker-compose.yml` de produção (project `follow-the-job`, containers
`follow-the-job-*`), então para o servidor ela *é* a produção. O volume `follow-the-job_pgdata` ficou com o
banco do teste (usuário e senha de teste); um deploy de produção reaproveitaria esse volume e o Postgres
recusaria a senha nova do `.env`.

**Correção:** o volume de produção passou a se chamar `postgres` (banco novo e limpo no primeiro deploy). Para
testar a imagem de produção localmente, use um project name descartável e sem `container_name` fixo
(ex.: `docker compose -p tmp-ftj ...` com override), ou o `docker-compose.dev.yml`. Sobras a remover por uma
pessoa: o volume `follow-the-job_pgdata`.

**Evidência:** observado · 2026-12-10
