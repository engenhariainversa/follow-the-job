# Metade "tema escuro" do catálogo sai com botões e cards claros

**Sintoma:** em `/dev/components`, a seção com `data-theme="dark"` trocava `bg-danger-soft`, `text-success` etc.,
mas `bg-background`, `bg-card`, `bg-primary` e `border-input` continuavam com os valores do tema claro.

**Causa:** `packages/ui/src/styles.css` declarava as variáveis do shadcn (`--background: var(--app-bg)`) só no
`:root`. Uma propriedade customizada que usa `var()` é resolvida no elemento onde é declarada e herdada já
resolvida: o `--app-bg` escuro do elemento aninhado não chega ao `--background` calculado no `:root`.

**Correção:** declarar o bloco em `:root, [data-theme]`, para cada elemento com tema recalcular as variáveis do
shadcn a partir das suas `--app-*`.

**Evidência:** corrigido · card FTJ-22 (screenshot do catálogo claro/escuro lado a lado)
