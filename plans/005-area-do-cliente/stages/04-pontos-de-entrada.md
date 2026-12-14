# Etapa 4 — Pontos de entrada e inglês

**Status:** Concluída, sem commit (aguardando o usuário)  
**Dependência:** 005.2 (a página existe)  
**Critérios:** AC-01, AC-08 (idioma)

## Entregável

O link para acompanhar o pedido existe em todos os lugares por onde o cliente
passa, em PT e EN.

## Tarefas

- [x] "Meus pedidos" em `Shop::topbar()`.
- [x] "Meus pedidos" no menu do hero (`includes/widgets/class-cosmic-hero.php`).
- [x] "Meus pedidos" na barra do press kit (seed `pages`, versão nova).
- [x] Cartão "Acompanhe seu pedido" na página de obrigado (`woocommerce_thankyou`).
- [x] Link nos e-mails do cliente (`woocommerce_email_after_order_table`, só
  quando `! $sent_to_admin`), em texto e HTML.
- [x] Strings pt-BR em `languages/scorpion-core-pt_BR.l10n.php`.
- [x] Textos novos no dicionário EN (`seed/i18n/en_US.json` e
  `scripts/build-pages.mjs`, versão nova de `translations`).

## Critério de conclusão

Depois do rebuild, os 5 pontos de entrada aparecem e levam a `/meus-pedidos/`.
Em `/en/`, os textos estão em inglês e levam a `/en/meus-pedidos/`.

## Evidências

Mesma identidade da etapa 3 (fingerprint `4c93fdb3…68b70238`), 2026-12-14.

- "Meus pedidos" na barra da loja (`Shop::topbar`, via `Customer_Area::url()`),
  no menu do hero (seed `pages` v10, `build-pages.mjs`) e na barra do press kit.
- Página de obrigado: cartão "Acompanhe seu pedido" (`woocommerce_thankyou`),
  fora de pedido falho ou cancelado.
- E-mails do cliente: bloco com link (`woocommerce_email_after_order_table`,
  só com `! $sent_to_admin`), em HTML e texto puro, no idioma da compra.
- EN: "My orders" no dicionário (`translations` v7) e no `.l10n.php`;
  `/en/loja/` e `/en/` levam a `/en/meus-pedidos/`, com o login em inglês.
- Spec "pontos de entrada" (desktop e mobile) e a compra como visitante em
  `shop.spec.mjs` (cartão de obrigado + e-mail do pedido com o link) verdes.
- Capturas: `005-obrigado-*`, `005-hero-menu-*`, `005-login-en-*`.

Decisões tomadas na execução:

- `build-pages.mjs` montava o menu do hero sobre os itens já gravados e cortava
  o 7º link; agora percorre a lista e mantém os `_id` existentes.
- Com 7 links, o menu do hero quebrava linha entre 760 e 1099 px; o espaço
  entre os links encolhe nessa faixa (`cosmic-hero.css`).
