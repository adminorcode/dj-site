# Etapa 1 — Fundação de movimento

**Status:** Não iniciada  
**Dependência:** 003.4 (widgets D2 e seed)  
**Critérios:** AC-01, AC-02, AC-13 e a base do AC-11

## Entregável

A infraestrutura de movimento existe e está desligável, mas nenhum efeito
visível novo ainda: o site fica igual ao de hoje, agora com a chave
`html.sc-motion`, o controle "Movimento" nos widgets e as specs da chave
global.

## Tarefas

- [ ] Criar a branch `codex/004-movimento-parallax` a partir de `master`
  numa worktree (D-04).
- [ ] `src/motion.js`:
  - `allowed()` e a ordem de inicialização descritas no
    [FRONTEND.md](../FRONTEND.md#chave-global-srcmotionjs), ainda sem
    camadas decorativas;
  - observer dos `[data-sc-reveal]`;
  - pré-marcação dos elementos já visíveis;
  - reação à troca de reduced motion.
- [ ] `plugin/assets/css/motion.css`:
  - variáveis de duração e curva;
  - estados `[data-sc-reveal]` sob `.sc-motion .sc-motion-on`;
  - `@media print`.
- [ ] `class-plugin.php`:
  - registrar o estilo e o script `scorpion-motion`;
  - enfileirar o estilo junto do `site.css`;
  - filtro `scorpion_motion_enabled` com o script inline `before`.
- [ ] `class-base.php`:
  - `motion_control()`, chamado no `register_controls()` dos widgets com
    efeito;
  - `get_script_depends()` padrão;
  - `reveal()`.
- [ ] Ajustar `get_script_depends()` de `Live_Sets`, `Quick_Bar` e
  `Cosmic_Hero`, e incluir o controle no hero.
- [ ] Confirmar no Elementor fixado o comportamento de `prefix_class` com o
  switcher desligado. Se gerar a classe vazia, usar `SELECT` e registrar a
  decisão aqui.
- [ ] Passo `fixture-motion-off` em `seed/seed.php`.
- [ ] Projeto `firefox` em `playwright.config.mjs`; `offlineYouTube()` em
  `tests/support/`.
- [ ] `tests/motion.spec.mjs`: testes 1, 2 e 11. Editor: teste "preview do
  editor sem movimento".
- [ ] `php -l` nos PHP alterados; `npm run assets:build`; specs da etapa.

## Pronto quando

- As specs da etapa passam em `desktop`, `mobile` e `firefox`.
- A suíte do 003 afetada (`home.spec.mjs`, `foundation.spec.mjs`) segue verde.
- O site, olhado lado a lado com o de antes, não mudou.

## Evidências

A preencher na execução: comandos, resultado e revisão.
