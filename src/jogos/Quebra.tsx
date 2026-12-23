import { useEffect, useRef, useState } from "react";
import { uri } from "../arte/bichos";
import { CENAS } from "../arte/cenas";
import { listarArtes } from "../lib/artes";
import { falar, sons } from "../lib/som";
import { embaralha } from "../lib/util";
import { Barra, Festa, Icone, Niveis } from "../pecas";

const LADO = [2, 3, 4];
const misturar = (n: number) => { const l = Array.from({ length: n * n }, (_, i) => i); let r; do r = embaralha(l); while (r.some((x, i) => x === i)); return r; };
export function Quebra() {
  const [foto, setFoto] = useState<string | null>(null), [minhas, setMinhas] = useState<string[]>([]);
  useEffect(() => { let u: string[] = [], vale = true; void listarArtes().then((l) => { if (vale) { u = l.filter((a) => a.largura === a.altura).slice(0, 6).map((a) => URL.createObjectURL(a.pronta)); setMinhas(u); } }).catch(() => {}); return () => { vale = false; u.forEach((x) => URL.revokeObjectURL(x)); }; }, []);
  if (foto) return <Tabuleiro foto={foto} voltar={() => setFoto(null)} />;
  return <main className="tela escolher quebra"><Barra titulo="Quebra-cabeça" /><div className="rolagem"><div className="desenhos">{CENAS.map((c) => <button key={c.id} className="folha" aria-label={c.nome} onClick={() => { sons.toque(); setFoto(uri(c.svg)); }}><img src={uri(c.svg)} alt="" draggable={false} /></button>)}</div>
    {minhas.length > 0 && <><h2>Com os meus desenhos</h2><div className="desenhos">{minhas.map((u, i) => <button key={u} className="folha" aria-label={`Meu desenho ${i + 1}`} onClick={() => { sons.toque(); setFoto(u); }}><img src={u} alt="" draggable={false} /></button>)}</div></>}</div></main>;
}
function Tabuleiro({ foto, voltar }: { foto: string; voltar: () => void }) {
  const [nivel, setNivel] = useState(0), n = LADO[nivel], [p, setP] = useState(() => misturar(2)), [arrasta, setArrasta] = useState<{ i: number; dx: number; dy: number } | null>(null), ini = useRef({ x: 0, y: 0, id: -1 }), mesa = useRef<HTMLDivElement>(null);
  const fim = p.every((x, i) => x === i), novo = (k: number) => { setNivel(k); setP(misturar(LADO[k])); setArrasta(null); };
  const solta = (e: React.PointerEvent) => {
    if (!arrasta || e.pointerId !== ini.current.id) return;
    const r = mesa.current!.getBoundingClientRect(), x = Math.floor(((e.clientX - r.left) / r.width) * n), y = Math.floor(((e.clientY - r.top) / r.height) * n), j = y * n + x, i = arrasta.i;
    setArrasta(null); if (x < 0 || y < 0 || x >= n || y >= n || j === i || p[j] === j) return;
    const v = [...p]; [v[i], v[j]] = [v[j], v[i]]; setP(v);
    if (v.every((a, k) => a === k)) { sons.festa(); falar("Muito bem! Você montou!"); } else if (v[j] === j || v[i] === i) sons.acerto(); else sons.toque();
  };
  return <main className="tela montar"><Barra titulo="Montar" voltar={voltar}><Niveis total={3} atual={nivel} mudar={novo} /></Barra>{fim && <Festa />}
    <div className="centro"><div className={"tabuleiro" + (fim ? " montado" : "")} ref={mesa}>{p.map((peca, i) => { const a = arrasta?.i === i, preso = peca === i; return <div key={peca} role="img" aria-label={`Peça ${peca + 1}`} data-peca={peca} className={"peca" + (a ? " no-dedo" : "") + (preso ? " presa" : "")}
      style={{ width: `${100 / n}%`, height: `${100 / n}%`, left: `${((i % n) * 100) / n}%`, top: `${(Math.floor(i / n) * 100) / n}%`, backgroundImage: `url("${foto}")`, backgroundSize: `${n * 100}% ${n * 100}%`, backgroundPosition: `${((peca % n) * 100) / (n - 1)}% ${(Math.floor(peca / n) * 100) / (n - 1)}%`, transform: a ? `translate(${arrasta.dx}px, ${arrasta.dy}px) scale(1.06)` : undefined }}
      onPointerDown={(e) => { if (preso || arrasta) return; e.currentTarget.setPointerCapture(e.pointerId); ini.current = { x: e.clientX, y: e.clientY, id: e.pointerId }; sons.toque(); setArrasta({ i, dx: 0, dy: 0 }); }}
      onPointerMove={(e) => { if (a && e.pointerId === ini.current.id) setArrasta({ i, dx: e.clientX - ini.current.x, dy: e.clientY - ini.current.y }); }} onPointerUp={solta} onPointerCancel={() => setArrasta(null)} />; })}</div>
      {fim ? <button className="principal denovo" onClick={() => novo(nivel)}><Icone n="denovo" />De novo</button> : <img className="modelo" src={foto} alt="Como deve ficar" draggable={false} />}</div></main>;
}
