import { useRef, useState } from "react";
import { BICHOS, bicho } from "../arte/bichos";
import { falar, sons } from "../lib/som";
import { embaralha, espera } from "../lib/util";
import { Barra, Cara, Festa, useVivo } from "../pecas";

const nova = () => { const b = embaralha(BICHOS).slice(0, 3).map((x) => x.id); return { cima: embaralha(b), baixo: b }; };
export function Sombras() {
  const vivo = useVivo(), [r, setR] = useState(nova), [feitos, setFeitos] = useState<string[]>([]), [a, setA] = useState<{ id: string; dx: number; dy: number } | null>(null), ini = useRef({ x: 0, y: 0, p: -1 }), alvos = useRef(new Map<string, HTMLElement>());
  const solta = async (e: React.PointerEvent) => {
    if (!a || e.pointerId !== ini.current.p) return; setA(null);
    const em = r.cima.find((id) => { const q = alvos.current.get(id)!.getBoundingClientRect(), m = 24; return e.clientX > q.left - m && e.clientX < q.right + m && e.clientY > q.top - m && e.clientY < q.bottom + m; });
    if (!em || feitos.includes(em)) return; if (em !== a.id) return sons.quase();
    const f = [...feitos, a.id]; setFeitos(f); sons.acerto(); falar(bicho(a.id).nome);
    if (f.length === 3) { await espera(1000); if (!vivo.current) return; sons.festa(); await espera(1800); if (vivo.current) { setFeitos([]); setR(nova()); } }
  };
  return <main className="tela sombras"><Barra titulo="Sombras" />{feitos.length === 3 && <Festa />}
    <div className="trio">{r.cima.map((id) => <div key={id} data-alvo={id} ref={(el) => { if (el) alvos.current.set(id, el); else alvos.current.delete(id); }} className="alvo"><Cara id={id} className={feitos.includes(id) ? "pula" : "sombra"} /></div>)}</div>
    <div className="trio soltos">{r.baixo.map((id) => <div key={id} data-solto={id} role="img" aria-label={bicho(id).nome} className={"solto" + (a?.id === id ? " no-dedo" : "")} style={{ visibility: feitos.includes(id) ? "hidden" : undefined, transform: a?.id === id ? `translate(${a.dx}px, ${a.dy}px) scale(1.080)` : undefined }}
      onPointerDown={(e) => { if (a) return; e.currentTarget.setPointerCapture(e.pointerId); ini.current = { x: e.clientX, y: e.clientY, p: e.pointerId }; sons.toque(); setA({ id, dx: 0, dy: 0 }); }}
      onPointerMove={(e) => { if (a?.id === id && e.pointerId === ini.current.p) setA({ id, dx: e.clientX - ini.current.x, dy: e.clientY - ini.current.y }); }} onPointerUp={(e) => void solta(e)} onPointerCancel={() => setA(null)}><Cara id={id} /></div>)}</div></main>;
}
