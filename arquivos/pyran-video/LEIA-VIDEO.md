# Como gerar o passeio contínuo em 1 plano só (sem cortes) — Suíte PYRAN

Para ter **todo o movimento da câmera de um ângulo até o próximo** (360 quadros a 24 fps, igual à demo da Clareira), gere **4 clipes curtos de 4 a 5 s** usando o modo **Start Frame → End Frame** (Primeiro Quadro → Último Quadro) em qualquer gerador de vídeo (**Kling**, **Veo / Google Flow**, **Seedance / Higgsfield**, **Runway** ou **Luma**).

Como o quadro final de cada clipe é exatamente o inicial do seguinte, ao juntar os 4 arquivos aqui viram **uma única filmagem contínua de ~16 s sem nenhum corte**.

---

## Os 4 trechos (16:9, 24 fps, sem áudio)

Os arquivos estão em `arquivos/pyran-video/referencias/`:

### Trecho 1 (`01.mp4`) — Da chegada até a cama
- **Start Frame:** `01-chegada.jpg`
- **End Frame:** `02-cama.jpg`
- **Prompt:**
  > Smooth continuous Steadicam architectural camera glide moving gently forward and panning slowly right from the bedroom doorway to center symmetrically on the king bed, upholstered bench, and glowing bedside lamps. Steady gimbal motion, no cuts, no people, consistent warm lighting and woven linen textures.

### Trecho 2 (`02.mp4`) — Da cama até os armários de palhinha
- **Start Frame:** `02-cama.jpg`
- **End Frame:** `03-armarios.jpg`
- **Prompt:**
  > Smooth continuous Steadicam architectural camera movement gliding past the foot of the bed and rotating smoothly toward the symmetrical floor-to-ceiling walnut and woven cane (palhinha) wardrobes flanking the matte greige doorway. Steady cinematic gimbal, no cuts, no people, warm recessed ceiling lighting.

### Trecho 3 (`03.mp4`) — Dos armários até a parede greige e janela
- **Start Frame:** `03-armarios.jpg`
- **End Frame:** `04-estar.jpg`
- **Prompt:**
  > Smooth continuous Steadicam architectural camera sweep pulling slightly back and panning gracefully from the walnut-and-cane wardrobes across the room toward the matte greige console wall with two framed botanical prints and sunlight filtering through sheer linen curtains. Steady gimbal, no cuts, no people.

### Trecho 4 (`04.mp4`) — Da parede dos quadros até o recanto de leitura
- **Start Frame:** `04-estar.jpg`
- **End Frame:** `05-recanto.jpg`
- **Prompt:**
  > Smooth continuous Steadicam architectural camera glide drifting smoothly across the warm oak floor to frame the sunlit reading corner with two cream linen armchairs, glass vase with greenery, roller-blind window, and the king bed anchoring the right side. Slow calm finish, no cuts, no people.

---

## Depois que gerar os vídeos
1. Salve os 4 arquivos (`01.mp4`, `02.mp4`, `03.mp4`, `04.mp4` — ou um vídeo único `passeio-quarto.mp4`) em `arquivos/pyran-video/` (ou me mande o caminho deles aqui no chat com `@`).
2. Eu faço o resto automaticamente:
   - emendo os 4 clipes removendo o quadro repetido nas junções (para não dar tranco);
   - quebro tudo em **~360 quadros WebP** para desktop (`public/frames/desktop/`) e celular 9:16 (`public/frames/mobile/`);
   - mudo `FOTOS = false` no `src/motion/voo.js` e sincronizo o `data-de` de cada título exatamente com o segundo em que cada ambiente aparece!
