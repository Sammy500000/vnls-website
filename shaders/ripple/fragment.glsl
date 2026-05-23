// Lusion-Style Liquid Glass Distortion — Composite Fragment Shader
// Reads scene texture + ripple simulation texture.
// Applies UV displacement, simplex noise turbulence, chromatic aberration,
// Fresnel edge glow, and specular highlights.

uniform sampler2D uScene;
uniform sampler2D uRipple;
uniform vec2 uMouse;
uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uTexelSize;
uniform float uMouseSpeed;

varying vec2 vUv;

// ─── Simplex Noise (2D) ───
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439,
                      -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1;
  i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289(i);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0))
                            + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy),
                           dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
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

// ─── FBM (Fractal Brownian Motion) ───
float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  float frequency = 1.0;
  for (int i = 0; i < 4; i++) {
    value += amplitude * snoise(p * frequency);
    frequency *= 2.0;
    amplitude *= 0.5;
  }
  return value;
}

void main() {
  vec2 uv = vUv;
  float aspect = uResolution.x / uResolution.y;

  // ─── Sample ripple simulation ───
  float rippleHeight = texture2D(uRipple, uv).r;

  // Compute normals from height field (finite differences)
  float hL = texture2D(uRipple, uv - vec2(uTexelSize.x, 0.0)).r;
  float hR = texture2D(uRipple, uv + vec2(uTexelSize.x, 0.0)).r;
  float hT = texture2D(uRipple, uv + vec2(0.0, uTexelSize.y)).r;
  float hB = texture2D(uRipple, uv - vec2(0.0, uTexelSize.y)).r;

  // Surface normal from height gradient
  vec2 normal = vec2(hL - hR, hT - hB);

  // ─── Fluid noise turbulence ───
  // Adds organic movement to the distortion
  vec2 noiseCoord = uv * 6.0 + uTime * 0.3;
  float turbulence = fbm(noiseCoord) * 0.003;

  // Only apply turbulence near the cursor (not globally)
  vec2 toCursor = uv - uMouse;
  toCursor.x *= aspect;
  float cursorDist = length(toCursor);
  float cursorInfluence = smoothstep(0.35, 0.0, cursorDist);
  turbulence *= cursorInfluence;

  // ─── UV Displacement (refraction) ───
  float refractionStrength = 0.018;
  vec2 displacement = normal * refractionStrength;

  // Add noise turbulence to displacement
  displacement.x += turbulence;
  displacement.y += fbm(noiseCoord + 100.0) * 0.003 * cursorInfluence;

  // ─── Chromatic Aberration ───
  // Offset RGB channels along the distortion direction
  float chromaStrength = length(normal) * 0.15 + 0.001 * cursorInfluence;
  vec2 chromaDir = normalize(normal + 0.0001);
  vec2 chromaOffset = chromaDir * chromaStrength;

  vec2 uvR = uv + displacement + chromaOffset * 1.2;
  vec2 uvG = uv + displacement;
  vec2 uvB = uv + displacement - chromaOffset * 1.2;

  float r = texture2D(uScene, uvR).r;
  float g = texture2D(uScene, uvG).g;
  float b = texture2D(uScene, uvB).b;
  float a = texture2D(uScene, uvG).a;

  vec3 color = vec3(r, g, b);

  // ─── Fresnel Edge Glow ───
  // Simulates light catching on the curved glass edge
  float rippleIntensity = length(normal) * 8.0;
  float fresnelPower = 2.5;
  float fresnel = pow(rippleIntensity, fresnelPower) * 0.12;
  vec3 fresnelColor = vec3(1.0, 1.0, 1.0) * fresnel;
  color += fresnelColor;

  // ─── Specular Highlight ───
  // Bright dot where the wave curvature catches light
  vec3 lightDir = normalize(vec3(0.3, 0.5, 1.0));
  vec3 surfaceNormal = normalize(vec3(normal * 4.0, 1.0));
  vec3 viewDir = vec3(0.0, 0.0, 1.0);
  vec3 halfDir = normalize(lightDir + viewDir);
  float specular = pow(max(dot(surfaceNormal, halfDir), 0.0), 64.0);
  color += specular * 0.10 * smoothstep(0.01, 0.05, rippleIntensity);

  // ─── Subtle caustic shimmer ───
  float caustic = snoise(uv * 30.0 + uTime * 1.5) * 0.006 * rippleIntensity;
  color += caustic;

  // ─── Glass thickness darkening ───
  // Edges of distortion appear slightly darker (glass rim)
  float rimDark = rippleIntensity * 0.04;
  color -= rimDark * 0.5;

  gl_FragColor = vec4(color, a);
}
