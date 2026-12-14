// Acabamento das interações: .rolando no scroll e feedback .tocado no toque mobile.
const html = document.documentElement;
const CLICAVEL = 'a, button, [role="button"], [data-seta]';

export function interacoes() {
  let x = -1;
  let y = -1;
  addEventListener('scroll', () => html.classList.add('rolando'), { passive: true });
  addEventListener(
    'pointermove',
    ev => {
      if (ev.pointerType !== 'mouse') return;
      if (ev.clientX === x && ev.clientY === y) return;
      x = ev.clientX;
      y = ev.clientY;
      html.classList.remove('rolando', 'is-scrolling');
    },
    { passive: true }
  );

  let alvo = null;
  let espera = 0;
  let x0 = 0;
  let y0 = 0;
  const solta = (el, depois = 180) => setTimeout(() => el.classList.remove('tocado'), depois);

  addEventListener(
    'pointerdown',
    ev => {
      if (ev.pointerType === 'mouse') return;
      const el = ev.target.closest?.(CLICAVEL);
      if (!el) return;
      alvo = el;
      x0 = ev.clientX;
      y0 = ev.clientY;
      clearTimeout(espera);
      espera = setTimeout(() => alvo?.classList.add('tocado'), 70);
    },
    { passive: true }
  );
  addEventListener(
    'pointermove',
    ev => {
      if (!alvo || ev.pointerType === 'mouse') return;
      if (Math.hypot(ev.clientX - x0, ev.clientY - y0) > 9) {
        clearTimeout(espera);
        solta(alvo, 0);
        alvo = null;
      }
    },
    { passive: true }
  );
  const fim = () => {
    if (!alvo) return;
    const el = alvo;
    alvo = null;
    clearTimeout(espera);
    el.classList.add('tocado');
    solta(el);
  };
  addEventListener('pointerup', fim, { passive: true });
  addEventListener(
    'pointercancel',
    () => {
      if (!alvo) return;
      clearTimeout(espera);
      solta(alvo, 0);
      alvo = null;
    },
    { passive: true }
  );
}
