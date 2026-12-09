# Etapa 1 — Fundação de movimento

**Status:** Concluída, sem commit (aguardando o usuário)  
**Dependência:** 003.4 (widgets D2 e seed)  
**Critérios:** AC-01, AC-02, AC-13 e a base do AC-11

## Entregável

A infraestrutura de movimento existe e está desligável, mas ainda não há
nenhum efeito visível novo. O site fica igual ao de hoje, agora com:

- a chave `html.sc-motion`;
- o controle "Movimento" nos widgets;
- as specs da chave global.

## Ambiente da worktree

- **Worktree:** `.claude/worktrees/004-movimento-parallax`, na branch
  `codex/004-movimento-parallax`, criada a partir do `master` `a196c3f`.
- **Stack própria:** o `wordpress/.env` local, ignorado pelo Git, define
  `COMPOSE_PROJECT_NAME=scorpion-004`, a porta 8890 e o phpMyAdmin na 8894.
  Contêineres, rede e volumes ficam separados da checkout principal, que
  continua em `scorpion` na 8889.
- **Imagens compartilhadas:** `scorpion-wordpress:local` e
  `scorpion-node:local` têm o mesmo nome nas duas stacks. O último build
  vale para quem recriar os contêineres. A checkout principal deve rodar
  `docker compose up -d --build` antes de testar.

## Tarefas

- [x] Criar a branch `codex/004-movimento-parallax` a partir de `master`
  numa worktree (D-04).
- [x] `src/motion.js`:
  - `allowed()` e a ordem de inicialização descritas no
    [FRONTEND.md](../FRONTEND.md#chave-global-srcmotionjs), ainda sem
    camadas decorativas;
  - observer dos `[data-sc-reveal]`;
  - pré-marcação dos elementos já visíveis e dos widgets parados;
  - reação à troca de reduced motion.
- [x] `plugin/assets/css/motion.css`:
  - variáveis de duração e curva;
  - estados `[data-sc-reveal]` sob `.sc-motion .sc-motion-on`;
  - `@media print`.
- [x] `class-plugin.php`:
  - registrar o estilo e o script `scorpion-motion`;
  - enfileirar o estilo junto do `site.css`;
  - filtro `scorpion_motion_enabled` com o script inline `before`.
- [x] Controle "Movimento":
  - o `motion_control()` ficou no trait `Motion`
    (`includes/widgets/trait-motion.php`), usado por `Base` e por
    `Cosmic_Hero`, que não estende `Base`;
  - chamado em título de seção, música, sobre, galeria, live sets, agenda,
    merch e hero.
- [x] `class-base.php`: `get_script_depends()` padrão e `reveal()`.
- [x] Ajustar `get_script_depends()` de `Live_Sets`, `Quick_Bar` e
  `Cosmic_Hero`.
- [x] **Confirmado:** com o switcher desligado, o `prefix_class` não gera
  classe nenhuma no wrapper (teste "opção Movimento"). O `SWITCHER` ficou.
- [x] Fixture de teste: passo `fixture-motion` em `seed/seed.php`, na página
  `/scorpion-fixture-motion/`. Tem dois títulos de seção, um ligado e outro
  desligado. Serve aos testes da etapa e substitui o `fixture-motion-off`
  previsto.
- [x] Projeto `firefox` em `playwright.config.mjs`.
- [x] Helpers `offlineYouTube()` e `watch()` em `tests/support/youtube.mjs`,
  usados pelo `motion.spec.mjs`. As cópias em `home.spec.mjs` e
  `i18n.spec.mjs` ficaram como estavam, sem refatoração incidental.
- [x] `tests/motion.spec.mjs`, com 5 testes:
  - chave ligada;
  - reduced motion, também ao vivo;
  - sem JS;
  - opção por widget;
  - carregamento na home e ausência em `/loja/`.

  O teste 2 do PLAYWRIGHT.md (primeira dobra sem conteúdo escondido)
  depende dos `data-sc-reveal` e passou para a etapa 4.
- [x] `editor.spec.mjs`: teste "editor: preview sem movimento e opção
  Movimento por widget".
- [x] Ajustes de testes que apareceram ao rodar na worktree:
  - o `openEditor()` fecha a promoção "Angie", que o Elementor mostra numa
    instalação nova;
  - `home.spec.mjs` e `i18n.spec.mjs` usam o `baseURL` no lugar da porta 8889
    fixa.
- [x] `php -l` nos PHP alterados; `npm run assets:build`; specs da etapa.

## Pronto quando

- [x] As specs da etapa passam em `desktop`, `mobile` e `firefox`.
- [x] As specs afetadas do 003 seguem verdes: `home`, `foundation`, `hero`,
  `editor` e `i18n`.
- [x] O site não mudou visualmente: o `motion.css` só tem estados sob
  `.sc-motion .sc-motion-on [data-sc-reveal]`, e nenhum widget imprime
  `data-sc-reveal` ainda.

## Evidências

Revisão: [`evidence/etapa1-review.json`](../evidence/etapa1-review.json),
validada com `validate_review.py --require-evidence`. Veredito: aprovado, com
3 achados P3 e nenhum P1 ou P2. Base `a196c3f` mais a árvore local, com os
hashes registrados no JSON.

| Comando (em `wordpress/`) | Resultado |
|---|---|
| `npm run assets:build` | `build/motion.js` com 1,1 KB (619 B com gzip) |
| `docker compose up -d --build --wait` | Stack `scorpion-004` saudável; `seed fixture-motion v1: aplicado` |
| `php -l` nos 6 PHP | Sem erros |
| `npm run test:ui -- tests/motion.spec.mjs` | 15 passed (desktop, mobile, firefox) |
| `npm run test:ui -- tests/editor.spec.mjs --project desktop` | 4 passed |
| `npm run test:ui -- tests/foundation.spec.mjs tests/hero.spec.mjs tests/home.spec.mjs --project desktop --project mobile` | 23 passed, 3 skipped. As 2 falhas do "live sets" (porta fixa) passaram após o ajuste |
| `npm run test:ui -- tests/i18n.spec.mjs --project desktop --project mobile` | 11 passed, 1 skipped |
| mu-plugin temporário com `scorpion_motion_enabled` falso | `scMotion="off"` antes do `motion.js`; sem o filtro, não aparece |
