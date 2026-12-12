# Etapa 2 — Linha de sinal

**Status:** Concluída  
**Dependência:** etapa 1  
**Critérios:** AC-03, parte do AC-12 e do AC-13

## Entregável

A linha lateral de cada seção se preenche com a cor do sinal, acompanhando o
centro da tela. É o elemento mais característico do pacote e o primeiro a
validar visualmente.

## Decisões

- **Nome da classe:** a camada se chama `.sc-signal-line`. O FRONTEND.md
  previa `.sc-signal`, mas essa classe já é a do formulário da lista de sinal
  (`<div class="sc-signal">`). A primeira versão posicionava e recortava o
  formulário, e o teste "lista de sinal" do 003 caiu por isso. O problema foi
  corrigido antes do commit.
- **Quais seções recebem a camada:** só as que têm linha lateral, ou seja,
  `sc-black`, `sc-paper` e as `sc-flush` com `.sc-rail` (Live sets e
  booking). O rodapé (`sc-flush` sem linha) fica sem.
- **Celular:** nas seções de transição, a linha do `site.css` é de uma cor
  só, então a de sinal também: ciano nas seções de base preta e tinta nas de
  papel. O degradê com parada de 220 px, previsto no plano, não existe na
  linha do celular.
- **Intervalo:** `cover 50vh cover calc(100% - 50vh)` funcionou no Chromium
  e no Firefox da imagem do Playwright, sem precisar da alternativa com
  `entry`/`exit`.
- **Firefox:** a imagem do Playwright 1.65.2 suporta *scroll-driven
  animations*. O caminho sem suporte (AC-12) é testado forçando
  `CSS.supports` a responder falso.

## Tarefas

- [x] `motion.js`: inserir `.sc-signal-line` em cada `.e-con.sc-sec:not(.sc-still)`
  com linha lateral, quando houver suporte a *scroll-driven animations*, sem
  duplicar.
- [x] `motion.css`:
  - `view-timeline: --sc-sec` nas seções;
  - keyframes `sc-signal-line` com `clip-path`;
  - cores por fundo: preto, papel e os dois degradês;
  - camada oculta sem `.sc-motion`.
- [x] Conferir o intervalo `cover 50vh cover calc(100% - 50vh)`.
- [x] Alinhamento com a `.sc-rail` do Live sets: a coordenada x é a mesma em
  1440 e 390 px, conferida pelo teste. Em 1024 px só valem as variáveis, sem
  teste automático.
- [x] Comentário de topo do `site.css`: documentar a classe `sc-still`.
- [x] `motion.spec.mjs`:
  - teste "linha de sinal acompanha o centro da tela";
  - teste "navegador sem scroll-driven animations".
- [x] `editor.spec.mjs`: preview sem `.sc-signal-line` (AC-13).

## Pronto quando

- [x] Os testes passam nos três projetos.
- [x] As capturas de `#about` com a linha pela metade foram geradas:
  `.local/evidence/004-etapa2-sinal-{desktop,mobile,firefox}.png`. Elas
  ficam fora do Git.

## Evidências

Revisão: [`evidence/etapa2-review.json`](../evidence/etapa2-review.json),
validada com `validate_review.py --require-evidence`. Veredito: aprovado, com
2 achados P3. Base `a0fb907` mais a árvore local.

| Comando (em `wordpress/`) | Resultado |
|---|---|
| `npm run assets:build` | `build/motion.js` com 1,5 KB |
| `npm run test:ui -- tests/motion.spec.mjs` | 21 passed (desktop, mobile, firefox) |
| `npm run test:ui -- tests/home.spec.mjs tests/i18n.spec.mjs --project desktop --project mobile` | 21 passed, 3 skipped |
| `npm run test:ui -- tests/editor.spec.mjs --project desktop -g "Movimento"` | 1 passed |
