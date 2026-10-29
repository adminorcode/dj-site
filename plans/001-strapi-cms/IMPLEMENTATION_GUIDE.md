# Guia de implementação

Cada fase termina em um gate verificável. Não avançar removendo dados estáticos
antes de o caminho equivalente pelo CMS estar validado.

## Fase 0 — Decisões e baseline

1. Confirmar hospedagem, banco, mídia, domínio, idiomas e responsáveis.
2. Registrar screenshots ou asserts estruturais das rotas atuais.
3. Inventariar cada texto, link, imagem, faixa e download existente.
4. Definir janela aceitável de atualização editorial e política de falha.
5. Validar se o Strapi ficará em `cms/` neste monorepo ou em repositório próprio.

**Gate:** decisões pendentes do README resolvidas e inventário aprovado.

## Fase 1 — Bootstrap e schema do Strapi

1. Criar o projeto na versão estável suportada escolhida no início da execução.
2. Configurar banco persistente e provider de mídia para cada ambiente.
3. Criar single types, collection types e components do modelo aprovado.
4. Ativar Draft & Publish e, se aprovado, i18n.
5. Configurar roles: editor, publisher e token read-only do frontend.
6. Criar seed idempotente com o conteúdo atual, marcado claramente como
   provisório quando ainda for placeholder.

**Gate:** conteúdo publicado pode ser consultado pela REST API; rascunho não
aparece na consulta pública; mídia persiste após restart/deploy.

## Fase 2 — Camada de integração no frontend

1. Adicionar `.env.example` com as variáveis descritas na arquitetura.
2. Criar `lib/strapi/client.ts` com base URL, token, timeout e erro tipado.
3. Criar schemas de validação em runtime e tipos internos estáveis.
4. Criar normalizador de mídia para URLs absolutas.
5. Implementar consultas de settings, homepage, tracks, gallery, press kit e
   assets com `populate` explícito e ordenação determinística.
6. Criar fixtures para testes sem rede.

**Gate:** testes unitários cobrem sucesso, payload inválido, 401/403, 404, 5xx,
timeout e URL de mídia relativa/absoluta.

## Fase 3 — Migrar a home

1. Tornar `app/page.tsx` assíncrono e carregar conteúdo no servidor.
2. Separar seções visuais em componentes somente quando isso reduzir o
   acoplamento; preservar classes e layout existentes.
3. Substituir arrays e constantes por view models normalizados.
4. Fazer links de música respeitarem áudio local ou URL externa.
5. Renderizar metadados e alt text vindos do conteúdo validado.
6. Implementar estado de indisponibilidade conforme política aprovada.

**Gate:** paridade visual e funcional da home; nenhuma credencial no HTML ou
bundle do navegador; alterações publicadas aparecem dentro do TTL definido.

## Fase 4 — Migrar o press kit

1. Carregar `press-kit`, `site-setting` e `press-assets` no servidor.
2. Substituir links `#` por URLs reais de arquivos.
3. Incluir nome, extensão e tamanho quando a API de mídia disponibilizar.
4. Definir se “Download all” aponta para ZIP editorial ou é removido até existir
   um pacote válido; não simular download.
5. Validar cache headers e nomes seguros dos arquivos.

**Gate:** todos os assets publicados são acessíveis e rascunhos/arquivos
removidos não permanecem listados após a janela de atualização.

## Fase 5 — Cache, webhook e preview

1. Implementar TTL como mecanismo base.
2. Fazer spike das APIs de tags/revalidação no build Vinext/Sites.
3. Se compatível, criar rota de webhook com segredo e invalidar por domínio.
4. Testar webhook repetido, payload desconhecido e segredo inválido.
5. Implementar preview assinado ou registrar sua entrega como plano separado se
   o fluxo editorial aprovado não exigir preview nesta versão.

**Gate:** publicação atualiza o site de forma previsível; webhook inválido não
altera cache; incompatibilidades do runtime estão documentadas com fallback.

## Fase 6 — Corte, operação e rollback

1. Executar teste completo com cópia de conteúdo representativa.
2. Configurar variáveis e segredos em homologação e produção.
3. Fazer backup do banco e confirmar persistência da mídia.
4. Publicar o frontend apontando para o Strapi de produção.
5. Remover hardcodes somente após smoke de produção.
6. Atualizar este plano e `plans/STATUS.md` com evidências e pendências.

**Rollback:** restaurar a versão anterior do frontend e manter o Strapi intacto;
não apagar conteúdo nem mídia durante rollback da integração.

## Definition of Done

- Critérios do `README.md` marcados e comprovados.
- Modelo editorial e permissões revisados.
- Frontend não depende de dados fictícios em produção.
- Build e suíte definida em `TESTING.md` passam.
- Runbook mínimo de conteúdo, credenciais, backup e rollback registrado.

