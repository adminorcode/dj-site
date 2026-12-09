# Etapa 2 — Plugin e fundação visual

**Status:** Concluída em 2026-12-09  
**Dependência:** etapa 1  
**Critérios:** AC-05 (fontes), base para AC-02 a AC-07

## Entregável

`scorpion-core` registra o widget do hero no Elementor, serve as fontes do site
e o kit global do Elementor tem a paleta e a tipografia do projeto.

## Tarefas

- [x] Estrutura do plugin: `includes/class-plugin.php` (fontes, assets,
  categoria "Scorpion", registro de widgets) e esqueleto do widget
  `scorpion-cosmic-hero` em `includes/widgets/class-cosmic-hero.php`.
- [x] Serviço `node` no compose (profile `tools`): imagem
  `mcr.microsoft.com/playwright:v1.65.2-noble` com esbuild 0.28.2,
  Three.js 0.185.1 (mesma do Next) e @playwright/test 1.65.2.
- [x] `scripts/build-assets.mjs`: `src/*.js` → IIFE clássico em
  `assets/build/`; `src/modules/*.js` → ESM carregado por `import()` (Three.js
  na etapa 3); copia as fontes do @fontsource.
- [x] Fontes woff2 locais: Orbitron e Space Grotesk variáveis, Share Tech Mono
  400, com licenças OFL (`assets/fonts/*-LICENSE.txt`), `font-display: swap`,
  preload só do Orbitron; listadas no seletor do Elementor como fontes de sistema.
- [x] `seed/seed.php` idempotente (versão por bloco em `scorpion_seed_versions`),
  chamado pelo init: Google Fonts do Elementor desligado, esquemas padrão
  desligados, onboarding pulado, kit global com 4 cores de sistema, 7 cores
  do projeto, tipografias (Arial nas seções, Share Tech Mono, Orbitron, Space
  Grotesk), container 1320 px e fundo `#F1EFE5`.
- [x] Página de teste `/scorpion-fixture-hero/`, criada só com
  `WP_ENVIRONMENT_TYPE=local`, com o widget e um título em Orbitron.
- [x] Handler JS do widget com montagem/desmontagem por elemento (`WeakMap`)
  em `frontend/element_ready`, base para o AC-04.

## Desvios do plano

- **Build versionado em vez de Dockerfile multi-stage.** A saída do esbuild
  fica em `scorpion-core/assets/build/` no git. O plugin funciona em qualquer
  hospedagem (inclusive sem Docker) e o watch do compose não sobrescreve
  arquivos gerados. Fontes JS ficam fora do plugin, em `wordpress/src/`.
- **Script clássico + `import()` de ESM**, em vez de `type="module"`: o padrão
  do Elementor (`elementor/frontend/init`) só funciona com o script clássico
  carregado depois de `elementor-frontend`.
- Playwright roda no contêiner com um proxy TCP `localhost:8889 → wordpress:80`
  (`tests/support/global-setup.mjs`), para o Host bater com `WORDPRESS_URL`.

## Evidências

Revisão: `375a281` + alterações locais da etapa 2.

- `php -l` nos 3 arquivos do plugin e no seed → sem erros.
- `wp eval`: widget `Scorpion\Core\Widgets\Cosmic_Hero` registrado, título
  "Scorpion Cosmic Hero", categoria `scorpion`; opções do Elementor e kit
  com `#00E5FF` como primária, 7 cores do projeto e Orbitron como display.
- Init repetido: `seed … já aplicado` nos blocos existentes.
- `npm run test:ui` → `foundation.spec.mjs` 4/4 (desktop e mobile): nenhuma
  requisição a `fonts.googleapis.com`/`fonts.gstatic.com`; Orbitron carregado
  do plugin e aplicado ao título; handler marcou o widget; `/loja/` não
  carrega `cosmic-hero.js`; sem erros de console.
- `editor.spec.mjs` 1/1 (desktop): login, editor do Elementor abre, busca
  "Scorpion" mostra o widget, preview inicializa o handler —
  [captura](../evidence/etapa2-editor-painel.png).
- `debug.log` vazio após as execuções.

## Observações para as próximas etapas

- O Hello Elementor ainda mostra o cabeçalho com o nome do site e o título da
  página (visível na captura); a etapa 4 desliga isso na home e no press kit.
- `npm run test:ui` reexecuta o init (cadeia `depends_on`), ~10 s a mais por rodada.
