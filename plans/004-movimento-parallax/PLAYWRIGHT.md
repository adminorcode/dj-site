# Validação de UI — Parallax e movimento

## Ambiente e dados

- **Site:** `http://localhost:8889`, a stack do 003 em `wordpress/`, criada
  com `npm run bootstrap`. Os assets são recompilados com
  `npm run assets:build` antes de cada rodada.
- **Testes:** rodam no serviço `node`, com a imagem do Playwright 1.65.2, que
  traz Chromium, Firefox e WebKit: `npm run test:ui -- <spec> [--project …]`.
- **Dados:** a home e o press kit do seed. YouTube fica sem rede, com o mesmo
  `offlineYouTube()` do `home.spec.mjs` (mover para `tests/support/` e
  importar nas duas specs).
- **Desempenho:** o `npm run perf:motion` usa o Chrome do host
  (`channel: 'chrome'`), como o `perf:hero`. O Chromium do contêiner
  renderiza por software e não serve para medir quadros.
- **Projetos:**
  - `desktop` (1440×900) e `mobile` (390×844) já existem;
  - novo: `firefox` (Desktop Firefox, 1440×900), com
    `testMatch: /motion\.spec\.mjs/`.

## Cobertura obrigatória

| Fluxo | Desktop | Celular | Firefox |
|---|---|---|---|
| Chave `sc-motion`: ligada; sem JS; reduced motion; troca ao vivo de reduced motion | ✔ | ✔ | ✔ |
| Primeira dobra e `/#live` sem conteúdo escondido | ✔ | ✔ | ✔ |
| Entradas: `.is-in` após rolar; rolagem completa deixa todos com opacidade 1 | ✔ | ✔ | ✔ |
| Linha de sinal: uma por seção, fração visível acompanha o centro da tela, cor por fundo | ✔ | ✔ | condicional |
| Parallax Live sets: deslocamento entre duas posições; foto sempre cobre a seção | ✔ | ✔ (amplitude menor) | condicional |
| Estrelas: duas camadas com deslocamentos diferentes | ✔ | ✔ | condicional |
| Sobre e galeria: translação em 1440; `none` em 390; hover da galeria ainda aplica zoom | ✔ | ✔ | condicional |
| Saída do hero: opacidade 1 no topo, < 0,1 com o hero quase fora | ✔ | ✔ | condicional |
| Varredura da onda no hover e no foco do teclado | ✔ | — | ✔ |
| Troca de set com e sem View Transitions; specs do 003 continuam verdes | ✔ | ✔ | ✔ |
| Pausa do ticker: clique, teclado, `aria-pressed`, rótulo em `/` e `/en/`, oculto com reduced motion | ✔ | ✔ | — |
| Controle "Movimento" desligado no editor → widget estático | ✔ | — | — |
| Editor: preview sem `sc-motion`; uma `.sc-signal-line` por seção após 5 edições | ✔ | — | — |
| Sem rolagem lateral de 360 a 1920 px nos dois idiomas | varredura existente do 003 | | |

"Condicional" significa que o teste lê `CSS.supports('animation-timeline: view()')`
na página. Com suporte, exige o movimento. Sem suporte, exige o estado
estático (transform `none`, `.sc-signal-line` e `.sc-starfield` ausentes) e
nenhum erro no console (AC-12).

## Specs e comandos

### `tests/motion.spec.mjs` (novo)

**Helpers:**

```js
// Rola até y e espera dois quadros, para as timelines de rolagem atualizarem.
async function scrollTo(page, y) {
  await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
}
// Fração visível de um clip-path inset(top right bottom left): 1 - bottom%.
const visibleFraction = (clip) => /* parse de getComputedStyle(el).clipPath */;
// Posição de rolagem em que a coordenada y do documento fica no centro da tela.
const centerOn = (page, y) => page.evaluate((v) => v - innerHeight / 2, y);
```

**Testes:**

1. `chave global: liga com JS, desliga sem JS, com reduced motion e ao vivo`.
   Usa `browser.newContext({ javaScriptEnabled: false })`,
   `newContext({ reducedMotion: 'reduce' })` e
   `page.emulateMedia({ reducedMotion: 'reduce' })` depois da carga. Em cada
   caso, confere a classe no `<html>` e que todo `[data-sc-reveal]` está com
   opacidade 1.
2. `primeira dobra e âncora não escondem conteúdo`. Em `/` e `/#live`, lê a
   opacidade dos `[data-sc-reveal]` dentro da viewport logo após
   `domcontentloaded` e espera 1 em todos.
3. `entradas acontecem uma vez e terminam visíveis`. Rola a página em passos
   de 60% da altura da tela. Ao fim, todo `[data-sc-reveal]` tem `.is-in` e
   opacidade 1, e o `.sc-movement` tem `clip-path` `inset(0px)`.
4. `linha de sinal acompanha o centro da tela`. Para `#music`, `#about` e
   `#live`, que é `sc-flush`, centraliza o topo, o meio e o fim da seção e
   confere a fração visível ≈ 0, ≈ 0,5 e 1, com tolerância de 0,1. Confere a
   cor em `#music` (ciano) e em `#about` (`rgb(2, 6, 9)`). Exige uma única
   `.sc-signal-line` por `.e-con.sc-sec`.
5. `parallax do Live sets`. Em 5 posições da rolagem pela seção, o `transform`
   da foto muda e o `getBoundingClientRect()` da foto contém o da
   `.sc-live`. No projeto `mobile`, a translação máxima fica abaixo de 5%.
6. `estrelas em duas velocidades`. Entre duas posições, a translação da
   camada `near` é maior que a da `far`.
7. `sobre e galeria só no desktop`. Em 1440 há translação e, em 390, o
   transform computado fica `none`. Com o hover na primeira foto da galeria, o
   `transform` contém o `scale(1.03)`.
8. `saída do hero`. No topo, a opacidade do `.cosmicContent` é 1. Com
   `scrollY = 0.75 * innerHeight`, fica abaixo de 0,35. Com
   `0.95 * innerHeight`, abaixo de 0,1.
9. `varredura da forma de onda`. Hover na primeira linha de `.sc-tracks`
   leva a camada de varredura a `inset(0px)`. `Tab` até o botão da segunda
   linha faz o mesmo.
10. `troca de set com transição`. Clica no segundo item da lista. A legenda
    e o `iframe` trocam (asserções do 003), não há erro no console e, depois
    de `finished`, nenhum elemento fica com `view-transition-name`.
11. `widget com movimento desligado fica estático`. Usa a página
    `scorpion-fixture-motion-off`, criada por um novo passo
    `fixture-motion-off` em `seed/seed.php` (mesmo padrão do `fixture-hero`)
    com o Live sets e `motion: ''`. A foto fica sem transform e os `[data-sc-reveal]` já
    entram com `.is-in`.

### `tests/hero.spec.mjs` (alterado)

- `ticker pausa pelo botão, pelo teclado e no hover`: confere o
  `animation-play-state`, o `aria-pressed`, o rótulo "Pausar letreiro" em `/`
  e "Pause ticker" em `/en/`.
- O teste existente de reduced motion passa a exigir também
  `.tickerToggle` oculto.

### `tests/editor.spec.mjs` (alterado, só desktop)

- `controle Movimento no Live sets`: abre a home no editor, desliga o
  controle, confere a ausência de `sc-motion-on` no wrapper do preview,
  publica e confere a mesma ausência em `/` e `/en/`. Depois religa e
  publica, para devolver o estado do seed.
- `preview do editor sem movimento`: o `<html>` do iframe não tem
  `sc-motion`. Depois de 5 edições de texto no título de seção, há no máximo
  uma `.sc-signal-line` por seção (zero, porque o script sai no editor).

### Comandos (em `wordpress/`)

```powershell
npm run assets:build
```

```powershell
npm run test:ui -- tests/motion.spec.mjs
```

```powershell
npm run test:ui -- tests/motion.spec.mjs --project firefox
```

```powershell
npm run test:ui -- tests/hero.spec.mjs tests/editor.spec.mjs tests/home.spec.mjs
```

```powershell
npm run perf:motion
```

`php -l` nos PHP alterados, no contêiner:

```powershell
docker compose exec wordpress php -l wp-content/plugins/scorpion-core/includes/widgets/class-base.php
```

A suíte completa (`npm run test:ui`) roda só na etapa 6.

### `scripts/motion-performance.mjs` (novo)

- **Perfil:** Chrome do host, perfil `mobile` (390×844, CPU 4x via CDP) e
  `desktop` (1440×900, CPU 1x).
- **Observadores:** `PerformanceObserver` de `longtask` e `layout-shift`,
  somando só os eventos sem `hadRecentInput`.
- **Rolagem:** espera 3 s depois do `load`, zera as listas e rola até o fim
  com `mouse.wheel(0, 360)` a cada 120 ms. Depois volta ao topo do mesmo
  jeito.
- **Listeners:** via CDP, `DOMDebugger.getEventListeners` no `window` e no
  `document` deve devolver zero listeners `scroll` dos scripts do plugin.
- **Saída:** o JSON vai para
  `plans/004-movimento-parallax/evidence/performance.json`, com as tarefas
  longas, o CLS e a contagem de listeners por perfil.
- **Aprovação:** nenhuma tarefa acima de 50 ms durante a rolagem e CLS abaixo
  de 0,01.

## Evidências

- **Capturas:** em `.local/evidence/004-*.png`, de 1440 e 390 px, mostram a
  linha de sinal pela metade no meio de `#about` e o Live sets em duas
  posições.
- **Vídeos:** `.local/evidence/004-rolagem-desktop.webm` e
  `004-rolagem-mobile.webm` (skill `record-test`), da rolagem completa da home,
  para a aprovação do usuário nas etapas 3 e 6.
- **Desempenho:** `evidence/performance.json` (AC-11).
- **Resultados:** a saída de cada comando fica registrada na etapa
  correspondente, com a revisão (`git rev-parse HEAD` e
  `git status --short`).
