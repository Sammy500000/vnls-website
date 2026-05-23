/**
 * RibbonSpline.js — Lusion-Style Infinite Energy Filament
 *
 * Procedural glowing energy spline rendered as a thin 3D tube.
 * Features:
 *   - 40+ control point CatmullRom spline
 *   - Infinite scroll-driven camera progression
 *   - Layered sine/noise idle motion (weightless float)
 *   - Subtle mouse-reactive curvature bending
 *   - Fast 2-second cinematic reveal on load
 *   - Brand color #8745c8 emissive energy
 */

import * as THREE from 'three';
import { SCENE, COLORS } from '../utils/constants.js';
import { lerp } from '../utils/math.js';
import ribbonVertexShader from '../../shaders/ribbon/vertex.glsl';
import ribbonFragmentShader from '../../shaders/ribbon/fragment.glsl';

export default class RibbonSpline {
  constructor(experience) {
    this.experience = experience;
    this.scene = experience.scene;
    this.scrollSmooth = 0;
    this.revealProgress = 0;
    this.mouseSmooth = new THREE.Vector2(0, 0);

    this._createCurve();
    this._createMesh();

    experience.addWorld(this);
  }

  _createCurve() {
    // 40 control points — sweeping organic curves through 3D space
    // The spline extends deep vertically to support infinite scroll
    this.basePoints = [];
    const numPoints = 40;

    for (let i = 0; i < numPoints; i++) {
      let x, y, z;
      
      if (i === 0) {
        // Upper cord start (top right)
        x = 3.5; y = 3.0; z = 0.0;
      } else if (i === 1) {
        // Upper cord visible segment
        x = 1.0; y = 2.0; z = -0.5;
      } else if (i === 2) {
        // Hidden behind left product
        x = -2.0; y = 1.0; z = -1.0;
      } else if (i === 3) {
        // Left cord start (outer left)
        x = -4.5; y = -0.5; z = 0.0;
      } else if (i === 4) {
        // Left cord hooking under left product
        x = -3.5; y = -2.2; z = 0.5;
      } else if (i === 5) {
        // Hidden crossing under products
        x = 0.0; y = -1.5; z = -1.0;
      } else if (i === 6) {
        // Right cord emerging from bottom right
        x = 3.5; y = -2.0; z = 0.0;
      } else if (i === 7) {
        // Right cord curving down
        x = 4.8; y = -3.5; z = 0.5;
      } else {
        // Procedural continuation down the page
        const scaledT = (i - 8) / (numPoints - 9);
        y = -6 - scaledT * 34; // From -6 down to -40
        x = Math.sin(scaledT * Math.PI * 2.5) * 4.5
          + Math.sin(scaledT * Math.PI * 4.0) * 1.5
          + Math.cos(scaledT * Math.PI * 1.2) * 2.0;
        z = Math.cos(scaledT * Math.PI * 3.0) * 3.0
          + Math.sin(scaledT * Math.PI * 1.8) * 1.5;
      }

      this.basePoints.push(new THREE.Vector3(x, y, z));
    }

    // Store originals for animation
    this.originalPoints = this.basePoints.map(p => p.clone());

    this.curve = new THREE.CatmullRomCurve3(this.basePoints, false, 'centripetal', 0.5);
  }

  _createMesh() {
    this.geometry = new THREE.TubeGeometry(
      this.curve,
      SCENE.ribbonSegments,
      SCENE.ribbonRadius,
      SCENE.ribbonRadialSegs,
      false
    );

    const cPrimary = new THREE.Color(COLORS.ribbon.color);
    const cCore = new THREE.Color(COLORS.ribbon.coreColor);
    const cGlow = new THREE.Color(COLORS.ribbon.glowColor);

    this.uniforms = {
      uTime: { value: 0 },
      uScrollProgress: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uRevealProgress: { value: 0 },
      uMouseInfluence: { value: 0.6 },
      uColorPrimary: { value: new THREE.Vector3(cPrimary.r, cPrimary.g, cPrimary.b) },
      uColorCore: { value: new THREE.Vector3(cCore.r, cCore.g, cCore.b) },
      uColorGlow: { value: new THREE.Vector3(cGlow.r, cGlow.g, cGlow.b) },
    };

    this.material = new THREE.ShaderMaterial({
      vertexShader: ribbonVertexShader,
      fragmentShader: ribbonFragmentShader,
      uniforms: this.uniforms,
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });

    this.mesh = new THREE.Mesh(this.geometry, this.material);
    this.mesh.layers.set(1); // Layer 1: Foreground (excludes from water glass distortion)
    this.scene.add(this.mesh);
  }

  update(time, mouse, scrollProgress) {
    const t = time.elapsed;
    this.uniforms.uTime.value = t;

    // ─── Scroll-Driven Sequential Reveal ───
    // Filament progressively appears as the user scrolls down.
    // 35% visible at hero, grows to 100% at page bottom.
    this.scrollSmooth = lerp(this.scrollSmooth, scrollProgress, 0.05);
    const targetReveal = 0.35 + this.scrollSmooth * 0.65;
    this.revealProgress = lerp(this.revealProgress, targetReveal, 0.06);
    this.uniforms.uRevealProgress.value = this.revealProgress;

    this.uniforms.uScrollProgress.value = this.scrollSmooth;

    // ─── Smooth mouse ───
    this.mouseSmooth.x = lerp(this.mouseSmooth.x, mouse.x, 0.04);
    this.mouseSmooth.y = lerp(this.mouseSmooth.y, mouse.y, 0.04);
    this.uniforms.uMouse.value.set(this.mouseSmooth.x, this.mouseSmooth.y);

    // ─── Idle motion (weightless energy float) ───
    for (let i = 0; i < this.basePoints.length; i++) {
      const orig = this.originalPoints[i];
      const phase = i * 0.35;
      const depthPhase = i * 0.28;

      // Layer 1 — slow primary drift
      const driftX = Math.sin(t * 0.12 + phase) * 0.5;
      const driftY = Math.cos(t * 0.10 + phase * 0.6) * 0.12;
      const driftZ = Math.sin(t * 0.14 + depthPhase) * 0.4;

      // Layer 2 — faster secondary ripple
      const rippleX = Math.sin(t * 0.45 + phase * 1.4) * 0.06;
      const rippleY = Math.cos(t * 0.35 + phase * 0.8) * 0.03;
      const rippleZ = Math.sin(t * 0.55 + depthPhase * 1.2) * 0.05;

      // Layer 3 — very slow coiling
      const coilX = Math.sin(t * 0.06 + i * 0.12) * 0.7;
      const coilZ = Math.cos(t * 0.06 + i * 0.12) * 0.5;

      // Dampen idle motion on the top points (0-7) so they hold their shape around the products
      const dampen = i < 8 ? 0.15 : 1.0;

      this.basePoints[i].x = orig.x + (driftX + rippleX + coilX) * dampen;
      this.basePoints[i].y = orig.y + (driftY + rippleY) * dampen;
      this.basePoints[i].z = orig.z + (driftZ + rippleZ + coilZ) * dampen;
    }

    // ─── Rebuild curve & geometry ───
    this.curve = new THREE.CatmullRomCurve3(this.basePoints, false, 'centripetal', 0.5);

    const newGeom = new THREE.TubeGeometry(
      this.curve,
      SCENE.ribbonSegments,
      SCENE.ribbonRadius,
      SCENE.ribbonRadialSegs,
      false
    );
    this.mesh.geometry.dispose();
    this.mesh.geometry = newGeom;

    // ─── Scroll-driven vertical offset ───
    // Camera follows the filament as user scrolls through the page
    this.mesh.position.y = this.scrollSmooth * 22;
  }

  dispose() {
    this.mesh.geometry.dispose();
    this.material.dispose();
    this.scene.remove(this.mesh);
    this.experience.removeWorld(this);
  }
}
