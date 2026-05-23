// Hero Morphing Shape — Fragment Shader
// Iridescent metallic material with fresnel edge glow

uniform float uTime;
uniform vec3 uColor1;
uniform vec3 uColor2;
uniform vec3 uColor3;

varying vec3 vNormal;
varying vec3 vPosition;
varying float vDisplacement;
varying vec2 vUv;

void main() {
  // View direction for fresnel
  vec3 viewDir = normalize(cameraPosition - vPosition);
  
  // Fresnel factor — bright edges, darker center
  float fresnel = pow(1.0 - max(dot(viewDir, vNormal), 0.0), 3.0);
  
  // Base color gradient driven by displacement and position
  float colorMix = vDisplacement * 1.5 + 0.5;
  vec3 baseColor = mix(uColor1, uColor2, clamp(colorMix, 0.0, 1.0));
  
  // Add third color based on vertical position
  float yFactor = smoothstep(-1.0, 1.0, vPosition.y);
  baseColor = mix(baseColor, uColor3, yFactor * 0.3);
  
  // Iridescent shimmer based on view angle and time
  float iridescence = sin(dot(vNormal, viewDir) * 6.0 + uTime * 0.5) * 0.5 + 0.5;
  vec3 iridescentColor = mix(uColor1, uColor3, iridescence);
  baseColor = mix(baseColor, iridescentColor, 0.2);
  
  // Lighting
  vec3 lightDir1 = normalize(vec3(1.0, 1.0, 1.0));
  vec3 lightDir2 = normalize(vec3(-1.0, 0.5, -0.5));
  
  float diffuse1 = max(dot(vNormal, lightDir1), 0.0);
  float diffuse2 = max(dot(vNormal, lightDir2), 0.0) * 0.4;
  
  // Specular highlight
  vec3 halfDir = normalize(lightDir1 + viewDir);
  float specular = pow(max(dot(vNormal, halfDir), 0.0), 64.0);
  
  // Ambient occlusion approximation from displacement
  float ao = smoothstep(-0.5, 0.5, vDisplacement) * 0.5 + 0.5;
  
  // Combine
  vec3 color = baseColor * (0.15 + diffuse1 * 0.6 + diffuse2 * 0.3) * ao;
  color += fresnel * uColor2 * 0.6;
  color += specular * vec3(1.0, 0.95, 0.85) * 0.5;
  
  // Subtle glow in crevices
  float creviceGlow = smoothstep(0.0, -0.3, vDisplacement);
  color += creviceGlow * uColor1 * 0.15;
  
  gl_FragColor = vec4(color, 1.0);
}
