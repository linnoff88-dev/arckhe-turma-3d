// comodos.js — cômodos compactos mobiliados (quarto, cozinha, sala) e os objetos que a história usa.
// Cada cômodo devolve: marcas (onde o boneco fica e em que pose de base), câmeras prontas e objetos que mudam (relógio, mesa).
// Cômodos ficam lado a lado no mesmo mundo (x = 0, 14, 28…); a câmera corta de um para outro.
import { THREE, V, massa, malha, grupo, caixaRedonda, capsula, esfera, cil, anel, quadroTex, repinta, sorte } from './oficina.js';

const PAREDE = '#f3e3c6', RODAPE = '#e6cfa8';
function piso(g, w, d, cor = '#c98a52') {
  const t = quadroTex(1024, 1024, (x, W, H) => { const n = 8; for (let i = 0; i < n; i++) { const c = new THREE.Color(cor).offsetHSL(0, 0, (sorte(i * 7.1) - 0.5) * 0.07); x.fillStyle = '#' + c.getHexString(); x.fillRect(0, i * H / n, W, H / n); x.fillStyle = 'rgba(80,40,10,.25)'; x.fillRect(0, i * H / n, W, 3);
    const k = sorte(i * 3.3) * W; x.fillRect(k, i * H / n, 3, H / n); x.fillStyle = 'rgba(90,50,20,.06)'; for (let j = 0; j < 6; j++) x.fillRect(0, i * H / n + 12 + j * 14 + sorte(i + j) * 8, W, 2); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / 2, d / 2);
  malha(new THREE.PlaneGeometry(w, d), massa(cor + 'p', { mapa: t, aspero: 0.7 }), { em: g, r: [-Math.PI / 2, 0, 0], sombra: false });
}
const corMat = (c) => massa(c);
function paredes(g, w, d, h = 2.6, cor = PAREDE) {
  malha(new THREE.BoxGeometry(w, h, 0.1), corMat(cor), { em: g, p: [0, h / 2, -d / 2 - 0.05], sombra: false });
  malha(new THREE.BoxGeometry(0.1, h, d), corMat(cor), { em: g, p: [-w / 2 - 0.05, h / 2, 0], sombra: false });
  malha(new THREE.BoxGeometry(0.1, h, d), corMat(cor), { em: g, p: [w / 2 + 0.05, h / 2, 0], sombra: false });
  malha(new THREE.BoxGeometry(0.03, 0.1, d), corMat(RODAPE), { em: g, p: [w / 2 - 0.01, 0.05, 0] });
  // porta na parede da esquerda
  malha(caixaRedonda(0.06, 1.75, 0.85, 0.02), corMat('#fbf6ec'), { em: g, p: [-w / 2 + 0.01, 0.88, d / 2 - 0.75] }); malha(caixaRedonda(0.04, 1.65, 0.75, 0.02), corMat('#e7c39a'), { em: g, p: [-w / 2 + 0.03, 0.84, d / 2 - 0.75] });
  malha(esfera(0.03, 12), corMat('#f6c454'), { em: g, p: [-w / 2 + 0.07, 0.85, d / 2 - 1.02] });
  malha(new THREE.BoxGeometry(w, 0.1, 0.03), corMat(RODAPE), { em: g, p: [0, 0.05, -d / 2 + 0.01] });
  malha(new THREE.BoxGeometry(0.03, 0.1, d), corMat(RODAPE), { em: g, p: [-w / 2 + 0.01, 0.05, 0] });
}
function janela(g, p, w = 0.9, h = 0.85, ceu) {
  const j = grupo(g, p); malha(caixaRedonda(w + 0.1, h + 0.1, 0.06, 0.03), corMat('#fbf6ec'), { em: j });
  const vid = malha(new THREE.PlaneGeometry(w, h), ceu, { em: j, p: [0, 0, 0.032], sombra: false });
  malha(new THREE.BoxGeometry(0.03, h, 0.02), corMat('#fbf6ec'), { em: j, p: [0, 0, 0.04] }); malha(new THREE.BoxGeometry(w, 0.03, 0.02), corMat('#fbf6ec'), { em: j, p: [0, 0, 0.04] });
  for (const x of [-1, 1]) malha(caixaRedonda(0.22, h + 0.3, 0.05, 0.02), corMat('#9fd8c8'), { em: j, p: [x * (w / 2 + 0.12), -0.05, 0.07] });
  return vid;
}
function quadrinho(g, p, cores, w = 0.36, h = 0.3) {
  const t = quadroTex(256, 220, (x, W, H) => { x.fillStyle = cores[0]; x.fillRect(0, 0, W, H); x.fillStyle = cores[1]; x.beginPath(); x.arc(W * 0.35, H * 0.42, H * 0.2, 0, 7); x.fill(); x.fillStyle = cores[2]; x.fillRect(0, H * 0.68, W, H * 0.32); });
  const q = grupo(g, p); malha(caixaRedonda(w + 0.04, h + 0.04, 0.025, 0.01), corMat('#ffffff'), { em: q }); malha(new THREE.PlaneGeometry(w, h), massa('qx' + cores.join(), { mapa: t }), { em: q, p: [0, 0, 0.014], sombra: false });
}
function tapete(g, p, r, cor) { malha(cil(r, 0.012, 64), corMat(cor), { em: g, p, sombra: false }); malha(anel(r * 0.78, 0.012), corMat('#ffffff'), { em: g, p: [p[0], p[1] + 0.008, p[2]], r: [Math.PI / 2, 0, 0], sombra: false }); }
function planta(g, p) { const v = grupo(g, p); malha(cil(0.11, 0.2, 24, 0.08), corMat('#e9897e'), { em: v, p: [0, 0.1, 0] }); for (let i = 0; i < 6; i++) malha(esfera(0.1, 16), corMat('#5fae6e'), { em: v, p: [Math.cos(i) * 0.08, 0.3 + sorte(i) * 0.15, Math.sin(i) * 0.08], e: [0.7, 1.4, 0.7], r: [Math.cos(i) * 0.4, 0, Math.sin(i) * 0.4] }); }

// ---------------- objetos soltos que passam de mão em mão
export function caneca(cor = '#ff8a7a') { const g = grupo(); malha(cil(0.06, 0.13, 32, 0.055), massa(cor, { aspero: 0.45 }), { em: g, p: [0, 0.065, 0] }); malha(anel(0.035, 0.012), massa(cor, { aspero: 0.45 }), { em: g, p: [0.065, 0.07, 0], r: [0, 0, 0] }); malha(cil(0.052, 0.005, 32), corMat('#6b3e26'), { em: g, p: [0, 0.122, 0], sombra: false }); return g; }
export function bilhete(cor = '#6C67BD') {
  const t = quadroTex(256, 256, (x, W, H) => { x.fillStyle = cor; x.fillRect(0, 0, W, H); x.strokeStyle = 'rgba(30,30,40,.75)'; x.lineWidth = 10; x.lineCap = 'round'; for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(40, 70 + i * 55); x.lineTo(W - 40 - i * 35, 70 + i * 55); x.stroke(); } });
  const g = grupo(); malha(new THREE.BoxGeometry(0.14, 0.004, 0.14), [corMat(cor), corMat(cor), massa('bil' + cor, { mapa: t }), corMat(cor), corMat(cor), corMat(cor)], { em: g, p: [0, 0.003, 0] }); return g;
}
export function celular(cor = '#2b2d3a') { const g = grupo(); malha(caixaRedonda(0.09, 0.17, 0.015, 0.012), massa(cor, { brilho: 1 }), { em: g }); malha(new THREE.PlaneGeometry(0.078, 0.15), massa('#8fd3ff', { luz: '#8fd3ff', forca: 0.6 }), { em: g, p: [0, 0, 0.0085], sombra: false }); return g; }
function relogio(g, p) {
  const tex = quadroTex(256, 128, (x, W, H, txt = '7:00', cor = '#ff4d6d') => { x.fillStyle = '#20131c'; x.fillRect(0, 0, W, H); x.fillStyle = cor; x.shadowColor = cor; x.shadowBlur = 18; x.font = '800 92px Sora'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, W / 2, H / 2 + 6); });
  const r = grupo(g, p); malha(caixaRedonda(0.24, 0.13, 0.11, 0.04), corMat('#f49ab0'), { em: r }); const tela = malha(new THREE.PlaneGeometry(0.19, 0.085), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), { em: r, p: [0, 0, 0.056], sombra: false });
  for (const x of [-1, 1]) malha(esfera(0.035, 16), corMat('#f6c454'), { em: r, p: [x * 0.08, 0.08, 0] });
  return { tex, hora: (txt, cor) => repinta(tex, txt, cor) };
}

// ---------------- céu da janela (muda com a luz da cena)
export const CEU = massa('ceu', { luz: '#cfeaff', forca: 0.9 });

// ---------------- QUARTO
export function quarto(cena, o = {}) {
  const g = grupo(cena, o.p || [0, 0, 0]); piso(g, 4.4, 4.4); paredes(g, 4.4, 4.4);
  janela(g, [0.9, 1.55, -2.18], 0.85, 0.8, CEU); quadrinho(g, [-1.2, 1.55, -2.18], ['#ffe7b3', '#f7a35c', '#9fd3c7']); quadrinho(g, [-0.62, 1.7, -2.18], ['#e8f0ff', '#ff8fa3', '#b8a9e8'], 0.26, 0.22);
  // cama (cabeceira contra a parede do fundo)
  const cm = grupo(g, [-0.75, 0, -1.25]); const mad = corMat(o.madeira || '#c9824f');
  malha(caixaRedonda(1.05, 0.28, 1.9, 0.06), mad, { em: cm, p: [0, 0.16, 0] }); malha(caixaRedonda(1.1, 0.75, 0.12, 0.06), corMat(o.cabeceira || '#7fa7d9'), { em: cm, p: [0, 0.45, -0.95] });
  malha(caixaRedonda(0.98, 0.16, 1.8, 0.07), corMat('#fbf3e4'), { em: cm, p: [0, 0.37, 0] });
  malha(caixaRedonda(0.62, 0.13, 0.32, 0.07), corMat('#ffffff'), { em: cm, p: [0, 0.5, -0.66] });
  const coberta = malha(caixaRedonda(1.04, 0.28, 1.15, 0.11), corMat(o.coberta || '#9ee0c2'), { em: cm, p: [0, 0.5, 0.35] });
  for (let i = 0; i < 10; i++) malha(esfera(0.02, 10), corMat('#ffffff'), { em: cm, p: [-0.4 + sorte(i * 2.3) * 0.8, 0.645, -0.15 + sorte(i * 5.1) * 0.95], e: [1, 0.3, 1], sombra: false });
  // criado-mudo, relógio, abajur
  const cr = grupo(g, [0.2, 0, -1.85]); malha(caixaRedonda(0.5, 0.5, 0.42, 0.05), corMat('#f2b8c6'), { em: cr, p: [0, 0.25, 0] }); malha(caixaRedonda(0.4, 0.03, 0.02, 0.01), corMat('#e48aa2'), { em: cr, p: [0, 0.3, 0.215] });
  const rel = relogio(g, [0.32, 0.565, -1.8]);
  const ab = grupo(g, [0.06, 0.5, -1.92]); malha(cil(0.04, 0.3, 16), corMat('#fbf6ec'), { em: ab, p: [0, 0.15, 0] }); const cupula = malha(cil(0.09, 0.16, 32, 0.15), massa('cup', { luz: '#ffd9a0', forca: 0.15 }), { em: ab, p: [0, 0.36, 0] });
  const luzAbajur = new THREE.PointLight('#ffc98a', 0, 3.5, 1.6); luzAbajur.position.set(0.06, 0.95, -1.8); g.add(luzAbajur);
  tapete(g, [-0.2, 0.006, 0.55], 0.85, '#f6a5c0'); planta(g, [1.7, 0, -1.8]);
  // estante baixa à direita
  const es = grupo(g, [1.7, 0, -0.6]); malha(caixaRedonda(0.4, 0.7, 0.9, 0.04), corMat('#fbf6ec'), { em: es, p: [0, 0.35, 0] }); for (let i = 0; i < 4; i++) malha(caixaRedonda(0.18, 0.24, 0.06, 0.015), corMat(['#ff8a7a', '#7fa7d9', '#f6c454', '#9ee0c2'][i]), { em: es, p: [0, 0.82, -0.3 + i * 0.1] });
  const P = o.p || [0, 0, 0], at = (x, y, z) => [P[0] + x, P[1] + y, P[2] + z];
  return {
    g, relogio: rel, abajur: luzAbajur, cupula, coberta,
    apoios: { criado: at(0.05, 0.5, -1.72), cama: at(-0.4, 0.6, -0.4), estante: at(1.7, 0.7, -0.6) },
    marcas: {
      cama: { p: at(-0.75, 0.13, -0.78), r: 0, base: { deita: 1 } },       // deitado, cabeça no travesseiro
      sentado_cama: { p: at(-0.75, 0.12, -0.95), r: 0, base: { senta: 1 } },        // sentou na cama, pernas sob a coberta
      porta: { p: at(1.05, 0, 0.3), r: -0.6, base: {} },
      meio: { p: at(-0.1, 0, 0.35), r: 0.2, base: {} },
    },
    cameras: {
      geral: { p: at(1.1, 1.65, 3.0), a: at(-0.4, 0.75, -0.9), fov: 50 },
      cama: { p: at(0.1, 2.15, 0.2), a: at(-0.75, 0.55, -1.45), fov: 42 },
      relogio: { p: at(0.42, 0.78, -0.95), a: at(0.3, 0.57, -1.8), fov: 30 },
      criado: { p: at(0.3, 1.1, -0.6), a: at(0.2, 0.42, -1.76), fov: 40 },
    },
  };
}

// ---------------- COZINHA
export function cozinha(cena, o = {}) {
  const g = grupo(cena, o.p || [14, 0, 0]); piso(g, 4.4, 4.4, '#d39a62'); paredes(g, 4.4, 4.4);
  const verde = corMat(o.armario || '#a8dcc3'), tampo = corMat('#fbf6ec');
  // bancada no fundo: armários de baixo, tampo, armários de cima, pia, fogão
  for (let i = 0; i < 5; i++) { malha(caixaRedonda(0.6, 0.78, 0.55, 0.04), verde, { em: g, p: [-1.3 + i * 0.62, 0.39, -1.9] }); malha(esfera(0.025, 12), corMat('#f6c454'), { em: g, p: [-1.3 + i * 0.62, 0.62, -1.62] }); }
  malha(caixaRedonda(3.2, 0.06, 0.62, 0.025), tampo, { em: g, p: [-0.06, 0.81, -1.88] });
  for (let i = 0; i < 2; i++) malha(caixaRedonda(0.6, 0.6, 0.35, 0.04), verde, { em: g, p: [-1.3 + i * 0.62, 1.85, -2.0] });
  janela(g, [0.6, 1.65, -2.18], 0.95, 0.75, CEU);
  malha(caixaRedonda(0.5, 0.03, 0.36, 0.03), corMat('#cfd6dc'), { em: g, p: [0.6, 0.84, -1.88] }); malha(cil(0.015, 0.2, 12), corMat('#cfd6dc'), { em: g, p: [0.6, 0.94, -2.02] });
  malha(caixaRedonda(0.28, 0.32, 0.26, 0.04), corMat('#ff8a7a'), { em: g, p: [-1.05, 0.99, -1.95] }); // chaleira
  malha(caixaRedonda(0.3, 0.2, 0.22, 0.04), corMat('#f6c454'), { em: g, p: [1.25, 0.94, -1.95] }); // torradeira
  // geladeira
  const gel = grupo(g, [-1.75, 0, -1.2]); malha(caixaRedonda(0.7, 1.9, 0.7, 0.08), corMat('#f6b6a8'), { em: gel, p: [0, 0.95, 0] }); malha(caixaRedonda(0.04, 0.4, 0.05, 0.02), corMat('#ffffff'), { em: gel, p: [0.37, 1.1, 0.2] });
  // mesa redonda e cadeiras
  const ms = grupo(g, [0.25, 0, -0.35]); malha(cil(0.6, 0.06, 64), corMat(o.mesa || '#f3d9a6'), { em: ms, p: [0, 0.52, 0] }); malha(cil(0.06, 0.5, 16), corMat('#c9824f'), { em: ms, p: [0, 0.25, 0] }); malha(cil(0.28, 0.03, 32), corMat('#c9824f'), { em: ms, p: [0, 0.015, 0] });
  const cadeira = (p, r) => { const c = grupo(g, p, [0, r, 0]); malha(caixaRedonda(0.38, 0.06, 0.38, 0.03), corMat('#ffd27a'), { em: c, p: [0, 0.3, 0] }); malha(caixaRedonda(0.38, 0.42, 0.05, 0.03), corMat('#ffd27a'), { em: c, p: [0, 0.52, -0.18] }); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) malha(cil(0.02, 0.3, 8), corMat('#c9824f'), { em: c, p: [x * 0.15, 0.15, z * 0.15] }); };
  cadeira([0.25, 0, -1.05], 0); cadeira([-0.5, 0, -0.35], Math.PI / 2);
  malha(cil(0.13, 0.05, 32, 0.08), corMat('#ffffff'), { em: g, p: [-0.05, 0.575, -0.7] }); for (let i = 0; i < 3; i++) malha(esfera(0.045, 16), corMat(['#ff6b5b', '#f6c454', '#7cc576'][i]), { em: g, p: [-0.08 + i * 0.03, 0.62, -0.7 + (i - 1) * 0.04] });
  tapete(g, [0.25, 0.006, -0.35], 1.05, '#c5b8ee'); planta(g, [1.75, 0, -1.2]); quadrinho(g, [-0.45, 1.75, -2.18], ['#fff1d6', '#ff8fa3', '#9fd3c7'], 0.3, 0.3);
  const P = o.p || [14, 0, 0], at = (x, y, z) => [P[0] + x, P[1] + y, P[2] + z];
  return {
    g, apoios: { mesa: at(0.25, 0.55, -0.62), mesa_dir: at(0.55, 0.55, -0.62), mesa2: at(0.02, 0.55, -0.35), bancada: at(1.0, 0.84, -1.75) },
    marcas: {
      mesa: { p: at(0.25, 0, -1.08), r: 0, base: { senta: 1 } },                 // atrás da mesa, de frente para a câmera
      mesa_lado: { p: at(-0.53, 0, -0.35), r: Math.PI / 2, base: { senta: 1 } },
      ao_lado_mesa: { p: at(0.25, 0, 0.42), r: Math.PI, base: {} },               // em pé, de costas para a câmera, olhando a mesa
      lado_mesa: { p: at(1.05, 0, -0.3), r: -1.45, base: {} },                     // em pé do lado direito, de frente para a mesa
      serve: { p: at(0.82, 0, -0.95), r: -0.6, base: {} },                         // em pé atrás da mesa, servindo
      porta: { p: at(-1.35, 0, 0.7), r: 0.7, base: {} },
      bancada: { p: at(1.0, 0, -1.25), r: Math.PI, base: {} },
      frente: { p: at(0.95, 0, 0.1), r: -0.5, base: {} },
    },
    cameras: {
      geral: { p: at(0.35, 1.65, 2.7), a: at(0.4, 0.7, -0.6), fov: 50 },
      mesa: { p: at(0.45, 1.05, 0.9), a: at(0.25, 0.62, -0.6), fov: 40 },
      detalhe_mesa: { p: at(0.5, 1.05, 0.3), a: at(0.3, 0.45, -0.6), fov: 32 },
    },
  };
}

// ---------------- SALA (sofá, mesinha, TV)
export function sala(cena, o = {}) {
  const g = grupo(cena, o.p || [28, 0, 0]); piso(g, 4.4, 4.4, '#c98a52'); paredes(g, 4.4, 4.4, 2.6, o.parede || '#f1dfd0');
  janela(g, [1.1, 1.6, -2.18], 0.8, 0.8, CEU); quadrinho(g, [-0.4, 1.65, -2.18], ['#e8f0ff', '#f7a35c', '#b8a9e8'], 0.5, 0.36);
  const sf = grupo(g, [-0.3, 0, -1.6]); const c = corMat(o.sofa || '#b8a9e8');
  malha(caixaRedonda(1.9, 0.35, 0.8, 0.12), c, { em: sf, p: [0, 0.24, 0] }); malha(caixaRedonda(1.9, 0.55, 0.25, 0.12), c, { em: sf, p: [0, 0.55, -0.3] }); for (const x of [-1, 1]) malha(caixaRedonda(0.22, 0.5, 0.8, 0.1), c, { em: sf, p: [x * 0.95, 0.35, 0] });
  malha(caixaRedonda(0.9, 0.06, 0.5, 0.03), corMat('#f3d9a6'), { em: g, p: [-0.3, 0.38, -0.5] }); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) malha(cil(0.025, 0.36, 8), corMat('#c9824f'), { em: g, p: [-0.3 + x * 0.38, 0.18, -0.5 + z * 0.2] });
  tapete(g, [-0.3, 0.006, -0.4], 1.2, '#f6a5c0'); planta(g, [1.7, 0, -1.7]);
  const P = o.p || [28, 0, 0], at = (x, y, z) => [P[0] + x, P[1] + y, P[2] + z];
  return {
    g, apoios: { mesinha: at(-0.3, 0.41, -0.5) },
    marcas: { sofa_e: { p: at(-0.7, 0.1, -1.55), r: 0, base: { senta: 1 } }, sofa_d: { p: at(0.1, 0.1, -1.55), r: 0, base: { senta: 1 } }, porta: { p: at(1.2, 0, 0.4), r: -0.7, base: {} } },
    cameras: { geral: { p: at(0.6, 1.5, 2.6), a: at(-0.3, 0.7, -1.2), fov: 48 }, sofa: { p: at(-0.3, 1.35, 1.5), a: at(-0.3, 0.8, -1.5), fov: 42 } },
  };
}
export const COMODOS = { quarto, cozinha, sala };
export const OBJETOS = { caneca, bilhete, celular };
