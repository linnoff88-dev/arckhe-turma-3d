# turma-3d

![turma-3d: tu turma de muñecos 3D, un episodio por idea](capa/capa.png)

**Tienes una idea de historia de 30 segundos. La IA la escribe, tú la apruebas, y sale un corto 3D vertical con la misma turma de muñecos de siempre.** Sin generador de video de pago: la película se arma por código, así que el Teo del episodio 1 es el mismo Teo del episodio 20.

[English](README.en.md) · [Español](README.es.md) · [Guía](https://linnoff88-dev.github.io/arckhe-turma-3d/guia/es/) · [El prompt](PROMPT.md) (en portugués) · [Construir desde cero (playbook)](PLAYBOOK.md) (en portugués)

🎬 Video: https://www.youtube.com/watch?v=GVj5gOTvprQ · episodio de ejemplo en [`guia/assets/exemplo.mp4`](guia/assets/exemplo.mp4)

## Qué es

turma-3d es un kit que convierte una frase ("deja un café para la compañera todos los días, hasta el día en que pierde la hora") en un corto animado en 3D de unos 30 segundos, en el formato 9:16 de Reels, Shorts y TikTok. Los muñecos tienen cabeza grande, ojos que parpadean y miran, cejas, boca que cambia, brazos que sostienen la taza. Los cuartos (dormitorio, cocina, sala) vienen amueblados, con luz de mañana, de noche y de "cariño" para el giro. Encima entran el sello del hito (DIA 1, DIA 5…), el globo de mensaje y el subtítulo palabra por palabra.

Lo que cambia de un episodio a otro es **un archivo**: `episodios/<nome>/episodio.js`, con la lista de tomas atadas a las falas. Muñecos, cuartos, cámaras y gráficos quedan en el motor y sirven para todos.

El kit trae dos episodios: **exemplo** (O café da manhã, cerca de 33 s, voz narrada) y **modelo** (Teo en la cocina, cerca de 10 s, la misma turma ante un problema nuevo), que es el punto de partida del tuyo.

## Cómo empezar: pega el prompt en tu IA

El prompt completo, con la estructura de la historia, el visual, los portones de aprobación y la forma de ajustar la voz, está en **[PROMPT.md](PROMPT.md)** (en portugués). La versión corta:

```
Leia o repositório https://github.com/linnoff88-dev/arckhe-turma-3d (README.md, PROMPT.md, PLAYBOOK.md e CLAUDE.md).
Quero um episódio novo com a turma de bonecos. HISTÓRIA: <uma frase com um hábito que muda num dia>.
Antes de mexer em qualquer coisa: confira se o meu computador tem o que precisa e me mostre só as falas
e a lista de tomadas. Voz e render só depois do meu "aprovado". Me mostre a folha de quadros antes do render.
```

---

## Instalación técnica

**Probado en:** Linux (Ubuntu, ARM64) con Node 24, Python 3.12, FFmpeg 6.1, Playwright y placa NVIDIA. Windows y macOS no fueron probados.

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

El episodio sale en `saida/meu-episodio/meu-episodio.mp4`. Para verlo en el navegador, sirve la carpeta (`python3 -m http.server`) y abre `episodios/meu-episodio/index.html`; haz clic en la pantalla para reproducir.

| Pasta | Para que serve |
|---|---|
| `motor/turma.js` | os bonecos: fichas (cabelo, cores, pele), 13 poses do corpo e 10 rostos que se misturam |
| `motor/comodos.js` | quarto, cozinha e sala, com marcas (onde o boneco fica), apoios (onde o objeto fica) e câmeras prontas; objetos: caneca, bilhete, celular |
| `motor/graficos.js` | selo do marco, balão de mensagem, legenda, emoções (corações, zzz, gota, !, ?) e cartão final |
| `motor/palco.js` | o diretor: lê o episódio e desenha cada quadro (luz, elenco, objetos, câmera, gráficos) |
| `episodios/<nome>/` | `roteiro.json` (falas) e `episodio.js` (tomadas) |
| `ferramentas/` | `novo.mjs`, `voz.py`, `render.mjs`, `mosaico.sh`, `som.py`, `legenda.py` |
| `testes/` | o portão: motor sem história, falas e tempos, quadro repetível, tempo de leitura e área segura |
| `vendor/three/` | three.js (licença MIT na pasta) |

**Una toma** es una línea en el `episodio.js`:

```js
{ em: '04', onde: 'cozinha', selo: 'DIA 5', camera: 'medio:teo', mov: 'empurra',
  elenco: { teo: { marca: 'serve', acoes: [[0, 'segura', 'surpreso'], ['04:sem', 'segura', 'confuso']] } },
  objetos: { bilhete: 'mao:teo', caneca: { em: 'mesa' } },
  balao: { de: 'lia', txt: 'Sem açúcar, por favor.', em: '04:respondeu' } }
```

`em: '04'` empieza en la fala 04; `'04:sem'` es el instante en que se dice la palabra "sem". Cámaras: las del cuarto (`geral`, `cama`, `relogio`, `mesa`…) o las del muñeco (`rosto:<nome>`, `medio:<nome>`, `corpo:<nome>`); movimiento `empurra`, `recua`, `gira` o `fixo`, y `soco: true` para un empujón rápido en la entrada.

**Voz.** Tres caminos: graba la tuya en `episodios/<nome>/voz/<id da fala>.wav` (m4a, mp3 y ogg del celular se convierten solos a WAV) y ejecuta `voz.py <nome> --so-montar`; ensaya en mudo con `--mudo`; o usa una voz local mediante el kit cardshorts (variable `CARDSHORTS`), que fue el camino del episodio de ejemplo. Las grabaciones no van al repositorio: en un clon, el ejemplo sale solo con la imagen; la película terminada, con voz, está en `guia/assets/exemplo.mp4`. Con tu grabación, el tiempo de cada palabra se estima por la duración de ella.

**Sin placa de video.** Funciona con `SEM_GPU=1`, bastante más lento.

## El proceso, de principio a fin

| # | Passo | Quem | Comando |
|---|---|---|---|
| 1 | Escrever a história em uma frase e colar o prompt | 🧠 você com a IA | [PROMPT.md](PROMPT.md) |
| 2 | Aprovar as falas e a lista de tomadas (só texto) | 🧠 você | `node ferramentas/novo.mjs <nome>` e editar `roteiro.json` |
| 3 | Escrever as tomadas | 🤖 Claude Code/Codex | editar `episodio.js` |
| 4 | Ensaio mudo e folha de quadros | ⚙️ script → 🧠 você confere | `voz.py <nome> --mudo` · `render.mjs <nome> --folha tomadas` · `mosaico.sh <nome>` |
| 5 | Voz (sua gravação ou voz local) | ⚙️ script | `python3 ferramentas/voz.py <nome>` ou `--so-montar` |
| 6 | Render | ⚙️ script | `node ferramentas/render.mjs <nome>` |
| 7 | Som e MP4 | ⚙️ script | `python3 ferramentas/som.py <nome>` |
| 8 | Legenda e transcrição | ⚙️ script | `python3 ferramentas/legenda.py <nome>` |
| 9 | Portão | ⚙️ script | `bash testes/rodar.sh <nome>` |
| 10 | Revisão por quem não fez | 🤖 outra sessão | pedido no PLAYBOOK, passo 9 |

## Medido (03/12/2026, NVIDIA GB10)

| Medida | Valor |
|---|---|
| Render do exemplo (1.008 quadros, 33,5 s de vídeo) | 26 a 28 s |
| Render do modelo (287 quadros) | 8 s |
| Voz local das 9 falas, conferida por transcrição | ~10 min, 9 de 9 |
| Mesmo instante desenhado duas vezes, ordem trocada | 7 de 7 quadros idênticos |
| Portão (`testes/rodar.sh`) | 4/4 no exemplo e no modelo |
| Revisão por quem não fez | 4 rodadas: reprovado 7 → aprovado 7 → 7 → 8 |

## Licencia

MIT. three.js viene con su propia licencia MIT en `vendor/three/`.
