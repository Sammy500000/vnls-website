/**
 * Renderer.js — Three-pass WebGL Renderer with Ping-Pong Ripple Simulation
 *
 * Pipeline:
 *   Pass 0: GPU wave simulation (ping-pong FBOs) — 2D wave equation + cursor splash
 *   Pass 1: Render 3D scene to offscreen FBO
 *   Pass 2: Composite — scene texture + ripple displacement → screen
 *
 * This replicates the Lusion.co liquid glass cursor distortion.
 */

import * as THREE from 'three';
import rippleVertexShader from '../../shaders/ripple/vertex.glsl';
import rippleFragmentShader from '../../shaders/ripple/fragment.glsl';
import simulationFragmentShader from '../../shaders/ripple/simulation.glsl';
import { lerp } from '../utils/math.js';

export default class Renderer {
  constructor(experience) {
    this.experience = experience;
    this.canvas = experience.canvas;
    this.sizes = experience.sizes;
    this.scene = experience.scene;
    this.camera = experience.camera;

    // Smoothed mouse (0-1 range, UV space)
    this.smoothMouse = new THREE.Vector2(0.5, 0.5);
    this.prevMouse = new THREE.Vector2(0.5, 0.5);
    this.mouseSpeed = 0;

    this._createInstance();
    this._createSceneFBO();
    this._createRippleFBOs();
    this._createSimulationPass();
    this._createCompositePass();
  }

  _createInstance() {
    this.instance = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });

    this.instance.setSize(this.sizes.width, this.sizes.height);
    this.instance.setPixelRatio(this.sizes.pixelRatio);
    this.instance.toneMapping = THREE.ACESFilmicToneMapping;
    this.instance.toneMappingExposure = 1.2;
    this.instance.outputColorSpace = THREE.SRGBColorSpace;
  }

  /**
   * Scene render targets — captures the 3D world
   */
  _createSceneFBO() {
    const w = this.sizes.width * this.sizes.pixelRatio;
    const h = this.sizes.height * this.sizes.pixelRatio;

    const fboOptions = {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      type: THREE.HalfFloatType,
      samples: 8, // Enable MSAA for perfectly smooth edges
    };

    this.sceneFBO = new THREE.WebGLRenderTarget(w, h, fboOptions);
    this.cordFBO = new THREE.WebGLRenderTarget(w, h, fboOptions);
  }

  /**
   * Ping-pong FBOs for GPU wave simulation.
   * Lower resolution (512x512) for performance + natural smoothing.
   */
  _createRippleFBOs() {
    const simRes = 512;
    const fboOptions = {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      type: THREE.FloatType,
    };

    this.rippleFBOs = [
      new THREE.WebGLRenderTarget(simRes, simRes, fboOptions),
      new THREE.WebGLRenderTarget(simRes, simRes, fboOptions),
    ];
    this.currentRipple = 0;
    this.simResolution = simRes;
  }

  /**
   * Pass 0: Wave simulation shader (reads previous state, outputs next state)
   */
  _createSimulationPass() {
    this.simCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.simScene = new THREE.Scene();

    this.simUniforms = {
      uPrevState:  { value: null },
      uMouse:      { value: new THREE.Vector2(0.5, 0.5) },
      uMouseSpeed: { value: 0 },
      uTexelSize:  { value: new THREE.Vector2(1.0 / this.simResolution, 1.0 / this.simResolution) },
      uDamping:    { value: 0.975 },
      uSplash:     { value: 0 },
    };

    const simMaterial = new THREE.ShaderMaterial({
      vertexShader: rippleVertexShader,
      fragmentShader: simulationFragmentShader,
      uniforms: this.simUniforms,
      depthTest: false,
      depthWrite: false,
    });

    const simGeometry = new THREE.PlaneGeometry(2, 2);
    this.simQuad = new THREE.Mesh(simGeometry, simMaterial);
    this.simScene.add(this.simQuad);
  }

  /**
   * Pass 2: Composite shader (scene + ripple → screen)
   */
  _createCompositePass() {
    this.postCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    
    // Main distorted composite
    this.postScene = new THREE.Scene();

    this.postUniforms = {
      uScene:      { value: null },
      uRipple:     { value: null },
      uMouse:      { value: new THREE.Vector2(0.5, 0.5) },
      uTime:       { value: 0 },
      uResolution: { value: new THREE.Vector2(this.sizes.width, this.sizes.height) },
      uTexelSize:  { value: new THREE.Vector2(1.0 / this.simResolution, 1.0 / this.simResolution) },
      uMouseSpeed: { value: 0 },
    };

    const postMaterial = new THREE.ShaderMaterial({
      vertexShader: rippleVertexShader,
      fragmentShader: rippleFragmentShader,
      uniforms: this.postUniforms,
      depthTest: false,
      depthWrite: false,
    });

    const postGeometry = new THREE.PlaneGeometry(2, 2);
    this.postQuad = new THREE.Mesh(postGeometry, postMaterial);
    this.postScene.add(this.postQuad);

    // Clean cord composite
    this.cordScene = new THREE.Scene();
    this.cordUniforms = {
      uTexture: { value: null }
    };

    const cordMaterial = new THREE.ShaderMaterial({
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uTexture;
        varying vec2 vUv;
        void main() {
          vec4 color = texture2D(uTexture, vUv);
          if (color.a < 0.01) discard;
          gl_FragColor = color;
        }
      `,
      uniforms: this.cordUniforms,
      depthTest: false,
      depthWrite: false,
      transparent: true,
      blending: THREE.NormalBlending
    });

    this.cordQuad = new THREE.Mesh(postGeometry, cordMaterial);
    this.cordScene.add(this.cordQuad);
  }

  resize() {
    this.instance.setSize(this.sizes.width, this.sizes.height);
    this.instance.setPixelRatio(this.sizes.pixelRatio);

    // Resize scene FBO
    const w = this.sizes.width * this.sizes.pixelRatio;
    const h = this.sizes.height * this.sizes.pixelRatio;
    this.sceneFBO.setSize(w, h);
    this.cordFBO.setSize(w, h);

    // Update composite uniforms
    this.postUniforms.uResolution.value.set(this.sizes.width, this.sizes.height);
  }

  render() {
    const mouse = this.experience.mouseNDC;
    const time = this.experience.time;

    // ─── Smooth mouse interpolation (cinematic lag) ───
    this.smoothMouse.x = lerp(this.smoothMouse.x, mouse.x, 0.08);
    this.smoothMouse.y = lerp(this.smoothMouse.y, 1.0 - mouse.y, 0.08);

    // ─── Velocity calculation ───
    const dx = this.smoothMouse.x - this.prevMouse.x;
    const dy = this.smoothMouse.y - this.prevMouse.y;
    this.mouseSpeed = Math.sqrt(dx * dx + dy * dy);
    const isMoving = this.mouseSpeed > 0.0003;

    // ══════════════════════════════════════════
    // PASS 0: GPU Wave Simulation (ping-pong)
    // ══════════════════════════════════════════
    const readFBO = this.rippleFBOs[this.currentRipple];
    const writeFBO = this.rippleFBOs[1 - this.currentRipple];

    this.simUniforms.uPrevState.value = readFBO.texture;
    this.simUniforms.uMouse.value.set(this.smoothMouse.x, this.smoothMouse.y);
    this.simUniforms.uMouseSpeed.value = Math.min(this.mouseSpeed * 20, 1.0);
    this.simUniforms.uSplash.value = isMoving ? 1.0 : 0.0;

    this.instance.setRenderTarget(writeFBO);
    this.instance.render(this.simScene, this.simCamera);

    // Swap
    this.currentRipple = 1 - this.currentRipple;

    // ══════════════════════════════════════════
    // PASS 1: Render main scene (Layer 0 only)
    // ══════════════════════════════════════════
    this.camera.instance.layers.set(0);
    this.instance.setRenderTarget(this.sceneFBO);
    this.instance.clear();
    this.instance.render(this.scene, this.camera.instance);

    // ══════════════════════════════════════════
    // PASS 2: Render cord cleanly (Layer 1 only)
    // ══════════════════════════════════════════
    this.camera.instance.layers.set(1);
    this.instance.setRenderTarget(this.cordFBO);
    this.instance.clear();
    this.instance.render(this.scene, this.camera.instance);

    // ══════════════════════════════════════════
    // PASS 3: Apply water-glass distortion to screen
    // ══════════════════════════════════════════
    this.postUniforms.uScene.value = this.sceneFBO.texture;
    this.postUniforms.uRipple.value = this.rippleFBOs[this.currentRipple].texture;
    this.postUniforms.uMouse.value.set(this.smoothMouse.x, this.smoothMouse.y);
    this.postUniforms.uTime.value = time.elapsed;
    this.postUniforms.uMouseSpeed.value = Math.min(this.mouseSpeed * 20, 1.0);

    this.instance.setRenderTarget(null);
    this.instance.autoClear = true;
    this.instance.render(this.postScene, this.postCamera);

    // ══════════════════════════════════════════
    // PASS 4: Composite cord on top without distortion
    // ══════════════════════════════════════════
    this.cordUniforms.uTexture.value = this.cordFBO.texture;
    this.instance.autoClear = false;
    this.instance.render(this.cordScene, this.postCamera);
    this.instance.autoClear = true;

    // Store previous mouse
    this.prevMouse.x = this.smoothMouse.x;
    this.prevMouse.y = this.smoothMouse.y;
  }

  dispose() {
    this.sceneFBO.dispose();
    this.cordFBO.dispose();
    this.rippleFBOs[0].dispose();
    this.rippleFBOs[1].dispose();
    this.simQuad.geometry.dispose();
    this.simQuad.material.dispose();
    this.postQuad.geometry.dispose();
    this.postQuad.material.dispose();
    this.cordQuad.geometry.dispose();
    this.cordQuad.material.dispose();
    this.instance.dispose();
  }
}
