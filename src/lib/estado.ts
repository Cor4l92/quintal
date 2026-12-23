import { useSyncExternalStore } from "react";

export interface VideoExtra { id: string; titulo: string }
export interface Estado {
  /** Senha de 4 números criada pelos pais. Fica só neste aparelho. */
  senha: string | null;
  /** Chave do Face ID deste aparelho. null = desligado. */
  rosto: string | null;
  pedirAoAbrir: boolean;
  /** Tela em que as crianças estão trancadas. null = destrancado. */
  trancado: string | null;
  som: boolean;
  voz: boolean;
  /** Minutos por dia. 0 = sem limite. */
  limite: number;
  /** Minutos a mais liberados hoje pelos pais. */
  extra: number;
  dia: string;
  usado: number;
  videosDesligados: string[];
  videosExtras: VideoExtra[];
  seguir: boolean;
  viuDica: boolean;
}
const CHAVE = "quintal:v1";
export const hoje = () => new Date().toLocaleDateString("sv");
const inicial: Estado = { senha: null, rosto: null, pedirAoAbrir: true, trancado: null, som: true, voz: true, limite: 0, extra: 0, dia: hoje(), usado: 0, videosDesligados: [], videosExtras: [], seguir: true, viuDica: false };

function ler(): Estado {
  try { return { ...inicial, ...JSON.parse(localStorage.getItem(CHAVE) ?? "{}") }; } catch { return inicial; }
}
let atual = ler();
// Sem senha não existe trava: evita ficar preso se o armazenamento vier incompleto.
if (!atual.senha) atual = { ...atual, trancado: null };
const ouvintes = new Set<() => void>();
export const estado = () => atual;
export function mudar(parte: Partial<Estado>) {
  atual = { ...atual, ...parte };
  try { localStorage.setItem(CHAVE, JSON.stringify(atual)); } catch { /* modo privado: vale só nesta visita */ }
  ouvintes.forEach((f) => f());
}
export const useEstado = () => useSyncExternalStore((f) => { ouvintes.add(f); return () => ouvintes.delete(f); }, estado);

/** Soma tempo de uso e zera quando vira o dia. */
export function contarTempo(segundos: number) {
  const d = hoje();
  if (atual.dia !== d) mudar({ dia: d, usado: 0, extra: 0 });
  else mudar({ usado: atual.usado + segundos });
}
export const acabouTempo = (e: Estado) => e.limite > 0 && e.dia === hoje() && e.usado >= (e.limite + e.extra) * 60;
