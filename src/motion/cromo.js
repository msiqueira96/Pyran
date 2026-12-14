/**
 * Cromo — letreiro em metal líquido WebGL2 (@paper-design/shaders) para o rodapé da PYRAN.
 * Desenha a palavra em branco num canvas offscreen com Urbanist Variable, calcula o campo de volume
 * uma única vez ao se aproximar da tela (400 px) e renderiza o shader LiquidMetal em tempo real.
 */
import {
  LiquidMetalShapes,
  ShaderFitOptions,
  ShaderMount,
  getShaderColorFromString,
  liquidMetalFragmentShader,
  toProcessedLiquidMetal,
} from '@paper-design/shaders';

export const CONFIG = {
  font: "600 420px 'Urbanist Variable', system-ui, -apple-system, sans-serif",
  letterSpacing: -14,
  tint: '#d8f0ff',
  repetition: 1.6,
  softness: 0.1,
  shiftRed: 0.3,
  shiftBlue: 0.3,
  distortion: 0.07,
  contour: 0.3,
  angle: 70,
  speed: 1,
};

async function drawMask(text) {
  await document.fonts.load(CONFIG.font);
  const measure = document.createElement('canvas').getContext('2d');
  measure.font = CONFIG.font;
  measure.letterSpacing = `${CONFIG.letterSpacing}px`;
  const padX = 48;
  const padY = 56;
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(measure.measureText(text).width) + padX * 2;
  canvas.height = 340 + padY * 2;
  const ctx = canvas.getContext('2d');
  ctx.font = CONFIG.font;
  ctx.letterSpacing = `${CONFIG.letterSpacing}px`;
  ctx.fillStyle = '#fff';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, padX, canvas.height / 2 + 10);
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      b => (b ? resolve(b) : reject(new Error('cromo: máscara vazia'))),
      'image/png'
    )
  );
}

const masks = new Map();
function processedMask(text) {
  let mask = masks.get(text);
  if (!mask) {
    mask = drawMask(text).then(async blob => {
      const { pngBlob } = await toProcessedLiquidMetal(
        new File([blob], 'mascara.png', { type: 'image/png' })
      );
      const img = new Image();
      img.src = URL.createObjectURL(pngBlob);
      await img.decode();
      return img;
    });
    masks.set(text, mask);
  }
  return mask;
}

export function mountCromo(el, text) {
  let mount;
  let alive = true;

  const start = async () => {
    const image = await processedMask(text);
    if (!alive) return;
    el.style.aspectRatio = `${image.naturalWidth} / ${image.naturalHeight}`;
    mount = new ShaderMount(
      el,
      liquidMetalFragmentShader,
      {
        u_colorBack: getShaderColorFromString('rgba(0,0,0,0)'),
        u_colorTint: getShaderColorFromString(CONFIG.tint),
        u_image: image,
        u_isImage: true,
        u_shape: LiquidMetalShapes.none,
        u_repetition: CONFIG.repetition,
        u_softness: CONFIG.softness,
        u_shiftRed: CONFIG.shiftRed,
        u_shiftBlue: CONFIG.shiftBlue,
        u_distortion: CONFIG.distortion,
        u_contour: CONFIG.contour,
        u_angle: CONFIG.angle,
        u_fit: ShaderFitOptions.contain,
        u_scale: 1,
        u_rotation: 0,
        u_offsetX: 0,
        u_offsetY: 0,
        u_originX: 0.5,
        u_originY: 0.5,
        u_worldWidth: 0,
        u_worldHeight: 0,
      },
      undefined,
      matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : CONFIG.speed,
      0,
      1.5,
      1920 * 1080,
      ['u_image']
    );
    el.dataset.ready = '';
  };

  const io = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      start().catch(e => console.error(e));
    },
    { rootMargin: '400px' }
  );
  io.observe(el);

  return () => {
    alive = false;
    io.disconnect();
    if (mount) {
      const gl = mount.canvasElement.getContext('webgl2');
      mount.dispose();
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    }
    delete el.dataset.ready;
  };
}

export function cromo() {
  const els = document.querySelectorAll('[data-cromo]');
  for (const el of els) {
    const text = el.dataset.cromo || el.textContent.trim();
    if (text) mountCromo(el, text);
  }
}
