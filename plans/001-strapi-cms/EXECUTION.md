# Registro de execução

Última atualização: 2026-07-19.

## Decisões da Fase 0

| Decisão | Escolha |
|---|---|
| Organização | Strapi em `cms/`, runtime independente no mesmo repositório |
| Versão | Strapi 5.50.2 fixado |
| Desenvolvimento | SQLite e upload local |
| Produção | PostgreSQL e provider S3 compatível com Cloudflare R2 |
| Hospedagem | Container Node.js externo ao Cloudflare Sites |
| API | REST server-side com token read-only |
| Locale inicial | pt-BR |
| Atualização | TTL de 300 segundos + webhook autenticado |
| Preview | POST com allowlist, expiração e HMAC-SHA256; sem segredo em URL |
| Política de falha | fixtures somente em dev/test; estado indisponível em produção sem cache/conteúdo |

## Fases

| Fase | Estado | Evidência |
|---|---|---|
| 0 — decisões e baseline | Concluída | decisões acima; baseline bloqueado por WSL e repetido com Git Bash |
| 1 — Strapi e schemas | Concluída localmente | build Strapi e seed SQLite verificado |
| 2 — integração frontend | Concluída | lib/strapi + 9 testes de contrato |
| 3 — home | Concluída | renderização via contrato HTTP Strapi simulado |
| 4 — press kit | Concluída | assets com destinos reais e smoke do artefato |
| 5 — cache, webhook e preview | Parcial | TTL, webhook aguardado e preview HMAC validados; cache compartilhado pendente |
| 6 — hospedagem externa | Fora do escopo local | decisão futura de auto-hospedagem |

## Validação executada

| Check | Resultado | Observação |
|---|---|---|
| Contrato Strapi | Passou | 9 testes, incluindo preview sem cache |
| ESLint frontend | Passou | CMS validado separadamente pelo build TypeScript |
| Build Sites/Vinext | Passou | Worker ESM e manifest validados |
| Renderização / e /presskit | Passou | 4 smokes: páginas, assets, webhook e preview HMAC |
| Build Strapi | Passou | TypeScript e admin panel |
| Seed idempotente | Passou | duas execuções; contagens estáveis 2/2/2/6/6/4 |
| Health local | Passou | `/_health` retornou 204 |
| REST anônimo | Passou | 403 esperado; leitura exige token |
| CMS local + cliente real | Passou | health 204, homepage 200 e camada frontend com source strapi |
| Auditoria npm produção | Risco residual | 12 advisories: 5 low, 6 moderate, 1 high |
| Revisão independente | Passou com gaps fechados | mídia upload/URL condicional e paginação determinística |

## Risco residual de dependências

O `npm audit --omit=dev` reporta um advisory alto em
`@ai-sdk/provider-utils`, transitivo de `@strapi/content-type-builder`.
`npm audit fix --force` propõe downgrade para Strapi 4 e não deve ser usado.
Os plugins Cloud e Users & Permissions, desnecessários neste projeto, foram
removidos, reduzindo o total de 21 para 12 vulnerabilidades.

Acompanhar uma atualização compatível do Strapi 5 e repetir a auditoria antes do
rollout. Restringir o painel administrativo, usar contas nomeadas e não expor o
admin publicamente sem controle de acesso.

## Próximos passos opcionais de auto-hospedagem

Estes itens não fazem parte do objetivo local concluído:

1. domínio e hospedagem do container Strapi;
2. PostgreSQL e bucket R2/S3;
3. segredos e token read-only;
4. conteúdo editorial e mídia definitivos;
5. deploy do frontend com as variáveis;
6. smoke de produção, webhook e preview;
7. cache compartilhado configurado ou validação multi-isolate documentada.

Não há dependência de ClickUp ou outro tracker externo.