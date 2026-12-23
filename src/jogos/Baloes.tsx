import { useEffect, useRef, useState } from "react";
import { BICHOS } from "../arte/bichos";
import { falar, somDoBicho, sons } from "../lib/som";
import { sorteia } from "../lib/util";
import { Barra, Cara, useQuadros } from "../pecas";

const CORES = [["#f0413a", "vermelho"], ["#ffc21f", "amarelo"], ["#2f7fe0", "azul"], ["#3cae5a", "verde"], ["#f47fb4", "rosa"], ["#8f5fd6", "roxo"], ["#ff8a2b", "laranja"]] as const;
interface Balao { n: number; x: number; dur: number; cor: (typeof CORES)[number]; tam: number; bicho?: string; furou?: boolean }
export function Baloes() {
  const [l, setL] = useState<Balao[]>([]), [total, setTotal] = useState(0), prox = useRef(0.2), n = useRef(0), tempos = useRef<number[]>([]);
  useEffect(() => { const t = tempos.current; return () => t.forEach(clearTimeout); }, []);
  useQuadros((dt) => {
    prox.current -= dt; if (prox.current > 0) return; prox.current = 0.55 + Math.random() * 0.5;
    setL((v) => v.length > 14 ? v : [...v, { n: ++n.current, x: 2 + Math.random() * 74, dur: 6.500 + Math.random() * 3.500, cor: sorteia(CORES), tam: 0.850 + Math.random() * 0.4, bicho: Math.random() < 0.220 ? sorteia(BICHOS).id : undefined }]);
  });
  const tirar = (k: number) => setL((v) => v.filter((b) => b.n !== k));
  const furar = (b: Balao) => {
    if (b.furou) return; sons.estouro(); setTotal((t) => t + 1); setL((v) => v.map((x) => x.n === b.n ? { ...x, furou: true } : x));
    if (b.bicho) void somDoBicho(b.bicho); else falar(b.cor[1]);
    tempos.current.push(window.setTimeout(() => tirar(b.n), b.bicho ? 1300 : 380));
  };
  return <main className="tela baloes"><Barra titulo="Balões"><span className="placar" aria-label={`${total} balões estourados`}>{total}</span></Barra>
    <div className="ceu">{l.map((b) => <div key={b.n} className={"balao" + (b.furou ? " furou" : "")} style={{ left: `${b.x}%`, animationDuration: `${b.dur}s`, "--t": b.tam } as React.CSSProperties} onAnimationEnd={(e) => { if (e.target === e.currentTarget) tirar(b.n); }}>
      <button aria-label={`Balão ${b.cor[1]}`} onPointerDown={() => furar(b)}>{b.furou ? (b.bicho ? <Cara id={b.bicho} className="surpresa" /> : <svg viewBox="0 0 100 130" aria-hidden><g stroke={b.cor[0]} strokeWidth="9" strokeLinecap="round">{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <path key={a} d="M50 32V14" transform={`rotate(${a} 50 55)`} />)}</g></svg>)
        : <svg viewBox="0 0 100 130" aria-hidden><path d="M50 104q-8 12 2 24" stroke="#23304a" strokeWidth="2.500" fill="none" /><path d="M50 4c28 0 42 22 42 46S70 100 50 100 8 74 8 50 22 4 50 4zM42 106l8-9 8 9z" fill={b.cor[0]} /><path d="M24 40q3-16 15-21" stroke="#fff" strokeWidth="6" strokeLinecap="round" fill="none" opacity=".8" /></svg>}</button></div>)}</div></main>;
}
