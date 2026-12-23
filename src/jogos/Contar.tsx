import { useEffect, useState } from "react";
import { FRUTAS } from "../arte/bichos";
import { falar, sons } from "../lib/som";
import { embaralha, espera, sorteia } from "../lib/util";
import { Barra, Festa, Niveis, Svg, useVivo } from "../pecas";

const MAX = [5, 10];
const nova = (nivel: number, antes = 0) => {
  let n; do n = 1 + Math.floor(Math.random() * MAX[nivel]); while (n === antes);
  const perto = embaralha([n - 2, n - 1, n + 1, n + 2].filter((x) => x > 0 && x <= MAX[nivel])).slice(0, 2);
  return { n, fruta: sorteia(FRUTAS), opcoes: [n, ...perto].sort((a, b) => a - b) };
};
export function Contar() {
  const vivo = useVivo(), [nivel, setNivel] = useState(0), [r, setR] = useState(() => nova(0)), [contadas, setContadas] = useState<number[]>([]), [erradas, setErradas] = useState<number[]>([]), [ganhou, setGanhou] = useState(false);
  useEffect(() => { const t = setTimeout(() => falar(`Quantas ${r.fruta.plural}?`), 300); return () => clearTimeout(t); }, [r]);
  const trocar = (k: number, antes?: number) => { setR(nova(k, antes)); setContadas([]); setErradas([]); setGanhou(false); };
  const feminino = (n: number) => (n === 1 ? "uma" : n === 2 ? "duas" : String(n));
  const responder = async (n: number) => {
    if (ganhou || erradas.includes(n)) return;
    if (n !== r.n) { sons.quase(); falar("Conte de novo"); setContadas([]); return setErradas([...erradas, n]); }
    setGanhou(true); sons.acerto(); falar(`Isso! ${feminino(n)} ${n === 1 ? r.fruta.nome : r.fruta.plural}!`); const atual = r; await espera(2300);
    if (vivo.current) setR((x) => { if (x !== atual) return x; setContadas([]); setErradas([]); setGanhou(false); return nova(nivel, n); });
  };
  return <main className="tela contar"><Barra titulo="Contar"><Niveis total={2} atual={nivel} mudar={(k) => { setNivel(k); trocar(k); }} /></Barra>{ganhou && <Festa />}
    <div className="frutas" data-total={r.n}>{Array.from({ length: r.n }, (_, i) => { const k = contadas.indexOf(i); return <button key={i} aria-label={r.fruta.nome} className={k >= 0 ? "contada" : ""} onPointerDown={() => { if (k >= 0 || ganhou) return; sons.fruta(); falar(feminino(contadas.length + 1)); setContadas([...contadas, i]); }}><Svg corpo={r.fruta.svg} />{k >= 0 && <b>{k + 1}</b>}</button>; })}</div>
    <div className="respostas">{r.opcoes.map((n) => <button key={n} disabled={erradas.includes(n)} className={ganhou && n === r.n ? "certo" : ""} onClick={() => void responder(n)}>{n}</button>)}</div></main>;
}
