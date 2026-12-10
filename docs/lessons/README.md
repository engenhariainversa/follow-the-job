# Lições

Uma lição por arquivo, `YYYY-MM-DD-slug.md`, registrada ao resolver um erro que não era óbvio. Antes de
depurar um erro, procure aqui (`grep -ril "<trecho do erro>" docs/lessons`) e em `search_memory` do termhub.

Formato:

```markdown
# <título curto>

**Sintoma:** a assinatura literal do erro (mensagem, código, comportamento).

**Causa:** o que estava acontecendo de fato.

**Correção:** o que resolveu, com o comando/arquivo.

**Evidência:** observado | corrigido | confirmado · card FTJ-nn · PR #nn
```

Nunca inclua segredos, tokens ou dados pessoais (o repositório é público).
