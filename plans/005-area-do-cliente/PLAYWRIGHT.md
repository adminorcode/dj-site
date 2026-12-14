# Validação de UI — Área do cliente

## Ambiente e dados

- Stack Docker em `wordpress/`: `docker compose up -d --build --wait`, com o
  site em `http://localhost:8889` (`SCORPION_BASE_URL`) e o Mailpit, que é
  novo.
- As specs rodam no container `node` com `npm run test:ui -- <spec>`, nos
  projetos `desktop` (1440×900) e `mobile` (Pixel 7, 390×844) do
  `playwright.config.mjs`.
- O Mailpit é lido por `http://mailpit:8025/api/v1/`, com um helper novo em
  `tests/support/mailpit.mjs` que busca a última mensagem para um endereço e
  extrai o link.
- **Isolamento:** cada teste usa um e-mail único,
  `cliente+{projeto}-{timestamp}@example.test`, assim as rodadas em paralelo
  não se misturam. O limite por IP não vale para IP privado, que é o
  caso das requisições do container `node`; o limite por IP público é
  conferido pelo `wp eval` da etapa 2.
- **Pedidos:** a compra pela UI fica no teste de ponta a ponta. Os outros
  testes criam pedidos pela REST do WooCommerce com o cookie do admin
  (`tests/support/wc-admin.mjs`), porque o container `node` não tem `wp`.
- Status, rastreio e previsão manual também mudam pela REST ou pela tela do
  pedido. O token vencido não dá para simular pela UI: a validade de 15
  minutos e o uso único são conferidos pelo `wp eval` da etapa 2.
  A marcação "Peça pronta" é feita uma vez pela tela do admin, com o login de
  admin já usado pelo `shop.spec.mjs`.

## Cobertura obrigatória

| Teste | Critérios |
|---|---|
| Barra da loja, menu do hero e barra do press kit mostram "Meus pedidos" (PT e EN) | AC-01 |
| Compra pela UI → obrigado com "Acompanhe seu pedido" → e-mail do pedido no Mailpit com o link | AC-01 |
| Login: e-mail com pedido recebe o link; e-mail sem pedido mostra a mesma mensagem e a caixa fica vazia | AC-02 |
| Link abre a lista sem `?acesso` na URL; o mesmo link de novo → erro "expirou ou já foi usado" | AC-03 |
| Token expirado (transient apagado/vencido pelo `cli`) → erro; 4ª solicitação → mensagem de limite e nenhum e-mail novo | AC-03 |
| Dois clientes: a lista de A não mostra o pedido de B; `?pedido={id de B}` com a sessão de A volta à lista | AC-04 |
| O mesmo pedido passa pelos 5 status e pelo cancelado: etapa atual (`aria-current`), datas nas concluídas, aviso | AC-05 |
| Pedido com 3 peças (uma com qtd. 2): admin marca 1 item → "1 de 3"/"2 de 3" e os selos; e-mail sem a marca | AC-06 |
| Pago → previsão = pagamento + dias; `_sc_eta` manual prevalece; antes do pagamento, o texto pendente; rastreio com link em "Enviado" | AC-07 |
| Login, lista e detalhe sem rolagem horizontal; foco visível por Tab; reduced motion sem animação no passo atual; `/en/meus-pedidos/` em inglês | AC-08 |
| "Sair" volta ao login e a lista não abre mais; resposta com `Cache-Control` sem cache; cookie com HttpOnly e SameSite=Lax | AC-09 |

Estados passageiros a cobrir: "Enviando…" (botão desabilitado depois do
clique), "Link enviado" com o reenviar bloqueado, limite, link inválido, lista
vazia.

## Specs e comandos

- Nova: `wordpress/tests/customer-area.spec.mjs`.
- Helper novo: `wordpress/tests/support/mailpit.mjs`.
- Regressão afetada: `tests/shop.spec.mjs` (topbar e obrigado) e
  `tests/home.spec.mjs` (menu do hero).

Em `wordpress/`, uma rodada antes do commit, sem gravação de vídeo:

```
npm run test:ui -- tests/customer-area.spec.mjs
npm run test:ui -- tests/shop.spec.mjs tests/home.spec.mjs
```

## Evidências

Capturas em `wordpress/.local/evidence/` para a revisão visual:

- `005-login-{desktop,mobile}.png`;
- `005-link-enviado-{desktop,mobile}.png`;
- `005-lista-{desktop,mobile}.png`;
- `005-detalhe-producao-{desktop,mobile}.png`;
- `005-detalhe-enviado-{desktop,mobile}.png`;
- `005-cancelado-mobile.png`.

Resultados e bloqueios de ambiente são registrados na etapa 005.5.
