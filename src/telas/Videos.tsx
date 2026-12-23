import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useEstado } from "../lib/estado";
import { calar, sons } from "../lib/som";
import { CANAIS, capa, type Canal, type Video } from "../lib/videos";
import { Barra, Icone, useRumo } from "../pecas";

const ORIGENS = ["https://www.youtube-nocookie.com", "https://www.youtube.com"];
type Fase = "abrindo" | "tocando" | "pausado" | "erro";

function Tocador({ video, aoAcabar, aoProximo }: { video: Video; aoAcabar: () => void; aoProximo?: () => void }) {
  const quadro = useRef<HTMLIFrameElement>(null), fim = useRef(aoAcabar);
  const [fase, setFase] = useState<Fase>("abrindo"), [ligado, setLigado] = useState(false);
  useEffect(() => { fim.current = aoAcabar; });
  const mandar = useCallback((m: object) => quadro.current?.contentWindow?.postMessage(JSON.stringify(m), ORIGENS[0]), []);
  const comando = (func: string, args: unknown[] = []) => mandar({ event: "command", func, args });
  useEffect(() => {
    let respondeu = false, acabou = false;
    const ouvir = (e: MessageEvent) => {
      if (!ORIGENS.includes(e.origin) || e.source !== quadro.current?.contentWindow) return;
      let d: { event?: string; info?: { playerState?: number } | number }; try { d = JSON.parse(e.data); } catch { return; }
      respondeu = true;
      if (d.event === "onError") return setFase("erro");
      const s = d.event === "onStateChange" ? d.info : typeof d.info === "object" ? d.info?.playerState : undefined;
      if (s === 1) { setFase("tocando"); setLigado(true); } else if (s === 2) setFase("pausado");
      else if (s === 0 && !acabou) { acabou = true; fim.current(); }
    };
    addEventListener("message", ouvir);
    const t = setInterval(() => { if (respondeu) return clearInterval(t); mandar({ event: "listening", id: 1, channel: "widget" }); }, 300);
    const semRede = setTimeout(() => { if (!respondeu) setFase("erro"); }, 15000);
    return () => { removeEventListener("message", ouvir); clearInterval(t); clearTimeout(semRede); };
  }, [mandar]);
  const src = `${ORIGENS[0]}/embed/${video.id}?enablejsapi=1&playsinline=1&autoplay=1&rel=0&fs=0&controls=0&disablekb=1&iv_load_policy=3&hl=pt-BR&origin=${encodeURIComponent(location.origin)}`;
  return (
    <div className="tocador">
      <div className="tv">
        {fase === "erro" ? <div className="tv-erro"><p>{navigator.onLine ? "Este vídeo não abriu." : "Sem internet. Os vídeos precisam de internet, mas os jogos não."}</p></div> : <>
          {/* sandbox: o vídeo não consegue abrir o YouTube por fora do app */}
          <iframe ref={quadro} src={src} title={video.titulo} allow="autoplay; encrypted-media" referrerPolicy="strict-origin-when-cross-origin" sandbox="allow-scripts allow-same-origin allow-presentation" />
          {/* Enquanto toca, os toques na imagem não chegam ao vídeo. Antes do primeiro play ficam livres, porque o iPhone pode exigir o toque. */}
          {ligado && <div className="escudo" onPointerDown={() => sons.toque()} />}</>}
      </div>
      <div className="controles">
        <button className="controle" disabled={!ligado || fase === "erro"} aria-label={fase === "pausado" ? "Continuar" : "Pausar"} onClick={() => comando(fase === "pausado" ? "playVideo" : "pauseVideo")}><Icone n={fase === "pausado" ? "tocar" : "pausar"} cheio={fase === "pausado"} /></button>
        {aoProximo && <button className="controle" aria-label="Próximo vídeo" onClick={() => { sons.toque(); aoProximo(); }}><Icone n="proximo" cheio /></button>}
      </div>
      <p className="tv-titulo">{fase === "abrindo" ? "Abrindo o vídeo. Se não começar, toque nele." : video.titulo}</p>
    </div>
  );
}

export function Videos() {
  const e = useEstado(), { pedirSenha } = useRumo();
  const canais = useMemo<Canal[]>(() => [
    ...(e.videosExtras.length ? [{ id: "familia", nome: "Da família", cor: "#23304a", videos: e.videosExtras }] : []),
    ...CANAIS.map((c) => ({ ...c, videos: c.videos.filter((v) => !e.videosDesligados.includes(v.id)) })).filter((c) => c.videos.length)], [e.videosExtras, e.videosDesligados]);
  const [aberto, setAberto] = useState<{ canal: Canal; i: number } | null>(null);
  if (aberto) {
    const { canal, i } = aberto, prox = () => setAberto({ canal, i: (i + 1) % canal.videos.length });
    return <main className="tela videos-tocando"><Barra titulo={canal.nome} voltar={() => setAberto(null)} />
      <Tocador key={canal.videos[i].id + i} video={canal.videos[i]} aoAcabar={() => (e.seguir && canal.videos.length > 1 ? prox() : setAberto(null))} aoProximo={canal.videos.length > 1 ? prox : undefined} /></main>;
  }
  return (
    <main className="tela videos"><Barra titulo="Vídeos" />
      <div className="rolagem">
        {canais.map((c) => <section key={c.id} className="canal"><h2 style={{ background: c.cor }}>{c.nome}</h2>
          <div className="fila">{c.videos.map((v, i) => <button key={v.id} className="video" onClick={() => { sons.toque(); calar(); setAberto({ canal: c, i }); }}>
            <span className="capa" style={{ background: c.cor }}><img src={capa(v.id)} alt="" loading="lazy" draggable={false} onError={(ev) => { ev.currentTarget.style.visibility = "hidden"; }} /><span className="play"><Icone n="tocar" cheio /></span></span><span>{v.titulo}</span></button>)}</div></section>)}
        <button className="discreto kids" onClick={() => pedirSenha(() => { window.open("https://www.youtubekids.com/", "_blank", "noopener"); })}><Icone n="cadeado" />Abrir o YouTube Kids</button>
      </div></main>
  );
}
