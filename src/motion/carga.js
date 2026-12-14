// Loader estilo Nook sincronizado com o pré-carregamento dos 99 frames (0% → 100%)
// com abertura ampliada e dramática: arco fino → preenchimento PYRAN → portal ampliado para o croqui → quarto real.
import { lenis, reduzido } from './rolagem.js';

const DUR_TRACO = 950;
const TETO = 18000;

export function carga(f) {
  const el = document.querySelector('[data-carga]');
  const croqui = document.querySelector('[data-croqui]');
  const html = document.documentElement;
  const body = document.body;

  if (!el) {
    croqui?.remove();
    html.classList.add('is-pronta');
    body.classList.add('loaded');
    body.style.overflowY = 'auto';
    dispatchEvent(new Event('pyran:pronta'));
    return;
  }

  const traco = el.querySelector('[data-traco]');
  const progressBar = document.getElementById('progress-bar');
  const loadingText = document.getElementById('loading-text');
  html.classList.add('is-carregando');
  lenis?.stop();

  const croquiPronto = croqui?.decode ? croqui.decode().catch(() => {}) : Promise.resolve();

  let alvo = 0.04;
  let atual = 0;
  let carregado = false;
  let aberto = false;
  const t0 = performance.now();

  if (f) {
    f.aoCarregar = (n, total) => {
      if (!total) return;
      alvo = Math.max(alvo, Math.min(1, n / total));
    };
  }

  const pronto = Promise.all([
    f?.primeiro ?? Promise.resolve(),
    document.fonts?.ready ?? Promise.resolve(),
    croquiPronto,
  ]);
  const teto = new Promise(ok => setTimeout(ok, TETO));
  Promise.race([pronto, teto]).then(() => {
    carregado = true;
    alvo = 1;
  });

  function conclui() {
    if (aberto) return;
    aberto = true;
    f?.mede?.();

    if (reduzido()) {
      html.classList.remove('is-carregando');
      html.classList.add('is-pronta');
      body.classList.add('loaded');
      body.style.overflowY = 'auto';
      lenis?.start();
      dispatchEvent(new Event('pyran:pronta'));
      el.remove();
      croqui?.remove();
      return;
    }

    // Fase 2: arco preenche sólido de azul PYRAN de baixo para cima
    html.classList.add('is-cheio');

    // Fase 3: abertura ampliada e imersiva revelando o croqui arquitetônico
    setTimeout(() => {
      html.classList.add('is-croqui');

      // Fase 4: croqui dissolve no frame 0001.webp liberando o scroll e o título
      setTimeout(() => {
        html.classList.remove('is-carregando');
        html.classList.add('is-pronta');
        body.classList.add('loaded');
        body.style.overflowY = 'auto';
        lenis?.start();
        dispatchEvent(new Event('pyran:pronta'));
      }, 950);

      setTimeout(() => {
        el.remove();
        croqui?.remove();
      }, 2200);
    }, 620);
  }

  function passo(agora) {
    const tempo = Math.min(1, (agora - t0) / DUR_TRACO);
    const curvaTempo = 1 - Math.pow(1 - tempo, 2.2);
    const limite = carregado ? curvaTempo : Math.min(alvo, curvaTempo * 0.92);
    atual += (limite - atual) * 0.2;
    if (carregado && tempo >= 1 && atual > 0.992) atual = 1;

    const percent = Math.floor(atual * 100);
    if (traco) traco.style.strokeDashoffset = (100 * (1 - atual)).toFixed(2);
    if (progressBar) progressBar.style.width = `${percent}%`;
    if (loadingText) loadingText.textContent = `${percent}%`;

    if (carregado && atual >= 1) {
      conclui();
      return;
    }
    requestAnimationFrame(passo);
  }

  requestAnimationFrame(passo);
}
