// Nada de rede do YouTube nos testes: miniaturas e player respondem vazio.
export async function offlineYouTube(page) {
  await page.route(/(ytimg|youtube(-nocookie)?)\.com/, (route) => route.fulfill({ status: 204, body: '' }));
}

// Requisições e erros da página. Erros do YouTube (rede bloqueada) não contam.
export function watch(page) {
  const requests = [];
  const errors = [];
  page.on('request', (request) => requests.push(request.url()));
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error' && !/i\.ytimg\.com|youtube/.test(message.text())) errors.push(message.text());
  });
  return { requests, errors };
}
