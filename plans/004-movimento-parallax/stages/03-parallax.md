# Etapa 3 — Parallax

**Status:** Concluída; intensidade aprovada em 2026-12-09  
**Dependência:** etapa 1 (a 2 pode vir antes, para revisar juntas)  
**Critérios:** AC-04, AC-05, AC-06, AC-07 e parte do AC-12

## Entregável

Parallax nas camadas decorativas: foto do Live sets, estrelas, Sobre, galeria
e saída do hero. Esta etapa é o **marco de aprovação**: um vídeo da
rolagem vai ao usuário antes das entradas, para calibrar a intensidade.

## Decisões

- **Foto do Live sets:** desde o 003, o `height: auto` das imagens do
  Elementor vence o `height: 100%` da `.sc-live__bg img`. Por isso a foto
  ocupa só a parte de cima da seção e se funde ao fundo pelo degradê. O
  visual aprovado foi mantido. O teste exige que a borda de cima nunca
  descole do topo; não exige que a foto contenha a seção inteira.
- **Estrelas:**
  - as seções `sc-stars` com degradê de transição ficam sem camadas, como a
    do press kit. Lá o degradê já escondia as estrelas, e as camadas
    poriam estrelas claras sobre o papel;
  - a estrela branca mais brilhante foi para a camada de perto, junto com a
    ciano;
  - as cores e opacidades são as de antes, então o visual parado é igual.
- **Intensidade:** no vídeo, o movimento ficou imperceptível. Foram duas
  rodadas, conferidas pelo usuário direto no site (sem novo vídeo):
  - as amplitudes subiram cerca de 5× sobre a primeira versão, e os zooms
    subiram junto para a foto nunca mostrar borda;
  - a nebulosa WebGL do hero passou a fluir 2,5× mais rápido e ganhou
    parallax: o shader recebe a rolagem (`uScroll`) e o gás anda a 30% da
    velocidade da página. Enquanto há rolagem, ela redesenha a cada quadro;
    parada, segue a 30 fps. O parallax respeita as chaves `sc-motion` e
    `sc-motion-on`.
- **Teste 7:** o parallax usa as propriedades `translate` e `scale`.
  Por isso, em 390 px o teste confere que as duas ficam `none`, e não o
  `transform`.
- **Teste 8:** as posições contam a partir do início da saída do hero (a
  base do hero no fim da tela). No meio da saída (35% da tela), a
  opacidade fica entre 0,3 e 0,7. Com 75%, fica abaixo de 0,05.

## Tarefas

- [x] **Live sets:**
  - `view-timeline: --sc-live`;
  - foto com `scale: 1.85` e `sc-drift` de ±40%;
  - metade disso abaixo de 768 px.
- [x] **Estrelas:**
  - o `motion.js` insere `.sc-starfield` (camadas `far` e `near`) e
    marca a seção com `sc-starry`;
  - o fundo da seção fica só com a linha lateral quando há suporte;
  - o conteúdo fica com `z-index: 1`;
  - camadas com 300% da altura da seção; sobem 20% (`far`) e 60% (`near`).
- [x] **Sobre:**
  - moldura `.sc-about__frame` no PHP do widget `About`;
  - a foto (`scale: 1.45`, ±20%) e a constelação (±300 px) andam em
    direções opostas, só a partir de 768 px.
- [x] **Galeria:**
  - `scale: 1.6` e `translate` de ±28% por item, só a partir de 768 px;
  - o hover continua `scale(1.03)`, conferido em teste.
- [x] **Hero:**
  - `view-timeline: --sc-hero` e `sc-hero-out` no `.cosmicContent`, que
    sobe 70% da tela;
  - nebulosa com parallax e mais velocidade (`src/lib/shaders.js`,
    `src/modules/cosmic-webgl.js`);
  - o menu continua com opacidade 1, conferido em teste.
- [x] `motion.spec.mjs`: testes do Live sets, estrelas, Sobre e galeria, hero.
  O teste sem suporte também confere que não há camadas de estrelas.
- [x] **Vídeo:** rolagem completa da home, desktop e celular.
- [x] Apresentar ao usuário e registrar o ajuste pedido (amplitudes, curvas)
  ou a aprovação.

## Pronto quando

- [x] Os testes passam e o 003 segue verde no `home.spec.mjs`.
- [x] O usuário aprovou a intensidade em 2026-12-09, após dois aumentos.

## Evidências

Revisão: [`evidence/etapa3-review.json`](../evidence/etapa3-review.json),
validada com `validate_review.py --require-evidence`. Veredito: aprovado, com
5 achados P3.

| Comando (em `wordpress/`) | Resultado |
|---|---|
| `npm run assets:build` | `build/motion.js` com 1,9 KB |
| `npm run test:ui -- tests/motion.spec.mjs tests/editor.spec.mjs --project firefox --project desktop` | 26 passed |
| `npm run test:ui -- tests/motion.spec.mjs -g "Live sets\|sem scroll-driven"` | 6 passed (três projetos) |
| `npm run test:ui -- tests/home.spec.mjs tests/hero.spec.mjs tests/i18n.spec.mjs --project desktop --project mobile` | 32 passed, 4 skipped |
| Gravação (config temporária em `.local/record/`) | `.local/evidence/004-etapa3-rolagem-{desktop,celular}.webm` (primeira intensidade) |
| `npm run test:ui -- tests/motion.spec.mjs tests/hero.spec.mjs` (intensidade final) | 44 passed, 1 skipped |
