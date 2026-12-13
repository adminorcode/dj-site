// Comportamentos das seções do site (direção D2), sem dependências:
// - fachada do YouTube: o player só carrega no clique, em youtube-nocookie;
// - lista de sets: troca o vídeo em destaque sem sair da página;
// - barra rápida do celular: aparece depois que o hero sai da tela.
// Tudo por delegação de eventos, para funcionar também no editor do Elementor.

const EMBED = 'https://www.youtube-nocookie.com/embed/';

function play(box, id, title) {
  const frame = document.createElement('iframe');
  frame.src = `${EMBED}${encodeURIComponent(id)}?autoplay=1&rel=0&playsinline=1`;
  frame.title = title || 'YouTube video';
  frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  frame.allowFullscreen = true;
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  box.replaceChildren(frame);
  box.dataset.scYt = id;
  box.dataset.scYtPlaying = 'true';
  frame.focus({ preventScroll: true });
}

function switchTo(link) {
  const root = link.closest('.sc-live');
  const box = root?.querySelector('[data-sc-yt]');
  if (!box) return false;
  const { scYtSwitch: id, title = '', views = '' } = link.dataset;
  // A descrição vem de um elemento oculto (e não de data-*) para sair traduzida em /en/.
  const meta = link.querySelector('[data-sc-meta]')?.textContent ?? '';
  const update = () => {
    root.querySelectorAll('[data-sc-yt-switch]').forEach((item) => item.setAttribute('aria-current', String(item === link)));
    const set = (selector, text) => {
      const node = root.querySelector(selector);
      if (node) node.textContent = text;
    };
    set('[data-sc-yt-caption]', title);
    set('[data-sc-yt-meta]', meta);
    const viewsNode = root.querySelector('[data-sc-yt-views]');
    if (viewsNode) {
      viewsNode.hidden = !views;
      const strong = viewsNode.querySelector('strong');
      if (strong) strong.textContent = views;
    }
    box.dataset.scYtTitle = title;
    play(box, id, title);
  };
  transition(root, update);
  if (box.getBoundingClientRect().top < 0) box.scrollIntoView({ behavior: 'smooth', block: 'center' });
  return true;
}

// Troca com View Transitions quando há suporte e a chave de movimento está
// ligada (plano 004). Os nomes valem só durante a troca, para não colidirem se
// houver dois widgets de Live sets na página.
function transition(root, update) {
  const featured = root.querySelector('.sc-live__featured');
  const caption = root.querySelector('.sc-live__caption');
  const animate = document.startViewTransition && document.documentElement.classList.contains('sc-motion')
    && root.closest('.sc-motion-on') && featured && caption;
  if (!animate) {
    update();
    return;
  }
  featured.style.viewTransitionName = 'sc-live-player';
  caption.style.viewTransitionName = 'sc-live-caption';
  const clear = () => {
    featured.style.viewTransitionName = '';
    caption.style.viewTransitionName = '';
  };
  try {
    document.startViewTransition(update).finished.finally(clear);
  } catch {
    clear();
    update();
  }
}

document.addEventListener('click', (event) => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const trigger = event.target.closest?.('[data-sc-yt-play], [data-sc-yt-switch]');
  if (!trigger) return;
  if (trigger.matches('[data-sc-yt-switch]')) {
    if (switchTo(trigger)) event.preventDefault();
    return;
  }
  const box = trigger.closest('[data-sc-yt]');
  if (!box) return;
  event.preventDefault();
  play(box, box.dataset.scYt, box.dataset.scYtTitle);
});

function initQuickBar() {
  const bar = document.querySelector('[data-sc-quickbar]');
  if (!bar || document.body.classList.contains('elementor-editor-active')) return;
  const hero = document.querySelector('.elementor-widget-scorpion-cosmic-hero');
  const contact = document.getElementById('contact');
  if (!('IntersectionObserver' in window) || !hero) return;
  const visible = new Map();
  const update = () => bar.classList.toggle('is-hidden', Boolean(visible.get(hero) || visible.get(contact)));
  const observer = new IntersectionObserver((records) => {
    records.forEach((record) => visible.set(record.target, record.isIntersecting));
    update();
  }, { threshold: 0.15 });
  observer.observe(hero);
  if (contact) observer.observe(contact);
  bar.classList.add('is-hidden');
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initQuickBar);
else initQuickBar();

// Chegada por link com âncora (/#live): o frontend.css do Elementor põe
// `scroll-behavior: smooth` no html, e o navegador rolava animado do topo até a
// seção depois da carga. Aqui a âncora vai direto; a rolagem suave fica só
// para os cliques nos links internos, depois que a página carregou.
function arriveAtAnchor() {
  let target = null;
  try {
    target = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
  } catch {
    return;
  }
  if (!target) return;
  const root = document.documentElement;
  root.classList.add('sc-arriving');
  const jump = () => {
    target.scrollIntoView({ block: 'start', behavior: 'instant' });
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('sc-arriving')));
  };
  if (document.readyState === 'complete') jump();
  else window.addEventListener('load', jump, { once: true });
}

arriveAtAnchor();
