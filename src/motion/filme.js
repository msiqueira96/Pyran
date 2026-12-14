// Os quadros do voo num <canvas>: baixa o manifest.json, desenha o 1º quadro assim que chega e
// carrega o resto em ordem grossa → fina. Suporta tanto sequência completa de vídeo frame a frame
// (`mostra(i)`) quanto modo motion reel contínuo entre quadros-chave (`mostraSuave(pos)`) com
// zoom e deslocamento matematicamente contínuos (zero salto nas junções).
export function filme({ canvas, base, simultaneos = 6 }) {
  const ctx = canvas.getContext('2d', { alpha: false });
  const api = {
    total: 0,
    fps: 24,
    carregados: 0,
    pronto: null,
    primeiro: null,
    metade: null,
    aoCarregar: null,
    mostra,
    mostraSuave,
    mede,
  };
  let chegouMetade;
  api.metade = new Promise(ok => { chegouMetade = ok; });
  let imgs = [];
  let pedido = 0;
  let desenhado = -1;
  let modoSuave = false;
  let posSuave = -1;

  function maisPerto(i) {
    for (let d = 0; d < api.total; d++) {
      if (imgs[i - d]) return i - d;
      if (imgs[i + d]) return i + d;
    }
    return -1;
  }

  function desenhaCapa(img, zoom = 1, panX = 0, panY = 0, alpha = 1) {
    const { width: cw, height: ch } = canvas;
    const s = Math.max(cw / img.naturalWidth, ch / img.naturalHeight) * zoom;
    const w = img.naturalWidth * s;
    const h = img.naturalHeight * s;
    const ox = (cw - w) / 2 + panX * cw;
    const oy = (ch - h) / 2 + panY * ch;
    ctx.globalAlpha = alpha;
    ctx.drawImage(img, ox, oy, w, h);
    ctx.globalAlpha = 1;
  }

  // Função única de câmera para o quadro k na fase u ∈ [-0.42, 1.0]:
  // garante continuidade exata quando u passa de -0.001 (entrando) para +0.001 (ativo).
  function desenhaQuadroSuave(img, k, u, alpha) {
    const dir = k % 2 === 0 ? 1 : -1;
    const zoom = 1.028 + u * 0.032;
    const panX = (u - 0.3) * 0.011 * dir;
    desenhaCapa(img, zoom, panX, 0, alpha);
  }

  function mostra(i) {
    modoSuave = false;
    pedido = i;
    if (!api.total) return;
    const k = imgs[i] ? i : maisPerto(i);
    if (k < 0 || k === desenhado) return;
    desenhaCapa(imgs[k], 1, 0, 0, 1);
    desenhado = k;
  }

  // Motion reel fluido entre keyframes (0 .. total - 1): zero salto de escala ou posição nas trocas
  function mostraSuave(pos) {
    modoSuave = true;
    if (!api.total) return;
    const p = Math.max(0, Math.min(api.total - 1, pos));
    if (Math.abs(p - posSuave) < 0.0002 && desenhado >= 0) return;
    posSuave = p;
    pedido = Math.round(p);

    const i0 = Math.floor(p);
    const i1 = Math.min(api.total - 1, i0 + 1);
    const f = p - i0;

    const k0 = imgs[i0] ? i0 : maisPerto(i0);
    if (k0 < 0) return;
    const k1 = imgs[i1] ? i1 : maisPerto(i1);

    desenhaQuadroSuave(imgs[k0], k0, f, 1);

    const inicioBlend = 0.58;
    if (k1 >= 0 && k1 !== k0 && f > inicioBlend) {
      const t = (f - inicioBlend) / (1 - inicioBlend);
      // Curva quíntica (smootherstep): aceleração e desaceleração imperceptíveis
      const alpha = t * t * t * (t * (t * 6 - 15) + 10);
      // Para k1, sua fase contínua é (f - 1) ∈ [-0.42, 0] — encaixa exatamente em f = 0 no próximo intervalo
      desenhaQuadroSuave(imgs[k1], k1, f - 1, alpha);
    }
    desenhado = k0;
  }

  function mede() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = Math.round(canvas.clientWidth * dpr);
    const h = Math.round(canvas.clientHeight * dpr);
    if (w === canvas.width && h === canvas.height) return;
    canvas.width = w;
    canvas.height = h;
    desenhado = -1;
    if (modoSuave && posSuave >= 0) {
      const p = posSuave;
      posSuave = -1;
      mostraSuave(p);
    } else {
      mostra(pedido);
    }
  }
  mede();
  new ResizeObserver(mede).observe(canvas);

  const carrega = (url, i) =>
    new Promise(ok => {
      const img = new Image();
      img.src = url;
      img
        .decode()
        .then(
          () => {
            imgs[i] = img;
            api.carregados++;
          },
          () => {}
        )
        .finally(() => {
          api.aoCarregar?.(api.carregados, api.total);
          if (api.carregados >= Math.ceil(api.total / 2)) chegouMetade();
          ok();
        });
    });

  api.primeiro = fetch(`${base}/manifest.json`)
    .then(r => r.json())
    .then(async m => {
      api.total = m.count;
      api.fps = m.fps;
      imgs = new Array(m.count);
      const url = i => `${base}/${String(i + 1).padStart(4, '0')}.${m.ext}`;
      await carrega(url(0), 0);
      if (modoSuave) mostraSuave(Math.max(0, posSuave));
      else mostra(pedido);

      const ordem = [];
      const visto = new Set([0]);
      if (m.count > 1) {
        ordem.push(m.count - 1);
        visto.add(m.count - 1);
      }
      for (let passo = 16; passo >= 1; passo /= 2)
        for (let i = 0; i < m.count; i += passo)
          if (!visto.has(i)) {
            visto.add(i);
            ordem.push(i);
          }

      api.pronto = Promise.all(
        Array.from({ length: simultaneos }, async () => {
          for (let i; (i = ordem.shift()) !== undefined; ) {
            await carrega(url(i), i);
            if (modoSuave) {
              desenhado = -1;
              const p = posSuave;
              posSuave = -1;
              mostraSuave(Math.max(0, p));
            } else if (Math.abs(i - pedido) < Math.abs(desenhado - pedido)) {
              desenhado = -1;
              mostra(pedido);
            }
          }
        })
      );
    });

  return api;
}
