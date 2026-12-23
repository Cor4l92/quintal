// Desenhos das crianças, guardados só neste aparelho (IndexedDB).
export interface Arte { id: string; desenho: string; tinta: Blob; pronta: Blob; largura: number; altura: number; em: number }
let banco: Promise<IDBDatabase> | null = null;
const abrir = () => banco ??= new Promise((ok, erro) => {
  const r = indexedDB.open("quintal", 1);
  r.onupgradeneeded = () => r.result.createObjectStore("artes", { keyPath: "id" });
  r.onsuccess = () => ok(r.result); r.onerror = () => { banco = null; erro(r.error); };
});
async function usar<T>(modo: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const t = (await abrir()).transaction("artes", modo), r = f(t.objectStore("artes"));
  return new Promise((ok, erro) => { t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => erro(t.error); });
}
// O Safari pode recusar Blob no banco, então a imagem vai como bytes.
type Guardada = Omit<Arte, "tinta" | "pronta"> & { tinta: ArrayBuffer; pronta: ArrayBuffer };
const png = (b: ArrayBuffer) => new Blob([b], { type: "image/png" });
export async function guardarArte(a: Arte) {
  const g: Guardada = { ...a, tinta: await a.tinta.arrayBuffer(), pronta: await a.pronta.arrayBuffer() };
  await usar("readwrite", (s) => s.put(g));
}
export const apagarArte = (id: string) => usar("readwrite", (s) => s.delete(id));
export const listarArtes = async (): Promise<Arte[]> => (await usar<Guardada[]>("readonly", (s) => s.getAll())).map((g) => ({ ...g, tinta: png(g.tinta), pronta: png(g.pronta) })).sort((a, b) => b.em - a.em);
