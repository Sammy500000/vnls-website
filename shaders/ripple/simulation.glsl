// Ripple Wave Simulation — Fragment Shader
// Ping-pong between two FBOs each frame.
// R channel = current wave height
// G channel = previous wave height (for wave equation)
// Applies 2D wave equation + cursor splash + damping

uniform sampler2D uPrevState;
uniform vec2 uMouse;        // Normalized 0-1 cursor position
uniform float uMouseSpeed;  // Cursor velocity magnitude
uniform vec2 uTexelSize;    // 1.0 / resolution
uniform float uDamping;     // Wave decay (0.96-0.99)
uniform float uSplash;      // Whether to add splash this frame

varying vec2 vUv;

void main() {
  // Sample neighbors for wave equation
  float left   = texture2D(uPrevState, vUv + vec2(-uTexelSize.x, 0.0)).r;
  float right  = texture2D(uPrevState, vUv + vec2( uTexelSize.x, 0.0)).r;
  float top    = texture2D(uPrevState, vUv + vec2(0.0,  uTexelSize.y)).r;
  float bottom = texture2D(uPrevState, vUv + vec2(0.0, -uTexelSize.y)).r;

  float current  = texture2D(uPrevState, vUv).r;
  float previous = texture2D(uPrevState, vUv).g;

  // 2D Wave equation: new = average_of_neighbors * 2 - previous
  float newHeight = (left + right + top + bottom) * 0.5 - previous;

  // Damping — waves dissipate over time
  newHeight *= uDamping;

  // === Add splash at cursor position ===
  if (uSplash > 0.5) {
    vec2 diff = vUv - uMouse;
    // Aspect correction not needed — simulation is square
    float dist = length(diff);

    // Splash size scales with speed — faster = bigger splash
    float splashRadius = 0.015 + uMouseSpeed * 0.015;
    float splashStrength = 0.03 + uMouseSpeed * 0.07;

    float splash = exp(-dist * dist / (splashRadius * splashRadius)) * splashStrength;
    newHeight += splash;
  }

  // Clamp to prevent instability
  newHeight = clamp(newHeight, -1.0, 1.0);

  // Output: R = new height, G = current (becomes "previous" next frame)
  gl_FragColor = vec4(newHeight, current, 0.0, 1.0);
}
