import { useCallback, useEffect, useRef, useState } from "react";
import { DESENHOS, svgDesenho } from "../arte/desenhos";
import { imagem, uri } from "../arte/bichos";
import { apagarArte, guardarArte, listarArtes, type Arte } from "../lib/artes";
import { sons } from "../lib/som";
import { Barra, Icone, useRumo } from "../pecas";

const CORES = ["#f0413a", "#ff8a2b", "#ffd21f", "#8ad13f", "#2f9e4f", "#4cc3e8", "#2f6fd0", "#8f5fd6", "#f47fb4", "#7a4a2b", "#f2c49b", "#ffffff", "#9aa3b2", "#23304a", "arco"];
type Ferramenta = "balde" | "pincel" | "carimbo" | "borracha";
const FERRAMENTAS: { id: Ferramenta; nome: string; arte: string }[] = [
  { id: "balde", nome: "Balde de tinta", arte: `<path d="M10 24l22-14 16 26-22 13q-6 2-9-3l-9-15q-2-5 2-7z" fill="#9aa3b2"/><path d="M8 28l36 2 4 6-22 13q-6 2-9-3z" fill="currentColor"/><path d="M50 36q8 11 0 15q-8-4 0-15z" fill="currentColor"/>` },
  { id: "pincel", nome: "Pincel", arte: `<path d="M50 6q6 4 2 10L32 40l-9-7L42 9q4-5 8-3z" fill="#c98b4e"/><path d="M23 33l9 7q0 14-24 12 8-4 7-11 1-7 8-8z" fill="currentColor"/>` },
  { id: "carimbo", nome: "Carimbo", arte: `<path d="M29 5l7 15 16 2-12 11 3 17-14-8-14 8 3-17L6 22l16-2z" fill="currentColor"/>` },
  { id: "borracha", nome: "Borracha", arte: `<path d="M8 36l22-24q4-4 8 0l12 11q4 4 0 8L34 48H18L8 40q-2-2 0-4z" fill="#f58fb0"/><path d="M8 36l10-11 21 18-5 5H18L8 40q-2-2 0-4z" fill="#fff"/>` },
];
const CARIMBOS = [
  "M50 6l13 28 31 4-23 21 6 31-27-15-27 15 6-31L6 38l31-4z",
  "M50 90C10 62 4 40 12 24s30-16 38 4c8-20 30-20 38-4s2 38-38 66z",
  "M50 50q-26-36 0-44q26 8 0 44q36-26 44 0q-8 26-44 0q26 36 0 44q-26-8 0-44q-36 26-44 0q8-26 44 0z",
];
const L = 900;
interface Papel { largura: number; altura: number; areas: Int32Array | null; linha: HTMLCanvasElement | null }

/** Separa o desenho em áreas fechadas. Os pixels da linha herdam a área vizinha para a tinta entrar por baixo do traço. */
function separarAreas(px: Uint8ClampedArray, w: number, h: number) {
  const n = w * h, a = new Int32Array(n), pilha = new Int32Array(n);
  const claro = (i: number) => px[i * 4] > 150;
  let id = 0;
  for (let s = 0; s < n; s++) {
    if (a[s] || !claro(s)) continue;
    id++; let topo = 0; pilha[topo++] = s; a[s] = id;
    while (topo) {
      const i = pilha[--topo], x = i % w;
      if (x > 0 && !a[i - 1] && claro(i - 1)) { a[i - 1] = id; pilha[topo++] = i - 1; }
      if (x < w - 1 && !a[i + 1] && claro(i + 1)) { a[i + 1] = id; pilha[topo++] = i + 1; }
      if (i >= w && !a[i - w] && claro(i - w)) { a[i - w] = id; pilha[topo++] = i - w; }
      if (i < n - w && !a[i + w] && claro(i + w)) { a[i + w] = id; pilha[topo++] = i + w; }
    }
  }
  let borda: number[] = [];
  for (let i = 0; i < n; i++) if (a[i]) borda.push(i);
  for (let volta = 0; volta < 9; volta++) {
    const nova: number[] = [];
    for (const i of borda) { const x = i % w; for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) if (j >= 0 && j < n && !a[j]) { a[j] = a[i]; nova.push(j); } }
    borda = nova;
  }
  return a;
}
const tela = (w: number, h: number) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
const blob = (c: HTMLCanvasElement) => new Promise<Blob>((ok, erro) => c.toBlob((b) => (b ? ok(b) : erro(new Error("sem imagem"))), "image/png"));

async function prepararPapel(desenho: string, altura: number): Promise<Papel> {
  const d = DESENHOS.find((x) => x.id === desenho);
  if (!d) return { largura: L, altura, areas: null, linha: null };
  const linha = tela(L, L), c = linha.getContext("2d", { willReadFrequently: true })!;
  c.fillStyle = "#fff"; c.fillRect(0, 0, L, L); c.drawImage(await imagem(svgDesenho(d, L)), 0, 0, L, L);
  const im = c.getImageData(0, 0, L, L), areas = separarAreas(im.data, L, L);
  for (let i = 0; i < im.data.length; i += 4) { const alfa = 255 - im.data[i]; im.data[i] = 35; im.data[i + 1] = 48; im.data[i + 2] = 74; im.data[i + 3] = Math.min(255, alfa * 1.160); }
  c.putImageData(im, 0, 0);
  return { largura: L, altura: L, areas, linha };
}

function Mesa({ desenho, arte, voltar, titulo }: { desenho: string; arte?: Arte; voltar: () => void; titulo: string }) {
  const { pedirSenha } = useRumo();
  const tinta = useRef<HTMLCanvasElement>(null), contorno = useRef<HTMLCanvasElement>(null), espaco = useRef<HTMLDivElement>(null);
  const papel = useRef<Papel | null>(null), passos = useRef<HTMLCanvasElement[]>([]), dedos = useRef(new Map<number, { x: number; y: number; area: number }>());
  const mascaras = useRef(new Map<number, HTMLCanvasElement>()), rascunho = useRef<HTMLCanvasElement | null>(null), matiz = useRef(0), sujo = useRef(false), numero = useRef(arte?.id ?? crypto.randomUUID()), relogio = useRef(0);
  const [cor, setCor] = useState(CORES[0]), [ferr, setFerr] = useState<Ferramenta>(desenho === "folha" ? "pincel" : "balde"), [grosso, setGrosso] = useState(1), [selo, setSelo] = useState(0);
  const [pronto, setPronto] = useState(false), [tam, setTam] = useState({ w: 0, h: 0 }), [podeVoltar, setPodeVoltar] = useState(false), [aviso, setAviso] = useState("");

  const juntar = useCallback(() => {
    const p = papel.current!, c = tela(p.largura, p.altura), x = c.getContext("2d")!;
    x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(tinta.current!, 0, 0); if (p.linha) x.drawImage(p.linha, 0, 0);
    return c;
  }, []);
  const guardar = useCallback(async () => {
    clearTimeout(relogio.current);
    if (!sujo.current || !papel.current || !tinta.current) return;
    sujo.current = false;
    try {
      const p = papel.current, copia = tela(p.largura, p.altura); copia.getContext("2d")!.drawImage(tinta.current, 0, 0);
      const final = juntar();
      await guardarArte({ id: numero.current, desenho, tinta: await blob(copia), pronta: await blob(final), largura: p.largura, altura: p.altura, em: Date.now() });
    } catch { sujo.current = true; setAviso("Não consegui guardar este desenho no aparelho."); }
  }, [desenho, juntar]);

  useEffect(() => {
    let vale = true;
    const caixa = espaco.current!.getBoundingClientRect();
    const alt = arte?.altura ?? Math.round(L * Math.min(1.5, Math.max(0.6, caixa.height / Math.max(1, caixa.width))));
    void prepararPapel(desenho, alt).then(async (p) => {
      const foto = arte ? await createImageBitmap(arte.tinta) : null;
      if (!vale || !tinta.current || !contorno.current) return;
      papel.current = p;
      for (const c of [tinta.current, contorno.current]) { c.width = p.largura; c.height = p.altura; }
      if (foto) tinta.current.getContext("2d")!.drawImage(foto, 0, 0);
      if (p.linha) contorno.current.getContext("2d")!.drawImage(p.linha, 0, 0);
      rascunho.current = tela(p.largura, p.altura); setPronto(true);
    }).catch(() => vale && setAviso("Este desenho não abriu. Volte e tente de novo."));
    return () => { vale = false; };
  }, [arte, desenho]);
  useEffect(() => {
    const e = espaco.current!;
    const medir = () => { const p = papel.current; if (!p) return; const r = e.getBoundingClientRect(), k = Math.min(r.width / p.largura, r.height / p.altura); setTam({ w: Math.floor(p.largura * k), h: Math.floor(p.altura * k) }); };
    medir(); const o = new ResizeObserver(medir); o.observe(e); return () => o.disconnect();
  }, [pronto]);
  useEffect(() => { const s = () => { if (document.hidden) void guardar(); }; document.addEventListener("visibilitychange", s); return () => { document.removeEventListener("visibilitychange", s); }; }, [guardar]);

  const lembrar = () => {
    const c = tela(tinta.current!.width, tinta.current!.height); c.getContext("2d")!.drawImage(tinta.current!, 0, 0);
    passos.current.push(c); if (passos.current.length > 8) passos.current.shift(); setPodeVoltar(true);
    sujo.current = true; clearTimeout(relogio.current); relogio.current = window.setTimeout(() => { if (!dedos.current.size) void guardar(); }, 2500);
  };
  const mascara = (area: number) => {
    let m = mascaras.current.get(area); if (m) return m;
    const p = papel.current!; m = tela(p.largura, p.altura); const x = m.getContext("2d")!, im = x.createImageData(p.largura, p.altura), a = p.areas!;
    const v = new Uint32Array(im.data.buffer); for (let i = 0; i < a.length; i++) if (a[i] === area) v[i] = 0xffffffff;
    x.putImageData(im, 0, 0);
    if (mascaras.current.size > 5) mascaras.current.delete(mascaras.current.keys().next().value!);
    mascaras.current.set(area, m); return m;
  };
  const arco = (x: CanvasRenderingContext2D, w: number, h: number) => { const g = x.createLinearGradient(0, 0, w * 0.4, h); ["#f0413a", "#ff8a2b", "#ffd21f", "#4fb84f", "#2f8fd8", "#8f5fd6"].forEach((c, i) => g.addColorStop(i / 5, c)); return g; };
  const corAgora = () => { if (cor !== "arco") return cor; matiz.current = (matiz.current + 5) % 360; return `hsl(${matiz.current} 90% 58%)`; };
  /** Desenha no rascunho, recorta pela área e só então passa para o papel. */
  const aplicar = (area: number, x0: number, y0: number, x1: number, y1: number, f: (x: CanvasRenderingContext2D) => void, apaga = false) => {
    const r = rascunho.current!, x = r.getContext("2d")!, t = tinta.current!.getContext("2d")!;
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); const w = Math.min(r.width, Math.ceil(x1)) - x0, h = Math.min(r.height, Math.ceil(y1)) - y0; if (w <= 0 || h <= 0) return;
    x.save(); x.beginPath(); x.rect(x0, y0, w, h); x.clip(); x.clearRect(x0, y0, w, h); f(x);
    if (area && papel.current!.areas) { x.globalCompositeOperation = "destination-in"; x.drawImage(mascara(area), 0, 0); }
    x.restore(); t.save(); if (apaga) t.globalCompositeOperation = "destination-out"; t.drawImage(r, x0, y0, w, h, x0, y0, w, h); t.restore();
  };
  const raio = () => [14, 30, 58][grosso] * (ferr === "borracha" ? 1.300 : 1);
  const traco = (a: { x: number; y: number; area: number }, x1: number, y1: number) => {
    const g = raio(), m = g / 2 + 2;
    aplicar(a.area, Math.min(a.x, x1) - m, Math.min(a.y, y1) - m, Math.max(a.x, x1) + m, Math.max(a.y, y1) + m, (x) => {
      x.lineCap = "round"; x.lineWidth = g; x.strokeStyle = ferr === "borracha" ? "#000" : corAgora(); x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(x1 + 0.01, y1); x.stroke(); }, ferr === "borracha");
  };
  const ponto = (e: { clientX: number; clientY: number }) => { const c = contorno.current!, r = c.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * c.width, y: ((e.clientY - r.top) / r.height) * c.height }; };
  const areaEm = (x: number, y: number) => { const p = papel.current!; return p.areas ? p.areas[Math.min(p.altura - 1, Math.max(0, Math.floor(y))) * p.largura + Math.min(p.largura - 1, Math.max(0, Math.floor(x)))] : 0; };
  const desce = (e: React.PointerEvent) => {
    if (!pronto) return; e.preventDefault(); const { x, y } = ponto(e), area = areaEm(x, y), p = papel.current!;
    if (!dedos.current.size) lembrar();
    if (ferr === "balde") { if (p.areas && !area) return; sons.tinta(); aplicar(area, 0, 0, p.largura, p.altura, (c) => { c.fillStyle = cor === "arco" ? arco(c, p.largura, p.altura) : cor; c.fillRect(0, 0, p.largura, p.altura); }); return; }
    if (ferr === "carimbo") { const t = [70, 120, 190][grosso]; sons.estouro(); aplicar(0, x - t, y - t, x + t, y + t, (c) => { c.translate(x, y); c.rotate(Math.random() * 0.6 - 0.3); c.scale(t / 100, t / 100); c.translate(-50, -50); c.fillStyle = corAgora(); c.fill(new Path2D(CARIMBOS[selo])); }); return; }
    try { (e.target as Element).setPointerCapture(e.pointerId); } catch { /* dedo já saiu */ }
    const d = { x, y, area }; dedos.current.set(e.pointerId, d); traco(d, x, y);
  };
  const move = (e: React.PointerEvent) => {
    const d = dedos.current.get(e.pointerId); if (!d) return;
    const lista = e.nativeEvent.getCoalescedEvents?.() ?? []; for (const v of lista.length ? lista : [e]) { const { x, y } = ponto(v); traco(d, x, y); d.x = x; d.y = y; }
  };
  const sobe = (e: React.PointerEvent) => { dedos.current.delete(e.pointerId); };
  const desfazer = () => { const c = passos.current.pop(); if (!c) return; sons.toque(); const x = tinta.current!.getContext("2d")!; x.clearRect(0, 0, c.width, c.height); x.drawImage(c, 0, 0); sujo.current = true; setPodeVoltar(passos.current.length > 0); };
  const limpar = () => { lembrar(); sons.estouro(); const c = tinta.current!; c.getContext("2d")!.clearRect(0, 0, c.width, c.height); };
  const enviar = () => {
    const c = juntar();
    pedirSenha(() => { void (async () => {
      const f = new File([await blob(c)], "desenho.png", { type: "image/png" });
      try { if (navigator.canShare?.({ files: [f] })) return await navigator.share({ files: [f] }); } catch (e) { if ((e as Error).name === "AbortError") return; }
      const a = document.createElement("a"); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    })(); });
  };
  return (
    <main className="tela mesa">
      <Barra titulo={titulo} voltar={() => { void guardar().then(voltar); }}><button className="redondo" aria-label="Enviar ou salvar em Fotos" disabled={!pronto} onClick={enviar}><Icone n="enviar" /></button></Barra>
      <div className="espaco" ref={espaco}><div className="papel" style={{ width: tam.w, height: tam.h }}>
        <canvas ref={tinta} /><canvas ref={contorno} data-papel onPointerDown={desce} onPointerMove={move} onPointerUp={sobe} onPointerCancel={sobe} /></div>{aviso && <p className="aviso-mesa" role="status">{aviso}</p>}</div>
      <div className="estojo">
        <div className="ferramentas">
          {FERRAMENTAS.map((f) => <button key={f.id} aria-label={f.nome} aria-pressed={ferr === f.id} style={{ color: cor === "arco" ? "#8f5fd6" : cor === "#ffffff" ? "#d5dbe6" : cor }} onClick={() => { sons.toque(); if (f.id === "carimbo" && ferr === "carimbo") setSelo((selo + 1) % CARIMBOS.length); setFerr(f.id); }}>
            <svg viewBox="0 0 58 58" aria-hidden dangerouslySetInnerHTML={{ __html: f.id === "carimbo" ? `<path transform="translate(4 4) scale(.5)" d="${CARIMBOS[selo]}" fill="currentColor"/>` : f.arte }} /></button>)}
          <button aria-label={`Tamanho ${grosso + 1} de 3`} disabled={ferr === "balde"} onClick={() => { sons.toque(); setGrosso((grosso + 1) % 3); }}><i className="bola" style={{ width: [10, 20, 32][grosso], height: [10, 20, 32][grosso] }} /></button>
          <button aria-label="Desfazer" disabled={!podeVoltar} onClick={desfazer}><Icone n="desfazer" /></button>
          <button aria-label="Limpar tudo" onClick={limpar}><Icone n="lixo" /></button>
        </div>
        <div className="tintas" role="group" aria-label="Cores">{CORES.map((c) => <button key={c} aria-label={c === "arco" ? "Arco-íris" : `Cor ${c}`} aria-pressed={cor === c} className={c === "arco" ? "arco" : ""} style={c === "arco" ? undefined : { background: c }} onClick={() => { sons.toque(); setCor(c); if (ferr === "borracha") setFerr(desenho === "folha" ? "pincel" : "balde"); }} />)}</div>
      </div>
    </main>
  );
}

export function Colorir({ folha }: { folha?: boolean }) {
  const { pedirSenha } = useRumo();
  const [aberto, setAberto] = useState<{ desenho: string; arte?: Arte } | null>(folha ? { desenho: "folha" } : null), [artes, setArtes] = useState<{ a: Arte; url: string }[]>([]);
  useEffect(() => {
    if (aberto) return; let urls: string[] = [], vale = true;
    void listarArtes().then((l) => { if (!vale) return; const v = l.filter((a) => (a.desenho === "folha") === !!folha).map((a) => ({ a, url: URL.createObjectURL(a.pronta) })); urls = v.map((x) => x.url); setArtes(v); }).catch(() => {});
    return () => { vale = false; urls.forEach((u) => URL.revokeObjectURL(u)); };
  }, [aberto, folha]);
  if (aberto) return <Mesa key={aberto.arte?.id ?? aberto.desenho} {...aberto} titulo={DESENHOS.find((d) => d.id === aberto.desenho)?.nome ?? "Folha branca"} voltar={() => setAberto(null)} />;
  const abrir = (desenho: string, arte?: Arte) => { sons.toque(); setAberto({ desenho, arte }); };
  return (
    <main className="tela escolher"><Barra titulo={folha ? "Folha branca" : "Colorir"} />
      <div className="rolagem">
        <div className="desenhos">{folha ? <button className="folha nova" onClick={() => abrir("folha")}><Icone n="mais" /><span>Folha nova</span></button>
          : DESENHOS.map((d) => <button key={d.id} className="folha" aria-label={d.nome} onClick={() => abrir(d.id)}><img src={uri(svgDesenho(d))} alt="" draggable={false} /></button>)}</div>
        {artes.length > 0 && <><h2>Meus desenhos</h2><div className="desenhos">{artes.map(({ a, url }, i) => <div className="guardada" key={a.id}>
          <button className="folha" aria-label={`Abrir desenho guardado ${i + 1}`} onClick={() => abrir(a.desenho, a)}><img src={url} alt="" draggable={false} /></button>
          <button className="redondo mini" aria-label={`Apagar desenho guardado ${i + 1}`} onClick={() => pedirSenha(() => { void apagarArte(a.id).then(() => setArtes((l) => l.filter((x) => x.a.id !== a.id))); })}><Icone n="lixo" /></button></div>)}</div></>}
      </div></main>
  );
}
