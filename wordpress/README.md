# Scorpion — WordPress

Site do Scorpion em WordPress + Elementor + WooCommerce, rodando em Docker.
Plano: [../plans/003-migracao-wordpress-elementor](../plans/003-migracao-wordpress-elementor/README.md).

## Requisitos no host

Docker Desktop com Docker Compose 5.3+. PHP, MariaDB e WP-CLI rodam nos
contêineres. Node só é usado para os atalhos `npm run`.

## Subir

```powershell
Copy-Item .env.example .env
docker compose up -d --build --wait
```

- Site: <http://localhost:8889>
- Admin: <http://localhost:8889/wp-admin> (credenciais locais em `.env.example`)
- phpMyAdmin: `docker compose --profile tools up -d phpmyadmin` → <http://localhost:8893>

Roda ao lado do `ecommerce-petshop` (porta 8888): projeto compose, rede e
volumes próprios (`scorpion_*`).

## Comandos

| Comando | Ação |
|---|---|
| `npm run bootstrap` | build + subir e esperar ficar saudável |
| `npm run up` | subir com watch: sincroniza `wp-content/plugins/scorpion-core` |
| `npm run down` | parar (mantém volumes) |
| `npm run wp -- plugin list` | WP-CLI |
| `npm run backup` | dump do banco + uploads em `.local/backups/` |
| `npm run restore` | restaura `.local/backups/` sobre o ambiente atual |

`docker compose down -v` apaga banco e uploads. Faça backup antes.

## Versões fixadas

Definidas em `docker/wordpress/Dockerfile`: WordPress 7.2.0 (PHP 8.4, imagem
por digest), WooCommerce 11.3.1, Elementor 4.4.3, Hello Elementor 3.5.2,
WP-CLI 2.12.0, MariaDB 11.4.14. Atualizar = mudar o ARG, rebuild e testar.

## Estrutura

- `docker/` — imagem, PHP e scripts de init, healthcheck, backup e restore.
- `wp-content/plugins/scorpion-core/` — plugin próprio (widget do hero).
- O tema é o Hello Elementor, baixado na imagem; não há tema próprio.

O init roda a cada `up`: recopia core, plugins de terceiros e `scorpion-core`
da imagem, mas só instala o WordPress se o banco estiver vazio.

## Assets e testes

Serviço `node` (profile `tools`, imagem Playwright) — nada de Node no host além dos atalhos.

| Comando | Ação |
|---|---|
| `npm run assets:build` | esbuild de `src/` → `scorpion-core/assets/build/` e cópia das fontes |
| `npm run assets:watch` | o mesmo em modo watch |
| `npm run test:ui` | Playwright (desktop 1440×900 e mobile 390×844) contra o site local |
| `npm run test:ui -- tests/editor.spec.mjs` | só um arquivo de teste |
| `npm run perf:hero` / `npm run perf:motion -- URL` | desempenho com o Chrome do host (Node e `node_modules` no host); o `perf:motion` grava `plans/004-movimento-parallax/evidence/performance.json` |

A saída de `assets/build/` é versionada: rode `assets:build` antes de commitar
mudanças em `src/`. Resultados e capturas ficam em `.local/` (fora do git).

A página `/scorpion-fixture-hero/` só existe no ambiente local e serve aos testes.

## Movimento das seções (plano 004)

Parallax, linha de sinal, entradas e microinterações ficam em
`assets/css/motion.css` e `src/motion.js`. Nada se move sem a classe
`sc-motion` no `<html>`, que o script só põe com JavaScript, sem
`prefers-reduced-motion: reduce` e fora do editor do Elementor.

- **Por widget:** cada widget Scorpion tem a seção "Movimento" no painel. Com
  ela desligada, o widget fica parado (sem a classe `sc-motion-on`).
- **Por seção:** a classe `sc-still` no contêiner (aba Avançado) tira a linha
  de sinal e as estrelas em camadas daquela seção.
- **Em tudo:** o filtro `scorpion_motion_enabled` desliga o movimento do site
  sem editar páginas: `add_filter( 'scorpion_motion_enabled', '__return_false' );`.
- **Não use as "Entrance animations" do Elementor** (aba Avançado → Efeitos de
  movimento) nos widgets Scorpion: eles já têm entrada própria, e as duas
  juntas escondem o conteúdo duas vezes.

## Loja

Catálogo em `seed/shop/products.json` (fotos em `seed/shop/images/`), gravado
pelo bloco `shop` do seed: produtos, variações, categorias e preço. Para mudar
o catálogo, edite o JSON, suba a versão do bloco e rode `npm run pages:build`
(os textos em inglês vão para o dicionário). Pagamento de teste e frete fixo
(`shop-checkout`) só existem no ambiente local.
