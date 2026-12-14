import { rolagem, acorda } from './rolagem.js';

export function nav() {
  const el = document.querySelector('[data-nav]');
  const clara = document.querySelector('[data-clara]');
  if (!el || !clara) return;

  let estado = null;

  function atualiza() {
    const passa = clara.getBoundingClientRect().top <= el.offsetHeight / 2;
    if (passa !== estado) {
      estado = passa;
      el.classList.toggle('is-clara', passa);
    }
    return false;
  }

  rolagem(atualiza);
  addEventListener('resize', acorda, { passive: true });
}
