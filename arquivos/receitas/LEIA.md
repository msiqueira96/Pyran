# Receitas: como foram feitas as imagens e o voo da Clareira

Tudo aqui serve para refazer as peças com o imóvel de outra pessoa. Nada depende de uma conta específica: qualquer gerador de imagem que aceite imagem de referência e qualquer gerador de vídeo que aceite vídeo e imagens de referência servem.

## Ordem
1. **O voo** (vídeo de 15 s, um plano só): rascunho 3D → referências de imagem → vídeo → upscale → quadros.
2. **As fotos das seções**: geradas com o mesmo estilo, usando quadros do voo como referência.
3. **Quadros do voo como fotos**: a Casa Vale e as quatro fotos de "Por dentro" são quadros do próprio vídeo.

## 1. O voo

### Rascunho 3D (o que decide a câmera)
`arquivos/fonte/previz/` é uma cena em Three.js da casa da demo, com os volumes e as cores de cada material, e o voo de drone FPV em marcos de segundo (`marcos` em `cena.js`). O 3D decide o trajeto, a escala e onde cada coisa está; o gerador de vídeo decide a aparência.
- `npm install`, `npm run dev` e, em outro terminal, `node grava.mjs` gera `rascunho.mp4` (1280 × 720, 24 fps). `node grava.mjs --fotos 0,0.25,0.5,0.75,1` grava só alguns quadros para conferir. Precisa de `ffmpeg`.
- Para outro imóvel: troque a planta (paredes, móveis, piscina) e os marcos do voo. Regras que funcionaram: móvel com forma de móvel (pés, almofadas), cômodo cheio, mata densa ao fundo, sol baixo; voo sem virada brusca (até ~60°/s), ~12–16 m/s no aéreo e ~4–7 m/s dentro da casa, e o fim revelando o imóvel inteiro.
- Sem 3D: filmagem de drone real de um plano só substitui tudo isto.

### Referências de imagem (o que decide a aparência)
`video/referencias/`: uma imagem por trecho do voo (aéreo, cozinha, jantar, living, suíte, fundos), cada uma feita a partir do quadro do rascunho que abre aquele trecho, com o prompt ao lado (`*.prompt.txt`). Cada uma foi gerada passando também a vizinha já pronta, para a mesma casa atravessar as seis.
- **As referências não repetem cena**: o que aparece numa fica fora das outras. Quando duas mostram a mesma coisa um pouco diferente, o vídeo muda de luz ou de forma no meio do voo.
- Sem imagem de referência, o vídeo inteiro sai com cara de render.

### Vídeo
`video/voo.prompt.txt` é o prompt inteiro (em inglês, curto, sem narrar o trajeto). Manda-se o `rascunho.mp4` + as seis referências + o prompt, 15 s, 16:9, sem áudio. Na demo foi o Wan 3.0 Prime (cerca de 45 créditos do Higgsfield em 720p, o equivalente a uns poucos dólares); o Seedance 2.5 em modo de edição de vídeo segue o rascunho com mais fidelidade e custa mais.
- O modelo às vezes adianta ou atrasa o trajeto: anote os segundos de cada trecho **no vídeo gerado**, não no rascunho, e use esses segundos no `data-de` de cada marco.
- Depois, um upscale para 2560 × 1440. O vídeo da demo não vai no pacote (passaria do limite de tamanho); os quadros em `arquivos/frames/` são ele.

### Quadros
`node arquivos/fonte/frames.mjs <video> public/frames/desktop --fps 24 --width 1600 --q 72` e, para o celular, `--width 720 --crop 9:16` em `public/frames/mobile`. Precisa de `ffmpeg` e `cwebp`. Na demo: 360 quadros, 25 MB no desktop e 12 MB no celular.

## 2. As fotos das seções
`imagens/`: `condominio-aereo.txt`, `casa-patio.txt`, `trilha.txt`. O primeiro parágrafo é o estilo da série (o mesmo nos três); o segundo, o assunto. Cada uma foi gerada com dois quadros do voo anexados como referência de luz e material (o aéreo e os fundos; na trilha, o aéreo e o estar).
- Para outro imóvel: reescreva o parágrafo de estilo com a arquitetura, os materiais, a paisagem e a hora do dia dele, e anexe fotos reais do lugar.
- Recortes: o condomínio vira faixa 3:1 (corte pelo meio, onde estão as casas); a Casa Pátio fica 4:5; a trilha 16:9.

## 3. Quadros do voo como fotos
A Casa Vale (os fundos, aos 14,9 s, recortada em quadrado) e as fotos de dentro (estar aos 5,6 s, jardim aos 6,6 s, jantar aos 7,4 s, galeria aos 9 s) saíram do upscale com `ffmpeg -ss <segundo> -i <video> -frames:v 1 foto.png` e depois `cwebp -q 80`. Num vídeo novo, escolha os segundos em que cada ambiente aparece inteiro e parado.

## Saída sem vídeo
O `voo.js` tem a chave `FOTOS`: seis fotos 16:9, uma por marco, trocadas por corte, com os mesmos títulos e legendas. O guia explica (seção "Personalizar", caminho 4).
