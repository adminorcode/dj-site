// Handler do widget Scorpion Cosmic Hero no front e no preview do Elementor.
// Porte de StarField.tsx e CosmicEffects.tsx (plano 002). Cada elemento tem
// uma instância; remontar (o editor re-renderiza a cada edição) sempre libera
// a anterior, e instâncias de elementos removidos do DOM são descartadas.
const WIDGET = 'scorpion-cosmic-hero';
const instances = new Map();

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function starField(canvas) {
  const context = canvas.getContext('2d');
  if (!context) return () => {};
  let width = 0;
  let height = 0;
  let frame = 0;
  let last = 0;
  let stars = [];
  let onscreen = true;
  const pointer = { x: 0, y: 0 };

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1 : 1.5);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(window.innerWidth < 768 ? 70 : 220, Math.floor((width * height) / 6000));
    stars = Array.from({ length: count }, () => ({ x: Math.random() * width, y: Math.random() * height, depth: 0.3 + Math.random() * 0.7, phase: Math.random() * 6.28 }));
  };
  const draw = (time) => {
    if (document.hidden || reducedMotion.matches || !onscreen) return;
    if (!canvas.isConnected) { dispose(); return; }
    if (time - last > 40) {
      context.clearRect(0, 0, width, height);
      context.fillStyle = '#e8f4f8';
      for (const star of stars) {
        context.globalAlpha = 0.35 + (0.4 * (1 + Math.sin(time / 1200 + star.phase))) / 2;
        context.beginPath();
        context.arc(star.x + pointer.x * star.depth * 14, star.y + pointer.y * star.depth * 10, star.depth * 1.3, 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = 1;
      last = time;
    }
    frame = requestAnimationFrame(draw);
  };
  const update = () => {
    cancelAnimationFrame(frame);
    context.clearRect(0, 0, width, height);
    if (!reducedMotion.matches && !document.hidden && onscreen) frame = requestAnimationFrame(draw);
  };
  // Fora da tela não desenha: o loop parava só com a aba oculta.
  const observer = 'IntersectionObserver' in window
    ? new IntersectionObserver(([entry]) => { onscreen = entry.isIntersecting; update(); })
    : null;
  const move = (event) => { pointer.x = (event.clientX / window.innerWidth) * 2 - 1; pointer.y = (event.clientY / window.innerHeight) * 2 - 1; };

  resize();
  update();
  observer?.observe(canvas);
  window.addEventListener('resize', resize);
  window.addEventListener('mousemove', move, { passive: true });
  document.addEventListener('visibilitychange', update);
  reducedMotion.addEventListener('change', update);

  function dispose() {
    cancelAnimationFrame(frame);
    observer?.disconnect();
    window.removeEventListener('resize', resize);
    window.removeEventListener('mousemove', move);
    document.removeEventListener('visibilitychange', update);
    reducedMotion.removeEventListener('change', update);
  }
  return dispose;
}

// Nebulosa: carrega o módulo WebGL só quando o movimento é permitido.
// Sem WebGL ou em falha, o fundo .cosmicFallback continua visível.
function nebula(hero) {
  const mount = hero.querySelector('.cosmicEffects');
  const source = hero.dataset.webglSrc;
  if (!mount || !source) return () => {};
  let disposeNebula;
  let generation = 0;
  let disposed = false;

  const start = async () => {
    if (disposed || reducedMotion.matches || disposeNebula) return;
    const current = ++generation;
    try {
      const { createNebula } = await import(source);
      if (disposed || reducedMotion.matches || current !== generation || !mount.isConnected) return;
      disposeNebula = createNebula(mount);
    } catch {
      // WebGL indisponível ou módulo não carregou: mantém o fallback em CSS.
    }
  };
  const stop = () => { generation++; disposeNebula?.(); disposeNebula = undefined; };
  const change = () => { stop(); start(); };

  reducedMotion.addEventListener('change', change);
  start();
  return () => { disposed = true; stop(); reducedMotion.removeEventListener('change', change); };
}

// Menu recolhível no celular: aria-expanded, Esc devolve o foco ao botão,
// clicar num link fecha.
function menu(hero) {
  const nav = hero.querySelector('.cosmicNav');
  const toggle = nav?.querySelector('.navToggle');
  const links = nav?.querySelector('.cosmicNavLinks');
  if (!nav || !toggle || !links) return () => {};

  const set = (open) => {
    links.classList.toggle('isOpen', open);
    toggle.setAttribute('aria-expanded', String(open));
    // Rótulos vêm do PHP (gettext), no idioma da página.
    toggle.textContent = open ? toggle.dataset.labelClose || 'Close' : toggle.dataset.labelOpen || 'Menu';
  };
  const onToggle = () => set(toggle.getAttribute('aria-expanded') !== 'true');
  const onKey = (event) => { if (event.key === 'Escape' && links.classList.contains('isOpen')) { set(false); toggle.focus(); } };
  const onLink = (event) => { if (event.target.closest('a')) set(false); };

  nav.classList.add('isEnhanced');
  toggle.hidden = false;
  toggle.addEventListener('click', onToggle);
  nav.addEventListener('keydown', onKey);
  links.addEventListener('click', onLink);
  return () => {
    toggle.removeEventListener('click', onToggle);
    nav.removeEventListener('keydown', onKey);
    links.removeEventListener('click', onLink);
  };
}

// Pausa do letreiro: o botão só aparece sem reduced motion (com ele, o
// letreiro já fica parado). Os rótulos vêm do PHP, no idioma da página.
function ticker(hero) {
  const box = hero.querySelector('.cosmicTicker');
  const button = box?.querySelector('.tickerToggle');
  if (!box || !button) return () => {};
  const label = () => {
    const paused = box.classList.contains('isPaused');
    button.setAttribute('aria-pressed', String(paused));
    button.setAttribute('aria-label', (paused ? button.dataset.labelPlay : button.dataset.labelPause) || '');
  };
  const sync = () => { button.hidden = reducedMotion.matches; };
  const onClick = () => { box.classList.toggle('isPaused'); label(); };
  sync();
  label();
  button.addEventListener('click', onClick);
  reducedMotion.addEventListener('change', sync);
  return () => {
    button.removeEventListener('click', onClick);
    reducedMotion.removeEventListener('change', sync);
  };
}

// Hero fora da tela: a classe isOffscreen pausa as animações infinitas em
// CSS (onda do botão e letreiro), que recalculavam estilo a cada quadro
// durante a rolagem do resto da página.
function offscreen(hero) {
  if (!('IntersectionObserver' in window)) return () => {};
  const observer = new IntersectionObserver(([entry]) => hero.classList.toggle('isOffscreen', !entry.isIntersecting));
  observer.observe(hero);
  return () => { observer.disconnect(); hero.classList.remove('isOffscreen'); };
}

function sweep() {
  for (const [element, dispose] of instances) {
    if (!element.isConnected) { dispose(); instances.delete(element); }
  }
}

function mount(element) {
  sweep();
  instances.get(element)?.();
  const hero = element.querySelector('.cosmicHero');
  if (!hero) { instances.delete(element); return; }
  const parts = [menu(hero), nebula(hero), ticker(hero), offscreen(hero)];
  const canvas = hero.querySelector('.starCanvas');
  if (canvas) parts.push(starField(canvas));
  element.dataset.scorpionReady = 'true';
  instances.set(element, () => { parts.forEach((dispose) => dispose()); delete element.dataset.scorpionReady; });
}

// Usado pelos testes para conferir que não há instâncias acumuladas.
window.scorpionCosmicHero = { live: () => { sweep(); return instances.size; } };

function init() {
  const { elementorFrontend } = window;
  if (!elementorFrontend?.hooks) return;
  elementorFrontend.hooks.addAction(`frontend/element_ready/${WIDGET}.default`, ($scope) => mount($scope[0]));
}

if (window.jQuery) {
  window.jQuery(window).on('elementor/frontend/init', init);
}
