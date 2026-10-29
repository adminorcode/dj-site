# 001 — Portar o site para Strapi CMS

**Status:** Concluído — ambiente local integrado e validado  
**Prioridade:** Alta  
**Branch sugerida:** `001-strapi-cms`  
**Tracker externo:** N/A  
**Dependências locais:** Node.js e npm

## Resumo

Substituir o conteúdo editorial atualmente declarado em `app/page.tsx` e
`app/presskit/page.tsx` por conteúdo publicado no Strapi, preservando o visual,
as rotas e a hospedagem atual do frontend.

O frontend continuará como aplicação Next/Vinext no Cloudflare Sites. O Strapi
será um serviço externo, com banco e mídia próprios. O navegador não acessará
credenciais do CMS: a leitura ocorrerá nos Server Components por uma camada
tipada em `lib/strapi/`.

## Problema atual

- Textos, faixas, estatísticas, galeria e links estão hardcoded.
- Imagens vêm de URLs temporárias do Unsplash.
- Downloads do press kit não apontam para arquivos reais.
- O conteúdo menciona Strapi, mas não existe contrato, cliente ou ambiente CMS.
- Alterar conteúdo editorial exige alteração e nova entrega de código.

## Resultado esperado

- Editores gerenciam conteúdo e mídia pelo painel do Strapi.
- Somente conteúdo publicado aparece no site.
- Home e press kit recebem dados por uma API tipada e centralizada.
- Falhas temporárias do CMS não derrubam silenciosamente toda a experiência.
- Desenvolvimento e testes podem usar fixtures sem exigir um Strapi remoto.
- Segredos e URLs ficam em variáveis de ambiente, nunca em componentes.

## Escopo

- Definir os content-types e components descritos em `CONTENT_MODEL.md`.
- Preparar um projeto Strapi separado do runtime do frontend.
- Criar cliente REST, tipos, normalização de mídia e tratamento de erros.
- Migrar `/` e `/presskit` para Server Components assíncronos.
- Configurar preview/draft, cache e revalidação de forma compatível com Vinext.
- Criar webhook autenticado para atualização editorial, se suportado pelo
  runtime validado; manter revalidação temporal como fallback.
- Criar seed ou roteiro de importação do conteúdo inicial.
- Adicionar testes de contrato, renderização e falha do CMS.
- Documentar operação, ambientes e rollback.

## Fora de escopo

- Loja, venda de ingressos ou pagamentos.
- Área de fãs, login público ou personalização por usuário.
- Migração do frontend para dentro do Strapi.
- Substituição do Cloudflare Sites por outra hospedagem.
- Criação automática de tarefas no ClickUp.
- Tradução completa do conteúdo; o modelo ficará preparado para i18n, mas a
  ativação de novos idiomas exige conteúdo aprovado.

## Documentos

| Documento | Conteúdo |
|---|---|
| [ARCHITECTURE.md](./ARCHITECTURE.md) | Limites, fluxo, cache, segurança e decisões |
| [CONTENT_MODEL.md](./CONTENT_MODEL.md) | Tipos e campos editoriais propostos |
| [IMPLEMENTATION_GUIDE.md](./IMPLEMENTATION_GUIDE.md) | Execução em fases e gates |
| [TESTING.md](./TESTING.md) | Estratégia de testes e critérios de aceite |
| [EXECUTION.md](./EXECUTION.md) | Decisões, evidências, riscos e rollout |

## Critérios de aceite

- [x] Todo conteúdo editorial visível da home vem do Strapi ou de fallback
      explicitamente controlado.
- [x] Todo conteúdo e download do press kit vem do Strapi.
- [x] Rascunhos não aparecem para visitantes comuns.
- [x] Imagens e arquivos usam URLs absolutas normalizadas e textos alternativos.
- [x] Token do Strapi nunca é enviado ao navegador nem incluído no repositório.
- [x] Site apresenta estado seguro e observável quando o CMS está indisponível.
- [x] Conteúdo publicado é refletido dentro da janela de atualização definida.
- [x] Build, testes de contrato e testes das duas rotas passam.
- [x] Existe procedimento documentado de seed, deploy, rollback e rotação de
      credenciais.
- [x] Ambiente local inicia Strapi com SQLite, seed e token de leitura local.
- [x] Frontend consome o conteúdo publicado do Strapi local sem fixtures.

## Decisões da Fase 0

As decisões foram resolvidas e registradas em [EXECUTION.md](./EXECUTION.md).
Hospedagem, cache distribuído, PostgreSQL e R2/S3 são decisões futuras de
auto-hospedagem e não bloqueiam o objetivo local deste plano.
