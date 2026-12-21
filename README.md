# Proposta de marketing · Wizzer Incorporadora

Página interativa, em formato de apresentação, com a proposta de prestação de serviços de marketing para a Wizzer Incorporadora: serviços, atendimento, comparação dos três planos, campanhas sob demanda, projetos extras, condições e um resumo do plano para copiar.

## Publicar na Vercel

1. Crie um repositório no GitHub e envie o conteúdo desta pasta (o `.gitignore` já deixa de fora `node_modules`, `dist` e as capturas).
2. Na Vercel, **Add New → Project**, importe o repositório e confirme. O `vercel.json` já define: framework Vite, `npm ci`, `npm run build`, saída em `dist/`.
3. Nenhuma variável de ambiente é necessária.

A página tem `noindex` no `index.html`, para não aparecer em buscadores. Retire a meta `robots` se quiser que seja indexada.

## Rodar

```powershell
npm install
npm run dev        # http://localhost:5910
npm run build      # gera dist/
npm run preview    # serve dist/ em http://localhost:5911
```

## Testes e capturas

```powershell
npm test                                   # Playwright (Edge instalado); sobe build + preview na 5911
node tests/shots.mjs http://localhost:5911/  # capturas por seção nos 9 viewports, em evidencias/screenshots
```

O relatório HTML do Playwright fica em `evidencias/playwright-report`, os resultados em `evidencias/resultados.json` e o resumo em `evidencias/RELATORIO.md`.

## Onde mudar o conteúdo

Todo o texto, preço e regra vem de um arquivo só: `src/data/proposta.ts` (planos, tabela de comparação, limites, serviços, atendimento, campanhas, projetos extras, condições, perguntas, navegação e capítulos). A comparação de desktop, tablet e celular lê a mesma fonte.

## Ilustrações

Os desenhos são figuras isométricas de linha feitas com o motor Hairline (`public/hairline/kernel.js`, sem alterações):

- `public/hairline/cena.js`: montador de cenas com sólidos arredondados (ordem de pintura pela profundidade, teste de ponteiro na pose de repouso, montagem peça por peça).
- `public/hairline/figuras.js`: uma figura por capítulo ou item (quadra, estúdio, pranchas, calendário, maquete, barras, módulos, atendimento, giratório, tela, núcleo, esteira, estande, documentos).
- `public/hairline/pavimentos.js`: o prédio das campanhas.

Cada figura monta quando entra na tela e responde ao ponteiro: a parte apontada se destaca e o nome dela aparece no canto.

## Ícones

Material Symbols Outlined (Google Fonts, Apache 2.0), peso 300, baixados para `src/icons/*.svg` e embutidos pelo componente `Icone`. A página não faz nenhuma requisição externa.

## Tecnologia

Vite 5, React 18, TypeScript, Motion (`motion/react`) para transições, CSS com variáveis, container queries e media queries.

## Apresentação

A página funciona como uma apresentação: não tem cabeçalho, rodapé nem botões que saltam para seções. Avance rolando ou com → / Page Down, volte com ← / Page Up. O índice 01–08 à direita mostra o capítulo atual.

## Tipografia

O par é Neue Haas Grotesk (títulos e interface) com Reckless (texto). As duas são fontes comerciais. A página as usa pelo nome quando estão instaladas no computador ou licenciadas e servidas pelo projeto. Sem elas, entram Inter Tight e Newsreader (Google Fonts, OFL), que já vêm em `public/fonts`.

## Créditos

Ilustrações desenhadas para esta proposta com o motor Hairline (Lucas Markes). Nenhum desenho representa um empreendimento da Wizzer. Ícones: Material Symbols, Google Fonts (Apache 2.0).
