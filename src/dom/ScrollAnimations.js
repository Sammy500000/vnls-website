/**
 * ScrollAnimations.js — GSAP ScrollTrigger-driven DOM animations
 * Text reveals, parallax, section transitions, scroll narrative.
 */

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ANIMATION } from '../utils/constants.js';

gsap.registerPlugin(ScrollTrigger);

export default class ScrollAnimations {
  constructor() {
    // Wait a tick for DOM to settle
    requestAnimationFrame(() => {
      this._animateHero();
      this._animateTextReveals();
      this._animateStatCounters();
      this._animateNarrative();
      this._animateShowreel();
      this._animateSections();
      this._animateScrollIndicator();
    });
  }

  _animateHero() {
    const heroWords = document.querySelectorAll('.hero .title-word');
    const heroSub = document.querySelector('.hero-subtitle');
    const heroTag = document.querySelector('.hero-tag');

    // Initial entrance animation
    const tl = gsap.timeline({ delay: 0.3 });

    // Tag line
    if (heroTag) {
      tl.fromTo(heroTag,
        { opacity: 0, x: -20 },
        { opacity: 1, x: 0, duration: 0.6, ease: ANIMATION.easeOut }
      );
    }

    // Title words — staggered clip reveal
    heroWords.forEach((word, i) => {
      tl.to(word, {
        y: 0, opacity: 1,
        duration: ANIMATION.slow,
        ease: ANIMATION.easeOut,
      }, 0.4 + i * ANIMATION.staggerSlow);
    });

    // Subtitle
    if (heroSub) {
      tl.to(heroSub, {
        opacity: 1, y: 0,
        duration: ANIMATION.medium,
        ease: ANIMATION.easeOut,
      }, '-=0.4');
    }
  }

  _animateTextReveals() {
    // All [data-animate] elements across new sections
    const elements = document.querySelectorAll(
      '.nutrition-intro [data-animate], .ground-reality [data-animate], .research [data-animate], .differentiation [data-animate], .featured-work [data-animate]'
    );

    elements.forEach(el => {
      // Check if it's a title-word (clip reveal) or a regular element
      if (el.classList.contains('title-word')) {
        gsap.to(el, {
          y: 0, opacity: 1,
          duration: ANIMATION.slow,
          ease: ANIMATION.easeOut,
          scrollTrigger: {
            trigger: el.closest('.title-line') || el,
            start: 'top 85%',
            toggleActions: 'play none none none',
          },
        });
      } else {
        gsap.to(el, {
          y: 0, opacity: 1,
          duration: ANIMATION.medium,
          ease: ANIMATION.easeOut,
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            toggleActions: 'play none none none',
          },
        });
      }
    });
  }

  _animateStatCounters() {
    const stats = document.querySelectorAll('.stat-number, .metric-number');
    stats.forEach(stat => {
      const finalText = stat.textContent;
      const numericMatch = finalText.match(/(\d+)/);
      if (!numericMatch) return;

      const target = parseInt(numericMatch[1]);
      const suffix = finalText.replace(numericMatch[1], '');

      stat.textContent = '0' + suffix;

      ScrollTrigger.create({
        trigger: stat,
        start: 'top 85%',
        onEnter: () => {
          gsap.to({ val: 0 }, {
            val: target,
            duration: 2,
            ease: 'power2.out',
            onUpdate: function () {
              stat.textContent = Math.round(this.targets()[0].val) + suffix;
            },
          });
        },
        once: true,
      });
    });
  }

  /**
   * Scroll-driven narrative for "Why We Exist" section.
   * 4 statements fade in/out sequentially as user scrolls through 400vh.
   */
  _animateNarrative() {
    const section = document.getElementById('why-we-exist');
    if (!section) return;

    const statements = section.querySelectorAll('.narrative-statement');
    const cta = section.querySelector('.narrative-cta');
    const count = statements.length; // 4

    // Master timeline driven by scroll
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.8,
        pin: false, // We use CSS sticky instead
      },
    });

    // Each statement gets ~25% of the scroll
    statements.forEach((stmt, i) => {
      const startPct = i / count;
      const peakPct = (i + 0.3) / count;
      const endPct = (i + 0.85) / count;

      if (i === 0) {
        // First statement starts visible
        tl.fromTo(stmt,
          { opacity: 1, y: 0 },
          { opacity: 0, y: -40, duration: endPct - peakPct },
          peakPct
        );
      } else if (i === count - 1) {
        // Last statement: fade in and stay
        tl.fromTo(stmt,
          { opacity: 0, y: 40 },
          { opacity: 1, y: 0, duration: peakPct - startPct },
          startPct
        );
      } else {
        // Middle statements: fade in, then fade out
        tl.fromTo(stmt,
          { opacity: 0, y: 40 },
          { opacity: 1, y: 0, duration: peakPct - startPct },
          startPct
        );
        tl.to(stmt,
          { opacity: 0, y: -40, duration: endPct - peakPct },
          peakPct
        );
      }
    });

    // CTA fades in at the very end
    if (cta) {
      tl.fromTo(cta,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.1 },
        0.88
      );
    }
  }

  _animateShowreel() {
    const card = document.getElementById('showreel-card');
    if (!card) return;

    // Showreel card scales from compact to full-width on scroll
    gsap.fromTo(card,
      { borderRadius: '20px' },
      {
        borderRadius: '0px',
        scrollTrigger: {
          trigger: '#showreel',
          start: 'top 60%',
          end: 'center center',
          scrub: 1,
        },
      }
    );
  }

  _animateSections() {
    // Parallax on section headers
    const sectionTitles = document.querySelectorAll('.section-title');
    sectionTitles.forEach(title => {
      gsap.to(title, {
        y: -30,
        scrollTrigger: {
          trigger: title,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1,
        },
      });
    });
  }

  _animateScrollIndicator() {
    const indicator = document.getElementById('scroll-indicator');
    if (!indicator) return;

    gsap.to(indicator, {
      opacity: 0,
      y: -20,
      scrollTrigger: {
        trigger: '#hero',
        start: 'top top',
        end: '20% top',
        scrub: 1,
      },
    });
  }
}
