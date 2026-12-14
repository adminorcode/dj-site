# Etapa 1 — Rastreamento no admin

**Status:** Concluída, sem commit (aguardando o usuário)  
**Dependência:** 003.5 (loja WooCommerce)  
**Critérios:** AC-05, AC-06, AC-07 (dados; a UI do cliente vem na 005.3)

## Entregável

No admin do pedido, o lojista consegue:

- passar o pedido para "Em produção" e "Enviado";
- marcar cada peça como pronta;
- informar o rastreio e uma previsão manual.

`Order_Tracking::view()` devolve tudo o que a área do cliente vai mostrar.

## Tarefas

- [x] Criar a branch `codex/005-area-do-cliente` a partir de `master`.
- [x] `includes/class-order-tracking.php` com `boot()`, carregado em
  `includes/class-plugin.php`.
- [x] Status `wc-sc-production` e `wc-sc-shipped`: registro, ordem na lista e
  status pagos ([BACKEND.md](../BACKEND.md#includesclass-order-trackingphp--order_tracking)).
- [x] Gravar `_sc_step_{etapa}_at` na troca de status, com fallback em
  `date_created` e `date_paid`.
- [x] Caixa "Peça pronta" por item, salva em `_sc_ready` e `_sc_ready_at`.
- [x] Metabox "Acompanhamento" (rastreio, URL, previsão manual), nas telas
  legada e HPOS, com nonce e capability.
- [x] Seção "Área do cliente" em WooCommerce › Configurações › Produtos
  (produção 15, envio 7).
- [x] `Order_Tracking::view()` com etapas, previsão, itens, progresso, totais
  e endereço.
- [x] Traduções pt-BR das strings novas do admin.

## Critério de conclusão

Pelo `wp eval`, um pedido de teste que passa por todos os status devolve em
`view()`, a cada passo:

- a etapa, as datas, a previsão e o progresso esperados;
- a data manual prevalecendo sobre o cálculo, quando preenchida.

A marca "Peça pronta" não aparece no e-mail do pedido.

## Evidências

Base `727694a`, branch `codex/005-area-do-cliente`, mudanças locais sem commit
(fingerprint do `git diff -- wordpress`: `9873bbfa…fc7fbb`), em 2026-12-14.

- `docker compose up -d --build --wait` com a imagem nova.
- `wp eval-file -` com o script de verificação da etapa: 23 OK, 0 falhas.
  Cobre status registrados e ordem, mapa de etapas, data de cada etapa
  (gravada só na primeira vez), previsão automática (pagamento + 22 dias),
  manual e de entrega, peça pronta somando quantidades (2 de 4), marca fora
  dos metadados de e-mail, rastreio só a partir de Enviado com link padrão,
  cancelado sem etapa atual, etapa pulada concluída sem data.
- `npm run test:ui -- tests/customer-area.spec.mjs --project=desktop`: 2/2.
  Admin troca para Enviado, marca uma peça (qtd. 2 → "2 de 3"), grava
  rastreio em maiúsculas e previsão manual; desmarcar e limpar volta ao
  cálculo. Configuração mostra 15 e 7 dias.
- Regressão `npm run test:ui -- tests/shop.spec.mjs`: 6/6, desktop e mobile.
- Revisão: [review-etapa1.json](../evidence/review-etapa1.json), válida com
  `--require-evidence`. Um P2 achado e corrigido: o filtro
  `woocommerce_valid_order_statuses_for_payment_complete` (status de origem
  do pagamento) deixaria um pagamento tardio voltar um pedido em produção
  para Processando; removido antes das rodadas finais.

Decisões tomadas na execução:

- Quando o pedido é entregue, a previsão mostra a data real de entrega, mesmo
  com data manual preenchida.
- Sem URL própria, o link de rastreio abre a página de rastreio dos Correios;
  o código fica para copiar (o formato de URL com o código não foi
  confirmado).
- Os textos do admin ficam em português direto no código, como em
  `class-merch-frame.php`; os rótulos vistos pelo cliente usam o domínio
  `scorpion-core` com tradução pt-BR.
- Helper `tests/support/wc-admin.mjs` cria pedidos pela REST do WooCommerce
  com o cookie do admin, para as próximas etapas.

Limitações: o salvamento pelo botão "Salvar" dos itens (AJAX) e a tela
legada sem HPOS não foram exercitados.
