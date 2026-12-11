# turma-3d

![turma-3d: sua turma de bonecos 3D, um episódio por ideia](capa/capa.png)

**Você tem uma ideia de história de 30 segundos. A IA escreve, você aprova, e sai um curta 3D vertical com a mesma turma de bonecos de sempre.** Sem gerador de vídeo pago: o filme é montado por código, então o Teo do episódio 1 é o mesmo Teo do episódio 20.

[English](README.en.md) · [Español](README.es.md) · [Guia](https://linnoff88-dev.github.io/arckhe-turma-3d/guia/) · [O prompt](PROMPT.md) · [Construir do zero (playbook)](PLAYBOOK.md)

🎬 Vídeo: https://www.youtube.com/watch?v=GVj5gOTvprQ · episódio de exemplo em [`guia/assets/exemplo.mp4`](guia/assets/exemplo.mp4)

## O que é

O turma-3d é um kit que transforma uma frase ("ele deixa um café para a colega todo dia, até o dia em que perde a hora") num curta animado em 3D de uns 30 segundos, no formato 9:16 dos Reels, Shorts e TikTok. Os bonecos têm cabeça grande, olhos que piscam e olham, sobrancelha, boca que muda, braços que seguram a xícara. Os cômodos (quarto, cozinha, sala) vêm mobiliados, com luz de manhã, de noite e de "carinho" para a virada. Por cima entram o selo do marco (DIA 1, DIA 5…), o balão de mensagem e a legenda palavra por palavra.

O que muda de um episódio para outro é **um arquivo**: `episodios/<nome>/episodio.js`, com a lista de tomadas presas às falas. Bonecos, cômodos, câmeras e gráficos ficam no motor e servem para todos.

O kit traz dois episódios: **exemplo** (O café da manhã, cerca de 33 s, voz narrada) e **modelo** (o Teo na cozinha, cerca de 10 s, a mesma turma num problema novo), que é o ponto de partida do seu.

## Como começar: cole o prompt na sua IA

O prompt completo, com a estrutura da história, o visual, os portões de aprovação e o jeito de ajustar a voz, está em **[PROMPT.md](PROMPT.md)**. A versão curta:

```
Leia o repositório https://github.com/linnoff88-dev/arckhe-turma-3d (README.md, PROMPT.md, PLAYBOOK.md e CLAUDE.md).
Quero um episódio novo com a turma de bonecos. HISTÓRIA: <uma frase com um hábito que muda num dia>.
Antes de mexer em qualquer coisa: confira se o meu computador tem o que precisa e me mostre só as falas
e a lista de tomadas. Voz e render só depois do meu "aprovado". Me mostre a folha de quadros antes do render.
```

---

## Instalação técnica

**Testado em:** Linux (Ubuntu, ARM64) com Node 24, Python 3.12, FFmpeg 6.1, Playwright e placa NVIDIA. Windows e macOS não foram testados.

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

O episódio sai em `saida/meu-episodio/meu-episodio.mp4`. Para ver no navegador, sirva a pasta (`python3 -m http.server`) e abra `episodios/meu-episodio/index.html`; clique na tela para tocar.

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

**Uma tomada** é uma linha no `episodio.js`:

```js
{ em: '04', onde: 'cozinha', selo: 'DIA 5', camera: 'medio:teo', mov: 'empurra',
  elenco: { teo: { marca: 'serve', acoes: [[0, 'segura', 'surpreso'], ['04:sem', 'segura', 'confuso']] } },
  objetos: { bilhete: 'mao:teo', caneca: { em: 'mesa' } },
  balao: { de: 'lia', txt: 'Sem açúcar, por favor.', em: '04:respondeu' } }
```

`em: '04'` começa na fala 04; `'04:sem'` é o instante em que a palavra "sem" é dita. Câmeras: as do cômodo (`geral`, `cama`, `relogio`, `mesa`…) ou as do boneco (`rosto:<nome>`, `medio:<nome>`, `corpo:<nome>`); movimento `empurra`, `recua`, `gira` ou `fixo`, e `soco: true` para um empurrão rápido na entrada.

**Voz.** Três caminhos: grave a sua em `episodios/<nome>/voz/<id da fala>.wav` (m4a, mp3 e ogg do celular viram WAV sozinhos) e rode `voz.py <nome> --so-montar`; ensaie mudo com `--mudo`; ou use uma voz local pelo kit cardshorts (variável `CARDSHORTS`), que foi o caminho do episódio de exemplo. As gravações não vão para o repositório: num clone, o exemplo sai só com a imagem; o filme pronto, com voz, está em `guia/assets/exemplo.mp4`. Com a sua gravação, o tempo de cada palavra é estimado pelo tamanho dela.

**Sem placa de vídeo.** Funciona com `SEM_GPU=1`, bem mais devagar.

## O processo, do início ao fim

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

## Licença

MIT. O three.js vem com a própria licença MIT em `vendor/three/`.
