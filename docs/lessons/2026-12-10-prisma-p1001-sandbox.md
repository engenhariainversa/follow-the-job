# `prisma migrate dev` dá P1001 com o Postgres de dev no ar

**Sintoma:** `Error: P1001: Can't reach database server at 127.0.0.1:5439`, com o container do Postgres
saudável e `nc -zv 127.0.0.1 5439` conectando.

**Causa:** o sandbox da sessão do agente deixa o `nc` passar mas bloqueia a conexão do binário do Prisma
(schema engine) para a porta local.

**Correção:** gerar a migration sem banco, por diff de schema (mesma lição do fullgym):

```bash
DATABASE_URL=postgresql://x:x@localhost:1/x npx prisma migrate diff \
  --from-empty --to-schema-datamodel prisma/schema.prisma --script \
  > prisma/migrations/<YYYYMMDDHHMMSS>_<nome>/migration.sql
```

Para migrations seguintes, `--from-schema-datamodel <schema anterior>` (via `git show`). O deploy aplica com
`migrate deploy` e o passo "drift check" confirma que o SQL bate com o `schema.prisma`.

**Evidência:** corrigido · migration `20261210000000_init` aplicada e drift check limpo no teste local
