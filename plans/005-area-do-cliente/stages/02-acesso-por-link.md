# Etapa 2 — Acesso por link e Mailpit

**Status:** Concluída, sem commit (aguardando o usuário)  
**Dependência:** 003.5; pode correr em paralelo à 005.1  
**Critérios:** AC-02, AC-03, AC-04, AC-09

## Entregável

O cliente pede o link em `/meus-pedidos/`, recebe o e-mail (no Mailpit, no
ambiente local) e entra numa sessão que dá acesso só aos pedidos dele. Nesta
etapa, a lista e o detalhe ainda podem ser só um markup mínimo.

## Tarefas

- [x] Serviço `mailpit` no `wordpress/compose.yaml`, com a UI em
  `127.0.0.1:8025` e a variável `SCORPION_SMTP_HOST` no `.env.example`.
- [x] `phpmailer_init` só para o ambiente local com a variável definida.
- [x] `includes/class-customer-area.php` com o shortcode `[scorpion_orders]`.
- [x] Seed: bloco `customer-area` v1 criando a página `meus-pedidos`.
- [x] Pedido de link via `admin-post.php`:
  - nonce e honeypot;
  - validação do e-mail;
  - limite de 3 por 15 minutos por e-mail e 20 por IP público;
  - resposta igual nos dois casos.
- [x] Token de 32 bytes guardado só como hash, por 15 minutos e de uso único;
  e-mail pelo `WC()->mailer()`.
- [x] Troca do token pelo cookie assinado `sc_customer` (7 dias, HttpOnly,
  Lax, Secure fora do local) e redirect sem o token na URL.
- [x] Consulta dos pedidos por `billing_email` e conferência do dono no
  detalhe.
- [x] "Sair" por POST com nonce; `nocache_headers()` e `DONOTCACHEPAGE`.

## Critério de conclusão

Com `curl` ou o navegador:

- o comprador recebe o link no Mailpit e um e-mail desconhecido não recebe
  nada, com a mesma mensagem na tela;
- o link funciona uma vez;
- a 4ª tentativa é bloqueada;
- um pedido alheio não abre;
- "Sair" encerra a sessão.

## Evidências

Base `727694a`, branch `codex/005-area-do-cliente`, mudanças locais sem commit
(fingerprint do `git diff -- wordpress`: `af14c3fa…3dad12`, inclui a etapa 1),
em 2026-12-14.

- `docker compose up -d --build --wait`: Mailpit (`axllent/mailpit:v1.35.1`,
  fixado por digest) no ar, UI em `http://localhost:8025`; seed
  `customer-area v1` criou a página `meus-pedidos`.
- `wp eval-file -` (verificação da etapa 2): 14 OK. Cobre a página, o limite
  por IP público e a isenção de IP privado, a validade e o uso único do token,
  o hash no banco, o cookie válido, adulterado, vencido e malformado, a lista
  sem diferença de maiúsculas e sem rascunho do checkout, e o dono no detalhe.
- `npm run test:ui -- tests/customer-area.spec.mjs tests/shop.spec.mjs`:
  16 passed, 2 skipped (admin só no desktop), desktop e mobile.
  - página sem cache (`no-store`), `noindex`, barra da loja, armadilha fora
    da tela;
  - comprador recebe o link no Mailpit (pedido feito com o e-mail em
    maiúsculas); e-mail sem pedido vê a mesma mensagem e não recebe nada;
    e-mail inválido marca o campo;
  - o link abre a lista e sai da URL; cookie HttpOnly, SameSite=Lax, 7 dias;
    só os pedidos do e-mail; pedido alheio volta à lista; o mesmo link de
    novo e um token inválido dão erro; "Sair" apaga o cookie;
  - a 4ª solicitação mostra o limite e não envia o 4º e-mail.
- Revisão: [review-etapa2.json](../evidence/review-etapa2.json), válida com
  `--require-evidence`.

Decisões tomadas na execução:

- **Limite por IP:** 20 por 15 minutos e só para IP público. Operadoras de
  celular põem muita gente atrás do mesmo IP, e atrás de proxy reverso (ou no
  Docker) todos chegam com o mesmo IP privado; 3 por IP bloquearia clientes.
  O limite de 3 por e-mail continua.
- **Specs criam pedidos pela REST** do WooCommerce com o cookie do admin, porque
  o container `node` não tem `wp`.
- `Shop::is_shop_page()` inclui a página, que ganha a barra da loja; o
  `customer.css` entrou com o mínimo (armadilha fora da tela).
- O WooCommerce agora também entrega os e-mails de pedido no Mailpit.

Pendências para a etapa 3: o tema ainda imprime o título "Meus pedidos" acima
do título da área; lista e detalhe têm markup mínimo.

P3 aberto: o tempo de resposta pode indicar se o e-mail tem pedidos (o envio
SMTP acontece antes do redirect). Correção possível quando a hospedagem estiver
definida: enviar depois de responder.
