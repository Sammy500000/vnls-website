/**
 * HeroProducts.js — Immersive Maternal Product Showcase
 *
 * Handles:
 *   - Cinematic GSAP entry animation (products rise, texts fade, cords appear)
 *   - 3D mouse-tracking tilt on hover
 *   - Idle sine-based floating motion
 *   - Benefit text parallax with cursor
 *   - Umbilical cord mouse-reactive sway
 *   - Scroll-driven fade out
 *   - Navbar dark mode toggle
 */

import gsap from 'gsap';
import { lerp } from '../utils/math.js';

export default class HeroProducts {
  constructor() {
    // DOM elements
    this.stage = document.getElementById('hero-stage');
    this.product1 = document.getElementById('product-1');
    this.product2 = document.getElementById('product-2');
    this.heroSection = document.getElementById('hero');

    // New elements
    this.heroTexts = document.querySelectorAll('.hero-text');
    this.centralLabel = document.querySelector('.hero-central-label');

    if (!this.stage || !this.product1 || !this.product2) return;

    this.products = [this.product1, this.product2];

    // State
    this.mouse = { x: 0, y: 0 };
    this.smoothMouse = { x: 0, y: 0 };
    this.isReady = false;
    this.idlePhase = 0;
    this.rafId = null;

    // Per-product hover state
    this.productStates = this.products.map(() => ({
      tiltX: 0,
      tiltY: 0,
      targetTiltX: 0,
      targetTiltY: 0,
      hovered: false,
      floatOffset: Math.random() * Math.PI * 2,
    }));

    this._bindEvents();
    this._playEntryAnimation();
    this._startIdleLoop();
  }



  _bindEvents() {
    // Global mouse tracking
    window.addEventListener('mousemove', (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
    });

    // Per-product hover detection
    this.products.forEach((product, i) => {
      product.addEventListener('mouseenter', () => {
        this.productStates[i].hovered = true;
      });
      product.addEventListener('mouseleave', () => {
        this.productStates[i].hovered = false;
        this.productStates[i].targetTiltX = 0;
        this.productStates[i].targetTiltY = 0;
      });
    });

    // Scroll fade
    window.addEventListener('scroll', () => this._handleScroll(), { passive: true });
  }

  /**
   * Cinematic entry: products rise, texts fade, cords appear
   */
  _playEntryAnimation() {
    const tl = gsap.timeline({ delay: 0.5 });

    // Product 1 (MATRUSNEHA) — rises first, tilted counterclockwise
    tl.to(this.product1, {
      opacity: 1,
      y: 0,
      rotateX: 0,
      rotateZ: -4,
      duration: 1.8,
      ease: 'power3.out',
    }, 0);

    // Product 2 (GARBHIKA) — rises with slight stagger, tilted clockwise
    tl.to(this.product2, {
      opacity: 1,
      y: 0,
      rotateX: 0,
      rotateZ: 5,
      duration: 1.8,
      ease: 'power3.out',
    }, 0.3);

    // Benefit texts — fade up
    this.heroTexts.forEach((text, i) => {
      tl.to(text, {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: 'power2.out',
      }, 1.2 + i * 0.15);
    });



    // Central label
    if (this.centralLabel) {
      tl.to(this.centralLabel, {
        opacity: 1,
        duration: 0.6,
        ease: 'power2.out',
      }, 2.0);
    }

    // Mark ready for idle motion
    tl.call(() => {
      this.isReady = true;
    }, null, 2.2);
  }

  /**
   * Per-frame idle loop: floating + mouse tilt + text parallax + cord sway
   */
  _startIdleLoop() {
    const loop = () => {
      this.rafId = requestAnimationFrame(loop);
      if (!this.isReady) return;

      const t = performance.now() / 1000;
      this.idlePhase = t;

      // Smooth mouse (normalized -1 to 1)
      const normX = (this.mouse.x / window.innerWidth) * 2 - 1;
      const normY = (this.mouse.y / window.innerHeight) * 2 - 1;
      this.smoothMouse.x = lerp(this.smoothMouse.x, normX, 0.06);
      this.smoothMouse.y = lerp(this.smoothMouse.y, normY, 0.06);

      // ─── Products ───
      this.products.forEach((product, i) => {
        const state = this.productStates[i];
        const phase = state.floatOffset;

        // Idle floating
        const floatY = Math.sin(t * 0.4 + phase) * 10;
        const floatX = Math.sin(t * 0.25 + phase * 1.7) * 4;
        const floatRotZ = Math.sin(t * 0.2 + phase * 0.8) * 0.6;

        // Mouse tilt (only when hovered)
        if (state.hovered) {
          const rect = product.getBoundingClientRect();
          const centerX = rect.left + rect.width / 2;
          const centerY = rect.top + rect.height / 2;
          const relX = (this.mouse.x - centerX) / (rect.width / 2);
          const relY = (this.mouse.y - centerY) / (rect.height / 2);

          state.targetTiltX = -relY * 8;
          state.targetTiltY = relX * 8;
        }

        state.tiltX = lerp(state.tiltX, state.targetTiltX, 0.08);
        state.tiltY = lerp(state.tiltY, state.targetTiltY, 0.08);

        // Hover lift
        const hoverZ = state.hovered ? 30 : 0;
        const hoverScale = state.hovered ? 1.04 : 1.0;

        // Compose transform
        const baseRotZ = i === 0 ? -4 : 5;
        product.style.transform = `
          translateY(${floatY}px)
          translateX(${floatX}px)
          translateZ(${hoverZ}px)
          rotateX(${state.tiltX}deg)
          rotateY(${state.tiltY}deg)
          rotateZ(${baseRotZ + floatRotZ}deg)
          scale(${hoverScale})
        `;
      });


    };

    requestAnimationFrame(loop);
  }

  /**
   * Fade products as user scrolls past hero
   */
  _handleScroll() {
    if (!this.heroSection) return;
    const rect = this.heroSection.getBoundingClientRect();
    const progress = Math.max(0, Math.min(1, -rect.top / (rect.height * 0.6)));

    const opacity = Math.max(0, 1 - progress * 1.5);
    const translateY = progress * -40;

    this.stage.style.opacity = opacity;
    this.stage.style.transform = `translateY(${translateY}px)`;
  }

  dispose() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
  }
}
