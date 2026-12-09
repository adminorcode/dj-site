# Arquitetura — plano 003

## Visão geral

```text
wordpress/                         # tudo do WordPress fica isolado aqui
├── compose.yaml                   # name: scorpion
├── .env.example                   # portas, banco e admin locais (sem segredos reais)
├── package.json                   # bootstrap, up, down, wp, build, test:ui
├── docker/
│   ├── wordpress/Dockerfile       # multi-stage: node (build de assets) → wordpress
│   ├── wordpress/php/development.ini
│   └── scripts/                   # init-wordpress, healthcheck, backup, restore, seed-content
├── seed/
│   ├── seed.php                   # seed idempotente (kit, fixtures; páginas e loja nas etapas 4–5)
│   └── pages/*.json               # _elementor_data da home e do press kit (etapa 4)
├── src/                           # JS do hero (IIFE) e src/modules/ (ESM, Three.js)
├── scripts/build-assets.mjs       # esbuild + cópia das fontes
├── wp-content/
│   ├── plugins/scorpion-core/     # widget do hero, fontes, tokens, seed helpers
│   └── themes/                    # nenhum tema próprio: Hello Elementor vem da imagem
└── tests/                         # Playwright contra http://localhost:8889
```

Next, Strapi e `references/` continuam onde estão até a decisão D-04. O código
do hero em `app/components/` é a **fonte** do porte, não uma dependência.

## Docker (base: `ecommerce-petshop`)

Reaproveitar `compose.yaml`, `Dockerfile` e scripts do petshop com estes ajustes:

| Item | Petshop | Scorpion |
|---|---|---|
| Nome do projeto compose | `petshop` | `scorpion` (volumes e rede separados) |
| Porta WordPress | 8888 | **8889** |
| Porta phpMyAdmin | variável | **8893** |
| Tema | Blocksy + child | **Hello Elementor**, sem child |
| Plugins de terceiros | WooCommerce, Blocksy Companion, frete BR | **WooCommerce, Elementor** |
| Plugin próprio | `petshop-core` | `scorpion-core` |
| Volume de personalizações | sim | não |
| Imagem base | `wordpress:7.0.2-php8.3-apache@sha256:…` | `wordpress:7.2.0-php8.4-apache`, fixada por digest |
| Backups | volume nomeado | bind mount `wordpress/.local/backups/` |

Serviços: `db` (MariaDB 11.4.14), `init`, `wordpress`, `cli` (profile
`tools`), `phpmyadmin` (profile `tools`), `backup`/`restore` (profile
`migration`). O serviço `node` (esbuild + Playwright) entra na etapa 2. Sem `test-db`/PHPUnit no
início: o plugin tem pouca lógica de servidor; a cobertura vem do Playwright.

Versões fixadas na etapa 1: WooCommerce 11.3.1, Elementor 4.4.3, Hello
Elementor 3.5.2, WP-CLI 2.12.0, baixadas de `downloads.wordpress.org` no build.

`develop.watch` sincroniza `scorpion-core` no container. Os assets do hero são
compilados por esbuild no serviço `node` (`npm run assets:build` /
`assets:watch`) e a saída `assets/build/` é versionada no git, para o plugin
funcionar em hospedagem sem Docker.

## Init e seed

`init-wordpress.sh` segue o do petshop: espera o banco, copia core e
dependências, cria `wp-config`, instala, define pt_BR, fuso `America/Sao_Paulo`,
permalinks e ativa tema e plugins. Depois chama `seed-content`, idempotente:

1. Configura o Elementor: desativa Google Fonts, define cores e fontes globais
   do kit (paleta abaixo), largura de container.
2. Baixa as imagens de `seed/content.json` para a biblioteca de mídia
   (`wp media import`) e guarda os IDs.
3. Cria as páginas Home e Press kit, grava `_elementor_data` a partir dos JSON
   versionados (substituindo os IDs de mídia), marca `_elementor_edit_mode =
   builder`, define a Home como página inicial e roda `wp elementor flush_css`.
4. Cria a camiseta variável e as configurações locais de WooCommerce
   (pagamento offline, frete fixo).

O seed só cria o que não existe: reiniciar o container não sobrescreve
edições feitas no Elementor. Para atualizar o JSON versionado a partir do
editor, um comando `npm run export:pages` lê `_elementor_data` e grava em `seed/`.

## Widget Scorpion Cosmic Hero

Classe PHP em `scorpion-core/includes/widgets/class-cosmic-hero.php`, registrada
em `elementor/widgets/register`.

**Controles (aba Conteúdo):** nome do artista, kicker, título (h1), tagline,
texto, rótulo e link do CTA (padrão `#contact`), rótulo e link secundário
(padrão `#music`), rótulo e link do scroll (padrão `#about`), texto do ticker,
imagem de fundo e opacidade da imagem. Com o nome "Scorpion", o wordmark usa o
SVG com o escorpião no primeiro O; com outro nome, renderiza o texto.

**Controles (aba Estilo):** poucos e seguros: altura mínima, cor do ticker,
intensidade das estrelas. Nada que quebre a composição.

**Render:** HTML equivalente ao `CosmicHero.tsx` gerado no PHP, com todo o
texto no HTML inicial; camadas decorativas com `aria-hidden`.

**Scripts (porte de `CosmicEffects.tsx`, `StarField.tsx`, `shaders.ts`):**

- JavaScript puro, sem React. Mantém o que o Next já resolveu: import dinâmico
  do Three.js, DPR limitado no celular, shader com menos iterações em telas
  pequenas, 30 fps, pausa com `visibilitychange`, tratamento de perda de
  contexto e `prefers-reduced-motion` em JS.
- Registrado com `get_script_depends()`/`get_style_depends()`: o Elementor só
  enfileira em páginas que usam o widget.
- Inicialização via `elementorFrontend.hooks.addAction('frontend/element_ready/scorpion-cosmic-hero.default', …)`,
  que funciona no front e no preview do editor.
- **Cuidado do editor:** o Elementor re-renderiza o widget a cada mudança de
  controle. Cada instância precisa liberar renderer, contexto WebGL, RAF e
  listeners antes de recriar, senão o navegador estoura o limite de contextos
  (AC-04). Uma instância por elemento, guardada em `WeakMap`.

**CSS:** porte das regras `.cosmic*`, `.shockwave`, `.tickerTrack` e keyframes
de `app/globals.css`, com prefixo do widget para não colidir com o Elementor.

## Fundação visual

- Fontes Orbitron, Space Grotesk e Share Tech Mono (hero), Archivo e JetBrains
  Mono (seções) em `scorpion-core/assets/fonts/` (woff2, subset latin), com
  `font-display: swap` e preload só da usada acima da dobra. Licenças OFL
  registradas.
- Kit global do Elementor (seed v2) com a paleta da D2: fundo `#020609`, papel
  `#e8f4f8`, ciano `#00e5ff`, limão `#aaff00` (único acento de ação), texto
  suave `#c4d6da`, apagado `#6b7f88`, petróleo `#0a282f`, UV `#2a0c8a`.
- Seções em `assets/css/site.css`: tokens `--sc-*`, grade de 12 colunas,
  respiro 128/128/64 px (72/36/20 no celular), títulos 112/176/48 px.
  Contêineres recebem `sc-sec` + `sc-black`, `sc-paper`, `sc-flush` e os
  degradês `sc-fade-to-paper`/`sc-fade-to-black`; a linha lateral é uma camada
  de fundo de 1 px do contêiner (ou `.sc-rail` nas seções de foto).
- Hello Elementor com header/footer mínimos: a navegação fica como seção do
  Elementor na própria página, sobre o hero, como no Next.

## Mapeamento de conteúdo (Strapi → WordPress)

| Strapi | WordPress |
|---|---|
| `site-setting` (nome, tagline, e-mail, redes) | Controles do hero + Scorpion Rodapé |
| `homepage.hero*`, `tickerText`, `bookingCtaLabel` | Controles do Scorpion Cosmic Hero |
| `homepage.music*` + `track[]` | Scorpion Título de seção + Scorpion Música |
| `homepage.video*` | Scorpion Live sets (vários sets, player sob demanda) |
| `homepage.about*`, `portrait`, `stats[]` | Scorpion Sobre (ficha no lugar dos contadores) |
| — (novo) | Scorpion Agenda, Scorpion Merch, Scorpion Lista de inscrição |
| `gallery-item[]` | Scorpion Galeria com o lightbox do Elementor |
| `homepage.booking*` | Scorpion Booking (contatos `mailto:` e caixa do press kit) |
| `press-kit` + `fact[]` | Página Press kit: Barra superior, Título de seção (h1), Sobre |
| `press-asset[]`, `downloadAll` | Arquivos na biblioteca de mídia + Scorpion Downloads |
| `seo` | Título e descrição por página (sem plugin de SEO no início) |

As páginas iniciais saem de `scripts/build-pages.mjs` (`npm run pages:build`)
para `seed/pages/*.json`; o seed troca os marcadores de mídia pelos IDs e URLs
da biblioteca. Depois de publicadas, são editadas só no Elementor.

**Live sets:** a miniatura vem de `i.ytimg.com` (ou de uma capa própria da
biblioteca) e o player de `youtube-nocookie.com`, criado só no clique por
`assets/build/site.js`. Sem JavaScript, os links levam ao YouTube.

**Lista de sinal:** `includes/class-subscribers.php`. O formulário envia para
`admin-post.php`; a inscrição vira um post privado `scorpion_subscriber`
(e-mail, WhatsApp, data e texto do consentimento, página de origem), visível
só para administradores em "Lista de sinal", com exportação CSV (células que
começam com `=`, `+`, `-` ou `@` são neutralizadas) e integração a Ferramentas →
Exportar/Apagar dados pessoais. Proteções: nonce, campo-armadilha e 20 envios a
cada 10 minutos por endereço (guardado só como hash).

Draft mode, webhook e preview do Strapi deixam de existir: o Elementor tem
rascunho e pré-visualização próprios.

## Loja

WooCommerce com blocos padrão de carrinho e checkout, estilizados pelo kit
global. Produto variável "Camiseta" com atributo Tamanho (P, M, G, GG) e estoque
por variação. No local: pagamento "Transferência bancária" (offline) e frete
fixo. Gateway e frete reais aguardam D-01 e D-02.

## Segurança e operação

- `.env` fora do git (já coberto por `.env*` no `.gitignore` da raiz);
  `.env.example` só com valores locais.
- `DISALLOW_FILE_EDIT`, debug só no ambiente local, portas ligadas a `127.0.0.1`.
- Atualizações de WordPress, WooCommerce e Elementor mudam a versão fixada no
  Dockerfile e passam pelo Playwright antes de ir à produção.
