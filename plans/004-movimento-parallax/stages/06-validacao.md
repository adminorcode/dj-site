# Etapa 6 — Validação, desempenho e aprovação

**Status:** Concluída  
**Dependência:** etapas 2 a 5  
**Critérios:** AC-11, AC-12 e o fechamento de todos

## Entregável

O pacote validado de ponta a ponta, com medição de desempenho, revisão de
código e aprovação do usuário.

## Decisões

- **Aprovação sem vídeo:** o usuário conferiu o site direto na rede local e
  aprovou as etapas 4 e 5 em 2026-12-10 ("Muito bom!"). Gravar vídeos e
  rodar testes a cada ajuste ficou caro, então não há vídeo final.
- **Contraste do play:** o `.sc-sec a { color: inherit }` vencia a cor do
  `.sc-yt__play`, e o "Ver set completo" saía com texto claro sobre o limão
  (defeito do 003). O `.sc-yt__button` ganhou cor própria (`--sc-abyss`).
- **Nebulosa sem listener de scroll:** a rolagem passou a ser lida no loop do
  WebGL, que já existe, e o loop para quando o hero sai da tela
  (`IntersectionObserver`). Antes, a nebulosa desenhava a cada quadro em
  qualquer ponto da página e forçava o cálculo de estilo.
- **`/loja/` sem `motion.js`:** já coberto pelo teste "home carrega o
  movimento; a loja não carrega o script" do `motion.spec.mjs`; o
  `foundation.spec.mjs` não foi ampliado.
- **Desempenho no celular:** ganhos de eficiência em vez de cortar efeitos; ver [Desempenho](#desempenho).

## Desempenho

`npm run perf:motion` (Chrome do host com GPU, rolagem com `mouse.wheel` de
360 px a cada 120 ms) → [`evidence/performance.json`](../evidence/performance.json).

| Perfil | Maior tarefa | CLS | Listeners de scroll do plugin |
|---|---|---|---|
| Desktop 1440×900, CPU 1x | 0 (nenhuma tarefa longa) | 0 | 0 |
| Celular 390×844, CPU 4x | 0 (nenhuma tarefa longa; antes, 2 a 4 de 55–95 ms) | 0 | 0 |

Duas rodadas seguidas, as duas com `pass: true`.

**Primeira medição:** no celular havia uma tarefa longa por entrada de seção
(Música, Live sets, Sobre). Cortar efeitos um a um (WebGL, animações,
transições, entradas, estrelas, linha de sinal, hover, recortes dos títulos)
não resolvia. Antes de aliviar efeitos no celular, o usuário pediu para
procurar ineficiências; o rastreamento de invalidação de estilo mostrou o
hero animando fora da tela.

**Ganhos aplicados, sem tirar nenhum efeito:**

1. **Animações do hero pausadas fora da tela:** um `IntersectionObserver`
   põe `isOffscreen` no hero, e a onda do botão e o letreiro (infinitas)
   param. Eram as maiores fontes de recálculo de estilo durante a rolagem.
2. **Estrelas do hero (canvas 2D) pausadas fora da tela:** redesenhavam a
   cada 40 ms em qualquer ponto da página.
3. **`content-visibility: auto` nas seções:** o navegador pula estilo,
   layout e pintura das seções longe da tela (`contain-intrinsic-size: auto
   900px`), ligado só depois da carga (classe `sc-lazy`, posta pelo
   `motion.js` junto com o fim da janela de chegada): ligado desde o início,
   a âncora `/#live` às vezes parava no lugar errado, porque o navegador a
   posicionava com as alturas estimadas. Fica de fora a seção com a barra rápida, porque a contenção
   prenderia o `position: fixed`. Os filhos que passam da seção (estrelas,
   foto do live) já eram recortados por um pai com `overflow: hidden`.
4. **Barra rápida sem `backdrop-filter`:** com fundo a 92 % o desfoque
   quase não aparecia (agora 94 %, sem desfoque).

| Variante (3 rodadas no celular a 4x) | Tarefas longas por rolagem |
|---|---|
| Antes | 3 a 4 |
| Só o item 1 | 1, 2 e 0 |
| Itens 1, 2 e 4 | 1, 0 e 1 (51–56 ms, só no topo) |
| Itens 1 a 4 | 0, 0 e 0 |

Efeito colateral do item 3: a transição de entrada congela enquanto a seção
está longe da tela e termina quando ela volta. O teste "entradas acontecem
uma vez e terminam visíveis" passou a conferir a opacidade seção a seção, na
tela.

`npm run perf:hero` (AC-05 do 003), na mesma máquina: master (`:8889`) e 004
(`:8890`) têm tarefas longas só durante a carga (até ~4,6 s) e nenhuma
depois, nos dois perfis.

## Merge com o `master`

O `master` recebeu a loja do 003 (`c667aa7`) depois que o 004 saiu dele. Os
conflitos eram acréscimos dos dois lados (tradução, README, STATUS) e
ficaram os dois. A suíte completa depois do merge (97 passed, 1 failed)
achou um defeito da junção: no celular, a grade de produtos é um carrossel
horizontal, e o terceiro cartão, fora da tela na horizontal, nunca entrava.
Agora, num carrossel, os cartões entram juntos com o primeiro que aparece.

## Tarefas

- [x] **Desempenho:** `scripts/motion-performance.mjs`, `npm run perf:motion`,
  `evidence/performance.json`; zero listeners de scroll do plugin e CLS 0.
  Sem tarefas longas nos dois perfis.
- [x] `npm run perf:hero`: sem tarefas longas depois da carga, como no master.
- [x] **Peso:** `motion.js` com 1.076 bytes em gzip (limite 3 KB).
- [x] **Carregamento:** `/loja/` sem `motion.js` (teste do `motion.spec.mjs`).
- [x] **Suíte completa:** `npm run test:ui` (desktop, mobile e firefox).
- [x] **Varredura de 360 a 1920 px** nos dois idiomas.
- [x] **Revisão de código** com `review-changes --require-evidence`.
- [x] **Aprovação do usuário** (no site, sem vídeo).
- [x] `README.md` deste plano e `plans/STATUS.md`.
- [x] README do `wordpress/`: controle "Movimento", `sc-still`, filtro
  `scorpion_motion_enabled` e o aviso sobre as "Entrance animations".

## Evidências

Revisão: [`evidence/etapa6-review.json`](../evidence/etapa6-review.json),
validada com `validate_review.py --require-evidence`.

| Comando (em `wordpress/`) | Resultado |
|---|---|
| `npm run test:ui` | 92 passed, 9 skipped (desktop, mobile, firefox), 6,9 min |
| Varredura 360/390/768/1024/1440/1920 px em `/` e `/en/` (spec temporário em `.local/debug/`) | sem rolagem lateral e sem título vazando |
| `npm run perf:motion -- http://192.168.0.241:8890/` (2×, depois dos ganhos) | desktop e celular 4x: 0 tarefas longas; CLS 0; 0 listeners |
| `npm run test:ui -- tests/hero.spec.mjs tests/home.spec.mjs tests/motion.spec.mjs tests/i18n.spec.mjs`, depois `editor` e `foundation` (depois dos ganhos) | verdes; o teste de entradas foi ajustado ao `content-visibility` |
| `npm run perf:hero -- URL` (master e 004) | sem tarefas longas depois da carga nos dois |
| `gzip -c .../build/motion.js \| wc -c` | 1.076 bytes |
