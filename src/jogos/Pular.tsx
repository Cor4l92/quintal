import { useEffect, useRef, useState } from "react";
import { capivara, FRUTAS, imagem, svg } from "../arte/bichos";
import { falar, sons } from "../lib/som";
import { Barra, useQuadros } from "../pecas";

const OBST = [
  { nome: "tronco", w: 74, h: 44, svg: `<rect x="2" y="6" width="96" height="50" rx="24" fill="#7a4a2b"/><ellipse cx="80" cy="31" rx="16" ry="23" fill="#e2b98a"/><ellipse cx="80" cy="31" rx="8" ry="12" fill="none" stroke="#b98350" stroke-width="3"/><path d="M14 22h36M20 38h28" stroke="#5c3519" stroke-width="4" stroke-linecap="round"/>`, vb: "0 0 100 60" },
  { nome: "pedra", w: 62, h: 46, svg: `<path d="M4 60q0-40 34-48q42-8 56 48z" fill="#7f8aa0"/><path d="M26 28q8-10 20-10" stroke="#b9c1d1" stroke-width="6" stroke-linecap="round" fill="none"/>`, vb: "0 0 100 60" },
  { nome: "moita", w: 78, h: 46, svg: `<path d="M4 60q-6-24 16-26Q26 6 50 12q24-8 30 20q22 2 16 28z" fill="#1f6b46"/><circle cx="32" cy="38" r="5" fill="#ff6b5e"/><circle cx="62" cy="30" r="5" fill="#ff6b5e"/><circle cx="74" cy="48" r="5" fill="#ff6b5e"/>`, vb: "0 0 100 60" },
];
interface Coisa { x: number; y: number; w: number; h: number; tipo: "obst" | "fruta"; k: number; bateu?: boolean }
export function Pular() {
  const tela = useRef<HTMLCanvasElement>(null), arte = useRef<{ capi: HTMLImageElement[]; frutas: HTMLImageElement[]; obst: HTMLImageElement[] } | null>(null);
  const j = useRef({ y: 0, vy: 0, saltos: 0, vel: 0, dist: 0, prox: 420, coisas: [] as Coisa[], tonto: 0, pontos: 0, t: 0, brilho: [] as { x: number; y: number; t: number; c: string }[] });
  const [pontos, setPontos] = useState(0), [comecou, setComecou] = useState(false), rodando = useRef(false);
  useEffect(() => {
    const capi = [0, 1, 2].map((p) => imagem(svg(capivara(p), "0 0 140 100", 560, 400))), fr = FRUTAS.map((f) => imagem(svg(f.svg))), ob = OBST.map((o) => imagem(svg(o.svg, o.vb, 300, 180)));
    void Promise.all([Promise.all(capi), Promise.all(fr), Promise.all(ob)]).then(([a, b, c]) => { arte.current = { capi: a, frutas: b, obst: c }; });
    const c = tela.current!, medir = () => { const d = Math.min(3, devicePixelRatio || 1); c.width = c.clientWidth * d; c.height = c.clientHeight * d; };
    medir(); const o = new ResizeObserver(medir); o.observe(c); return () => o.disconnect();
  }, []);
  const pular = () => {
    const s = j.current; if (!rodando.current) { rodando.current = true; setComecou(true); falar("Pula, capivara!"); }
    if (s.saltos < 2) { s.vy = s.saltos ? 560 : 680; s.saltos++; sons.pulo(); }
  };
  useQuadros((dt) => {
    const c = tela.current, a = arte.current; if (!c || !a || !c.width) return;
    const x = c.getContext("2d")!, s = j.current, d = c.width / c.clientWidth, W = c.clientWidth, H = c.clientHeight, chao = H * 0.760, e = Math.min(1.350, Math.max(0.850, Math.min(W, H) / 400));
    s.t += dt;
    if (rodando.current) {
      s.tonto = Math.max(0, s.tonto - dt); s.vel += ((s.tonto > 0 ? 90 : 190 + Math.min(110, s.pontos * 3)) * e - s.vel) * Math.min(1, dt * 4);
      s.dist += s.vel * dt; s.prox -= s.vel * dt;
      if (s.y > 0 || s.vy > 0) { s.y += s.vy * dt; s.vy -= 1500 * dt; if (s.y <= 0) { s.y = 0; s.vy = 0; s.saltos = 0; } }
      if (s.prox <= 0) {
        if (Math.random() < 0.550) { const k = Math.floor(Math.random() * 3), o = OBST[k]; s.coisas.push({ x: W + 40, y: 0, w: o.w * e, h: o.h * e, tipo: "obst", k }); s.coisas.push({ x: W + 40 + (o.w * e) / 2 - 19 * e, y: 135 * e, w: 38 * e, h: 38 * e, tipo: "fruta", k: Math.floor(Math.random() * 4) }); }
        else { const alto = Math.random() < 0.4 ? 90 : 18; for (let i = 0; i < 3; i++) s.coisas.push({ x: W + 40 + i * 56 * e, y: (alto + (i === 1 ? 14 : 0)) * e, w: 38 * e, h: 38 * e, tipo: "fruta", k: Math.floor(s.dist / 700) % 4 }); }
        s.prox = (360 + Math.random() * 220) * e;
      }
    }
    const cw = 130 * e, ch = 93 * e, cx = Math.min(W * 0.160, 120), cy = s.y * e;
    for (const o of s.coisas) {
      if (rodando.current) o.x -= s.vel * dt;
      const folga = o.tipo === "obst" ? 26 * e : -4 * e, toca = !o.bateu && o.x + folga * 0.6 < cx + cw - 22 * e && o.x + o.w - folga * 0.6 > cx + 22 * e && cy < o.y + o.h - (o.tipo === "obst" ? 12 * e : 0) && cy + ch > o.y;
      if (!toca) continue; o.bateu = true;
      if (o.tipo === "obst") { s.tonto = 0.7; sons.tropeco(); }
      else { s.pontos++; setPontos(s.pontos); s.brilho.push({ x: o.x + o.w / 2, y: chao - o.y - o.h / 2, t: 0, c: "#ffc53d" }); if (s.pontos % 10 === 0) { sons.festa(); falar(`${s.pontos} frutas!`); } else sons.fruta(); }
    }
    s.coisas = s.coisas.filter((o) => o.x > -140 && !(o.tipo === "fruta" && o.bateu));
    x.setTransform(d, 0, 0, d, 0, 0);
    const ceu = x.createLinearGradient(0, 0, 0, chao); ceu.addColorStop(0, "#7cc9ee"); ceu.addColorStop(1, "#d8f1fa"); x.fillStyle = ceu; x.fillRect(0, 0, W, H);
    x.fillStyle = "#ffc53d"; x.beginPath(); x.arc(W * 0.8, H * 0.160, 34 * e, 0, 7); x.fill();
    x.fillStyle = "#fff"; for (let i = 0; i < 4; i++) { const px = W + 80 - ((s.dist * 0.120 + s.t * 6 + i * 230) % (W + 260 > 920 ? W + 260 : 920)), py = H * (0.120 + (i % 3) * 0.110); x.beginPath(); x.ellipse(px, py, 34, 15, 0, 0, 7); x.ellipse(px + 24, py - 11, 22, 17, 0, 0, 7); x.ellipse(px + 48, py, 28, 13, 0, 0, 7); x.fill(); }
    const morro = (f: number, cor: string, base: number, alt: number, larg: number) => { x.fillStyle = cor; x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= W + 12; i += 12) x.lineTo(i, base - Math.sin((i + s.dist * f) / larg) * alt - Math.sin((i + s.dist * f) / (larg * 2.300)) * alt); x.lineTo(W, H); x.fill(); };
    morro(0.150, "#a9dd8c", chao - 50 * e, 26 * e, 130); morro(0.4, "#7cc65a", chao - 18 * e, 14 * e, 90);
    x.fillStyle = "#4c9f4a"; x.fillRect(0, chao - 6, W, H); x.fillStyle = "#b5794a"; x.fillRect(0, chao + 22 * e, W, H);
    x.fillStyle = "#965f36"; for (let i = 0; i < W / 60 + 2; i++) { const px = i * 74 - (s.dist % 74); x.beginPath(); x.ellipse(px, chao + (44 + (i % 2) * 0) * e, 9, 5, 0, 0, 7); x.fill(); }
    for (const o of s.coisas) { const im = o.tipo === "obst" ? a.obst[o.k] : a.frutas[o.k], sobe = o.tipo === "fruta" ? Math.sin(s.t * 4 + o.x / 60) * 4 : 0; x.save(); if (o.tipo === "obst" && o.bateu) { x.translate(o.x + o.w / 2, chao); x.rotate(0.120); x.translate(-o.x - o.w / 2, -chao); } x.drawImage(im, o.x, chao - o.y - o.h + sobe + (o.tipo === "obst" ? 4 : 0), o.w, o.h); x.restore(); }
    const q = !rodando.current || cy > 0 ? 0 : 1 + (Math.floor(s.dist / 34) % 2), bal = rodando.current && !cy ? Math.abs(Math.sin(s.dist / 34)) * 4 : 0;
    x.fillStyle = "rgba(20,50,30,.22)"; x.beginPath(); x.ellipse(cx + cw / 2, chao + 5, cw * 0.4 * Math.max(0.4, 1 - cy / 300), 6, 0, 0, 7); x.fill();
    x.save(); x.translate(cx + cw / 2, chao + 5 - cy - bal - ch / 2); x.rotate(s.tonto > 0 ? Math.sin(s.t * 26) * 0.120 : cy > 0 ? -s.vy / 4200 : 0); x.drawImage(a.capi[q], -cw / 2, -ch / 2, cw, ch); x.restore();
    if (s.tonto > 0) { x.fillStyle = "#ffc53d"; for (let i = 0; i < 3; i++) { const g = s.t * 6 + i * 2.100; x.beginPath(); x.arc(cx + cw * 0.740 + Math.cos(g) * 24, chao - cy - ch - 4 + Math.sin(g) * 7, 5, 0, 7); x.fill(); } }
    for (const b of s.brilho) { b.t += dt; x.strokeStyle = b.c; x.globalAlpha = Math.max(0, 1 - b.t * 2.500); x.lineWidth = 4; for (let i = 0; i < 6; i++) { const g = (i * Math.PI) / 3, r = 16 + b.t * 70; x.beginPath(); x.moveTo(b.x + Math.cos(g) * r, b.y + Math.sin(g) * r); x.lineTo(b.x + Math.cos(g) * (r + 9), b.y + Math.sin(g) * (r + 9)); x.stroke(); } x.globalAlpha = 1; }
    s.brilho = s.brilho.filter((b) => b.t < 0.4);
  });
  return <main className="tela pular"><Barra titulo="Pula, Capivara!"><span className="placar" aria-label={`${pontos} frutas`}>{pontos}</span></Barra>
    <div className="pista" role="button" tabIndex={0} aria-label="Toque para pular" onPointerDown={(e) => { e.preventDefault(); pular(); }} onKeyDown={(e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); pular(); } }}><canvas ref={tela} />{!comecou && <span className="chamada">Toque para pular</span>}</div></main>;
}
