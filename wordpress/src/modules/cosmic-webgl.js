// Nebulosa WebGL do hero (porte de app/components/cosmic/CosmicEffects.tsx).
// Módulo ESM carregado sob demanda por src/cosmic-hero.js via import().
import { Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Vector2, WebGLRenderer } from 'three';
import { FRAG, VERT } from '../lib/shaders.js';

const small = () => window.innerWidth < 768;
const fragment = () => (small() ? FRAG.replace('i < 5', 'i < 3') : FRAG);
const pixelRatio = () => Math.min(window.devicePixelRatio || 1, small() ? 0.75 : 1.5);

/**
 * Monta a nebulosa dentro de `mount`. Devolve `dispose()`, que libera
 * renderer, contexto WebGL, RAF e listeners.
 */
export function createNebula(mount) {
  const renderer = new WebGLRenderer({ antialias: false, powerPreference: 'low-power' });
  renderer.setPixelRatio(pixelRatio());
  mount.appendChild(renderer.domElement);

  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const uniforms = { uTime: { value: 0 }, uResolution: { value: new Vector2() }, uMouse: { value: new Vector2() } };
  const geometry = new PlaneGeometry(2, 2);
  const material = new ShaderMaterial({ vertexShader: VERT, fragmentShader: fragment(), uniforms });
  scene.add(new Mesh(geometry, material));

  let frame = 0;
  let last = 0;
  let lost = false;
  let disposed = false;

  const resize = () => {
    const next = fragment();
    if (material.fragmentShader !== next) { material.fragmentShader = next; material.needsUpdate = true; }
    renderer.setPixelRatio(pixelRatio());
    renderer.setSize(mount.clientWidth, mount.clientHeight, false);
    uniforms.uResolution.value.copy(renderer.getDrawingBufferSize(new Vector2()));
  };
  const mouse = (event) => uniforms.uMouse.value.set((event.clientX / window.innerWidth) * 2 - 1, (event.clientY / window.innerHeight) * 2 - 1);
  const loop = (time) => {
    if (disposed || document.hidden || lost) return;
    if (!mount.isConnected) { dispose(); return; }
    if (time - last >= 33) { uniforms.uTime.value = time / 1000; renderer.render(scene, camera); last = time; }
    frame = requestAnimationFrame(loop);
  };
  const visibility = () => { cancelAnimationFrame(frame); if (!disposed && !document.hidden && !lost) frame = requestAnimationFrame(loop); };
  const contextLost = (event) => { event.preventDefault(); lost = true; cancelAnimationFrame(frame); renderer.domElement.style.display = 'none'; };
  const contextRestored = () => { lost = false; renderer.domElement.style.display = ''; visibility(); };

  resize();
  window.addEventListener('resize', resize);
  window.addEventListener('mousemove', mouse, { passive: true });
  document.addEventListener('visibilitychange', visibility);
  renderer.domElement.addEventListener('webglcontextlost', contextLost);
  renderer.domElement.addEventListener('webglcontextrestored', contextRestored);
  visibility();

  function dispose() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(frame);
    window.removeEventListener('resize', resize);
    window.removeEventListener('mousemove', mouse);
    document.removeEventListener('visibilitychange', visibility);
    renderer.domElement.removeEventListener('webglcontextlost', contextLost);
    renderer.domElement.removeEventListener('webglcontextrestored', contextRestored);
    geometry.dispose();
    material.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    renderer.domElement.remove();
  }

  return dispose;
}
