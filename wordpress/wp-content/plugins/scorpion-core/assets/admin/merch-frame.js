// Enquadramento da foto do produto no card de merch da home (Merch_Frame).
// O preview repete o quadro 4:5 do card: arrastar move a foto, a roda do mouse
// muda o zoom e os controles mostram e gravam os valores.
(() => {
  const box = document.querySelector('[data-sc-frame]');
  if (!box) return;

  const frame = box.querySelector('.sc-frame-editor__frame');
  const image = frame.querySelector('img');
  const empty = box.querySelector('.sc-frame-editor__empty');
  const inputs = Object.fromEntries([...box.querySelectorAll('[data-sc-frame-input]')].map((input) => [input.dataset.scFrameInput, input]));
  const defaults = { x: 0, y: 0, zoom: 1 };

  const clamp = (key, value) => {
    const input = inputs[key];
    const step = Number(input.step);
    const rounded = Math.round(value / step) * step;
    return Math.min(Number(input.max), Math.max(Number(input.min), Number(rounded.toFixed(2))));
  };

  const render = () => {
    frame.style.setProperty('--sc-merch-x', `${inputs.x.value}%`);
    frame.style.setProperty('--sc-merch-y', `${inputs.y.value}%`);
    frame.style.setProperty('--sc-merch-zoom', inputs.zoom.value);
    for (const input of Object.values(inputs)) {
      const output = input.nextElementSibling;
      const value = Number(input.value);
      output.textContent = output.dataset.unit === '×' ? `${Math.round(value * 100)}%` : `${value > 0 ? '+' : ''}${value}%`;
    }
  };

  const set = (key, value) => {
    inputs[key].value = String(clamp(key, value));
  };

  for (const input of Object.values(inputs)) input.addEventListener('input', render);

  box.querySelector('[data-sc-frame-reset]').addEventListener('click', () => {
    for (const [key, value] of Object.entries(defaults)) set(key, value);
    render();
  });

  // Arrastar: o deslocamento em pixels vira % da largura/altura do quadro.
  let drag = null;
  frame.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    drag = { x: event.clientX, y: event.clientY, startX: Number(inputs.x.value), startY: Number(inputs.y.value) };
    frame.setPointerCapture(event.pointerId);
    frame.classList.add('is-dragging');
  });
  frame.addEventListener('pointermove', (event) => {
    if (!drag) return;
    const { width, height } = frame.getBoundingClientRect();
    set('x', drag.startX + ((event.clientX - drag.x) / width) * 100);
    set('y', drag.startY + ((event.clientY - drag.y) / height) * 100);
    render();
  });
  const stop = () => {
    drag = null;
    frame.classList.remove('is-dragging');
  };
  frame.addEventListener('pointerup', stop);
  frame.addEventListener('pointercancel', stop);

  frame.addEventListener(
    'wheel',
    (event) => {
      event.preventDefault();
      set('zoom', Number(inputs.zoom.value) * Math.exp(-event.deltaY * 0.0015));
      render();
    },
    { passive: false },
  );

  // Imagem do produto trocada na caixa "Imagem do produto": o preview acompanha.
  const thumbnail = document.getElementById('postimagediv');
  if (thumbnail) {
    const sync = () => {
      const current = thumbnail.querySelector('img');
      // A miniatura do painel é pequena; sem o sufixo de tamanho, o arquivo original.
      const src = current ? current.src.replace(/-\d+x\d+(?=\.\w+$)/, '') : '';
      empty.hidden = Boolean(src);
      frame.hidden = !src;
      if (src && image.src.replace(/-\d+x\d+(?=\.\w+$)/, '') !== src) {
        image.src = src;
        frame.style.setProperty('--sc-merch-fill', `url("${src}")`);
      }
    };
    new MutationObserver(sync).observe(thumbnail, { childList: true, subtree: true });
  }

  render();
})();
