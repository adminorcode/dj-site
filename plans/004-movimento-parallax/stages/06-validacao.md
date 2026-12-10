# Etapa 6 — Validação, desempenho e aprovação

**Status:** Validada; AC-11 com ressalva no celular (decisão do usuário)  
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
- **Desempenho no celular:** ver [Desempenho](#desempenho).

## Desempenho

`npm run perf:motion` (Chrome do host com GPU, rolagem com `mouse.wheel` de
360 px a cada 120 ms) → [`evidence/performance.json`](../evidence/performance.json).

| Perfil | Maior tarefa | CLS | Listeners de scroll do plugin |
|---|---|---|---|
| Desktop 1440×900, CPU 1x | 0 (nenhuma tarefa longa) | 0 | 0 |
| Celular 390×844, CPU 4x | 55 a 95 ms, 2 a 4 tarefas | 0 | 0 |

No celular, cada tarefa longa é **uma só, na entrada de uma seção** (Música,
Live sets, Sobre), não uma trepidação contínua. Sem o `motion.css` não há
nenhuma; com reduced motion, também nenhuma. Experimentos (cada um em 2 a 3
rodadas) que **não** eliminaram as tarefas:

- sem WebGL; sem as animações e `view-timeline`; sem as transições; sem as
  entradas (estado escondido neutralizado);
- sem as camadas de estrelas; sem a linha de sinal; sem hover (pointer-events).

O custo é o cálculo de estilo do conjunto (≈ 30 ms a 4x, ≈ 8 ms sem
limitação) quando a seção entra. O limite de 50 ms do AC-11 não é atingido
no celular a 4x; fica para o usuário decidir entre aceitar, aliviar efeitos
no celular ou investigar mais.

`npm run perf:hero` (AC-05 do 003), na mesma máquina: master (`:8889`) e 004
(`:8890`) têm tarefas longas só durante a carga (até ~4,6 s) e nenhuma
depois, nos dois perfis.

## Tarefas

- [x] **Desempenho:** `scripts/motion-performance.mjs`, `npm run perf:motion`,
  `evidence/performance.json`; zero listeners de scroll do plugin e CLS 0.
  Tarefas longas: ver acima.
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
| `npm run perf:motion -- http://192.168.0.241:8890/` | desktop: 0 tarefas longas; celular 4x: maior 70 ms; CLS 0; 0 listeners |
| `npm run perf:hero -- URL` (master e 004) | sem tarefas longas depois da carga nos dois |
| `gzip -c .../build/motion.js \| wc -c` | 1.076 bytes |
