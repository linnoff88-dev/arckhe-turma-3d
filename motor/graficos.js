// graficos.js — tudo que vai por cima do 3D: selo do DIA, balão de mensagem, legenda palavra a palavra, emoções e cartão final.
// Desenhado num canvas 2D de 1080x1920. Áreas seguras: topo 0–170 e base 1560–1920 ficam livres (botões das redes);
// faixa da direita (x > 960, y 900–1560) também. A legenda mora entre y 1180 e 1420.
import { mola, limita, suave, passa } from './oficina.js';
export const SEGURO = { topo: 170, base: 1560, direita: 960, legenda: [1180, 1420] };
const AMARELO = '#6C67BD', TINTA = '#0a0a14';

export class Graficos {
  constructor(L = 1080, A = 1920) { this.c = document.createElement('canvas'); this.c.width = L; this.c.height = A; this.x = this.c.getContext('2d'); this.L = L; this.A = A; this.caixas = []; }
  limpa() { this.x.clearRect(0, 0, this.L, this.A); this.caixas = []; }
  _caixa(nome, x, y, w, h) { this.caixas.push({ nome, x, y, w, h }); }
  rr(x, y, w, h, r) { const c = this.x; c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

  // selo "DIA 5": amarelo, letra escura, borda branca grossa, sombra cinza curta, inclinado; entra com pop
  selo(txt, k) {
    if (k <= 0) return; const c = this.x, e = mola(limita(k * 2.2)); c.save(); c.font = '900 76px Montserrat'; const w = c.measureText(txt).width + 76, h = 108, cx = this.L / 2, cy = 255;
    c.translate(cx, cy); c.rotate(-0.045); c.scale(e, e); c.fillStyle = 'rgba(40,30,20,.28)'; this.rr(-w / 2 + 6, -h / 2 + 10, w, h, 30); c.fill();
    c.fillStyle = '#ffffff'; this.rr(-w / 2 - 9, -h / 2 - 9, w + 18, h + 18, 38); c.fill(); c.fillStyle = AMARELO; this.rr(-w / 2, -h / 2, w, h, 30); c.fill();
    c.fillStyle = TINTA; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 0, 5); c.restore(); this._caixa('selo', cx - w / 2 - 9, cy - h / 2 - 9, w + 18, h + 18);
  }

  // balão de mensagem: escuro, arredondado, nome de quem manda pequeno e colorido, texto grande branco.
  // k = 0..1 entrada; digitando = mostra os três pontinhos no lugar do texto
  balao(de, cor, txt, k, o = {}) {
    if (k <= 0) return; const c = this.x; c.save(); c.font = '700 54px Sora'; const linhas = quebra(c, txt, 720); const w = Math.max(300, ...linhas.map(l => c.measureText(l).width)) + 84;
    const h = 92 + linhas.length * 66, x0 = o.x ?? (this.L - w) / 2, y0 = o.y ?? 400, e = mola(limita(k * 2.5));
    c.translate(x0 + w / 2, y0 + h / 2); c.scale(0.6 + 0.4 * e, 0.6 + 0.4 * e); c.globalAlpha = limita(k * 4); c.translate(-w / 2, -h / 2);
    c.fillStyle = 'rgba(0,0,0,.22)'; this.rr(4, 10, w, h, 34); c.fill(); c.fillStyle = 'rgba(16,16,22,.94)'; this.rr(0, 0, w, h, 34); c.fill();
    c.beginPath(); c.moveTo(o.rabo === 'd' ? w - 90 : 70, h - 2); c.lineTo(o.rabo === 'd' ? w - 50 : 40, h + 30); c.lineTo(o.rabo === 'd' ? w - 50 : 110, h - 2); c.fill();
    c.font = '800 30px Sora'; c.fillStyle = cor; c.textBaseline = 'top'; c.fillText(de.toUpperCase(), 42, 26);
    if (o.digitando) { for (let i = 0; i < 3; i++) { const a = 0.35 + 0.65 * Math.abs(Math.sin((o.t || 0) * 6 - i * 0.6)); c.fillStyle = `rgba(255,255,255,${a})`; c.beginPath(); c.arc(62 + i * 40, 92, 12, 0, 7); c.fill(); } }
    else { c.font = '700 54px Sora'; c.fillStyle = '#ffffff'; linhas.forEach((l, i) => c.fillText(l, 42, 66 + i * 66)); if (o.desenho === 'sorriso') { c.strokeStyle = AMARELO; c.lineWidth = 9; c.lineCap = 'round'; const sx = 42 + c.measureText(linhas[linhas.length - 1]).width + 60, sy = 66 + (linhas.length - 1) * 66 + 28; c.beginPath(); c.arc(sx, sy, 30, 0, 7); c.stroke(); c.beginPath(); c.arc(sx, sy + 2, 17, 0.3, Math.PI - 0.3); c.stroke(); c.fillStyle = AMARELO; for (const d of [-1, 1]) { c.beginPath(); c.arc(sx + d * 11, sy - 9, 5, 0, 7); c.fill(); } } }
    if (o.lido) { c.font = '600 24px Sora'; c.fillStyle = 'rgba(255,255,255,.55)'; c.textAlign = 'right'; c.fillText(o.lido, w - 30, h - 36); }
    c.restore(); this._caixa('balao', x0, y0, w, h);
  }

  // legenda: 1–4 palavras por vez, caixa alta, branca com contorno preto grosso; a palavra dita agora fica amarela
  legenda(grupos, t) {
    const g = grupos.find(q => t >= q.ini && t < q.fim); if (!g) return; const c = this.x; c.save(); c.font = '900 92px Montserrat'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    const pal = g.partes.map(p => p.txt.toUpperCase()), esp = 26, larg = pal.map(p => c.measureText(p).width); const linhas = [[]]; let acc = 0;
    pal.forEach((p, i) => { if (acc + larg[i] > 860 && linhas[linhas.length - 1].length) { linhas.push([]); acc = 0; } linhas[linhas.length - 1].push(i); acc += larg[i] + esp; });
    const e = 0.86 + 0.14 * mola(limita((t - g.ini) * 6)), y0 = 1300 - (linhas.length - 1) * 50; c.translate(this.L / 2, y0); c.scale(e, e);
    linhas.forEach((ln, j) => { const W = ln.reduce((s, i) => s + larg[i], 0) + esp * (ln.length - 1); let x = -W / 2; ln.forEach(i => { const y = j * 100; const ativo = t >= g.partes[i].ini;
      c.lineWidth = 18; c.strokeStyle = '#0c0c10'; c.strokeText(pal[i], x, y); c.fillStyle = g.partes[i].cor ? AMARELO : (ativo ? '#ffffff' : 'rgba(255,255,255,.92)'); c.fillText(pal[i], x, y); x += larg[i] + esp; }); });
    c.restore(); this._caixa('legenda', 110, y0 - 60, 860, linhas.length * 100 + 20);
  }

  // emoções flutuando sobre a cabeça (ponto já projetado na tela): coracoes, zzz, gota, exclama, duvida
  emote(tipo, px, py, k, t) {
    if (k <= 0 || !isFinite(px)) return;
    // nunca por cima do selo nem do balão: desce até caber embaixo do que já está no alto da tela
    const teto = Math.max(SEGURO.topo, ...this.caixas.filter(c => c.nome === 'selo' || c.nome === 'balao').map(c => c.y + c.h)) + 12;
    if (py < teto + 225) { py = teto + 225; px += 200; } px = limita(px, 140, 800); /* empurrado para baixo: vai para o lado do rosto */ const c = this.x; c.save(); c.globalAlpha = limita(k * 3);
    this._caixa('emote', px - 110, py - 225, 330, 250);
    if (tipo === 'coracoes') for (let i = 0; i < 3; i++) { const f = ((t * 0.6 + i / 3) % 1); coracao(c, px + (i - 1) * 70 + Math.sin(t * 2 + i) * 14, py - 40 - f * 170, 26 + i * 4, `rgba(255,90,130,${1 - f})`); }
    if (tipo === 'zzz') { c.font = '900 64px Montserrat'; c.fillStyle = '#e9ecff'; c.strokeStyle = '#1b1f45'; c.lineWidth = 8; for (let i = 0; i < 3; i++) { const f = ((t * 0.5 + i / 3) % 1); c.globalAlpha = limita(k * 3) * (1 - f); c.save(); c.translate(px + 40 + f * 90, py - 30 - f * 160); c.scale(0.6 + f * 0.6, 0.6 + f * 0.6); c.strokeText('Z', 0, 0); c.fillText('Z', 0, 0); c.restore(); } }
    if (tipo === 'gota') { const f = (t * 0.8) % 1; c.fillStyle = '#7cc7ff'; c.beginPath(); const x = px + 120, y = py + 10 + f * 40; c.moveTo(x, y - 34); c.quadraticCurveTo(x + 22, y, x, y + 14); c.quadraticCurveTo(x - 22, y, x, y - 34); c.fill(); }
    if (tipo === 'exclama' || tipo === 'duvida') { const e = mola(limita(k * 2)); c.translate(px + 110, py - 60); c.scale(e, e); c.font = '900 120px Montserrat'; c.lineWidth = 12; c.strokeStyle = '#0c0c10'; c.fillStyle = AMARELO; c.textAlign = 'center'; const s = tipo === 'exclama' ? '!' : '?'; c.strokeText(s, 0, 0); c.fillText(s, 0, 0); }
    c.restore();
  }

  // cartão final: marca + chamada curta (sem link escrito por extenso além do domínio)
  final(k, linha1, linha2, logo) {
    if (k <= 0) return; const c = this.x; c.save(); c.globalAlpha = limita(k * 2.5); c.fillStyle = 'rgba(12,12,16,.22)'; c.fillRect(0, 0, this.L, this.A); const e = mola(limita(k * 2));
    c.translate(this.L / 2, 1180); c.scale(e, e); c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = 'rgba(12,12,16,.78)'; this.rr(-500, -300, 1000, 700, 40); c.fill();   // painel na parte de baixo: os bonecos continuam à vista
    if (logo) { const w = 380, h = w * logo.height / logo.width; c.drawImage(logo, -w / 2, -h - 110, w, h); }
    c.font = '900 84px Montserrat'; c.lineWidth = 16; c.strokeStyle = '#0c0c10'; c.fillStyle = '#ffffff'; quebra(c, linha1.toUpperCase(), 900).forEach((l, i) => { c.strokeText(l, 0, i * 96); c.fillText(l, 0, i * 96); });
    c.font = '800 60px Sora'; c.lineWidth = 12; c.strokeStyle = '#0c0c10'; quebra(c, linha2, 900).forEach((l, i) => { c.strokeText(l, 0, 290 + i * 74); c.fillStyle = AMARELO; c.fillText(l, 0, 290 + i * 74); }); c.restore();
  }
}
function coracao(c, x, y, r, cor) { c.fillStyle = cor; c.beginPath(); c.moveTo(x, y + r * 0.9); c.bezierCurveTo(x - r * 1.6, y - r * 0.2, x - r * 0.6, y - r * 1.4, x, y - r * 0.4); c.bezierCurveTo(x + r * 0.6, y - r * 1.4, x + r * 1.6, y - r * 0.2, x, y + r * 0.9); c.fill(); }
export function quebra(c, txt, max) { const p = txt.split(' '), out = ['']; for (const w of p) { const t = out[out.length - 1] ? out[out.length - 1] + ' ' + w : w; if (c.measureText(t).width > max && out[out.length - 1]) out.push(w); else out[out.length - 1] = t; } return out; }
