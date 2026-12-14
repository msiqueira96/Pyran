// 01 O voo: sequência de 99 frames WebP sincronizada diretamente ao scroll e ao touch mobile (400vh),
// com parallax e fade-out do Hero de 0% a 40% e marcos arquitetônicos ao longo do passeio.
import { reduzido, lenis } from './rolagem.js';
import { filme } from './filme.js';

export const TELAS = 4; // 400vh define a duração da animação

export function voo() {
  const secao = document.querySelector('[data-voo]');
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
  let fracSuave = 0;
  let rafId = 0;

  const mede = () => {
    topo = secao.getBoundingClientRect().top + scrollY;
    maxScroll = Math.max(1, secao.offsetHeight - innerHeight);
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

    if (fraction <= 0.15) {
      opacity = 1;
      translateY = fraction * -100;
    } else if (fraction > 0.15 && fraction < 0.4) {
      const localFrac = (fraction - 0.15) / 0.25;
      opacity = 1 - localFrac;
      translateY = 0.15 * -100 - localFrac * 150;
      scale = 1 - localFrac * 0.05;
    } else {
      opacity = 0;
      translateY = -300;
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

  // Links internos (#contato, #topo, etc.)
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href').slice(1);
    const alvoEl = id && document.getElementById(id);
    if (!alvoEl) return;
    e.preventDefault();
    const px = id === 'topo' ? 0 : alvoEl.getBoundingClientRect().top + scrollY;
    if (lenis) lenis.scrollTo(px, { duration: 1.1 });
    else scrollTo({ top: px, behavior: 'smooth' });
  });

  return f;
}
