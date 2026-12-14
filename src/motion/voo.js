// 01 O voo: motion reel quadro a quadro preso ao scroll (do passeio na suíte PYRAN).
//
// A rolagem dá um alvo em segundos (PARADAS); o filme segue amortecido e com teto de velocidade (VMAX),
// então rolar rápido nunca atropela os marcos: o passeio vira um play contínuo e a página só solta
// quando chega ao fim (a parede). Os textos trocam por tempo (data-de), nunca scrubados.
//
// Quando você gerar o vídeo contínuo (arquivos/pyran-video/LEIA-VIDEO.md) e quebrar em WebP para
// public/frames/desktop/ e public/frames/mobile/, basta mudar FOTOS para false abaixo.
import { reduzido, lenis } from './rolagem.js';
import { filme } from './filme.js';

const PARADAS = [
  [0, 0],       // parado no 1º quadro: o título respira
  [0.5, 0],
  [3.5, 3],     // eixo central da cama
  [6.5, 6],     // armários piso-teto de madeira com palhinha
  [9.5, 9],     // parede greige, quadros e luz natural
  [12.5, 12],   // recanto de leitura junto à janela
  [13.4, 12],   // parado no último quadro: o CTA fica clicável
];

const FIM = PARADAS.at(-1)[0];
const toque = matchMedia('(hover: none) and (pointer: coarse)').matches;
export const TELAS = FIM + 2 + (toque ? 0.5 : 0);

const VMAX = 1.5;
const SEGUE = 3.5;
const SALTO = 3.6;
const DUR = 12;

const HD = new URLSearchParams(location.search).has('hd');
// true = usa os 5 quadros fotorrealistas em public/frames/fotos/ com crossfade + movimento suave de câmera.
// false = usa a sequência completa de vídeo em public/frames/desktop/ e public/frames/mobile/ (24 fps).
const FOTOS = true;
const celular = matchMedia('(orientation: portrait) and (max-width: 900px)');

function alvoDe(y) {
  if (y <= 0) return 0;
  for (let k = 1; k < PARADAS.length; k++) {
    const [y1, t1] = PARADAS[k];
    if (y <= y1) {
      const [y0, t0] = PARADAS[k - 1];
      return t0 + ((y - y0) / (y1 - y0)) * (t1 - t0);
    }
  }
  return PARADAS.at(-1)[1];
}

export function voo() {
  const secao = document.querySelector('[data-voo]');
  const canvas = secao.querySelector('.voo__tela');
  const marcos = [...secao.querySelectorAll('.marco')].map(el => ({ el, de: +el.dataset.de }));
  secao.style.setProperty('--telas', TELAS);

  const base = `/frames/${FOTOS ? 'fotos' : HD ? 'hd' : celular.matches ? 'mobile' : 'desktop'}`;
  const f = filme({ canvas, base });
  f.primeiro.then(() => requestAnimationFrame(() => secao.classList.add('is-vivo')));

  let t = 0, atual = -1, saltando = false, livre = false, inicio = true, antes = performance.now(), topo = 0, alto = innerHeight;
  let liberado = false;
  let heroFeito = false;
  addEventListener('pyran:pronta', () => {
    liberado = true;
    // Após o wipe inicial do título de abertura concluir, desliga o wipe para não piscar blocos ao rolar de volta
    setTimeout(() => {
      heroFeito = true;
      marcos[0]?.el.classList.add('is-hero-feito');
    }, 1350);
  }, { once: true });

  const regua = document.createElement('div');
  regua.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:100svh;visibility:hidden;pointer-events:none';
  secao.append(regua);
  const mede = () => { topo = secao.getBoundingClientRect().top + scrollY; alto = regua.offsetHeight; };
  mede();
  addEventListener('resize', mede, { passive: true });
  addEventListener('load', mede);

  const fixo = i => Math.min(DUR, marcos[i].de);
  const indice = s => { let i = 0; while (i + 1 < marcos.length && s >= marcos[i + 1].de) i++; return i; };

  function desenhaTempo(s) {
    if (!f.total) return;
    if (FOTOS) {
      const pos = (s / DUR) * Math.max(0, f.total - 1);
      f.mostraSuave(pos);
    } else {
      f.mostra(Math.min(f.total - 1, Math.round(s * f.fps)));
    }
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
    if (imediato) { void secao.offsetHeight; secao.classList.remove('is-imediato'); }
  }

  function salta(px) {
    saltando = true;
    if (px !== undefined) livre = true;
    secao.classList.remove('is-acendendo');
    secao.classList.add('is-saltando');
    setTimeout(() => {
      if (px !== undefined) lenis ? lenis.scrollTo(px, { immediate: true, force: true }) : scrollTo({ top: px, behavior: 'instant' });
      t = alvoDe((scrollY - topo) / alto);
      marca(indice(t), true);
      desenhaTempo(t);
      secao.classList.add('is-acendendo');
      secao.classList.remove('is-saltando');
      saltando = false;
      livre = false;
      setTimeout(() => secao.classList.remove('is-acendendo'), 650);
    }, 240);
  }

  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href').slice(1);
    const alvoEl = id && document.getElementById(id);
    if (!alvoEl) return;
    e.preventDefault();
    const px = id === 'topo' ? 0 : alvoEl.getBoundingClientRect().top + scrollY;
    const cruza = Math.abs(alvoDe((px - topo) / alto) - t) > 0.5;
    if (cruza && !reduzido()) salta(px);
    else if (lenis) lenis.scrollTo(px, { duration: 1.2 });
    else scrollTo({ top: px, behavior: 'instant' });
  });

  function quadro(agora) {
    requestAnimationFrame(quadro);
    const dt = Math.min(0.05, (agora - antes) / 1000);
    antes = agora;
    let y = (scrollY - topo) / alto;
    if (!liberado) {
      if (FOTOS) f.mostraSuave(0);
      else f.mostra(0);
      return;
    }

    if (reduzido()) {
      if (y > TELAS || y < -1) return;
      const i = indice(alvoDe(y));
      marca(i, true);
      f.mostra(FOTOS ? Math.min(f.total - 1, i) : Math.round(fixo(i) * f.fps));
      return;
    }

    if (inicio) { inicio = false; t = alvoDe(y); marca(indice(t), false); }
    if (!livre && !saltando && y > FIM && t < DUR - 0.04 && lenis) {
      lenis.scrollTo(topo + FIM * alto, { immediate: true, force: true });
      y = FIM;
    }
    if (y > TELAS || y < -1) return;
    const alvo = alvoDe(y);

    if (!saltando) {
      const falta = alvo - t;
      if (falta < -SALTO) { salta(); return; }
      const passo = falta * (1 - Math.exp(-SEGUE * dt)), teto = VMAX * dt;
      t += Math.max(-teto, Math.min(teto, passo));
      if (Math.abs(alvo - t) < 0.002) t = alvo;
      marca(indice(t), false);
    }
    desenhaTempo(t);
  }
  requestAnimationFrame(quadro);
  return f;
}
