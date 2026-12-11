# turma-3d

![turma-3d: your 3D puppet crew, one episode per idea](capa/capa.png)

**You have an idea for a 30-second story. The AI writes it, you approve it, and out comes a vertical 3D short with the same crew of puppets as always.** No paid video generator: the film is assembled by code, so the Teo from episode 1 is the same Teo from episode 20.

[English](README.en.md) · [Español](README.es.md) · [Guide](https://linnoff88-dev.github.io/arckhe-turma-3d/guia/en/) · [The prompt](PROMPT.md) (in Portuguese) · [Build from scratch (playbook)](PLAYBOOK.md) (in Portuguese)

🎬 Video: https://www.youtube.com/watch?v=GVj5gOTvprQ · sample episode at [`guia/assets/exemplo.mp4`](guia/assets/exemplo.mp4)

## What it is

turma-3d is a kit that turns one sentence ("he leaves a coffee for his coworker every day, until the day he oversleeps") into a roughly 30-second animated 3D short, in the 9:16 format of Reels, Shorts, and TikTok. The puppets have big heads, eyes that blink and look around, eyebrows, mouths that change, and arms that hold the cup. The rooms (bedroom, kitchen, living room) come furnished, with morning light, night light, and a "warm" light for the turning point. On top come the milestone badge (DAY 1, DAY 5…), the message bubble, and the word-by-word caption.

What changes from one episode to the next is **one file**: `episodios/<nome>/episodio.js`, with the list of shots tied to the lines of dialogue. Puppets, rooms, cameras, and graphics live in the engine and serve every episode.

The kit ships with two episodes: **exemplo** (The Morning Coffee, about 33 s, narrated voice) and **modelo** (Teo in the kitchen, about 10 s, the same crew facing a new problem), which is the starting point for yours.

## How to start: paste the prompt into your AI

The full prompt, with the story structure, the look, the approval gates, and how to adjust the voice, is in **[PROMPT.md](PROMPT.md)** (in Portuguese). The short version:

```
Leia o repositório https://github.com/linnoff88-dev/arckhe-turma-3d (README.md, PROMPT.md, PLAYBOOK.md e CLAUDE.md).
Quero um episódio novo com a turma de bonecos. HISTÓRIA: <uma frase com um hábito que muda num dia>.
Antes de mexer em qualquer coisa: confira se o meu computador tem o que precisa e me mostre só as falas
e a lista de tomadas. Voz e render só depois do meu "aprovado". Me mostre a folha de quadros antes do render.
```

---

## Technical installation

**Tested on:** Linux (Ubuntu, ARM64) with Node 24, Python 3.12, FFmpeg 6.1, Playwright, and an NVIDIA card. Windows and macOS were not tested.

```bash
git clone https://github.com/linnoff88-dev/arckhe-turma-3d && cd turma-3d
sudo apt install python3-numpy ffmpeg
npm install -g playwright && npx playwright install --with-deps chromium
node ferramentas/novo.mjs meu-episodio "Meu título"
python3 ferramentas/voz.py meu-episodio --mudo            # ensaio sem voz
node ferramentas/render.mjs meu-episodio --folha tomadas  # 3 fotos por tomada
bash ferramentas/mosaico.sh meu-episodio                  # junta as fotos numa folha
node ferramentas/render.mjs meu-episodio                  # imagem
python3 ferramentas/som.py meu-episodio                   # trilha, efeitos e MP4 final
python3 ferramentas/legenda.py meu-episodio               # .srt e transcrição
bash testes/rodar.sh meu-episodio                         # 4/4
```

The episode comes out at `saida/meu-episodio/meu-episodio.mp4`. To view it in the browser, serve the folder (`python3 -m http.server`) and open `episodios/meu-episodio/index.html`; click the screen to play.

| Folder | What it is for |
|---|---|
| `motor/turma.js` | the puppets: character sheets (hair, colors, skin), 13 body poses, and 10 faces that blend together |
| `motor/comodos.js` | bedroom, kitchen, and living room, with marks (where the puppet stands), supports (where the object sits), and ready-made cameras; objects: mug, note, phone |
| `motor/graficos.js` | milestone badge, message bubble, caption, emotions (hearts, zzz, drop, !, ?), and end card |
| `motor/palco.js` | the director: reads the episode and draws each frame (light, cast, objects, camera, graphics) |
| `episodios/<nome>/` | `roteiro.json` (lines of dialogue) and `episodio.js` (shots) |
| `ferramentas/` | `novo.mjs`, `voz.py`, `render.mjs`, `mosaico.sh`, `som.py`, `legenda.py` |
| `testes/` | the gate: engine without story, lines and timings, repeatable frame, reading time, and safe area |
| `vendor/three/` | three.js (MIT license in the folder) |

**A shot** is one line in `episodio.js`:

```js
{ em: '04', onde: 'cozinha', selo: 'DIA 5', camera: 'medio:teo', mov: 'empurra',
  elenco: { teo: { marca: 'serve', acoes: [[0, 'segura', 'surpreso'], ['04:sem', 'segura', 'confuso']] } },
  objetos: { bilhete: 'mao:teo', caneca: { em: 'mesa' } },
  balao: { de: 'lia', txt: 'Sem açúcar, por favor.', em: '04:respondeu' } }
```

`em: '04'` starts at line 04; `'04:sem'` is the moment the word "sem" is spoken. Cameras: the room's own (`geral`, `cama`, `relogio`, `mesa`…) or the puppet's (`rosto:<nome>`, `medio:<nome>`, `corpo:<nome>`); movement `empurra`, `recua`, `gira`, or `fixo`, and `soco: true` for a quick push-in at the entrance.

**Voice.** Three ways: record your own at `episodios/<nome>/voz/<line id>.wav` (m4a, mp3, and ogg from your phone are converted to WAV automatically) and run `voz.py <nome> --so-montar`; rehearse silently with `--mudo`; or use a local voice through the cardshorts kit (the `CARDSHORTS` variable), which was the route for the sample episode. Recordings do not go into the repository: in a clone, the sample comes out with the image only; the finished film, with voice, is at `guia/assets/exemplo.mp4`. With your own recording, the timing of each word is estimated from its length.

**No graphics card.** Works with `SEM_GPU=1`, much more slowly.

## The process, from start to finish

| # | Step | Who | Command |
|---|---|---|---|
| 1 | Write the story in one sentence and paste the prompt | 🧠 you with the AI | [PROMPT.md](PROMPT.md) (in Portuguese) |
| 2 | Approve the lines and the shot list (text only) | 🧠 you | `node ferramentas/novo.mjs <nome>` and edit `roteiro.json` |
| 3 | Write the shots | 🤖 Claude Code/Codex | edit `episodio.js` |
| 4 | Silent rehearsal and contact sheet | ⚙️ script → 🧠 you check | `voz.py <nome> --mudo` · `render.mjs <nome> --folha tomadas` · `mosaico.sh <nome>` |
| 5 | Voice (your recording or a local voice) | ⚙️ script | `python3 ferramentas/voz.py <nome>` or `--so-montar` |
| 6 | Render | ⚙️ script | `node ferramentas/render.mjs <nome>` |
| 7 | Sound and MP4 | ⚙️ script | `python3 ferramentas/som.py <nome>` |
| 8 | Captions and transcript | ⚙️ script | `python3 ferramentas/legenda.py <nome>` |
| 9 | Gate | ⚙️ script | `bash testes/rodar.sh <nome>` |
| 10 | Review by someone who didn't make it | 🤖 another session | request in the PLAYBOOK, step 9 |

## Measured (03/12/2026, NVIDIA GB10)

| Measure | Value |
|---|---|
| Render of the sample (1,008 frames, 33.5 s of video) | 26 to 28 s |
| Render of the template (287 frames) | 8 s |
| Local voice for the 9 lines, checked by transcription | ~10 min, 9 of 9 |
| Same instant drawn twice, order swapped | 7 of 7 frames identical |
| Gate (`testes/rodar.sh`) | 4/4 on the sample and the template |
| Review by someone who didn't make it | 4 rounds: rejected 7 → approved 7 → 7 → 8 |

## License

MIT. three.js ships with its own MIT license in `vendor/three/`.
