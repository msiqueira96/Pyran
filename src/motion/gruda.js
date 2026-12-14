// Camadas em cortina (.gruda): a seção prende ao chegar no limite de leitura e a seguinte sobe por cima.
// O rodapé (.rodape) fica preso por baixo de <main> quando cabe inteiro na viewport (.rodape--por-baixo).
import { aoRolar, topoDe, reduzido } from './rolagem.js';

export function gruda() {
  const todas = [...document.querySelectorAll('.gruda')];
  const itens = todas
    .filter(el => !el.matches('[data-voo]'))
    .map(el => {
      const veu = document.createElement('div');
      veu.className = 'veu';
      veu.setAttribute('aria-hidden', 'true');
      el.append(veu);
      return {
        el,
        veu,
        inicio: 0,
        forca: el.classList.contains('s-noite') ? 0.5 : 0.26,
        c: -1,
      };
    });
  const rodape = document.querySelector('.rodape');

  function mede() {
    for (const el of todas) el.style.setProperty('--alt', `${el.offsetHeight}px`);
    for (const it of itens) {
      const topo = topoDe(it.el);
      it.inicio = Math.max(topo, topo + it.el.offsetHeight - innerHeight);
      it.c = -1;
    }
    if (rodape) {
      rodape.classList.toggle('rodape--por-baixo', rodape.offsetHeight <= innerHeight);
    }
    desenha(window.scrollY);
  }

  function desenha(y) {
    if (reduzido()) return;
    const vh = innerHeight;
    for (const it of itens) {
      const c = Math.max(0, Math.min(1, (y - it.inicio) / vh));
      if (c === it.c) continue;
      it.c = c;
      it.veu.style.opacity = (c * it.forca).toFixed(3);
      it.el.style.transform = c > 0 ? `translate3d(0, ${(-c * 0.04 * vh).toFixed(1)}px, 0)` : '';
    }
  }

  if ('ResizeObserver' in window) {
    let raf = 0;
    const ro = new ResizeObserver(() => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        mede();
      });
    });
    for (const el of todas) ro.observe(el);
    if (rodape) ro.observe(rodape);
  }

  aoRolar(desenha);
  mede();
  return { mede };
}
