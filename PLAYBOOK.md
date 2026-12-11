# PLAYBOOK — da pasta vazia à sua turma de bonecos 3D

## 1. O que você vai construir

Um motor que transforma falas + uma lista de tomadas num curta 3D vertical de ~30 s, com os mesmos bonecos em todos os episódios.

```
roteiro.json ──► voz.py ──► tempos.json + narracao.wav ─┐
                                                        ├─► render.mjs ─► imagem.mp4 ─┐
episodio.js (tomadas presas às palavras) ───────────────┘        │                     ├─► som.py ─► <ep>.mp4
          motor/ (turma, cômodos, gráficos, palco)               └─► eventos.json ─────┘
                                                   legenda.py ─► <ep>.srt + transcricao.txt
                                                   testes/rodar.sh confere tudo
```

```mermaid
flowchart LR
  A[Frase da história] --> B[Falas + lista de tomadas]
  B -->|aprovado| C[episodio.js]
  B -->|aprovado| D[voz.py]
  D --> E[tempos.json]
  C --> F[render.mjs --folha]
  E --> F
  F -->|folha ok| G[render.mjs]
  G --> H[som.py]
  H --> I[testes/rodar.sh]
  I --> J[MP4 + SRT]
```

## 2. Antes de começar

- git, Node 24, Python 3.12 com numpy, FFmpeg 6.1, Playwright com Chromium. Testado em Linux ARM64 com placa NVIDIA em 03/12/2026.
- Custo do motor: nenhum. Claude Code ou Codex entram pela assinatura que você já tiver. Voz: a sua gravação ou uma voz local.

## 3. A árvore de pastas

```
motor/
  oficina.js     contas de tempo (passa, mola, suave, sorte), formas arredondadas, material de massinha fosca
  turma.js       boneco(ficha) → cabeça, olhos, sobrancelhas, bocas, cabelos (topete, chanel, coque, cacheado), braços, pernas
                 CORPO = poses (parado, segura, bebe, comemora, acena, coca, espreguica, cintura, aponta, oferece, pensa, dorme)
                 ROSTO = rostos (neutro, feliz, radiante, surpreso, confuso, triste, dormindo, apaixonado, sem_jeito, bravo)
  comodos.js     quarto, cozinha, sala: marcas, apoios, câmeras; objetos caneca, bilhete, celular
  graficos.js    selo, balão, legenda, emoções, cartão final; SEGURO = áreas livres
  palco.js       lê o episódio, resolve tempos ('04:açúcar'), luz, elenco, objetos, câmera e gráficos de cada quadro
  fontes/ marca/
episodios/
  exemplo/       roteiro.json  episodio.js  index.html  (tempos.json sai do voz.py)
  modelo/        a mesma turma num problema novo: copie para começar
ferramentas/     nav.mjs  novo.mjs  voz.py  render.mjs  mosaico.sh  som.py  legenda.py
testes/          rodar.sh  repete.mjs  leitura.mjs
vendor/three/    three.js (MIT)
```

## 4. Passos

### Passo 1 — Preparar a máquina · 🧠 você
```bash
git clone https://github.com/linnoff88-dev/arckhe-turma-3d && cd turma-3d
sudo apt install python3-numpy ffmpeg
npm install -g playwright && npx playwright install --with-deps chromium
bash testes/rodar.sh modelo        # esperado: 4/4
```
Pasta vazia em vez de clone? Peça à IA, módulo por módulo, na ordem oficina → turma → comodos → graficos → palco, com este pedido:
```text
Crie motor/<arquivo>.js para um motor three.js de curtas 3D verticais 1080x1920 com bonecos de brinquedo.
Regras: nada de Math.random() nem relógio (tudo função de t); o arquivo não conhece história nenhuma;
<cole aqui a linha do arquivo na árvore acima>. Me mostre uma foto de teste antes de seguir para o próximo.
```

### Passo 2 — A história em texto · 🧠 você + 🤖 IA
Cole o [PROMPT.md](PROMPT.md) com a sua frase. A IA devolve as falas e a lista de tomadas; você lê os balões em voz alta e aprova.
```bash
node ferramentas/novo.mjs meu-ep "Meu título"
```
`roteiro.json`: `falas[]` com `id` (`01-abertura`, dois dígitos que não se repetem), `texto`, `destaque` (palavras em amarelo na legenda) e `pausa` opcional.

### Passo 3 — As tomadas · 🤖 IA
`episodio.js` = `elenco` (fichas), `comodos`, `objetos` e `tomadas[]`. Cada tomada: `em` (tempo), `onde`, `luz`, `camera`, `mov`, `elenco.<nome>.marca` + `acoes`, `objetos`, `selo`, `balao`, `emote`, `relogio`, `final`. Tempo sempre preso à fala.

### Passo 4 — Ensaio mudo e folha · ⚙️ + 🧠
```bash
python3 ferramentas/voz.py meu-ep --mudo
node ferramentas/render.mjs meu-ep --folha tomadas && bash ferramentas/mosaico.sh meu-ep
```
Confira na `saida/meu-ep/folha.jpg`: o boneco está inteiro no quadro? O balão cobre o rosto? A câmera mostra parede, nunca o vazio?

### Passo 5 — Voz · ⚙️
```bash
python3 ferramentas/voz.py meu-ep               # voz local (CARDSHORTS)
python3 ferramentas/voz.py meu-ep --so-montar   # sua gravação em episodios/meu-ep/voz/<id>.wav
```
Passou do tempo? Diminua `pausa`, suba `velocidade` até 1,15 e rode de novo: as tomadas acompanham sozinhas.

### Passo 6 — Render, som e legenda · ⚙️
```bash
node ferramentas/render.mjs meu-ep
python3 ferramentas/som.py meu-ep
python3 ferramentas/legenda.py meu-ep
```

### Passo 7 — Portão · ⚙️
```bash
bash testes/rodar.sh meu-ep
```
| Teste | O que prova |
|---|---|
| motor sem história | nenhum nome de boneco ou palavra de episódio dentro de `motor/` |
| falas x tempos | cada palavra do roteiro tem tempo, em ordem; destaques existem na fala |
| quadro repetível | 7 instantes, duas aberturas, ordem trocada: diferença zero, pixel a pixel |
| leitura e área segura | balão fica 0,8 s + 0,06 s por letra; selo, balão e legenda dentro da área segura e sem se cobrir |

### Passo 8 — Celular · 🧠 você
Abra o MP4 no celular. Dá para ler a mensagem antes da reação? Os olhos aparecem acima da legenda?

### Passo 9 — Revisão por quem não fez · 🤖 outra sessão
```text
Você não escreveu este episódio. Veja saida/<ep>/<ep>.mp4 (tire uma folha de quadros com ffmpeg) e episodios/<ep>/.
Nota de 0 a 10 para: a história vira no fim? cada marco muda a situação? dá para ler os balões? os bonecos ficam iguais?
Liste o que reprova, com o instante em segundos.
```

### Passo 10 — Episódio 2 · 🧠 + 🤖
`node ferramentas/novo.mjs ep2` e o segundo bloco do [PROMPT.md](PROMPT.md). Mesmo elenco (o `modelo` importa as fichas do `exemplo`).

## 5. Agendamento

Não precisa: cada episódio roda na hora. Para uma série semanal, deixe as frases das histórias numa lista e peça à IA um episódio por vez, sempre com os portões dos passos 2 e 4.

## 6. Problemas comuns

| Sintoma | Causa | Conserto |
|---|---|---|
| fundo liso atrás do boneco | câmera olhando para o lado aberto do cômodo | vire o boneco para a câmera (`r` entre −1,5 e 1,5) ou use outra marca |
| `não achei "palavra"` | palavra da tomada não está na fala | confira a grafia no `roteiro.json` |
| balão reprovado no teste | a tomada seguinte corta antes de dar tempo de ler | adie a próxima tomada ou encurte a mensagem |
| boneco "sumiu" | ele não está no `elenco` daquela tomada | cada tomada lista quem aparece |
