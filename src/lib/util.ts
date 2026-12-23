export const sorteia = <T,>(l: readonly T[]) => l[Math.floor(Math.random() * l.length)];
export function embaralha<T>(l: readonly T[]): T[] {
  const r = [...l];
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
}
export const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));
export const instalado = () => matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
