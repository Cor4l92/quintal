// Serve dist/ com os mesmos cabeçalhos da produção.
import { createServer } from "node:http"; import { readFile } from "node:fs/promises"; import { readFileSync } from "node:fs"; import { extname } from "node:path";
const T = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".mp3": "audio/mpeg", ".png": "image/png", ".webmanifest": "application/manifest+json" };
const H = Object.fromEntries(readFileSync("dist/_headers", "utf8").split(/^\/assets/m)[0].split("\n").filter((l) => /^\s+\S+:/.test(l)).map((l) => { const [k, ...v] = l.trim().split(":"); return [k, v.join(":").trim()]; }));
createServer(async (q, r) => {
  const p = decodeURIComponent(new URL(q.url, "http://x").pathname); let f = "dist" + (p === "/" || p.includes("..") ? "/index.html" : p), b;
  try { b = await readFile(f); } catch { f = "dist/index.html"; b = await readFile(f); }
  r.writeHead(200, { ...H, "Content-Type": T[extname(f)] ?? "application/octet-stream" }); r.end(b);
}).listen(4321, () => console.log("http://localhost:4321"));
