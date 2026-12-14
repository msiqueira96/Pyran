// Sequência frame a frame no <canvas> com object-fit: cover, DPR até 2 e pré-carregamento completo
// de todos os quadros (0001..N) antes de liberar o scroll.
export function filme({ canvas, base, simultaneos = 8 }) {
  const ctx = canvas.getContext('2d', { alpha: false });
  const api = {
    total: 0,
    fps: 24,
    carregados: 0,
    pronto: null,
    primeiro: null,
    aoCarregar: null,
    mostra,
    mede,
  };

  let imgs = [];
  let pedido = 0;
  let desenhado = -1;

  function maisPerto(i) {
    for (let d = 0; d < api.total; d++) {
      if (imgs[i - d]) return i - d;
      if (imgs[i + d]) return i + d;
    }
    return -1;
  }

  function drawCover(img) {
    if (!img || !img.complete || !img.naturalWidth) return;
    const cw = canvas.width;
    const ch = canvas.height;
    if (!cw || !ch) return;

    const canvasRatio = cw / ch;
    const imgRatio = img.naturalWidth / img.naturalHeight;
    let renderWidth, renderHeight, offsetX = 0, offsetY = 0;

    if (canvasRatio > imgRatio) {
      renderWidth = cw;
      renderHeight = img.naturalHeight * (cw / img.naturalWidth);
      offsetY = (ch - renderHeight) / 2;
    } else {
      renderHeight = ch;
      renderWidth = img.naturalWidth * (ch / img.naturalHeight);
      offsetX = (cw - renderWidth) / 2;
    }

    ctx.clearRect(0, 0, cw, ch);
    ctx.drawImage(img, offsetX, offsetY, renderWidth, renderHeight);
  }

  function mostra(i) {
    pedido = Math.max(0, Math.min(Math.max(0, api.total - 1), i));
    if (!api.total) return;
    const k = imgs[pedido] ? pedido : maisPerto(pedido);
    if (k < 0 || k === desenhado) return;
    drawCover(imgs[k]);
    desenhado = k;
  }

  function mede() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = Math.round((canvas.clientWidth || innerWidth) * dpr);
    const h = Math.round((canvas.clientHeight || innerHeight) * dpr);
    if (w === canvas.width && h === canvas.height) return;
    canvas.width = w;
    canvas.height = h;
    desenhado = -1;
    mostra(pedido);
  }

  mede();
  new ResizeObserver(mede).observe(canvas);

  const carrega = (url, i) =>
    new Promise(ok => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = url;
      const conclui = sucesso => {
        if (sucesso) imgs[i] = img;
        api.carregados++;
        api.aoCarregar?.(api.carregados, api.total);
        ok();
      };
      img.onload = () => {
        if (img.decode) {
          img.decode().then(() => conclui(true), () => conclui(true));
        } else {
          conclui(true);
        }
      };
      img.onerror = () => conclui(false);
    });

  api.primeiro = fetch(`${base}/manifest.json`)
    .then(r => r.json())
    .then(async m => {
      api.total = m.count;
      api.fps = m.fps || 24;
      imgs = new Array(m.count);
      const url = i => `${base}/${String(i + 1).padStart(4, '0')}.${m.ext}`;

      // Renderiza o primeiro frame imediatamente
      await carrega(url(0), 0);
      mede();
      mostra(0);

      // Pré-carrega o restante em ordem sequencial com pool paralelo
      const ordem = [];
      for (let i = 1; i < m.count; i++) ordem.push(i);

      api.pronto = Promise.all(
        Array.from({ length: simultaneos }, async () => {
          for (let i; (i = ordem.shift()) !== undefined; ) {
            await carrega(url(i), i);
          }
        })
      );
      return api.pronto;
    });

  return api;
}
