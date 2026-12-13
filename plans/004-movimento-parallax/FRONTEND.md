# Frontend — Parallax e movimento nas seções D2

Caminhos relativos a `wordpress/`. O plugin fica em
`wp-content/plugins/scorpion-core/` (abreviado como `plugin/`).

## Arquitetura

### Arquivos

| Arquivo | Papel | Novo? |
|---|---|---|
| `src/motion.js` → `plugin/assets/build/motion.js` | Chave `html.sc-motion`, entradas (`IntersectionObserver`), inserção das camadas decorativas (linha de sinal, estrelas) | Novo |
| `plugin/assets/css/motion.css` | Estados iniciais das entradas, keyframes, parallax com *scroll-driven animations*, linha de sinal | Novo |
| `plugin/includes/class-plugin.php` | Registro de `scorpion-motion` (script e estilo) e filtro `scorpion_motion_enabled` | Alterado |
| `plugin/includes/widgets/class-base.php` | `motion_control()`, `get_script_depends()` padrão, `reveal()`, forma de onda com camada de varredura | Alterado |
| `plugin/includes/widgets/class-section-widgets.php` | `data-sc-reveal` em título de seção, música, sobre e galeria; moldura da foto do Sobre | Alterado |
| `plugin/includes/widgets/class-feature-widgets.php` | `data-sc-reveal` em live sets, agenda e merch; dependências de script | Alterado |
| `plugin/includes/widgets/class-cosmic-hero.php` | Controle "Movimento", botão de pausa do ticker, dependências | Alterado |
| `src/site.js` | Transição na troca de set (`switchTo`) | Alterado |
| `src/cosmic-hero.js`, `plugin/assets/css/cosmic-hero.css` | Pausa do ticker | Alterado |
| `plugin/languages/scorpion-core-pt_BR.l10n.php` | Novos textos fixos (ticker, controle) | Alterado |
| `scripts/motion-performance.mjs`, `package.json` (`perf:motion`) | Medição de tarefas longas e CLS na rolagem | Novo |
| `playwright.config.mjs` | Projeto `firefox`, restrito a `motion.spec.mjs` | Alterado |
| `seed/seed.php` | Passo `fixture-motion-off` (só ambiente local): página de teste com Live sets e movimento desligado | Alterado |
| `tests/motion.spec.mjs` | Specs do movimento | Novo |

O `scripts/build-assets.mjs` já compila todo `src/*.js` como IIFE e não muda.

### Carregamento

- **`motion.css`:** registrado como `scorpion-motion` e enfileirado junto com o
  `site.css` em `Plugin::enqueue_fonts()`. Tem poucos KB, e as regras que
  escondem ou movem algo ficam sob `.sc-motion`, por isso não afeta páginas
  sem o script.
- **`motion.js`:**
  - registrado como `scorpion-motion` com `in_footer` e `strategy: defer`, sem
    dependências;
  - carregado só por widgets: `Base::get_script_depends()` devolve
    `['scorpion-motion']`;
  - `Live_Sets` e `Quick_Bar` passam a devolver `['scorpion-site', 'scorpion-motion']`;
  - `Cosmic_Hero` devolve `['scorpion-cosmic-hero', 'scorpion-motion']`;
  - páginas sem widget Scorpion, como `/loja/`, não o carregam.
- **Filtro `scorpion_motion_enabled`** (padrão `true`): com `false`, o plugin
  injeta antes do `motion.js` a linha
  `document.documentElement.dataset.scMotion = "off";`
  (`wp_add_inline_script(..., 'before')`), e o script sai sem fazer nada.

### Chave global (`src/motion.js`)

```js
const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const scrollDriven = CSS.supports?.('animation-timeline: view()') ?? false;

function allowed() {
  return root.dataset.scMotion !== 'off'
    && !reduce.matches
    && !document.body.classList.contains('elementor-editor-active')
    && !window.elementorFrontend?.isEditMode?.()
    && 'IntersectionObserver' in window;
}
```

**Ordem de inicialização:**

1. Se `allowed()` for falso, o script não faz nada e o site fica como hoje.
2. Insere as camadas decorativas (linha de sinal e estrelas), só se
   `scrollDriven` for verdadeiro.
3. Marca `.is-in` em todo `[data-sc-reveal]` que já intersecta a viewport
   (`getBoundingClientRect`), para nada piscar na primeira dobra nem em
   `/#live`.
4. Adiciona `sc-motion` ao `<html>`.
5. Observa os `[data-sc-reveal]` restantes (`threshold: 0.2`,
   `rootMargin: '0px 0px -10% 0px'`). Cada um ganha `.is-in` uma vez e deixa de
   ser observado.

**Mudança de reduced motion com a página aberta:** ao ligar, o script remove
`sc-motion`, marca todos os `[data-sc-reveal]` com `.is-in` e desconecta o
observer. Ao desligar, recoloca `sc-motion`, e os elementos já revelados
continuam visíveis.

**Elementos com o movimento desligado:** o script ignora todo
`[data-sc-reveal]` dentro de um widget sem `sc-motion-on` e o marca `.is-in`
imediatamente.

### Liga/desliga por widget (AC-02)

`Base::motion_control()` cria um `SWITCHER` "Movimento" com
`return_value => 'on'`, `default => 'on'` e `prefix_class => 'sc-motion-'`.
Com isso, o Elementor coloca a classe `sc-motion-on` no wrapper do widget e a
atualiza ao vivo no editor. Todo seletor de movimento começa por
`.sc-motion .sc-motion-on`.

- **Páginas antigas:** as do seed não têm a chave salva e usam o padrão, então
  o movimento sai ligado sem regenerar o `seed/pages/*.json`.
- **Valor vazio:** conferir no Elementor fixado que um `SWITCHER` desligado com
  `prefix_class` não gera a classe `sc-motion-` vazia. Se gerar, trocar por um
  `SELECT` com os valores `on` e `off`.
- **Seções** (contêineres, não widgets): a linha de sinal e as estrelas valem
  para todo `.e-con.sc-sec`. Para desligar numa seção, basta acrescentar
  `sc-still` às classes do contêiner (aba Avançado). Documentar no comentário
  de topo do `site.css`, junto das outras classes.

## Efeitos

Todos os valores são ponto de partida e o ajuste fino acontece no marco de
aprovação da etapa 3. Durações e curvas ficam em variáveis do `motion.css`:

```css
:root {
  --sc-ease-out: cubic-bezier(.2, .7, .2, 1);
  --sc-reveal: 600ms;
  --sc-stagger: 80ms;
}
```

### Linha de sinal (AC-03)

- **Inserção:** o `motion.js` insere `<span class="sc-signal-line" aria-hidden="true"></span>`
  como último filho de cada `.e-con.sc-sec:not(.sc-still)`. Se o elemento já
  existir, não insere de novo.
- **Posição:** `position: absolute; top: 0; bottom: 0; left: var(--sc-rail); width: 1px; z-index: 3; pointer-events: none`.
  Fica acima da `.sc-rail` dos widgets `sc-flush`, que usa `z-index: 2`.
- **Cor:** `background` igual ao da linha, trocando as cores de linha pelas de
  sinal:
  - `sc-black`: ciano;
  - `sc-paper`: `--sc-abyss`;
  - `sc-fade-to-paper` e `sc-fade-to-black`: um degradê com a mesma parada da
    linha (`calc(100% - 300px)`; 220 px no celular).
- **Animação:** usa `clip-path`, não `scaleY`. A escala comprimiria o degradê e
  anteciparia a troca de cor.

```css
@supports (animation-timeline: view()) {
  .sc-motion .e-con.sc-sec { view-timeline: --sc-sec block; }
  .sc-motion .sc-signal-line {
    animation: sc-signal-line linear both;
    animation-timeline: --sc-sec;
    animation-range: cover 50vh cover calc(100% - 50vh);
  }
}
@keyframes sc-signal-line {
  from { clip-path: inset(0 0 100% 0); }
  to   { clip-path: inset(0 0 0 0); }
}
```

O intervalo vai do "topo da seção no centro da tela" até o "fim da seção no
centro". Validar no Chrome se `cover 50vh` resolve como esperado. A alternativa
é `entry`/`exit` com `animation-range-start` e `-end` calculados.

### Parallax do Live sets (AC-04)

- **Animação:** `.sc-live__bg` já tem `inset: 0` dentro de `.sc-live`, que tem
  `overflow: hidden`. A foto ganha `scale: 1.2` e uma animação de `translate`
  ligada a `view()` da própria `.sc-live`, com `view-timeline: --sc-live` no
  `.sc-live`.

```css
@keyframes sc-drift { from { translate: 0 -8%; } to { translate: 0 8%; } }
.sc-motion .sc-motion-on .sc-live__bg img {
  scale: 1.2;
  animation: sc-drift linear both;
  animation-timeline: --sc-live;
  animation-range: cover;
}
@media (max-width: 767px) { /* metade da amplitude */ }
```

- **Por que `translate` e `scale`:** como propriedades individuais, elas
  compõem com `transform` e não brigam com outras regras.
- **Cobertura:** `scale: 1.2` cobre ±8%, porque a sobra é de 10% em cada borda.
  Conferir no teste (AC-04) que a caixa da imagem sempre contém a da seção.

### Estrelas das seções `sc-stars` (AC-05)

- **Camadas:** o `motion.js` insere
  `<div class="sc-starfield" aria-hidden="true"><i class="sc-starfield__far"></i><i class="sc-starfield__near"></i></div>`
  no começo de cada `.sc-stars:not(.sc-still)`.
- **Posição:** `position: absolute; inset: 0; overflow: hidden; z-index: 0`.
  O conteúdo direto do contêiner ganha `position: relative; z-index: 1`.
- **Desenho:** cada camada reaproveita os `radial-gradient` atuais de
  `.sc-stars`, separados por tamanho:
  - longe: as estrelas de 1 px, com opacidade menor;
  - perto: as de 1,5 px e ciano.

  As camadas medem `height: 130%`. A animação é de `translate` com `view()`
  da seção: longe de 0 a −8%, perto de 0 a −20%.
- **Fundo original:** com `.sc-motion` e suporte, o `background-image` da
  própria seção fica só com a linha lateral, porque as estrelas passaram para
  as camadas. Sem suporte, o script não insere as camadas e o fundo atual
  continua.

### Sobre e galeria (AC-06)

**Sobre:**

- **Moldura:** a foto passa a ficar dentro de
  `<span class="sc-about__frame">` (`display: block; overflow: hidden`). Assim
  o movimento não invade a `figcaption`.
- **Animação:**
  - foto: `scale: 1.08` e `translate` de −3% a 3%;
  - `.sc-about__constellation`: `translate` de 40 px a −40 px;
  - as duas usam `view()` do `.sc-about`.

**Galeria:**

- **Animação:** cada `.sc-gallery__item img` recebe `scale: 1.12` e
  `translate` de −5% a 5% com `view()` do próprio item. O `a` já tem
  `overflow: hidden`.
- **Hover:** o zoom continua em `transform: scale(1.03)`, que compõe com as
  propriedades individuais, e o `site.css` não muda.

Abaixo de 768 px (ajuste de 2026-12-13): a foto do Sobre usa `scale: 1.3` e ±14%, a galeria `scale: 1.4` e ±18%; a constelação continua escondida no celular.

### Saída do hero (AC-07)

```css
@supports (animation-timeline: view()) {
  .sc-motion .sc-motion-on .cosmicHero { view-timeline: --sc-hero block; }
  .sc-motion .sc-motion-on .cosmicContent {
    animation: sc-hero-out linear both;
    animation-timeline: --sc-hero;
    animation-range: exit 0% exit 70%;
  }
}
@keyframes sc-hero-out { to { opacity: 0; translate: 0 -12vh; } }
```

Fica no `motion.css`, que carrega em toda página. O hero ganha o mesmo
controle "Movimento", e esse controle afeta só a saída: o ticker e o ripple
atuais não mudam.

### Entradas (AC-08)

**Marcação.** `Base::reveal( int $index = 0 ): string` devolve os atributos
`data-sc-reveal` e, quando o índice é maior que zero,
`style="--sc-i:N"`, com N limitado a 5. Onde aplicar:

| Widget | Elemento | Índice |
|---|---|---|
| Título de seção, Live sets, Agenda | `.sc-head` (grupo: marcador, título, rótulo) | 0 |
| Música | `.sc-release`, linhas de `.sc-tracks tbody tr` | linha |
| Sobre | `.sc-about__figure`, `.sc-about__body` | 0, 1 |
| Live sets | `.sc-live__featured`, `li` da lista | 0, item |
| Agenda | `.sc-next`, linhas de `.sc-dates tbody tr` | 0, linha |
| Galeria | `.sc-gallery__item` | item |
| Merch | `.sc-merch__card` | card |

**Estados.**

```css
.sc-motion .sc-motion-on [data-sc-reveal] {
  transition: opacity var(--sc-reveal) var(--sc-ease-out), translate var(--sc-reveal) var(--sc-ease-out);
  transition-delay: calc(var(--sc-i, 0) * var(--sc-stagger));
}
.sc-motion .sc-motion-on [data-sc-reveal]:not(.is-in) { opacity: 0; translate: 0 24px; }
```

Para o `.sc-head`, o grupo não se move. Os filhos animam quando o grupo
ganha `.is-in`:

- **Marcador:** `.sc-mark` vai de `scale: 0` a 1 com um brilho
  (`box-shadow` num `::after` com `opacity`), em 400 ms.
- **Título:** `.sc-head__title` e `.sc-about__title` vão de
  `clip-path: inset(0 0 100% 0)` e `translate: 0 .3em` para `inset(0)`, em
  700 ms.
- **Rótulo vertical:** `.sc-movement` usa `clip-path` com
  `steps(var(--sc-chars))`, em 600 ms. O PHP imprime
  `style="--sc-chars:N"` com `mb_strlen`. Por causa do
  `rotate(180deg)`, a origem do recorte é o topo local; conferir na captura que
  o texto aparece de baixo para cima.

**Impressão e sem suporte.** Em `@media print`, todo `[data-sc-reveal]`
fica com opacidade 1. As entradas dependem só de `IntersectionObserver` e de
transições, então funcionam também sem *scroll-driven animations* (AC-12).

### Microinterações (AC-09)

- **Forma de onda:**
  - **Camada:** `Base::waveform()` passa a gerar uma segunda
    `<svg class="sc-track__wave sc-track__wave--sweep">` com todas as barras,
    sobreposta à primeira. A célula ganha `position: relative`, e a camada de
    varredura fica `absolute` com `inset: 0`.
  - **Animação:** a camada vai de `clip-path: inset(0 100% 0 0)` para
    `inset(0)` no `tr:hover` e no `tr:focus-within`.
  - **Por que no `<svg>`:** o recorte fica no elemento HTML, porque o
    `clip-path` em `<path>` usa outra caixa de referência.
  - **Reduced motion:** a transição de 600 ms existe só em
    `prefers-reduced-motion: no-preference`; com reduced motion, a varredura
    preenche na hora.
- **Troca de set:** em `site.js`, o `switchTo()` passa as mudanças do DOM para
  uma função `update`.

  ```js
  const animate = document.startViewTransition && root.classList.contains('sc-motion');
  if (!animate) return update();
  featured.style.viewTransitionName = 'sc-live-player';
  caption.style.viewTransitionName = 'sc-live-caption';
  document.startViewTransition(update).finished.finally(() => {
    featured.style.viewTransitionName = '';
    caption.style.viewTransitionName = '';
  });
  ```

  Os nomes valem só durante a transição, para não colidirem se houver dois
  widgets de Live sets. A duração é de 250 ms, via
  `::view-transition-group(sc-live-player)`, e
  `prefers-reduced-motion: reduce` zera as animações de
  `::view-transition-*`. O foco no `iframe` continua como hoje.
- **Anel no play:** `.sc-motion .sc-motion-on .sc-live__featured.is-in .sc-yt__button::after`
  roda `sc-ring` uma vez (1,2 s, borda limão, `scale` de .8 a 1.4 e
  `opacity` de .8 a 0), como o `cosmicRipple` do hero.
- **Próximo show:** `.sc-next.is-in::after` faz um anel limão com
  `animation-iteration-count: 3`, só com `opacity` e `scale`.

### Pausa do ticker (AC-10)

- **Marcação:** no PHP do hero, dentro de `.cosmicTicker`, entra
  `<button class="tickerToggle" type="button" aria-pressed="false" hidden data-label-pause="…" data-label-play="…">`
  com um ícone em SVG e `aria-label`. Os rótulos usam `__()`: "Pause ticker"
  e "Play ticker", traduzidos em `l10n.php` como "Pausar letreiro" e
  "Retomar letreiro".
- **Script:** o `cosmic-hero.js` remove o `hidden` quando não há reduced
  motion, alterna `.isPaused`, o `aria-pressed` e o `aria-label`. O handler é
  limpo no dispose do widget, como os outros, para não acumular no editor.
- **CSS:** `animation-play-state: paused` em `.isPaused`, `:hover` e
  `:focus-within`. O botão mede 32×32 px, tem foco visível e fica à direita,
  sobre o ticker. No `@media (prefers-reduced-motion: reduce)` atual, entra
  `.tickerToggle { display: none; }`.

## Estados e interação

| Situação | Comportamento esperado |
|---|---|
| Sem JS | Layout de hoje: nada escondido, sem camadas extras, ticker anda, sem botão de pausa |
| Reduced motion | Layout de hoje, ticker parado (como no 003), sem botão de pausa |
| Editor do Elementor | Layout de hoje; o controle "Movimento" aparece no painel |
| Navegador sem *scroll-driven* | Entradas e microinterações; sem parallax, linha de sinal e saída do hero |
| `/#live` ou recarga no meio da página | Elementos já visíveis entram com `.is-in` sem animar |
| Teclado | Foco nas linhas de faixa faz a varredura; o botão do ticker fica na ordem natural, depois do link de rolagem |
| Aba oculta | Nada a fazer: animações por rolagem não rodam sem rolagem, e os loops do hero já pausam (003, AC-04) |
| Celular (< 768 px) | Linha de sinal, entradas, microinterações, Live sets com a amplitude cheia, Sobre e galeria com amplitude menor |

O produto não tem tema escuro alternável. Fundo preto e papel são seções da
D2, não temas.

## Riscos e mitigação

| Risco | Mitigação |
|---|---|
| Conteúdo some se o script falhar depois de marcar `sc-motion` | Marcar a classe só depois de criar o observer; os elementos da primeira dobra entram já com `.is-in` |
| `prefix_class` não gera a classe com o switcher desligado | Teste do AC-02 no editor; se gerar, trocar por `SELECT` |
| `view-timeline` em contêiner do Elementor conflita com `overflow` | Usar o contêiner `.e-con` como sujeito; se o Elementor criar outro *scroller*, usar `.e-con-inner` |
| `clip-path` animado em 1 px gera pintura a cada quadro | O custo é desprezível (1 px de largura), mas confirmar no trace (AC-11) e trocar por `scaleY` com fundo sólido se aparecer tarefa longa |
| Entradas da Elementor ("Entrance animation") aplicadas pelo artista num widget Scorpion | Documentar no README do `wordpress/` que essas animações não devem ser usadas nos widgets Scorpion |

## Tests and criteria

Ver [PLAYWRIGHT.md](./PLAYWRIGHT.md).
