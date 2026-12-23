import { mkdirSync } from "node:fs"; import { chromium, webkit } from "playwright-core";
export const U = process.env.ALVO ?? "http://localhost:4321/"; mkdirSync("testes/fotos", { recursive: true });
let ok = 0, mal = 0; export const ch = (n, v, x = "") => { v ? ok++ : mal++; console.log(v ? "✔" : "✖", n, v ? "" : x); };
export const fim = async (b) => { await b.close(); console.log(ok, "ok", mal, "falhas"); process.exit(mal ? 1 : 0); };
// MOTOR=webkit usa o motor do Safari.
export const abrir = () => process.env.MOTOR === "webkit" ? webkit.launch() : chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--no-sandbox", "--autoplay-policy=no-user-gesture-required"] });
/** Para testar um endereço que exige entrada: COOKIE="nome=valor". */
export async function entrar(c) { const m = process.env.COOKIE?.match(/^([^=]+)=(.+)$/); if (m) await c.addCookies([{ name: m[1], value: m[2], url: U, secure: true, httpOnly: true, sameSite: "Lax" }]); }
export async function pagina(b, { rosto = false,  w = 390, h = 844, estado = {}, tela = "" } = {}) {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, locale: "pt-BR", acceptDownloads: true });
  await entrar(c);
  await c.addInitScript((e) => { if (!localStorage.getItem("quintal:v1")) localStorage.setItem("quintal:v1", JSON.stringify(e)); }, { voz: false, ...estado });
  const p = await c.newPage(); if (rosto) p.cdp = await comRosto(p); p.erros = []; p.on("pageerror", (e) => p.erros.push(e.message)); p.on("console", (m) => { if (m.type() === "error" && !/youtube|ytimg|ERR_|doubleclick|google/i.test(m.text() + m.location().url)) p.erros.push(m.text()); });
  await p.goto(U + (tela ? "#/" + tela : "")); await p.locator("main").waitFor(); return p;
}
export async function comRosto(p) { const s = await p.context().newCDPSession(p); await s.send("WebAuthn.enable"); const { authenticatorId } = await s.send("WebAuthn.addVirtualAuthenticator", { options: { protocol: "ctap2", transport: "internal", hasUserVerification: true, hasResidentKey: true, isUserVerified: true, automaticPresenceSimulation: true } }); return { aceita: (v) => s.send("WebAuthn.setUserVerified", { authenticatorId, isUserVerified: v }) }; }
export const foto = (p, n) => p.screenshot({ path: `testes/fotos/${n}.png` });
export const lerEstado = (p) => p.evaluate(() => JSON.parse(localStorage.getItem("quintal:v1")));
export const senha = async (p, s) => { for (const n of s) await p.locator(".teclas").getByRole("button", { name: n, exact: true }).tap(); };
