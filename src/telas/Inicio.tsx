import type { ReactNode } from "react";
import { capivara, FRUTAS } from "../arte/bichos";
import { instalado } from "../lib/util";
import { falar, sons } from "../lib/som";
import { Cara, Icone, Svg, useRumo, type Tela } from "../pecas";

const PETALAS = ["#ff6b4a", "#ffc53d", "#f58fb0", "#5fb8e8", "#ff8a5c", "#b79bf0"].map((c, i) => `<ellipse cx="50" cy="24" rx="15" ry="20" fill="${c}" transform="rotate(${i * 60} 50 50)"/>`).join("");
const ARTE: Record<string, ReactNode> = {
  colorir: <Svg corpo={PETALAS + `<circle cx="50" cy="50" r="14" fill="#fff"/><path d="M96 58L74 96l-14 6 2-15 22-38q8 0 12 9z" fill="#23304a"/><path d="M60 102l2-15 12 9z" fill="#ff6b4a"/>`} vb="0 0 104 104" />,
  videos: <Svg corpo={`<path d="M30 6l20 18L70 6" stroke="#23304a" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="4" y="22" width="92" height="66" rx="14" fill="#23304a"/><rect x="12" y="30" width="76" height="50" rx="8" fill="#8fd3f0"/><path d="M12 66q40-16 76 0v6q0 8-8 8H20q-8 0-8-8z" fill="#7cc65a"/><g transform="translate(26 36) scale(.36)">${capivara()}</g>`} />,
  folha: <Svg corpo={`<path d="M14 8h72v84H14z" fill="#fff"/><path d="M26 66q8-40 22-22t-8 24 18-34 18 26" fill="none" stroke="#ff6b4a" stroke-width="6" stroke-linecap="round"/><path d="M28 26q10-10 20 0t20 0" fill="none" stroke="#5fb8e8" stroke-width="6" stroke-linecap="round"/>`} />,
  pular: <Svg corpo={`<g transform="translate(2 4) rotate(-12 60 40) scale(.8)">${capivara(1)}</g><path d="M20 92q-4-14 12-14h40q16 0 12 14z" fill="#7a4a2b"/><circle cx="78" cy="85" r="5" fill="#e2b98a"/><path d="M8 60q-4 8 0 16M2 56q-6 12 0 24" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`} vb="-6 0 126 100" />,
  bichos: <Cara id="vaca" />,
  baloes: <Svg corpo={`<path d="M34 60q-6 20 12 36M68 52q8 20-14 44" stroke="#23304a" stroke-width="2.500" fill="none"/><ellipse cx="34" cy="34" rx="23" ry="28" fill="#ff6b4a"/><ellipse cx="70" cy="28" rx="21" ry="26" fill="#ffc53d"/><path d="M22 24q3-9 10-11M60 18q3-7 8-9" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`} />,
  memoria: <Svg corpo={`<rect x="8" y="16" width="48" height="66" rx="9" fill="#fff" transform="rotate(-9 32 50)"/><path d="M32 36l5 10 11 1-8 8 2 11-10-5-10 5 2-11-8-8 11-1z" fill="#ffc53d" transform="rotate(-9 32 50)"/><rect x="46" y="20" width="48" height="66" rx="9" fill="#23304a" transform="rotate(8 70 52)"/><path d="M70 38l5 10 11 1-8 8 2 11-10-5-10 5 2-11-8-8 11-1z" fill="#ffc53d" transform="rotate(8 70 52)"/>`} />,
  quebra: <Svg corpo={`<path d="M16 30h22q-6-18 10-18t10 18h22v22q18-6 18 10T80 72v20H16V72q16 4 16-10T16 52z" fill="#fff"/><circle cx="40" cy="56" r="4.500" fill="#23304a"/><circle cx="60" cy="56" r="4.500" fill="#23304a"/><path d="M42 68q8 8 16 0" stroke="#23304a" stroke-width="3.500" fill="none" stroke-linecap="round"/>`} vb="6 6 98 92" />,
  sombras: <div className="arte-sombra"><Cara id="gato" className="sombra" /><Cara id="gato" /></div>,
  contar: <Svg corpo={`<text x="4" y="58" font-size="56" font-weight="800" fill="#ffc53d">1</text><text x="32" y="84" font-size="60" font-weight="800" fill="#fff">2</text><text x="66" y="56" font-size="54" font-weight="800" fill="#ff9d7a">3</text>`} />,
  xilofone: <Svg corpo={["#ff5a4a", "#ff9a3d", "#ffd84a", "#7fd18a", "#5fb8e8", "#b79bf0"].map((c, i) => `<rect x="${4 + i * 16}" y="${10 + i * 5}" width="13" height="${80 - i * 10}" rx="5" fill="${c}"/>`).join("") + `<path d="M50 90L86 58" stroke="#23304a" stroke-width="5" stroke-linecap="round"/><circle cx="48" cy="91" r="8" fill="#fff"/>`} />,
};
const ITENS: { t: Tela; nome: string; cor: string; grande?: boolean }[] = [
  { t: "colorir", nome: "Colorir", cor: "#fff1dc", grande: true }, { t: "videos", nome: "Vídeos", cor: "#ffc53d", grande: true },
  { t: "folha", nome: "Folha branca", cor: "#4c7fd6" }, { t: "pular", nome: "Pula, Capivara!", cor: "#2f8f75" },
  { t: "bichos", nome: "Bichos", cor: "#8fd3f0" }, { t: "baloes", nome: "Balões", cor: "#c9b3f7" },
  { t: "memoria", nome: "Memória", cor: "#ff8a5c" }, { t: "quebra", nome: "Quebra-cabeça", cor: "#d9487a" },
  { t: "sombras", nome: "Sombras", cor: "#a5dc6a" }, { t: "contar", nome: "Contar", cor: "#5a4a9c" },
  { t: "xilofone", nome: "Música", cor: "#fbd0dc" },
];
const ESCURAS = new Set(["#4c7fd6", "#2f8f75", "#d9487a", "#5a4a9c"]);

export function Inicio() {
  const { ir, pedirSenha } = useRumo();
  return (
    <main className="inicio">
      <section className="cena">
        <i className="sol" /><svg className="cena-fundo" viewBox="0 0 400 80" preserveAspectRatio="none" aria-hidden><path d="M0 40q90-46 200-12t200-22v74H0z" fill="#8ed06c" /></svg>
        <h1>Quintal</h1>
        <button className="pais" onClick={() => pedirSenha(() => ir("pais"))}><Icone n="cadeado" />Pais</button>
        <button className="mascote" aria-label="Capivara" onClick={() => { sons.pulo(); falar("Oi! Vamos brincar?"); }}>
          <Svg vb="0 -34 140 134" corpo={capivara() + `<g transform="translate(82 -34) scale(.38)">${FRUTAS[0].svg}</g>`} /></button>
      </section>
      <nav className="canteiro" aria-label="Brincadeiras">
        {ITENS.map((i) => (
          <button key={i.t} data-tela={i.t} className={"placa" + (i.grande ? " grande" : "") + (ESCURAS.has(i.cor) ? " escura" : "")} style={{ background: i.cor }} onClick={() => { sons.toque(); falar(i.nome); ir(i.t); }}>
            <span className="placa-arte">{ARTE[i.t]}</span><span className="placa-nome">{i.nome}</span></button>))}
      </nav>
      {!instalado() && <button className="instalar" onClick={() => pedirSenha(() => ir("pais"))}>Adultos: veja como instalar e travar no iPhone</button>}
    </main>
  );
}
