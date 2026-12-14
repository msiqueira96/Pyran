# Clareira: landing page de condomínio de casas com um voo de drone inteiro preso ao scroll

## Antes de começar: pergunte

Antes de escrever qualquer código, faça estas perguntas, uma por vez e em linguagem simples (a pessoa pode não ser programadora):

1. **O que você quer fazer com este site?**
   - **Montar a demo como ela é**, para ver funcionando e trocar depois.
   - **Fazer o site do meu empreendimento ou da minha marca** com esta estrutura e estas animações.
   - **Usar só algumas peças** (o voo preso ao scroll ou uma seção) num site que já tenho.
2. Se for o empreendimento dela: o nome, o que vende (casas, lotes, apartamentos), quantas unidades, metragens, prazo de entrega, como agenda visita, e **que material já tem** (vídeo de drone, renders, fotos, planta, logo, cores). Avise desde já que o voo do topo mostra a casa da demo: com o imóvel dela, ele só fica igual com um vídeo novo, um plano só que entra e sai da casa (filmado com drone ou gerado, passo a passo em `arquivos/receitas/LEIA.md`); sem vídeo, o topo funciona com seis fotos fixas que trocam por corte.
3. Se forem peças: quais, e onde está o site que vai recebê-las.

Depois, em qualquer caminho, **monte primeiro a demo completa como descrita abaixo** e confira que ela roda: é o caminho testado e fica de referência. Só então aplique a marca ou extraia as peças, seguindo a seção "Personalizar" do guia. Termine com uma lista curta do que ainda é da demo e do que falta a pessoa mandar.

## A demo

Construa a landing page da **Clareira**, um condomínio de doze casas assinadas em lotes grandes dentro da mata, em lançamento. Leia antes o guia do projeto desta pasta (`CLAUDE.md`, ou `AGENTS.md` no Codex e outros agentes: design system, regras de qualidade e como personalizar) e olhe as imagens em `arquivos/conceito/`: elas são o alvo visual de cada trecho do voo e de cada seção. O vídeo já vem quebrado em quadros em `arquivos/frames/` e os três módulos que ligam os quadros ao scroll estão prontos em `arquivos/motion/`; use-os como estão.

---

## Parte 1 — O site

### Marca e tom
- Clareira: 12 casas em 38 hectares, 70% da área em reserva de mata, lotes de 4.000 a 6.500 m², casas térreas de 640 a 820 m² com 4 ou 5 suítes, entrega das primeiras em 2028. A casa do vídeo é a **Casa 07**, a casa-modelo: 780 m², 4 suítes (a principal com 64 m²), lote de 5.200 m².
- Tom de incorporadora pequena e de ficha de arquiteto: fatos curtos, frases que cabem numa linha. Nada de "exclusivo", "experiência", "refúgio", "sofisticado". Nenhuma cidade ou estado na copy.
- Sem logo: só o wordmark "Clareira" na fonte da marca.
- Fora do vídeo a página é **clara e fria** (para as fotos de fim de tarde parecerem mais quentes): fundo `#f1f0ed`, segundo plano `#e6e4df`, fios `#d6d3cc`, texto `#161614`, secundário `#6b6963`. Por baixo do vídeo `#121310`; texto sobre o vídeo `#f8f4ec`. **Sem cor de acento**: botão é pílula escura (ou clara sobre o vídeo).
- Uma família só: **Urbanist** variável. Wordmark em 560 com tracking −0,035em; títulos em 400 com tracking −0,025 a −0,03em; texto em 400/450.

### A peça principal: o voo inteiro preso ao scroll
O topo da página é o vídeo inteiro (15 s, um plano contínuo de drone, fim de tarde), desenhado num `<canvas>` preso à tela enquanto a seção rola, sem nenhuma seção no meio. O que o vídeo mostra:

| vídeo | trecho |
|---|---|
| 0–2,3 s | aéreo alto da casa térrea branca num gramado aberto na mata, mergulho até o espelho d'água |
| 2,3–4 s | pisantes de travertino sobre a água até a porta pivotante aberta |
| 4–6,9 s | entra, passa pela lareira solta e pelo estar, sobrevoa o jardim interno até a ilha da cozinha |
| 6,9–9,4 s | mesa de jantar junto ao vidro, galeria com piano, oliveiras e living |
| 9,4–12 s | suíte: de frente para a cama, recua até a porta de correr |
| 12–15 s | sai de ré e sobe sobre a piscina: a casa inteira acesa pelos fundos, com o deck |

Seis **marcos**, um por trecho. Cada marco tem, **no topo, centrado** (o espaço que o voo deixa livre o tempo todo: o céu por fora, o forro de freijó por dentro), um título de no máximo 2 linhas e uma linha pequena embaixo; e, **no canto inferior esquerdo**, uma legenda com o nome do ambiente (um pouco maior, 560) e uma linha de dados:

| `data-de` | título | linha | legenda |
|---|---|---|---|
| 0 | Doze casas numa clareira de mata. (é o `<h1>`) | Lotes de 4 a 6 mil m², cercados por 38 hectares de reserva. | O condomínio · 12 lotes · 38 ha de reserva · entrega em 2028 |
| 2.3 | Chega-se pela água. | Pisantes de travertino até a porta pivotante. | Chegada · Espelho d'água de 140 m² · porta pivotante de 4 m |
| 4 | A casa gira em torno do jardim. | Lareira solta, estar íntimo e um jardim interno sob a laje. | Estar e jardim interno · Pé-direito de 3,6 m · lareira a lenha |
| 6.9 | Trinta metros de vidro para o vale. | Jantar, piano e living na mesma fachada, de frente para o poente. | Jantar e galeria · Vidro do piso ao forro · fachada para o poente |
| 9.4 | Quatro suítes, todas para a mata. | A principal tem 64 m² e abre para o deck. | Suíte principal · 64 m² · closet e banho voltados para a mata |
| 12 | Casa 07, uma de doze. | Visitas à casa-modelo com hora marcada. + botão claro "Agendar visita" (âncora `#visita`) | Casa 07 · 780 m² · 4 suítes · lote de 5.200 m² |

(Na legenda, o nome do ambiente vai num `<b>` e a linha de dados num `<span>`; o "·" separa os dados.)

Como se comporta (já está pronto em `arquivos/motion/voo.js`; o HTML e o CSS são seus):
- **Texto por tempo, vídeo por scroll.** O scroll dá um segundo de vídeo; o filme segue esse alvo amortecido e com **teto de velocidade** (1,5 s de vídeo por segundo). Os textos trocam pelo segundo em que o filme está e entram e saem **por tempo**, nunca scrubados.
- **Rolando rápido**, o voo vira um play de ~10 s pelos cômodos, e a página só sai dele quando o filme chega ao último quadro (uma "parede" no fim). Para trás, longe demais, e nos links que atravessam o voo, o filme corta por um fade curto direto para lá.
- 16 telas de rolagem para os 15 s (mais rolagem dentro da casa que no aéreo), parado no 1º quadro no começo e no último no fim. No celular, meia tela a mais de último quadro parado: quando a barra do navegador some, a tela cresce, e a seção seguinte não pode aparecer antes do fim do filme.
- Sem HUD, contador, régua de progresso, "role para baixo" nem rótulo com traço. Só o título, a linha e a legenda.

O véu para ler o texto: um gradiente liso escuro do topo (`rgba(14,11,8,.52)` → transparente em 62%), outro do pé (`.46` → transparente em 36%) e um radial no canto inferior esquerdo (`.34`), sob a legenda, porque o piso de mármore é claro. Título com uma sombra de texto bem leve.

### Loader
A página só aparece depois de carregar: um fundo `#121310` com o wordmark "Clareira" no centro (34–52 px, 560) e, embaixo, uma linha de 1 px e ~130 px de largura que enche da esquerda conforme os quadros do voo chegam. Sai quando a fonte está pronta e metade dos quadros carregou (teto de 12 s), com um fade e o wordmark subindo 10 px; nunca menos de 0,7 s na tela (com tudo em cache, não pisca). A rolagem fica travada enquanto ele está na tela, e o primeiro título do voo entra logo depois que ele sai. Pronto em `arquivos/motion/carga.js`.

### Nav
Fixa. Só o wordmark "Clareira" à esquerda (24 px, link para `#topo`) e a pílula "Agendar visita" à direita (âncora `#visita`): de vidro claro sobre o voo (fundo branco a 14%, contorno a 32%, `backdrop-filter`), que enche de branco no hover. Quando a primeira seção clara passa por baixo, a nav ganha fundo da cor da página a 86% com desfoque e um fio embaixo, o texto fica escuro e a pílula vira escura.

### Depois do voo: seções claras, calmas e controladas
Fundo claro liso, título curto centrado (até 2 linhas, Urbanist 400, `clamp(32px, 2vw + 16px, 52px)`) com uma linha cinza pequena embaixo, e **uma ou duas fotos grandes por vez**, de cantos arredondados (`clamp(12px, 1.2vw, 18px)`), largura máxima 1180 px. Nunca mosaico, tabela, ícone, selo ou card com sombra. Tudo entra por marco ao chegar na tela: fade e subida de 24 px, e a foto assenta de um zoom de 1,06 em 1,8 s.

1. **O condomínio** (`#condominio`): **sobe por cima do último quadro do voo** como uma camada (margem superior de −100svh, cantos de cima arredondados, `z-index` acima do voo). "Doze casas, uma mata inteira em volta." · "Lotes de 4 a 6,5 mil m², afastados uns dos outros pela mata e ligados por uma única estrada de terra." Embaixo, uma faixa panorâmica 3:1 com `condominio-aereo.webp` (4:3 no celular).
2. **As casas** (`#casas`): "Duas plantas, doze casas." · "Todas térreas, do mesmo escritório, com a fachada principal voltada para o poente." Dois cards lado a lado, quase quadrados (10:11), vão de ~16 px: `casa-vale.webp` e `casa-patio.webp`. Embaixo de cada um, numa linha, o nome à esquerda (19 px) e os dados à direita (14 px, cinza): **Casa Vale** · 640 a 780 m² · 4 suítes · 7 lotes / **Casa Pátio** · 820 m² · 5 suítes · 5 lotes. No celular, um embaixo do outro.
3. **A mata** (`#mata`): uma frase só, grande, no centro (`clamp(30px, 2.4vw + 14px, 60px)`, até ~19em de largura): "Setenta por cento da área fica como está: mata, duas nascentes e quatro quilômetros de trilha para quem mora." Embaixo, `trilha.webp` em 16:9 (4:5 no celular).
4. **Por dentro da Casa 07** (`#dentro`): "Por dentro da Casa 07." · "Travertino no piso, forro de freijó e vidro do piso ao forro em toda a fachada." Quatro fotos em **dois pares espelhados** numa grade de 12 colunas: a larga (7 colunas, 16:10) e a alta (4 colunas a partir da 9ª, 4:5, um pouco mais baixa); no par de baixo, o inverso (alta nas colunas 1–4, larga nas 6–12, mais baixa). Ordem: `dentro-estar` "Estar e lareira", `dentro-living` "Galeria", `dentro-jardim` "Jardim interno", `dentro-jantar` "Jantar e cozinha". Legenda pequena cinza embaixo de cada foto. Foto e legenda andam juntas no scroll, uma paralaxe bem leve (2,5% da distância ao centro da tela, alternando o sentido). No celular, uma coluna, as altas mais estreitas.
5. **A visita** (`#visita`): "A casa-modelo abre com hora marcada." · "De quinta a domingo, das 9h às 17h. A visita leva uma hora e meia e passa pela casa, pela trilha e pelos lotes livres." Um formulário numa linha só, campos em pílula de 52 px (nome; WhatsApp com DDD, formatado enquanto digita como "(11) 98765-4321"; dia da visita: Quinta, Sexta, Sábado, Domingo) e o botão escuro "Agendar visita". Ao enviar: campo que falta ganha borda terracota (`#b4553c`) e um aviso embaixo ("Preencha os três campos para marcar a visita." ou "Confira o WhatsApp: com DDD, só números."); completo, o formulário dá lugar a "Obrigado, Marina. Vamos confirmar o horário de sábado pelo WhatsApp em até um dia útil." (com o primeiro nome e o dia escolhidos). Sem servidor. No celular, um campo embaixo do outro.
6. **Rodapé**: fio em cima; uma linha com "visitas@clareira.com.br", "Voltar ao topo" e, à direita, "Imagens ilustrativas. Projeto em aprovação."; embaixo, "Clareira" enorme (23,6vw, peso 500, tracking −0,06em), cortado pela base da página.

### Interações
Todo clicável tem hover, foco e clique na linguagem da marca (calma, sem pulo):
- Pílula da nav: vidro → branco cheio no hover; escura sobre a página clara. Clique afunda (`scale(.96)`).
- Botão do último marco: pílula clara, ganha sombra no hover; só focável quando o marco está na tela (`inert` nos outros, o `voo.js` cuida).
- Wordmark: opacidade baixa no hover. Links do rodapé: um fio que se desenha da esquerda no hover.
- Campos: borda escurece no hover; no foco, fundo branco e um halo de 4 px.
- Rolando com o cursor parado, o hover não acende (classe `.is-scrolling` no `html`, que o `rolagem.js` já põe).
- Foco visível em tudo.

### Barra de rolagem
A nativa fica escondida (`scrollbar-width: none`) e uma barra própria, fina e sobreposta, aparece ao rolar ou com o mouse perto da borda direita e dá para arrastar (some no toque).

### Celular
Tão caprichado quanto o desktop. O voo usa o conjunto `arquivos/frames/mobile/` (recortado em 9:16 no centro) quando a tela está em pé e tem até 900 px; títulos até 2 linhas; a legenda no canto continua. Nav com o wordmark e a pílula menores.

### Movimento reduzido
Com `prefers-reduced-motion`: rolagem nativa, um quadro fixo por marco trocado por corte (o `voo.js` já faz), textos e fotos sem deslocamento nem zoom, sem paralaxe.

---

## Parte 2 — Como construir (stack)

- **Vite sem framework**: HTML, CSS e JS puros. Instale com versão travada (`npm i -E`): `lenis@1.3.27`, `@fontsource-variable/urbanist@5.3.0`, e `vite@8` como dependência de desenvolvimento. Importe a fonte por `@fontsource-variable/urbanist/wght.css` (família `'Urbanist Variable'`).
- Estrutura: `index.html` com as seções; `src/styles/tokens.css` (variáveis), `base.css` (base, botões, entradas), `secoes.css` (título, linha e foto das seções claras); **um CSS por seção** em `src/sections/` (`nav`, `voo`, `condominio`, `casas`, `mata`, `dentro`, `visita`, `rodape`); **motion em módulos** em `src/motion/`.
- Copie `arquivos/frames/desktop` e `arquivos/frames/mobile` para `public/frames/`, `arquivos/img/*` para `public/img/`, `arquivos/favicon.svg` para `public/`, e `arquivos/motion/filme.js`, `voo.js`, `carga.js` e `rolagem.js` para `src/motion/`. No `main.js`: `carga(voo())` (o `voo()` devolve o filme, que o loader acompanha). Escreva você os outros: `nav.js` (troca a nav quando o topo de `[data-clara]` passa da metade da nav), `entradas.js` (IntersectionObserver que põe `.is-in` nos `.entra`, `rootMargin: '0px 0px -15% 0px'`), `paralaxe.js` (pelo `rolagem()` do `rolagem.js`), `form.js` e `barra.js`.
- **O contrato do `voo.js`** (o HTML e o CSS têm de bater):
  - `<section class="voo" id="topo" data-voo>` com altura `calc(var(--telas) * 100svh)` (o JS define `--telas`) e, dentro, `<div class="voo__palco">` com `position: sticky; top: 0; height: 100svh; height: 100dvh; overflow: hidden` (em `dvh`, o palco acompanha a barra do navegador no celular e nada aparece embaixo dele). A seção seguinte sobe com `margin-top: -100svh` (em `svh`, fixo: em `dvh` a página pularia quando a barra some).
  - O loader é um `<div class="carga" data-carga aria-hidden="true">` logo no começo do `<body>`, com `<p class="carga__marca">Clareira</p>` e `<i class="carga__linha"><b></b></i>` (o `<b>` é o preenchimento, `transform: scaleX()` com origem à esquerda). O `carga.js` põe `.is-carregando` no `html` (`overflow: hidden`) e, ao sair, `.is-pronta` (o loader some com fade) e dispara o evento `clareira:pronta`, que libera o voo.
  - No palco: um `<picture class="voo__poster">` com o 1º quadro (`/frames/desktop/0001.webp`, e `<source>` do `mobile` para `(orientation: portrait) and (max-width: 900px)`), o `<canvas class="voo__tela">`, o `<div class="voo__veu">` e `<div class="voo__textos">` com os seis `<div class="marco" data-de="…">`.
  - O JS põe `.is-vivo` na seção quando o 1º quadro está no canvas (esconda o pôster); `.is-in` no marco atual e `.is-antes` nos que ainda vêm (entram de baixo; os que já passaram saem para cima); `.is-saltando` / `.is-acendendo` no corte (apague `.voo__tela` e `.voo__textos` em 0,22 s e acenda em 0,6 s); `.is-imediato` quando o texto deve trocar sem animar (`transition: none !important`).
  - Marcos empilhados no mesmo lugar (`grid-area: 1 / 1`), `visibility: hidden` fora de `.is-in` com atraso de 0,4 s para a saída tocar. Cada filho do marco sai em 0,3 s para cima (−12 px) e entra em 0,9–1,1 s com `cubic-bezier(.16, 1, .3, 1)` e atraso de 0,26 s + 0,1 s por filho (o anterior sai primeiro).
  - A legenda é `position: absolute` em relação a `.voo__textos` (o marco não é posicionado): `left: var(--gutter)`, `bottom: clamp(24px, 5svh, 44px)`.
  - Tamanhos sobre o vídeo: título `clamp(36px, 3.3vw + 10px, 78px)`, linha `clamp(15px, .45vw + 11px, 20px)`, legenda `clamp(13px, .2vw + 11px, 15px)`; textos começam em `clamp(104px, 15svh, 150px)` do topo.
  - Os links internos (`a[href^="#"]`) são tratados pelo `voo.js` (não ligue `anchors` no Lenis).
- `?hd` na URL faz o voo procurar `public/frames/hd/` (quadros de 1920 px, para gravar vídeo da página com um vídeo-fonte próprio: `node arquivos/fonte/frames.mjs <video> public/frames/hd --fps 24 --width 1920 --q 90`). A demo não usa; se criar essa pasta, deixe-a fora do build.
- Antes do JS, um `<style>` no `index.html` com o fundo `#121310` no `html` e um `<link rel="preload" as="image">` do 1º quadro (um para cada conjunto, pelo `media`): a página abre no 1º quadro, nunca vazia.
- No fim: `npm run build` precisa passar e o console fica limpo; o `dist/` sobe em qualquer hospedagem estática.
