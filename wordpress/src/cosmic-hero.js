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

// Momentos ao vivo: a nebulosa (heroMs) alterna com trechos do vídeo
// (sceneMs). O vídeo nunca salta: pausa na nebulosa e retoma de onde parou,
// percorre o arquivo inteiro e recomeça. Só carrega sem reduced motion, sem
// economia de dados e com o movimento do site ligado, e só PRELOAD_MS antes da
// primeira cena: até lá a banda fica para as imagens e fontes da página.
const FADE_MS = 500;
const PRELOAD_MS = 3000;

function scenes(hero) {
  const box = hero.querySelector('.heroScenes');
  const video = box?.querySelector('.heroScenesVideo');
  if (!box || !video) return () => {};
  const heroMs = Number(box.dataset.heroMs) || 6000;
  const sceneMs = Number(box.dataset.sceneMs) || 6000;
  const saveData = navigator.connection?.saveData === true;
  const motionOff = () => reducedMotion.matches || saveData || document.documentElement.dataset.scMotion === 'off';

  let timer = 0;
  let loadTimer = 0;
  let frame = 0;
  let tick = null;
  let loaded = false;
  let visible = true;
  let disposed = false;

  const show = (on) => { box.toggleAttribute('data-active', on); hero.toggleAttribute('data-scene', on); };
  const clear = () => { clearTimeout(timer); cancelAnimationFrame(frame); };

  const waitHero = (ms = heroMs - FADE_MS) => {
    clear();
    // Fora da tela ou com a aba oculta, segura a nebulosa e tenta de novo depois.
    timer = setTimeout(() => (visible && !document.hidden ? playScene() : waitHero(heroMs)), ms);
  };

  const load = () => {
    clearTimeout(loadTimer);
    if (loaded || disposed) return;
    loaded = true;
    video.src = window.matchMedia('(max-width: 759px)').matches ? box.dataset.srcMobile : box.dataset.src;
    video.preload = 'auto';
    video.load();
  };

  const playScene = () => {
    clear();
    load();
    let played = 0;
    let last = performance.now();
    let leaving = false;
    // Conta só o tempo em que o vídeo está de fato tocando (buffer não conta).
    // Com a aba oculta o loop para; ao voltar, a lacuna não entra na conta.
    tick = (now) => {
      if (disposed || document.hidden) return;
      if (now - last > 250) last = now;
      if (!video.paused && video.readyState >= 3) played += now - last;
      last = now;
      if (!leaving && played >= sceneMs - FADE_MS) { leaving = true; show(false); }
      if (played >= sceneMs) { video.pause(); waitHero(); return; }
      frame = requestAnimationFrame(tick);
    };
    show(true);
    video.play().then(() => { last = performance.now(); frame = requestAnimationFrame(tick); }, () => { show(false); waitHero(heroMs); });
  };

  const stop = () => { clear(); video.pause(); show(false); };
  const sync = () => {
    if (disposed) return;
    const off = motionOff();
    box.classList.toggle('isLive', !off);
    if (off) { stop(); return; }
    if (!loaded && !loadTimer) loadTimer = setTimeout(load, Math.max(0, heroMs - FADE_MS - PRELOAD_MS));
    if (!box.hasAttribute('data-active')) waitHero(heroMs);
  };

  const onVisibility = () => {
    if (document.hidden) { cancelAnimationFrame(frame); video.pause(); return; }
    if (!box.hasAttribute('data-active') || !tick) return;
    video.play().then(() => { cancelAnimationFrame(frame); frame = requestAnimationFrame(tick); }, () => {});
  };
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }) : null;

  if (document.readyState === 'complete') sync();
  else window.addEventListener('load', sync, { once: true });
  observer?.observe(box);
  document.addEventListener('visibilitychange', onVisibility);
  reducedMotion.addEventListener('change', sync);

  return () => {
    disposed = true;
    clearTimeout(loadTimer);
    stop();
    observer?.disconnect();
    window.removeEventListener('load', sync);
    document.removeEventListener('visibilitychange', onVisibility);
    reducedMotion.removeEventListener('change', sync);
    hero.removeAttribute('data-scene');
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
  const parts = [menu(hero), nebula(hero), offscreen(hero), scenes(hero)];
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
