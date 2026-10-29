# Scorpion CMS

Strapi 5 CMS for the Scorpion website. It is a separate runtime from the
Next/Vinext frontend in the repository root.

## Local development

1. Copy `.env.example` to `.env` and replace every secret.
2. Run `npm install`.
3. For the first demo bootstrap, set `SEED_DEMO_CONTENT=true`.
4. Run `npm run develop` and create the first administrator.
5. Create a read-only API token for the frontend.

The seed is idempotent. Verify it with `npm run verify:seed`.

## Content

The CMS exposes these published REST resources:

- `/api/site-setting`
- `/api/homepage`
- `/api/tracks`
- `/api/gallery-items`
- `/api/press-kit`
- `/api/press-assets`

Draft & Publish and pt-BR localization are enabled. The frontend explicitly asks
for `status=published` unless protected preview mode is active.

See [OPERATIONS.md](./OPERATIONS.md) for deployment, permissions, backups,
webhooks, credential rotation, and rollback.
## Ambiente local integrado

Na raiz do repositório, execute:

    npm run dev:local

O comando força SQLite em cms/.tmp/local-data.db e bind em 127.0.0.1; ele não
herda banco ou rede externos. Também gera ou reutiliza um token de leitura em
cms/.tmp/frontend-read-token, executa o seed demo e sobe o frontend com esse
token apenas no processo local. O arquivo do token é ignorado pelo Git.

O painel fica em http://localhost:1337/admin. Crie o primeiro administrador no
primeiro acesso. O frontend recebe conteúdo publicado do Strapi em
http://localhost:3000; nenhuma dependência externa é necessária.