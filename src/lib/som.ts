import { estado } from "./estado";

let ctx: AudioContext | null = null;
const amostras = new Map<string, AudioBuffer>();
let tocando: AudioBufferSourceNode | null = null;

/** O iPhone só libera som depois de um toque; chamado em todo toque na tela. */
export function acordarSom() {
  if (!ctx) {
    try {
      // Sem isto o app fica mudo quando a chave lateral do iPhone está no silencioso.
      const sessao = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
      if (sessao) sessao.type = "playback";
      ctx = new AudioContext();
    } catch { return; }
  }
  if (ctx.state !== "running") void ctx.resume().catch(() => {});
}
function tom(freq: number, dur: number, tipo: OscillatorType = "sine", vol = 0.25, ate = freq, atraso = 0) {
  if (!ctx || !estado().som) return;
  const t = ctx.currentTime + atraso, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = tipo; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, ate), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + 0.02);
}
export const sons = {
  toque: () => tom(520, 0.08, "triangle", 0.12, 660),
  tinta: () => tom(320, 0.16, "sine", 0.22, 720),
  estouro: () => { tom(900, 0.09, "square", 0.1, 140); tom(1500, 0.05, "triangle", 0.16, 300); },
  pulo: () => tom(260, 0.22, "triangle", 0.22, 720),
  tropeco: () => tom(240, 0.28, "sawtooth", 0.09, 90),
  fruta: () => { tom(780, 0.09, "sine", 0.22); tom(1170, 0.14, "sine", 0.22, 1170, 0.07); },
  acerto: () => [523, 659, 784].forEach((f, i) => tom(f, 0.18, "triangle", 0.2, f, i * 0.09)),
  quase: () => tom(300, 0.18, "sine", 0.14, 240),
  festa: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tom(f, 0.24, "triangle", 0.2, f, i * 0.12)),
  nota: (f: number) => { tom(f, 0.9, "sine", 0.32); tom(f * 4, 0.25, "sine", 0.07); },
};

/** Som real do bicho. Arquivos em public/sons, domínio público (CC0). */
export async function somDoBicho(id: string) {
  acordarSom();
  if (!ctx || !estado().som) return;
  try {
    let b = amostras.get(id);
    if (!b) { b = await ctx.decodeAudioData(await (await fetch(`/sons/${id}.mp3`)).arrayBuffer()); amostras.set(id, b); }
    try { tocando?.stop(); } catch { /* já tinha acabado */ }
    tocando = ctx.createBufferSource(); tocando.buffer = b; tocando.connect(ctx.destination); tocando.start();
  } catch { /* sem o som, o bicho continua respondendo ao toque */ }
}

export function falar(texto: string, interrompe = true) {
  if (!estado().voz || !("speechSynthesis" in window)) return;
  if (interrompe) speechSynthesis.cancel();
  const f = new SpeechSynthesisUtterance(texto);
  f.lang = "pt-BR"; f.rate = 0.92; f.pitch = 1.15;
  const voz = speechSynthesis.getVoices().find((v) => v.lang.replace("_", "-") === "pt-BR");
  if (voz) f.voice = voz;
  speechSynthesis.speak(f);
}
export const calar = () => { if ("speechSynthesis" in window) speechSynthesis.cancel(); try { tocando?.stop(); } catch { /* nada tocando */ } };
