import { useRef, useState } from "react";
import { sons } from "../lib/som";
import { Barra } from "../pecas";

const BARRAS = [["#e8413a", 523.250, "dó"], ["#ff8a2b", 587.330, "ré"], ["#ffc61f", 659.260, "mi"], ["#6cc24a", 698.460, "fá"], ["#1fa38a", 783.990, "sol"], ["#3f9be0", 880, "lá"], ["#4c5fd0", 987.770, "si"], ["#9a5fd6", 1046.500, "dó agudo"]] as const;
const MUSICAS = [
  { nome: "Brilha, brilha", notas: [0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0, 4, 4, 3, 3, 2, 2, 1, 4, 4, 3, 3, 2, 2, 1, 0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0] },
  { nome: "Ode à Alegria", notas: [2, 2, 3, 4, 4, 3, 2, 1, 0, 0, 1, 2, 2, 1, 1, 2, 2, 3, 4, 4, 3, 2, 1, 0, 0, 1, 2, 1, 0, 0] },
];
export function Xilofone() {
  const [vibra, setVibra] = useState<Record<number, number>>({}), [m, setM] = useState(-1), [passo, setPasso] = useState(0), dedos = useRef(new Map<number, number>()), passoR = useRef(0);
  const alvo = m >= 0 ? MUSICAS[m].notas[passo] : -1;
  const bater = (i: number) => {
    sons.nota(BARRAS[i][1]); setVibra((v) => ({ ...v, [i]: (v[i] ?? 0) + 1 })); if (m < 0) return;
    const l = MUSICAS[m].notas; if (i !== l[passoR.current]) return;
    passoR.current++; if (passoR.current === l.length) { passoR.current = 0; setM(-1); setTimeout(sons.festa, 500); } setPasso(passoR.current);
  };
  const sob = (e: React.PointerEvent) => { const el = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-barra]"); return el ? Number(el.dataset.barra) : -1; };
  const passar = (e: React.PointerEvent) => { if (!dedos.current.has(e.pointerId)) return; const i = sob(e); if (i !== dedos.current.get(e.pointerId)) { dedos.current.set(e.pointerId, i); if (i >= 0) bater(i); } };
  const solta = (e: React.PointerEvent) => dedos.current.delete(e.pointerId);
  return <main className="tela musica"><Barra titulo="Música" />
    <div className="musicas">{MUSICAS.map((x, i) => <button key={x.nome} className={"pilula" + (m === i ? " ligada" : "")} aria-pressed={m === i} onClick={() => { passoR.current = 0; setPasso(0); setM(m === i ? -1 : i); }}>{x.nome}</button>)}</div>
    <div className="xilofone" onPointerDown={(e) => { try { (e.target as Element).releasePointerCapture(e.pointerId); } catch { /* sem captura */ } dedos.current.set(e.pointerId, -1); passar(e); }} onPointerMove={passar} onPointerUp={solta} onPointerCancel={solta} onPointerLeave={solta}>
      {BARRAS.map(([c, , nome], i) => <button key={nome} data-barra={i} aria-label={nome} className={"barra-som" + (alvo === i ? " alvo-nota" : "")} style={{ height: `${100 - i * 6}%` }} onKeyDown={(e) => { if (e.key === "Enter") bater(i); }}><span key={vibra[i] ?? 0} className={vibra[i] ? "vibra" : ""} style={{ background: c }}><i /><i /></span></button>)}</div></main>;
}
