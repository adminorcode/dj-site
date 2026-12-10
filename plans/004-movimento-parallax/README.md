# 004 — Parallax e movimento nas seções D2

**Branch:** `codex/004-movimento-parallax`, a partir de `master`, em worktree  
**Status:** Em andamento  
**Prioridade:** não definida  
**Dependências:** plano 003, etapas 1 a 4 (plugin `scorpion-core`, widgets D2,
seed da home e do press kit, testes Playwright contra a porta 8889)  
**Data:** 2026-12-09  
**Tracker externo:** N/A

## Por quê

Na home, só o hero tem movimento: a nebulosa WebGL, as estrelas com parallax
do mouse, o shockwave, o ripple do CTA e o ticker. Da música ao rodapé, a
direção D2 é estática, com exceção dos hovers. O resultado é uma
página com um começo vivo e um resto parado, que não combina com a identidade
de um DJ de psytrance.

O objetivo é dar profundidade e ritmo à rolagem sem prejudicar a leitura, a
acessibilidade, o desempenho validado no 003 (AC-05) e a edição no Elementor.
Os princípios valem para todos os efeitos:

- **Movimento serve à leitura:** o parallax fica só nas camadas decorativas, como
  fotos de fundo, estrelas e a constelação. Texto, tabelas, formulários e botões
  não se deslocam com a rolagem.
- **Um movimento por elemento, e só uma vez:** entradas acontecem na primeira
  vez que a seção aparece. Nada fica em loop, exceto o que já existe no hero.
- **Sem custo na thread principal:** o parallax usa CSS com *scroll-driven
  animations*, as entradas usam um único `IntersectionObserver` e não há
  `scroll` listener. As animações mexem só em `transform`, `opacity` e
  `clip-path`.
- **Desligável:** com *reduced motion*, sem JavaScript, no editor do Elementor
  ou com a opção "Movimento" desligada no widget, o site fica exatamente como
  hoje.

## Escopo

1. Fundação de movimento no `scorpion-core`: `motion.css`, `src/motion.js`,
   chave global `html.sc-motion`, opção "Movimento" nos widgets e proteções
   (reduced motion, sem JS, editor, navegador sem suporte).
2. **Linha de sinal:** a linha lateral de cada seção se preenche com a cor do
   sinal até a altura do centro da tela, como uma barra de progresso.
3. **Parallax:**
   - foto de fundo do Live sets;
   - estrelas das seções `sc-stars`;
   - constelação e foto do Sobre;
   - fotos da galeria dentro da moldura;
   - saída do conteúdo do hero.
4. **Entradas das seções:**
   - marcador da linha que acende;
   - título revelado por máscara;
   - rótulo vertical digitado;
   - linhas, itens e fotos em sequência.
5. **Microinterações:**
   - varredura da forma de onda das faixas no hover e no foco;
   - troca de vídeo do Live sets com transição;
   - anel no play na primeira aparição;
   - pulso do cartão "Próximo show".
6. **Ticker do hero:** botão de pausa (WCAG 2.2.2) e pausa no hover e no
   foco. Esta era a sugestão 7 do plano 003.

Especificação técnica: [FRONTEND.md](./FRONTEND.md).
Verificações de UI: [PLAYWRIGHT.md](./PLAYWRIGHT.md).

## Critérios de aceite

- [ ] **AC-01** — **Chave global e proteções.** As animações de rolagem e de
  entrada só rodam quando o `motion.js` marca `<html class="sc-motion">`. Ele
  só marca quando há JavaScript, não há `prefers-reduced-motion: reduce`, a
  página não está no editor do Elementor e há `IntersectionObserver`. Fora
  dessas condições, todo o conteúdo fica visível na posição final, sem
  animação de entrada nem parallax. Mudar a preferência de reduced motion com
  a página aberta desliga o movimento sem recarregar.
- [ ] **AC-02** — **Opção "Movimento" no Elementor.** O hero e os widgets D2
  com efeitos têm o controle "Movimento" (liga/desliga, ligado por padrão) na
  aba Conteúdo. Com ele desligado, o wrapper do widget publicado sai sem a
  classe `sc-motion-on` e o widget fica estático em `/` e em `/en/`, enquanto
  os demais widgets continuam animados. Nas seções (contêineres), a classe
  `sc-still` desliga a linha de sinal e as estrelas.
- [ ] **AC-03** — **Linha de sinal.** Em cada seção `sc-sec`, inclusive as
  `sc-flush` que desenham a própria `.sc-rail`, um traço de 1 px sobre a linha
  lateral se preenche de cima para baixo. A ponta fica na altura do centro da
  tela: vazio quando o topo da seção está no centro, cheio quando o fim passa
  dele. A cor é ciano no fundo preto e tinta (`--sc-abyss`) no papel. O traço
  não muda o layout e acompanha a linha em 1440, 1024 e 390 px.
- [ ] **AC-04** — **Parallax do Live sets.** A foto de fundo
  (`.sc-live__bg img`) se desloca verticalmente mais devagar que o conteúdo,
  com amplitude máxima de ±8% da altura e zoom de cobertura. Ao longo de toda
  a rolagem da seção, nenhuma borda da foto aparece. No celular, a amplitude
  cai pela metade.
- [ ] **AC-05** — **Parallax das estrelas.** Nas seções `sc-stars`, duas
  camadas de estrelas (perto e longe) se deslocam em velocidades diferentes
  durante a rolagem. Sem movimento, o fundo de estrelas atual continua igual.
- [ ] **AC-06** — **Parallax do Sobre e da galeria (≥ 768 px).**
  - **Sobre:** a constelação e a foto andam em direções opostas, com amplitude
    de até 40 px.
  - **Galeria:** cada foto desliza dentro da própria moldura, sem mudar o grid,
    e o zoom do hover continua funcionando.
  - **Abaixo de 768 px:** nada disso se move.
- [ ] **AC-07** — **Saída do hero.** Enquanto o hero sai da tela, o conteúdo
  (`.cosmicContent`) sobe e esmaece até a opacidade 0. A nebulosa, as estrelas
  e o menu não se movem. Com o hero na tela, a opacidade é 1, então a primeira
  dobra não muda.
- [x] **AC-08** — **Entrada das seções.** Na primeira vez que entram na tela:
  - o marcador (`.sc-mark`) acende;
  - o título (`.sc-head__title`, `.sc-about__title`) é revelado de baixo para
    cima;
  - o rótulo vertical (`.sc-movement`) é digitado;
  - as linhas da agenda, os itens da lista de sets e as fotos da galeria
    entram em sequência, com até 6 itens escalonados.

  Cada elemento anima uma vez e no máximo por 700 ms, e nada que já está na tela
  no carregamento fica escondido. Em uma rolagem completa da página, todos os
  elementos com `data-sc-reveal` terminam com opacidade 1.
- [x] **AC-09** — **Microinterações.**
  - **Forma de onda:** varre da esquerda para a direita no hover ou no foco da
    linha da faixa.
  - **Troca de set:** ao escolher outro set na lista, a legenda e o player
    trocam com transição curta quando o navegador tem View Transitions; sem
    ele, trocam na hora, como hoje.
  - **Play:** o botão do vídeo em destaque mostra um anel limão uma única vez,
    quando aparece.
  - **Próximo show:** o cartão pulsa no máximo 3 vezes ao aparecer.
  - **Testes do 003:** o Live sets continua passando no `home.spec.mjs`.
- [x] **AC-10** — **Pausa do ticker.**
  - O hero tem um botão alcançável pelo teclado que pausa e retoma o ticker,
    com `aria-pressed` e rótulo traduzido em pt-BR e EN.
  - O ticker também pausa enquanto o ponteiro ou o foco estão nele.
  - Com reduced motion, o ticker continua parado e o botão fica oculto.
- [ ] **AC-11** — **Desempenho e estabilidade.**
  - **Rolagem da home de ponta a ponta** (Chrome do host, CPU 4x, 390×844):
    nenhuma tarefa longa acima de 50 ms depois da inicialização e
    deslocamento acumulado de layout (CLS) abaixo de 0,01.
  - **Peso:** o `motion.js` fica abaixo de 3 KB com gzip.
  - **Carregamento:** o `motion.js` carrega só em páginas com widgets
    Scorpion, e `/loja/` não o carrega. O `motion.css` é global como o
    `site.css`, mas fica inerte sem `.sc-motion`.
  - **Código:** sem `scroll` listener e sem erros no console.
  - **Layout:** sem rolagem lateral nem palavra partida de 360 a 1920 px nos
    dois idiomas.
- [x] **AC-12** — **Navegador sem *scroll-driven animations*.** Nos navegadores
  que não suportam `animation-timeline: view()`:
  - o parallax, a linha de sinal e a saída do hero ficam estáticos;
  - as entradas (AC-08) e as microinterações (AC-09) continuam funcionando;
  - não há erro no console.

  Este critério é verificado no Firefox do Playwright, conforme o que ele
  suportar na versão fixada.
- [ ] **AC-13** — **Editor do Elementor.** No preview do editor, todo o
  conteúdo fica visível e estático. Editar um widget várias vezes não deixa
  conteúdo escondido nem duplica camadas inseridas pelo `motion.js`, como a
  linha de sinal e as estrelas.

## Validação

Comandos no diretório `wordpress/`, com o ambiente do 003 rodando
(`npm run bootstrap`). Seguir o padrão do projeto: rodar só as specs afetadas
e deixar a suíte completa para a validação final.

| Critério | Implementação/teste | Evidência esperada | Estado |
|---|---|---|---|
| AC-01 | `src/motion.js`, `assets/css/motion.css` | `motion.spec.mjs`: `sc-motion` presente/ausente por condição; conteúdo visível sem JS e com reduced motion; troca da preferência ao vivo | Chave e reduced motion passaram na etapa 1 ([evidências](./stages/01-fundacao.md#evidências)); entradas ficam para a etapa 4 |
| AC-02 | Trait `Motion` (`trait-motion.php`), widgets D2 e hero | `editor.spec.mjs`: desligar "Movimento" no Live sets, publicar, conferir a ausência de `sc-motion-on` e a foto parada em `/` e `/en/` | Classe por widget passou na etapa 1 (fixture `/scorpion-fixture-motion/`); efeito parado é conferido a partir da etapa 3 |
| AC-03 | `motion.js` (inserção da `.sc-signal-line`), `motion.css` | `motion.spec.mjs`: fração visível do `clip-path` ≈ 0 no topo, ≈ 0,5 no meio, 1 no fim da seção (±0,1); cor por fundo; capturas 1440 e 390 | Passou na etapa 2 ([evidências](./stages/02-linha-de-sinal.md#evidências)) |
| AC-04 | `motion.css` (`.sc-live__bg img`) | `motion.spec.mjs`: transform diferente em duas posições; caixa da foto cobre a seção em 5 posições | Pendente |
| AC-05 | `motion.js` (camadas `.sc-starfield`), `motion.css` | `motion.spec.mjs`: duas camadas, deslocamentos diferentes entre duas posições | Pendente |
| AC-06 | `motion.css` (Sobre e galeria), moldura `.sc-about__frame` | `motion.spec.mjs`: translação em 1440, `none` em 390; hover ainda aplica `scale` | Pendente |
| AC-07 | `motion.css` (`.cosmicContent`) | `motion.spec.mjs`: opacidade 1 no topo, < 0,1 com o hero quase fora | Pendente |
| AC-08 | `data-sc-reveal` nos widgets, `motion.js`, `motion.css` | `motion.spec.mjs`: `.is-in` após rolar; todos com opacidade 1 ao fim; nada escondido na primeira dobra | Passou na etapa 4 ([evidências](./stages/04-entradas.md#evidências)) |
| AC-09 | `Base::waveform()`, `site.js` (`switchTo`), `motion.css` | `motion.spec.mjs` + `home.spec.mjs` (live sets) verdes | Passou na etapa 5 ([evidências](./stages/05-microinteracoes.md#evidências)) |
| AC-10 | `class-cosmic-hero.php`, `src/cosmic-hero.js`, `cosmic-hero.css`, `languages/` | `hero.spec.mjs`: botão, `aria-pressed`, `animation-play-state`, teclado, rótulo em `/en/` | Passou na etapa 5 ([evidências](./stages/05-microinteracoes.md#evidências)) |
| AC-11 | `scripts/motion-performance.mjs` | JSON em `evidence/` com tarefas longas e CLS; `home.spec.mjs`, `i18n.spec.mjs` e `foundation.spec.mjs` verdes | Parcial: desktop, CLS, listeners, peso e suíte passam; celular a 4x tem tarefas de 55–95 ms na entrada de seções ([etapa 6](./stages/06-validacao.md#desempenho)) |
| AC-12 | `@supports` em `motion.css` | `motion.spec.mjs` no projeto `firefox` | Passou (suíte completa da [etapa 6](./stages/06-validacao.md#evidências)) |
| AC-13 | Guardas de editor em `motion.js` | `editor.spec.mjs`: preview sem `sc-motion`, 1 `.sc-signal-line` por seção após 5 edições | Preview sem `sc-motion` passou na etapa 1; camadas na etapa 2 |

Validações do perfil `.specdev/project.json` cobrem o Next/Strapi e não se
aplicam. As aplicáveis são as do 003:

- `npm run assets:build`;
- `php -l` no contêiner;
- Playwright contra a porta 8889;
- o script de desempenho com o Chrome do host.

## Etapas

| Etapa | Documento | Dependência |
|---|---|---|
| 1 | [Fundação de movimento](./stages/01-fundacao.md) | 003.4 |
| 2 | [Linha de sinal](./stages/02-linha-de-sinal.md) | 1 |
| 3 | [Parallax](./stages/03-parallax.md) | 1 |
| 4 | [Entrada das seções](./stages/04-entradas.md) | 1 |
| 5 | [Microinterações e pausa do ticker](./stages/05-microinteracoes.md) | 1 |
| 6 | [Validação, desempenho e aprovação](./stages/06-validacao.md) | 2, 3, 4, 5 |

A etapa 1 é a única que bloqueia as outras. As etapas 2 a 5 mexem nos mesmos
arquivos (`motion.css`, `motion.js`) e por isso seguem em sequência. O
primeiro marco revisável é a etapa 3, com um vídeo da rolagem para o usuário
aprovar a intensidade do parallax antes das entradas.

## Decisões pendentes

| ID | Decisão | Sugestão |
|---|---|---|
| D-01 | Fallback em JavaScript para o parallax nos navegadores sem *scroll-driven animations* | **Não.** O site fica estático nesses navegadores (AC-12). Um fallback exigiria `scroll` listener e rAF, o que vai contra o AC-11. |
| D-02 | Parallax no celular | **Só no Live sets**, com metade da amplitude. Sobre e galeria ficam parados abaixo de 768 px; a linha de sinal e as entradas valem em todos os tamanhos. |
| D-03 | Granularidade do liga/desliga | **Um controle por widget** (AC-02), mais o filtro PHP `scorpion_motion_enabled` para desligar tudo sem editar páginas. Uma opção global no kit do Elementor exigiria aba própria no kit e não compensa. |
| D-04 | Base da branch | **Decidido (2026-12-09):** o 003 foi levado ao `master` e a branch parte do `master`, numa worktree. |

## Retomada

**Último passo concluído:** etapa 6 (validação), 2026-12-10; o usuário aprovou as etapas 4 e 5 no site. A intensidade do
parallax foi aprovada em 2026-12-09 após dois aumentos. Worktree
`.claude/worktrees/004-movimento-parallax`, com a stack própria `scorpion-004`
em `http://192.168.0.241:8890` (rede local). As sugestões de D-01 a D-03
valem até revisão.  
**Revisão:** etapa 1 em `a0fb907`; etapa 2 revisada em
[`evidence/etapa2-review.json`](./evidence/etapa2-review.json); etapa 3 em
[`evidence/etapa3-review.json`](./evidence/etapa3-review.json); etapa 4 em
[`evidence/etapa4-review.json`](./evidence/etapa4-review.json); etapa 5 em
[`evidence/etapa5-review.json`](./evidence/etapa5-review.json); etapa 6 em
[`evidence/etapa6-review.json`](./evidence/etapa6-review.json).  
**Bloqueio:** nenhum.  
**Próxima ação:** decisão do usuário sobre o AC-11 no celular (aceitar as
tarefas de 55–95 ms na entrada de seções a CPU 4x, aliviar efeitos no celular
ou investigar mais). Depois, levar a branch ao `master`.

## Sugestões de melhoria

Ficaram fora dos critérios e só entram se o usuário aceitar.

1. **Merch com foto das costas no hover:** cada produto do WooCommerce precisa
   de uma segunda foto na galeria. Depende da etapa 5 do 003.
2. **Ondas de rádio na lista de sinal:** anéis saindo do botão de inscrição e
   animação de confirmação depois do envio.
3. **Botão "magnético" no booking:** o CTA limão segue o cursor alguns pixels
   no desktop.
4. **Cursor próprio**, como nas referências em `references/`. Só no desktop e
   desligado com reduced motion; o ganho é baixo diante do risco de
   acessibilidade.
5. **Elementor "Entrance animations"**, nativas e gratuitas. Ficam descartadas
   porque usam animate.css genérico, escondem o conteúdo com
   `elementor-invisible` e não seguem a D2. Se alguma for aplicada por engano
   num widget Scorpion, a etapa 6 confere que ela não conflita com o
   `data-sc-reveal`.

## Fora de escopo

- Elementor Pro e os "Motion Effects" do Pro.
- Bibliotecas de animação (GSAP, Lenis, Locomotive) e rolagem suavizada.
  A rolagem fica nativa.
- Mudanças no WebGL, na nebulosa ou nas estrelas do canvas do hero.
- Movimento em páginas do WooCommerce (loja, carrinho, checkout).
