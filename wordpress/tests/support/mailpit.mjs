// Caixa do Mailpit (serviço `mailpit` do compose) pela API HTTP, para as specs
// do plano 005 lerem o link de acesso enviado pela área do cliente.

const base = process.env.SCORPION_MAILPIT_URL ?? 'http://localhost:8025';

async function api(path, init) {
  const response = await fetch(`${base}/api/v1/${path}`, init);
  if (!response.ok) throw new Error(`Mailpit ${path} → ${response.status}`);
  return response.json();
}

/** Assunto do e-mail do link de acesso (pt-BR e inglês). */
export const ACCESS_SUBJECT = /Seu acesso aos pedidos|Your access to your orders/;

/**
 * Mensagens enviadas para o endereço, da mais nova para a mais antiga. Por
 * padrão só as do link de acesso: o WooCommerce também manda e-mail do pedido.
 */
export async function messagesTo(address, subject = ACCESS_SUBJECT) {
  const result = await api(`search?query=${encodeURIComponent(`to:"${address}"`)}&limit=50`);
  return (result.messages ?? []).filter((message) => !subject || subject.test(message.Subject));
}

/** Apaga as mensagens do endereço (caixa fixa reutilizada entre rodadas). */
export async function clearMessages(address) {
  const response = await fetch(`${base}/api/v1/search?query=${encodeURIComponent(`to:"${address}"`)}`, { method: 'DELETE' });
  if (!response.ok) throw new Error(`Mailpit DELETE → ${response.status}`);
}

/** Espera chegar a n-ésima mensagem para o endereço e devolve a mais nova, completa. */
export async function waitForMessage(address, { count = 1, timeout = 15_000, subject = ACCESS_SUBJECT } = {}) {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    const messages = await messagesTo(address, subject);
    if (messages.length >= count) return api(`message/${messages[0].ID}`);
    await new Promise((resolve) => setTimeout(resolve, 300));
  }
  throw new Error(`Nenhum e-mail (${count}) para ${address} em ${timeout} ms`);
}

/** Link de acesso da área do cliente dentro do e-mail. */
export function accessLink(message) {
  const match = (message.HTML ?? message.Text ?? '').match(/https?:\/\/[^"'\s<]+[?&]acesso=[a-f0-9]{64}/);
  if (!match) throw new Error('E-mail sem link de acesso');
  return match[0].replace(/&amp;/g, '&');
}
