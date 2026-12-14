import { rolagem, acorda, lenis } from './rolagem.js';

export function barra() {
  if (matchMedia('(hover: none) and (pointer: coarse)').matches) return;

  const el = document.createElement('div');
  el.className = 'barra';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<div class="barra__trilha"><div class="barra__polegar"></div></div>';
  document.body.append(el);

  const trilha = el.querySelector('.barra__trilha');
  const polegar = el.querySelector('.barra__polegar');
  const clara = document.querySelector('[data-clara]');

  let timer = 0;
  let perto = false;
  let arrastando = false;
  let inicioY = 0;
  let inicioScroll = 0;

  let docH = 0;
  let winH = 0;
  let trilhaH = 0;
  let maxScroll = 1;
  let claraTop = Infinity;

  function medeBarra() {
    docH = document.documentElement.scrollHeight;
    winH = innerHeight;
    trilhaH = trilha.clientHeight;
    maxScroll = Math.max(1, docH - winH);
    if (clara) {
      claraTop = clara.getBoundingClientRect().top + scrollY;
    }
    acorda();
  }

  function mostra(temporario) {
    el.classList.add('is-visivel');
    clearTimeout(timer);
    if (temporario && !perto && !arrastando) {
      timer = setTimeout(() => {
        if (!perto && !arrastando) el.classList.remove('is-visivel');
      }, 1100);
    }
  }

  function atualiza() {
    if (docH <= winH + 2 || trilhaH <= 0) {
      polegar.style.height = '0px';
      return false;
    }

    const polegarH = Math.max(36, (winH / docH) * trilhaH);
    const p = Math.max(0, Math.min(1, scrollY / maxScroll));
    const y = p * (trilhaH - polegarH);

    polegar.style.height = `${polegarH.toFixed(1)}px`;
    polegar.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;

    if (clara) {
      el.classList.toggle('is-clara', claraTop - scrollY <= winH * 0.5);
    }
    return false;
  }

  medeBarra();
  rolagem(atualiza);

  new ResizeObserver(medeBarra).observe(document.body);
  addEventListener('scroll', () => mostra(true), { passive: true });
  addEventListener('resize', medeBarra, { passive: true });
  addEventListener('load', medeBarra, { once: true });

  addEventListener(
    'pointermove',
    e => {
      if (e.pointerType !== 'mouse') return;
      const agoraPerto = e.clientX >= innerWidth - 28;
      if (agoraPerto !== perto) {
        perto = agoraPerto;
        if (perto) mostra(false);
        else if (!arrastando) mostra(true);
      }
    },
    { passive: true }
  );

  polegar.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    e.preventDefault();
    arrastando = true;
    inicioY = e.clientY;
    inicioScroll = scrollY;
    el.classList.add('is-arrastando');
    polegar.setPointerCapture(e.pointerId);
  });

  polegar.addEventListener('pointermove', e => {
    if (!arrastando) return;
    const polegarH = Math.max(36, (winH / docH) * trilhaH);
    const livre = Math.max(1, trilhaH - polegarH);
    const destino = Math.max(
      0,
      Math.min(maxScroll, inicioScroll + ((e.clientY - inicioY) / livre) * maxScroll)
    );
    if (lenis) lenis.scrollTo(destino, { immediate: true, force: true });
    else scrollTo(0, destino);
    atualiza();
  });

  function solta(e) {
    if (!arrastando) return;
    arrastando = false;
    el.classList.remove('is-arrastando');
    if (polegar.hasPointerCapture(e.pointerId)) {
      polegar.releasePointerCapture(e.pointerId);
    }
    mostra(true);
  }

  polegar.addEventListener('pointerup', solta);
  polegar.addEventListener('pointercancel', solta);

  trilha.addEventListener('pointerdown', e => {
    if (e.target === polegar || e.button !== 0) return;
    const r = trilha.getBoundingClientRect();
    const p = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
    const destino = p * maxScroll;
    if (lenis) lenis.scrollTo(destino, { immediate: true, force: true });
    else scrollTo(0, destino);
    atualiza();
  });
}
