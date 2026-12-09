# Etapa 6 — Validação, desempenho e aprovação

**Status:** Não iniciada  
**Dependência:** etapas 2 a 5  
**Critérios:** AC-11, AC-12 e o fechamento de todos

## Entregável

O pacote validado de ponta a ponta, com medição de desempenho, revisão de
código e aprovação do usuário em vídeo.

## Tarefas

- [ ] **Desempenho:**
  - `scripts/motion-performance.mjs` e o script `perf:motion` no
    `package.json`;
  - rodar e salvar `evidence/performance.json`;
  - nenhuma tarefa longa acima de 50 ms na rolagem, CLS abaixo de 0,01 e zero
    `scroll` listeners do plugin.
- [ ] Rodar `npm run perf:hero` de novo: o AC-05 do 003 não pode piorar com o
  `motion.js` na página.
- [ ] **Peso:** `motion.js` abaixo de 3 KB com gzip
  (`gzip -c plugin/assets/build/motion.js | wc -c`).
- [ ] **Carregamento:** `/loja/` sem `motion.js`, via o teste do
  `foundation.spec.mjs`, ampliado.
- [ ] **Suíte completa:** `npm run test:ui` nos projetos `desktop` e
  `mobile`, mais `motion.spec.mjs` no `firefox`.
- [ ] **Varredura de 360 a 1920 px** nos dois idiomas (procedimento do 003):
  sem rolagem lateral nem palavra partida.
- [ ] **Revisão de código** com a skill `review-changes` e
  `--require-evidence`, registrando a base, o head e o `git status --short`.
- [ ] **Vídeos finais** de desktop e celular e **aprovação do usuário**.
- [ ] Atualizar o `README.md` deste plano (tabela de validação, retomada) e o
  `plans/STATUS.md`.
- [ ] README do `wordpress/`: documentar o controle "Movimento", a classe
  `sc-still`, o filtro `scorpion_motion_enabled` e o aviso de não usar as
  "Entrance animations" do Elementor nos widgets Scorpion.

## Pronto quando

- Todos os AC estão marcados, com evidência e revisão.
- O usuário aprovou o resultado.
- Há uma entrada no `STATUS.md`.

## Evidências

A preencher na execução.
