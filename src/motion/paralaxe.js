import { rolagem, acorda, reduzido } from './rolagem.js';

export function paralaxe() {
  if (reduzido()) return;

  const itens = [...document.querySelectorAll('[data-paralaxe]')].map(el => ({
    el,
    pai: el.parentElement,
    dir: Number(el.dataset.paralaxe) || 1,
  }));
  if (!itens.length) return;

  function atualiza() {
    const h = innerHeight;
    const meio = h / 2;
    for (const item of itens) {
      const r = item.pai.getBoundingClientRect();
      if (r.bottom < -200 || r.top > h + 200) continue;
      const dist = r.top + r.height / 2 - meio;
      const y = dist * 0.025 * item.dir;
      item.el.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
    }
    return false;
  }

  rolagem(atualiza);
  addEventListener('resize', acorda, { passive: true });
}
