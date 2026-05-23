/**
 * HeroScene.js — Procedural morphing organic 3D shape
 * The centerpiece of the hero section with noise-driven displacement and iridescent material.
 */

import * as THREE from 'three';
import { SCENE, COLORS } from '../utils/constants.js';
import { lerp } from '../utils/math.js';
import heroVertexShader from '../../shaders/hero/vertex.glsl';
import heroFragmentShader from '../../shaders/hero/fragment.glsl';

export default class HeroScene {
  constructor(experience) {
    this.experience = experience;
    this.scene = experience.scene;

    // Smoothed mouse for organic follow
    this.smoothMouse = new THREE.Vector2(0, 0);

    this._createLights();
    this._createMesh();

    experience.addWorld(this);
  }

  _createLights() {
    // Ambient fill
    this.ambientLight = new THREE.AmbientLight(COLORS.hero3D.ambient, 0.5);
    this.scene.add(this.ambientLight);

    // Key light — warm
    this.keyLight = new THREE.DirectionalLight(COLORS.hero3D.light1, 1.2);
    this.keyLight.position.set(3, 4, 5);
    this.scene.add(this.keyLight);

    // Fill light — accent colored
    this.fillLight = new THREE.DirectionalLight(COLORS.hero3D.light2, 0.6);
    this.fillLight.position.set(-3, 1, -2);
    this.scene.add(this.fillLight);

    // Rim light — cool purple
    this.rimLight = new THREE.PointLight(COLORS.hero3D.light3, 1.0, 20);
    this.rimLight.position.set(0, -3, 3);
    this.scene.add(this.rimLight);
  }

  _createMesh() {
    // High-poly icosahedron for smooth displacement
    this.geometry = new THREE.IcosahedronGeometry(SCENE.heroRadius, SCENE.heroDetail);

    // Color conversions for uniforms
    const c1 = new THREE.Color(COLORS.hero3D.primary);
    const c2 = new THREE.Color(COLORS.hero3D.secondary);
    const c3 = new THREE.Color(COLORS.hero3D.light3);

    this.uniforms = {
      uTime:           { value: 0 },
      uNoiseScale:     { value: SCENE.heroNoiseScale },
      uNoiseSpeed:     { value: SCENE.heroNoiseSpeed },
      uNoiseAmplitude: { value: SCENE.heroNoiseAmp },
      uMouse:          { value: new THREE.Vector2(0, 0) },
      uColor1:         { value: new THREE.Vector3(c1.r, c1.g, c1.b) },
      uColor2:         { value: new THREE.Vector3(c2.r, c2.g, c2.b) },
      uColor3:         { value: new THREE.Vector3(c3.r, c3.g, c3.b) },
    };

    this.material = new THREE.ShaderMaterial({
      vertexShader: heroVertexShader,
      fragmentShader: heroFragmentShader,
      uniforms: this.uniforms,
      transparent: false,
      side: THREE.FrontSide,
    });

    this.mesh = new THREE.Mesh(this.geometry, this.material);
    this.mesh.position.set(2.0, 0.2, 0);
    this.scene.add(this.mesh);
  }

  /**
   * Per-frame update
   */
  update(time, mouse, scrollProgress) {
    // Time
    this.uniforms.uTime.value = time.elapsed;

    // Smooth mouse tracking
    this.smoothMouse.x = lerp(this.smoothMouse.x, mouse.x, 0.05);
    this.smoothMouse.y = lerp(this.smoothMouse.y, mouse.y, 0.05);
    this.uniforms.uMouse.value.set(this.smoothMouse.x, this.smoothMouse.y);

    // Gentle rotation
    this.mesh.rotation.y = time.elapsed * 0.08;
    this.mesh.rotation.x = Math.sin(time.elapsed * 0.05) * 0.15;

    // Scroll-driven effects: move shape up and shrink as user scrolls
    const scrollFade = Math.max(0, 1 - scrollProgress * 4);
    this.mesh.position.y = 0.2 + scrollProgress * 3;
    this.mesh.scale.setScalar(scrollFade * 0.8 + 0.2);
    this.material.opacity = scrollFade;

    // Move lights subtly with mouse
    this.keyLight.position.x = 3 + this.smoothMouse.x * 1.5;
    this.keyLight.position.y = 4 + this.smoothMouse.y * 1.0;
  }

  dispose() {
    this.geometry.dispose();
    this.material.dispose();
    this.scene.remove(this.mesh);
    this.scene.remove(this.ambientLight);
    this.scene.remove(this.keyLight);
    this.scene.remove(this.fillLight);
    this.scene.remove(this.rimLight);
    this.experience.removeWorld(this);
  }
}
