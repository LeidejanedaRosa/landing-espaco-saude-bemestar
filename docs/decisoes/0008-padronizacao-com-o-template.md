# 0008 — Ferramentas, CI e hooks iguais aos do `react-vite-template`

- **Data:** 2026-11-30
- **Status:** aceita. Substitui a parte do Lighthouse da [decisão 0003](0003-versoes-e-ferramentas-de-ci.md).

## Contexto

O projeto nasceu antes de o `react-vite-template` virar a referência de todos os repositórios, e
divergia dele:

- usava npm;
- usava actions `@v4`, a action do gitleaks e a do Lighthouse;
- não tinha commitlint;
- o pre-push rodava o e2e completo (cerca de 16 minutos, o que derruba o push por SSH).

Com duas versões convivendo, cada melhoria precisava ser feita duas vezes, e o
`setup-github.mjs` não podia rodar com a mesma lista de checks dos outros repositórios.

## Decisão

Alinhar o projeto com o template, um PR por etapa, todos para a `feat/landing`:

```
#56  sincronizar a feat/landing com a main
#57  npm audit fix: vulnerabilidades altas que barravam o CI
#58  npm → pnpm (pnpm import: mesmas versões do package-lock.json)
#59  CI igual ao do template, mantendo os nomes dos 4 jobs
#60  commitlint (commit e título do PR) e hooks iguais aos do template
 —   este registro e o docs/TROUBLESHOOTING.md
 —   setup-github.mjs com os checks do CI, do título do PR e da Vercel
```

O que é do projeto fica no conteúdo dos jobs, nunca nos nomes:

- a `feat/landing` no gatilho de `push`;
- as variáveis de exemplo do build;
- **performance do Lighthouse como `error`**. No template ela é `warn`, mas aqui o site já passa
  de 90 no CI, e uma queda é um sinal que deve barrar o merge.

## Alternativas consideradas

- **Manter o CI próprio:** cada correção do template, como o binário do gitleaks com sha256 e
  o `!cancelled()` no audit, teria de ser refeita aqui à mão.
- **Lighthouse continuar por action:** a decisão 0003 tirou o `@lhci/cli` do `package.json`
  porque ele trazia 11 vulnerabilidades altas. No pnpm, com as versões atuais, o `pnpm audit`
  não acusa nenhuma. Com o script `lighthouse`, a mesma medição roda no CI e na máquina.
- **Dependabot version updates:** gera ruído em projeto em construção. Ficam só os alertas e
  os security updates.

## Consequências

- Os 4 nomes de job continuam os mesmos, e com eles a lista de `--check` do ruleset. O check
  novo é `Título do PR (Conventional Commits)`.
- O e2e saiu do pre-push, que passou de cerca de 16 minutos para 50 segundos. Ele continua
  obrigatório no CI antes do merge.
- Quem já tinha uma cópia local precisa:
  - apagar o `node_modules` do npm;
  - rodar `pnpm install`, que também instala o hook `commit-msg`;
  - ter o gitleaks 8.20 ou mais novo.
- O SonarCloud ainda não está ligado: falta importar o projeto no site e criar o segredo
  `SONAR_TOKEN`. Até lá, o CI pula a análise com aviso.
- **Quando rever:** a cada revisão trimestral do template. O que mudar lá chega aqui por PR.
