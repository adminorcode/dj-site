# Modelo de conteúdo proposto

Os nomes abaixo são conceituais. A grafia final dos API IDs deve ser validada no
Content-Type Builder antes de gerar fixtures e tipos.

## Single types

### `site-setting`

| Campo | Tipo | Regra |
|---|---|---|
| `artistName` | string | obrigatório |
| `tagline` | string | obrigatório |
| `genre` | string | obrigatório |
| `location` | string | obrigatório |
| `bookingEmail` | email | obrigatório |
| `instagramUrl` | string | URL |
| `youtubeUrl` | string | URL |
| `defaultSeo` | component `shared.seo` | obrigatório |

### `homepage`

| Campo | Tipo | Regra |
|---|---|---|
| `heroKicker` | string | obrigatório |
| `heroTitle` | string | obrigatório |
| `heroIntro` | text | obrigatório |
| `heroImage` | media | imagem única |
| `musicHeading` | string | obrigatório |
| `musicIntro` | text | opcional |
| `aboutKicker` | string | obrigatório |
| `aboutHeading` | string | obrigatório |
| `aboutBody` | rich text/blocks | obrigatório |
| `portrait` | media | imagem única |
| `stats` | repeatable component | label + value |
| `videoHeading` | string | obrigatório |
| `featuredVideoUrl` | string | URL |
| `featuredVideoImage` | media | imagem única |
| `galleryHeading` | string | obrigatório |
| `bookingHeading` | string | obrigatório |
| `seo` | component `shared.seo` | sobrescreve default |

### `press-kit`

| Campo | Tipo | Regra |
|---|---|---|
| `eyebrow` | string | obrigatório |
| `title` | string | obrigatório |
| `intro` | text | obrigatório |
| `heroImage` | media | imagem única |
| `shortBiography` | rich text/blocks | obrigatório |
| `fullBiography` | rich text/blocks | obrigatório |
| `facts` | repeatable component | label + value |
| `seo` | component `shared.seo` | opcional |

## Collection types

### `track`

| Campo | Tipo | Regra |
|---|---|---|
| `title` | string | obrigatório |
| `slug` | UID | baseado em title |
| `versionLabel` | string | ex.: Original mix |
| `durationSeconds` | integer | >= 0 |
| `audio` | media | áudio opcional |
| `externalUrl` | string | URL opcional |
| `cover` | media | imagem opcional |
| `order` | integer | ordenação crescente |
| `featured` | boolean | default false |

### `gallery-item`

| Campo | Tipo | Regra |
|---|---|---|
| `title` | string | identificação editorial |
| `image` | media | obrigatório |
| `altText` | string | obrigatório |
| `caption` | text | opcional |
| `category` | enumeration | `live`, `studio`, `people` |
| `order` | integer | ordenação crescente |

### `press-asset`

| Campo | Tipo | Regra |
|---|---|---|
| `title` | string | obrigatório |
| `description` | text | opcional |
| `file` | media | obrigatório |
| `kind` | enumeration | photo, logo, rider, biography, other |
| `order` | integer | ordenação crescente |

## Components compartilhados

- `shared.seo`: `metaTitle`, `metaDescription`, `shareImage`.
- `shared.stat`: `value`, `label`.
- `shared.fact`: `label`, `value`.

## Publicação, localização e ordenação

- Ativar Draft & Publish em todos os tipos editoriais.
- Avaliar i18n na Fase 0. Se habilitado, usar `pt-BR` como locale inicial apenas
  após confirmação do idioma canônico.
- Não depender da ordem de criação do Strapi; coleções usam `order` e uma
  ordenação secundária determinística.
- Relações entre single types e coleções são opcionais na primeira versão. O
  frontend pode consultar featured tracks e gallery items por filtros.

## Mapeamento do código atual

| Origem atual | Destino |
|---|---|
| `IMG.hero`, `IMG.portrait`, `IMG.video` | `homepage` media fields |
| `tracks` | coleção `track` |
| `gallery` | coleção `gallery-item` |
| textos de about/booking | `homepage` |
| links e booking e-mail | `site-setting` |
| `assets` do press kit | coleção `press-asset` |
| bio e facts do press kit | `press-kit` |
| metadata do layout | `shared.seo` |


## Ajustes confirmados na implementação

- Campos de texto auxiliares da home e do press kit (kickers, rótulos de CTA,
  títulos de seção, ticker e mensagens vazias) também pertencem aos single
  types; nenhum texto editorial visível permanece como configuração de código.
- heroImageUrl, portraitUrl, featuredVideoImageUrl, imageUrl e externalUrl são
  fallbacks opcionais de bootstrap. Lifecycles exigem pelo menos uma fonte:
  upload gerenciado ou URL externa; o upload tem precedência no frontend.
- A resposta pública usa locale pt-BR, status publicado, populate explícito e
  paginação de 100 itens até meta.pagination.pageCount.