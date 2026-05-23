/**
 * CustomCursor.js — Minimal cursor dot + ring
 * NO glass lens overlay, NO ripple rings.
 * Distortion is handled purely by WebGL post-processing.
 */

import { lerp } from '../utils/math.js';

export default class CustomCursor {
  constructor() {
    this.cursor = document.getElementById('custom-cursor');
    if (!this.cursor) return;

    this.pos = { x: 0, y: 0 };
    this.target = { x: 0, y: 0 };
    this.visible = false;

    // Check if touch device
    this.isTouch = 'ontouchstart' in window;
    if (this.isTouch) {
      this.cursor.style.display = 'none';
      return;
    }

    this._setupListeners();
    this._animate();
  }

  _setupListeners() {
    document.addEventListener('mousemove', (e) => {
      this.target.x = e.clientX;
      this.target.y = e.clientY;

      if (!this.visible) {
        this.visible = true;
        this.pos.x = e.clientX;
        this.pos.y = e.clientY;
        this.cursor.style.opacity = '1';
      }
    });

    document.addEventListener('mouseleave', () => {
      this.cursor.style.opacity = '0';
      this.visible = false;
    });
    document.addEventListener('mouseenter', () => {
      this.cursor.style.opacity = '1';
      this.visible = true;
    });

    this._setupHoverTargets();
  }

  _setupHoverTargets() {
    const hoverables = document.querySelectorAll(
      'a, button, .btn, .menu-link, .social-link, .sound-toggle, .menu-toggle, .nav-link'
    );
    hoverables.forEach(el => {
      el.addEventListener('mouseenter', () => this.cursor.classList.add('hover'));
      el.addEventListener('mouseleave', () => this.cursor.classList.remove('hover'));
    });

    const cards = document.querySelectorAll('.work-card, .showreel-card');
    cards.forEach(el => {
      el.addEventListener('mouseenter', () => {
        this.cursor.classList.add('hover-label');
        this.cursor.classList.add('hover');
      });
      el.addEventListener('mouseleave', () => {
        this.cursor.classList.remove('hover-label');
        this.cursor.classList.remove('hover');
      });
    });
  }

  refresh() {
    this._setupHoverTargets();
  }

  _animate() {
    this.pos.x = lerp(this.pos.x, this.target.x, 0.15);
    this.pos.y = lerp(this.pos.y, this.target.y, 0.15);
    this.cursor.style.transform = `translate3d(${this.pos.x}px, ${this.pos.y}px, 0)`;
    requestAnimationFrame(() => this._animate());
  }
}
