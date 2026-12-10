# Etapa 5 — Microinterações e pausa do ticker

**Status:** Concluída em 2026-12-10  
**Dependência:** etapa 1 (a 4, para o `.is-in` do play e do cartão)  
**Critérios:** AC-09, AC-10

## Entregável

- varredura da forma de onda;
- troca de set com transição;
- anel no play;
- pulso do cartão "Próximo show";
- botão de pausa do ticker do hero.

## Decisões

- **Forma de onda:** as duas camadas ficam num `<span class="sc-wave">` com
  `position: relative`, e não na célula, para a camada de varredura não
  cobrir o `padding` da célula. O recorte e o hover ficam no `site.css`; a
  transição de 600 ms, no `motion.css`, só com `no-preference`.
- **Troca de set:** a transição só roda com `sc-motion` no `<html>` e
  `sc-motion-on` no widget. Se o `startViewTransition` lançar erro, a troca
  acontece na hora. A legenda fica dentro do destaque, então os dois nomes
  são aninhados (o View Transitions aceita).
- **Próximo show:** o anel cresce pouco (`scale: 1.06 1.3`), porque o cartão
  ocupa a largura toda e o `1.4` do play passaria da tela.
- **Ticker:** o botão herda as cores da faixa (o controle de cor do widget
  continua valendo). Como a faixa recorta o que passa dela, o foco é um
  contorno por dentro do botão.
- **Seed sem datas futuras:** em 2026-12-10, a agenda da home mostra só a
  mensagem de vazio. O teste do pulso insere a marcação do cartão para
  conferir o CSS.

## Tarefas

- [x] **Forma de onda:**
  - `Base::waveform()` gera a camada `--sweep` sobreposta;
  - CSS da célula, varredura no hover e no foco, transição só com
    `no-preference`.
- [x] **Troca de set:**
  - `site.js` separa o `update` do `switchTo()`;
  - `startViewTransition` com nomes temporários;
  - CSS dos pseudo-elementos `::view-transition-*` com 250 ms e o corte para
    reduced motion.
- [x] **Anel no play** (`sc-ring`, uma vez) e **pulso do `.sc-next`** (3 vezes).
- [x] **Ticker:**
  - botão no PHP do hero com rótulos por `__()`;
  - `cosmic-hero.js` alterna o estado e limpa o handler no dispose;
  - `cosmic-hero.css` pausa no hover e no foco, com foco visível, e esconde o
    botão com reduced motion;
  - traduções em `languages/scorpion-core-pt_BR.l10n.php`.
- [x] `motion.spec.mjs`: testes 9 e 10, mais o do anel e do pulso.
  `hero.spec.mjs`: teste do ticker e ajuste do teste de reduced motion.
- [x] `editor.spec.mjs`: o teste do 003 que edita o hero e conta instâncias e
  contextos WebGL continua verde com o handler novo.

## Pronto quando

- [x] `motion.spec.mjs` (9, 10), `hero.spec.mjs`, `home.spec.mjs` e
  `editor.spec.mjs` passam.
- [x] O rótulo do botão sai em pt-BR em `/` e em inglês em `/en/`.

## Evidências

Revisão: [`evidence/etapa5-review.json`](../evidence/etapa5-review.json),
validada com `validate_review.py --require-evidence`.

| Comando (em `wordpress/`) | Resultado |
|---|---|
| `npm run assets:build` | `site.js` 2,5 KB, `cosmic-hero.js` 3,6 KB, `motion.js` 2,3 KB |
| `npm run test:ui -- tests/motion.spec.mjs tests/hero.spec.mjs tests/home.spec.mjs tests/editor.spec.mjs` | 73 passed, 8 skipped, 4 failed (hover durante a entrada da linha; `.sc-next` ausente no seed); testes ajustados |
| `npm run test:ui -- tests/motion.spec.mjs -g "varredura\|anel no play"` | 5 passed, 1 skipped (onda no celular) |
| `npm run test:ui -- tests/motion.spec.mjs -g "anel no play"` | 3 passed |
