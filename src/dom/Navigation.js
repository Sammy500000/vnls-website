/**
 * Navigation.js — Header scroll behavior + nav link smooth scroll
 */

import { ANIMATION } from '../utils/constants.js';

export default class Navigation {
  constructor(smoothScroll) {
    this.smoothScroll = smoothScroll;

    // DOM elements
    this.header = document.getElementById('site-header');
    this.navLinks = document.querySelectorAll('.nav-link');

    this._setupScrollBehavior();
    this._setupNavLinks();
  }

  _setupScrollBehavior() {
    let lastScroll = 0;
    window.addEventListener('scroll', () => {
      const current = window.scrollY;
      if (current > 80) {
        this.header.classList.add('scrolled');
      } else {
        this.header.classList.remove('scrolled');
      }
      lastScroll = current;
    }, { passive: true });
  }

  _setupNavLinks() {
    this.navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const target = link.getAttribute('href');
        if (this.smoothScroll) {
          this.smoothScroll.scrollTo(target);
        } else {
          document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });
  }
}
