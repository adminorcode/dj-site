# Contexto do dj-site — Scorpion Live

Configuração do Spec Dev Arcega concluída em 2026-10-29. Este documento pertence
ao projeto consumidor; preserve-o ao atualizar o kit.

## Produto e público

- Repositório: dj-site; produto apresentado: Scorpion Live, conforme package.json
  e páginas existentes.
- Propósito: apresentar o artista, sua música, biografia, vídeo, galeria, contato
  de booking e press kit. Fonte: app/page.tsx e app/presskit/page.tsx.
- Público prioritário: fãs e contratantes, com destaque para música e booking.
  Confirmado pelo usuário na entrevista de setup.
- Vocabulário: hero é a abertura da home; booking é o contato para contratação;
  press kit reúne material profissional e downloads; CMS é o Strapi editorial.
  São os conceitos já presentes nas páginas e no plano 002.
- Idioma de planos e documentação: pt-BR, conforme plans/README.md e a conversa.
  Isso não autoriza traduzir ou substituir textos editoriais existentes.

## Arquitetura e responsabilidades

| Componente | Responsabilidade | Evidência |
|---|---|---|
| app/ | Home, press kit, metadata, preview e webhook; React/Next sobre Vinext | app/page.tsx, app/layout.tsx, app/api/ |
| lib/strapi/ | Cliente REST server-side, tipos, parsing, mídia e conteúdo | lib/strapi/, README.md |
| cms/ | Serviço Strapi 5 separado, schemas, seed e mídia editorial | cms/package.json, cms/README.md |
| worker/, build/, scripts/ | Integração e artefato do frontend Cloudflare/Sites | vite.config.ts, scripts/run-build.mjs |
| references/ | Quatro demonstrações visuais preservadas como referências | Decisão do usuário e plano 002 |
| plans/ | Planos, etapas e status locais | plans/README.md e confirmação do usuário |

Limites confirmados pelo objetivo local e documentação:

- Preservar estrutura e integração Strapi do site atual ao incorporar a direção
  criativa de `references/scorpion-cosmic-dj-website (3)`. O hero completo dessa
  referência é obrigatório. Fonte: pedido do usuário e plano 002.
- Preservar as referências; portar apenas componentes necessários para o código
  de produção, sem depender de imports de references/. Fonte: plano 002.
- Consultar Strapi no servidor; não expor token em props públicas ou bundles.
  Manter frontend e CMS como runtimes independentes. Fonte: README.md,
  cms/OPERATIONS.md e plans/001-strapi-cms/ARCHITECTURE.md.
- Conteúdo fictício é permitido apenas no fallback controlado de dev/test.
  Produção sem conteúdo deve usar o estado de indisponibilidade previsto.
  Fonte: lib/strapi/content.ts e tests/strapi-contract.test.mjs.
- Preservar draft mode, webhook autenticado, SEO, mídia e downloads reais.
  Fonte: planos 001/002 e tests/rendered-html.test.mjs.
- Não impor novas camadas ou regras de importação além dos limites documentados.
  Não foi identificado check estático específico de arquitetura; testes de
  contrato e renderização cobrem parte do comportamento, não todas as fronteiras.
- Regras musicais fornecidas pelo usuário continuam aplicáveis quando houver
  trabalho Ableton: teto por faixa de -9 dBFS verificado após cadeia, sem alterar
  master ou elementos fora do escopo; preservar fontes das bibliotecas autorizadas.
  Não há trabalho musical autorizado pela configuração deste kit.

## Ambiente de desenvolvimento

- Windows/PowerShell neste workspace; npm com package-lock.json na raiz e no CMS.
- Frontend requer Node.js >=22.13.0; CMS declara Node >=20 e <=26.x.
  Node 24.18.0 e Python 3.13.14 foram observados nesta sessão.
- `npm run dev:local` inicia Strapi com SQLite em cms/.tmp/local-data.db e frontend
  com conteúdo publicado via token local. Fonte: scripts/dev-local.mjs.
- Frontend local foi observado em 5173; CMS em 127.0.0.1:1337.
  Esses endereços são configuração observada, não garantia de disponibilidade.
- O usuário pediu para desligar todos os ambientes e eles foram encerrados.
  Não reiniciar como efeito colateral de setup ou validação estrutural do kit.
- Build do frontend usa scripts/run-build.mjs → Bash → scripts/build-verified.sh;
  requer GNU timeout e dependências instaladas; no Windows usa Git Bash.
- Autenticação editorial usa administrador Strapi; frontend usa STRAPI_URL e
  STRAPI_API_TOKEN no servidor. Não registrar valores de credenciais no kit.
- CMS usa SQLite/upload local no desenvolvimento. PostgreSQL e R2/S3 são a
  direção documentada para hospedagem futura, ainda fora desta configuração.

## Validação

Comandos confirmados pelo usuário por área, declarados em .specdev/project.json:

| ID | Quando aplicável | Comando e diretório |
|---|---|---|
| frontend-contract | Cliente/conteúdo/frontend afetado | npm run test:unit, raiz |
| frontend-build | Frontend, cliente ou worker afetado | npm run build, raiz |
| frontend-rendered | Renderização e rotas afetadas | npm run test:rendered, raiz, após build atualizado |
| frontend-lint | Código frontend/cliente/worker alterado | npm run lint, raiz |
| cms-build | Código/configuração CMS alterado | npm run build, cms/ |

O smoke de renderização cria seu próprio servidor HTTP Strapi simulado; não
precisa de um CMS editorial ativo. O script de lint atual exclui cms, mas não
exclui references; registrar problemas preexistentes sem ampliar o escopo.
Não inventar aprovação do lint ou reduzir sua cobertura silenciosamente.
Não há comando separado de type-check/arquitetura configurado no package.json;
o build do CMS e builds existentes mantêm seu comportamento atual.

Mudanças exclusivamente documentais não exigem executar builds ou testes de
produto. UI do plano 002 requer ainda revisão visual/responsiva e das interações
conforme seus critérios; isso não está substituído pelos smokes de HTML.
O setup não executou nenhum desses comandos de produto.

## Entrega e acompanhamento

- Git remoto origin: https://github.com/adminorcode/dj-site.git, verificado localmente.
- Base preferida: main, confirmada pelo usuário; nenhuma branch foi criada ou
  renomeada neste setup. A pasta estava em master sem commits locais.
- Branches futuras: codex/{ticket}-{slug}, conforme prefixo da sessão; usar o
  identificador do plano quando não houver ticket externo.
- Acompanhamento exclusivamente local em plans/ e plans/STATUS.md, confirmado
  pelo usuário; sem GitHub Issues ou ClickUp configurados.
- Entregas locais; criar PR somente quando o usuário pedir. Configuração não
  autoriza commit, push, merge, publicação nem atualização de rastreador.
- Modelos/roles permanecem por herança; não houve necessidade explícita de override.
- Prioridade atual: plano 002, seis etapas ainda não iniciadas, hero obrigatório
  na etapa 003. O plano 001 registra a integração local com CMS como concluída.

## Origem e manutenção do kit

- Origem: https://github.com/LucasArcega/spec-dev-arcega, revisão
  427efb736a7c7b6b52a633179b16980126789d3a, versão 0.5.0.
- Clientes instalados: Codex, Cursor e Claude.
- Manter regras gerenciadas em .agents/ intactas; convenções específicas ficam
  neste documento e no perfil consumidor.
