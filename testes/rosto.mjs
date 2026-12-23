// Face ID com o aparelho simulado do Chrome.
import { abrir, ch, fim, foto, lerEstado, pagina, senha } from "./base.mjs";
const b = await abrir();
{
  const p = await pagina(b, { rosto: true, tela: "bichos" }); await p.getByRole("button", { name: "Trancar nesta tela" }).tap(); await senha(p, "4821"); await senha(p, "4821"); await p.getByText("Usar o Face ID?").waitFor(); await foto(p, "rosto"); await p.getByRole("button", { name: "Ligar o Face ID" }).tap(); await p.getByRole("button", { name: "Trancar", exact: true }).tap(); ch("cadastra o Face ID", !!(await lerEstado(p)).rosto);
  await p.cdp.aceita(false); await p.getByRole("button", { name: "Destrancar" }).tap(); await p.waitForTimeout(700); ch("rosto errado não abre e deixa os números", (await lerEstado(p)).trancado === "bichos" && await p.getByText("Senha dos pais").isVisible()); await foto(p, "rosto-senha");
  await p.cdp.aceita(true); await p.getByRole("button", { name: "Usar Face ID" }).tap(); await p.getByRole("button", { name: "Início" }).waitFor(); ch("rosto certo destranca", (await lerEstado(p)).trancado === null);
  await p.reload(); const ab = p.getByRole("button", { name: "Abrir com Face ID" }); await ab.waitFor(); ch("ao abrir, o app espera o rosto", !(await p.locator(".bicharada").count())); await foto(p, "porta"); await p.cdp.aceita(false); await ab.tap(); await p.waitForTimeout(500); await senha(p, "4821"); await p.locator(".bicharada").waitFor(); ch("ao abrir, os 4 números servem de reserva", true);
  await p.cdp.aceita(true); await p.getByRole("button", { name: "Início" }).tap(); await p.getByRole("button", { name: "Pais", exact: true }).tap(); await p.getByText("Área dos pais").waitFor(); await p.getByRole("switch", { name: /ao abrir/ }).tap(); await p.reload(); ch("dá para não pedir ao abrir", !!(await p.locator(".canteiro").count())); ch("sem erro", !p.erros.length, p.erros.join()); }
await fim(b);
