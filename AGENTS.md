# Guia do projeto — Clareira

(Salve como `CLAUDE.md` na raiz do projeto se você usa o Claude Code, ou como `AGENTS.md` se usa o Codex, o Cursor ou outro agente. O conteúdo é o mesmo.)

Guia para construir e manter a landing page da Clareira (condomínio de doze casas na mata, em lançamento). Leia inteiro antes de codar.

## O que importa
- A página tem **uma peça principal**: o voo de drone inteiro, preso ao scroll, do aéreo até a casa acesa pelos fundos, sem nenhuma seção no meio. Ele vem primeiro e precisa estar perfeito antes das outras seções.
- **Texto por tempo, vídeo por scroll.** Só o filme segue a rolagem; título, linha e legenda de cada marco entram e saem por tempo, pelo segundo em que o filme está. Nunca scrube texto: quem para no meio veria letra cortada.
- **À prova de rolagem rápida.** Rolando forte, o voo vira um play e a página espera o filme chegar ao fim antes de soltar (está no `voo.js`; não tire).
- Pouca coisa sobre o vídeo: o título no topo centrado, a linha embaixo e a legenda no canto inferior esquerdo. Nada de contador, régua, HUD, "role para baixo" ou rótulo com traço.
- Depois do voo, tudo é **claro, calmo e controlado**: título curto centrado, uma ou duas fotos grandes por vez. Nunca troque por grade de cards com ícone, tabela de specs ou mosaico.
- As imagens em `arquivos/conceito/` são o alvo. Compare o resultado com elas.

## Design system
Tokens em `src/styles/tokens.css`, sempre por variável:

| Token | Valor | Uso |
|---|---|---|
| `--pagina` | `#f1f0ed` | fundo das seções claras e da nav sobre elas |
| `--pagina-2` | `#e6e4df` | fundo da foto enquanto carrega |
| `--fio` | `#d6d3cc` | fios, borda dos campos |
| `--tinta` | `#161614` | texto, botão escuro |
| `--tinta-2` | `#6b6963` | linhas cinza, legendas |
| `--noite` | `#121310` | por baixo do voo (aparece só no corte) |
| `--sobre` | `#f8f4ec` | texto sobre o vídeo, botão claro |

- Sem cor de acento. O único tom fora da escala é o terracota `#b4553c` do campo com erro.
- Fonte única: **Urbanist** variável (`@fontsource-variable/urbanist`). Wordmark 560; títulos 400 com tracking negativo e entrelinha 1,05–1,12; texto 400/450.
- Tamanhos: `--f-voo` `clamp(36px, 3.3vw + 10px, 78px)` (títulos do voo), `--f-h2` `clamp(32px, 2vw + 16px, 52px)`, `--f-frase` `clamp(30px, 2.4vw + 14px, 60px)` (a frase da mata), `--f-sub` 15–17 px, `--f-linha` 15–20 px, `--f-legenda` 13–15 px.
- Cantos: foto `clamp(12px, 1.2vw, 18px)`, a seção que sobe sobre o voo `clamp(20px, 2vw, 32px)`, botões e campos em pílula.
- `--gutter` `clamp(16px, 2.6vw, 36px)`; fotos com no máximo `--larga` 1180 px.
- Curvas: entrada `cubic-bezier(.16, 1, .3, 1)`; saída `cubic-bezier(.55, 0, .75, .2)`.

## Regras de código
- Vite sem framework; dependências com versão travada.
- Uma seção por CSS em `src/sections/`; motion em `src/motion/`.
- `filme.js`, `voo.js`, `carga.js` e `rolagem.js` vêm prontos de `arquivos/motion/`. Mude os números no topo do `voo.js` (`PARADAS`, `VMAX`, `SEGUE`, `SALTO`), não a lógica.
- Palco do voo em `100dvh` e a seção seguinte com `margin-top: -100svh`: no celular, a seção de baixo nunca aparece embaixo do voo, e a página não pula quando a barra do navegador some.
- O loader fica: a página só aparece com metade dos quadros e a fonte prontos (teto de 12 s). Não troque por spinner nem por vídeo.
- Vídeo só como quadros WebP num canvas (nunca `video.currentTime`, que engasga no iOS). DPR máximo 2. O 1º quadro vem por `<link rel="preload">` e fica num `<picture>` atrás do canvas.
- O voo trata os links internos (`a[href^="#"]`): não ligue `anchors` no Lenis.
- Texto sobre o vídeo sempre com o véu liso (topo, pé e canto da legenda). Nada de névoa granulada.
- Títulos com no máximo 2 linhas, em 1456 px e em 390 px.
- `prefers-reduced-motion`: sem Lenis, um quadro por marco trocado por corte, sem deslocamento, zoom nem paralaxe.
- Hover só com `@media (hover: hover)` e fora de `html.is-scrolling`.
- Textos em PT-BR com acento certo; "m²" e "·" tipográficos.

## Como conferir
1. `npm run dev` e abra no navegador.
2. Primeiro o loader (o wordmark e a linha enchendo); quando ele sai, o 1º quadro do voo (o aéreo) já está na tela, sem esticar, e "Doze casas numa clareira de mata." entra no topo, com "O condomínio" no canto inferior esquerdo.
3. Role devagar: o voo mergulha, entra pela porta, passa pelos cômodos e sai de ré sobre a piscina; os seis títulos e legendas trocam junto com o cômodo certo, um de cada vez, sem sobrepor.
4. Role muito rápido do topo até o fim: o voo toca inteiro (uns 10 s), passa por todos os títulos e só então a seção clara sobe por cima do último quadro.
5. Clique em "Agendar visita" na nav lá no topo: a página corta por um fade direto para o formulário.
6. A nav fica clara com texto escuro sobre as seções claras, e os títulos passam por baixo dela sem bater.
7. Por dentro: as fotos andam um pouco com as legendas coladas a elas.
8. Formulário: vazio marca os três campos; WhatsApp curto pede o DDD; completo mostra o agradecimento com o nome e o dia.
9. Modo celular (390 × 844): o voo usa os quadros em pé, títulos em até 2 linhas, nada corta; arrastando rápido até o fim do voo, a seção clara não aparece antes do último quadro.
10. `npm run build` sem erro; console sem erro.

## Personalizar

O site chega como a demo da Clareira, um condomínio inventado. Esta seção vale sempre que a pessoa pedir uma mudança, hoje ou daqui a meses: trocar a marca, um texto, uma foto, o vídeo, ou levar uma peça para outro site.

### Antes de mexer
- Se ainda não sabe o objetivo, pergunte qual destes é (uma pergunta por vez, em linguagem simples):
  1. **Ver a demo funcionando** como está, para trocar depois.
  2. **O site do meu empreendimento ou da minha marca**, com esta estrutura e estas animações.
  3. **Só algumas peças** (o voo preso ao scroll ou uma seção) para um site que já existe.
- Para o caminho 2, pergunte o que ainda não sabe: nome, o que vende (casas, lotes, apartamentos), quantas unidades e de quais tipos, metragens, suítes, área verde, prazo de entrega, dias e horários de visita, contato (WhatsApp, e-mail), cores e logo (se tiver), e **que material a pessoa já tem** (vídeo de drone, renders, fotos, planta). Não peça tudo de uma vez.
- Para o caminho 3, pergunte quais peças e onde fica o site de destino. Leia o código do destino antes: se for React, Next ou outro framework, leve os módulos de `src/motion/` (`filme.js` serve em qualquer um; `voo.js` espera o HTML descrito no prompt) em vez de colar esta página.
- Diga com clareza o que muda só com texto e o que depende de material novo (tabela abaixo). **Ninguém consegue "pôr o meu imóvel no vídeo" editando o vídeo atual**: o voo mostra a casa da demo, e o imóvel da pessoa só aparece num vídeo novo (filmado com drone ou gerado como em `arquivos/receitas/LEIA.md`).

### O que muda e onde
| o quê | onde | precisa de material novo? |
|---|---|---|
| Nome, wordmark, textos, links, rodapé | `index.html` (`.nav__marca`, `.rodape__marca`, cada `<section>`) | não |
| Títulos, linhas e legendas do voo | os seis `.marco` dentro de `.voo` no `index.html` (o `data-de` é o segundo do vídeo em que o marco começa) | não, se o vídeo for o mesmo |
| Cores | `src/styles/tokens.css` | não |
| Fonte | `@fontsource-variable/*` no `package.json`, o import em `src/main.js` e `--sans` em `tokens.css`; o wordmark do rodapé (23,6vw) pede uma fonte que caiba numa linha | não |
| Ritmo do voo (quanta rolagem por trecho, velocidade máxima) | `PARADAS`, `VMAX` e `SEGUE` no topo de `src/motion/voo.js` | não |
| Tipos de casa (nomes, metragens, lotes) | `#casas` no `index.html` | foto nova, se mudar a casa |
| Frase e foto da área verde | `#mata` no `index.html` | foto nova, se mudar |
| Fotos de dentro e legendas | `#dentro` no `index.html` | fotos novas, se mudar |
| Visita (dias, horário, texto de recebido) | `#visita` no `index.html` e a mensagem em `src/motion/form.js`; hoje só mostra o recebido na tela: ligue a um serviço de formulário, a um link de WhatsApp ou ao CRM da pessoa | não |
| Tirar uma seção | apague a `<section>`, o import do CSS em `src/main.js` e, se tiver motion, a chamada em `src/main.js` | não |
| Fotos das seções | `public/img/` (`condominio-aereo`, `casa-vale`, `casa-patio`, `trilha`, `dentro-*`) | sim |
| O voo (o imóvel na câmera) | `public/frames/desktop/` e `mobile/` (`0001.webp`… + `manifest.json`) | sim: vídeo novo |

### Material da pessoa
Para cada peça visual, ofereça estes caminhos, do mais simples para o mais trabalhoso, e deixe a pessoa escolher:
1. **Manter a imagem da demo por enquanto** e trocar o resto. O site fica pronto hoje, mas com a casa da Clareira: diga isso e ponha a troca na lista do fim.
2. **Usar fotos e vídeo que ela já tem.** Confira a proporção e o tamanho de cada vaga antes de trocar:
   - condomínio visto do alto (`condominio-aereo`): 3:1, 1664 × 555 ou maior (no celular ele é cortado em 4:3 no centro);
   - casas (`casa-vale`, `casa-patio`): quase quadradas (10:11), 1100 px ou mais;
   - área verde (`trilha`): 16:9, 1600 × 900 (4:5 no celular);
   - dentro: as largas 16:10 (1400 px), as altas 4:5 (900 px);
   - o voo: 16:9, **um plano só, sem corte**, que vá de fora para dentro do imóvel e termine mostrando o imóvel inteiro (um drone FPV serve; 10 a 20 s). Quebre em quadros com `node arquivos/fonte/frames.mjs <video> public/frames/desktop --fps 24 --width 1600 --q 72` e, para o celular, `... public/frames/mobile --fps 24 --width 720 --q 72 --crop 9:16` (precisa de `ffmpeg` e `cwebp`). Depois anote em que segundo começa cada trecho, ponha esse segundo no `data-de` de cada marco e ajuste `PARADAS` (a última parada é a duração do vídeo).
   Converta as fotos para WebP. Foto que não serve (escura, de celular na vertical numa vaga larga, com gente ou obra) estraga a seção: diga isso e proponha o caminho 3.
3. **Gerar com IA** seguindo `arquivos/receitas/LEIA.md`: são os prompts que fizeram cada imagem e o voo da demo. Reescreva o parágrafo de estilo com o imóvel dela (materiais, luz, paisagem) e mande fotos reais do lugar como referência; a pessoa roda no gerador que usar e devolve os arquivos. Imagem gerada mostra um lugar parecido, não o imóvel de verdade: para venda, mantenha "Imagens ilustrativas" no rodapé.
4. **Sem vídeo:** o `voo.js` tem a chave `FOTOS` no topo. Ponha uma foto 16:9 por marco, na ordem do roteiro, como `public/frames/fotos/0001.webp` a `0006.webp`, com um `manifest.json` `{ "count": 6, "fps": 1, "width": 1600, "height": 900, "ext": "webp" }`, e mude `FOTOS` para `true`. Os títulos e as legendas continuam iguais e as fotos trocam por corte; o voo contínuo se perde. Com menos marcos, apague os `.marco` que sobram e ajuste o `count`.

### Regras ao trocar
- As regras de cima continuam valendo: texto por tempo, voo à prova de rolagem rápida, véu sob o texto, títulos em até 2 linhas, seções claras com uma ou duas fotos por vez.
- Vídeo novo: um plano contínuo. Corte no meio vira salto no scroll. Cada `data-de` tem de bater com o que o quadro mostra naquele título.
- A Casa Vale da demo é um quadro do próprio voo; se o vídeo mudar, troque essa foto também, senão a seção mostra outra casa.
- Nada de metragem, preço, prazo ou número de unidades inventado como se fosse do empreendimento: o que a pessoa não informou fica `[preencher]` e entra na lista do fim. As legendas do voo (140 m², 3,6 m, 64 m²…) também são da demo.
- Depois de cada troca, rode o "Como conferir" de novo nos trechos que mudaram, e no fim liste para a pessoa o que ficou da demo (imagens, vídeo, textos) e o que falta ela mandar.
