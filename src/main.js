/**
 * main.js — Application Orchestrator
 * Initializes all systems: 3D Experience, Smooth Scroll, DOM interactions.
 * Coordinates the render loop between Three.js, Lenis, and GSAP.
 */

import './style.css';

import Experience from './core/Experience.js';
import SmoothScroll from './core/SmoothScroll.js';
import HeroProducts from './dom/HeroProducts.js';
import RibbonSpline from './world/RibbonSpline.js';
import ParticleField from './world/ParticleField.js';
import FloatingStickers from './world/FloatingStickers.js';
import Navigation from './dom/Navigation.js';
import CustomCursor from './dom/CustomCursor.js';
import ScrollAnimations from './dom/ScrollAnimations.js';
import SoundToggle from './dom/SoundToggle.js';
import { BLOGS } from './utils/constants.js';

class App {
  constructor() {
    this._injectBlogCards();
    this._init();
  }

  _init() {
    // ─── Canvas & 3D Experience ───
    const canvas = document.getElementById('webgl-canvas');
    this.experience = new Experience(canvas);

    // ─── 3D World Objects (WebGL: cord, particles, stickers) ───
    this.ribbon = new RibbonSpline(this.experience);
    this.particles = new ParticleField(this.experience);
    this.stickers = new FloatingStickers(this.experience);

    // ─── DOM-based Hero Products (CSS 3D + GSAP) ───
    this.heroProducts = new HeroProducts();

    // ─── Smooth Scroll ───
    this.smoothScroll = new SmoothScroll();

    // ─── DOM Systems ───
    this.navigation = new Navigation(this.smoothScroll);
    this.cursor = new CustomCursor();
    this.scrollAnimations = new ScrollAnimations();
    this.soundToggle = new SoundToggle();

    // Re-bind cursor after dynamic content
    if (this.cursor.refresh) this.cursor.refresh();

    // ─── Main Render Loop ───
    this._startLoop();
  }

  /**
   * Inject blog cards into the work grid (3 cards only)
   */
  _injectBlogCards() {
    const grid = document.getElementById('work-grid');
    if (!grid) return;

    grid.innerHTML = BLOGS.map(blog => `
      <article class="work-card" data-blog-id="${blog.id}">
        <div class="work-card-visual">
          <div class="work-card-color" style="background: ${blog.color}"></div>
        </div>
        <div class="work-card-info">
          <div class="work-card-meta">
            <span class="work-card-category">${blog.category}</span>
            <span class="work-card-year">${blog.readTime}</span>
          </div>
          <h3 class="work-card-title">${blog.title}</h3>
          <p class="work-card-desc">${blog.description}</p>
        </div>
      </article>
    `).join('');
  }

  /**
   * Unified render loop — coordinates all systems per frame
   */
  _startLoop() {
    const loop = () => {
      // Sync scroll progress to 3D experience
      if (this.smoothScroll) {
        this.experience.setScroll(this.smoothScroll.progress);
      }

      // Update 3D world
      this.experience.update();

      requestAnimationFrame(loop);
    };

    requestAnimationFrame(loop);
  }
}

// ─── Boot ───
document.addEventListener('DOMContentLoaded', () => {
  new App();
});