// Folhas modais (<dialog class="folha">): menu (#menu) e painel de leitura (#painel).
import { travar, soltar, irPara } from './rolagem.js';

const reduzido = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const SAIDA = 200;

export function folhas() {
  const lista = [...document.querySelectorAll('dialog.folha')];
  if (!lista.length || typeof HTMLDialogElement === 'undefined') return;

  function abre(dlg, gatilho) {
    if (dlg.open) return;
    clearTimeout(dlg._saindo);
    dlg.classList.remove('fechando');
    travar();
    dlg.showModal();
    dlg.querySelector('.folha__painel')?.scrollTo(0, 0);
    gatilho?.setAttribute('aria-expanded', 'true');
    dlg._gatilho = gatilho;
    requestAnimationFrame(() => requestAnimationFrame(() => dlg.classList.add('aberta')));
  }

  function fecha(dlg, depois) {
    if (!dlg.open || dlg.classList.contains('fechando')) return;
    dlg.classList.remove('aberta');
    dlg.classList.add('fechando');
    dlg._gatilho?.setAttribute('aria-expanded', 'false');
    dlg._saindo = setTimeout(
      () => {
        dlg.classList.remove('fechando');
        dlg.close();
        soltar();
        depois?.();
      },
      reduzido() ? 0 : SAIDA
    );
  }

  document.addEventListener('click', ev => {
    const g = ev.target.closest?.('[data-abre]');
    if (!g) return;
    const dlg = document.getElementById(g.dataset.abre);
    if (!dlg) return;
    ev.preventDefault();
    if (g.dataset.painel) {
      const molde = document.querySelector(`template[data-painel="${g.dataset.painel}"]`);
      const corpo = dlg.querySelector('[data-painel-corpo]');
      if (!molde || !corpo) return;
      corpo.replaceChildren(molde.content.cloneNode(true));
    }
    const dentro = g.closest('dialog.folha');
    if (dentro && dentro !== dlg) fecha(dentro, () => abre(dlg, null));
    else abre(dlg, g);
  });

  for (const dlg of lista) {
    dlg.addEventListener('cancel', ev => {
      ev.preventDefault();
      fecha(dlg);
    });
    dlg.addEventListener('click', ev => {
      if (ev.target.closest('[data-fecha]')) {
        ev.preventDefault();
        fecha(dlg);
        return;
      }
      const a = ev.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute('href').slice(1);
      const alvo = id ? document.getElementById(id) : null;
      if (!alvo) return;
      ev.preventDefault();
      ev.stopPropagation();
      if (a.dataset.assunto) {
        document.dispatchEvent(new CustomEvent('assunto', { detail: a.dataset.assunto }));
      }
      fecha(dlg, () => irPara(alvo));
    });
  }
}
