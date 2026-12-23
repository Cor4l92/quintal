import { useState } from "react";
import { BICHOS, bicho } from "../arte/bichos";
import { falar, sons } from "../lib/som";
import { embaralha, espera } from "../lib/util";
import { Barra, Cara, Festa, Icone, Niveis, useVivo } from "../pecas";

const PARES = [3, 6, 8];
const cartas = (n: number) => embaralha(embaralha(BICHOS).slice(0, PARES[n]).flatMap((b) => [b.id, b.id]));
export function Memoria() {
  const vivo = useVivo(), [nivel, setNivel] = useState(0), [c, setC] = useState(() => cartas(0)), [viradas, setViradas] = useState<number[]>([]), [achadas, setAchadas] = useState<number[]>([]), [jogo, setJogo] = useState(0);
  const novo = (n: number) => { setNivel(n); setC(cartas(n)); setViradas([]); setAchadas([]); setJogo((j) => j + 1); };
  const virar = async (i: number) => {
    if (viradas.length === 2 || viradas.includes(i) || achadas.includes(i)) return;
    sons.toque(); const v = [...viradas, i]; setViradas(v); if (v.length < 2) return;
    const par = c[v[0]] === c[v[1]], todas = par && achadas.length + 2 === c.length;
    await espera(par ? 450 : 1000); if (!vivo.current) return;
    setViradas((x) => (x === v ? [] : x));
    if (par) { setAchadas((a) => [...a, ...v]); if (todas) { sons.festa(); falar("Parabéns! Você achou todos!"); } else { sons.acerto(); falar(bicho(c[i]).nome); } }
  };
  const fim = achadas.length === c.length;
  return <main className="tela memoria"><Barra titulo="Memória"><Niveis total={3} atual={nivel} mudar={novo} /></Barra>
    {fim && <Festa />}
    <div className={`cartas n${nivel}`} key={jogo}>{c.map((id, i) => { const a = viradas.includes(i) || achadas.includes(i); return <button key={i} className={"carta" + (a ? " aberta" : "") + (achadas.includes(i) ? " achada" : "")} aria-label={a ? bicho(id).nome : "Carta virada"} onClick={() => void virar(i)}><span className="verso" /><span className="frente" style={{ background: bicho(id).cor }}>{a && <Cara id={id} />}</span></button>; })}</div>
    {fim && <button className="principal denovo" onClick={() => novo(nivel)}><Icone n="denovo" />De novo</button>}</main>;
}
