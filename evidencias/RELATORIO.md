# Relatório de validação · Proposta Wizzer

Data: 21/12/2026. Build de produção (`npm run build`) servido por `vite preview` na porta 5911, testado com Playwright no Microsoft Edge instalado.

## Resultado

**54 testes, 54 aprovados** (`npx playwright test`, 52 s). Detalhes em `playwright-report/index.html` e `resultados.json`.

| Grupo | O que verifica |
| --- | --- |
| Responsividade | Sem rolagem horizontal e sem elementos fora da tela em 1920×1080, 1440×900, 1280×800, 1024×768, 768×1024, 430×932, 390×844, 360×800 e 320×700, mais 12 larguras intermediárias; título da abertura cabe; nenhum texto abaixo de 13px. |
| Comparação | Desktop: colunas alinhadas aos cabeçalhos dos planos. Tablet: um bloco contínuo por pacote, categoria escrita uma vez, sem repetir o nome do plano. Celular (430, 390, 360, 320): grupos por categoria com as três células empilhadas. Modos Visão geral (7 itens), Comparação completa (11) e Mostrar diferenças (9), reversíveis e por teclado; Detalhes por linha; limites dos pacotes. |
| Planos e URL | `?plano=basico\|profissional\|estrategico` atualiza comparação e resumo; carregamento direto; parâmetro inválido limpo sem erro; voltar e avançar do navegador. |
| Resumo | Copiar resumo com o texto certo e confirmação; mensagem de erro quando o navegador recusa a cópia. |
| Navegação | Links do menu e botão persistente "Comparar planos"; menu do celular abre, navega e fecha com Escape; todos os links internos têm destino; nenhum `mailto:` ou `tel:`. |
| Conteúdo interativo | Serviços (abas no desktop, células expansíveis no celular), perguntas frequentes, projetos extras, campanhas (o prédio ganha pavimentos conforme a opção). |
| Ilustrações | Nenhuma `<img>` na página; todas as figuras Hairline montam, têm descrição acessível e respondem ao ponteiro. |
| Ícones | Ícones da interface são SVG do Material Symbols embutidos; nenhuma requisição para fora de localhost. |
| Técnicos | Sem erros de console, de JavaScript ou recursos que falham; movimento reduzido mostra todo o conteúdo; um h1, título em todas as seções, foco visível. |

## Capturas

`screenshots/<viewport>/`: página inteira e cada capítulo (abertura, serviços, atendimento, planos, comparação completa, campanhas, projetos extras, condições, encerramento) nos 9 viewports. `screenshots/transicao/`: quadros da transição entre capítulos no desktop.

## Problemas encontrados e corrigidos nesta rodada

- Comparação no tablet repetia o nome do plano em cada categoria: refeita como uma coluna contínua por pacote.
- Em 320px o cabeçalho da comparação passava 8px da tela (botão "Selecionar" com ícone não encolhia): em colunas abaixo de 380px o ícone some e o espaçamento aperta.
- Em 430px a marca do cabeçalho quebrava em quatro linhas: a primeira linha agora some até 479px.
- Capa: com o título em largura total, o desenho ficava com 236px de altura; a capa virou duas colunas (título à esquerda, conjunto de torres à direita, fatos embaixo).
- As linhas de nível da capa cruzavam o título: ficam só atrás do desenho.
- Teste de navegação falhava porque o cabeçalho se recolhe depois de cada clique: o teste volta ao topo antes de clicar.

## Gates de design (tasteskill)

`lint.mjs` e `inspect.mjs` rodaram no build. Pendências que ficam por decisão do briefing, não por descuido:

- Linhas finas e numeração 01–08 dos capítulos: vêm da referência enviada (índice de slides e traço arquitetônico).
- "Poucas imagens": o pedido foi trocar as fotografias por ilustrações Hairline; o inspetor não conta SVG.
- Títulos com mais de duas linhas em 768 e 390px: o texto do título principal foi definido no briefing.
- Nomes dos capítulos invisíveis com movimento reduzido: são as legendas do indicador lateral, que aparecem ao apontar ou focar.
- Contraste de "Visão geral": falso positivo; o texto escuro fica sobre a pílula bronze, que o inspetor não enxerga por ser uma camada irmã.

## Limitações

- O `look.mjs` do Hairline validou só a figura dos pavimentos. As figuras novas foram conferidas numa folha de contato e nas capturas, não pelo validador do pacote.
- O servidor de desenvolvimento (porta 5910) chegou a servir uma folha de estilo antiga depois de uma regravação grande do CSS; as capturas e os testes desta rodada usam o build de produção.
- Não houve teste em aparelho físico; o celular foi emulado no Edge.
