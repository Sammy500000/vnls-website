// Particle System — Vertex Shader
// Point particles with size attenuation and color variation

uniform float uTime;
uniform float uSize;
uniform float uPixelRatio;
uniform vec2 uMouse;
uniform float uMouseRadius;

attribute float aScale;
attribute vec3 aColor;
attribute float aSpeed;

varying vec3 vColor;
varying float vAlpha;

void main() {
  vColor = aColor;
  
  vec3 pos = position;
  
  // Gentle floating motion
  pos.y += sin(uTime * aSpeed + position.x * 0.5) * 0.3;
  pos.x += cos(uTime * aSpeed * 0.7 + position.z * 0.3) * 0.2;
  pos.z += sin(uTime * aSpeed * 0.5 + position.y * 0.4) * 0.15;
  
  // Mouse repulsion
  vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
  vec4 projPos = projectionMatrix * mvPos;
  vec2 screenPos = projPos.xy / projPos.w;
  
  float dist = length(screenPos - uMouse);
  float repulsion = smoothstep(uMouseRadius, 0.0, dist);
  
  vec2 dir = normalize(screenPos - uMouse + 0.001);
  pos.x += dir.x * repulsion * 2.0;
  pos.y += dir.y * repulsion * 2.0;
  
  // Recalculate position after displacement
  vec4 finalMvPos = modelViewMatrix * vec4(pos, 1.0);
  
  // Size attenuation
  gl_PointSize = uSize * aScale * uPixelRatio;
  gl_PointSize *= (1.0 / -finalMvPos.z);
  
  // Fade based on distance from camera
  vAlpha = smoothstep(30.0, 5.0, -finalMvPos.z) * 0.8;
  
  // Fade particles being repulsed
  vAlpha *= 1.0 - repulsion * 0.3;
  
  gl_Position = projectionMatrix * finalMvPos;
}
