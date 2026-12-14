import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { clearMessages, waitForMessage } from './support/mailpit.mjs';

// Etapa 5 do plano 003 (AC-08): catálogo das peças oficiais, compra como
// visitante com tamanho, estampa, frete fixo e pagamento de teste, e o pedido
// conferido no admin. Catálogo em seed/shop/products.json.

const catalog = JSON.parse(await readFile(new URL('../seed/shop/products.json', import.meta.url), 'utf8'));

const noHorizontalScroll = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);

test('loja lista o catálogo a R$ 80 com categorias por gênero e tipo', async ({ page }) => {
  await page.goto('/loja/');
  await expect(page.locator('.sc-shop-bar')).toBeVisible();
  await expect(page.locator('ul.products li.product')).toHaveCount(catalog.products.length);
  for (const price of await page.locator('ul.products li.product .price').allInnerTexts()) {
    expect(price.replace(/\s/g, ' ')).toContain('R$ 80,00');
  }
  const cats = page.locator('.sc-shop-cats').first();
  for (const name of ['Tudo', 'Unissex', 'Masculina', 'Feminina', 'Bandeiras', 'Bags']) {
    await expect(cats.getByRole('link', { name, exact: true })).toBeVisible();
  }
  expect(await noHorizontalScroll(page)).toBe(true);

  await cats.getByRole('link', { name: 'Feminina', exact: true }).click();
  await expect(page.locator('h1')).toHaveText(/Feminina/i);
  const sub = page.locator('.sc-shop-cats--sub');
  for (const name of ['Cropped', 'Cropped Regata', 'Cropped Alcinha']) {
    await expect(sub.getByRole('link', { name, exact: true })).toBeVisible();
  }
  await expect(page.locator('ul.products li.product')).toHaveCount(6);
  await page.screenshot({ path: `.local/evidence/003-shop-feminina-${test.info().project.name}.png`, fullPage: true });
});

test('compra como visitante chega ao admin com tamanho, estampa e frete', async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto('/produto/cropped-regata-preto-scorpion/');
  // A galeria (flexslider) só troca de foto depois de iniciada, no load da página.
  await expect(page.locator('.flex-control-thumbs img')).toHaveCount(3);
  await page.locator('#pa_tamanho').selectOption('m');
  // Duas escolhas no mesmo instante (<100 ms) disputam a animação da galeria no
  // WooCommerce e a foto não troca; uma pessoa nunca escolhe tão rápido.
  await page.waitForTimeout(300);
  await page.locator('#pa_estampa').selectOption('claro');
  await expect(page.locator('.sku')).toHaveText('SCP-CROP-REG-PRETO-M-CLARO');
  await expect(page.locator('.flex-active-slide img:not(.zoomImg)')).toHaveAttribute('src', /costas-claro/);
  // O WooCommerce libera o botão 300 ms depois de achar a variação.
  const addToCart = page.locator('.single_add_to_cart_button');
  await expect(addToCart).not.toHaveClass(/disabled/);
  await addToCart.click();
  await expect(page.locator('.woocommerce-message')).toContainText('Cropped Regata Preto Scorpion');
  await expect(page.locator('.sc-shop-cart__count')).toHaveText('1');
  expect(await noHorizontalScroll(page)).toBe(true);

  await page.goto('/finalizar-compra/');
  await expect(page.locator('#shipping-country')).toHaveValue('BR');
  await page.locator('#email').fill('pedido-teste@example.com');
  await page.locator('#shipping-first_name').fill('Teste');
  await page.locator('#shipping-last_name').fill('Scorpion');
  await page.locator('#shipping-postcode').fill('01310-100');
  await page.locator('#shipping-address_1').fill('Avenida Paulista, 1000');
  await page.locator('#shipping-city').fill('São Paulo');
  await page.locator('#shipping-state').selectOption('SP');
  await expect(page.getByText('Frete fixo').first()).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText('Pagamento de teste').first()).toBeVisible();
  const total = page.locator('.wc-block-components-totals-footer-item .wc-block-components-totals-item__value');
  await expect(total).toHaveText(/R\$\s100,00/, { timeout: 15_000 });
  await page.screenshot({ path: `.local/evidence/003-shop-checkout-${test.info().project.name}.png`, fullPage: true });
  // O checkout grava o endereço com atraso (lotes em /wc/store/v1/batch); um
  // clique enquanto isso acontece é ignorado pelo bloco, então o clique repete
  // até a página do pedido abrir.
  // Caixa limpa: o endereço é fixo e o Mailpit guarda as compras anteriores.
  await clearMessages('pedido-teste@example.com');
  const placeOrder = page.locator('.wc-block-components-checkout-place-order-button');
  await expect(async () => {
    await placeOrder.click();
    await page.waitForURL(/order-received\/(\d+)/, { timeout: 8_000 });
  }).toPass({ timeout: 45_000 });
  const orderId = page.url().match(/order-received\/(\d+)/)[1];
  await expect(page.locator('.woocommerce-order, .wc-block-order-confirmation-status').first()).toBeVisible();
  await expect(page.getByText('Escorpião claro').first()).toBeVisible();

  // Plano 005 (AC-01): a página de obrigado e o e-mail do pedido levam à área do cliente.
  const entry = page.locator('[data-sc-entry="thankyou"]');
  await expect(entry).toContainText('Acompanhe seu pedido');
  await expect(entry.getByRole('link', { name: 'Meus pedidos' })).toHaveAttribute('href', /\/meus-pedidos\/$/);
  await page.screenshot({ path: `.local/evidence/005-obrigado-${test.info().project.name}.png`, fullPage: true });
  const mail = await waitForMessage('pedido-teste@example.com', { subject: /^(?!Seu acesso).*pedido/i });
  expect(mail.HTML).toContain('/meus-pedidos/');
  expect(mail.HTML).toContain('Acompanhe seu pedido');

  await page.goto('/wp-login.php');
  await page.locator('#user_login').fill(process.env.WORDPRESS_ADMIN_USER ?? 'admin');
  await page.locator('#user_pass').fill(process.env.WORDPRESS_ADMIN_PASSWORD ?? 'password');
  await page.locator('#wp-submit').click();
  await page.waitForURL(/wp-admin/);
  await page.goto(`/wp-admin/admin.php?page=wc-orders&action=edit&id=${orderId}`);
  const items = page.locator('#order_line_items');
  await expect(items).toContainText('Cropped Regata Preto Scorpion');
  await expect(items).toContainText('SCP-CROP-REG-PRETO-M-CLARO');
  await expect(items.locator('.display_meta')).toContainText(/Tamanho:\s*M/);
  await expect(items.locator('.display_meta')).toContainText(/Estampa:\s*Escorpião claro/);
  await expect(page.locator('#order_shipping_line_items')).toContainText('Frete fixo');
  await expect(page.locator('#order_shipping_line_items')).toContainText(/R\$\s20,00/);
  await expect(page.locator('.wc-order-totals').first()).toContainText(/R\$\s100,00/);
});

test('/en/loja/ mostra o catálogo em inglês', async ({ page }) => {
  await page.goto('/en/loja/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');
  const names = (await page.locator('ul.products .woocommerce-loop-product__title').allTextContents()).map((name) => name.trim());
  expect(names.sort()).toEqual(catalog.products.map((product) => product.en.name).sort());
  for (const name of ['All', 'Unisex', 'Men', 'Women', 'Flags', 'Bags']) {
    await expect(page.locator('.sc-shop-cats').first().getByRole('link', { name, exact: true })).toBeVisible();
  }
  await expect(page.locator('.sc-shop-bar')).toContainText('Cart');

  await page.locator('ul.products li.product a').filter({ hasText: 'Scorpion Black Cropped Tank' }).first().click();
  await expect(page.locator('.product_title')).toHaveText('Scorpion Black Cropped Tank');
  await expect(page.locator('.woocommerce-breadcrumb')).toHaveText(/Home \/ Women \/ Cropped tank \/ Scorpion Black Cropped Tank/i);
  await expect(page.locator('label[for="pa_tamanho"]')).toHaveText('Size');
  await expect(page.locator('#pa_tamanho option:not([value=""])')).toHaveText(['S', 'M', 'L', 'XL']);
  await expect(page.locator('label[for="pa_estampa"]')).toHaveText('Print');
  await expect(page.locator('#pa_estampa option')).toContainText(['Dark scorpion', 'Light scorpion']);
});
