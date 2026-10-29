# Arquitetura — integração Strapi

## Estado alvo

```text
Editor
  └─> Strapi Admin
       ├─> banco persistente
       ├─> armazenamento de mídia
       └─> REST API (somente conteúdo publicado)
              └─> lib/strapi no servidor Next/Vinext
                    ├─> app/page.tsx
                    └─> app/presskit/page.tsx
```

O Strapi não deve ser embutido no Worker do frontend. Ele possui runtime,
processo administrativo, banco e ciclo de deploy próprios. O repositório pode
ser um monorepo, mas os artefatos e pipelines permanecem independentes.

## Estrutura de código proposta

```text
cms/                         # aplicação Strapi, se o monorepo for aprovado
lib/strapi/
├── client.ts                # HTTP, autenticação, timeout e erros
├── queries.ts               # consultas por página/coleção
├── media.ts                 # URLs absolutas e formatos
├── schemas.ts               # validação de payload em runtime
├── types.ts                 # modelos consumidos pela UI
└── fixtures.ts              # conteúdo determinístico para testes/dev
app/api/revalidate/route.ts  # webhook autenticado, sujeito a spike Vinext
```

## Contrato de integração

- Usar a REST API do Strapi na primeira versão.
- Centralizar `populate`, filtros, locale e status de publicação em `queries.ts`.
- Componentes visuais não conhecem o envelope bruto do Strapi.
- Validar e transformar o payload na borda antes de renderizar.
- Usar `documentId`/slug como identidade editorial; não acoplar UI a IDs
  numéricos de banco.
- Consultas públicas retornam somente conteúdo publicado.

## Configuração

```dotenv
STRAPI_URL=
STRAPI_API_TOKEN=
STRAPI_WEBHOOK_SECRET=
STRAPI_REVALIDATE_SECONDS=300
```

- `STRAPI_API_TOKEN` é opcional se permissões públicas de leitura forem
  deliberadamente habilitadas; a preferência é token read-only no servidor.
- Apenas variáveis estritamente públicas podem receber prefixo público.
- `.env.example` contém nomes e comentários, nunca valores reais.

## Cache e atualização

Estratégia implementada:

1. Fetch server-side com TTL configurável de 300 segundos.
2. Tags explícitas por domínio: site-settings, homepage, tracks, gallery,
   press-kit e press-assets.
3. Webhook autenticado que aguarda a invalidação das tags e rotas afetadas.
4. Preview sempre usa cache: no-store.

O build Vinext atual usa cache em memória por isolate. Isso evita consultas
repetidas dentro do mesmo isolate, mas não constitui cache durável compartilhado
entre isolates Cloudflare. Portanto, o webhook e o TTL foram validados
funcionalmente no artefato local, porém o rollout continua bloqueado até que um
cache compartilhado seja configurado ou o comportamento multi-isolate seja
comprovado no ambiente alvo.
## Disponibilidade e fallback

- Em produção, fixtures são desabilitadas mesmo que a flag seja definida.
- Sem uma resposta CMS válida, a página retorna um estado de conteúdo
  indisponível controlado e observável; dados fictícios nunca mascaram a falha.
- O cache atual conserva respostas apenas dentro do isolate que as recebeu.
  Garantia de last-known-good entre isolates depende da pendência de cache
  compartilhado descrita acima.
- Há timeout de oito segundos para não bloquear indefinidamente a renderização.
## Segurança

- Token restrito a leitura dos content-types necessários.
- Webhook protegido com segredo e comparação segura.
- Nunca expor endpoints administrativos por proxy no frontend.
- Restringir CORS ao domínio necessário; chamadas server-side não dependem de
  CORS, mas preview/editorial pode depender.
- Sanitizar URLs externas e não renderizar HTML rico sem política explícita.
- Uploads devem limitar tipos e tamanhos no Strapi/provider.

## Preview editorial

Preview é uma capacidade protegida, separada da leitura pública:

- link assinado e com expiração;
- consulta explícita a rascunho apenas após validação;
- nenhuma credencial no query string persistente;
- saída de preview marcada como não cacheável.

O preview pode ser entregue depois da migração publicada, mas deve existir antes
de remover o último fluxo de revisão editorial acordado.

## Decisões arquiteturais

| Decisão | Escolha inicial | Motivo |
|---|---|---|
| API | REST | Menor superfície e suporte nativo do Strapi |
| Consumo | Server-side | Protege token e reduz JavaScript no cliente |
| CMS | Serviço externo | Strapi precisa de runtime e persistência próprios |
| Atualização | TTL + webhook opcional | Resiliência primeiro, baixa latência depois |
| Contrato | Adaptador tipado | Isola mudanças do CMS dos componentes visuais |
| Conteúdo repetível | Collection types | Ordenação, publicação e reuso independentes |
| Configuração de página | Single types | Uma fonte canônica por página/configuração |

