import { useEffect, useState } from "react";
import { mudar, useEstado } from "../lib/estado";
import { cadastrarRosto, temRosto } from "../lib/rosto";
import { instalado } from "../lib/util";
import { CANAIS, codigoDoVideo } from "../lib/videos";
import { Icone, useRumo } from "../pecas";

// Só para quem publica o app atrás de uma tela de entrada própria, que responda em /sair.
const PORTA = import.meta.env.VITE_PORTA === "1";

const Chave = ({ nome, dica, ligado, mudar: m }: { nome: string; dica?: string; ligado: boolean; mudar: (v: boolean) => void }) => (
  <label className="linha"><span><b>{nome}</b>{dica && <small>{dica}</small>}</span><input type="checkbox" role="switch" checked={ligado} onChange={(e) => m(e.target.checked)} /></label>
);

export function Pais() {
  const e = useEstado(), { ir } = useRumo();
  const [link, setLink] = useState(""), [titulo, setTitulo] = useState(""), [aviso, setAviso] = useState("");
  const [podeRosto, setPodeRosto] = useState(false), [avisoRosto, setAvisoRosto] = useState("");
  useEffect(() => { void temRosto().then(setPodeRosto); }, []);
  const ligarRosto = async (v: boolean) => { setAvisoRosto(""); if (!v) return mudar({ rosto: null }); try { mudar({ rosto: await cadastrarRosto() }); } catch { setAvisoRosto("O Face ID não foi ligado. Tente de novo e confirme com o rosto."); } };
  const sair = async () => {
    try { const r = await fetch("/sair", { method: "POST", redirect: "manual" }); if (r.type !== "opaqueredirect" && !r.ok) throw new Error("falhou"); } catch { return setAviso("Não consegui sair. Confira a internet e tente de novo."); }
    for (const k of await caches.keys()) await caches.delete(k);
    for (const r of await navigator.serviceWorker?.getRegistrations() ?? []) await r.unregister();
    location.replace("/");
  };
  const incluir = () => {
    const id = codigoDoVideo(link);
    if (!id) return setAviso("Não reconheci esse link. Copie o link do vídeo no YouTube e cole aqui.");
    if (e.videosExtras.some((v) => v.id === id) || CANAIS.some((c) => c.videos.some((v) => v.id === id))) return setAviso("Esse vídeo já está na lista.");
    mudar({ videosExtras: [...e.videosExtras, { id, titulo: titulo.trim() || "Vídeo da família" }] }); setLink(""); setTitulo(""); setAviso("Incluído em Da família. Abra uma vez para conferir se ele toca.");
  };
  const alternar = (ids: string[], ligar: boolean) => mudar({ videosDesligados: ligar ? e.videosDesligados.filter((x) => !ids.includes(x)) : [...new Set([...e.videosDesligados, ...ids])] });
  return (
    <main className="area-pais">
      <header className="barra"><button className="redondo" aria-label="Início" onClick={() => ir("inicio")}><Icone n="casa" /></button><h1>Área dos pais</h1><span className="redondo vazio" /></header>
      <div className="pais-corpo">
        {!instalado() && <section><h2>Instalar no iPhone</h2>
          <ol><li>Abra este endereço no <b>Safari</b>.</li><li>Toque em <b>Compartilhar</b> (o quadrado com a seta para cima).</li><li>Escolha <b>Adicionar à Tela de Início</b> e confirme.</li><li>Abra pelo ícone da capivara. A senha e os ajustes feitos aqui no Safari não passam para o ícone: crie a senha lá.</li></ol></section>}
        <section><h2>Travar o iPhone neste app</h2>
          <p>O cadeado do app segura as crianças na brincadeira. Quem impede de minimizar é o <b>Acesso Guiado</b>, do próprio iPhone. Ligue uma vez:</p>
          <ol><li><b>Ajustes</b>, <b>Acessibilidade</b>, <b>Acesso Guiado</b>: ligue.</li><li>Em <b>Ajustes de Código</b>, crie um código e ligue o <b>Face ID</b>.</li></ol>
          <p>Toda vez que for entregar o celular:</p>
          <ol><li>Abra o Quintal e aperte o <b>botão lateral 3 vezes</b>. Se aparecer, toque em <b>Iniciar</b>.</li><li>Para sair, aperte o botão lateral de novo (3 vezes; no iOS 18 ou anterior, 2 vezes com Face ID) e use seu rosto ou o código.</li></ol>
          <p className="nota">Em iPhone com botão de Início, use esse botão no lugar do lateral. O Acesso Guiado também trava o app YouTube Kids: abra o YouTube Kids e aperte 3 vezes.</p></section>
        <section><h2>Face ID</h2>
          {podeRosto || e.rosto ? <><Chave nome="Desbloquear com Face ID" dica="No cadeado e nesta área. Os 4 números ficam de reserva." ligado={!!e.rosto} mudar={(v) => void ligarRosto(v)} />
            {e.rosto && <Chave nome="Pedir também ao abrir o app" ligado={e.pedirAoAbrir} mudar={(v) => mudar({ pedirAoAbrir: v })} />}</> : <p className="nota">Este aparelho não oferece Face ID para o app. Confira se o Face ID e as Chaves do iCloud estão ligados.</p>}
          {avisoRosto && <p role="status">{avisoRosto}</p>}</section>
        <section><h2>Tempo por dia</h2>
          <div className="opcoes" role="group" aria-label="Tempo por dia">{[0, 15, 30, 45, 60, 90].map((m) => <button key={m} aria-pressed={e.limite === m} onClick={() => mudar({ limite: m, extra: 0 })}>{m ? `${m} min` : "Livre"}</button>)}</div>
          <p className="nota">Hoje já foram {Math.floor(e.usado / 60)} min.</p></section>
        <section><h2>Som</h2>
          <Chave nome="Sons" ligado={e.som} mudar={(v) => mudar({ som: v })} />
          <Chave nome="Voz que fala os nomes" ligado={e.voz} mudar={(v) => mudar({ voz: v })} /></section>
        <section><h2>Vídeos</h2>
          <Chave nome="Tocar um atrás do outro" dica="Passa para o próximo do mesmo personagem." ligado={e.seguir} mudar={(v) => mudar({ seguir: v })} />
          {CANAIS.map((c) => { const ids = c.videos.map((v) => v.id), off = ids.filter((i) => e.videosDesligados.includes(i)).length; return (
            <details key={c.id}><summary><span>{c.nome}</span><small>{off === ids.length ? "escondido" : off ? `${ids.length - off} de ${ids.length}` : `${ids.length} vídeos`}</small></summary>
              <Chave nome="Mostrar este personagem" ligado={off < ids.length} mudar={(v) => alternar(ids, v)} />
              {c.videos.map((v) => <Chave key={v.id} nome={v.titulo} ligado={!e.videosDesligados.includes(v.id)} mudar={(x) => alternar([v.id], x)} />)}</details>); })}
          <form onSubmit={(ev) => { ev.preventDefault(); incluir(); }}>
            <h3>Incluir outro vídeo</h3>
            <label>Link do YouTube<input value={link} onChange={(ev) => setLink(ev.target.value)} inputMode="url" autoCapitalize="off" autoCorrect="off" placeholder="https://youtu.be/..." /></label>
            <label>Nome do vídeo<input value={titulo} onChange={(ev) => setTitulo(ev.target.value)} maxLength={60} /></label>
            <button className="principal" type="submit"><Icone n="mais" />Incluir vídeo</button><p className="nota" role="status">{aviso}</p></form>
          {e.videosExtras.map((v) => <div className="linha" key={v.id}><span><b>{v.titulo}</b></span><button className="redondo" aria-label={`Remover ${v.titulo}`} onClick={() => mudar({ videosExtras: e.videosExtras.filter((x) => x.id !== v.id) })}><Icone n="lixo" /></button></div>)}
        </section>
        <section><h2>Senha e privacidade</h2>
          <p>Desenhos, senha e ajustes ficam só neste aparelho. O rosto é conferido pelo iPhone e nunca chega ao app. Não há anúncio próprio. Os vídeos vêm do YouTube, que pode mostrar anúncio e registrar o acesso.</p>
          <button className="discreto" onClick={() => { mudar({ senha: null }); ir("inicio"); }}>Trocar os 4 números</button>
          {PORTA && <button className="discreto" onClick={() => void sair()}><Icone n="sair" />Sair deste celular</button>}</section>
      </div>
    </main>
  );
}
