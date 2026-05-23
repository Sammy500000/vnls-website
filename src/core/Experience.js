/**
 * Experience.js — Main Three.js Scene Manager (Singleton)
 * Orchestrates all 3D world objects, camera, renderer, and render loop.
 */

import * as THREE from 'three';
import Camera from './Camera.js';
import Renderer from './Renderer.js';
import { SCENE } from '../utils/constants.js';
import EventEmitter from '../utils/EventEmitter.js';

let instance = null;

export default class Experience extends EventEmitter {
  constructor(canvas) {
    if (instance) return instance;
    super();
    instance = this;

    this.canvas = canvas;
    this.sizes = {
      width: window.innerWidth,
      height: window.innerHeight,
      pixelRatio: Math.min(window.devicePixelRatio, SCENE.maxPixelRatio),
    };

    // Mouse state (normalized -1 to 1)
    this.mouse = new THREE.Vector2(0, 0);
    this.mouseNDC = new THREE.Vector2(0, 0); // 0 to 1

    // Scroll state
    this.scrollProgress = 0;

    // Time
    this.clock = new THREE.Clock();
    this.time = { elapsed: 0, delta: 0 };

    // Core
    this.scene = new THREE.Scene();
    this.camera = new Camera(this);
    this.renderer = new Renderer(this);

    // World objects (populated externally)
    this.worldObjects = [];

    this._setupListeners();
  }

  _setupListeners() {
    // Resize
    window.addEventListener('resize', () => {
      this.sizes.width = window.innerWidth;
      this.sizes.height = window.innerHeight;
      this.sizes.pixelRatio = Math.min(window.devicePixelRatio, SCENE.maxPixelRatio);

      this.camera.resize();
      this.renderer.resize();
      this.emit('resize', this.sizes);
    });

    // Mouse move
    window.addEventListener('mousemove', (e) => {
      this.mouse.x = (e.clientX / this.sizes.width) * 2 - 1;
      this.mouse.y = -(e.clientY / this.sizes.height) * 2 + 1;
      this.mouseNDC.x = e.clientX / this.sizes.width;
      this.mouseNDC.y = e.clientY / this.sizes.height;
      this.emit('mousemove', this.mouse, this.mouseNDC);
    });
  }

  /**
   * Add a world object (must have update(time) method)
   */
  addWorld(obj) {
    this.worldObjects.push(obj);
  }

  /**
   * Remove a world object
   */
  removeWorld(obj) {
    const idx = this.worldObjects.indexOf(obj);
    if (idx > -1) this.worldObjects.splice(idx, 1);
  }

  /**
   * Set scroll progress (0 to 1)
   */
  setScroll(progress) {
    this.scrollProgress = progress;
  }

  /**
   * Single frame update — called from main loop
   */
  update() {
    const delta = this.clock.getDelta();
    const elapsed = this.clock.getElapsedTime();
    this.time.delta = delta;
    this.time.elapsed = elapsed;

    // Update camera
    this.camera.update(this.time);

    // Update all world objects
    for (const obj of this.worldObjects) {
      if (obj.update) obj.update(this.time, this.mouse, this.scrollProgress);
    }

    // Render
    this.renderer.render();
  }

  /**
   * Cleanup
   */
  destroy() {
    this.renderer.dispose();
    this.scene.clear();
    instance = null;
  }

  /**
   * Static accessor
   */
  static getInstance() {
    return instance;
  }
}
