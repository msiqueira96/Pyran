// Rolagem unificada: Lenis suave no desktop (desativado no toque e em prefers-reduced-motion),
// sincronizado com GSAP ScrollTrigger e loop único de rAF para todas as animações de scroll.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { MOTION } from './config.js';

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

const html = document.documentElement;
const mqReduzido = matchMedia(MOTION.breakpoints.reduced);
export const reduzido = () => mqReduzido.matches;

const ouvintes = new Set();
const legados = new Set();
let ultimo = -1;
let ativo = false;

export let lenis = null;

/** Posição atual da rolagem em px */
export const posicao = () => (lenis ? lenis.scroll : window.scrollY);

/** Registra fn(y) para rodar quando a rolagem mudar */
export const aoRolar = f => {
  ouvintes.add(f);
  return () => ouvintes.delete(f);
};

/** Compatibilidade com módulos legados (barra.js): roda enquanto retornar true */
export function rolagem(fn) {
  legados.add(fn);
  acorda();
}

export const acorda = () => {
  ultimo = -1;
};

export const redesenha = () => {
  ultimo = -1;
};

function quadro(time) {
  if (lenis) lenis.raf(time * 1000);
  const y = posicao();
  if (y !== ultimo) {
    ultimo = y;
    for (const f of ouvintes) f(y);
  }
  for (const fn of legados) fn();
}

export function criarRolagem() {
  if (ativo) return lenis;
  ativo = true;
  history.scrollRestoration = 'manual';

  const toque = html.classList.contains('toque') || matchMedia('(hover: none)').matches;
  if (!reduzido() && !toque) {
    lenis = new Lenis({
      autoRaf: false,
      lerp: 0.115,
      wheelMultiplier: MOTION.lenis.wheelMultiplier,
      // Mantém gesto horizontal nos trilhos de cartões livre
      virtualScroll: ({ event, deltaX, deltaY }) =>
        !(event?.type === 'wheel' && Math.abs(deltaX) > Math.abs(deltaY)),
    });
    lenis.on('scroll', ScrollTrigger.update);
    lenis.on('scroll', redesenha);
  }

  gsap.ticker.add(quadro);
  gsap.ticker.lagSmoothing(0);

  // Links internos (#sobre, #areas, #topo, etc.)
  document.addEventListener('click', ev => {
    const a = ev.target.closest?.('a[href^="#"]');
    if (!a || ev.defaultPrevented || ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
    const id = a.getAttribute('href').slice(1);
    const alvo = id ? document.getElementById(id) : null;
    if (!alvo) {
      if (!id) ev.preventDefault();
      return;
    }
    ev.preventDefault();
    irPara(alvo);
  });

  return lenis;
}

/** Posição real de uma seção dentro de <main> (compensa seções sticky e margin-top negativa) */
export function topoDe(el) {
  if (!el) return 0;
  if (el.id === 'topo') return 0;
  if (!el.parentElement?.matches('main')) {
    return el.getBoundingClientRect().top + window.scrollY;
  }
  const mt = node => parseFloat(getComputedStyle(node).marginTop) || 0;
  let y = el.parentElement.offsetTop;
  for (let p = el.previousElementSibling; p; p = p.previousElementSibling) {
    y += p.offsetHeight + mt(p);
  }
  return y + mt(el);
}

/** Move a rolagem suavemente até o elemento alvo */
export function irPara(alvo, { na_hora = false } = {}) {
  const topo = alvo?.id === 'topo' ? 0 : topoDe(alvo);
  if (lenis) {
    lenis.scrollTo(
      topo,
      na_hora
        ? { immediate: true, force: true }
        : { duration: 1.4, easing: x => 1 - Math.pow(1 - x, 4), force: true }
    );
  } else {
    window.scrollTo({
      top: topo,
      behavior: na_hora || reduzido() ? 'instant' : 'smooth',
    });
  }
}

let travas = 0;
export function travar() {
  if (travas++ > 0) return;
  html.style.setProperty('--barra', `${innerWidth - html.clientWidth}px`);
  html.classList.add('travado');
  lenis?.stop();
}

export function soltar() {
  if (travas === 0 || --travas > 0) return;
  html.classList.remove('travado');
  html.style.removeProperty('--barra');
  lenis?.start();
}

export const remede = () => {
  lenis?.resize();
  ScrollTrigger.refresh();
  redesenha();
};
