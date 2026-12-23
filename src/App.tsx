import { useCallback, useEffect, useMemo, useState } from "react";
import { capivara } from "./arte/bichos";
import { Baloes } from "./jogos/Baloes";
import { Bichos } from "./jogos/Bichos";
import { Colorir } from "./jogos/Colorir";
import { Contar } from "./jogos/Contar";
import { Memoria } from "./jogos/Memoria";
import { Pular } from "./jogos/Pular";
import { Quebra } from "./jogos/Quebra";
import { Sombras } from "./jogos/Sombras";
import { Xilofone } from "./jogos/Xilofone";
import { acabouTempo, contarTempo, estado, mudar, useEstado } from "./lib/estado";
import { acordarSom, calar, sons } from "./lib/som";
import { Icone, Rumo, Svg, type Tela } from "./pecas";
import { Inicio } from "./telas/Inicio";
import { Pais } from "./telas/Pais";
import { Senha } from "./telas/Senha";
import { Videos } from "./telas/Videos";

const TELAS: Record<Tela, () => React.ReactNode> = {
  inicio: () => <Inicio />, colorir: () => <Colorir key="colorir" />, folha: () => <Colorir key="folha" folha />, videos: () => <Videos />, pular: () => <Pular />, bichos: () => <Bichos />,
  baloes: () => <Baloes />, memoria: () => <Memoria />, quebra: () => <Quebra />, sombras: () => <Sombras />, contar: () => <Contar />, xilofone: () => <Xilofone />, pais: () => <Pais />,
};
// A área dos pais nunca abre direto pelo endereço.
const doEndereco = (): Tela => { const t = location.hash.slice(2) as Tela; return t in TELAS && t !== "pais" ? t : "inicio"; };

export function App() {
  const e = useEstado();
  const [livre, setLivre] = useState<Tela>(doEndereco);
  const [senha, setSenha] = useState<{ depois: () => void } | null>(null);
  const [folha, setFolha] = useState(false);
  // Só ao abrir o app do zero. Se as crianças ficaram trancadas numa tela, ela volta direto, ainda trancada.
  const [porta, setPorta] = useState(() => { const s = estado(); return !!s.senha && !!s.rosto && s.pedirAoAbrir && !s.trancado; });
  const tela = (e.trancado && e.trancado in TELAS ? e.trancado : livre) as Tela;

  const ir = useCallback((t: Tela) => {
    if (estado().trancado) return;
    // replace: não cria histórico, então o gesto de voltar do iPhone não tem para onde ir.
    history.replaceState(null, "", t === "inicio" || t === "pais" ? "/" : `/#/${t}`);
    calar(); setLivre(t); scrollTo(0, 0);
  }, []);
  const pedirSenha = useCallback((depois: () => void) => { calar(); setSenha({ depois }); }, []);
  const trancar = useCallback(() => {
    if (estado().trancado) pedirSenha(() => { setLivre(estado().trancado as Tela); mudar({ trancado: null }); });
    else if (!estado().senha) pedirSenha(() => setFolha(true));
    else setFolha(true);
  }, [pedirSenha]);
  const rumo = useMemo(() => ({ ir, trancar, pedirSenha }), [ir, trancar, pedirSenha]);

  useEffect(() => {
    const toque = () => acordarSom();
    addEventListener("pointerdown", toque, true); addEventListener("touchend", toque, true);
    const t = setInterval(() => { if (!document.hidden && !document.querySelector(".porta")) contarTempo(5); }, 5000);
    const some = () => { if (document.hidden) calar(); };
    document.addEventListener("visibilitychange", some);
    return () => { removeEventListener("pointerdown", toque, true); removeEventListener("touchend", toque, true); clearInterval(t); document.removeEventListener("visibilitychange", some); };
  }, []);

  const descanso = acabouTempo(e) && tela !== "pais";
  useEffect(() => { if (descanso) calar(); }, [descanso]);
  return (
    <Rumo.Provider value={rumo}>
      {porta ? (
        <main className="porta"><Svg className="descanso-arte" vb="0 -34 140 134" corpo={capivara()} /><h1>Quintal</h1>
          <button className="principal" onClick={() => pedirSenha(() => setPorta(false))}><Icone n="rosto" />Abrir com Face ID</button></main>
      ) : descanso ? (
        <main className="descanso">
          <Svg className="descanso-arte" vb="0 -20 140 120" corpo={capivara(0, true)} />
          <h1>Hora de descansar</h1><p>A capivara foi dormir. Amanhã tem mais!</p>
          <button className="discreto" onClick={() => pedirSenha(() => mudar({ extra: Math.ceil(estado().usado / 60) - estado().limite + 15 }))}><Icone n="cadeado" />Liberar mais 15 minutos</button>
        </main>
      ) : TELAS[tela]()}
      {folha && !e.trancado && (
        <div className="veu" role="dialog" aria-modal="true" aria-label="Trancar nesta tela" onClick={(ev) => ev.target === ev.currentTarget && setFolha(false)}>
          <div className="cartao">
            <h2>Trancar nesta tela?</h2>
            <p>As crianças ficam só aqui. Para sair, toque no cadeado e digite a senha.</p>
            <p className="nota">Para o iPhone também não minimizar, aperte o <b>botão lateral 3 vezes</b> (Acesso Guiado). O passo a passo está em Pais.</p>
            <button className="principal" onClick={() => { sons.acerto(); mudar({ trancado: tela }); setFolha(false); }}><Icone n="cadeado" />Trancar</button>
            <button className="texto" onClick={() => setFolha(false)}>Agora não</button>
          </div>
        </div>)}
      {senha && <Senha aoFechar={() => setSenha(null)} aoAbrir={() => { const d = senha.depois; setSenha(null); d(); }} />}
    </Rumo.Provider>
  );
}
