// Handler do widget Scorpion Cosmic Hero no front e no preview do Elementor.
// Etapa 2: ciclo de vida (montar/desmontar por elemento). Os efeitos entram
// na etapa 3.
const WIDGET = 'scorpion-cosmic-hero';
const instances = new WeakMap();

function mount(element) {
  instances.get(element)?.();
  element.dataset.scorpionReady = 'true';
  instances.set(element, () => { delete element.dataset.scorpionReady; });
}

function init() {
  const { elementorFrontend } = window;
  if (!elementorFrontend?.hooks) return;
  elementorFrontend.hooks.addAction(`frontend/element_ready/${WIDGET}.default`, ($scope) => mount($scope[0]));
}

if (window.jQuery) {
  window.jQuery(window).on('elementor/frontend/init', init);
}
