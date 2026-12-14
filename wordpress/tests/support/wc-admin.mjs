// Ajudantes de admin para as specs do plano 005: login e a API REST do
// WooCommerce com autenticação por cookie (nonce de admin-ajax.php?action=rest-nonce).

export async function loginAdmin(page) {
  await page.goto('/wp-login.php');
  await page.locator('#user_login').fill(process.env.WORDPRESS_ADMIN_USER ?? 'admin');
  await page.locator('#user_pass').fill(process.env.WORDPRESS_ADMIN_PASSWORD ?? 'password');
  await page.locator('#wp-submit').click();
  await page.waitForURL(/wp-admin/);
}

/** Chamada à REST do WooCommerce como o admin logado na página. */
export async function wcApi(page, method, path, body) {
  const { status, data } = await page.evaluate(
    async ({ method, path, body }) => {
      const nonce = await (await fetch('/wp-admin/admin-ajax.php?action=rest-nonce', { credentials: 'same-origin' })).text();
      const response = await fetch(`/wp-json/wc/v3/${path}`, {
        method,
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': nonce },
        body: body ? JSON.stringify(body) : undefined,
      });
      return { status: response.status, data: await response.json() };
    },
    { method, path, body },
  );
  if (status >= 400) throw new Error(`${method} ${path} → ${status}: ${JSON.stringify(data)}`);
  return data;
}

/** Pedido de teste com uma variação (qtd. 2) e um produto simples. */
export async function createOrder(page, { email, status = 'processing', paid = true } = {}) {
  const [variable] = await wcApi(page, 'GET', 'products?type=variable&per_page=1');
  const [variation] = await wcApi(page, 'GET', `products/${variable.id}/variations?per_page=1`);
  const [simple] = await wcApi(page, 'GET', 'products?type=simple&per_page=1');
  return wcApi(page, 'POST', 'orders', {
    status,
    set_paid: paid,
    billing: { first_name: 'Teste', last_name: '005', email, country: 'BR' },
    shipping: { first_name: 'Teste', last_name: '005', address_1: 'Rua A, 1', city: 'São Paulo', state: 'SP', postcode: '01000-000', country: 'BR' },
    line_items: [
      { product_id: variable.id, variation_id: variation.id, quantity: 2 },
      { product_id: simple.id, quantity: 1 },
    ],
  });
}

/** Roda fn com uma página logada como admin num contexto próprio (sem misturar cookies do cliente). */
export async function asAdmin(browser, fn) {
  const context = await browser.newContext();
  const page = await context.newPage();
  try {
    await loginAdmin(page);
    return await fn(page);
  } finally {
    await context.close();
  }
}
