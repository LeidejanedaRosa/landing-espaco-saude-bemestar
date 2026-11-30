# Troubleshooting

Erros, conflitos e comportamentos inesperados encontrados no desenvolvimento, com causa raiz e
solução. Consultar antes de depurar um problema: os mesmos erros costumam voltar em outro
contexto.

Cada entrada tem título com o sintoma, **Data**, **Sintoma**, **Causa raiz**, **Solução** e
**Regra prática** (o que evita o erro da próxima vez). Quando a correção levou a uma decisão de
arquitetura, a entrada aponta para ela em [decisoes/](decisoes/).

---

## E2E de posição falha raramente por 32 px logo depois de rolar

**Data:** 2026-11-30

**Sintoma:** `about.spec.ts` › "no celular (390px), a foto vem antes do texto" falhou uma vez no
chromium, com a máquina sob carga (load average de 8 a 10): `Expected: <= 537.265625`,
`Received: 541.265625`. Isolado, o teste passou 30 de 30.

**Causa raiz:** o `reveal-on-scroll` desloca o conteúdo da seção em `2rem` (32 px) até ela entrar
na tela, e a animação é ligada à rolagem. Logo depois do `scrollIntoViewIfNeeded`, o navegador só
recalcula a animação no quadro seguinte. O teste media a foto e o texto em duas chamadas
seguidas a `boundingBox()`, e um quadro caiu entre elas: a foto foi medida ainda deslocada
(541,27) e o texto já no lugar (537,27). Os números da falha são exatamente os medidos antes e
depois do quadro.

Duas hipóteses foram testadas e refutadas antes: rolagem suave ainda em andamento e fonte
carregando entre as medições.

**Solução:** `measureTogether` (`e2e/support/layout.ts`) mede todos os elementos numa única
chamada ao navegador. Como foto e texto estão no mesmo Container, eles se deslocam juntos, e a
ordem entre eles é a mesma em qualquer momento da animação. Esperar a animação terminar não
resolveria: se a seção entra só em parte na tela, ela fica parada no meio.

Os outros testes que rolam a página e depois comparam posições passaram a usar o mesmo
utilitário: `methodology.spec.ts`, `footer.spec.ts` e `studio.spec.ts`. Os de `services.spec.ts` e
`medical-care.spec.ts` comparam posições sem rolar, e sem rolagem a animação não muda entre as
medições, então ficaram como estavam. Cada teste alterado foi conferido com o defeito que ele
deve pegar, introduzido de propósito no componente.

**Regra prática:** para comparar a posição de dois elementos, medir os dois juntos com
`measureTogether`, nunca com dois `boundingBox()` seguidos. Para reproduzir uma falha rara,
force a condição (aqui, medir antes e depois de um `requestAnimationFrame`) em vez de esperar
ela acontecer de novo.

---

## Lighthouse local reprova performance, e o CI aprova

**Data:** 2026-11-28

**Sintoma:** `pnpm run build && pnpm run lighthouse` reprovou `categories.performance`. Notas das 3
execuções: 78, 83 e 88, com mediana 83 e limite de 90. Acessibilidade, boas práticas e SEO tiveram 100. O CI do mesmo commit passou (#59).

**Causa raiz:** o TBT (Total Blocking Time) mede quanto tempo a CPU da máquina ficou travada, e o
Lighthouse ainda simula por cima um celular 4× mais lento. Com a máquina ocupada (load average 5),
o TBT foi de 983 a 316 ms entre as execuções, e o LCP ficou estável em cerca de 1,1 s. A variação
veio da máquina, não do site.

**Solução:** nenhuma no código. O job de Lighthouse do CI, num runner sem outra carga, é quem
decide.

**Regra prática:** nota de performance local só vale com a máquina parada. Se o TBT varia muito
entre as execuções e o LCP não, a causa é a CPU. Nunca afrouxar o limite por causa de uma medição
local.

---

## "Re-run" do CI não pega a correção que já entrou na branch de destino

**Data:** 2026-11-28

**Sintoma:** o PR #56 continuou falhando no `npm audit` mesmo depois de o #57, com a correção,
entrar na `feat/landing`. Clicar em "Re-run jobs" repetia a mesma falha.

**Causa raiz:** o CI de um PR testa o merge da branch com a base, no SHA de merge calculado
quando o PR foi atualizado pela última vez. O "Re-run" roda de novo **esse mesmo SHA**, que ainda
não tem a correção.

**Solução:** atualizar a branch do PR com a base ("Update branch" no PR, ou
`gh api -X PUT repos/<dono>/<repo>/pulls/<n>/update-branch`). Isso gera um merge novo e um CI
novo.

**Regra prática:** "Re-run" serve para falha passageira (rede, runner). Se a correção está na
base, atualize a branch.

---

## CI reprovado no `npm audit` sem nenhuma mudança de dependência

**Data:** 2026-11-28

**Sintoma:** o job "Dependências e segredos" passou a falhar em PRs que não mexiam em
dependências. O audit acusou 10 vulnerabilidades, entre elas `vite`, `undici` e `zod` com
severidade alta.

**Causa raiz:** o audit compara o lockfile com o banco de vulnerabilidades, e esse banco muda
todo dia. O lockfile era o mesmo, mas os avisos novos tinham sido publicados depois do último CI
verde.

**Solução:** na época o projeto ainda usava npm, e a correção foi `npm audit fix` sem `--force`
(#57). Ele só sobe versões dentro das faixas do `package.json`, então muda o lockfile sem trocar
nenhuma versão maior.

Com pnpm (desde o #58), os passos são:

1. `pnpm update <pacote>` para cada pacote do aviso. Ele sobe dentro das faixas, inclusive em
   dependência indireta, e só muda o `pnpm-lock.yaml`. É o equivalente ao `npm audit fix`.
2. `pnpm audit --audit-level high` de novo.
3. Se ainda sobrar aviso, é porque a faixa pedida por alguma dependência não alcança a versão
   corrigida. Aí entra um `pnpm.overrides` no `package.json`, com o motivo no PR, como no
   `react-vite-template`. O `pnpm audit --fix` faz isso de forma automática, mas força a versão
   em todas as dependências que usam o pacote, então revise o que ele gravou.
4. Com o override escrito à mão ou pelo `pnpm audit --fix`, rode `pnpm install`: o override só
   entra no `pnpm-lock.yaml` assim. Sem isso, o `pnpm install --frozen-lockfile` do CI falha,
   porque o lockfile não bate com o `package.json`. Rode o `pnpm audit --audit-level high` de novo
   e commite o `package.json` e o `pnpm-lock.yaml` juntos.

**Regra prática:** audit vermelho sem mudança de dependência é aviso novo, não regressão. Corrigir
numa branch própria (`fix(deps)`), antes de seguir com o PR que estava parado.
