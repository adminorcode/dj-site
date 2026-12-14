# 005 — Área do cliente: acompanhar pedidos

**Branch:** `codex/005-area-do-cliente`, a partir de `master`  
**Status:** Implementado e validado — etapas 1 a 5 concluídas, sem commit  
**Prioridade:** não definida  
**Dependências:** plano 003, etapa 5 (loja WooCommerce no `scorpion-core`,
checkout como visitante, ambiente Docker na porta 8889)  
**Data:** 2026-12-13  
**Tracker externo:** N/A

## Por quê

Quem compra na loja não tem nenhum link para acompanhar o pedido depois do
checkout. A compra é feita como visitante e as peças são sob encomenda, então o
cliente fica sem saber se o pagamento entrou, se a peça já está pronta e quando
ela chega. Hoje a única saída é perguntar por mensagem.

O objetivo é uma página de acesso dedicada ao cliente e uma área logada simples
e bonita, no visual D2 da loja, que mostra:

- a etapa atual do pedido;
- a previsão de entrega;
- as peças já prontas;
- o código de rastreio.

## Decisões do usuário (2026-12-13)

| ID | Decisão | Escolha |
|---|---|---|
| D-01 | Acesso | Link de uso único enviado ao e-mail da compra, sem senha. O cliente vê todos os pedidos daquele e-mail de cobrança, inclusive os feitos como visitante |
| D-02 | Etapas | Pedido recebido → Pagamento confirmado → Em produção → Enviado (com rastreio) → Entregue. Cancelado, reembolsado e falhou aparecem como aviso à parte |
| D-03 | Itens concluídos | O admin marca cada item como "Peça pronta". O cliente vê o selo em cada peça e "2 de 3 peças prontas" |
| D-04 | Previsão de entrega | Data do pagamento + dias de produção + dias de envio, configuráveis. O admin pode sobrescrever a data em cada pedido |

Pendente: **D-05**, o prazo de produção e envio definitivo. O plano usa valores
provisórios configuráveis no admin: 15 dias de produção e 7 de envio, em dias
corridos. Gateway, frete e e-mail transacional reais continuam nas decisões
D-01 a D-03 do plano 003.

## Escopo

1. **Rastreamento no admin:**
   - status "Em produção" e "Enviado";
   - data de cada etapa;
   - "Peça pronta" por item;
   - rastreio e previsão manual por pedido;
   - dias de produção e de envio nas configurações.
2. **Acesso por link:**
   - página `/meus-pedidos/`;
   - pedido de link com limite de tentativas;
   - token de uso único;
   - sessão por cookie assinado;
   - Mailpit no ambiente local.
3. **Interface:** login, lista de pedidos e detalhe do pedido, no visual D2
   da loja.
4. **Pontos de entrada:**
   - link "Meus pedidos" na barra da loja, no hero e no press kit;
   - link na página de obrigado e nos e-mails do pedido;
   - textos em inglês.

Especificação técnica: [BACKEND.md](./BACKEND.md) e [FRONTEND.md](./FRONTEND.md).
Verificações de UI: [PLAYWRIGHT.md](./PLAYWRIGHT.md).

## Critérios de aceite

- [x] **AC-01** — **Pontos de entrada.** O link "Meus pedidos" aparece na barra
  da loja, no menu do hero, na barra do press kit, na página de obrigado do
  checkout e no e-mail do pedido ao cliente. Todos levam a `/meus-pedidos/`, e
  em `/en/` a `/en/meus-pedidos/`.
- [x] **AC-02** — **Pedido de link.** Com um e-mail que tem pedidos, o envio do
  formulário dispara um e-mail (visto no Mailpit) com o link de acesso. Com um
  e-mail sem pedidos, a tela mostra exatamente a mesma mensagem e nenhum e-mail
  é enviado.
- [x] **AC-03** — **Link de uso único e limite.** O link abre o painel uma vez.
  Reutilizado, ou aberto depois de 15 minutos, ele leva ao login com a mensagem
  de link inválido ou expirado. A 4ª solicitação em 15 minutos para o mesmo
  e-mail (ou a 21ª do mesmo IP público) é recusada com a mensagem de limite,
  sem envio.
- [x] **AC-04** — **Isolamento.** O painel lista só os pedidos cujo e-mail de
  cobrança é o da sessão, sem diferenciar maiúsculas. `?pedido=` com o id de
  um pedido de outro e-mail volta à lista sem mostrar dados desse pedido.
- [x] **AC-05** — **Etapas.** Para cada status, o detalhe destaca a etapa certa:
  `pending`/`on-hold` → Recebido, `processing` → Pagamento confirmado,
  `sc-production` → Em produção, `sc-shipped` → Enviado, `completed` →
  Entregue. Cada etapa concluída mostra a sua data. `cancelled`, `refunded` e
  `failed` mostram o aviso no lugar do stepper.
- [x] **AC-06** — **Peças prontas.** Marcar e desmarcar "Peça pronta" no admin
  muda o selo da peça ("Pronta" ou "Em produção") e o contador "N de M peças
  prontas", que soma as quantidades. A marca não aparece nos e-mails do pedido.
- [x] **AC-07** — **Previsão e rastreio.**
  - A previsão é a data do pagamento + os dias de produção + os dias de envio
    configurados.
  - A data manual do admin prevalece sobre o cálculo.
  - Antes do pagamento, aparece "definida após a confirmação do pagamento".
  - Entregue, aparece a data de entrega.
  - O código de rastreio aparece, com link, a partir de "Enviado".
- [x] **AC-08** — **Visual e acesso.**
  - Login, lista e detalhe seguem o visual D2 da loja.
  - Não há rolagem horizontal em 390 px nem em 1440 px.
  - Todo controle tem foco visível e funciona pelo teclado.
  - Com reduced motion, nada pulsa.
  - Em `/en/meus-pedidos/`, os textos aparecem em inglês.
- [x] **AC-09** — **Sessão.** "Sair" apaga a sessão e volta ao login. A página
  responde com cabeçalhos sem cache. O cookie é HttpOnly, SameSite=Lax e
  Secure fora do ambiente local, e expira em 7 dias.

## Validação

Comandos em `wordpress/`, com a stack Docker de pé
(`docker compose up -d --build --wait`). Rodar só as specs afetadas, uma vez
antes do commit, sem vídeo.

| Critério | Implementação/teste | Evidência esperada | Estado |
|---|---|---|---|
| AC-01 | `class-shop.php`, `class-cosmic-hero.php`, seed `pages`, `class-customer-area.php`; `tests/customer-area.spec.mjs`, `tests/home.spec.mjs` | Links presentes em desktop e mobile, PT e EN | Verde (2026-12-14) |
| AC-02 | `class-customer-area.php`; spec lendo a API do Mailpit | E-mail com link para o comprador; nenhum para o e-mail desconhecido; mesma mensagem | Verde (2026-12-14) |
| AC-03 | Token e limite em `class-customer-area.php`; spec + `wp eval` para expirar o token | Reuso, expirado e 4ª tentativa recusados | Verde (2026-12-14) |
| AC-04 | Consulta e checagem de dono; spec com dois compradores | Pedido alheio não renderiza | Verde (2026-12-14) |
| AC-05 | `Order_Tracking::view()`; spec mudando o status via `wp` CLI | Etapa e datas certas nos 5 status + cancelado | Verde (2026-12-14) |
| AC-06 | Item meta `_sc_ready`; spec marcando pelo admin | Selos e contador; e-mail sem a marca | Verde (2026-12-14) |
| AC-07 | Cálculo da previsão, metabox; spec | Datas calculada e manual; rastreio com link | Verde (2026-12-14) |
| AC-08 | `assets/css/customer.css`; spec + capturas `.local/evidence/005-*.png` | Sem rolagem horizontal; revisão visual aprovada | Verde (2026-12-14) |
| AC-09 | Cookie e cabeçalhos; spec | Sair volta ao login; `Cache-Control: no-store`; atributos do cookie | Verde (2026-12-14) |

Regressão: `tests/shop.spec.mjs` e `tests/home.spec.mjs`. Revisão do diff com
`review-changes --require-evidence`, com foco no token e no cookie.

## Etapas

| Etapa | Entrega | Critérios |
|---|---|---|
| [005.1](./stages/01-rastreamento-admin.md) | Rastreamento no admin (concluída) | AC-05, AC-06, AC-07 |
| [005.2](./stages/02-acesso-por-link.md) | Acesso por link e Mailpit (concluída) | AC-02, AC-03, AC-04, AC-09 |
| [005.3](./stages/03-interface.md) | Login, lista e detalhe (concluída) | AC-08 (e a UI de AC-05 a AC-07) |
| [005.4](./stages/04-pontos-de-entrada.md) | Links e inglês (concluída) | AC-01, AC-08 |
| [005.5](./stages/05-validacao.md) | Testes, capturas e revisão (concluída) | Todos |

Sequência: 005.1 → 005.2 → 005.3 → 005.4 → 005.5. A 005.1 e a 005.2 podem
correr em paralelo, porque não mexem nos mesmos arquivos.

## Fora do escopo

- Gateway e frete reais e e-mail transacional de produção (D-01 a D-03 do 003).
- E-mail automático a cada mudança de etapa, que pode virar o próximo plano.
- Prazo de produção definitivo (D-05).
- Cadastro com senha, edição de endereço ou cancelamento pelo cliente.
