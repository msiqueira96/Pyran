// Paralaxe nas fotos (.foto > img[data-desliza]) e nas marcas d'água PYRAN (.agua[data-desliza])
// tanto no desktop quanto no celular (desativada apenas com prefers-reduced-motion).
import { aoRolar, redesenha, reduzido } from './rolagem.js';

export function paralaxe() {
  if (reduzido()) return;

  const itens = [...document.querySelectorAll('[data-desliza]')].map(el => {
    const moldura = el.closest('.foto');
    return {
      el,
      moldura,
      alvo: moldura || el.parentElement,
      forca: Number(el.dataset.desliza) || 1,
      perto: false,
    };
  });
  if (!itens.length) return;

  const io = new IntersectionObserver(
    entradas => {
      for (const e of entradas) {
        for (const it of itens) {
          if (it.alvo === e.target) it.perto = e.isIntersecting;
        }
      }
      redesenha();
    },
    { rootMargin: '25% 0px 25% 0px' }
  );
  new Set(itens.map(i => i.alvo)).forEach(a => io.observe(a));

  const mqMobile = matchMedia('(max-width: 767px)');

  aoRolar(() => {
    const vh = innerHeight;
    const fator = mqMobile.matches ? 0.75 : 1;
    const medidas = itens.map(it => {
      if (!it.perto) return null;
      const r = it.alvo.getBoundingClientRect();
      return Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2)));
    });
    itens.forEach((it, k) => {
      const p = medidas[k];
      if (p === null) return;
      it.el.style.translate = it.moldura
        ? `0 ${(-p * 5.2 * it.forca * fator).toFixed(2)}%`
        : `0 ${(p * it.forca * fator).toFixed(1)}px`;
    });
  });
}
