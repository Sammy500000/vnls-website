/**
 * ParticleField.js — Interactive particle cloud system
 * Cursor acts as wind source, particles scatter realistically.
 * Active during the immersive section.
 */

import * as THREE from 'three';
import { SCENE, COLORS } from '../utils/constants.js';
import { randomFloat } from '../utils/math.js';
import particleVertexShader from '../../shaders/particles/vertex.glsl';
import particleFragmentShader from '../../shaders/particles/fragment.glsl';

export default class ParticleField {
  constructor(experience) {
    this.experience = experience;
    this.scene = experience.scene;

    this._createParticles();
    experience.addWorld(this);
  }

  _createParticles() {
    const count = SCENE.particleCount;
    const spread = SCENE.particleSpread;

    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const colors = new Float32Array(count * 3);
    const speeds = new Float32Array(count);

    const palette = COLORS.particles.map(hex => new THREE.Color(hex));

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;

      // Random position in a sphere
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = Math.pow(Math.random(), 0.5) * spread;

      positions[i3]     = r * Math.sin(phi) * Math.cos(theta);
      positions[i3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i3 + 2] = r * Math.cos(phi) - 10; // Offset deeper into scene

      scales[i] = randomFloat(0.3, 1.5);
      speeds[i] = randomFloat(0.2, 0.8);

      // Random color from palette
      const color = palette[Math.floor(Math.random() * palette.length)];
      colors[i3]     = color.r;
      colors[i3 + 1] = color.g;
      colors[i3 + 2] = color.b;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));

    this.uniforms = {
      uTime:        { value: 0 },
      uSize:        { value: SCENE.particleSize },
      uPixelRatio:  { value: Math.min(window.devicePixelRatio, 2) },
      uMouse:       { value: new THREE.Vector2(0, 0) },
      uMouseRadius: { value: 0.3 },
    };

    const material = new THREE.ShaderMaterial({
      vertexShader: particleVertexShader,
      fragmentShader: particleFragmentShader,
      uniforms: this.uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.points = new THREE.Points(geometry, material);
    this.scene.add(this.points);

    this.geometry = geometry;
    this.material = material;
  }

  update(time, mouse, scrollProgress) {
    this.uniforms.uTime.value = time.elapsed;
    this.uniforms.uMouse.value.set(mouse.x, mouse.y);

    // Show particles more in the immersive section (roughly 60-80% scroll)
    const visibility = this._getVisibility(scrollProgress);
    this.material.opacity = visibility;
    this.points.visible = visibility > 0.01;

    // Rotate the whole field gently
    this.points.rotation.y = time.elapsed * 0.02;
    this.points.rotation.x = Math.sin(time.elapsed * 0.01) * 0.1;
  }

  _getVisibility(scroll) {
    // Fade in around 50% scroll, peak at 70%, fade out at 90%
    if (scroll < 0.4) return 0;
    if (scroll < 0.55) return (scroll - 0.4) / 0.15;
    if (scroll < 0.85) return 1;
    if (scroll < 1.0) return 1 - (scroll - 0.85) / 0.15;
    return 0;
  }

  dispose() {
    this.geometry.dispose();
    this.material.dispose();
    this.scene.remove(this.points);
    this.experience.removeWorld(this);
  }
}
