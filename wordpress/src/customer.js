// Área do cliente (/meus-pedidos/, plano 005): melhorias progressivas. Sem este
// script tudo funciona; com ele, o botão mostra "Enviando…", o reenviar espera
// 60 s depois de um envio e o código de rastreio ganha o botão "Copiar".

function sending(form) {
  const button = form.querySelector('button[type="submit"]');
  if (!button) return;
  const label = button.textContent;
  // Voltar pelo histórico (cache do navegador) não deixa o botão preso em "Enviando…".
  window.addEventListener('pageshow', (event) => {
    if (event.persisted && !button.dataset.scResend) {
      button.disabled = false;
      button.textContent = label;
    }
  });
  form.addEventListener('submit', () => {
    if (!form.checkValidity()) return;
    // Desabilita depois de o envio começar, senão o navegador não manda o formulário.
    setTimeout(() => {
      button.disabled = true;
      button.textContent = form.dataset.scSending || button.textContent;
    });
  });
}

function resendTimer(button) {
  const label = button.textContent;
  let left = Number(button.dataset.scResend) || 0;
  if (left <= 0) return;
  button.disabled = true;
  const tick = () => {
    if (left <= 0) {
      button.disabled = false;
      button.textContent = label;
      return;
    }
    button.textContent = `${label} (${left}s)`;
    left -= 1;
    setTimeout(tick, 1000);
  };
  tick();
}

function copyButton(button) {
  if (!navigator.clipboard) return;
  button.hidden = false;
  const label = button.textContent;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(button.dataset.scCopy || '');
      button.textContent = button.dataset.scCopied || label;
      setTimeout(() => { button.textContent = label; }, 2000);
    } catch {
      button.hidden = true;
    }
  });
}

document.querySelectorAll('.sc-orders-form').forEach(sending);
document.querySelectorAll('[data-sc-resend]').forEach(resendTimer);
document.querySelectorAll('[data-sc-copy]').forEach(copyButton);
