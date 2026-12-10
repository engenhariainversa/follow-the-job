# Formulário com `<form action={serverAction}>` perde tudo que foi digitado quando a action devolve erro

**Sintoma:** no login, errar a senha mostrava "E-mail ou senha inválidos" e o campo de e-mail voltava vazio
(o navegador acusava "Please fill out this field" na tentativa seguinte). No formulário de candidatura, qualquer
erro de validação apagaria todos os campos.

**Causa:** no React 19, um `<form>` cuja prop `action` é uma função é resetado automaticamente ao fim de toda
submissão (`requestFormReset`), com sucesso ou erro. `useActionState` não muda isso.

**Correção:** os forms usam `onSubmit` com `useFormAction` (`apps/*/lib/use-form-action.ts`): `preventDefault`,
monta o `FormData` (incluindo o botão que submeteu, para `intent`), chama a server action dentro de
`startTransition` e guarda o estado. `redirect()` da action continua funcionando. Reset só quando pedido
(`resetOnSuccess`).

**Evidência:** corrigido · E2E com Playwright (login errado → login certo → criar candidatura → follow-up → editar → CMS publicar) passando.
