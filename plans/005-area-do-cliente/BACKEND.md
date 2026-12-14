# Backend — Área do cliente

Tudo no plugin `wordpress/wp-content/plugins/scorpion-core`, no padrão de
`includes/class-shop.php`: uma classe `final` com `boot()`, carregada e
iniciada em `includes/class-plugin.php`. Nenhum plugin de terceiros novo.

## Contratos e comportamento

### `includes/class-order-tracking.php` — `Order_Tracking`

**Status novos.** `wc-sc-production` ("Em produção") e `wc-sc-shipped`
("Enviado"):

- registrados com `register_post_status` (`show_in_admin_status_list`);
- incluídos no filtro `wc_order_statuses`, logo depois de `wc-processing`;
- tratados como pagos pelo filtro `woocommerce_order_is_paid_statuses`;
- compatíveis com HPOS e com a tabela legada.

**Mapa status → etapa:**

| Status WooCommerce | Etapa (`step`) |
|---|---|
| `pending`, `on-hold` | `received` — Pedido recebido |
| `processing` | `paid` — Pagamento confirmado |
| `sc-production` | `production` — Em produção |
| `sc-shipped` | `shipped` — Enviado |
| `completed` | `delivered` — Entregue |
| `cancelled`, `refunded`, `failed` | `null` + `issue` com o status |

**Data das etapas.**

- `woocommerce_order_status_changed` grava `_sc_step_{step}_at` (timestamp)
  só na primeira vez que o pedido entra na etapa.
- `received` usa `date_created` e `paid` usa `date_paid` quando a meta não
  existe, o que cobre os pedidos antigos.
- Uma etapa pulada, por exemplo `processing` → `completed`, aparece concluída
  sem data.

**Peça pronta.**

- `woocommerce_after_order_itemmeta` mostra a caixa "Peça pronta" em cada item
  de produto, só no admin.
- `woocommerce_saved_order_items` salva `_sc_ready` (`yes`/apagado) e
  `_sc_ready_at`. O nonce é o do próprio formulário de itens do WooCommerce.
- O prefixo `_` mantém a meta fora dos e-mails e da tela de obrigado.

**Metabox "Acompanhamento".** Fica em `add_meta_boxes`, para o
`shop_order` legado e a tela HPOS `wc_get_page_screen_id( 'shop-order' )`.
Campos:

| Campo | Meta | Regra |
|---|---|---|
| Código de rastreio | `_sc_tracking_code` | `sanitize_text_field`, maiúsculas |
| URL de rastreio | `_sc_tracking_url` | `esc_url_raw`; vazio usa a página de rastreio dos Correios (o cliente cola o código, que tem botão copiar) |
| Previsão manual | `_sc_eta` | `Y-m-d` validado; vazio volta ao cálculo |

O salvamento passa por `woocommerce_process_shop_order_meta`, com nonce próprio
e `current_user_can( 'edit_shop_orders' )`.

**Configuração.** Filtro `woocommerce_get_settings_products`, seção "Área do
cliente":

- `scorpion_production_days` (inteiro ≥ 0, padrão 15);
- `scorpion_shipping_days` (inteiro ≥ 0, padrão 7).

São dias corridos. Os valores são provisórios até a D-05.

**`Order_Tracking::view( WC_Order $order ): array`.** Função sem efeitos
colaterais, a única fonte da UI:

```php
[
  'number'   => '123',
  'created'  => DateTimeImmutable,
  'status'   => 'sc-production',
  'step'     => 'production',              // null quando há issue
  'issue'    => null,                      // 'cancelled' | 'refunded' | 'failed'
  'steps'    => [ [ 'id' => 'received', 'label' => …, 'done' => true, 'current' => false, 'at' => ?DateTimeImmutable ], … ],
  'eta'      => [ 'date' => ?DateTimeImmutable, 'source' => 'manual'|'auto'|'delivered'|'pending' ],
  'tracking' => [ 'code' => ?string, 'url' => ?string ],  // só a partir de shipped
  'items'    => [ [ 'name', 'meta' => [ 'Tamanho' => 'M', … ], 'qty', 'image', 'ready' => bool ], … ],
  'progress' => [ 'ready' => 2, 'total' => 3 ],           // soma de quantidades
  'totals'   => [ 'subtotal', 'shipping', 'total', 'payment' ],
  'address'  => string,                                   // endereço de entrega formatado
]
```

**Regra da previsão:**

1. `delivered` → data da etapa → `delivered` (a data real substitui qualquer
   previsão).
2. `_sc_eta` preenchida → `manual`.
3. Pago (`date_paid`) → `date_paid` + produção + envio → `auto`.
4. Antes disso → `pending`, sem data.

### `includes/class-customer-area.php` — `Customer_Area`

**Página.** O shortcode `[scorpion_orders]` renderiza o login, a lista
(`?pedido` ausente) ou o detalhe (`?pedido={id}`). O seed cria a página
`meus-pedidos` com o shortcode.

**Pedido de link.** O POST vai para `admin-post.php?action=scorpion_orders_link`
(`nopriv` e `priv`) e passa por estes passos, nesta ordem:

1. Nonce `scorpion_orders_link` e honeypot vazio (campo `website`). Se
   falhar, a resposta é a mesma de sucesso.
2. E-mail com `sanitize_email` + `is_email`. Se for inválido, erro de
   formulário (não revela pedidos).
3. Limite, numa janela de 15 min que começa na primeira tentativa:
   - por e-mail (`sc_orders_rl_e_{md5(email)}`): 3 pedidos;
   - por IP (`sc_orders_rl_ip_{md5(ip)}`): 20 pedidos, só para IP público.
     O IP vem de `REMOTE_ADDR`, sem confiar em cabeçalhos de proxy. Decidido
     na execução: operadoras de celular põem muita gente atrás do mesmo IP, e
     atrás de um proxy reverso (ou na rede do Docker) todo visitante chega
     com o mesmo IP privado, então 3 por IP bloquearia clientes legítimos.

   Se estourar, redirect com `?enviado=limite`.
4. Há pedidos com esse `billing_email`? A busca é
   `wc_get_orders( [ 'billing_email' => $email, 'limit' => 1, 'return' => 'ids', 'status' => … ] )`,
   com todos os status menos `wc-checkout-draft`, que `wc_get_order_statuses()`
   também lista. Se houver, gera o token e
   envia o e-mail.
5. Sempre `wp_safe_redirect( …?enviado=1 )`, com a mesma mensagem nos dois
   casos.

**Token.**

- `bin2hex( random_bytes( 32 ) )`.
- Guarda `set_transient( 'sc_login_' . hash( 'sha256', $token ), strtolower( $email ), 15 * MINUTE_IN_SECONDS )`.
- O link é `/meus-pedidos/?acesso={token}` no idioma da página onde o pedido
  foi feito (`I18n::current()`).

**E-mail.**

- Sai por `WC()->mailer()->wrap_message()` + `->send()`, com o layout dos
  e-mails da loja.
- Assunto: "Seu acesso aos pedidos — Scorpion".
- Corpo: o botão do link, o aviso de validade de 15 minutos e "se não foi
  você, ignore".

**Troca do token pela sessão.** Em `template_redirect`, na página
`meus-pedidos` com `?acesso`:

1. Busca o transient pelo hash e o apaga logo em seguida (uso único).
2. Se ele existir, grava o cookie de sessão e faz redirect para a página sem
   a query.
3. Se não existir, faz redirect para `?erro=link`.

**Sessão (cookie `sc_customer`).**

- Valor: `base64url( email ) . '|' . expira . '|' . hash_hmac( 'sha256', email|expira, wp_salt( 'auth' ) )`.
- Validação com `hash_equals` e expiração de 7 dias.
- Atributos: `httponly`, `samesite=Lax`, `secure => is_ssl() || 'local' !== wp_get_environment_type()`,
  `path` = `COOKIEPATH`.
- "Sair": POST para `admin-post.php?action=scorpion_orders_logout` com nonce.
  Apaga o cookie e faz redirect para o login.

**Consultas.**

- Lista: `wc_get_orders( [ 'billing_email' => $email, 'orderby' => 'date', 'order' => 'DESC', 'limit' => 50 ] )`,
  com os mesmos status do passo 4.
- Detalhe: `wc_get_order( $id )` e `strtolower( $order->get_billing_email() ) === $email`.
  Se não bater, faz redirect para a lista sem detalhar o motivo.

**Cache.** Na página, `nocache_headers()` e `define( 'DONOTCACHEPAGE', true )`,
num `template_redirect` com prioridade baixa.

**Pontos de entrada no servidor.**

- `woocommerce_thankyou`: bloco "Acompanhe seu pedido".
- `woocommerce_email_after_order_table`: link, só em e-mails ao cliente
  (`! $sent_to_admin`, texto e HTML).
- `Shop::is_shop_page()` passa a incluir `is_page( 'meus-pedidos' )`.
- `Shop::topbar()` ganha o link "Meus pedidos".

### E-mail no ambiente local

- Serviço `mailpit` (`axllent/mailpit`, versão fixada) no `wordpress/compose.yaml`,
  na rede `internal`.
- UI publicada só em `127.0.0.1:8025`.
- Em `class-customer-area.php`, `phpmailer_init` só quando
  `'local' === wp_get_environment_type()` e a variável `SCORPION_SMTP_HOST`
  existe: SMTP em `mailpit:1025`, sem autenticação.
- O `.env.example` documenta a variável.
- O container `node` dos testes alcança `http://mailpit:8025/api/v1/`.

## Persistência e segurança

- Sem tabelas novas. O que é gravado:
  - metas de pedido: `_sc_step_*_at`, `_sc_tracking_code`,
    `_sc_tracking_url`, `_sc_eta`;
  - meta de item: `_sc_ready`, `_sc_ready_at`;
  - opções: `scorpion_production_days`, `scorpion_shipping_days`;
  - transients do token e do limite.
- O token puro nunca é gravado; o banco guarda só o hash.
- Uso único, com expiração de 15 minutos.
- O token sai da URL logo depois do uso, por redirect, para não ficar no
  histórico nem passar em `Referer`.
- A resposta do pedido de link é a mesma para quem tem e quem não tem pedido.
  Não há enumeração de clientes.
- O cookie é assinado por HMAC com o salt do WordPress. Trocar os salts
  invalida todas as sessões.
- O dono do pedido é conferido em toda renderização do detalhe; o id na URL
  não basta.
- O formulário do admin exige `edit_shop_orders` e um nonce.
- Toda saída passa por `esc_html`, `esc_attr` e `esc_url`.

## Testes e critérios

- AC-02 a AC-07 e AC-09 em `wordpress/tests/customer-area.spec.mjs`
  (ver [PLAYWRIGHT.md](./PLAYWRIGHT.md)).
- Os pedidos e status de teste são criados pelo container `cli` com `wp eval`.
- Para o token expirado, o transient é apagado ou tem a validade alterada pelo
  `cli`.
- Verificação pelo `wp eval-file` depois do rebuild:
  - os status registrados;
  - as opções com os valores padrão;
  - a página `meus-pedidos` publicada com o shortcode.
