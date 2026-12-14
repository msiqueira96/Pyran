// Arquivo único de configuração para todas as animações, distâncias, tempos e breakpoints.
export const MOTION = {
  breakpoints: {
    desktop: '(min-width: 768px)',
    mobile: '(max-width: 767px)',
    reduced: '(prefers-reduced-motion: reduce)',
  },
  lenis: {
    lerp: 0.075,
    wheelMultiplier: 0.75,
  },
  cortina: {
    dimOpacity: 0.36,
    scaleOut: 0.97,
  },
  hero: {
    lineDuration: 0.85,
    lineStagger: 0.12,
    ease: 'power3.out',
    subDelay: 0.32,
    pillStagger: 0.08,
  },
  reveal: {
    start: 'top 80%',
    lineDuration: 0.8,
    lineStagger: 0.12,
    fadeDuration: 0.75,
    fadeY: 24,
    cardStagger: 0.1,
    counterDuration: 1.5,
    ease: 'power3.out',
  },
  parallax: {
    imgHeightPercent: 115,
    imgFromY: -7,
    imgToY: 0,
    watermarkFromY: -10,
    watermarkToY: 10,
    floatCardY: -18,
  },
  nav: {
    hideDelta: 10,
    minScrollHide: 120,
    duration: 0.35,
  },
  depoimentos: {
    autoIntervalMs: 4000,
  },
};
