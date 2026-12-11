// palco.js — lê o episódio (episodio.js + roteiro.json + tempos.json), monta o mundo e entrega desenhar(t).
// O episódio é só DADO: elenco, cômodos e uma lista de TOMADAS presas às falas. Este arquivo é o "diretor" que interpreta.
// Tudo é conta pura de t: o mesmo instante dá sempre o mesmo quadro.
import { THREE, V, limita, suave, passa, mistura, grupo } from './oficina.js';
import { boneco, CORPO, ROSTO, misturaPose } from './turma.js';
import { COMODOS, OBJETOS, CEU } from './comodos.js';
import { Graficos } from './graficos.js';

export const LUZES = {
  manha:   { ceu: '#fff2dc', chao: '#d8b088', hemi: 1.35, sol: '#fff0d4', forca: 2.4, janela: '#cfeaff', fundo: '#f3e3c6', exp: 1.0 },
  tarde:   { ceu: '#ffe1c2', chao: '#c98a5a', hemi: 1.2, sol: '#ffc98f', forca: 2.2, janela: '#ffc68a', fundo: '#f1d2b0', exp: 1.0 },
  noite:   { ceu: '#4a5bb5', chao: '#1b2050', hemi: 0.95, sol: '#8f9cff', forca: 0.55, janela: '#1c2a6b', fundo: '#1a1f4a', exp: 1.05, abajur: 2.2 },
  carinho: { ceu: '#ffd3ea', chao: '#b98ad6', hemi: 1.4, sol: '#ffc4dd', forca: 2.0, janela: '#ffc6e0', fundo: '#f4cfe2', exp: 1.0 },
};

export async function abrirPalco(EP) {
  await Promise.all(['900 80px Montserrat', '700 50px Sora', '800 50px Sora'].map(f => document.fonts.load(f)));
  const q = new URLSearchParams(location.search), R = await (await fetch('roteiro.json')).json(), T = await (await fetch('tempos.json')).json();
  const L = 1080, A = 1920, tela = document.getElementById('c'); tela.width = L; tela.height = A; const x2 = tela.getContext('2d', { willReadFrequently: true });
  const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(L, A, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  r.toneMapping = THREE.ACESFilmicToneMapping; r.outputColorSpace = THREE.SRGBColorSpace;
  const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(42, L / A, 0.03, 80), gr = new Graficos(L, A);
  const hemi = new THREE.HemisphereLight('#fff', '#888', 1), sol = new THREE.DirectionalLight('#fff', 2), rec = new THREE.DirectionalLight('#ffffff', 0.35);
  sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -3.4, right: 3.4, top: 3.4, bottom: -3.4, near: 0.5, far: 16 }); sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.02; sol.shadow.radius = 5;
  cena.add(hemi, sol, sol.target, rec, rec.target);

  // ---- tempo: '03' começo da fala 03 · '03@0.5' metade · '03:cafe' quando a palavra é dita · '+0.2' soma · número = segundos
  const F = {}; T.falas.forEach(f => (F[f.id.slice(0, 2)] = f)); const limpa = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
  const tem = (s, base = 0) => {
    if (typeof s === 'number') return base + s; const m = String(s).match(/^(\d\d)(?:@([\d.]+)|:([^+\-]+))?([+-][\d.]+)?$/); if (!m) throw new Error('tempo inválido: ' + s);
    const f = F[m[1]]; if (!f) throw new Error('fala não existe: ' + m[1]); let v = f.ini;
    if (m[2]) v = f.ini + (f.fim - f.ini) * +m[2]; if (m[3]) { const p = f.palavras.find(w => limpa(w[0]).startsWith(limpa(m[3]))); if (!p) throw new Error(`fala ${m[1]}: não achei "${m[3]}"`); v = p[1]; }
    return v + (m[4] ? +m[4] : 0);
  };

  // ---- mundo
  const comodos = {}; let ox = 0; for (const [nome, o] of Object.entries(EP.comodos)) { comodos[nome] = COMODOS[o.tipo || nome](cena, { ...o, p: [ox, 0, 0] }); comodos[nome].ox = ox; ox += 14; }
  const elenco = {}; let sem = 1; for (const [nome, f] of Object.entries(EP.elenco)) { elenco[nome] = boneco(cena, { semente: sem++, ...f }); elenco[nome].raiz.visible = false; }
  const objetos = {}; for (const [nome, o] of Object.entries(EP.objetos || {})) { objetos[nome] = OBJETOS[o.tipo](o.cor); cena.add(objetos[nome]); objetos[nome].visible = false; }

  // ---- tomadas: começo de cada uma; termina onde a próxima começa
  const TM = EP.tomadas.map(o => ({ ...o, ini: tem(o.em) })).sort((a, b) => a.ini - b.ini); TM.forEach((o, i) => (o.fim = i < TM.length - 1 ? TM[i + 1].ini : T.duracao));
  TM.forEach((o, i) => { if (o.selo) { let j = i; while (j > 0 && TM[j - 1].selo === o.selo) j--; o.seloIni = TM[j].ini; } });
  const naTomada = t => { let i = TM.length - 1; while (i > 0 && TM[i].ini > t) i--; return TM[i]; };
  const acoes = (o, quem) => (o.elenco?.[quem]?.acoes || [[0, 'parado', 'neutro']]).map(a => (Array.isArray(a) ? { em: a[0], corpo: a[1], rosto: a[2], olhar: a[3] } : a)).map(a => ({ ...a, t: tem(a.em, o.ini) })).sort((a, b) => a.t - b.t);
  const poseDe = (a, base) => ({ ...CORPO[a.corpo || 'parado'], ...base, ...(a.extra || {}), rosto: { ...ROSTO[a.rosto || 'neutro'] }, olhar: a.olhar || (a.corpo === 'segura' || a.corpo === 'seguraUm' ? [0, -0.9] : [0, 0]) });
  const poseEm = (o, quem, t) => { const e = o.elenco[quem], base = { ...(comodos[o.onde].marcas[e.marca]?.base || {}), ...(e.base || {}) }, L = acoes(o, quem); let i = 0; while (i < L.length - 1 && L[i + 1].t <= t) i++;
    const a = L[i], ant = L[i - 1]; const pa = poseDe(a, base); if (!ant) return pa; const leva = a.leva ?? 0.32; return misturaPose(poseDe(ant, base), pa, suave((t - a.t) / leva)); };
  const quando = (v, o, t) => { if (!Array.isArray(v) || !Array.isArray(v[0])) return v; let e = v[0][1]; for (const [w, s] of v) if (tem(w, o.ini) <= t) e = s; return e; };

  // ---- legendas: 1 a 4 palavras, quebra em pontuação; palavras de "destaque" do roteiro ficam amarelas
  const legendas = []; R.falas.forEach(rf => { const a = F[rf.id.slice(0, 2)], d = (rf.destaque || []).map(limpa); let g = [];
    const fecha = (fim) => { if (g.length) legendas.push({ ini: g[0][1] - 0.04, fim, partes: g.map(w => ({ txt: w[0].replace(/[.,:;!?]+$/, ''), ini: w[1], cor: d.includes(limpa(w[0])) })) }); g = []; };
    // "arckhe ponto club" é como a voz fala; na tela vira "arckhe"
    const P = []; a.palavras.forEach((w, i) => { const ant = P[P.length - 1], prox = a.palavras[i + 1]; if (limpa(w[0]) === 'ponto' && ant && prox) { ant[0] = ant[0] + '.'; ant[2] = w[2]; ant.junta = true; } else if (ant?.junta) { ant[0] += w[0]; ant[2] = w[2]; ant.junta = false; } else P.push([...w]); });
    P.forEach((w, i) => { g.push(w); const n = g.reduce((s, x) => s + x[0].length + 1, 0), prox = P[i + 1]; const liga = w[0].length <= 2 && !/[.,:;!?]$/.test(w[0]); if (!prox || /[.,:;!?]$/.test(w[0]) || (!liga && (g.length >= 3 || n > 13)) || g.length >= 4) fecha(prox ? Math.min(prox[1] - 0.04, w[2] + 0.7) : Math.min(w[2] + 0.6, a.fim - 0.05)); }); });

  const logo = await new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = '../../motor/marca/logo.png'; });
  const eventos = []; TM.forEach((o, i) => { if (o.selo && o.seloIni === o.ini) eventos.push([o.ini + 0.05, 'pop']); if (o.balao) { const b = o.balao, e = tem(b.em ?? 0, o.ini); if (b.digita) eventos.push([e, 'tique', b.digita]); eventos.push([e + (b.digita || 0), 'plim']); }
    (o.som || []).forEach(s => eventos.push([tem(s[0], o.ini), s[1], s[2] || 0])); [].concat(o.emote || []).forEach(m => { if (m.tipo === 'coracoes') eventos.push([tem(m.em ?? 0, o.ini), 'brilho']); if (m.tipo === 'exclama') eventos.push([tem(m.em ?? 0, o.ini), 'boing']); }); });

  const cabeca = (b) => { const p = V(); b.cabeca.getWorldPosition(p); return p; };
  const tela2d = (p) => { const v = p.clone().project(cam); return [(v.x + 1) / 2 * L, (1 - v.y) / 2 * A, v.z]; };

  function desenhar(t) {
    const o = naTomada(t), sala = comodos[o.onde], lz = LUZES[o.luz || 'manha'], k = (t - o.ini) / Math.max(0.01, o.fim - o.ini);
    // luz
    hemi.color.set(lz.ceu); hemi.groundColor.set(lz.chao); hemi.intensity = lz.hemi; sol.color.set(lz.sol); sol.intensity = lz.forca; r.toneMappingExposure = lz.exp;
    sol.position.set(sala.ox + 2.6, 4.6, 3.6); sol.target.position.set(sala.ox - 0.2, 0, -0.8); rec.position.set(sala.ox - 3, 2, 3); rec.target.position.set(sala.ox, 0.8, -1); rec.color.set(lz.ceu);
    CEU.emissive.set(lz.janela); scene_bg(lz.fundo); Object.values(comodos).forEach(c => { if (c.abajur) { c.abajur.intensity = lz.abajur || 0; c.cupula.material.emissiveIntensity = lz.abajur ? 1.2 : 0.15; } });
    if (o.relogio && sala.relogio) sala.relogio.hora(...o.relogio);
    // elenco
    for (const [n, b] of Object.entries(elenco)) { const e = o.elenco?.[n]; b.raiz.visible = !!e; if (!e) continue; const m = sala.marcas[e.marca]; if (!m) throw new Error(`marca "${e.marca}" não existe em ${o.onde}`);
      b.raiz.position.set(...m.p); if (e.d) b.raiz.position.add(V(...e.d)); b.raiz.rotation.y = e.r ?? m.r; b.poe(poseEm(o, n, t), t); }
    cena.updateMatrixWorld(true);
    // objetos
    for (const [n, ob] of Object.entries(objetos)) { const st = quando(o.objetos?.[n], o, t); ob.visible = !!st; if (!st) continue; const s = typeof st === 'string' ? { em: st } : st;
      if (s.em.startsWith('mao:')) { const b = elenco[s.em.slice(4)]; const p = V(); b.naMao.getWorldPosition(p); ob.position.copy(p).add(V(0, -0.02, 0)); ob.rotation.set(0, b.raiz.rotation.y + (s.r || 0), 0); }
      else { const p = sala.apoios[s.em]; if (!p) throw new Error(`apoio "${s.em}" não existe em ${o.onde}`); ob.position.set(...p); if (s.d) ob.position.add(V(...s.d)); ob.rotation.set(0, s.r || 0, 0); } }
    // câmera
    const c = camera(o, sala, t, k); cam.fov = c.fov; cam.position.copy(c.p); cam.lookAt(c.a); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    r.render(cena, cam); x2.drawImage(r.domElement, 0, 0);
    // por cima
    gr.limpa();
    if (o.selo) gr.selo(o.selo, (t - o.seloIni) / 0.5);
    if (o.balao) { const b = o.balao, e = tem(b.em ?? 0, o.ini), ate = b.ate ? tem(b.ate, o.ini) : o.fim; if (t >= e && t < ate) { const dig = b.digita && t < e + b.digita; const f = elenco[b.de]?.ficha || {}; gr.balao(f.nome || b.de, f.corNome || '#6C67BD', b.txt, (t - e) / 0.4, { digitando: dig, t, y: b.y, desenho: b.desenho, lido: b.lido, rabo: b.rabo }); } }
    [].concat(o.emote || []).forEach(m => { const e = tem(m.em ?? 0, o.ini), ate = m.ate ? tem(m.ate, o.ini) : o.fim; if (t < e || t >= ate) return; const [px, py] = tela2d(cabeca(elenco[m.quem]).add(V(0, 0.32, 0))); gr.emote(m.tipo, px, py, (t - e) / 0.4, t); });
    const fe = o.final ? tem(o.final.em ?? 0, o.ini) : Infinity;
    if (!o.semLegenda && t < fe) gr.legenda(legendas, t);
    if (t >= fe) gr.final((t - fe) / 0.5, o.final.linha1, o.final.linha2, logo);
    x2.drawImage(gr.c, 0, 0); window.CAIXAS = gr.caixas;
  }
  function scene_bg(c) { cena.background = cena.background?.set ? cena.background.set(c) : new THREE.Color(c); }

  // câmera: plano do cômodo ('geral', 'cama'…), plano do boneco ('rosto:<nome>', 'medio:<nome>', 'corpo:<nome>') ou {p,a,fov}; mov = empurra | recua | gira | fixo
  function camera(o, sala, t, k) {
    let p, a, fov = o.fov || 40; const spec = o.camera || 'geral';
    if (typeof spec === 'object') { p = V(...spec.p); a = V(...spec.a); fov = spec.fov || fov; }
    else if (spec.includes(':')) { const [tipo, quem] = spec.split(':'), b = elenco[quem], h = cabeca(b), dei = (o.elenco[quem].base?.deita ?? sala.marcas[o.elenco[quem].marca].base?.deita ?? 0);
      const ry = b.raiz.rotation.y + (o.lado || 0), fr = dei > 0.5 ? V(Math.sin(ry) * 0.35, 1, 0.55).normalize() : V(Math.sin(ry), 0, Math.cos(ry));
      const D = { rosto: 2.0, medio: 3.0, corpo: 4.2 }[tipo] * (o.perto || 1), Y = { rosto: -0.06, medio: -0.3, corpo: -0.5 }[tipo]; a = h.clone().add(V(0, Y, 0)); if (dei > 0.5) a = h.clone();
      p = a.clone().add(fr.multiplyScalar(D)).add(V(0, (o.alto ?? 0.12) * D, 0)); fov = o.fov || { rosto: 34, medio: 36, corpo: 40 }[tipo]; }
    else { const c = sala.cameras[spec]; if (!c) throw new Error(`câmera "${spec}" não existe em ${o.onde}`); p = V(...c.p); a = V(...c.a); fov = o.fov || c.fov; }
    const mov = o.mov || 'empurra', d = p.clone().sub(a), kk = suave(k);
    if (mov === 'empurra') d.multiplyScalar(mistura(1.1, 0.92, kk)); if (mov === 'recua') d.multiplyScalar(mistura(0.9, 1.1, kk)); if (mov === 'gira') d.applyAxisAngle(V(0, 1, 0), mistura(-0.12, 0.12, kk));
    if (o.soco) d.multiplyScalar(1 - 0.12 * suave(limita((t - o.ini) / 0.25))); // punch-in rápido na entrada
    return { p: a.clone().add(d), a, fov };
  }

  const baloes = TM.filter(o => o.balao).map(o => { const b = o.balao, e = tem(b.em ?? 0, o.ini) + (b.digita || 0); return [e, b.ate ? tem(b.ate, o.ini) : o.fim, b.txt || (b.desenho ? '🙂' : '')]; });
  window.FILME = { duracao: T.duracao, fps: 30, desenhar, legendas, eventos, baloes, tomadas: TM.map(o => [o.ini, o.fim, o.onde, o.camera]), foto: (t, kq = 0.95) => { desenhar(t); return tela.toDataURL('image/jpeg', kq); } };
  window.GPU = (() => { const g = r.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : '?'; })();
  desenhar(+(q.get('t') || 0)); window.PRONTO = true;
  if (!q.has('render')) { let t0 = null; const som = new Audio('mistura.wav'); tela.style.cssText = 'height:100vh;display:block;margin:auto;cursor:pointer'; tela.onclick = () => { som.currentTime = 0; som.play().catch(() => 0); t0 = performance.now(); const l = () => { const t = (performance.now() - t0) / 1000; if (t < T.duracao) { desenhar(t); requestAnimationFrame(l); } }; l(); }; }
}
