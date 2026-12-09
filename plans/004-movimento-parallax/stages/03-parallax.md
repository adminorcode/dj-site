# Etapa 3 — Parallax

**Status:** Não iniciada  
**Dependência:** etapa 1 (a 2 pode vir antes, para revisar juntas)  
**Critérios:** AC-04, AC-05, AC-06, AC-07 e parte do AC-12

## Entregável

Parallax nas camadas decorativas: foto do Live sets, estrelas, Sobre, galeria
e saída do hero. Esta etapa é o **marco de aprovação**: um vídeo da
rolagem vai ao usuário antes das entradas, para calibrar a intensidade.

## Tarefas

- [ ] **Live sets:** `view-timeline: --sc-live`, foto com `scale: 1.2` e
  `sc-drift` com ±8%; metade disso abaixo de 768 px (D-02).
- [ ] **Estrelas:**
  - `motion.js` insere `.sc-starfield` com as camadas `far` e `near`;
  - `motion.css` separa os gradientes atuais de `.sc-stars` por camada e
    deixa o fundo da seção só com a linha lateral quando há suporte;
  - `z-index` do conteúdo do contêiner acima das camadas.
- [ ] **Sobre:**
  - moldura `.sc-about__frame` no PHP do widget `About`;
  - a foto e a constelação andam em direções opostas, só a partir de 768 px.
- [ ] **Galeria:** `scale: 1.12` e `translate` de ±5% por item, só a partir de
  768 px; conferir que o hover (`transform: scale(1.03)`) continua igual.
- [ ] **Hero:** `view-timeline: --sc-hero` e `sc-hero-out` no
  `.cosmicContent`; a nebulosa, as estrelas, o menu e o ticker ficam parados.
- [ ] `motion.spec.mjs`: testes 5 a 8.
- [ ] **Vídeo:** rolagem completa da home, desktop e celular (skill
  `record-test`).
- [ ] Apresentar ao usuário e registrar o ajuste pedido (amplitudes, curvas)
  ou a aprovação.

## Pronto quando

- Os testes 5 a 8 passam e o 003 segue verde no `home.spec.mjs`.
- O usuário aprovou a intensidade no vídeo; registrar a data aqui.

## Evidências

A preencher na execução.
