// Energy Filament — Fragment Shader
// Glowing plasma energy line in #8745c8 (brand purple).
// Self-illuminated: the filament IS the light source.
// Designed for light backgrounds — uses opacity-based glow, not additive.

uniform float uTime;
uniform float uScrollProgress;
uniform vec3 uColorPrimary;   // #8745c8 → (0.529, 0.271, 0.784)
uniform vec3 uColorCore;      // Hot core lavender
uniform vec3 uColorGlow;      // Atmospheric scatter
uniform float uRevealProgress;

varying vec3 vNormal;
varying vec3 vPosition;
varying vec3 vWorldPosition;
varying vec2 vUv;
varying float vProgress;
varying float vDisplacement;

// ─── Simplex noise 2D ───
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

float snoise2(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439,
                      -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289(i);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0))
                            + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy),
                           dot(x12.zw, x12.zw)), 0.0);
  m = m * m; m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

void main() {
  // ─── Reveal (sharp cutoff — no visible loader line) ───
  float revealMask = step(vProgress, uRevealProgress);
  if (revealMask < 0.5) discard;

  vec3 viewDir = normalize(-vPosition);
  vec3 norm = normalize(vNormal);

  // ─── Core glow (brightest at tube center, fading at edges) ───
  // vUv.y wraps around the tube circumference (0→1)
  float radialDist = abs(vUv.y * 2.0 - 1.0); // 0 at center, 1 at edge
  float coreGlow = pow(1.0 - radialDist, 2.5);

  // ─── Fresnel rim (bright edge glow at grazing angles) ───
  float fresnel = pow(1.0 - max(dot(viewDir, norm), 0.0), 2.5);

  // ─── Animated energy flow ───
  // Flowing energy pulses traveling along the filament
  float flow1 = snoise2(vec2(vProgress * 8.0 - uTime * 0.5, 0.0)) * 0.5 + 0.5;
  float flow2 = snoise2(vec2(vProgress * 16.0 - uTime * 0.8, 1.5)) * 0.5 + 0.5;
  float energyPulse = flow1 * 0.7 + flow2 * 0.3;

  // ─── Slow breathing modulation ───
  float breathe = sin(uTime * 0.6 + vProgress * 6.28) * 0.15 + 0.85;

  // ─── Emissive color composition ───
  // Base: brand purple
  float intensity = coreGlow * (0.5 + energyPulse * 0.5) * breathe;
  vec3 color = uColorPrimary * intensity;

  // Hot core — brighter lavender-white at peak intensity
  float hotCore = pow(coreGlow, 3.0) * energyPulse;
  color += uColorCore * hotCore * 0.4;

  // Fresnel rim glow — purple-white edge catch light
  vec3 rimColor = mix(uColorPrimary, vec3(0.85, 0.7, 1.0), 0.5);
  color += rimColor * fresnel * 0.35;

  // ─── Atmospheric scatter (soft glow halo) ───
  float scatter = fresnel * coreGlow * 0.3;
  color += uColorGlow * scatter;

  // ─── Displacement shimmer ───
  float shimmer = abs(vDisplacement) * 4.0;
  color += uColorPrimary * shimmer * 0.15;

  // ─── Alpha ───
  // Crisper: higher base alpha, solid core
  float alpha = coreGlow * 0.95 + fresnel * 0.2;
  alpha *= breathe;
  alpha = clamp(alpha, 0.0, 1.0);

  // Boost visibility on light backgrounds
  color *= 1.5;

  gl_FragColor = vec4(color, alpha);
}
