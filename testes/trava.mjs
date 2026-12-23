import { abrir, ch, fim, foto, lerEstado, pagina, senha, U } from "./base.mjs";
const b = await abrir(), destrancar = (p) => p.getByRole("button", { name: "Destrancar" });
{ // Primeira vez: cria a senha, tranca, e só sai com ela.
  const p = await pagina(b); await p.locator("[data-tela=bichos]").tap(); await p.getByRole("button", { name: "Trancar nesta tela" }).tap();
  await senha(p, "1234"); await senha(p, "9999"); ch("senha diferente na confirmação pede de novo", await p.getByText("Não ficou igual").isVisible()); await senha(p, "4821"); await senha(p, "4821");
  await p.getByText("Trancar nesta tela?").waitFor(); await foto(p, "trancar"); await p.getByRole("button", { name: "Trancar", exact: true }).tap(); await destrancar(p).waitFor();
  ch("trancado: some o botão de início", !(await p.getByRole("button", { name: "Início" }).count()));
  await p.evaluate(() => { location.hash = "#/videos"; }); await p.reload(); await p.locator(".bicharada").waitFor(); ch("trancado: endereço e recarregar não tiram da tela", !!(await p.locator(".bicharada").count()));
  await p.goBack().catch(() => {}); if (!p.url().startsWith(U)) await p.goto(U); await p.locator(".bicharada").waitFor(); ch("trancado: fechar e abrir volta na mesma tela", true);
  await destrancar(p).tap(); await senha(p, "0000"); ch("senha errada não abre", await p.getByText("Senha errada").isVisible() && (await lerEstado(p)).trancado === "bichos"); await foto(p, "senha");
  for (let i = 0; i < 4; i++) await senha(p, "0000"); ch("5 erros: espera 30 s", await p.getByText(/Espere \d+ segundos/).isVisible() && await p.locator(".teclas button").first().isDisabled());
  await p.getByRole("button", { name: "Fechar" }).tap(); await destrancar(p).tap(); await senha(p, "4821"); await p.getByRole("button", { name: "Início" }).waitFor(); ch("senha certa destranca na mesma tela", !!(await p.locator(".bicharada").count()) && (await lerEstado(p)).trancado === null); ch("sem erro", !p.erros.length, p.erros.join());
}
{ // Trancado dentro de cada tela.
  for (const t of ["colorir", "folha", "videos", "pular", "quebra"]) { const p = await pagina(b, { estado: { senha: "4821", trancado: t } }); ch(`trancado em ${t}: sem início`, !(await p.getByRole("button", { name: "Início" }).count()) && await destrancar(p).isVisible());
    if (t === "videos") { await p.getByRole("button", { name: "Abrir o YouTube Kids" }).tap(); ch("YouTube Kids pede senha", await p.getByText("Senha dos pais").isVisible()); } await p.context().close(); }
  const p = await pagina(b, { estado: { trancado: "bichos" } }); ch("sem senha guardada nunca fica preso", !!(await p.locator(".canteiro").count()));
  await p.evaluate(() => { location.hash = "#/pais"; }); await p.reload(); ch("área dos pais não abre pelo endereço", !!(await p.locator(".canteiro").count()));
}
{ // Área dos pais, tempo e senha esquecida.
  const p = await pagina(b, { estado: { senha: "4821" } }); await p.getByRole("button", { name: "Pais", exact: true }).tap(); await p.getByRole("button", { name: "Esqueci a senha" }).tap();
  const [x, y] = (await p.locator(".senha h2").innerText()).match(/\d+/g).map(Number); await senha(p, String(x * y)); ch("conta certa deixa criar outra senha", await p.getByText("Crie uma senha").isVisible()); await senha(p, "1111"); await senha(p, "1111"); await p.getByText("Área dos pais").waitFor(); await foto(p, "pais");
  await p.getByRole("button", { name: "15 min" }).tap(); ch("limite guardado", (await lerEstado(p)).limite === 15);
  const inc = p.getByRole("button", { name: "Incluir vídeo" }); await p.getByLabel("Link do YouTube").fill("https://exemplo.com/x"); await inc.tap(); ch("link errado avisa", await p.getByText("Não reconheci").isVisible());
  await p.getByLabel("Link do YouTube").fill("https://youtu.be/abcdefghijk?t=3"); await p.getByLabel("Nome do vídeo").fill("Teste"); await inc.tap(); ch("vídeo incluído", (await lerEstado(p)).videosExtras[0]?.id === "abcdefghijk");
  await p.getByText("Peppa Pig").tap(); await p.locator("details[open] [role=switch]").first().tap(); ch("personagem escondido", (await lerEstado(p)).videosDesligados.length === 2); ch("pais sem rolagem lateral", await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await p.getByRole("button", { name: "Início" }).tap(); await p.locator("[data-tela=videos]").tap(); ch("lista de vídeos segue os ajustes", await p.getByText("Da família").isVisible() && !(await p.getByText("Peppa Pig").count()));
}
{ const dia = new Date().toLocaleDateString("sv"); const p = await pagina(b, { estado: { senha: "4821", limite: 15, usado: 899, dia } }); ch("antes do limite segue", !!(await p.locator(".canteiro").count())); await p.getByText("Hora de descansar").waitFor({ timeout: 9000 }); ch("acabou o tempo: tela de descanso", true); await foto(p, "descanso"); await p.reload(); ch("recarregar não escapa", await p.getByText("Hora de descansar").isVisible());
  await p.getByRole("button", { name: "Liberar mais 15" }).tap(); await senha(p, "4821"); await p.locator(".canteiro").waitFor(); ch("pais liberam mais tempo", true);
  const q = await pagina(b, { estado: { senha: "4821", limite: 15, usado: 5000, dia: "2020-01-01" } }); ch("no dia seguinte zera", !!(await q.locator(".canteiro").count())); }
await fim(b);
