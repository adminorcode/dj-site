// Copiado de app/components/cosmic/shaders.ts (plano 002), adaptado do demo 3.
export const VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

export const FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uMouse;
uniform float uScroll; // rolagem em pixels do buffer (parallax)

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 r = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = r * p * 2.0 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 view = (gl_FragCoord.xy * 2.0 - uResolution) / min(uResolution.x, uResolution.y);
  // Parallax: o gás anda a 30% da página (desce 70% do que a página sobe).
  vec2 uv = view + vec2(0.0, uScroll * 0.7 * 2.0 / min(uResolution.x, uResolution.y));
  float t = uTime * 0.09;
  vec2 p = uv * 1.35 + vec2(t * 0.5, -t * 0.22) + uMouse * 0.04;

  // domain-warped fbm for flowing gas
  vec2 q = vec2(fbm(p + vec2(0.0, 0.0)), fbm(p + vec2(5.2, 1.3)));
  vec2 r = vec2(fbm(p + 4.0 * q + vec2(1.7, 9.2)), fbm(p + 4.0 * q + vec2(8.3, 2.8)));
  float f = fbm(p + 4.0 * r);

  vec3 teal  = vec3(0.04, 0.44, 0.44);
  vec3 cyan  = vec3(0.0, 0.85, 1.0);
  vec3 acid  = vec3(0.55, 0.92, 0.12);
  vec3 deep  = vec3(0.012, 0.024, 0.035);

  vec3 col = mix(deep, teal, smoothstep(0.05, 0.85, f));
  col = mix(col, cyan, smoothstep(0.45, 0.95, f) * 0.55);
  col = mix(col, acid, smoothstep(0.62, 1.0, r.x * f) * 0.42);

  // luminous core behind the hero
  float d = length(uv - vec2(0.0, -0.04));
  col += vec3(0.0, 0.42, 0.52) * exp(-d * d * 3.6) * 0.34;

  // vignette
  float vig = smoothstep(1.4, 0.35, length(view));
  col *= mix(0.5, 1.0, vig);

  // dither to suppress banding
  col += (hash(gl_FragCoord.xy) - 0.5) * 0.012;

  gl_FragColor = vec4(col, 1.0);
}
`;

