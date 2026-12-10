# 0009 — `lint-staged` fixado na 17.5

- **Data:** 2026-12-10
- **Status:** aceita. Rever quando sair uma versão que volte a limitar o `git add` aos arquivos da
  config.

## Contexto

O projeto pedia `"lint-staged": "^17.6.0"` e tinha a 17.6.0 instalada. Em 2026-12-04 o
`react-vite-template` voltou para a 17.5, depois de reproduzir uma mudança da 17.6: ela compara
os arquivos rastreados antes e depois das tarefas do hook e faz `git add` de qualquer um que
mudou, e não só dos que casaram com a config.

```
commit com src/a.ts  +  o editor salva o README.md durante o hook
17.5  →  commit leva só src/a.ts
17.6  →  commit leva src/a.ts e o README.md, sem ninguém ter escolhido
```

## Decisão

Fixar `"lint-staged": "~17.5.1"`, igual ao template e aos outros repositórios. O til deixa entrar
só correções da 17.5, e é ele que impede a 17.6 de ser escolhida. O projeto ainda não tem
`dependabot.yml`; quando tiver, ele ignora as versões `>=17.6.0`, como no template.

## Alternativas consideradas

- **Ficar na 17.6 e desfazer com `--amend` quando acontecer:** depende de alguém perceber o
  arquivo a mais no commit.
- **`^17.5.1`:** o circunflexo aceita a 17.6 na próxima instalação sem lockfile.

## Consequências

- Nenhuma mudança na config do lint-staged: as duas versões leem o mesmo formato.
