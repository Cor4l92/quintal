<div align="center">

<img src="public/icone-192.png" width="112" alt="Ícone do Quintal: uma capivara com uma manga na cabeça">

# Quintal

**Um app infantil para colorir, brincar e assistir, que as crianças não conseguem fechar sem querer.**

Instala no iPhone pelo Safari, funciona sem internet e não tem anúncio próprio.

<img src="docs/prints/telas.png" alt="Telas do app: início, colorir, folha branca e o jogo Pula, Capivara!">

</div>

## Por que existe

Criança pequena com celular na mão minimiza o app, troca de vídeo e sai da tela o tempo todo. O Quintal junta pintura, jogos e vídeos em um lugar só e tranca a criança na brincadeira escolhida. Para sair, só com o rosto ou a senha de um adulto.

## O que tem

| Pintar | Jogar |
| :---: | :---: |
| <img src="docs/prints/colorir.gif" width="240" alt="Borboleta sendo pintada com o balde de tinta"> | <img src="docs/prints/pular.gif" width="240" alt="Capivara pulando moitas e pegando frutas"> |
| Balde, pincel que não sai da linha, carimbos e arco-íris | Um toque pula, dois toques pulam mais alto. Ninguém perde |

- **Colorir:** 12 desenhos, com desfazer e galeria guardada no aparelho.
- **Folha branca:** desenho livre, com mais de um dedo ao mesmo tempo.
- **Bichos:** 12 bichos com som de verdade e o jogo "Quem faz esse som?".
- **Mais jogos:** balões, memória, quebra-cabeça (até com os desenhos da criança), sombras, contar e xilofone.
- **Vídeos:** lista escolhida a dedo no player oficial do YouTube. Os pais escondem ou incluem vídeos.

<div align="center"><img src="docs/prints/brincadeiras.png" width="720" alt="Telas dos jogos Bichos, Memória e Sombras"></div>

## Para os pais

<img src="docs/prints/trava.png" width="380" align="right" alt="Aviso de trancar a tela e abertura com Face ID">

- **Cadeado:** prende em uma tela. Recarregar ou reabrir o app não solta.
- **Face ID:** abre o cadeado, a área dos pais e o app. Uma senha de 4 números fica de reserva.
- **Tempo por dia:** quando acaba, a capivara vai dormir.

> [!IMPORTANT]
> Nenhum site ou app consegue impedir o iPhone de minimizar. Para isso, use junto o **Acesso Guiado** do próprio iPhone (Ajustes, Acessibilidade). O passo a passo está na área dos pais.

<br clear="right">

## Privacidade

Desenhos, ajustes e a senha de 4 números ficam só no aparelho. Não há cadastro, banco de dados nem rastreador. O rosto é conferido pelo iPhone e nunca chega ao app. A exceção são os vídeos: eles vêm do YouTube, que pode mostrar anúncio e registrar o acesso.

## Como funciona

```mermaid
flowchart LR
  C[Arquivos do app<br>no Cloudflare] -->|instala uma vez| A[iPhone]
  A --> D[(Desenhos e ajustes<br>no aparelho)]
  A -->|vídeos| E[YouTube]
```

| Parte | Tecnologia |
| --- | --- |
| App | React, TypeScript e Vite, sem biblioteca de interface |
| Desenhos e bichos | SVG próprio, escrito em código |
| Pintura e jogo de pular | Canvas |
| Sem internet | Service worker (guarda os arquivos do app no aparelho) |
| Face ID | WebAuthn, usado como cadeado local |
| Hospedagem | Cloudflare Workers, no plano gratuito, só arquivos |

```text
src/App.tsx        telas, trava e tempo de uso
src/arte/          bichos, desenhos de colorir e cenas
src/jogos/         um arquivo por brincadeira
src/lib/           som, vídeos, Face ID e dados guardados
src/telas/         início, vídeos, senha e área dos pais
testes/            testes no navegador e geração dos prints
```

## Rodar no seu computador

Precisa do Node 22 ou mais novo.

```bash
npm install
npm run dev
```

### Testes

Usam o Google Chrome em tamanho de iPhone, com Face ID simulado. Se ele não estiver em `/usr/bin/google-chrome`, informe o caminho em `CHROME`.

```bash
npm run build
npm run teste
```

### Publicar o seu

```bash
npx wrangler@4 login
npm run publicar
```

O endereço aparece no final. Ele é aberto: quem tiver o link usa o app, mas cada aparelho guarda só os próprios desenhos. Como é um site comum, a pasta `dist` também funciona em qualquer outra hospedagem com HTTPS.

## Licença

[MIT](LICENSE): use, copie, mude e venda à vontade, mantendo o aviso de autoria. Os sons, a letra e os vídeos seguem as licenças abaixo.

## Créditos

- **Sons dos bichos:** [Freesound](https://freesound.org), todos em domínio público (CC0): 59245, 163459, 110011, 442906, 607245, 242664, 354132, 467762, 710300, 417823, 558396 e 269571.
- **Letra:** [Grandstander](https://fonts.google.com/specimen/Grandstander), licença OFL.
- **Vídeos:** pertencem aos seus canais. O projeto não tem ligação com eles nem com o YouTube, e nenhum vídeo é copiado para cá.

Se for usar isto em um produto, revise os termos do player do YouTube: o app segura os toques sobre o vídeo e bloqueia os links dele.
