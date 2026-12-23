import { useCallback, useEffect, useRef, useState } from "react";
import { mudar, useEstado } from "../lib/estado";
import { cadastrarRosto, conferirRosto, temRosto } from "../lib/rosto";
import { sons } from "../lib/som";
import { Icone } from "../pecas";

const conta = () => ({ a: 12 + Math.floor(Math.random() * 8), b: 6 + Math.floor(Math.random() * 4) });

export function Senha({ aoAbrir, aoFechar }: { aoAbrir: () => void; aoFechar: () => void }) {
  const { senha, rosto } = useEstado();
  const [modo, setModo] = useState<"pedir" | "criar" | "repetir" | "conta" | "rosto">(senha ? "pedir" : "criar");
  const [d, setD] = useState(""), [nova, setNova] = useState(""), [aviso, setAviso] = useState(""), [erros, setErros] = useState(0), [ate, setAte] = useState(0), [agora, setAgora] = useState(Date.now());
  const [c, setC] = useState(conta);
  const espera = Math.max(0, Math.ceil((ate - agora) / 1000));
  useEffect(() => { if (!ate) return; const t = setInterval(() => setAgora(Date.now()), 500); return () => clearInterval(t); }, [ate]);
  // O Face ID aparece sozinho. Se cancelar ou falhar, os números continuam na tela.
  const abrir = useRef(aoAbrir), pedido = useRef<AbortController | null>(null); useEffect(() => { abrir.current = aoAbrir; });
  const olhar = useCallback(async () => { if (!rosto) return; pedido.current?.abort(); const c = pedido.current = new AbortController(); if ((await conferirRosto(rosto, c.signal)) && !c.signal.aborted) abrir.current(); }, [rosto]);
  useEffect(() => { if (senha && rosto) void olhar(); return () => pedido.current?.abort(); // eslint-disable-next-line
  }, []);
  const cadastrar = async () => { try { mudar({ rosto: await cadastrarRosto() }); sons.acerto(); aoAbrir(); } catch { setAviso("Não deu para ligar o Face ID agora. Você pode tentar depois em Pais."); } };
  const tam = modo === "conta" ? String(c.a * c.b).length : 4;

  const errou = (m: string) => { sons.quase(); setD(""); const n = erros + 1; setErros(n); setAviso(m); if (n % 5 === 0) { setAte(Date.now() + 30000); setAgora(Date.now()); } };
  const digitar = (n: string) => {
    if (espera) return;
    const v = d + n; sons.toque(); setAviso("");
    if (v.length < tam) return setD(v);
    if (modo === "pedir") return v === senha ? aoAbrir() : errou("Senha errada");
    if (modo === "conta") { if (Number(v) === c.a * c.b) { setD(""); setModo("criar"); } else { setC(conta()); errou("Não é isso"); } return; }
    if (modo === "criar") { setNova(v); setD(""); return setModo("repetir"); }
    if (v !== nova) { setD(""); setModo("criar"); sons.quase(); return setAviso("Não ficou igual. Escolha de novo."); }
    mudar({ senha: v }); setD(""); void temRosto().then((t) => { if (t && !rosto) setModo("rosto"); else aoAbrir(); });
  };
  useEffect(() => {
    const t = (e: KeyboardEvent) => { if (modo === "rosto") return; if (/^\d$/.test(e.key)) digitar(e.key); else if (e.key === "Backspace") setD((x) => x.slice(0, -1)); else if (e.key === "Escape") aoFechar(); };
    addEventListener("keydown", t); return () => removeEventListener("keydown", t);
  });
  if (modo === "rosto") return (
    <div className="veu" role="dialog" aria-modal="true" aria-label="Usar o Face ID?"><div className="cartao">
      <span className="rosto-grande"><Icone n="rosto" /></span><h2>Usar o Face ID?</h2>
      <p>O cadeado, a área dos pais e a abertura do app passam a pedir o seu rosto. Os 4 números continuam valendo de reserva.</p>
      {aviso && <p role="status">{aviso}</p>}
      <button className="principal" onClick={() => void cadastrar()}>Ligar o Face ID</button><button className="texto" onClick={aoAbrir}>Agora não</button></div></div>);
  const titulo = { pedir: "Senha dos pais", criar: "Crie uma senha de 4 números", repetir: "Digite de novo para confirmar", conta: `Quanto é ${c.a} × ${c.b}?` }[modo];
  return (
    <div className="veu" role="dialog" aria-modal="true" aria-label={titulo}>
      <div className="senha">
        <button className="redondo fecha" aria-label="Fechar" onClick={aoFechar}><Icone n="fechar" /></button>
        <h2>{titulo}</h2>
        <div className={"pontos" + (aviso ? " treme" : "")} aria-label={`${d.length} de ${tam} números`}>{Array.from({ length: tam }, (_, i) => modo === "conta" ? <b key={i}>{d[i] ?? ""}</b> : <i key={i} className={i < d.length ? "sim" : ""} />)}</div>
        <p className="aviso" role="status">{espera ? `Espere ${espera} segundos` : aviso || (modo === "criar" ? "Só os adultos devem saber. Use uma diferente da do celular." : "")}</p>
        <div className="teclas">
          {"123456789".split("").map((n) => <button key={n} disabled={!!espera} onClick={() => digitar(n)}>{n}</button>)}
          {modo === "pedir" && rosto ? <button className="tecla-apagar" aria-label="Usar Face ID" onClick={() => void olhar()}><Icone n="rosto" /></button> : <span />}<button disabled={!!espera} onClick={() => digitar("0")}>0</button>
          <button className="tecla-apagar" aria-label="Apagar" onClick={() => setD(d.slice(0, -1))}><Icone n="apagar" /></button>
        </div>
        {modo === "pedir" && <button className="texto" onClick={() => { setModo("conta"); setD(""); setAviso(""); }}>Esqueci a senha</button>}
      </div>
    </div>
  );
}
