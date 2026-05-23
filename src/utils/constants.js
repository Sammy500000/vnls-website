/**
 * constants.js — Design tokens & configuration for Valencia Nutrition Ltd
 * Central source of truth for colors, breakpoints, and animation presets.
 */

// ─── Color Palette ───
export const COLORS = {
  // Primary brand — Light mode
  bg:           '#efefef',
  bgAlt:        '#e4e4e8',
  bgElevated:   '#d8d8dc',
  
  // Accent — Purple
  accent:       '#8745c8',
  accentLight:  '#a66de0',
  accentDim:    '#6b2fa8',
  
  // Text — Dark text on light background
  textPrimary:  '#1a1a1f',
  textSecondary:'#5a5a64',
  textMuted:    '#9a9aa0',
  
  // 3D Scene colors (Three.js Color hex)
  hero3D: {
    primary:    0x8745c8,
    secondary:  0x7a3cb8,
    ambient:    0xe8e0f0,
    light1:     0xffffff,
    light2:     0x8745c8,
    light3:     0x9955d6,
  },
  
  // Particle palette — purples & lavenders
  particles: [0x8745c8, 0xa66de0, 0xc490ff, 0x6b2fa8, 0xd4b8f0],
  
  // Ribbon — Energy filament (brand purple #8745c8)
  ribbon: {
    color:      0x8745c8,   // Primary emissive
    coreColor:  0xc490ff,   // Hot core lavender-white
    glowColor:  0x5a2d8c,   // Atmospheric scatter
  }
};

// ─── Typography ───
export const FONTS = {
  heading: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
  body:    "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
  mono:    "'JetBrains Mono', 'Fira Code', monospace",
};

// ─── Breakpoints ───
export const BREAKPOINTS = {
  mobile:  480,
  tablet:  768,
  desktop: 1024,
  wide:    1440,
  ultra:   1920,
};

// ─── Animation Presets ───
export const ANIMATION = {
  // GSAP easings
  easeOut:     'power3.out',
  easeInOut:   'power2.inOut',
  easeSmooth:  'expo.out',
  easeBounce:  'back.out(1.2)',
  
  // Durations (seconds)
  fast:     0.3,
  medium:   0.6,
  slow:     1.0,
  verySlow: 1.8,
  
  // Stagger
  stagger:      0.08,
  staggerFast:  0.04,
  staggerSlow:  0.15,
};

// ─── 3D Scene Config ───
export const SCENE = {
  // Camera
  fov:        35,
  near:       0.1,
  far:        200,
  cameraZ:    6,
  
  // Hero morph shape
  heroRadius:     1.2,
  heroDetail:     128,
  heroNoiseScale: 0.8,
  heroNoiseSpeed: 0.15,
  heroNoiseAmp:   0.35,
  
  // Ribbon — Energy filament (thin, smooth)
  ribbonSegments: 1200,
  ribbonRadius:   0.14,
  ribbonRadialSegs: 64,
  
  // Particles
  particleCount:  3000,
  particleSize:   3.0,
  particleSpread: 15,
  
  // Floating stickers
  stickerCount:   12,
  stickerSpread:  8,
  
  // Performance
  maxPixelRatio:  2,
};

// ─── Section IDs ───
export const SECTIONS = [
  'hero',
  'nutrition-intro',
  'why-we-exist',
  'ground-reality',
  'research',
  'differentiation',
  'showreel',
  'featured-work',
];

// ─── Blog Data (3 entries for Featured section) ───
export const BLOGS = [
  {
    id: 1,
    title: 'Why Trimester-Specific Nutrition Matters',
    category: 'Pregnancy',
    readTime: '3 min read',
    description: 'Understanding the unique nutritional demands of each stage of pregnancy.',
    color: '#8745c8',
  },
  {
    id: 2,
    title: 'Iron Deficiency in Rural India',
    category: 'Pregnancy',
    readTime: '3 min read',
    description: 'How anemia impacts maternal and infant health across underserved communities.',
    color: '#a66de0',
  },
  {
    id: 3,
    title: 'From Lab to Mother: Our Formulation Journey',
    category: 'Pregnancy',
    readTime: '3 min read',
    description: 'The science and heart behind creating nutrition solutions for Indian mothers.',
    color: '#6b2fa8',
  },
];
