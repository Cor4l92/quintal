// Os bichos são texto SVG (100x100) para servir tanto na tela quanto nos canvas.
export const TINTA = "#23304a";
const olhos = (a: number, b: number, y: number, r = 5) =>
  [a, b].map((x) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${TINTA}"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.35}" fill="#fff"/>`).join("");
const boca = (x: number, y: number, l = 7) => `<path d="M${x - l} ${y}q${l / 2} ${l * 0.8} ${l} 0q${l / 2} ${l * 0.8} ${l} 0" fill="none" stroke="${TINTA}" stroke-width="2.6" stroke-linecap="round"/>`;
const bochechas = (a: number, b: number, y: number, cor = "#ff8f7a") => `<circle cx="${a}" cy="${y}" r="5.5" fill="${cor}" opacity=".55"/><circle cx="${b}" cy="${y}" r="5.5" fill="${cor}" opacity=".55"/>`;

export interface Bicho { id: string; nome: string; artigo: "o" | "a"; cor: string; svg: string }

export const BICHOS: Bicho[] = [
  { id: "vaca", nome: "vaca", artigo: "a", cor: "#8fd3f0", svg:
    `<path d="M24 28q-8-10-2-18q10 4 12 14zM76 28q8-10 2-18q-10 4-12 14z" fill="#f3dfb0"/><ellipse cx="14" cy="38" rx="13" ry="8" fill="${TINTA}" transform="rotate(18 14 38)"/><ellipse cx="86" cy="38" rx="13" ry="8" fill="#fff" transform="rotate(-18 86 38)"/><rect x="22" y="18" width="56" height="68" rx="27" fill="#fff"/><path d="M22 45V40Q24 20 46 18q6 12-2 24T26 58q-4-4-4-13z" fill="${TINTA}"/><circle cx="38" cy="43" r="8" fill="#fff"/>${olhos(38, 62, 43)}<rect x="18" y="58" width="64" height="34" rx="17" fill="#ffb3a7"/><ellipse cx="38" cy="70" rx="4" ry="5" fill="#b9564f"/><ellipse cx="62" cy="70" rx="4" ry="5" fill="#b9564f"/>${boca(50, 80)}` },
  { id: "cachorro", nome: "cachorro", artigo: "o", cor: "#ffc53d", svg:
    `<rect x="18" y="16" width="64" height="68" rx="31" fill="#e2a35f"/><path d="M50 16q18 0 27 14q-6 20-18 24q-9-8-9-38z" fill="#fff1dc"/><path d="M26 18Q6 20 7 46q1 22 13 22q9 0 9-20z" fill="#7a4a2b"/><path d="M74 18q20 2 19 28q-1 22-13 22q-9 0-9-20z" fill="#7a4a2b"/>${olhos(39, 62, 43)}<ellipse cx="50" cy="66" rx="20" ry="17" fill="#fff1dc"/><path d="M44 74h13v9q0 7-6.500 7T44 83z" fill="#ff6b5e"/><ellipse cx="50" cy="58" rx="8" ry="6" fill="${TINTA}"/>${boca(50, 71, 9)}` },
  { id: "gato", nome: "gato", artigo: "o", cor: "#b79bf0", svg:
    `<path d="M16 50V12q0-5 5-2l20 14zM84 50V12q0-5-5-2L59 24z" fill="#f58a3c"/><path d="M22 34V20l12 9zM78 34V20l-12 9z" fill="#ffc9b0"/><rect x="13" y="22" width="74" height="64" rx="32" fill="#f58a3c"/><path d="M46 22h8l-4 15zM33 24l8-2 0 11zM67 24l-8-2 0 11z" fill="#c65f1b"/>${olhos(34, 66, 51, 6)}<ellipse cx="50" cy="70" rx="17" ry="12" fill="#fff1dc"/><path d="M45 61h10l-5 6z" fill="#e2564a"/>${boca(50, 69)}<path d="M8 60l16 3M8 71l16-2M92 60l-16 3M92 71l-16-2" stroke="${TINTA}" stroke-width="2" stroke-linecap="round"/>` },
  { id: "porco", nome: "porco", artigo: "o", cor: "#7fd1a0", svg:
    `<path d="M20 40Q8 22 16 12q16 0 24 14zM80 40q12-18 4-28q-16 0-24 14z" fill="#ee7f93"/><circle cx="50" cy="53" r="37" fill="#ffa9b8"/>${olhos(34, 66, 45)}${bochechas(22, 78, 58, "#f0566f")}<ellipse cx="50" cy="60" rx="17" ry="12.500" fill="#ee7f93"/><ellipse cx="44" cy="60" rx="3" ry="4.500" fill="#a83c52"/><ellipse cx="56" cy="60" rx="3" ry="4.500" fill="#a83c52"/>${boca(50, 77)}` },
  { id: "galinha", nome: "galinha", artigo: "a", cor: "#ff8a5c", svg:
    `<path d="M34 22q-4-14 6-14q4 0 6 5q2-9 9-8q8 1 6 9q9-1 8 7q-1 8-14 9z" fill="#e23f3a"/><path d="M50 18c22 0 33 18 33 39S69 92 50 92 17 78 17 57s11-39 33-39z" fill="#fff"/><path d="M17 57q-12 4-9 18q8 4 14 0zM83 57q12 4 9 18q-8 4-14 0z" fill="#ffe3c2"/>${olhos(36, 64, 46, 5.5)}<path d="M39 56q11-9 22 0l-11 12z" fill="#ffb21f"/><path d="M45 66q-3 14 5 14t5-14l-5 4z" fill="#e23f3a"/>` },
  { id: "pato", nome: "pato", artigo: "o", cor: "#5fb8e8", svg:
    `<path d="M42 16q-2-12 8-11q-2 4 2 5q6-4 10 2q-5 1-6 6z" fill="#f0b400"/><circle cx="50" cy="50" r="37" fill="#ffd84a"/>${olhos(34, 66, 42, 5.5)}${bochechas(20, 80, 56)}<path d="M24 62q12-14 26-10q14-4 26 10q-4 16-26 16T24 62z" fill="#f58a1f"/><path d="M28 63q22 9 44 0" fill="none" stroke="#b85a08" stroke-width="2.600" stroke-linecap="round"/>` },
  { id: "sapo", nome: "sapo", artigo: "o", cor: "#ffd35c", svg:
    `<circle cx="28" cy="28" r="17" fill="#58b34a"/><circle cx="72" cy="28" r="17" fill="#58b34a"/><ellipse cx="50" cy="58" rx="42" ry="32" fill="#58b34a"/><circle cx="28" cy="27" r="11" fill="#fff"/><circle cx="72" cy="27" r="11" fill="#fff"/>${olhos(29, 71, 28, 6)}<path d="M18 58q32 28 64 0q-4 26-32 26T18 58z" fill="#23704a"/><path d="M36 78q14-9 28 0q-6 6-14 6t-14-6z" fill="#ff7c70"/><circle cx="45" cy="50" r="1.800" fill="${TINTA}"/><circle cx="55" cy="50" r="1.800" fill="${TINTA}"/>${bochechas(15, 85, 55, "#ffd35c")}` },
  { id: "leao", nome: "leão", artigo: "o", cor: "#66c28c", svg:
    `<path d="M50 3l11 8 13-3 5 13 13 5-3 13 8 11-8 11 3 13-13 5-5 13-13-3-11 8-11-8-13 3-5-13-13-5 3-13-8-11 8-11-3-13 13-5 5-13 13 3z" fill="#c9601c"/><circle cx="28" cy="27" r="8" fill="#f5b942"/><circle cx="72" cy="27" r="8" fill="#f5b942"/><circle cx="50" cy="51" r="29" fill="#f5b942"/>${olhos(39, 61, 45)}<ellipse cx="50" cy="63" rx="15" ry="11" fill="#fff1dc"/><path d="M43 55h14l-7 7z" fill="${TINTA}"/>${boca(50, 65)}` },
  { id: "ovelha", nome: "ovelha", artigo: "a", cor: "#f58fb0", svg:
    `<path d="M50 6q10-5 16 4q12-2 14 9q12 3 9 15q9 8 1 17q4 12-7 16q-2 12-14 11q-7 10-19 5q-12 5-19-5q-12 1-14-11q-11-4-7-16q-8-9 1-17q-3-12 9-15q2-11 14-9q6-9 16-4z" fill="#fff"/><ellipse cx="17" cy="48" rx="12" ry="7" fill="#4b4257" transform="rotate(-20 17 48)"/><ellipse cx="83" cy="48" rx="12" ry="7" fill="#4b4257" transform="rotate(20 83 48)"/><path d="M28 42q0-14 22-14t22 14v18q0 24-22 24T28 60z" fill="#4b4257"/><path d="M28 38q4-16 22-16t22 16q-8 6-14 0q-8 7-16 0q-7 6-14 0z" fill="#fff"/><circle cx="40" cy="52" r="7" fill="#fff"/><circle cx="60" cy="52" r="7" fill="#fff"/>${olhos(41, 59, 53, 4)}<path d="M44 66q6-5 12 0l-6 6z" fill="#ffa9b8"/>` },
  { id: "macaco", nome: "macaco", artigo: "o", cor: "#a5dc6a", svg:
    `<circle cx="13" cy="50" r="13" fill="#7a4a2b"/><circle cx="87" cy="50" r="13" fill="#7a4a2b"/><circle cx="13" cy="50" r="7" fill="#eebd8f"/><circle cx="87" cy="50" r="7" fill="#eebd8f"/><circle cx="50" cy="49" r="37" fill="#7a4a2b"/><path d="M44 14q2-10 10-9q-2 5 3 8z" fill="#7a4a2b"/><path d="M50 32q10-10 20-1q9 10 1 22q8 6 5 15q-5 16-26 16T24 68q-3-9 5-15q-8-12 1-22q10-9 20 1z" fill="#eebd8f"/>${olhos(38, 62, 45, 5.5)}<circle cx="46" cy="59" r="1.800" fill="${TINTA}"/><circle cx="54" cy="59" r="1.800" fill="${TINTA}"/><path d="M36 67q14 14 28 0" fill="none" stroke="${TINTA}" stroke-width="2.800" stroke-linecap="round"/>` },
  { id: "coruja", nome: "coruja", artigo: "a", cor: "#6c7fd8", svg:
    `<path d="M16 34V8q14 2 22 12h24Q70 10 84 8v26z" fill="#8b5e3c"/><path d="M14 42Q14 18 50 18t36 24v20q0 32-36 32T14 62z" fill="#a9713f"/><path d="M30 74q20-14 40 0q-4 18-20 18T30 74z" fill="#f3dfb0"/><path d="M38 78l4 4 4-4M50 78l4 4 4-4M44 85l4 4 4-4" fill="none" stroke="#a9713f" stroke-width="2.400"/><circle cx="33" cy="44" r="18" fill="#f3dfb0"/><circle cx="67" cy="44" r="18" fill="#f3dfb0"/><circle cx="34" cy="44" r="11" fill="#fff"/><circle cx="66" cy="44" r="11" fill="#fff"/>${olhos(35, 65, 44, 7)}<path d="M43 54h14l-7 13z" fill="#ffb21f"/>` },
  { id: "cavalo", nome: "cavalo", artigo: "o", cor: "#f0a45a", svg:
    `<path d="M28 26L24 5q12 4 16 16zM72 26l4-21q-12 4-16 16z" fill="#8a4b26"/><path d="M26 40q0-24 24-24t24 24l-5 34q-3 20-19 20T31 74z" fill="#b5673a"/><path d="M42 6q18-4 20 10q0 12-6 24q-2-6-6-8q-2 6-8 8q2-10-2-18q-2-10 2-16z" fill="#4a2a1b"/>${olhos(35, 65, 46)}<rect x="28" y="64" width="44" height="31" rx="15.500" fill="#f0c79c"/><ellipse cx="41" cy="75" rx="3.200" ry="4.200" fill="#8a4b26"/><ellipse cx="59" cy="75" rx="3.200" ry="4.200" fill="#8a4b26"/>${boca(50, 85)}` },
];
export const bicho = (id: string) => BICHOS.find((b) => b.id === id)!;

/** Capivara de lado (140x100), a mascote. `perna` alterna a corrida. */
export const capivara = (perna = 0, dormindo = false) => {
  const p = [[34, 50, 92, 106], [28, 58, 86, 112], [40, 46, 98, 100]][perna];
  return `<g fill="#7d4f2b">${p.map((x, i) => `<rect x="${x - 6}" y="66" width="13" height="${i % 2 ? 26 : 30}" rx="6"/>`).join("")}</g>
<path d="M14 58q0-32 36-32h26q6-16 24-17q4 0 8 3q22 2 24 18q2 18-12 20q-4 28-34 30H44Q14 80 14 58z" fill="#a9713f"/>
<path d="M26 70q24 12 56 4q-8 8-22 6H44q-12 0-18-10z" fill="#c48d57"/>
<ellipse cx="97" cy="12" rx="7" ry="8" fill="#7d4f2b"/><ellipse cx="98" cy="14" rx="3.500" ry="4.500" fill="#d99c78"/>
<path d="M118 14q14 4 14 17q0 14-12 17q-8-6-8-18q0-10 6-16z" fill="#8a5a33"/><ellipse cx="128" cy="24" rx="3" ry="2.200" fill="${TINTA}"/>
<path d="M130 39q-8 6-16 3" fill="none" stroke="${TINTA}" stroke-width="2.600" stroke-linecap="round"/>
${dormindo ? `<path d="M102 26q5 5 10 0" fill="none" stroke="${TINTA}" stroke-width="2.800" stroke-linecap="round"/>` : `<circle cx="107" cy="24" r="4.500" fill="${TINTA}"/><circle cx="108.500" cy="22.500" r="1.600" fill="#fff"/>`}
<circle cx="103" cy="36" r="5" fill="#ff8f7a" opacity=".5"/>`;
};

export const FRUTAS: { id: string; nome: string; plural: string; svg: string }[] = [
  { id: "manga", nome: "manga", plural: "mangas", svg: `<path d="M52 22c26-4 38 14 34 36S62 92 42 88 10 70 16 50s18-24 36-28z" fill="#ffb21f"/><path d="M52 22c26-4 38 14 34 36q-10-22-34-36z" fill="#f0683c"/><path d="M52 24q-2-10 4-16" stroke="#7a4a2b" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M56 14q14-12 26-2q-12 10-26 2z" fill="#58b34a"/>` },
  { id: "melancia", nome: "melancia", plural: "melancias", svg: `<path d="M6 40h88q-4 46-44 46T6 40z" fill="#2f8f55"/><path d="M13 40h74q-4 37-37 37T13 40z" fill="#eaf7d2"/><path d="M18 40h64q-4 31-32 31T18 40z" fill="#f0504a"/><g fill="${TINTA}"><ellipse cx="36" cy="50" rx="2.500" ry="4"/><ellipse cx="50" cy="58" rx="2.500" ry="4"/><ellipse cx="64" cy="50" rx="2.500" ry="4"/></g>` },
  { id: "morango", nome: "morango", plural: "morangos", svg: `<path d="M50 94C24 78 12 56 18 38s22-14 32-8c10-6 26-10 32 8S76 78 50 94z" fill="#e8413f"/><path d="M50 32L28 34l10-10-8-10 16 4 4-12 4 12 16-4-8 10 10 10z" fill="#4aa548"/><g fill="#ffd98a"><circle cx="34" cy="48" r="2.600"/><circle cx="50" cy="46" r="2.600"/><circle cx="66" cy="48" r="2.600"/><circle cx="42" cy="62" r="2.600"/><circle cx="58" cy="62" r="2.600"/><circle cx="50" cy="76" r="2.600"/></g>` },
  { id: "banana", nome: "banana", plural: "bananas", svg: `<path d="M22 14q8-4 10 4q4 40 52 46q8 2 5 10q-22 20-50 4T22 14z" fill="#ffd84a"/><path d="M22 14q8-4 10 4l-9 6zM84 64q8 2 5 10l-9-3z" fill="#7a4a2b"/><path d="M30 34q6 34 46 40" fill="none" stroke="#e0a800" stroke-width="3" stroke-linecap="round"/>` },
];

export const svg = (corpo: string, vb = "0 0 100 100", w = 200, h = 200) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${h}">${corpo}</svg>`;
export const uri = (s: string) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s);
export const imagem = (s: string) => new Promise<HTMLImageElement>((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = uri(s); });
