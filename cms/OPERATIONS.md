# CMS operations runbook

## Runtime boundaries

The CMS is a stateful Node.js service. Deploy it separately from the Cloudflare
Sites frontend with PostgreSQL and persistent object storage. The included
`docker-compose.production.example.yml` is an executable topology example, not
a secret store.

## First deployment

1. Provision PostgreSQL and an S3-compatible bucket such as Cloudflare R2.
2. Generate unique values for every secret in `.env.example`.
3. Set `DATABASE_CLIENT=postgres`, `DATABASE_URL`, and SSL requirements.
4. Set `UPLOAD_PROVIDER=s3` and all `S3_*` variables.
5. Build and start the CMS; confirm `GET /_health` returns 204.
6. Create the first administrator through the protected admin URL.
7. Create an API token named `scorpion-frontend-read` with read-only access to:
   site-setting, homepage, track, gallery-item, press-kit, and press-asset.
8. Configure the frontend's `STRAPI_URL` and `STRAPI_API_TOKEN`.
9. Publish representative content and run smoke checks before enabling traffic.

Do not grant write permissions to the frontend token and do not expose it with a
public environment-variable prefix.

## Seed

The seed is intended for a new local or demo database only.

PowerShell:

```powershell
$env:SEED_DEMO_CONTENT='true'
npm run develop
```

POSIX:

```bash
SEED_DEMO_CONTENT=true npm run develop
```

After bootstrap, set the flag back to false. Run `npm run verify:seed` against
SQLite to confirm that every expected content table has records. Seeded copy and
external images are provisional and must be reviewed before production.

## Editorial roles

- Editor: create and edit entries and media, without production configuration.
- Publisher: review and publish/unpublish content.
- Administrator: users, roles, tokens, providers, webhooks, and environment.

Use named accounts and least privilege. Review administrator and token access at
least quarterly.

## Webhook and freshness

Create a Strapi webhook for entry publish, update, unpublish, and delete events:

- URL: `https://<frontend>/api/revalidate`
- Header: `x-strapi-webhook-secret: <STRAPI_WEBHOOK_SECRET>`
- Payload must include `model` or `uid`.

The frontend awaits invalidation of the affected tags and paths. A five-minute TTL
remains the fallback if webhook delivery fails. On Cloudflare, the current Vinext
cache is per Worker isolate; shared durable cache/invalidation must be proven or
configured before production traffic is enabled. Rotate the webhook secret by
accepting the new value in the frontend first, updating Strapi second, and then
removing the old deployment.

## Preview

Preview uses a server-only POST with an allow-listed path, a Unix expiry no more
than five minutes in the future, and an HMAC-SHA256 signature. Compute the
signature over expires:path with STRAPI_PREVIEW_SECRET and send it as lowercase
hexadecimal:

    POST /api/preview
    x-preview-expires: 1784480400
    x-preview-signature: <hex HMAC-SHA256>
    content-type: application/json

    { "path": "/presskit" }

Only / and /presskit are accepted. The response enables Next draft mode and
redirects to the selected same-origin path. Draft requests use cache: no-store.
Disable preview with POST /api/preview/disable. Never put the secret or signature
in a persistent URL or client bundle.
## Backups

- PostgreSQL: automated daily backup plus point-in-time recovery when supported.
- R2/S3: enable versioning or lifecycle protection appropriate to the provider.
- Before schema or provider changes, take a database backup and verify one
  restore in a non-production environment.
- Content rollback should prefer Strapi history when available; infrastructure
  rollback restores both database and media to a mutually consistent point.

## Credential rotation

1. Create a replacement read-only API token.
2. Deploy the frontend with the new token.
3. Verify both public routes.
4. Revoke the old token.
5. Rotate admin and transfer secrets only in a planned maintenance window because
   active sessions or transfer operations may be invalidated.

Never log token values. The frontend reports only sanitized CMS error codes.

## Deployment order

1. Deploy backward-compatible CMS schemas.
2. Publish or migrate content.
3. Validate REST responses with the read token.
4. Deploy the frontend.
5. Smoke `/`, `/presskit`, webhook, and preview.
6. Remove obsolete fields only in a later deployment.

## Rollback

If the frontend integration fails, restore the previous frontend artifact and
leave the CMS/database/media intact. If the CMS fails, restore its previous image
and compatible database backup. Do not delete uploaded media during an
application rollback.