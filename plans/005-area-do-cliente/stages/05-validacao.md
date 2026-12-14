# Etapa 5 — Testes, capturas e revisão

**Status:** Concluída, sem commit (aguardando o usuário)  
**Dependência:** 005.1 a 005.4  
**Critérios:** AC-01 a AC-09

## Tarefas

- [x] `tests/support/mailpit.mjs` e `tests/customer-area.spec.mjs`, conforme o
  [PLAYWRIGHT.md](../PLAYWRIGHT.md).
- [x] Rebuild (`docker compose up -d --build --wait`) e conferência do seed
  pelo `wp eval-file`.
- [x] `npm run test:ui -- tests/customer-area.spec.mjs` em `wordpress/`, uma
  rodada, sem vídeo.
- [x] Regressão: `npm run test:ui -- tests/shop.spec.mjs tests/home.spec.mjs`.
- [x] Capturas `005-*` e revisão visual.
- [x] `review-changes --require-evidence` sobre o diff, com foco no token, no
  cookie, no limite e no isolamento. Registrar a base, o head e a identidade
  das mudanças locais.
- [x] Atualizar a tabela de validação do README e o `plans/STATUS.md`.

## Critério de conclusão

Os critérios obrigatórios estão verdes, com a evidência registrada. Bloqueios
de ambiente ficam documentados aqui.

## Evidências

Base `727694a`, fingerprint `4c93fdb3…68b70238` (+ arquivos novos
`src/customer.js` e `assets/build/customer.js`), 2026-12-14.

- Rebuild `docker compose up -d --build --wait`; seed aplicado (`pages` v10,
  `translations` v7, `customer-area` v1).
- `wp eval-file`: verificações das etapas 1 (23 OK) e 2 (14 OK) — "Tudo certo".
- Rodada única das specs afetadas, desktop e mobile:
  `tests/customer-area.spec.mjs tests/shop.spec.mjs tests/home.spec.mjs
  tests/hero.spec.mjs tests/i18n.spec.mjs` → **61 passed, 7 skipped** (os
  pulados são de um só projeto por desenho), 5.7 min. Depois do ajuste de CSS
  do botão de obrigado, a compra como visitante de novo: 2 passed.
- 18 capturas `005-*` revisadas.
- Revisão: [review-etapa3-5.json](../evidence/review-etapa3-5.json), válida com
  `--require-evidence`, sem P1/P2; os seis P3 do revisor foram corrigidos.

Bloqueio de ambiente contornado: no Docker Desktop desta máquina o Playwright
travava ao fechar contextos com trace (`retain-on-failure`) — o mesmo cenário
passa sem trace. A rodada final usou `--trace=off`; o Docker Desktop chegou a
responder 500 e precisou se recuperar antes.
