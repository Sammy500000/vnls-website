/**
 * product-page.js — Cinematic Product Showcase Controller
 *
 * Shared by both NutriCare and BioVital product pages.
 * Reads product identity from body[data-product] and body[data-accent].
 *
 * Features:
 *   - Cinematic GSAP load sequence
 *   - Floating product with mouse-reactive 3D tilt
 *   - Card parallax on mouse
 *   - Animated background canvas (gradient + caustics)
 *   - Floating particle system
 */

import './product-page.css';
import gsap from 'gsap';

class ProductPage {
  constructor() {
    // Read product identity from body
    this.product = document.body.dataset.product;
    this.accent = document.body.dataset.accent || '#8745c8';
    this.accentRgb = document.body.dataset.accentRgb || '135,69,200';

    // Set CSS custom properties
    document.documentElement.style.setProperty('--product-accent', this.accent);
    document.documentElement.style.setProperty('--product-accent-rgb', this.accentRgb);

    // Elements
    this.productFloat = document.getElementById('product-float');
    this.productCenter = document.getElementById('product-center');
    this.cards = document.querySelectorAll('.feature-card');
    this.leftCards = document.querySelectorAll('.feature-left .feature-card');
    this.rightCards = document.querySelectorAll('.feature-right .feature-card');
    this.ctaWrap = document.querySelector('.product-cta-wrap');
    this.canvas = document.getElementById('product-bg-canvas');

    // State
    this.mouse = { x: 0, y: 0 };
    this.smoothMouse = { x: 0, y: 0 };
    this.rafId = null;

    this._setupBackground();
    this._spawnParticles();
    this._bindEvents();
    this._playEntryAnimation();
    this._startFloatLoop();
  }

  /**
   * Animated background — dark gradient with slow moving caustic pattern
   */
  _setupBackground() {
    if (!this.canvas) return;
    const ctx = this.canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio, 2);

    const resize = () => {
      this.canvas.width = window.innerWidth * dpr;
      this.canvas.height = window.innerHeight * dpr;
      this.canvas.style.width = window.innerWidth + 'px';
      this.canvas.style.height = window.innerHeight + 'px';
      ctx.scale(dpr, dpr);
    };
    resize();
    window.addEventListener('resize', resize);

    // Parse accent color
    const [r, g, b] = this.accentRgb.split(',').map(Number);

    const drawBg = (t) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      // Deep gradient base
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.4, 0, w * 0.5, h * 0.5, w * 0.8);
      grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.06)`);
      grad.addColorStop(0.5, 'rgba(12, 8, 20, 0.95)');
      grad.addColorStop(1, '#08060c');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Subtle moving caustic shapes
      for (let i = 0; i < 3; i++) {
        const cx = w * (0.3 + i * 0.2) + Math.sin(t * 0.0003 + i * 2) * 80;
        const cy = h * (0.3 + i * 0.15) + Math.cos(t * 0.0004 + i) * 60;
        const radius = 200 + Math.sin(t * 0.0005 + i * 1.5) * 50;

        const caustic = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
        caustic.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.04)`);
        caustic.addColorStop(1, 'transparent');
        ctx.fillStyle = caustic;
        ctx.fillRect(0, 0, w, h);
      }

      requestAnimationFrame(() => drawBg(performance.now()));
    };

    drawBg(0);
  }

  /**
   * Spawn floating particles
   */
  _spawnParticles() {
    const container = document.getElementById('particles-layer');
    if (!container) return;

    for (let i = 0; i < 30; i++) {
      const p = document.createElement('div');
      p.className = 'particle';
      p.style.left = Math.random() * 100 + '%';
      p.style.width = p.style.height = (2 + Math.random() * 3) + 'px';
      p.style.animationDuration = (8 + Math.random() * 12) + 's';
      p.style.animationDelay = (Math.random() * 10) + 's';
      container.appendChild(p);
    }
  }

  _bindEvents() {
    window.addEventListener('mousemove', (e) => {
      this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
    });
  }

  /**
   * Cinematic entry — GSAP timeline
   */
  _playEntryAnimation() {
    const tl = gsap.timeline({ delay: 0.3 });

    // Phase 1: Product emerges
    tl.to(this.productCenter, {
      opacity: 1,
      duration: 1.2,
      ease: 'power2.out',
    }, 0);

    tl.fromTo(this.productFloat, {
      y: 60,
      scale: 0.9,
    }, {
      y: 0,
      scale: 1,
      duration: 1.6,
      ease: 'power3.out',
    }, 0);

    // Phase 2: Left cards slide in
    this.leftCards.forEach((card, i) => {
      tl.to(card, {
        opacity: 1,
        x: 0,
        duration: 0.7,
        ease: 'power2.out',
      }, 1.0 + i * 0.15);
    });

    // Phase 3: Right cards slide in
    this.rightCards.forEach((card, i) => {
      tl.to(card, {
        opacity: 1,
        x: 0,
        duration: 0.7,
        ease: 'power2.out',
      }, 1.2 + i * 0.15);
    });

    // Phase 4: CTA fades in
    tl.to(this.ctaWrap, {
      opacity: 1,
      duration: 0.6,
      ease: 'power2.out',
    }, 2.0);
  }

  /**
   * Per-frame: product float + mouse tilt + card parallax
   */
  _startFloatLoop() {
    const lerp = (a, b, f) => a + (b - a) * f;

    const loop = () => {
      this.rafId = requestAnimationFrame(loop);
      const t = performance.now() / 1000;

      // Smooth mouse
      this.smoothMouse.x = lerp(this.smoothMouse.x, this.mouse.x, 0.05);
      this.smoothMouse.y = lerp(this.smoothMouse.y, this.mouse.y, 0.05);

      // ─── Product floating ───
      if (this.productFloat) {
        const floatY = Math.sin(t * 0.4) * 12;
        const floatRotY = Math.sin(t * 0.2) * 2;
        const tiltX = this.smoothMouse.y * -6;
        const tiltY = this.smoothMouse.x * 6;

        this.productFloat.style.transform = `
          translateY(${floatY}px)
          rotateX(${tiltX}deg)
          rotateY(${tiltY + floatRotY}deg)
        `;
      }

      // ─── Card parallax ───
      this.leftCards.forEach((card, i) => {
        const factor = 0.03 + i * 0.01;
        const px = this.smoothMouse.x * -20 * factor;
        const py = this.smoothMouse.y * -15 * factor;
        card.style.transform = `translate(${px}px, ${py}px)`;
      });

      this.rightCards.forEach((card, i) => {
        const factor = 0.03 + i * 0.01;
        const px = this.smoothMouse.x * 20 * factor;
        const py = this.smoothMouse.y * -15 * factor;
        card.style.transform = `translate(${px}px, ${py}px)`;
      });
    };

    requestAnimationFrame(loop);
  }

  dispose() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
  }
}

// ─── Boot ───
document.addEventListener('DOMContentLoaded', () => {
  new ProductPage();
});
