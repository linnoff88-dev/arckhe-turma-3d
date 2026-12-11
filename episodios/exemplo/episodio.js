// episodio.js — o arquivo do episódio. Só dados: quem está, onde, e as tomadas presas às falas do roteiro.json.
// Tempo: '03' = começo da fala 03 · '03:xicara' = quando a palavra é dita · '03@0.5' = metade da fala · '+0.3' soma · número = segundos desde o começo da tomada.
// Ação de boneco: [quando, pose do corpo, rosto, olhar?]. Poses e rostos: motor/turma.js. Marcas, apoios e câmeras: motor/comodos.js.
export default {
  elenco: {
    teo: { nome: 'Teo', corNome: '#7cc7ff', cabelo: 'cacheado', cabeloCor: '#4a3026', blusa: '#f6c445', calca: '#3f5f9e', pele: '#c98b62', tenis: '#f4f1ea' },
    lia: { nome: 'Lia', corNome: '#ff9bb5', cabelo: 'chanel', cabeloCor: '#21a99a', blusa: '#ff8a7a', calca: '#5b4b8a', pele: '#f2c29b', sobCor: '#1f5f58' },
  },
  comodos: { quarto: { coberta: '#9ee0c2' }, cozinha: {} },
  objetos: { caneca: { tipo: 'caneca', cor: '#ff8a7a' }, bilhete: { tipo: 'bilhete' }, caneca2: { tipo: 'caneca', cor: '#ff8a7a' } },
  tomadas: [
    // 01 — a premissa: ele serve o café
    { em: 0, onde: 'cozinha', camera: 'corpo:teo', mov: 'empurra', soco: true,
      elenco: { teo: { marca: 'serve', acoes: [[0, 'seguraUm', 'feliz'], ['01:colega-0.3', 'oferece', 'feliz', [-0.5, -0.6]], ['01:casa', 'parado', 'feliz']] } },
      objetos: { caneca: [[0, 'mao:teo'], ['01:colega', { em: 'mesa' }]], bilhete: [[0, false], ['01:colega', { em: 'mesa', d: [0.16, 0, 0.08], r: 0.4 }]] } },
    { em: '01:colega', onde: 'cozinha', camera: 'medio:teo', mov: 'empurra', soco: true,
      elenco: { teo: { marca: 'serve', acoes: [[0, 'oferece', 'feliz', [-0.5, -0.6]], [0.5, 'cintura', 'radiante']] } },
      objetos: { caneca: { em: 'mesa' }, bilhete: { em: 'mesa', d: [0.16, 0, 0.08], r: 0.4 } } },
    // 02 — o detalhe: xícara e bilhete
    { em: '02', onde: 'cozinha', camera: 'detalhe_mesa', mov: 'empurra',
      objetos: { caneca: { em: 'mesa' }, bilhete: { em: 'mesa', d: [0.16, 0, 0.08], r: 0.4 } },
      balao: { de: 'teo', txt: 'Bom dia!', em: '02:bom-0.2' } },
    // 03 — DIA 1: ela desconfia
    { em: '03', onde: 'cozinha', selo: 'DIA 1', camera: { p: [14.4, 1.4, 2.1], a: [14.7, 0.72, -0.45], fov: 48 }, mov: 'empurra',
      elenco: { lia: { marca: 'lado_mesa', acoes: [[0, 'parado', 'confuso', [-0.6, -0.7]], ['03:tocou', 'cintura', 'confuso', [-0.6, -0.7]]] } },
      objetos: { caneca: { em: 'mesa' }, bilhete: { em: 'mesa', d: [0.16, 0, 0.08], r: 0.4 } },
      emote: { quem: 'lia', tipo: 'duvida', em: '03:tocou' } },
    // 04 — DIA 5: a resposta no bilhete
    { em: '04', onde: 'cozinha', selo: 'DIA 5', camera: 'medio:teo', mov: 'empurra',
      elenco: { teo: { marca: 'serve', acoes: [[0, 'segura', 'surpreso'], ['04:sem', 'segura', 'confuso']] } },
      objetos: { bilhete: 'mao:teo', caneca: { em: 'mesa' } },
      balao: { de: 'lia', txt: 'Sem açúcar, por favor.', em: '04:respondeu', y: 380 } },
    { em: '04:por+0.1', onde: 'cozinha', selo: 'DIA 5', camera: 'rosto:teo', mov: 'empurra', soco: true,
      elenco: { teo: { marca: 'serve', acoes: [[0, 'coca', 'sem_jeito', [0.3, 0.2]]] } },
      objetos: { caneca: { em: 'mesa' } }, emote: { quem: 'teo', tipo: 'gota' }, balao: { de: 'lia', txt: 'Sem açúcar, por favor.', em: 0, y: 380 } },
    // 05 — DIA 12: ela bebe e desenha um sorriso
    { em: '05', onde: 'cozinha', selo: 'DIA 12', camera: 'medio:lia', mov: 'empurra',
      elenco: { lia: { marca: 'mesa', acoes: [[0, 'bebe', 'feliz', [0, 0.1]], ['05:desenho-0.4', 'seguraUm', 'feliz', [0, 0]]] } },
      objetos: { caneca: [[0, 'mao:lia']], bilhete: { em: 'mesa', d: [-0.12, 0, 0.12], r: -0.3 } } },
    { em: '05:desenho', onde: 'cozinha', selo: 'DIA 12', camera: 'medio:teo', mov: 'recua',
      elenco: { teo: { marca: 'serve', acoes: [[0, 'segura', 'surpreso'], [0.55, 'comemora', 'radiante', [0, 0.4]]] } },
      objetos: { bilhete: [[0, 'mao:teo'], [0.55, false]] },
      balao: { de: 'lia', txt: '', desenho: 'sorriso', em: 0, y: 380 }, emote: { quem: 'teo', tipo: 'coracoes', em: 0.6 } },
    // 06 — DIA 20: ele dorme demais
    { em: '06', onde: 'quarto', selo: 'DIA 20', luz: 'noite', camera: 'cama', mov: 'empurra', relogio: ['3:12', '#ff4d6d'],
      elenco: { teo: { marca: 'cama', acoes: [[0, 'dorme', 'dormindo']] } }, emote: { quem: 'teo', tipo: 'zzz' } },
    { em: '06:perdi', onde: 'quarto', selo: 'DIA 20', luz: 'manha', camera: 'relogio', mov: 'empurra', soco: true, relogio: ['9:40', '#ff4d6d'],
      elenco: { teo: { marca: 'cama', acoes: [[0, 'dorme', 'dormindo']] } }, som: [[0, 'alarme', 1.4]] },
    // 07 — a mesa vazia
    { em: '07', onde: 'cozinha', selo: 'DIA 20', camera: { p: [14.0, 1.6, 2.9], a: [14.5, 0.72, -0.45], fov: 50 }, mov: 'empurra',
      elenco: { lia: { marca: 'lado_mesa', acoes: [[0, 'parado', 'surpreso', [-0.7, -0.6]]] } } },
    { em: '07:sem', onde: 'cozinha', selo: 'DIA 20', camera: 'medio:lia', mov: 'empurra',
      elenco: { lia: { marca: 'lado_mesa', acoes: [[0, 'parado', 'triste', [-0.7, -0.7]], ['07@0.85', 'pensa', 'triste', [-0.5, -0.4]]] } } },
    // 08 — DIA 21: a virada
    { em: '08', onde: 'quarto', selo: 'DIA 21', luz: 'manha', camera: 'geral', mov: 'empurra', relogio: ['7:00', '#ff4d6d'],
      elenco: { teo: { marca: 'cama', acoes: [[0, 'dorme', 'dormindo'], { em: 0.35, corpo: 'espreguica', rosto: 'neutro', extra: { deita: 0, senta: 1 }, leva: 0.7 }] } },
      objetos: { caneca: { em: 'criado', d: [0, 0, 0.05] }, bilhete: { em: 'criado', d: [0.16, 0, 0.1], r: 0.3 } } },
    { em: '08:isso', onde: 'quarto', selo: 'DIA 21', luz: 'manha', camera: 'criado', mov: 'empurra', soco: true,
      objetos: { caneca: { em: 'criado', d: [0, 0, 0.05] }, bilhete: { em: 'criado', d: [0.16, 0, 0.1], r: 0.3 } },
      balao: { de: 'lia', txt: 'Hoje é por minha conta.', em: 0.15 } },
    { em: '08:isso+1.6', onde: 'quarto', selo: 'DIA 21', luz: 'carinho', camera: 'medio:teo', mov: 'empurra',
      elenco: { teo: { marca: 'sentado_cama', acoes: [[0, 'segura', 'surpreso'], [0.5, 'segura', 'apaixonado', [0, -0.5]]] } },
      objetos: { caneca: 'mao:teo' }, emote: { quem: 'teo', tipo: 'coracoes', em: 0.5 },
      balao: { de: 'lia', txt: 'Hoje é por minha conta.', em: 0, y: 380 } },
    // 09 — convite final
    { em: '09', onde: 'cozinha', luz: 'manha', camera: { p: [13.8, 1.55, 2.6], a: [13.78, 0.72, -0.6], fov: 50 }, mov: 'recua',
      elenco: { lia: { marca: 'mesa', acoes: [[0, 'bebe', 'feliz'], [1.2, 'seguraUm', 'radiante', [-0.8, 0]]] }, teo: { marca: 'mesa_lado', r: 1.05, acoes: [[0, 'seguraUm', 'feliz', [0.3, 0]], [0.8, 'bebe', 'feliz']] } },
      objetos: { caneca: 'mao:lia', caneca2: 'mao:teo' },
      final: { em: '09:Faça', linha1: 'Que hábito seu faria falta pra alguém?', linha2: 'Faça a sua história grátis no arckhe' } },
  ],
};
