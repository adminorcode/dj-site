# Estratégia de testes

## Testes do contrato

- Resposta válida de cada endpoint é convertida para o view model esperado.
- Campo obrigatório ausente falha com erro identificável.
- Campos opcionais ausentes não quebram a página.
- `populate`, filtros de publicação, locale e ordenação são enviados conforme o
  contrato.
- URLs relativas de mídia recebem a origem do Strapi; absolutas são preservadas.
- Token é enviado somente pelo servidor.

## Testes de falha

| Cenário | Resultado esperado |
|---|---|
| timeout | resposta controlada e log sem segredo |
| 401/403 | erro de configuração distinguível de conteúdo vazio |
| 404 de single type | estado editorial incompleto, não crash genérico |
| 5xx do Strapi | cache anterior quando disponível; estado seguro sem cache |
| JSON/schema inválido | rejeitar payload e registrar contexto sanitizado |
| mídia ausente | placeholder visual aprovado ou seção omitida conscientemente |

## Testes das rotas

### `/`

- Hero, faixas, about, estatísticas, vídeo, galeria e booking usam fixture CMS.
- Ordenação de faixas e galeria é determinística.
- Links externos e `mailto:` são válidos.
- Alt texts editoriais chegam ao HTML.
- Estado vazio não produz botões sem destino.

### `/presskit`

- Biografia, facts e mídia são renderizados.
- Apenas assets publicados aparecem.
- Links de arquivo têm destino real e metadados coerentes.
- “Download all” só aparece quando houver recurso correspondente.

## Integração com Strapi

- Subir ambiente de teste com schema e seed conhecidos.
- Publicar e despublicar um item, verificando visibilidade pública.
- Alterar mídia e validar URL normalizada.
- Disparar webhook válido e inválido quando a funcionalidade existir.
- Confirmar que drafts só aparecem no fluxo protegido de preview.

## Validação de entrega

1. Build do frontend no mesmo runtime usado pelo Sites.
2. Build/start do Strapi com banco e provider equivalentes aos de produção.
3. Smoke das duas rotas com conteúdo publicado.
4. Inspeção do HTML e bundle para ausência de token.
5. Teste de CMS indisponível com e sem cache prévio.
6. Teste de atualização dentro do SLA editorial definido.

## Matriz mínima de aceite

| Área | Unitário | Integração | Smoke |
|---|---:|---:|---:|
| cliente REST | sim | sim | não |
| validação/normalização | sim | sim | não |
| home | sim | sim | sim |
| press kit | sim | sim | sim |
| publicação/draft | não | sim | sim |
| cache/webhook | sim | sim | sim |
| segurança de token | não | sim | sim |

