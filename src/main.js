import '@fontsource-variable/urbanist/wght.css';
import '@fontsource/bebas-neue/400.css';

import './styles/tokens.css';
import './styles/base.css';
import './styles/pecas.css';

import './sections/topo.css';
import './sections/voo.css';
import './sections/sobre.css';
import './sections/areas.css';
import './sections/processo.css';
import './sections/equipe.css';
import './sections/depoimentos.css';
import './sections/projetos.css';
import './sections/contato.css';
import './sections/rodape.css';
import './sections/menu.css';
import './sections/painel.css';

import { criarRolagem, remede } from './motion/rolagem.js';
import { carga } from './motion/carga.js';
import { voo } from './motion/voo.js';
import { topo } from './motion/topo.js';
import { gruda } from './motion/gruda.js';
import { revelacoes } from './motion/revela.js';
import { paralaxe } from './motion/paralaxe.js';
import { trilhos } from './motion/trilho.js';
import { folhas } from './motion/folha.js';
import { contato } from './motion/contato.js';
import { form } from './motion/form.js';
import { barra } from './motion/barra.js';
import { interacoes } from './motion/interacoes.js';

window.__pyranVivo = true;

function iniciar() {
  criarRolagem();
  carga(voo());

  const t = topo();
  const tr = trilhos();
  const g = gruda();

  folhas();
  contato();
  form();
  barra();
  interacoes();
  revelacoes();
  paralaxe();

  const mede = () => {
    g?.mede();
    t?.mede();
    tr?.mede();
    remede();
  };

  let tempo = 0;
  let largura = innerWidth;
  let altura = innerHeight;
  addEventListener('resize', () => {
    if (innerWidth === largura && Math.abs(innerHeight - altura) < 120) return;
    largura = innerWidth;
    altura = innerHeight;
    clearTimeout(tempo);
    tempo = setTimeout(mede, 100);
  });

  mede();
  document.fonts?.ready?.then(mede);
  addEventListener('load', mede, { once: true });
  addEventListener('pyran:pronta', mede, { once: true });

  // Lazy-load do letreiro WebGL2 Cromo PYRAN só quando o usuário se aproxima do rodapé
  const alvoCromo = document.querySelector('[data-cromo]');
  if (alvoCromo) {
    const ioCromo = new IntersectionObserver(
      entries => {
        if (!entries.some(e => e.isIntersecting)) return;
        ioCromo.disconnect();
        import('./motion/cromo.js').then(({ cromo }) => cromo());
      },
      { rootMargin: '600px' }
    );
    ioCromo.observe(alvoCromo);
  }
}

iniciar();
