// Particle System — Fragment Shader
// Soft circular particles with glow

varying vec3 vColor;
varying float vAlpha;

void main() {
  // Create soft circular point
  vec2 center = gl_PointCoord - 0.5;
  float dist = length(center);
  
  // Discard pixels outside circle
  if (dist > 0.5) discard;
  
  // Soft edge falloff
  float alpha = smoothstep(0.5, 0.1, dist) * vAlpha;
  
  // Inner glow
  float glow = exp(-dist * 4.0) * 0.5;
  
  vec3 color = vColor + glow * vec3(1.0, 0.95, 0.9);
  
  gl_FragColor = vec4(color, alpha);
}
