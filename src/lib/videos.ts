export interface Video { id: string; titulo: string }
export interface Canal { id: string; nome: string; cor: string; videos: Video[] }
// Todos conferidos em 23/12/2026: canal da própria marca e permissão para tocar fora do YouTube.
export const CANAIS: Canal[] = [
  { id: "galinha", nome: "Galinha Pintadinha", cor: "#2f6fd0", videos: [
    { id: "1i7p0vTGcBk", titulo: "Galinha Pintadinha" }, { id: "59GM_xjPhco", titulo: "Pintinho Amarelinho" }, { id: "Fn9adh4HWUU", titulo: "Upa Cavalinho" },
    { id: "orxxp-3gBiE", titulo: "Mariana" }, { id: "pH8Oo6ZoTpI", titulo: "Tudo é Grande no Elefante" }, { id: "ei2-RjJDBHc", titulo: "Parabéns da Galinha" }, { id: "5P8GcCpmGYQ", titulo: "Álbum completo (30 min)" }] },
  { id: "bita", nome: "Mundo Bita", cor: "#e8702a", videos: [
    { id: "cjONzZPJONc", titulo: "Fazendinha" }, { id: "9WFYuIu7BKA", titulo: "Viajar pelo Safari" }, { id: "iY91JoMWQoM", titulo: "Fundo do Mar" },
    { id: "vgnOAmHHMjg", titulo: "Cheguei no Mundo Bita!" }, { id: "8b8MX2TpCaQ", titulo: "Bita e os Animais (27 min)" }] },
  { id: "palavra", nome: "Palavra Cantada", cor: "#c23b7a", videos: [
    { id: "x5Dm5FcvIOw", titulo: "Sopa" }, { id: "CaTXgmHyMSk", titulo: "Lavar as Mãos" }, { id: "zt93UvnesEc", titulo: "O Leãozinho" }, { id: "e7l0ADonP78", titulo: "Tartaruga e o Lobo" }, { id: "1IVHsvPqEkA", titulo: "Para Brincar (30 min)" }] },
  { id: "bobzoom", nome: "Bob Zoom", cor: "#1d8a6b", videos: [
    { id: "MgG13r2fVOw", titulo: "Pula Pipoquinha" }, { id: "QjiVtkXxHrI", titulo: "Tema do Bob Zoom" }, { id: "Afyqyi1nyIY", titulo: "15 sucessos (30 min)" }] },
  { id: "patati", nome: "Patati Patatá", cor: "#c9382f", videos: [
    { id: "jvX9eozwbtU", titulo: "Superfantástico" }, { id: "kUH15yq6Eto", titulo: "Piuí Abacaxi" }, { id: "fLFacU8tKT0", titulo: "Comer Comer" }] },
  { id: "cocorico", nome: "Cocoricó", cor: "#8a5a1d", videos: [
    { id: "9USjeZDzTOM", titulo: "Piquenique no Quintal" }, { id: "DjHPC-dEd8o", titulo: "Chuva, Chuvisco, Chuvarada" }] },
  { id: "bluey", nome: "Bluey", cor: "#3f6fb5", videos: [
    { id: "4CPAYM-0ck4", titulo: "Escove Esses Dentinhos (31 min)" }, { id: "IYypWFevh0k", titulo: "Trabalho em Equipe (29 min)" }, { id: "PJ8gsts2f1I", titulo: "Juntos, a Gente Consegue (31 min)" }] },
  { id: "luna", nome: "O Show da Luna", cor: "#7a4fc0", videos: [
    { id: "CWI9j6LSmEk", titulo: "De onde vem a água do rio?" }, { id: "a1FH9ccobkc", titulo: "Como os cães ouvem?" }, { id: "ordK4gULMKA", titulo: "Açaí" }] },
  { id: "monica", nome: "Turma da Mônica", cor: "#b3322c", videos: [
    { id: "JKFz_HX2ZVY", titulo: "Patinando na cera" }, { id: "vySGgwXfvKA", titulo: "Como atravessar a sala" }] },
  { id: "pocoyo", nome: "Pocoyo", cor: "#1f86b8", videos: [
    { id: "D6CV3MFCSrA", titulo: "Transbordando de sujeira" }, { id: "0hOH3DyF-qg", titulo: "12 contos (16 min)" }, { id: "T2F5tHqMyC4", titulo: "Episódios 1 a 4 (25 min)" }] },
  { id: "peppa", nome: "Peppa Pig", cor: "#d14f80", videos: [
    { id: "GX3pfVLohuo", titulo: "Casas e castelos (2 h)" }, { id: "HK6s92pGrbI", titulo: "Vários episódios (2 h)" }] },
];
export const capa = (id: string) => `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;

/** Aceita link do YouTube (normal, curto, shorts, YouTube Kids) ou o código do vídeo. */
export function codigoDoVideo(texto: string): string | null {
  const t = texto.trim();
  if (/^[\w-]{11}$/.test(t)) return t;
  try {
    const u = new URL(/^https?:/.test(t) ? t : "https://" + t), h = u.hostname.replace(/^(www|m|music)\./, "");
    const id = h === "youtu.be" ? u.pathname.slice(1) : /^(youtube|youtubekids|youtube-nocookie)\.com$/.test(h) ? u.searchParams.get("v") ?? u.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)/)?.[1] : null;
    return id && /^[\w-]{11}$/.test(id) ? id : null;
  } catch { return null; }
}
