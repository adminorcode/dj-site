# Etapa 5 — Loja de camisetas

**Status:** Concluída  
**Dependência:** etapa 1 (pode correr em paralelo às etapas 2–4)  
**Critérios:** AC-08

## Entregável

Fluxo local de compra de camiseta funcionando com WooCommerce.

## Tarefas

- [x] Seed (`seed/seed.php`, bloco `shop`): moeda BRL, país Brasil e o
  catálogo das peças oficiais (`seed/shop/products.json`, fotos em
  `seed/shop/images/` recortadas do PDF "Peças Oficiais Site"). Categorias por
  gênero com o tipo como subcategoria: Unissex > Camiseta Oversized;
  Masculina > Camiseta, Regata, Regata Oversized; Feminina > Cropped, Cropped
  Regata, Cropped Alcinha; Bandeiras e Bags à parte. Roupas variáveis por
  Tamanho (P, M, G, GG) × Estampa (escorpião escuro/claro, quando há arte nas
  costas); bandeira e bag simples. Tudo a R$ 80. Estoque não controlado.
- [x] Pagamento offline de teste e frete fixo local (bloco `shop-checkout`, só
  em `WP_ENVIRONMENT_TYPE=local`): loja fora do modo "Em breve", compra como
  visitante, venda e entrega só para o Brasil, gateway "Pagamento de teste"
  (cheque renomeado; transferência e pagamento na entrega desligados), zona
  Brasil com "Frete fixo" de R$ 20 (valor provisório, D-02).
- [x] Visual D2 nas páginas do WooCommerce (`scorpion-core`,
  `includes/class-shop.php` e `assets/css/shop.css`): barra superior do site
  com PT · EN e carrinho no lugar do cabeçalho do tema, atalhos de categoria
  (gênero e, dentro dele, tipo), fundo preto, Archivo/JetBrains Mono, botões
  limão, carrinho e checkout em blocos no mesmo padrão. Não usa o kit do
  Elementor: as páginas da loja são templates do WooCommerce.
- [x] Link "Loja" na navegação: o menu do hero já tinha; entrou também na
  barra do press kit (`pages v6`). A seção Merch da home passa a mostrar 3
  produtos.
- [x] Inglês do catálogo: nomes, descrições, categorias, atributos e alt das
  fotos entram no dicionário (`scripts/build-pages.mjs` lê
  `seed/shop/products.json`; `translations v4`).
- [x] Playwright do fluxo de compra e verificação do pedido
  (`tests/shop.spec.mjs`).
- [x] Estoque: decisão de 2026-12-09 — todas as peças são feitas sob
  encomenda, então o estoque não é controlado e toda variação fica
  disponível. O prazo de produção será definido depois (texto nos produtos
  ou no checkout).

## Critério de conclusão

Pedido criado pelo front aparece no admin com tamanho e frete corretos.
Gateway e frete reais continuam pendentes (D-01, D-02).

## Evidências

- 2026-12-09: `docker compose up -d --build --wait` aplicou `shop v1`;
  conferência por `wp eval-file`: 16 produtos, 104 variações, nenhum preço
  diferente de 80, moeda BRL. `/loja/` lista 16 produtos; na página da
  Camiseta Oversized Preta, GG + escorpião claro resolve a variação
  `SCP-CAM-OVS-PRETA-GG-CLARO`.
- 2026-12-09: rebuild com `shop-checkout v2`, `pages v6` e `translations v4`
  (93 textos novos no TranslatePress). `npm run test:ui -- tests/shop.spec.mjs`:
  6/6 (desktop e mobile), duas rodadas seguidas — listagem com 16 produtos a
  R$ 80 e atalhos por gênero/tipo; compra como visitante da Cropped Regata
  Preto M + escorpião claro com frete fixo R$ 20 e pagamento de teste, total
  R$ 100; pedido no admin com SKU, "Tamanho: M", "Estampa: Escorpião claro",
  "Frete fixo" R$ 20; `/en/loja/` com nomes, categorias, atributos e
  breadcrumb em inglês. `tests/home.spec.mjs` e `tests/i18n.spec.mjs` verdes
  (home atualizada: Merch com 3 produtos em vez do aviso vazio).
  Capturas em `wordpress/.local/evidence/003-shop-*.png`.
- Observado no WooCommerce 11.3.1: o botão "Adicionar ao carrinho" só libera
  300 ms depois de achar a variação, e o checkout em blocos ignora o clique em
  "Finalizar pedido" enquanto grava o endereço; o teste espera/repete o clique.
- Fora desta etapa: `tests/foundation.spec.mjs` falha porque a página
  `/scorpion-fixture-hero/` não existe no banco local, embora o seed marque
  `fixture-hero v3` como aplicado; nenhum código da loja apaga páginas.
