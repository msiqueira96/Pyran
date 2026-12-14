// Loader fiel à referência do Nook (00:01 → 00:05), sem nenhum salto ou flash no refresh:
//   00:01 — contorno fino branco do arco se desenha continuamente em rAF (0 → 100%);
//   00:02 — arco preenche sólido de azul PYRAN de baixo para cima;
//   00:03 — entra o croqui arquitetônico limpo;
//   00:04 — croqui dissolve no quarto fotorrealista enquanto o wipe em blocos revela o título.
import { lenis, reduzido } from './rolagem.js';

const DUR_TRACO = 680; // ms mínimos para o desenho do arco ficar sempre fluido, mesmo em cache
const TETO = 12000;

export function carga(f) {
  const el = document.querySelector('[data-carga]');
  const croqui = document.querySelector('[data-croqui]');
  const html = document.documentElement;
  if (!el) {
    croqui?.remove();
    html.classList.add('is-pronta');
    dispatchEvent(new Event('pyran:pronta'));
    return;
  }

  const traco = el.querySelector('[data-traco]');
  html.classList.add('is-carregando');
  lenis?.stop();

  const croquiPronto = croqui?.decode ? croqui.decode().catch(() => {}) : Promise.resolve();

  let alvo = 0.15;
  let atual = 0;
  let carregado = false;
  let aberto = false;
  const t0 = performance.now();

  if (f) {
    f.aoCarregar = (n, total) => {
      if (!total) return;
      alvo = Math.max(alvo, Math.min(0.95, n / Math.ceil(total / 2)));
    };
  }

  const pronto = Promise.all([
    f?.metade ?? Promise.resolve(),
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
      lenis?.start();
      dispatchEvent(new Event('pyran:pronta'));
      el.remove();
      croqui?.remove();
      return;
    }

    // 00:02 — arco preenche sólido de azul PYRAN
    html.classList.add('is-cheio');

    // 00:03 — cortina abre revelando o croqui arquitetônico
    setTimeout(() => {
      html.classList.add('is-croqui');

      // 00:04 — croqui dissolve no quarto fotorrealista + dispara o wipe do título
      setTimeout(() => {
        html.classList.remove('is-carregando');
        html.classList.add('is-pronta');
        lenis?.start();
        dispatchEvent(new Event('pyran:pronta'));
      }, 640);

      setTimeout(() => {
        el.remove();
        croqui?.remove();
      }, 1650);
    }, 500);
  }

  // Desenha o traço do arco em 60 fps contínuos via rAF (nunca salta nem volta atrás)
  function passo(agora) {
    const tempo = Math.min(1, (agora - t0) / DUR_TRACO);
    // Curva suave (ease-out) para o avanço mínimo do desenho do arco
    const curvaTempo = 1 - Math.pow(1 - tempo, 2.2);
    const limite = carregado ? curvaTempo : Math.min(alvo, curvaTempo * 0.9);
    atual += (limite - atual) * 0.22;
    if (carregado && tempo >= 1 && atual > 0.992) atual = 1;

    if (traco) {
      traco.style.strokeDashoffset = (100 * (1 - atual)).toFixed(2);
    }

    if (carregado && atual >= 1) {
      conclui();
      return;
    }
    requestAnimationFrame(passo);
  }

  requestAnimationFrame(passo);
}
