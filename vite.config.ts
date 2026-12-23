import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

/** Lista os arquivos prontos dentro do sw.js para o app abrir sem internet. */
const semInternet = (): Plugin => ({
  name: "sem-internet", apply: "build",
  closeBundle() {
    const arquivos = readdirSync("dist", { recursive: true, withFileTypes: true }).filter((f) => f.isFile())
      .map((f) => join(f.parentPath, f.name).replace(/^dist/, "")).filter((f) => !/^\/(sw\.js|_headers|index\.html)$/.test(f)).sort();
    const h = createHash("sha256");
    for (const f of [...arquivos, "/index.html"]) h.update(readFileSync("dist" + f));
    writeFileSync("dist/sw.js", readFileSync("dist/sw.js", "utf8").replace("__VERSAO__", h.digest("hex").slice(0, 12)).replace("[/*ARQUIVOS*/]", JSON.stringify(["/", ...arquivos])));
  },
});
export default defineConfig({ plugins: [react(), semInternet()], build: { target: "safari16", assetsInlineLimit: 0 } });
