# Etapa 3 — Widget do hero — obrigatório

**Status:** Implementada em 2026-12-09 — aguardando revisão do usuário  
**Dependência:** etapa 2  
**Critérios:** AC-02, AC-03, AC-04, AC-05

## Entregável

Widget **Scorpion Cosmic Hero** fiel ao hero do Next, editável no Elementor.
Primeiro marco revisável: apresentar ao usuário antes da etapa 4.

## Fontes do porte

`app/components/hero/CosmicHero.tsx`, `Wordmark.tsx`,
`app/components/brand/ScorpionIcon.tsx`, `app/components/cosmic/CosmicEffects.tsx`,
`StarField.tsx`, `shaders.ts`, `app/components/navigation/Navigation.tsx` e as
regras `.cosmic*` de `app/globals.css`.

## Tarefas

- [x] Controles de conteúdo (nome, kicker, título, tagline, texto, CTA e link,
  ação secundária, scroll, ticker, imagem), navegação (liga/desliga + repetidor
  de links) e estilo (altura mínima responsiva, opacidade da imagem e das
  estrelas, cor do ticker).
- [x] `render()` em PHP com o HTML do `CosmicHero.tsx`: texto no HTML inicial,
  campos escapados, um h1, decoração com `aria-hidden`.
- [x] Wordmark: escorpião no lugar do primeiro "O" quando o nome é "Scorpion";
  texto caso contrário.
- [x] Nebulosa (Three.js 0.185.1 + shader do Next) em
  `src/modules/cosmic-webgl.js`, carregada por `import()` só com movimento
  permitido; estrelas em canvas 2D em `src/cosmic-hero.js`. DPR limitado
  (0,75 em telas pequenas, 1,5 nas demais), 30 fps, pausa com aba oculta,
  perda/restauração de contexto, reduced motion.
- [x] Handler `frontend/element_ready` com mapa de instâncias: re-render no
  editor destrói a instância anterior (`forceContextLoss`) e varre elementos
  desconectados.
- [x] CSS portado em `assets/css/cosmic-hero.css` (prefixo `cosmic*`, resets
  contra o Hello Elementor) com fallback da nebulosa em gradiente.
- [x] Scripts e estilos só via `get_script_depends()`/`get_style_depends()`.
- [x] Playwright de AC-02 a AC-04 e capturas; medição de AC-05 no Chrome do host.

## Desvios do plano

- **A navegação mora no widget do hero** (como no Next, onde fica sobre o
  hero): logo, links em repetidor e menu móvel com Esc e foco. A etapa 4 não
  precisa de cabeçalho próprio; só desligar o do Hello Elementor nas páginas.
- **Medição de desempenho fora do contêiner.** O Chromium do contêiner
  renderiza WebGL por software (SwiftShader); com CPU 4x isso gera tarefas
  longas que não existem com GPU. `npm run perf:hero` mede com o Chrome do
  host, como o `scripts/cosmic-performance.mjs` do plano 002.
- Menu móvel em português ("Menu"/"Fechar"), como no Next.

## Diferenças intencionais em relação ao Next

- Sem JavaScript, os links do menu ficam visíveis em duas linhas no celular
  (o botão "Menu" só aparece quando o JS está ativo).
- Renderizações do contêiner usam Liberation Sans no lugar de Arial; no
  navegador do usuário o resultado é o do Next.

## Critério de conclusão

Hero reconhecível como o do Next nas duas resoluções; editar campos no
Elementor atualiza preview e página; fallbacks legíveis; sem acúmulo de
contextos WebGL no editor; usuário revisou o resultado.

## Evidências

Revisão: `f74c84d` + alterações locais da etapa 3.

- `npm run test:ui` → 17 passaram, 3 pulados (testes só de desktop ou só de
  mobile), em 1440×900 e 390×844:
  - `hero.spec.mjs`: conteúdo, links e ticker; um canvas WebGL e o de
    estrelas; sem overflow; reduced motion sem WebGL nem animação; sem JS com
    conteúdo e links acessíveis; sem WebGL com fallback e sem erro de página;
    aba oculta para os loops; menu móvel abre, fecha com Esc (foco volta ao
    botão) e ao escolher um link.
  - `editor.spec.mjs`: widget no painel; 10 edições do título no editor →
    `scorpionCosmicHero.live() = 1` e 1 contexto WebGL ativo de ≥ 10 criados;
    publicar leva o texto à página; título restaurado e republicado.
  - `foundation.spec.mjs`: sem Google Fonts; `/loja/` sem scripts do hero.
- `npm run perf:hero` (Chrome com GPU Intel Iris Xe) →
  [etapa3-performance.json](../evidence/etapa3-performance.json): 0 tarefas
  longas após a carga em 390×844 CPU 4x (3 rodadas) e em 1440×900; maior
  tarefa da carga 160 ms (Next: 332 ms). Three.js: 510 KB, 132 KB gzip, só em
  páginas com o widget e só com movimento permitido.
- `debug.log` vazio.
- Capturas: [desktop](../evidence/etapa3-hero-wp-desktop.png),
  [mobile](../evidence/etapa3-hero-wp-mobile.png),
  [mobile sem JS](../evidence/etapa3-hero-wp-nojs-mobile.png),
  [editor](../evidence/etapa3-editor-hero.png); referência do Next em
  `plans/002-direcao-visual-demo-3/evidence/hero-desktop.png` e `hero-mobile.png`.
