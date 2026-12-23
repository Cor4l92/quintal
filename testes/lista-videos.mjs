// Toca cada vídeo da lista no player real e diz quais não abrem. Uso: ALVO=https://endereco/ node testes/lista-videos.mjs
import { readFileSync } from "node:fs"; import { abrir, entrar, U } from "./base.mjs";
const ids = process.argv.slice(2).length ? process.argv.slice(2) : [...readFileSync("src/lib/videos.ts", "utf8").matchAll(/id: "([\w-]{11})"/g)].map((m) => m[1]);
const b = await abrir(), c = await b.newContext({ locale: "pt-BR" }), _ = await entrar(c), fila = [...ids], ruins = [];
await c.route((u) => u.href === U + "vazio", (r) => r.fulfill({ contentType: "text/html", body: "<body></body>" }));
await Promise.all(Array.from({ length: 4 }, async () => { const p = await c.newPage(); for (let id; (id = fila.shift());) {
  await p.goto(U + "vazio"); const r = await p.evaluate((id) => new Promise((ok) => { const f = document.createElement("iframe"), O = "https://www.youtube-nocookie.com"; f.width = 400; f.height = 225; f.allow = "autoplay"; f.src = `${O}/embed/${id}?enablejsapi=1&autoplay=1&mute=1&origin=${encodeURIComponent(location.origin)}`; const s = setInterval(() => f.contentWindow.postMessage('{"event":"listening","id":1,"channel":"widget"}', O), 300);
    addEventListener("message", (e) => { let d; try { d = JSON.parse(e.data); } catch { return; } if (d.event === "onError") { clearInterval(s); ok("erro " + d.info); } else if (d.info?.playerState === 1) { clearInterval(s); ok("toca"); } }); setTimeout(() => { clearInterval(s); ok("sem resposta"); }, 12000); document.body.append(f); }), id);
  if (r !== "toca") ruins.push(`${id} ${r}`); } }));
await b.close(); console.log(ids.length - ruins.length, "tocam;", ruins.length, "não:", ruins.join(", ")); process.exit(ruins.length ? 1 : 0);
