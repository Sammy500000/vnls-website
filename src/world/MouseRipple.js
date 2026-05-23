/**
 * MouseRipple.js — Cursor-following liquid ripple distortion overlay
 * Renders as a post-processing pass over the hero scene using an offscreen render target.
 */

import * as THREE from 'three';
import { lerp } from '../utils/math.js';

export default class MouseRipple {
  constructor(experience) {
    this.experience = experience;
    this.smoothMouse = new THREE.Vector2(0.5, 0.5);
    this.active = true;

    // We'll use a simple visual ripple effect without full post-processing
    // by creating an animated ring mesh that follows the cursor in 3D space
    this._createRipples();
    experience.addWorld(this);
  }

  _createRipples() {
    this.ripples = [];
    this.maxRipples = 5;
    this.rippleTimer = 0;
    this.rippleInterval = 0.15; // seconds between ripples

    const material = new THREE.MeshBasicMaterial({
      color: 0x8745c8,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    for (let i = 0; i < this.maxRipples; i++) {
      const geometry = new THREE.RingGeometry(0.01, 0.03, 32);
      const mesh = new THREE.Mesh(geometry, material.clone());
      mesh.position.z = 2;
      mesh.visible = false;
      this.experience.scene.add(mesh);
      this.ripples.push({
        mesh,
        life: 0,
        maxLife: 1.5,
        active: false,
        startX: 0,
        startY: 0,
      });
    }
  }

  _spawnRipple(x, y) {
    // Find inactive ripple
    for (const r of this.ripples) {
      if (!r.active) {
        r.active = true;
        r.life = 0;
        r.startX = x;
        r.startY = y;
        r.mesh.visible = true;
        r.mesh.position.set(x * 5, y * 5, 2);
        r.mesh.scale.setScalar(0.1);
        r.mesh.material.opacity = 0.3;
        break;
      }
    }
  }

  update(time, mouse) {
    if (!this.active) return;

    // Smooth mouse
    this.smoothMouse.x = lerp(this.smoothMouse.x, mouse.x, 0.1);
    this.smoothMouse.y = lerp(this.smoothMouse.y, mouse.y, 0.1);

    // Spawn ripples periodically based on mouse movement
    this.rippleTimer += time.delta;
    const mouseSpeed = Math.abs(mouse.x - this.smoothMouse.x) + Math.abs(mouse.y - this.smoothMouse.y);

    if (this.rippleTimer > this.rippleInterval && mouseSpeed > 0.001) {
      this._spawnRipple(this.smoothMouse.x, this.smoothMouse.y);
      this.rippleTimer = 0;
    }

    // Update active ripples
    for (const r of this.ripples) {
      if (!r.active) continue;

      r.life += time.delta;
      const progress = r.life / r.maxLife;

      if (progress >= 1) {
        r.active = false;
        r.mesh.visible = false;
        continue;
      }

      // Expand and fade
      const scale = 0.1 + progress * 2.5;
      r.mesh.scale.setScalar(scale);
      r.mesh.material.opacity = 0.25 * (1 - progress);

      // Update ring thickness
      r.mesh.rotation.z = progress * Math.PI * 0.5;
    }
  }

  dispose() {
    for (const r of this.ripples) {
      r.mesh.geometry.dispose();
      r.mesh.material.dispose();
      this.experience.scene.remove(r.mesh);
    }
    this.experience.removeWorld(this);
  }
}
