# Etapa 1 — Checkpoint e ambiente Docker

**Status:** Concluída em 2026-12-09  
**Dependência:** nenhuma  
**Critérios:** AC-01, AC-10

## Entregável

`wordpress/` sobe com um comando, ao lado do petshop, com WordPress, WooCommerce,
Elementor e Hello Elementor ativos.

## Tarefas

- [x] Versionar o estado do plano 002 — commit `96fc25b` em
  `codex/002-direcao-visual-demo-3`, autorizado pelo usuário. Traces `.zip`
  de evidência ficaram fora do git (`/plans/**/evidence/*.zip`).
- [x] Branch `codex/003-migracao-wordpress-elementor` criada a partir dele;
  plano commitado em `a2da8cc`.
- [x] `compose.yaml`, Dockerfile, `init-wordpress.sh`, `healthcheck-wordpress.sh`,
  `backup.sh`, `restore.sh` e `development.ini` adaptados do `ecommerce-petshop`.
- [x] Versões fixadas: WordPress 7.2.0-php8.4-apache (digest; trocado de PHP 8.3 para 8.4 a pedido do usuário — segurança até o fim de 2028, sem as mudanças do 8.5/8.6), WooCommerce 11.3.1,
  Elementor 4.4.3, Hello Elementor 3.5.2, WP-CLI 2.12.0, MariaDB 11.4.14.
  Zips validados com `unzip -t` no build.
- [x] `.env.example` com portas 8889/8893 e credenciais apenas locais.
- [x] `wordpress/package.json` com `bootstrap`, `up`, `down`, `wp`, `backup`, `restore`.
- [x] Plugin `scorpion-core` mínimo, ativado pelo init (`Requires Plugins: elementor`).
- [ ] Propor ao usuário as entradas novas de validação no `.specdev/project.json`
  (pendente de resposta).

## Desvios do plano

- **Serviço `node` (Playwright/esbuild) adiado para a etapa 2**, quando há o
  que compilar e testar. Evita uma imagem de ~1,5 GB sem uso agora.
- **Backups em bind mount `wordpress/.local/backups/`** (ignorado no git), em
  vez do volume nomeado do petshop: `down -v` apagaria o volume junto com o
  backup, e o arquivo no host é o que vai para a produção.
- Init sempre recopia `scorpion-core` da imagem (o petshop só copia se faltar),
  para o rebuild não deixar código antigo no volume.
- Init remove Akismet, Hello Dolly e temas padrão extras; mantém
  twentytwentyfive como reserva.
- `.gitattributes` na raiz com `*.sh text eol=lf`: sem isso o checkout no
  Windows converte os scripts para CRLF e o contêiner falha.

## Evidências

Revisão: branch `codex/003-migracao-wordpress-elementor` sobre `a2da8cc`,
alterações locais em `wordpress/`, `.gitignore` e `.gitattributes`.

- `docker compose config --quiet` → ok.
- `docker compose up -d --build --wait` → exit 0; `db`, `init` (exit 0) e
  `wordpress` saudáveis. Segunda execução (init idempotente) → exit 0.
- Manifesto `.scorpion-runtime-manifest`: core 7.2; elementor 4.4.3,
  scorpion-core 0.1.0, woocommerce 11.3.1 ativos; hello-elementor 3.5.2 ativo.
- `WPLANG` = `pt_BR`. Páginas do WooCommerce criadas em pt_BR (Loja, Carrinho…).
- HTTP: `localhost:8889/` 200, `/wp-login.php` 200 e petshop `localhost:8888/`
  200 ao mesmo tempo.
- Backup/restore (AC-10): criada página e mídia marcadoras → `npm run backup`
  (dump + uploads + sha256) → `docker compose down -v` → `up --wait` (marcadores
  ausentes) → `npm run restore` (checagem sha256 ok) → página e mídia de volta,
  arquivo da mídia servido com 200. Marcadores e backup removidos em seguida.
- `debug.log`: um único aviso, `_load_textdomain_just_in_time` do domínio
  `woocommerce`, vindo do próprio WooCommerce 11.3.1 com WP 7.2; não é do
  código do projeto.
- Após a troca para PHP 8.4: rebuild + `up --wait` exit 0; `php -v` → 8.4.28;
  core 7.2 e plugins ativos nas mesmas versões; `/`, `/wp-login.php`, `/loja/`
  e petshop com 200; `debug.log` zerado antes das requisições ficou vazio.
- `wp help elementor` confirma `flush_css`, `import_library`, `kit` e
  `replace_urls` (este último útil na ida à produção).

## Limitações

- WooCommerce 11.3.1 declara testes até WP 7.1.5; roda em 7.2.0 sem erro no
  init, mas o fluxo de compra só é exercitado na etapa 5.
- Sem Playwright nesta etapa: verificação por HTTP e WP-CLI.
