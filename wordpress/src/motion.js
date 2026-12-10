// Movimento das seções D2 (plano 004). Liga a chave global `html.sc-motion`
// só quando há JavaScript, sem reduced motion, fora do editor do Elementor e
// com IntersectionObserver; sem ela, motion.css não esconde nem move nada.
// Entradas: cada [data-sc-reveal] ganha `.is-in` uma vez, ao entrar na tela.
// Sem listener de scroll: o parallax fica no CSS (scroll-driven animations).

const root = document.documentElement;
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
const REVEAL = '[data-sc-reveal]';
// Widgets com a opção "Movimento" desligada perdem a classe sc-motion-on.
const STILL = '.elementor-widget:not(.sc-motion-on) [data-sc-reveal]';

// Seções com linha lateral: fundo preto ou papel (linha no fundo) ou seções
// de foto que desenham a própria .sc-rail (Live sets, booking).
const SECTIONS = '.e-con.sc-sec:not(.sc-still)';
const STARS = '.e-con.sc-sec.sc-black.sc-stars:not(.sc-still):not(.sc-fade-to-paper):not(.sc-fade-to-black)';
const scrollDriven = window.CSS?.supports?.('animation-timeline: view()') ?? false;

let observer = null;
// Até pouco depois da carga, quem aparece (âncora, rolagem restaurada na
// recarga, que o navegador refaz no load) entra sem transição: nada anima
// sozinho na chegada.
// No mesmo momento liga o content-visibility das seções (sc-lazy, em
// site.css): antes disso a âncora seria posicionada com alturas estimadas.
let settled = false;
const settle = () => setTimeout(() => { settled = true; document.documentElement.classList.add('sc-lazy'); }, 500);
if (document.readyState === 'complete') settle();
else window.addEventListener('load', settle, { once: true });

// Camadas decorativas, só onde há scroll-driven animations: sem suporte, a
// página fica com a linha lateral de sempre. Idempotente.
function decorate() {
  if (!scrollDriven) return;
  document.querySelectorAll(SECTIONS).forEach((section) => {
    const hasRail = section.matches('.sc-black, .sc-paper') || section.querySelector('.sc-rail');
    if (!hasRail || section.querySelector(':scope > .sc-signal-line')) return;
    const signal = document.createElement('span');
    signal.className = 'sc-signal-line';
    signal.setAttribute('aria-hidden', 'true');
    section.append(signal);
  });
  // Estrelas em duas camadas, que andam em velocidades diferentes. As seções
  // de transição ficam de fora: o degradê delas já cobre as estrelas do fundo.
  document.querySelectorAll(STARS).forEach((section) => {
    if (section.querySelector(':scope > .sc-starfield')) return;
    const field = document.createElement('div');
    field.className = 'sc-starfield';
    field.setAttribute('aria-hidden', 'true');
    field.innerHTML = '<i class="sc-starfield__far"></i><i class="sc-starfield__near"></i>';
    section.prepend(field);
    section.classList.add('sc-starry');
  });
}

function allowed() {
  return root.dataset.scMotion !== 'off'
    && !reduce.matches
    && !document.body.classList.contains('elementor-editor-active')
    && !window.elementorFrontend?.isEditMode?.()
    && 'IntersectionObserver' in window;
}

function show(element) {
  element.classList.add('is-in');
}

function showNow(element) {
  element.classList.add('sc-instant');
  show(element);
  requestAnimationFrame(() => requestAnimationFrame(() => element.classList.remove('sc-instant')));
}

function inView(element) {
  const box = element.getBoundingClientRect();
  return box.bottom > 0 && box.top < window.innerHeight && box.right > 0 && box.left < window.innerWidth;
}

function start() {
  if (observer || !allowed()) return;
  decorate();
  const pending = [];
  const target = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
  document.querySelectorAll(REVEAL).forEach((element) => {
    // Primeira dobra, âncora (/#live) e widgets parados entram sem animar.
    if (element.classList.contains('is-in') || element.matches(STILL) || inView(element) || target?.contains(element)) show(element);
    else pending.push(element);
  });
  observer = new IntersectionObserver((records) => {
    records.forEach((record) => {
      if (!record.isIntersecting) return;
      // Num carrossel horizontal (produtos no celular), os cartões fora da
      // tela na horizontal nunca cruzam a viewport: entram junto com o grupo.
      const parent = record.target.parentElement;
      const group = parent && parent.scrollWidth > parent.clientWidth + 1
        ? [...parent.children].filter((child) => child.matches(REVEAL))
        : [record.target];
      group.forEach((element) => {
        (settled ? show : showNow)(element);
        observer.unobserve(element);
      });
    });
  }, { threshold: 0.2, rootMargin: '0px 0px -10% 0px' });
  pending.forEach((element) => observer.observe(element));
  // A classe vem por último: se algo acima falhar, nada fica escondido.
  root.classList.add('sc-motion');
}

function stop() {
  root.classList.remove('sc-motion');
  document.querySelectorAll(REVEAL).forEach(show);
  observer?.disconnect();
  observer = null;
}

reduce.addEventListener?.('change', () => (reduce.matches ? stop() : start()));

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
else start();
