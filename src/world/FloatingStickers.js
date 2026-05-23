/**
 * FloatingStickers.js — 3D floating decorative elements for the CTA section
 * Small geometric meshes with physics-lite animation and mouse repulsion.
 */

import * as THREE from 'three';
import { SCENE, COLORS } from '../utils/constants.js';
import { randomFloat, lerp } from '../utils/math.js';

export default class FloatingStickers {
  constructor(experience) {
    this.experience = experience;
    this.scene = experience.scene;
    this.stickers = [];
    this.smoothMouse = new THREE.Vector2(0, 0);

    this._create();
    experience.addWorld(this);
  }

  _create() {
    const geometries = [
      new THREE.IcosahedronGeometry(0.15, 1),
      new THREE.OctahedronGeometry(0.12, 0),
      new THREE.TorusGeometry(0.12, 0.04, 12, 24),
      new THREE.SphereGeometry(0.1, 16, 16),
      new THREE.TetrahedronGeometry(0.14, 0),
      new THREE.BoxGeometry(0.12, 0.12, 0.12),
    ];

    const palette = COLORS.particles.map(hex => new THREE.Color(hex));
    const spread = SCENE.stickerSpread;

    for (let i = 0; i < SCENE.stickerCount; i++) {
      const geom = geometries[i % geometries.length];
      const color = palette[i % palette.length];

      const material = new THREE.MeshStandardMaterial({
        color,
        metalness: 0.7,
        roughness: 0.2,
        emissive: color,
        emissiveIntensity: 0.1,
      });

      const mesh = new THREE.Mesh(geom, material);

      // Random position in a dispersed area
      const baseX = randomFloat(-spread, spread) * 0.5;
      const baseY = randomFloat(-spread * 0.3, spread * 0.3) - 25; // Deep in scroll
      const baseZ = randomFloat(-3, 1);

      mesh.position.set(baseX, baseY, baseZ);
      mesh.rotation.set(
        randomFloat(0, Math.PI * 2),
        randomFloat(0, Math.PI * 2),
        randomFloat(0, Math.PI * 2)
      );

      this.scene.add(mesh);

      this.stickers.push({
        mesh,
        baseX, baseY, baseZ,
        speed: randomFloat(0.3, 0.8),
        phase: randomFloat(0, Math.PI * 2),
        rotSpeed: new THREE.Vector3(
          randomFloat(0.1, 0.4),
          randomFloat(0.1, 0.4),
          randomFloat(0.1, 0.3)
        ),
      });
    }
  }

  update(time, mouse, scrollProgress) {
    this.smoothMouse.x = lerp(this.smoothMouse.x, mouse.x, 0.03);
    this.smoothMouse.y = lerp(this.smoothMouse.y, mouse.y, 0.03);

    const t = time.elapsed;

    // Show only in CTA section (roughly 80-100% scroll)
    const visibility = this._getVisibility(scrollProgress);

    for (const s of this.stickers) {
      // Floating motion
      s.mesh.position.x = s.baseX + Math.sin(t * s.speed + s.phase) * 0.5;
      s.mesh.position.y = s.baseY + Math.cos(t * s.speed * 0.7 + s.phase) * 0.3;
      s.mesh.position.z = s.baseZ + Math.sin(t * s.speed * 0.5 + s.phase * 2) * 0.2;

      // Scroll offset
      s.mesh.position.y += scrollProgress * 25;

      // Mouse repulsion
      const dx = s.mesh.position.x - this.smoothMouse.x * 3;
      const dy = s.mesh.position.y - this.smoothMouse.y * 3;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 3) {
        const force = (3 - dist) / 3;
        s.mesh.position.x += (dx / dist) * force * 0.3;
        s.mesh.position.y += (dy / dist) * force * 0.3;
      }

      // Rotation
      s.mesh.rotation.x += s.rotSpeed.x * time.delta;
      s.mesh.rotation.y += s.rotSpeed.y * time.delta;
      s.mesh.rotation.z += s.rotSpeed.z * time.delta;

      // Visibility
      s.mesh.material.opacity = visibility;
      s.mesh.material.transparent = true;
      s.mesh.visible = visibility > 0.01;
    }
  }

  _getVisibility(scroll) {
    if (scroll < 0.7) return 0;
    if (scroll < 0.8) return (scroll - 0.7) / 0.1;
    return 1;
  }

  dispose() {
    for (const s of this.stickers) {
      s.mesh.geometry.dispose();
      s.mesh.material.dispose();
      this.scene.remove(s.mesh);
    }
    this.experience.removeWorld(this);
  }
}
