# 003 — Migração para WordPress com Elementor

**Branch:** `codex/003-migracao-wordpress-elementor` (a criar na execução)  
**Status:** Em andamento  
**Prioridade:** Hero Scorpion Galactic primeiro; demais áreas com fidelidade razoável  
**Dependências:** estado do plano 002 versionado como referência visual (etapa 1)  
**Data:** 2026-12-09  
**Tracker externo:** N/A

## Por quê

O site é de um amigo, DJ de psytrance, que precisa editar o conteúdo sozinho em
um editor visual. O stack atual (Next/Vinext + Strapi + Cloudflare) exige
desenvolvedor para qualquer mudança de layout. A loja é pequena: algumas
camisetas.

Decisões do usuário (2026-12-09):

- Migrar para **WordPress**, com instância em **Docker**, reaproveitando o
  padrão do projeto `ecommerce-petshop` (compose, Dockerfile, init via WP-CLI).
- Editor visual: **Elementor** (gratuito) com tema **Hello Elementor**.
- O **hero Scorpion Galactic** é o item mais importante; o resto pode usar
  widgets nativos com fidelidade aproximada.
- **WooCommerce** simples, apenas para camisetas.

## Escopo

1. Ambiente Docker local reproduzível em `wordpress/` neste repositório.
2. Plugin próprio `scorpion-core` com o widget Elementor **Scorpion Cosmic Hero**,
   portado do hero já implementado em `app/components/` (plano 002).
3. Home e press kit montados no Elementor com widgets nativos, conteúdo real
   e paleta atual (hero cósmico; seções claras, verde e roxa).
4. Loja WooCommerce com camisetas variáveis por tamanho, fluxo local de compra.
5. Layout da home e do press kit versionado e importado automaticamente em
   ambiente limpo.
6. Backup e restore de banco e uploads, para a futura ida à produção.

Arquitetura: [ARCHITECTURE.md](./ARCHITECTURE.md).
Verificações de UI: [PLAYWRIGHT.md](./PLAYWRIGHT.md).

## Critérios de aceite

- [ ] **AC-01** — Em `wordpress/`, `docker compose up -d --build --wait` sobe
  o site em `http://localhost:8889` só com Docker no host. WordPress em pt_BR,
  WooCommerce, Elementor e Hello Elementor ativos em versões fixadas. Roda
  junto com o `ecommerce-petshop` (8888) sem conflito de porta, rede ou volume.
- [x] **AC-02** — O widget **Scorpion Cosmic Hero** aparece no painel do
  Elementor. Kicker, título (h1), tagline, texto, rótulo e destino do CTA,
  ação secundária, ticker e imagem de fundo são editáveis; a mudança aparece
  no preview do editor e na página publicada.
- [ ] **AC-03** — O hero no WordPress reproduz o hero do Next
  (`plans/002-direcao-visual-demo-3/evidence/hero-desktop.png` e
  `hero-mobile.png`) em 1440×900 e 390×844: wordmark com escorpião, nebulosa
  WebGL, estrelas com parallax, shockwave, CTA com ripple, indicação de scroll
  e ticker. Diferenças intencionais ficam registradas.
- [ ] **AC-04** — Com reduced motion, sem JavaScript ou sem WebGL, o hero fica
  legível e navegável com o fundo estático. Loops pausam com a aba oculta.
  Editar o widget várias vezes no Elementor não acumula contextos WebGL.
  Sem erros no console; um único h1 na home.
- [x] **AC-05** — Scripts do hero e Three.js carregam só em páginas com o
  widget, sem bloquear a renderização. Fontes servidas pelo próprio site, sem
  requisições a `fonts.googleapis.com`/`fonts.gstatic.com`. Trace móvel (CPU 4x)
  sem tarefas longas recorrentes acima de 50 ms após a inicialização.
- [ ] **AC-06** — Home na ordem hero → música → about → vídeo → galeria →
  booking → rodapé, editável no Elementor. Âncoras `#music`, `#about`,
  `#gallery` e `#contact` funcionam; vídeo via YouTube; booking por mailto;
  links de redes editáveis no Elementor. Sem overflow horizontal em 390, 768, 1440 e 1920 px.
- [ ] **AC-07** — Página de press kit com biografias, fatos e downloads
  apontando para arquivos da biblioteca de mídia.
- [ ] **AC-08** — Loja local: camiseta variável (tamanhos) com estoque; carrinho
  e checkout concluem um pedido com pagamento offline de teste e frete local
  configurado; o pedido aparece no admin.
- [ ] **AC-09** — Em volumes limpos (`docker compose down -v` e novo `up`), a
  home e o press kit são recriados a partir de JSON versionado, com o hero e as
  seções presentes, sem montagem manual.
- [ ] **AC-10** — `backup` gera dump do banco e arquivo de uploads; `restore`
  em volumes limpos devolve o site com páginas, mídia e produtos.

## Validação

| Critério | Implementação/teste | Evidência esperada | Estado |
|---|---|---|---|
| AC-01 | `wordpress/compose.yaml`, `docker/wordpress/Dockerfile`, `init-wordpress.sh` | `up --build --wait` exit 0 (2×), manifesto com versões fixadas, 8889 e 8888 respondendo 200 juntos — [etapa 1](./stages/01-ambiente-docker.md#evidências) | Passou |
| AC-02 | `scorpion-core/includes/widgets/class-cosmic-hero.php` | Painel, 10 edições no editor refletidas no preview e publicadas — [etapa 3](./stages/03-hero.md#evidências) | Passou |
| AC-03 | `scorpion-core/assets/` (hero, cosmic, CSS) | Capturas WP 1440×900 e 390×844 ao lado das do Next — [etapa 3](./stages/03-hero.md#evidências) | Aguardando revisão do usuário |
| AC-04 | Handler do widget, fallback CSS | Reduced motion, sem JS, sem WebGL, aba oculta; 1 contexto ativo após 10 edições — [etapa 3](./stages/03-hero.md#evidências) | Passou no hero; h1 único da home na etapa 4 |
| AC-05 | Enfileiramento condicional, fontes em `assets/fonts/` | `/loja/` sem scripts do hero; sem Google Fonts; 0 tarefas longas após a carga (CPU 4x) — [etapa 3](./stages/03-hero.md#evidências) | Passou |
| AC-06 | Template JSON da home | Playwright de âncoras, links e overflow nas 4 larguras | Pendente |
| AC-07 | Template JSON do press kit, mídias seedadas | Playwright verificando downloads com status 200 | Pendente |
| AC-08 | Seed de produto e configuração WooCommerce | Playwright do fluxo de compra e pedido no admin | Pendente |
| AC-09 | `seed-content` no init | Log do ciclo `down -v` + `up`, capturas | Pendente |
| AC-10 | Profiles `migration`, `backup.sh`, `restore.sh` | Ciclo backup → `down -v` → `up` → restore devolveu página e mídia marcadoras — [etapa 1](./stages/01-ambiente-docker.md#evidências) | Passou |

Validações do perfil `.specdev/project.json` cobrem o Next/Strapi. As novas
(subir ambiente, `php -l` no container, Playwright contra 8889) entram no
perfil na etapa 1, com autorização do usuário.

## Etapas

| Etapa | Documento | Dependência |
|---|---|---|
| 1 | [Checkpoint e ambiente Docker](./stages/01-ambiente-docker.md) | Nenhuma |
| 2 | [Plugin e fundação visual](./stages/02-fundacao.md) | 1 |
| 3 | [Widget do hero — obrigatório](./stages/03-hero.md) | 2 |
| 4 | [Home e press kit no Elementor](./stages/04-home-presskit.md) | 3 |
| 5 | [Loja de camisetas](./stages/05-loja.md) | 1 |
| 6 | [Validação final e handoff](./stages/06-validacao.md) | 3, 4, 5 |

A etapa 3 é o primeiro marco revisável: apresentar o hero ao usuário antes de
investir nas demais áreas. A etapa 5 independe do hero.

## Decisões pendentes

Não bloqueiam este plano, que entrega o ambiente local. Bloqueiam a produção.

| ID | Decisão | Sugestão |
|---|---|---|
| D-01 | Meio de pagamento | Mercado Pago ou PagBank (Pix + cartão); Pix manual se o volume for mínimo |
| D-02 | Frete das camisetas | Tarifa fixa + retirada em evento; Melhor Envio só se o volume justificar |
| D-03 | Hospedagem de produção | VPS com o mesmo compose, ou WordPress gerenciado com restore do backup |
| D-04 | Destino do Next/Strapi após o go-live | Arquivar em branch e remover do `master` em plano próprio |

## Retomada

**Último passo concluído:** etapa 3 (widget do hero), 2026-12-09.  
**Revisão:** ver commits da branch; evidências em cada etapa.  
**Bloqueio:** nenhum.  
**Próxima ação:** revisão do hero pelo usuário; depois etapa 4 (home e press kit).

## Fora de escopo

- Elementor Pro, Theme Builder e Loop Grid.
- Deploy em produção, domínio, e-mail transacional e gateway real (D-01 a D-03).
- Remoção do Next, do Strapi e de `references/` (D-04).
- Migração automatizada a partir da API do Strapi. O conteúdo atual
  (`cms/src/seed.ts`) é provisório: textos de exemplo, fotos do Unsplash e
  `booking@example.com`. O seed do WordPress reaproveita esses textos e baixa
  as imagens para a biblioteca de mídia; o conteúdo oficial (fotos, bio,
  faixas, e-mail, camisetas) vem do artista e é inserido pelo Elementor.
- Agenda de eventos, player de áudio próprio, formulário de booking com envio.
- Trocar Three.js por WebGL puro para reduzir peso (candidato a follow-up se
  AC-05 exigir).
