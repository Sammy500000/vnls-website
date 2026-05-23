/**
 * SmoothScroll.js — Lenis smooth scroll integration with GSAP ScrollTrigger
 */

import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default class SmoothScroll {
  constructor() {
    this.lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 2,
    });

    // Sync Lenis with GSAP ScrollTrigger
    this.lenis.on('scroll', ScrollTrigger.update);

    gsap.ticker.add((time) => {
      this.lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);

    // Store scroll progress (0 to 1)
    this.progress = 0;
    this.lenis.on('scroll', ({ progress }) => {
      this.progress = progress;
    });
  }

  /**
   * Scroll to a target element or position
   */
  scrollTo(target, options = {}) {
    this.lenis.scrollTo(target, {
      offset: 0,
      duration: 1.5,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      ...options,
    });
  }

  /**
   * Stop scrolling
   */
  stop() {
    this.lenis.stop();
  }

  /**
   * Resume scrolling
   */
  start() {
    this.lenis.start();
  }

  destroy() {
    this.lenis.destroy();
  }
}
