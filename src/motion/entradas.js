import { reduzido } from './rolagem.js';

export function entradas() {
  const itens = [...document.querySelectorAll('.entra')];
  if (!itens.length) return;

  if (reduzido() || !('IntersectionObserver' in window)) {
    itens.forEach(el => el.classList.add('is-in'));
    return;
  }

  const obs = new IntersectionObserver(
    entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-in');
        obs.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -15% 0px', threshold: 0.01 }
  );

  for (const el of itens) obs.observe(el);
}
