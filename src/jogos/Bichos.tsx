import { useEffect, useRef, useState } from "react";
import { BICHOS, bicho } from "../arte/bichos";
import { falar, somDoBicho, sons } from "../lib/som";
import { embaralha, espera, sorteia } from "../lib/util";
import { Barra, Cara, Festa, Icone, useVivo } from "../pecas";

export function Bichos() {
  const [jogo, setJogo] = useState(false);
  return <main className="tela bichos"><Barra titulo="Bichos"><button className={"pilula" + (jogo ? " ligada" : "")} aria-pressed={jogo} onClick={() => { sons.toque(); setJogo(!jogo); }}>Adivinhar</button></Barra>{jogo ? <Adivinha /> : <Todos />}</main>;
}
function Todos() {
  const [ativo, setAtivo] = useState({ id: "", n: 0 }), relogio = useRef(0);
  useEffect(() => () => clearTimeout(relogio.current), []);
  const tocar = (id: string) => {
    setAtivo((a) => ({ id, n: a.n + 1 })); clearTimeout(relogio.current); void somDoBicho(id);
    relogio.current = window.setTimeout(() => falar(bicho(id).nome), id === "coruja" ? 3100 : 1500);
  };
  return <div className="bicharada">{BICHOS.map((b) => <button key={b.id} aria-label={b.nome} style={{ background: b.cor }} onPointerDown={() => tocar(b.id)} onKeyDown={(e) => { if (e.key === "Enter") tocar(b.id); }}><Cara key={ativo.id === b.id ? ativo.n : 0} id={b.id} className={ativo.id === b.id ? "pula" : ""} /></button>)}</div>;
}
const rodada = (antes?: string) => { const certo = sorteia(BICHOS.filter((b) => b.id !== antes)); return { certo: certo.id, opcoes: embaralha([certo, ...embaralha(BICHOS.filter((b) => b !== certo)).slice(0, 2)]).map((b) => b.id) }; };
function Adivinha() {
  const vivo = useVivo(), [r, setR] = useState(rodada), [erradas, setErradas] = useState<string[]>([]), [ganhou, setGanhou] = useState(false);
  useEffect(() => { const t = setTimeout(() => void somDoBicho(r.certo), 350); return () => clearTimeout(t); }, [r]);
  const responder = async (id: string) => {
    if (ganhou || erradas.includes(id)) return;
    if (id !== r.certo) { sons.quase(); setErradas([...erradas, id]); await espera(500); if (vivo.current) void somDoBicho(r.certo); return; }
    setGanhou(true); sons.acerto(); const b = bicho(id); falar(`Isso! É ${b.artigo} ${b.nome}!`); await espera(2300);
    if (vivo.current) { setGanhou(false); setErradas([]); setR(rodada(id)); }
  };
  return <div className="adivinha">{ganhou && <Festa />}<button className="ouvir" onClick={() => void somDoBicho(r.certo)}><Icone n="tocar" cheio />Quem faz esse som?</button>
    <div className="tres">{r.opcoes.map((id) => <button key={id} aria-label={bicho(id).nome} disabled={erradas.includes(id)} style={{ background: bicho(id).cor }} className={ganhou && id === r.certo ? "certo" : ""} onClick={() => void responder(id)}><Cara id={id} /></button>)}</div></div>;
}
