import { createContext, useContext, useEffect, useMemo, useRef, type CSSProperties, type ReactNode } from "react";
import { bicho } from "./arte/bichos";
import { useEstado } from "./lib/estado";
import { sons } from "./lib/som";

export type Tela = "inicio" | "colorir" | "folha" | "videos" | "pular" | "bichos" | "baloes" | "memoria" | "quebra" | "sombras" | "contar" | "xilofone" | "pais";
export const Rumo = createContext<{ ir: (t: Tela) => void; trancar: () => void; pedirSenha: (depois: () => void) => void }>(null!);
export const useRumo = () => useContext(Rumo);

export const Svg = ({ corpo, vb = "0 0 100 100", className, style, nome }: { corpo: string; vb?: string; className?: string; style?: CSSProperties; nome?: string }) => {
  const dentro = useMemo(() => ({ __html: corpo }), [corpo]);
  return <svg viewBox={vb} className={className} style={style} role={nome ? "img" : undefined} aria-label={nome} aria-hidden={nome ? undefined : true} dangerouslySetInnerHTML={dentro} />;
};
export const Cara = ({ id, className, style }: { id: string; className?: string; style?: CSSProperties }) => <Svg corpo={bicho(id).svg} vb="-4 -4 108 108" className={className} style={style} />;

const TRACOS = {
  casa: "M4 11.500L12 4l8 7.500M6.500 10v9.500h11V10M10 19.500v-5h4v5",
  cadeado: "M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 017 0v3M12 14.500v2",
  aberto: "M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 016.800-1.200M12 14.500v2",
  voltar: "M14.500 5.500L8 12l6.500 6.500",
  desfazer: "M9 5L4.500 9.500 9 14M5 9.500h9a5 5 0 010 10H9",
  lixo: "M5 7h14M10 7V4.500h4V7M7 7l1 12.500h8L17 7M10.500 10.500v5.500M13.500 10.500v5.500",
  certo: "M5 12.500l4.500 4.500L19 7.500",
  fechar: "M6.500 6.500l11 11M17.500 6.500l-11 11",
  mais: "M12 5v14M5 12h14",
  enviar: "M12 15V4M8 7.500L12 4l4 3.500M6 11.500v8h12v-8",
  tocar: "M8 5.500l11 6.500-11 6.500z",
  pausar: "M8.500 6v12M15.500 6v12",
  proximo: "M6 6l8.500 6L6 18zM18 6v12",
  denovo: "M19 12a7 7 0 11-2.200-5.100M19 4v4.500h-4.500",
  apagar: "M4 12l5.500-6.500H20v13H9.500zM12.500 9.500l5 5M17.500 9.500l-5 5",
  rosto: "M4 8.500V6a2 2 0 012-2h2.500M15.500 4H18a2 2 0 012 2v2.500M20 15.500V18a2 2 0 01-2 2h-2.500M8.500 20H6a2 2 0 01-2-2v-2.500M9 9v1.500M15 9v1.500M12 9v3.500h-1M9 15.500q3 2 6 0",
  sair: "M10 5H5v14h5M14 8l4 4-4 4M18 12H9.500",
} as const;
export const Icone = ({ n, cheio }: { n: keyof typeof TRACOS; cheio?: boolean }) => <svg viewBox="0 0 24 24" className="icone" aria-hidden fill={cheio ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2.500" strokeLinecap="round" strokeLinejoin="round"><path d={TRACOS[n]} /></svg>;

export function Barra({ titulo, voltar, children }: { titulo: string; voltar?: () => void; children?: ReactNode }) {
  const { ir, trancar } = useRumo(), { trancado } = useEstado();
  return (
    <header className="barra">
      {voltar ? <button className="redondo" aria-label="Voltar" onClick={() => { sons.toque(); voltar(); }}><Icone n="voltar" /></button>
        : trancado ? <span className="redondo vazio" /> : <button className="redondo" aria-label="Início" onClick={() => { sons.toque(); ir("inicio"); }}><Icone n="casa" /></button>}
      <h1>{titulo}</h1>
      <div className="barra-acoes">{children}
        <button className={"redondo cadeado" + (trancado ? " fechado" : "")} aria-label={trancado ? "Destrancar" : "Trancar nesta tela"} onClick={trancar}><Icone n={trancado ? "cadeado" : "aberto"} /></button>
      </div>
    </header>
  );
}

const CORES = ["#ffc53d", "#ff6b4a", "#5fb8e8", "#7fd1a0", "#b79bf0", "#f58fb0"];
export function Festa() {
  const papeis = useMemo(() => Array.from({ length: 36 }, (_, i) => ({ left: `${Math.random() * 100}%`, background: CORES[i % 6], animationDelay: `${Math.random() * 0.5}s`, animationDuration: `${1.600 + Math.random() * 1.200}s`, "--giro": `${Math.random() * 900 - 450}deg` }) as CSSProperties), []);
  return <div className="festa" aria-hidden>{papeis.map((s, i) => <i key={i} style={s} />)}</div>;
}
export const Niveis = ({ total, atual, mudar }: { total: number; atual: number; mudar: (n: number) => void }) => (
  <div className="niveis" role="group" aria-label="Dificuldade">{Array.from({ length: total }, (_, i) => (
    <button key={i} aria-pressed={i === atual} aria-label={`Nível ${i + 1}`} onClick={() => { sons.toque(); mudar(i); }}>{Array.from({ length: i + 1 }, (_, k) => <i key={k} />)}</button>))}</div>
);

/** Relógio que para sozinho quando a tela sai da frente. */
export function useQuadros(f: (dt: number) => void) {
  const g = useRef(f); useEffect(() => { g.current = f; });
  useEffect(() => {
    let id = 0, antes = 0;
    const passo = (t: number) => { const dt = antes ? Math.min(0.05, (t - antes) / 1000) : 0; antes = t; g.current(dt); id = requestAnimationFrame(passo); };
    id = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(id);
  }, []);
}
export function useVivo() { const v = useRef(true); useEffect(() => { v.current = true; return () => { v.current = false; }; }, []); return v; }
