// 01 O voo: sequência de 99 frames WebP sincronizada diretamente ao scroll e ao touch mobile (400vh),
// com parallax e fade-out do Hero de 0% a 40% e marcos arquitetônicos ao longo do passeio.
import { reduzido } from './rolagem.js';
import { filme } from './filme.js';

export const TELAS = 5; // 400svh de animação + 100svh para a camada seguinte subir em paralaxe sobre o último frame

export function voo() {
  const secao = document.querySelector('[data-voo]');
  const palco = secao.querySelector('.voo__palco');
  const escuro = secao.querySelector('.voo__escuro');
  const canvas = secao.querySelector('.voo__tela');
  const heroGroup = document.getElementById('hero-content-group');
  const marcos = [...secao.querySelectorAll('.marco')].map(el => ({
    el,
    de: Number(el.dataset.de) || 0,
  }));
  secao.style.setProperty('--telas', TELAS);

  const f = filme({ canvas, base: '/frames/desktop' });
  f.primeiro.then(() => requestAnimationFrame(() => secao.classList.add('is-vivo')));

  let atual = -1;
  let liberado = false;
  let heroFeito = false;
  let topo = 0;
  let maxScroll = 1;
  let overlapH = 1;
  let fracSuave = 0;
  let rafId = 0;
  let foraDeTela = false;

  const mede = () => {
    topo = secao.getBoundingClientRect().top + scrollY;
    overlapH = Math.max(1, innerHeight);
    maxScroll = Math.max(1, secao.offsetHeight - overlapH * 2);
    foraDeTela = false;
  };
  mede();
  addEventListener('resize', () => {
    mede();
    f.mede();
    atualiza(true);
  }, { passive: true });
  addEventListener('load', mede);

  addEventListener(
    'pyran:pronta',
    () => {
      liberado = true;
      mede();
      atualiza(true);
      setTimeout(() => {
        heroFeito = true;
        marcos[0]?.el.classList.add('is-hero-feito');
      }, 1350);
    },
    { once: true }
  );

  function getScrollFraction() {
    return Math.max(0, Math.min(1, (scrollY - topo) / maxScroll));
  }

  function indice(frac) {
    let i = 0;
    while (i + 1 < marcos.length && frac >= marcos[i + 1].de) i++;
    return i;
  }

  function marca(i, imediato) {
    if (i === atual) return;
    if (atual === 0 && !heroFeito) {
      heroFeito = true;
      marcos[0]?.el.classList.add('is-hero-feito');
    }
    if (imediato) secao.classList.add('is-imediato');
    marcos.forEach((m, k) => {
      m.el.classList.toggle('is-in', k === i);
      m.el.classList.toggle('is-antes', k > i);
      m.el.inert = k !== i;
    });
    atual = i;
    if (imediato) {
      void secao.offsetHeight;
      secao.classList.remove('is-imediato');
    }
  }

  function aplicaHeroParallax(fraction) {
    if (!heroGroup || !document.body.classList.contains('loaded')) return;
    if (reduzido()) {
      heroGroup.style.opacity = fraction <= 0.35 ? '1' : '0';
      heroGroup.style.transform = 'none';
      return;
    }

    let opacity = 1;
    let translateY = 0;
    let scale = 1;

    if (fraction <= 0.14) {
      opacity = 1;
      translateY = fraction * -90;
    } else if (fraction > 0.14 && fraction < 0.34) {
      const localFrac = (fraction - 0.14) / 0.2;
      opacity = 1 - localFrac;
      translateY = 0.14 * -90 - localFrac * 120;
      scale = 1 - localFrac * 0.05;
    } else {
      opacity = 0;
      translateY = -140;
      scale = 0.95;
    }

    heroGroup.style.opacity = opacity.toFixed(3);
    heroGroup.style.transform = `translate3d(0, ${translateY.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
  }

  function atualiza(imediato = false) {
    if (!liberado) {
      f.mostra(0);
      return;
    }

    const abaixoDoHero = scrollY > topo + secao.offsetHeight + 120;
    if (abaixoDoHero && foraDeTela && !imediato) {
      rafId = 0;
      return;
    }
    if (!abaixoDoHero) foraDeTela = false;

    const alvo = getScrollFraction();
    if (imediato || reduzido()) {
      fracSuave = alvo;
    } else {
      fracSuave += (alvo - fracSuave) * 0.28;
      if (Math.abs(alvo - fracSuave) < 0.0005) fracSuave = alvo;
    }

    if (f.total > 0) {
      const frameIndex = Math.min(f.total - 1, Math.round(fracSuave * (f.total - 1)));
      f.mostra(frameIndex);
    }

    marca(indice(fracSuave), imediato || reduzido());
    aplicaHeroParallax(fracSuave);

    // Transição em paralaxe: apenas transform + opacity (100% compositor GPU)
    if (palco && !reduzido()) {
      const sobra = Math.max(0, Math.min(1, (scrollY - topo - maxScroll) / overlapH));
      const escala = 1 - sobra * 0.04;
      const desloca = sobra * -28;
      palco.style.transform = `translate3d(0, ${desloca.toFixed(1)}px, 0) scale(${escala.toFixed(4)})`;
      if (escuro) escuro.style.opacity = (sobra * 0.42).toFixed(3);
    }

    if (abaixoDoHero && fracSuave === 1 && !imediato) {
      foraDeTela = true;
      rafId = 0;
      return;
    }

    if (!imediato && Math.abs(alvo - fracSuave) >= 0.0005) {
      rafId = requestAnimationFrame(() => atualiza(false));
    } else {
      rafId = 0;
    }
  }

  const dispara = () => {
    if (!rafId) rafId = requestAnimationFrame(() => atualiza(false));
  };

  addEventListener('scroll', dispara, { passive: true });
  addEventListener('touchmove', dispara, { passive: true });
  addEventListener('touchend', dispara, { passive: true });

  return f;
}
