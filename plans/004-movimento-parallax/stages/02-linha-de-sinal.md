# Etapa 2 — Linha de sinal

**Status:** Não iniciada  
**Dependência:** etapa 1  
**Critérios:** AC-03, parte do AC-12

## Entregável

A linha lateral de cada seção se preenche com a cor do sinal acompanhando o
centro da tela. É o elemento mais característico do pacote e o primeiro a
validar visualmente.

## Tarefas

- [ ] `motion.js`: inserir `.sc-signal` em cada `.e-con.sc-sec:not(.sc-still)`
  quando houver suporte a *scroll-driven animations*, sem duplicar.
- [ ] `motion.css`:
  - `view-timeline: --sc-sec` nas seções;
  - keyframes `sc-signal` com `clip-path`;
  - cores por fundo: preto, papel e os dois degradês, inclusive a parada de
    220 px no celular.
- [ ] Conferir o intervalo `cover 50vh cover calc(100% - 50vh)` no Chrome. Se
  não resolver como esperado, trocar pela alternativa com `entry`/`exit` e
  registrar a decisão aqui.
- [ ] Conferir o alinhamento com a `.sc-rail` das seções `sc-flush` (Live
  sets e booking) em 1440, 1024 e 390 px.
- [ ] Comentário de topo do `site.css`: documentar a classe `sc-still`.
- [ ] `motion.spec.mjs`: teste 4 e o caso condicional no Firefox.

## Pronto quando

- O teste 4 passa nos três projetos (no Firefox, conforme o suporte).
- As capturas de `#about` com a linha pela metade, em 1440 e 390, estão
  anexadas.

## Evidências

A preencher na execução.
