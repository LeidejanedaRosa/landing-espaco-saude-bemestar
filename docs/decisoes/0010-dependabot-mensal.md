# 0010 — Dependabot version updates mensal, no formato do template

- **Data:** 2026-12-10
- **Status:** aceita.

## Contexto

O projeto tinha só os alertas e as correções de segurança do Dependabot, como dizia o padrão
antigo ("projeto em construção: só alertas, version updates gera ruído"). Em 2026-12-10 o padrão
mudou: todo repositório tem version updates, porque os projetos usam muitas bibliotecas e elas
não param de mudar. Sem isso, a atualização acumula e vira um salto grande de uma vez.

## Decisão

`.github/dependabot.yml` igual ao do `react-vite-template`:

```
npm             mensal · minor + patch num PR só · cada major num PR próprio · label chore
github-actions  mensal · minor + patch num PR só · cada major num PR próprio · label ci
```

- **Major fica fora do grupo** porque pede leitura do changelog.
- **O `lint-staged` fica abaixo da 17.6** ([decisão 0009](0009-lint-staged-na-17-5.md)). O
  `ignore` vale também para os PRs de segurança: uma falha corrigida só na 17.6 ou depois não ganha
  PR automático. O alerta do Dependabot aparece em qualquer gravidade; o
  `pnpm audit --audit-level high` do CI barra o merge só quando ela é alta ou crítica.
- **O `pr-title.yml` não roda nos PRs do Dependabot.** O título do PR agrupado ("bump the
  minor-and-patch group across 1 directory with N updates") passa sozinho dos 72 caracteres do
  commitlint, e o texto vem do Dependabot. Job pulado conta como verde no check obrigatório.
- Os PRs do Dependabot apontam para a `feat/landing`, porque ela é a branch padrão enquanto a
  landing é construída ([decisão 0007](0007-branch-padrao-temporaria.md)).

## Alternativas consideradas

- **Semanal:** quatro vezes mais PRs para o mesmo resultado. Correção de segurança não espera o
  mês: chega pelos security updates, ligados à parte.
- **Validar o título do Dependabot com uma segunda config do commitlint:** duas configs para
  manter, e o tipo e o escopo do título já saem do nosso `dependabot.yml`.

## Consequências

- Na entrega, quando a branch padrão voltar para a `main`, os PRs do Dependabot passam a apontar
  para ela sem mudar nada no arquivo.
