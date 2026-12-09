# Etapa 5 — Microinterações e pausa do ticker

**Status:** Não iniciada  
**Dependência:** etapa 1 (a 4, para o `.is-in` do play e do cartão)  
**Critérios:** AC-09, AC-10

## Entregável

- varredura da forma de onda;
- troca de set com transição;
- anel no play;
- pulso do cartão "Próximo show";
- botão de pausa do ticker do hero.

## Tarefas

- [ ] **Forma de onda:**
  - `Base::waveform()` gera a camada `--sweep` sobreposta;
  - CSS da célula, varredura no hover e no foco, transição só com
    `no-preference`.
- [ ] **Troca de set:**
  - `site.js` separa o `update` do `switchTo()`;
  - `startViewTransition` com nomes temporários;
  - CSS dos pseudo-elementos `::view-transition-*` com 250 ms e o corte para
    reduced motion.
- [ ] **Anel no play** (`sc-ring`, uma vez) e **pulso do `.sc-next`** (3 vezes).
- [ ] **Ticker:**
  - botão no PHP do hero com rótulos por `__()`;
  - `cosmic-hero.js` alterna o estado e limpa o handler no dispose;
  - `cosmic-hero.css` pausa no hover e no foco, com foco visível, e esconde o
    botão com reduced motion;
  - traduções em `languages/scorpion-core-pt_BR.l10n.php`.
- [ ] `motion.spec.mjs`: testes 9 e 10. `hero.spec.mjs`: teste do ticker e
  ajuste do teste de reduced motion.
- [ ] `editor.spec.mjs`: confirmar que editar o hero 10 vezes não acumula
  handlers do ticker nem contextos WebGL (o teste do 003 continua valendo).

## Pronto quando

- `motion.spec.mjs` (9, 10), `hero.spec.mjs`, `home.spec.mjs` e
  `editor.spec.mjs` passam.
- O rótulo do botão sai em pt-BR em `/` e em inglês em `/en/`.

## Evidências

A preencher na execução.
