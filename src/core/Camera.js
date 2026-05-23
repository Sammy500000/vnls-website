/**
 * Camera.js — Perspective camera with scroll-driven movement
 */

import * as THREE from 'three';
import { SCENE } from '../utils/constants.js';
import { lerp } from '../utils/math.js';

export default class Camera {
  constructor(experience) {
    this.experience = experience;
    this.sizes = experience.sizes;
    this.scene = experience.scene;

    this.targetPosition = new THREE.Vector3(0, 0, SCENE.cameraZ);
    this.currentPosition = new THREE.Vector3(0, 0, SCENE.cameraZ);

    this._createInstance();
  }

  _createInstance() {
    this.instance = new THREE.PerspectiveCamera(
      SCENE.fov,
      this.sizes.width / this.sizes.height,
      SCENE.near,
      SCENE.far
    );
    this.instance.position.copy(this.currentPosition);
    this.scene.add(this.instance);
  }

  resize() {
    this.instance.aspect = this.sizes.width / this.sizes.height;
    this.instance.updateProjectionMatrix();
  }

  /**
   * Smooth lerp camera to target position each frame
   */
  update(time) {
    // Scroll-driven camera Z
    const scroll = this.experience.scrollProgress;
    this.targetPosition.z = SCENE.cameraZ - scroll * 1.5;

    // Subtle mouse parallax on camera
    const mouse = this.experience.mouse;
    this.targetPosition.x = mouse.x * 0.15;
    this.targetPosition.y = mouse.y * 0.1;

    // Smooth lerp
    this.currentPosition.x = lerp(this.currentPosition.x, this.targetPosition.x, 0.05);
    this.currentPosition.y = lerp(this.currentPosition.y, this.targetPosition.y, 0.05);
    this.currentPosition.z = lerp(this.currentPosition.z, this.targetPosition.z, 0.05);

    this.instance.position.copy(this.currentPosition);
  }
}
