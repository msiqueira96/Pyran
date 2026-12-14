// Rascunho 3D (previz) de uma mansão térrea contemporânea, para um gerador de vídeo refazer com imagens de referência.
// Só volumes e cores-guia: o 3D decide câmera, escala e onde as coisas estão; o gerador decide a aparência.
// Unidades em metros, Y para cima. A fachada olha para +Z.
//
// Planta (vista de cima, frente embaixo):
//   x -20..-4   cozinha (ilha, bancada, adega) e jantar junto ao vidro
//   x  -4..8    living (lareira solta em x -4, sofá de frente para a vista)
//   x   8..20   suíte nos fundos (z -10..0), banho na frente (fechado)
//   z -10       vidro do fundo inteiro; deck e piscina de borda infinita atrás
//   z  10       fachada: pedra, porta pivotante no meio, madeira com janela em fita; espelho d'água na frente
//
// Voo de drone FPV em 15 s: mergulha do alto até o espelho d'água, entra pela porta, vira à esquerda pela
// cozinha, contorna a ilha, passa por cima da mesa de jantar sob o pendente, cruza o living rente ao vidro,
// entra na suíte, vira devagar para a cama e sai de ré pela porta de correr, subindo sobre a piscina até a casa inteira aparecer.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

const DURACAO = 15; // segundos
const FPS = 24;
const TOTAL = DURACAO * FPS;

// ---------- palco ----------
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xd9c9b8, 80, 420);

const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.05, 1000);
camera.filmGauge = 36;
camera.setFocalLength(20); // grande-angular de drone FPV

// ---------- materiais (cores-guia: cada material lê como ele mesmo) ----------
const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...extra });
const M = {
  pedra: mat(0xb9b1a4),
  pedraEscura: mat(0x5d5852),
  reboco: mat(0xe6e1d8),
  madeira: mat(0x8b6748, { roughness: 0.7 }),
  forro: mat(0xcbab84, { roughness: 0.7 }),
  concreto: mat(0xd6d3cd),
  piso: mat(0xd2c6b4, { roughness: 0.4 }),
  deck: mat(0x9a7656, { roughness: 0.75 }),
  vidro: new THREE.MeshStandardMaterial({ color: 0x8fa3ad, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.22, depthWrite: false }),
  caixilho: mat(0x2c2c2c, { roughness: 0.5, metalness: 0.4 }),
  agua: new THREE.MeshStandardMaterial({ color: 0x3f7590, roughness: 0.08, metalness: 0.3 }),
  grama: mat(0x7a8c5c),
  folha: mat(0x4e6340),
  folhaClara: mat(0x6b7f4a),
  folhaEscura: mat(0x3d5233),
  fruta: mat(0xc98a3a),
  garrafa: mat(0x3b1d1a, { roughness: 0.3 }),
  tronco: mat(0x5a4636),
  troncoClaro: mat(0x8a7a68),
  tecido: mat(0xb7ada0),
  tecidoClaro: mat(0xebe6dc),
  couro: mat(0x7a5238, { roughness: 0.6 }),
  tapete: mat(0xa69580),
  marmore: mat(0xe6e2da, { roughness: 0.3 }),
  metal: mat(0x9a8d78, { roughness: 0.35, metalness: 0.7 }),
  quadro: mat(0x3d5a6b),
  vaso: mat(0x6e6258),
  escuro: mat(0x1a1714),
  morro: mat(0x7d8b78),
  laca: mat(0x0f0f10, { roughness: 0.18 }),
  terra: mat(0x4a3b2c),
  linho: mat(0xefe9df, { roughness: 0.95 }),
  quadroClaro: mat(0xc9b9a0),
};

// bloco pelos limites (x0..x1, y0..y1, z0..z1): é como a planta está anotada acima
function bloco(x0, x1, y0, y1, z0, z1, m, { sombra = true } = {}) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m);
  mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  mesh.castShadow = sombra;
  mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}
function cilindro(r, x, y0, y1, z, m, lados = 16) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, y1 - y0, lados), m);
  mesh.position.set(x, (y0 + y1) / 2, z);
  mesh.castShadow = mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}

// almofada: caixa de quinas arredondadas (assentos, colchão, tampos)
function almofada(x0, x1, y0, y1, z0, z1, m, raio = 0.05) {
  const r = Math.min(raio, (x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2);
  const mesh = new THREE.Mesh(new RoundedBoxGeometry(x1 - x0, y1 - y0, z1 - z0, 3, r), m);
  mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  mesh.castShadow = mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}

// semente fixa: o rascunho sai igual toda vez
let semente = 7;
const aleatório = () => ((semente = (semente * 16807) % 2147483647) / 2147483647);

// ---------- céu ----------
{
  const céu = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: { topo: { value: new THREE.Color(0x7e9cc0) }, horizonte: { value: new THREE.Color(0xf0cfa8) } },
    vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: 'uniform vec3 topo, horizonte; varying vec3 p; void main(){ float h = clamp(normalize(p).y * 2.2, 0., 1.); gl_FragColor = vec4(mix(horizonte, topo, pow(h, .7)), 1.); }',
  });
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), céu));
}

// ---------- luz: fim de tarde ----------
scene.add(new THREE.HemisphereLight(0xbccbe0, 0x8a7a66, 0.9));
scene.add(new THREE.AmbientLight(0xfff1e0, 0.35));
const sol = new THREE.DirectionalLight(0xffd3a1, 3.2);
sol.position.set(-55, 28, 45);
sol.castShadow = true;
sol.shadow.mapSize.set(4096, 4096);
Object.assign(sol.shadow.camera, { left: -55, right: 55, top: 55, bottom: -55, near: 1, far: 200 });
sol.shadow.bias = -0.001;
sol.shadow.normalBias = 0.06;
scene.add(sol);

// ---------- terreno ----------
const chão = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), M.grama);
chão.rotation.x = -Math.PI / 2;
chão.receiveShadow = true;
scene.add(chão);

for (const [x, z, r, h] of [[-90, -200, 90, 26], [40, -240, 120, 34], [160, -210, 80, 20], [-210, -170, 70, 18]]) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), M.morro);
  m.scale.set(r, h, r * 0.6);
  m.position.set(x, -2, z);
  scene.add(m);
}

// ---------- casca da casa ----------
const P = 0.4; // topo do embasamento = piso
const T = P + 4; // forro (pé-direito de 4 m)

bloco(-20.5, 20.5, 0, P, -10.2, 10.6, M.concreto); // embasamento
bloco(-19.85, 19.85, P, P + 0.02, -9.95, 9.85, M.piso, { sombra: false }); // piso de travertino
bloco(-22, 22, T, T + 0.5, -12.5, 13.5, M.concreto); // laje com balanço
bloco(-19.85, 19.85, T - 0.06, T, -9.95, 9.85, M.forro, { sombra: false }); // forro de madeira

// fachada (z 10): pedra | porta pivotante | madeira com janela em fita
bloco(-20, -1.4, P, T, 9.85, 10.15, M.pedra);
bloco(1.4, 20, P, P + 1, 9.85, 10.15, M.madeira);
bloco(1.4, 20, P + 1, P + 3.2, 9.97, 10.03, M.vidro, { sombra: false });
bloco(1.4, 20, P + 3.2, T, 9.85, 10.15, M.madeira);
// porta pivotante aberta a 90°: eixo em x 1, metade curta para fora, longa para dentro (a câmera vira à esquerda)
bloco(0.94, 1.06, P, T, 8.35, 10.55, M.madeira);

// laterais
bloco(-20.15, -19.85, P, T, -10, 10, M.pedra);
bloco(19.85, 20.15, P, T, -10, 10, M.madeira);

// fundo (z -10) todo de vidro, caixilhos a cada 3 m; na suíte, o vão x 13..16 está aberto (folha correu para trás de 16..19)
for (let x = -20; x < 20; x += 3) {
  const x1 = Math.min(x + 3, 20);
  if (x !== 13) bloco(x, x1, P, T, -10.03, -9.97, M.vidro, { sombra: false });
  bloco(x - 0.04, x + 0.04, P, T, -10.05, -9.95, M.caixilho);
}
bloco(16, 19, P, T, -9.9, -9.84, M.vidro, { sombra: false }); // folha de correr aberta

// divisórias
bloco(-4.3, -3.7, P, T, -2, 4, M.pedraEscura); // lareira solta entre cozinha e living
bloco(-4.35, -3.65, P + 0.6, P + 1.1, -0.1, 2.1, M.escuro, { sombra: false }); // boca da lareira
bloco(7.85, 8.15, P, T, -5.5, 10, M.reboco); // living | suíte e banho (passagem junto ao vidro, z -10..-5.5)
bloco(8.15, 20, P, T, -0.15, 0.15, M.reboco); // suíte | banho

// luz quente de dentro: embutidos no forro apontados para baixo
const embutidos = [
  [3, -3], [3, -6], [0, 5], [5, 5], [-1, -6], // living
  [-12, -3], [-11, -7.5], [-16, 0], [-9, 5], [-15.5, 8], // cozinha e jantar
  [14.5, -1.5], [14.5, -5], [18, -8], // suíte
];
for (const [x, z] of embutidos) {
  const l = new THREE.SpotLight(0xffc78a, 40, 9, Math.PI / 3, 0.6, 1.6);
  l.position.set(x, T - 0.1, z);
  l.target.position.set(x, 0, z);
  scene.add(l, l.target);
}

// ---------- living ----------
// Os móveis têm forma de móvel (pés, almofadas soltas, tampos finos): o Seedance copia a forma do rascunho
// ao pé da letra, então uma caixa vira um bloco de tecido, nunca um sofá.
bloco(0, 6.5, P + 0.02, P + 0.04, -7, -1.6, M.tapete, { sombra: false });
// sofá modular baixo de frente para a vista, de costas para a entrada: base recuada e almofadas soltas
bloco(0.9, 5.1, P, P + 0.12, -2.75, -1.8, M.escuro);
for (const x of [1.35, 2.45, 3.55, 4.65]) {
  almofada(x - 0.54, x + 0.54, P + 0.12, P + 0.42, -2.83, -1.97, M.tecido, 0.08); // assento
  almofada(x - 0.54, x + 0.54, P + 0.3, P + 0.86, -2.02, -1.74, M.tecido, 0.1); // encosto
}
bloco(0.9, 1.75, P, P + 0.12, -4.5, -2.75, M.escuro); // chaise do L
almofada(0.82, 1.83, P + 0.12, P + 0.42, -4.6, -2.85, M.tecido, 0.08);
for (const [x0, cor] of [[1.0, M.couro], [4.5, M.tecidoClaro]]) almofada(x0, x0 + 0.45, P + 0.42, P + 0.84, -2.06, -1.9, cor, 0.08); // almofadas de apoio
// mesa de centro: tampo de mármore sobre base recuada, com livros e um vaso
almofada(2.5, 4.3, P + 0.28, P + 0.34, -4.9, -3.95, M.marmore, 0.02);
bloco(2.8, 4.0, P, P + 0.28, -4.7, -4.15, M.pedraEscura);
bloco(3.6, 3.95, P + 0.34, P + 0.42, -4.65, -4.35, M.couro);
cilindro(0.08, 2.9, P + 0.34, P + 0.62, -4.4, M.vaso);
// poltronas de leitura viradas para o sofá: estrutura de metal e almofadas de couro
for (const x of [1.6, 5.2]) {
  for (const [dx, dz] of [[-0.38, -6.98], [0.38, -6.98], [-0.38, -6.22], [0.38, -6.22]]) cilindro(0.015, x + dx, P, P + 0.24, dz, M.metal, 6);
  almofada(x - 0.42, x + 0.42, P + 0.22, P + 0.42, -7.0, -6.2, M.couro, 0.06);
  almofada(x - 0.42, x + 0.42, P + 0.36, P + 0.86, -7.04, -6.84, M.couro, 0.06);
  almofada(x - 0.46, x - 0.38, P + 0.24, P + 0.6, -7.0, -6.3, M.couro, 0.03); // braços
  almofada(x + 0.38, x + 0.46, P + 0.24, P + 0.6, -7.0, -6.3, M.couro, 0.03);
}
cilindro(0.22, 5.65, P + 0.5, P + 0.53, -1.6, M.marmore); // mesa lateral
cilindro(0.03, 5.65, P, P + 0.5, -1.6, M.metal, 8);
cilindro(0.02, 6.2, P, P + 1.6, -1.9, M.metal); // luminária de pé
cilindro(0.25, 6.2, P + 1.6, P + 1.9, -1.9, M.tecidoClaro);
bloco(7.6, 7.82, P + 1.2, P + 3.2, 1.5, 5.5, M.quadro); // tela grande na parede da suíte
bloco(7.3, 7.85, P + 0.15, P + 0.8, 2, 5, M.madeira); // aparador suspenso
cilindro(0.12, 7.55, P + 0.8, P + 1.25, 2.6, M.vaso);

// folhagem: bolhas de contorno amassado (vértices deslocados), em cachos achatados e assimétricos;
// uma esfera lisa vira topiaria no Seedance, então nada aqui é redondo
function bolha(r) {
  const g = mergeVertices(new THREE.IcosahedronGeometry(r, 2));
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const f = 0.7 + aleatório() * 0.55;
    pos.setXYZ(i, pos.getX(i) * f, pos.getY(i) * f, pos.getZ(i) * f);
  }
  g.computeVertexNormals();
  return g;
}
const VERDES = () => [M.folha, M.folhaClara, M.folhaEscura][Math.floor(aleatório() * 3)];
// copa em guarda-chuva: larga, achatada, mais cheia em cima, com falhas
function copa(x, y, z, r, n = 14) {
  const cor = VERDES();
  const inclina = (aleatório() - 0.5) * r * 0.6;
  for (let i = 0; i < n; i++) {
    const ang = aleatório() * Math.PI * 2, dist = Math.sqrt(aleatório()) * r;
    const g = new THREE.Mesh(bolha(r * (0.22 + aleatório() * 0.22)), aleatório() > 0.75 ? VERDES() : cor);
    g.position.set(x + Math.cos(ang) * dist + inclina, y + (aleatório() - 0.3) * r * 0.45 - (dist / r) * r * 0.2, z + Math.sin(ang) * dist * 0.85);
    g.scale.set(1, 0.6 + aleatório() * 0.3, 1);
    g.castShadow = true;
    scene.add(g);
  }
}
function planta(x, z, s = 1) {
  cilindro(0.35 * s, x, P, P + 0.6 * s, z, M.vaso);
  for (let i = 0; i < 4; i++) cilindro(0.015 * s, x + (aleatório() - 0.5) * 0.3, P + 0.6 * s, P + 1.3 * s, z + (aleatório() - 0.5) * 0.3, M.tronco, 5);
  copa(x, P + 1.6 * s, z, 0.7 * s, 7);
}
planta(7.2, -9.3);
planta(-3, 8.9, 1.2);

// ---------- cozinha e jantar ----------
almofada(-14.1, -9.9, P + 0.9, P + 0.96, -3.62, -2.38, M.marmore, 0.015); // ilha: tampo e laterais em cascata
bloco(-14.1, -14.04, P, P + 0.9, -3.62, -2.38, M.marmore);
bloco(-9.96, -9.9, P, P + 0.9, -3.62, -2.38, M.marmore);
bloco(-14.0, -10.0, P, P + 0.9, -3.4, -2.6, M.madeira); // gaveteiro recuado
cilindro(0.015, -11.2, P + 0.96, P + 1.3, -3.35, M.metal, 8); // torneira
bloco(-11.2, -11.18, P + 1.28, P + 1.31, -3.35, -3.1, M.metal);
cilindro(0.18, -12.8, P + 0.96, P + 1.06, -3.0, M.vaso); // fruteira
for (const [dx, dz] of [[-0.06, 0.03], [0.07, -0.02], [0, 0.08]]) {
  const fruta = new THREE.Mesh(new THREE.IcosahedronGeometry(0.06, 2), M.fruta);
  fruta.position.set(-12.8 + dx, P + 1.1, -3.0 + dz);
  scene.add(fruta);
}
// banquetas: assento redondo, encosto baixo, quatro pés finos e apoio de pés
for (const x of [-13.2, -12.4, -11.6, -10.8]) {
  for (const [dx, dz] of [[-0.15, -0.15], [0.15, -0.15], [-0.15, 0.15], [0.15, 0.15]]) cilindro(0.012, x + dx, P, P + 0.72, -1.85 + dz, M.metal, 6);
  bloco(x - 0.16, x + 0.16, P + 0.25, P + 0.27, -2.0, -1.98, M.metal);
  cilindro(0.21, x, P + 0.72, P + 0.78, -1.85, M.couro);
  almofada(x - 0.18, x + 0.18, P + 0.82, P + 1.0, -1.7, -1.64, M.couro, 0.02);
}
for (const x of [-13.3, -12, -10.7]) { // pendentes sobre a ilha
  cilindro(0.008, x, T - 1.5, T, -3, M.metal, 6);
  cilindro(0.18, x, T - 1.8, T - 1.5, -3, M.metal);
}
bloco(-19.85, -19.25, P, P + 0.92, -6, 3, M.madeira); // bancada da parede
almofada(-19.85, -19.2, P + 0.92, P + 0.96, -6, 3, M.marmore, 0.01);
bloco(-19.85, -19.5, P + 1.5, P + 3.9, -6, 3, M.madeira); // armários altos
bloco(-19.86, -19.84, P + 0.96, P + 1.5, -6, 3, M.marmore); // frontão
// adega com frente de vidro na parede da fachada: prateleiras e garrafas
bloco(-18, -13, P, P + 3.6, 9.45, 9.85, M.pedraEscura);
for (let y = P + 0.35; y < P + 3.5; y += 0.42) {
  bloco(-18, -13, y, y + 0.025, 9.25, 9.85, M.madeira, { sombra: false });
  for (let x = -17.85; x < -13.1; x += 0.16) cilindro(0.035, x, y + 0.025, y + 0.32, 9.55, M.garrafa, 6);
}
bloco(-18, -13, P, P + 3.6, 9.2, 9.24, M.vidro, { sombra: false });
const adega = new THREE.PointLight(0xffb46e, 4, 6, 2);
adega.position.set(-15.5, P + 2, 9);
scene.add(adega);
// mesa de jantar junto ao vidro, com pendente linear baixo: a câmera passa entre os dois
almofada(-12.7, -9.3, P + 0.7, P + 0.76, -8.05, -6.95, M.madeira, 0.015);
for (const x of [-12.3, -9.7]) bloco(x - 0.05, x + 0.05, P, P + 0.7, -7.8, -7.2, M.madeira);
bloco(-12.3, -9.7, P + 0.12, P + 0.18, -7.53, -7.47, M.madeira);
cilindro(0.28, -11, P + 0.76, P + 0.84, -7.5, M.vaso); // fruteira baixa de centro (a câmera passa logo acima)
for (const x of [-12.1, -11, -9.9]) {
  for (const [z, encosto] of [[-8.5, -8.72], [-6.5, -6.28]]) {
    for (const [dx, dz] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) cilindro(0.014, x + dx, P, P + 0.44, z + dz, M.madeira, 6);
    almofada(x - 0.23, x + 0.23, P + 0.42, P + 0.5, z - 0.23, z + 0.23, M.tecido, 0.03);
    almofada(x - 0.22, x + 0.22, P + 0.55, P + 0.92, encosto - 0.025, encosto + 0.025, M.tecido, 0.02);
    for (const dx of [-0.2, 0.2]) cilindro(0.012, x + dx, P + 0.44, P + 0.6, encosto, M.madeira, 6);
  }
}
bloco(-12.2, -9.8, T - 1.5, T - 1.42, -7.56, -7.44, M.metal); // pendente linear
for (const x of [-12, -10]) cilindro(0.006, x, T - 1.42, T, -7.5, M.metal, 6);

// ---------- suíte ----------
bloco(12.5, 16.5, P + 0.02, P + 0.04, -4, -0.3, M.tapete, { sombra: false });
bloco(13.2, 15.8, P, P + 2.6, -0.4, -0.15, M.madeira); // painel da cabeceira
bloco(13.55, 15.45, P + 0.08, P + 0.4, -2.4, -0.45, M.madeira); // base da cama, recuada
almofada(13.45, 15.55, P + 0.4, P + 0.62, -2.5, -0.4, M.tecidoClaro, 0.06); // colchão
almofada(13.4, 15.6, P + 0.6, P + 0.7, -2.55, -1.1, M.tecidoClaro, 0.05); // edredom dobrado
almofada(13.4, 15.6, P + 0.66, P + 0.72, -2.4, -1.9, M.tapete, 0.02); // manta nos pés
for (const x of [13.95, 15.05]) almofada(x - 0.42, x + 0.42, P + 0.62, P + 0.84, -0.95, -0.5, M.tecidoClaro, 0.08); // travesseiros
for (const x of [12.9, 16.1]) {
  bloco(x - 0.3, x + 0.3, P + 0.15, P + 0.5, -0.85, -0.4, M.madeira); // criados suspensos
  cilindro(0.05, x, P + 0.5, P + 0.75, -0.62, M.metal, 8);
  cilindro(0.14, x, P + 0.75, P + 0.95, -0.62, M.tecidoClaro);
}
almofada(13.6, 15.4, P + 0.3, P + 0.45, -3.05, -2.6, M.couro, 0.04); // banco ao pé da cama
for (const x of [13.7, 15.3]) bloco(x - 0.03, x + 0.03, P, P + 0.3, -3.0, -2.65, M.metal);
almofada(18.1, 18.9, P + 0.2, P + 0.42, -9, -8.2, M.tecido, 0.06); // poltrona de leitura
almofada(18.1, 18.9, P + 0.36, P + 0.85, -8.38, -8.18, M.tecido, 0.06);
for (const [dx, dz] of [[-0.35, -0.35], [0.35, -0.35], [-0.35, 0.35], [0.35, 0.35]]) cilindro(0.015, 18.5 + dx, P, P + 0.2, -8.6 + dz, M.madeira, 6);
cilindro(0.02, 19.3, P, P + 1.5, -9.2, M.metal);
cilindro(0.2, 19.3, P + 1.5, P + 1.8, -9.2, M.tecidoClaro);
bloco(19.3, 19.85, P, T - 0.1, -7, -1, M.madeira); // marcenaria do closet
for (let z = -6.5; z < -1; z += 1) bloco(19.28, 19.3, P + 0.1, T - 0.2, z - 0.005, z + 0.005, M.escuro, { sombra: false }); // juntas das portas

// ---------- decoração: a casa mobiliada por inteiro, sem piso vazio entre os ambientes ----------
// estante e objetos são o que tira a cara de render de vitrine: o Seedance só mobilia o que o rascunho mobilia
function livros(x0, x1, y, z0, z1) {
  let x = x0;
  while (x < x1 - 0.05) {
    const w = 0.03 + aleatório() * 0.04, h = 0.2 + aleatório() * 0.14;
    bloco(x, x + w, y, y + h, z0, z1, [M.couro, M.tecidoClaro, M.quadro, M.escuro, M.tapete][Math.floor(aleatório() * 5)], { sombra: false });
    x += w + 0.005;
    if (aleatório() > 0.85) x += 0.15; // vão com um objeto deitado
  }
}
function cortina(x0, x1, z) { // linho em pregas, do forro ao piso
  for (let x = x0, i = 0; x < x1; x += 0.11, i++) bloco(x, x + 0.12, P, T - 0.04, z - 0.05 + (i % 2) * 0.06, z + (i % 2) * 0.06, M.linho, { sombra: false });
  bloco(x0 - 0.05, x1 + 0.05, T - 0.06, T - 0.03, z - 0.06, z + 0.08, M.metal, { sombra: false });
}
function arranjo(x, y, z, alto = 0.5) { // vaso com galhos e folhas
  cilindro(0.11, x, y, y + 0.32, z, M.vaso);
  for (let i = 0; i < 5; i++) cilindro(0.006, x + (aleatório() - 0.5) * 0.2, y + 0.32, y + 0.32 + alto * (0.6 + aleatório() * 0.4), z + (aleatório() - 0.5) * 0.2, M.tronco, 4);
  copa(x, y + 0.32 + alto * 0.8, z, 0.28, 5);
}

// entrada: aparador na fachada, mesa redonda com arranjo sobre tapete redondo
bloco(2.2, 5.6, P + 0.1, P + 0.85, 9.35, 9.85, M.madeira);
arranjo(2.8, P + 0.85, 9.6, 0.6);
cilindro(0.09, 4.3, P + 0.85, P + 1.35, 9.6, M.metal); // escultura
cilindro(0.16, 5.1, P + 0.85, P + 0.95, 9.6, M.pedraEscura);
const tapeteRedondo = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 0.02, 48), M.tapete);
tapeteRedondo.position.set(3.8, P + 0.03, 6.6);
tapeteRedondo.receiveShadow = true;
scene.add(tapeteRedondo);
cilindro(0.75, 3.8, P + 0.68, P + 0.74, 6.6, M.marmore, 40); // mesa redonda
cilindro(0.22, 3.8, P, P + 0.68, 6.6, M.pedraEscura, 24);
arranjo(3.8, P + 0.74, 6.6, 0.7);

// living: piano de cauda entre a lareira e o sofá
{
  const forma = new THREE.Shape();
  forma.moveTo(0, 0); forma.lineTo(1.5, 0); forma.lineTo(1.5, 0.7);
  forma.bezierCurveTo(1.5, 1.5, 0.7, 1.4, 0.55, 2.1); forma.lineTo(0, 2.1); forma.closePath();
  const corpo = new THREE.Mesh(new THREE.ExtrudeGeometry(forma, { depth: 0.32, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02 }), M.laca);
  corpo.rotation.x = -Math.PI / 2;
  corpo.position.set(-2.6, P + 0.62, -4.3);
  corpo.castShadow = corpo.receiveShadow = true;
  scene.add(corpo);
  const tampa = new THREE.Mesh(new THREE.ExtrudeGeometry(forma, { depth: 0.02, bevelEnabled: false }), M.laca);
  tampa.rotation.set(-Math.PI / 2, 0, 0);
  tampa.rotateY(-0.6); // aberta, pelo lado reto
  tampa.position.set(-2.6, P + 0.96, -4.3);
  tampa.castShadow = true;
  scene.add(tampa);
  for (const [x, z] of [[-2.4, -4.5], [-1.2, -4.5], [-2.2, -6.1]]) cilindro(0.05, x, P, P + 0.62, z, M.laca, 10);
  almofada(-2.3, -1.4, P + 0.45, P + 0.52, -4.1, -3.75, M.couro, 0.02); // banqueta
  for (const x of [-2.25, -1.45]) for (const z of [-4.05, -3.8]) cilindro(0.015, x, P, P + 0.45, z, M.laca, 6);
}
// aparador atrás do sofá, com abajures e livros
bloco(1.2, 4.8, P, P + 0.72, -1.62, -1.25, M.madeira);
for (const x of [1.6, 4.4]) { cilindro(0.07, x, P + 0.72, P + 1.05, -1.43, M.vaso, 10); cilindro(0.18, x, P + 1.05, P + 1.3, -1.43, M.tecidoClaro); }
livros(2.6, 3.4, P + 0.72, -1.55, -1.3);
// estante embutida na parede da suíte, ao lado da tela
bloco(7.45, 7.85, P, P + 3.2, 6, 9.6, M.madeira);
for (let y = P + 0.4; y < P + 3.1; y += 0.55) {
  bloco(7.3, 7.85, y, y + 0.03, 6, 9.6, M.madeira, { sombra: false });
  livros(7.35, 7.75, y + 0.03, 6.1, 9.5); // lombadas viradas para o living: largura no eixo x
}
// escultura em pedestal na passagem para a suíte, e vasos grandes junto ao vidro
bloco(6.5, 7.1, P, P + 0.9, -4.9, -4.3, M.pedra);
const escultura = new THREE.Mesh(new THREE.TorusKnotGeometry(0.22, 0.07, 80, 12), M.metal);
escultura.position.set(6.8, P + 1.25, -4.6);
escultura.castShadow = true;
scene.add(escultura);
planta(-2.6, -9.3, 1.1);
planta(0.9, -9.35, 0.9);
// poltronas de leitura junto à tela
for (const z of [1.2, 3.0]) {
  almofada(6.1, 6.9, P + 0.2, P + 0.42, z - 0.4, z + 0.4, M.tecidoClaro, 0.06);
  almofada(6.75, 6.95, P + 0.36, P + 0.85, z - 0.4, z + 0.4, M.tecidoClaro, 0.06);
}
cilindro(0.25, 6.4, P + 0.5, P + 0.53, 2.1, M.marmore);
cilindro(0.03, 6.4, P, P + 0.5, 2.1, M.metal, 8);
// cortinas de linho nos cantos do vidro
cortina(-19.7, -18.2, -9.8);
cortina(6.4, 7.8, -9.8);
cortina(18.4, 19.8, -9.8);

// estar íntimo entre a entrada e a cozinha (o vão que a câmera vê logo depois da porta)
bloco(-12.8, -6.4, P + 0.02, P + 0.04, 4.6, 9.0, M.tapete, { sombra: false });
for (const [z0, z1, zEnc0, zEnc1] of [[7.6, 8.6, 8.4, 8.65], [5.0, 6.0, 4.95, 5.2]]) { // dois sofás frente a frente
  bloco(-11.8, -7.4, P, P + 0.12, z0 + 0.05, z1 - 0.05, M.escuro);
  for (const x of [-11.25, -10.15, -9.05, -7.95]) almofada(x - 0.54, x + 0.54, P + 0.12, P + 0.42, z0, z1, M.tecidoClaro, 0.08);
  almofada(-11.8, -7.4, P + 0.3, P + 0.82, zEnc0, zEnc1, M.tecidoClaro, 0.1);
}
almofada(-10.6, -8.6, P + 0.3, P + 0.36, 6.4, 7.2, M.madeira, 0.02); // mesa de centro
bloco(-10.3, -8.9, P, P + 0.3, 6.55, 7.05, M.madeira);
livros(-10.4, -9.8, P + 0.36, 6.6, 6.9);
cilindro(0.12, -9.1, P + 0.36, P + 0.5, 6.8, M.pedraEscura, 16);
bloco(-11.6, -7.6, P + 1.2, P + 3.1, 9.8, 9.84, M.quadroClaro); // tela grande na parede de pedra
cilindro(0.02, -12.4, P, P + 1.6, 8.4, M.metal); cilindro(0.25, -12.4, P + 1.6, P + 1.9, 8.4, M.tecidoClaro);
planta(-6.0, 9.0, 1.1);

// jardim interno baixo entre o estar e a ilha: a câmera passa por cima
bloco(-12.6, -5.6, P, P + 0.45, 1.0, 2.4, M.pedra);
bloco(-12.45, -5.75, P + 0.45, P + 0.47, 1.15, 2.25, M.terra, { sombra: false });
for (let x = -12.1; x < -5.9; x += 0.7) arbusto(x + (aleatório() - 0.5) * 0.3, 1.7 + (aleatório() - 0.5) * 0.5, 0.55 + aleatório() * 0.2, P + 0.45);

// jantar: tapete, buffet e quadro na parede de pedra
bloco(-13.6, -8.4, P + 0.02, P + 0.04, -9.4, -5.6, M.tapete, { sombra: false });
bloco(-19.85, -19.35, P + 0.1, P + 0.8, -9.6, -6.6, M.madeira);
arranjo(-19.6, P + 0.8, -8.9, 0.5);
cilindro(0.1, -19.6, P + 0.8, P + 1.1, -7.2, M.metal);
bloco(-19.84, -19.8, P + 1.3, P + 3.0, -9.3, -6.9, M.quadroClaro);
// bancada: cafeteira, tábua, potes e vaso
bloco(-19.75, -19.4, P + 0.96, P + 1.36, -5.4, -4.9, M.metal);
bloco(-19.8, -19.5, P + 0.96, P + 1.0, -3.5, -2.8, M.madeira);
for (const z of [-1.2, -0.95, -0.7]) cilindro(0.07, -19.6, P + 0.96, P + 1.18 + aleatório() * 0.1, z, M.vaso, 10);
arranjo(-19.55, P + 0.96, 1.8, 0.4);
planta(-19.1, 8.7, 1.1);

// suíte: cômoda com quadro, plantas e pendentes ao lado da cama
bloco(16.8, 19.2, P + 0.15, P + 0.85, -0.65, -0.15, M.madeira);
bloco(17.3, 18.7, P + 1.3, P + 2.5, -0.17, -0.15, M.quadro);
arranjo(17.2, P + 0.85, -0.4, 0.4);
livros(18.2, 18.8, P + 0.85, -0.55, -0.25);
for (const x of [12.9, 16.1]) { cilindro(0.005, x, P + 1.3, T, -0.62, M.metal, 4); cilindro(0.09, x, P + 1.1, P + 1.3, -0.62, M.metal, 12); }
planta(11.3, -0.9, 1.0);
planta(9.0, -9.3, 0.9);

// ---------- fundos: deck, piscina de borda infinita, estar externo ----------
bloco(-20.5, 20.5, 0, P, -15, -10.2, M.deck);
bloco(-14.6, 14.6, 0, P, -15.6, -15, M.pedra); // borda perto
bloco(-14.6, -14, 0, P, -21.2, -15.6, M.pedra);
bloco(14, 14.6, 0, P, -21.2, -15.6, M.pedra);
bloco(-14, 14, 0, P - 0.06, -21.2, -15.6, M.agua, { sombra: false }); // borda infinita do lado de lá
// espreguiçadeiras de teca: estrutura baixa com pés, colchonete e encosto inclinado virado para a piscina
for (const x of [-6, -3.6, 3.6, 6]) {
  for (const [dx, dz] of [[-0.32, -11.95], [0.32, -11.95], [-0.32, -13.75], [0.32, -13.75]]) bloco(x + dx - 0.03, x + dx + 0.03, P, P + 0.18, dz - 0.03, dz + 0.03, M.madeira);
  bloco(x - 0.36, x + 0.36, P + 0.18, P + 0.24, -13.85, -11.9, M.madeira); // estrado
  almofada(x - 0.34, x + 0.34, P + 0.24, P + 0.32, -13.3, -11.92, M.tecidoClaro, 0.03); // colchonete
  const encosto = almofada(x - 0.34, x + 0.34, -0.04, 0.04, -0.4, 0.4, M.tecidoClaro, 0.03);
  encosto.position.set(x, P + 0.52, -13.55);
  encosto.rotation.x = 0.9; // levantado a ~50°, apoiado do lado da casa
  arranjo(x + 0.75, P, -12.2, 0.2); // vaso baixo entre as espreguiçadeiras
}
// estar externo sob o balanço: sofá de teca com almofadas soltas e mesa de centro
bloco(16.85, 19.75, P + 0.1, P + 0.2, -12.2, -11.25, M.madeira);
for (const [dx, dz] of [[16.9, -12.15], [19.7, -12.15], [16.9, -11.3], [19.7, -11.3]]) bloco(dx - 0.03, dx + 0.03, P, P + 0.1, dz - 0.03, dz + 0.03, M.madeira);
for (const x of [17.35, 18.3, 19.25]) {
  almofada(x - 0.46, x + 0.46, P + 0.2, P + 0.4, -12.2, -11.35, M.tecidoClaro, 0.06);
  almofada(x - 0.46, x + 0.46, P + 0.35, P + 0.82, -11.45, -11.22, M.tecidoClaro, 0.08);
}
almofada(17.6, 19, P + 0.3, P + 0.36, -13.6, -12.8, M.madeira, 0.02);
for (const x of [17.75, 18.85]) bloco(x - 0.04, x + 0.04, P, P + 0.3, -13.45, -12.95, M.madeira);
arranjo(18.3, P + 0.36, -13.2, 0.25);

// ---------- frente: espelho d'água com pisantes e árvore em ilha ----------
bloco(-13, 13, 0, 0.06, 10.6, 23, M.agua, { sombra: false });
bloco(-13.3, 13.3, 0, 0.12, 23, 23.3, M.pedra);
bloco(-13.3, -13, 0, 0.12, 10.6, 23, M.pedra);
bloco(13, 13.3, 0, 0.12, 10.6, 23, M.pedra);
for (let z = 22.3; z > 11.4; z -= 1.25) bloco(-0.85, 1.25, 0.02, 0.18, z - 0.42, z + 0.42, M.concreto);
bloco(-1, 1.4, 0.18, P, 10.6, 11.4, M.concreto); // degrau até o embasamento
bloco(-8.5, -5.5, 0, 0.3, 15.5, 18.5, M.pedra); // ilha da árvore

// ---------- árvores e arbustos ----------
// tronco que se abre em galhos até a copa
function árvore(x, z, escala = 1, base = 0) {
  const s = escala * (0.8 + aleatório() * 0.5);
  const alto = (2.6 + aleatório() * 1.4) * s;
  const tronco = new THREE.Mesh(new THREE.CylinderGeometry(0.09 * s, 0.17 * s, alto, 7), M.tronco);
  tronco.position.set(x, base + alto / 2, z);
  tronco.rotation.set((aleatório() - 0.5) * 0.12, 0, (aleatório() - 0.5) * 0.12);
  tronco.castShadow = true;
  scene.add(tronco);
  for (let i = 0; i < 3; i++) {
    const galho = new THREE.Mesh(new THREE.CylinderGeometry(0.03 * s, 0.07 * s, 1.6 * s, 5), M.tronco);
    const ang = aleatório() * Math.PI * 2;
    galho.position.set(x + Math.cos(ang) * 0.45 * s, base + alto + 0.4 * s, z + Math.sin(ang) * 0.45 * s);
    galho.rotation.set(Math.sin(ang) * 0.7, 0, -Math.cos(ang) * 0.7);
    galho.castShadow = true;
    scene.add(galho);
  }
  copa(x, base + alto + 1.1 * s, z, (1.6 + aleatório() * 1.0) * s, 12 + Math.floor(aleatório() * 8));
}
// palmeira: tronco curvo em gomos e folhas compridas caindo em volta da coroa
function palmeira(x, z, s = 1) {
  const alto = (6 + aleatório() * 3) * s, gomos = 8;
  const curva = (aleatório() - 0.5) * 1.6 * s, rumo = aleatório() * Math.PI * 2;
  let topo;
  for (let i = 0; i < gomos; i++) {
    const t0 = i / gomos, t1 = (i + 1) / gomos;
    const p0 = new THREE.Vector3(x + Math.cos(rumo) * curva * t0 * t0, alto * t0, z + Math.sin(rumo) * curva * t0 * t0);
    const p1 = new THREE.Vector3(x + Math.cos(rumo) * curva * t1 * t1, alto * t1, z + Math.sin(rumo) * curva * t1 * t1);
    const gomo = new THREE.Mesh(new THREE.CylinderGeometry(0.15 * s, 0.17 * s, p0.distanceTo(p1), 7), M.troncoClaro);
    gomo.position.copy(p0).lerp(p1, 0.5);
    gomo.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p1.clone().sub(p0).normalize());
    gomo.castShadow = true;
    scene.add(gomo);
    topo = p1;
  }
  const folhas = 10 + Math.floor(aleatório() * 4);
  for (let i = 0; i < folhas; i++) {
    const comp = (2.4 + aleatório() * 0.8) * s;
    const geo = new THREE.BoxGeometry(0.5 * s, 0.03, comp);
    geo.translate(0, 0, comp / 2);
    const folha = new THREE.Mesh(geo, aleatório() > 0.5 ? M.folha : M.folhaClara);
    folha.position.copy(topo);
    folha.rotation.order = 'YXZ';
    folha.rotation.y = (i / folhas) * Math.PI * 2 + aleatório() * 0.3;
    folha.rotation.x = 0.25 + aleatório() * 0.6; // caem para fora
    folha.castShadow = true;
    scene.add(folha);
  }
}
function arbusto(x, z, s = 1, base = 0) {
  const cor = VERDES();
  for (let i = 0; i < 4; i++) {
    const g = new THREE.Mesh(bolha(s * (0.3 + aleatório() * 0.25)), cor);
    g.position.set(x + (aleatório() - 0.5) * s * 1.2, base + s * (0.2 + aleatório() * 0.2), z + (aleatório() - 0.5) * s * 1.2);
    g.scale.set(1, 0.65 + aleatório() * 0.3, 1);
    g.castShadow = true;
    scene.add(g);
  }
}
for (const [x, z, s] of [[-15.5, 12.5, 1], [15.5, 12, 1.1], [-16, 22, 0.9], [16.5, 23.5, 1], [-23, -12, 1.1], [23, -13.5, 1], [-22.5, -2, 0.9], [23, 6, 1]]) palmeira(x, z, s);
árvore(-7, 17, 1.3, 0.3);
for (let i = 0; i < 6; i++) arbusto(-8.2 + aleatório() * 2.4, 15.8 + aleatório() * 2.4, 0.5); // forração na ilha
árvore(-24, 17, 1.4); árvore(24, 15, 1.2); árvore(-26, 6, 1.3); árvore(26, 4, 1.5);
árvore(-25, 27, 1.1); árvore(22, 28, 1.2);
// canteiros contornando a casa, o espelho d'água e o deck
for (let z = -14; z < 24; z += 1.6) { arbusto(-21.8 - aleatório(), z, 0.9); arbusto(21.8 + aleatório(), z, 0.9); }
for (let x = -13; x <= 13; x += 1.7) arbusto(x, 24.3 + aleatório() * 0.6, 0.8);
for (const x of [-18, -16.5, 16, 17.5]) arbusto(x, 11.6, 0.7);
for (let i = 0; i < 80; i++) {
  const x = (aleatório() - 0.5) * 200;
  const z = -26 - aleatório() * 100;
  if (Math.abs(x) < 45 && z > -80) continue; // gramado aberto atrás da piscina, para os morros aparecerem
  árvore(x, z, 1 + aleatório() * 0.8);
}
for (let i = 0; i < 34; i++) {
  const lado = aleatório() > 0.5 ? 1 : -1;
  árvore(lado * (30 + aleatório() * 45), -12 + aleatório() * 70, 1 + aleatório() * 0.6);
}
for (let x = -40; x <= 40; x += 2.5) arbusto(x + aleatório(), -24 - aleatório() * 2, 1.1); // cerca viva no fim do gramado

// ---------- voo ----------
// Marcos [segundo, posição, para onde olha]. A posição passa por uma Catmull-Rom com os marcos no tempo
// (cada trecho leva o tempo marcado), depois uma média gaussiana nos quadros tira os trancos de velocidade
// nas emendas. A inclinação nas curvas sai da velocidade de giro, como num drone FPV.
const marcos = [
  [0.0, [-34, 24, 52], [0, 0, 2]], // alto, a casa inteira
  [1.9, [-14, 10, 34], [0, 1, 6]], // mergulho
  [3.4, [-1, 1.5, 24], [0, 1.4, 10]], // rente ao espelho d'água
  [4.5, [0.3, 1.7, 14], [0, 1.8, 0]], // pisantes
  [5.25, [0, 2.0, 10], [-3, 1.8, 2]], // porta
  [6.15, [-2.2, 2.1, 6.2], [-10, 1.6, 0]], // vira à esquerda, por fora da lareira
  [7.05, [-8, 2.0, 4.2], [-12, 1.2, -3]], // cozinha
  [7.95, [-15, 2.2, 0.3], [-12, 1.0, -3]], // contorna a ilha
  [8.85, [-15.2, 1.9, -6.5], [-6, 1.2, -7]], // jantar
  [9.9, [-6, 1.8, -7.9], [4, 1.4, -7.5]], // rente ao vidro
  [10.95, [4, 1.8, -8.0], [12, 1.4, -6.5]], // living, atrás das poltronas
  [12.0, [10.2, 1.85, -7.6], [15, 1.3, -3.5]], // entra na suíte, já virando devagar para a cama
  [13.0, [14.3, 1.85, -8.6], [14.6, 1.2, -1.5]], // de frente para a cama, junto à porta de correr
  [14.0, [14.5, 2.4, -13.5], [13.5, 1.4, -2]], // sai de ré pela porta de correr, ainda olhando a suíte
  [15.0, [13, 5.2, -22], [6, 2, -4]], // sobe de ré sobre a piscina: a casa inteira entra no quadro
];
const v = a => new THREE.Vector3(...a);
const curvaPos = new THREE.CatmullRomCurve3(marcos.map(m => v(m[1])), false, 'centripetal');
const curvaOlha = new THREE.CatmullRomCurve3(marcos.map(m => v(m[2])), false, 'centripetal');

function noTempo(curva, t) {
  let i = 0;
  while (i < marcos.length - 2 && t > marcos[i + 1][0]) i++;
  const f = Math.min(Math.max((t - marcos[i][0]) / (marcos[i + 1][0] - marcos[i][0]), 0), 1);
  return curva.getPoint((i + f) / (marcos.length - 1));
}
function suavizar(lista, sigma) {
  const r = Math.ceil(sigma * 3);
  return lista.map((_, i) => {
    const soma = new THREE.Vector3();
    let peso = 0;
    for (let k = -r; k <= r; k++) {
      const j = Math.min(Math.max(i + k, 0), lista.length - 1);
      const w = Math.exp(-(k * k) / (2 * sigma * sigma));
      soma.addScaledVector(lista[j], w);
      peso += w;
    }
    return soma.divideScalar(peso);
  });
}
const tempos = [...Array(TOTAL).keys()].map(i => (i / (TOTAL - 1)) * DURACAO);
const posições = suavizar(tempos.map(t => noTempo(curvaPos, t)), 5);
const olhares = suavizar(tempos.map(t => noTempo(curvaOlha, t)), 5);
// rumo (giro em torno do Y), desenrolado para não saltar em ±180°
const rumos = [];
posições.forEach((p, i) => {
  const d = olhares[i].clone().sub(p);
  let a = Math.atan2(-d.x, -d.z);
  if (i) while (a - rumos[i - 1] > Math.PI) a -= 2 * Math.PI;
  if (i) while (a - rumos[i - 1] < -Math.PI) a += 2 * Math.PI;
  rumos.push(a);
});
const INCLINA = 0.14, MAX_INCLINA = 0.4; // rad por (rad/s) de giro; teto de ~23°
const inclinações = suavizar(rumos.map((a, i) => {
  const giro = (rumos[Math.min(i + 1, TOTAL - 1)] - rumos[Math.max(i - 1, 0)]) / (2 / FPS);
  return new THREE.Vector3(Math.max(-MAX_INCLINA, Math.min(MAX_INCLINA, giro * INCLINA)), 0, 0);
}), 6).map(p => p.x);

function posicionar(i) {
  camera.position.copy(posições[i]);
  camera.up.set(0, 1, 0);
  camera.lookAt(olhares[i]);
  camera.rotateZ(inclinações[i]); // curva à esquerda inclina à esquerda
}

// ---------- pós: oclusão ambiente para os volumes lerem como volume ----------
const alvoRender = new THREE.WebGLRenderTarget(innerWidth, innerHeight, { samples: 4, type: THREE.HalfFloatType });
const composer = new EffectComposer(renderer, alvoRender);
composer.addPass(new RenderPass(scene, camera));
const ao = new GTAOPass(scene, camera, innerWidth, innerHeight);
ao.updateGtaoMaterial({ radius: 0.6, distanceFallOff: 1, thickness: 1 });
ao.blendIntensity = 0.8;
composer.addPass(ao);
composer.addPass(new OutputPass());

function quadro(i) {
  posicionar(i);
  composer.render();
}

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  composer.setSize(innerWidth, innerHeight);
});

// ?grava: o grava.mjs pede quadro a quadro; sem ele, toca em loop para conferir no navegador
if (new URLSearchParams(location.search).has('grava')) {
  // colisões: quadros em que a câmera (com folga de 25 cm) entra em algum volume, menos chão, céu e morros
  const caixas = [];
  scene.traverse(o => { if (o.isMesh && !['PlaneGeometry', 'SphereGeometry'].includes(o.geometry.type)) caixas.push([o, new THREE.Box3().setFromObject(o)]); });
  const colisões = () => posições.flatMap((p, i) => caixas
    .filter(([, c]) => c.distanceToPoint(p) < 0.25)
    .map(([o, c]) => ({ quadro: i, s: +(i / FPS).toFixed(2), centro: c.getCenter(new THREE.Vector3()).toArray().map(n => +n.toFixed(1)) })));
  // brusquidão: velocidade de giro (graus por segundo) e inclinação (graus) por quadro
  const giros = () => rumos.map((a, i) => ({
    s: +(i / FPS).toFixed(2),
    giro: +(Math.abs(rumos[Math.min(i + 1, TOTAL - 1)] - rumos[Math.max(i - 1, 0)]) / (2 / FPS) * 180 / Math.PI).toFixed(0),
    inclina: +(Math.abs(inclinações[i]) * 180 / Math.PI).toFixed(0),
  }));
  window.previz = { total: TOTAL, fps: FPS, quadro, colisões, giros };
} else {
  const início = performance.now();
  renderer.setAnimationLoop(() => quadro(Math.floor(((performance.now() - início) / 1000) * FPS) % TOTAL));
}
