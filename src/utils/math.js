/**
 * math.js — Utility math functions for animation and 3D
 */

/** Linear interpolation */
export function lerp(start, end, t) {
  return start + (end - start) * t;
}

/** Clamp value between min and max */
export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

/** Map value from one range to another */
export function map(value, inMin, inMax, outMin, outMax) {
  return outMin + ((value - inMin) / (inMax - inMin)) * (outMax - outMin);
}

/** Smoothstep interpolation */
export function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/** Distance between two 2D points */
export function distance2D(x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  return Math.sqrt(dx * dx + dy * dy);
}

/** Normalize value to 0-1 range */
export function normalize(value, min, max) {
  return (value - min) / (max - min);
}

/** Random float in range */
export function randomFloat(min, max) {
  return Math.random() * (max - min) + min;
}

/** Random integer in range (inclusive) */
export function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/** Degrees to radians */
export function degToRad(deg) {
  return deg * (Math.PI / 180);
}

/** Radians to degrees */
export function radToDeg(rad) {
  return rad * (180 / Math.PI);
}

/**
 * Simple 3D Simplex-like noise (approximation)
 * Used for procedural vertex displacement
 */
export function simpleNoise3D(x, y, z) {
  const n = Math.sin(x * 1.27 + y * 3.43 + z * 2.17) * 43758.5453;
  return (n - Math.floor(n)) * 2 - 1;
}

/** Ping-pong value between 0 and length */
export function pingPong(t, length) {
  t = t % (length * 2);
  return length - Math.abs(t - length);
}

/** Ease out cubic */
export function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

/** Ease in out cubic */
export function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}
