import { expect, test, type Page } from "@playwright/test";

/* ------------------------------------------------------------------ */
/* utilidades                                                          */
/* ------------------------------------------------------------------ */

const VIEWPORTS: [string, number, number][] = [
  ["1920x1080", 1920, 1080],
  ["1440x900", 1440, 900],
  ["1280x800", 1280, 800],
  ["1024x768", 1024, 768],
  ["768x1024", 768, 1024],
  ["430x932", 430, 932],
  ["390x844", 390, 844],
  ["360x800", 360, 800],
  ["320x700", 320, 700],
];
/** Larguras intermediárias, nas mudanças de layout (cabeçalho 1100, serviços 900, comparação 880/560 de container). */
const INTERMEDIARIAS = [1100, 1099, 960, 900, 899, 820, 700, 699, 600, 560, 559, 480];

async function percorrer(page: Page) {
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  const vh = page.viewportSize()!.height;
  for (let y = 0; y < h; y += Math.round(vh * 0.7)) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await page.waitForTimeout(60);
  }
}

async function semOverflow(page: Page) {
  return page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const sw = document.documentElement.scrollWidth;
    // elementos visíveis que passam da borda direita (ignora o que está dentro de recortes intencionais)
    const fora: string[] = [];
    document.querySelectorAll<HTMLElement>("main *, header *, footer *").forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return;
      if (el.closest(".hl, .hero__media, .rodape__foto, .servicos__foto, .camp__faixa, .ext__foto, .atend__bloco--presencial, .fim__tira")) return;
      if (r.right > vw + 1 || r.left < -1) fora.push(`${el.tagName.toLowerCase()}.${el.className}`.slice(0, 80));
    });
    return { vw, sw, fora: fora.slice(0, 8) };
  });
}

const linhas = (page: Page) => page.locator(".cmp__body [role='row']");

/* ------------------------------------------------------------------ */
/* responsividade                                                      */
/* ------------------------------------------------------------------ */

test.describe("responsividade", () => {
  for (const [nome, w, h] of VIEWPORTS) {
    test(`sem rolagem horizontal nem texto cortado em ${nome}`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await page.goto("/");
      await percorrer(page);
      const r = await semOverflow(page);
      expect(r.sw, `scrollWidth ${r.sw} > viewport ${r.vw}`).toBeLessThanOrEqual(r.vw);
      expect(r.fora, "elementos fora da tela").toEqual([]);
      // as duas linhas do título cabem inteiras
      const titulo = await page.locator(".hero__titulo").evaluate((el) => {
        const r = el.getBoundingClientRect();
        return { right: r.right, vw: document.documentElement.clientWidth, sw: el.scrollWidth, cw: el.clientWidth };
      });
      expect(titulo.right).toBeLessThanOrEqual(titulo.vw);
      expect(titulo.sw).toBeLessThanOrEqual(titulo.cw + 1);
      // nenhuma fonte de leitura abaixo de 13px
      const pequenas = await page.evaluate(() =>
        Array.from(document.querySelectorAll<HTMLElement>("main p, main li, main span, main button, main a, main dd, main dt"))
          .filter((el) => el.offsetParent && el.textContent!.trim() && !el.closest(".sr-only"))
          .filter((el) => parseFloat(getComputedStyle(el).fontSize) < 13)
          .map((el) => el.textContent!.trim().slice(0, 30)),
      );
      expect(pequenas).toEqual([]);
    });
  }

  for (const w of INTERMEDIARIAS) {
    test(`sem rolagem horizontal em ${w}px`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: 900 });
      await page.goto("/");
      await percorrer(page);
      const r = await semOverflow(page);
      expect(r.sw).toBeLessThanOrEqual(r.vw);
      expect(r.fora).toEqual([]);
    });
  }
});

/* ------------------------------------------------------------------ */
/* tabelas responsivas                                                 */
/* ------------------------------------------------------------------ */

test.describe("comparação responsiva", () => {
  test("desktop: três planos lado a lado e categorias alinhadas", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const heads = page.locator(".cmp__plano");
    const ys = await heads.evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)));
    expect(new Set(ys).size).toBe(1);
    // em cada linha, rótulo e três células na mesma altura, alinhados às colunas do cabeçalho
    const xsHead = await heads.evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().left)));
    const n = await linhas(page).count();
    expect(n).toBe(7);
    for (let i = 0; i < n; i++) {
      const cells = linhas(page).nth(i).locator("[role='cell']");
      const pos = await cells.evaluateAll((els) => els.map((e) => ({ x: Math.round(e.getBoundingClientRect().left), y: Math.round(e.getBoundingClientRect().top) })));
      expect(new Set(pos.map((p) => p.y)).size).toBe(1);
      expect(pos.map((p) => p.x)).toEqual(xsHead);
    }
    // rótulo de plano dentro da célula fica oculto (o cabeçalho já identifica a coluna)
    await expect(page.locator(".cmp__pl").first()).toBeHidden();
    // preço com destaque tipográfico
    const fs = await page.locator(".cmp__preco-v").first().evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
    expect(fs).toBeGreaterThanOrEqual(28);
  });

  test("tablet vertical: um bloco contínuo por pacote, categoria uma vez só", async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto("/");
    const xsHead = await page.locator(".cmp__plano").evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().left)));
    const row = linhas(page).nth(1);
    const serv = await row.locator("[role='rowheader']").boundingBox();
    const cells = row.locator("[role='cell']");
    const boxes = await cells.evaluateAll((els) => els.map((e) => e.getBoundingClientRect().toJSON()));
    // valores alinhados sob o cabeçalho de cada pacote, abaixo do nome da categoria
    expect(boxes.map((b) => Math.round(b.left))).toEqual(xsHead);
    expect(new Set(boxes.map((b) => Math.round(b.top))).size).toBe(1);
    for (const b of boxes) {
      expect(b.top).toBeGreaterThan(serv!.y + serv!.height - 1);
      expect(b.width).toBeGreaterThanOrEqual(180);
    }
    // o nome do plano não se repete nas células; a mensalidade fica só no cabeçalho
    await expect(cells.first().locator(".cmp__pl")).toBeHidden();
    await expect(page.locator(".cmp__body [data-linha='mensalidade']")).toBeHidden();
  });

  for (const [nome, w, h] of VIEWPORTS.filter(([, w]) => w <= 430)) {
    test(`mobile ${nome}: células empilhadas, três planos por categoria`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await page.goto("/");
      await page.getByRole("radio", { name: "Comparação completa" }).click();
      await expect(linhas(page)).toHaveCount(11);
      for (let i = 0; i < 11; i++) {
        const row = linhas(page).nth(i);
        const cells = row.locator("[role='cell']");
        await expect(cells).toHaveCount(3);
        const boxes = await cells.evaluateAll((els) => els.map((e) => e.getBoundingClientRect().toJSON()));
        // empilhadas: mesma coluna, alturas crescentes, ocupando a largura
        expect(new Set(boxes.map((b) => Math.round(b.left))).size).toBe(1);
        expect(boxes[0].top).toBeLessThan(boxes[1].top);
        expect(boxes[1].top).toBeLessThan(boxes[2].top);
        const larg = await row.evaluate((e) => e.getBoundingClientRect().width);
        expect(boxes[0].width).toBeGreaterThan(larg - 2);
        // nome do plano visível em cada célula; valor maior que o rótulo
        const pl = await cells.locator(".cmp__pl").allTextContents();
        expect(pl).toEqual(["Básico", "Profissional", "Estratégico"]);
        const [fPl, fV] = await cells.first().evaluate((c) => [
          parseFloat(getComputedStyle(c.querySelector(".cmp__pl")!).fontSize),
          parseFloat(getComputedStyle(c.querySelector(".cmp__v")!).fontSize),
        ]);
        expect(fV).toBeGreaterThan(fPl);
        // grupo não fica alto demais
        const alt = await row.evaluate((e) => e.getBoundingClientRect().height);
        expect(alt).toBeLessThan(330);
      }
      const r = await semOverflow(page);
      expect(r.sw).toBeLessThanOrEqual(r.vw);
    });
  }
});

/* ------------------------------------------------------------------ */
/* modos e detalhes                                                    */
/* ------------------------------------------------------------------ */

test("modos de comparação: visão geral, completa e diferenças (reversível)", async ({ page }) => {
  await page.goto("/");
  await expect(linhas(page)).toHaveCount(7);
  await page.getByRole("radio", { name: "Comparação completa" }).click();
  await expect(linhas(page)).toHaveCount(11);
  await page.getByRole("radio", { name: "Mostrar diferenças" }).click();
  await expect(linhas(page)).toHaveCount(9);
  await expect(page.locator(".cmp__body [data-linha='fotos']")).toHaveCount(0);
  await expect(page.locator(".cmp__body [data-linha='ia']")).toHaveCount(0);
  await expect(page.locator(".planos__estado")).toContainText("Fotos e gravações e IA na produção");
  await page.getByRole("button", { name: "Mostrar tudo" }).click();
  await expect(linhas(page)).toHaveCount(11);
  await page.getByRole("radio", { name: "Visão geral" }).click();
  await expect(linhas(page)).toHaveCount(7);
});

test("modos por teclado (setas no grupo)", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("radio", { name: "Visão geral" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("radio", { name: "Comparação completa" })).toBeFocused();
  await expect(linhas(page)).toHaveCount(11);
});

test("detalhes de uma linha abrem e fecham sem esconder a comparação", async ({ page }) => {
  await page.goto("/");
  const btn = page.locator("[data-linha='visitas'] .cmp__info");
  await btn.click();
  await expect(btn).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator("#det-visitas")).toContainText("não acumulam");
  await expect(linhas(page)).toHaveCount(7);
  await btn.press("Enter");
  await expect(btn).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator("#det-visitas")).toHaveCount(0);
});

test("limites de produção num painel expansível", async ({ page }) => {
  await page.goto("/");
  const b = page.locator("#limites-b");
  await b.click();
  await expect(b).toHaveAttribute("aria-expanded", "true");
  for (const t of ["Visitas não acumulam", "90 segundos", "Até duas rodadas", "Sem dias ou horários fixos", "orçadas separadamente", "ordem de prioridade"]) {
    await expect(page.locator("#limites-p")).toContainText(t);
  }
});

/* ------------------------------------------------------------------ */
/* planos e URL                                                        */
/* ------------------------------------------------------------------ */

for (const [id, nome, preco] of [
  ["basico", "Básico", "R$ 3.200"],
  ["profissional", "Profissional", "R$ 4.100"],
  ["estrategico", "Estratégico", "R$ 5.000"],
] as const) {
  test(`seleção do plano ${nome} atualiza URL, comparação e resumo`, async ({ page }) => {
    await page.goto("/");
    await page.locator(`.cmp__plano[data-plano='${id}'] .cmp__sel`).click();
    await expect(page).toHaveURL(new RegExp(`\\?plano=${id}`));
    await expect(page.locator(`.cmp__plano[data-plano='${id}']`)).toHaveClass(/is-sel/);
    await expect(page.locator(".cmp__plano.is-sel")).toHaveCount(1);
    // os outros planos continuam visíveis
    await expect(page.locator(".cmp__plano")).toHaveCount(3);
    await expect(page.getByTestId("resumo")).toContainText(`Plano ${nome}`);
    await expect(page.getByTestId("resumo")).toContainText(preco);
  });

  test(`carregamento direto com ?plano=${id}`, async ({ page }) => {
    await page.goto(`/?plano=${id}`);
    await expect(page.locator(`.cmp__plano[data-plano='${id}'] .cmp__sel`)).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByTestId("resumo")).toContainText(`Plano ${nome}`);
  });
}

test("parâmetro inválido não quebra a página e é limpo da URL", async ({ page }) => {
  const erros: string[] = [];
  page.on("pageerror", (e) => erros.push(e.message));
  await page.goto("/?plano=premium");
  await expect(page.locator(".cmp__plano.is-sel")).toHaveCount(0);
  await expect(page).not.toHaveURL(/plano=/);
  await expect(page.locator(".fim__dica")).toBeVisible();
  await expect(page.getByTestId("resumo")).toContainText("Plano Profissional");
  expect(erros).toEqual([]);
});

test("voltar e avançar do navegador percorrem as seleções", async ({ page }) => {
  await page.goto("/");
  await page.locator(".cmp__plano[data-plano='basico'] .cmp__sel").click();
  await page.locator(".cmp__plano[data-plano='estrategico'] .cmp__sel").click();
  await expect(page).toHaveURL(/plano=estrategico/);
  await page.goBack();
  await expect(page).toHaveURL(/plano=basico/);
  await expect(page.locator(".cmp__plano[data-plano='basico']")).toHaveClass(/is-sel/);
  await page.goBack();
  await expect(page.locator(".cmp__plano.is-sel")).toHaveCount(0);
  await page.goForward();
  await page.goForward();
  await expect(page.locator(".cmp__plano[data-plano='estrategico']")).toHaveClass(/is-sel/);
  await expect(page.getByTestId("resumo")).toContainText("Plano Estratégico");
});

/* ------------------------------------------------------------------ */
/* resumo e cópia                                                      */
/* ------------------------------------------------------------------ */

test("copiar resumo do plano: texto correto e confirmação", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/?plano=estrategico");
  await page.getByRole("button", { name: "Copiar resumo do plano" }).click();
  await expect(page.locator(".resumo__copiar")).toHaveText("Resumo copiado");
  await expect(page.locator(".resumo__status")).toContainText("área de transferência");
  const txt = await page.evaluate(() => navigator.clipboard.readText());
  expect(txt).toContain("Plano Estratégico: R$ 5.000 por mês");
  expect(txt).toContain("Visitas presenciais: até 3 por semana");
  expect(txt).toContain("Artes e design: até 8 por mês");
  expect(txt).toContain("Vídeos curtos: até 4 por mês");
  expect(txt).toContain("Relatórios de resultados: Mensal com recomendações");
  // trocar de plano atualiza o resumo e zera o estado do botão
  await page.getByRole("radio", { name: /Básico R\$ 3\.200/ }).click();
  await expect(page.getByTestId("resumo")).toContainText("Plano Básico");
  await expect(page.locator(".resumo__copiar")).toHaveText("Copiar resumo do plano");
});

test("copiar resumo: feedback de erro quando o navegador recusa", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", { value: { writeText: () => Promise.reject(new Error("negado")) } });
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Copiar resumo do plano" }).click();
  await expect(page.locator(".resumo__copiar")).toHaveText("Não foi possível copiar");
  await expect(page.locator(".resumo__status")).toContainText("copie manualmente");
});

/* ------------------------------------------------------------------ */
/* navegação                                                           */
/* ------------------------------------------------------------------ */

test("links do menu e botão persistente levam às seções", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  for (const [rot, id] of [["Serviços", "servicos"], ["Atendimento", "atendimento"], ["Projetos extras", "extras"], ["Condições", "condicoes"], ["Planos", "planos"]]) {
    // depois de navegar, o cabeçalho se recolhe; parte-se do topo para clicar no menu
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(page.locator(".hdr")).toBeInViewport();
    await page.locator(".hdr__nav").getByRole("link", { name: rot, exact: true }).click();
    await expect(page.locator(`#${id}`)).toBeInViewport();
  }
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight * 0.85));
  await page.mouse.wheel(0, -300); // o cabeçalho volta ao rolar para cima
  await page.locator(".hdr__cta").click();
  await expect(page.locator("#planos")).toBeInViewport();
});

test("navegação móvel: abre, navega, fecha com Escape", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const menu = page.locator(".hdr__menu");
  await menu.click();
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator("#menu-movel")).toBeVisible();
  await expect(page.locator("#menu-movel a").first()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.locator("#menu-movel")).toBeHidden();
  await expect(menu).toBeFocused();
  await menu.click();
  await page.locator("#menu-movel").getByRole("link", { name: "Projetos extras" }).click();
  await expect(page.locator("#menu-movel")).toBeHidden();
  await expect(page.locator("#extras")).toBeInViewport();
  // botão compacto de comparação continua acessível no celular
  await page.mouse.wheel(0, -300);
  await page.locator(".hdr__cta").click();
  await expect(page.locator("#planos")).toBeInViewport();
});

test("todos os links internos têm destino", async ({ page }) => {
  await page.goto("/");
  const quebrados = await page.evaluate(() =>
    Array.from(document.querySelectorAll<HTMLAnchorElement>("a[href^='#']"))
      .map((a) => a.getAttribute("href")!)
      .filter((h) => h.length > 1 && !document.querySelector(h)),
  );
  expect(quebrados).toEqual([]);
  // nenhum contato inventado
  const externos = await page.locator("a[href^='mailto:'], a[href^='tel:'], a[href*='wa.me']").count();
  expect(externos).toBe(0);
});

/* ------------------------------------------------------------------ */
/* dropdowns                                                           */
/* ------------------------------------------------------------------ */

test("serviços no desktop: seleção atualiza descrição e desenho; setas do teclado", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.getByRole("tab", { name: "Apoio ao time comercial" }).click();
  await expect(page.locator(".servicos__texto")).toContainText("Materiais e conteúdos para apoiar");
  await expect(page.locator(".servicos__texto")).toContainText("Apresentações, materiais de venda");
  await expect(page.locator(".servicos__foto [data-hairline]").last()).toHaveAttribute("data-hairline", "maquete");
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("tab", { name: "Relatórios de resultados" })).toBeFocused();
  await expect(page.getByRole("tab", { name: "Relatórios de resultados" })).toHaveAttribute("aria-selected", "true");
});

test("serviços no celular: células com descrição expansível (toque e teclado)", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.getByRole("tab")).toHaveCount(0);
  const b = page.locator("#svc-comercial-b");
  await expect(page.locator(".svc").nth(3)).toContainText("Materiais e conteúdos para apoiar");
  await b.click();
  await expect(b).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator("#svc-comercial-p")).toContainText("Apresentações, materiais de venda");
  // abrir outra fecha a anterior
  await page.locator("#svc-relatorios-b").click();
  await expect(b).toHaveAttribute("aria-expanded", "false");
  await page.locator("#svc-relatorios-b").focus();
  await page.keyboard.press("Space");
  await expect(page.locator("#svc-relatorios-b")).toHaveAttribute("aria-expanded", "false");
});

test("perguntas frequentes: uma aberta por vez, funciona por teclado", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#faq-visitas-b")).toHaveAttribute("aria-expanded", "true");
  await page.locator("#faq-bonus-b").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#faq-bonus-p")).toContainText("R$ 500 por unidade elegível");
  await expect(page.locator("#faq-visitas-b")).toHaveAttribute("aria-expanded", "false");
  await page.locator("#faq-grupo-b").click();
  await expect(page.locator("#faq-grupo-p")).toContainText("mediante negociação");
});

test("projetos extras: descrição expansível e indicação de orçamento à parte", async ({ page }) => {
  await page.goto("/");
  await page.locator("#ext-3d-b").click();
  await expect(page.locator("#ext-3d-p")).toContainText("Orçamento à parte");
  await expect(page.locator("#extras")).not.toContainText("incluído na mensalidade");
});

test("campanhas: opções mudam o desenho de pavimentos", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const cap = page.locator("#campanhas .hl__cap");
  await expect(page.locator("#campanhas .hl__stage svg path").first()).toBeAttached();
  await expect(cap).toHaveText("4 pavimentos");
  await page.getByRole("radio", { name: /Campanha ampliada/ }).click();
  await expect(cap).toHaveText("8 pavimentos");
  await expect(page.locator("#campanhas")).toContainText("R$ 1.500");
  await expect(page.locator("#campanhas")).toContainText("aprovação prévia");
});

test("ilustrações: todas montam, sem fotografias, e respondem ao ponteiro", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.locator("main img")).toHaveCount(0);
  const figs = page.locator("[data-hairline]");
  const n = await figs.count();
  expect(n).toBeGreaterThanOrEqual(10);
  for (let i = 0; i < n; i++) {
    await expect(figs.nth(i).locator("svg path").first()).toBeAttached();
    await expect(figs.nth(i)).toHaveAttribute("aria-label", /\S/);
  }
  // apontar uma torre da capa mostra o nome dela no canto
  const capa = page.locator(".hero__fig [data-hairline]");
  const box = (await capa.boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.55, box.y + box.height * 0.45);
  await expect(page.locator(".hero__fig .hl__cap")).toHaveText(/Torre \d/);
  await page.mouse.move(5, 5);
  await expect(page.locator(".hero__fig .hl__cap")).toHaveCount(0);
});

test("ícones da interface são SVG do Material Symbols, sem fonte externa", async ({ page }) => {
  const externos: string[] = [];
  page.on("request", (r) => {
    if (!r.url().startsWith("http://localhost")) externos.push(r.url());
  });
  await page.goto("/");
  await expect(page.locator("svg.ico").first()).toBeAttached();
  expect(await page.locator("svg.ico").count()).toBeGreaterThan(10);
  expect(externos).toEqual([]);
});

/* ------------------------------------------------------------------ */
/* técnicos                                                            */
/* ------------------------------------------------------------------ */

test("sem erros de console, de JavaScript ou recursos que falham", async ({ page }) => {
  const erros: string[] = [];
  page.on("console", (m) => (m.type() === "error" || m.type() === "warning") && erros.push(m.text()));
  page.on("pageerror", (e) => erros.push(e.message));
  page.on("response", (r) => r.status() >= 400 && erros.push(`${r.status()} ${r.url()}`));
  page.on("requestfailed", (r) => erros.push(`falhou ${r.url()}`));
  await page.goto("/");
  await percorrer(page);
  await page.waitForLoadState("networkidle");
  const quebradas = await page.evaluate(() =>
    Array.from(document.images).filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src),
  );
  expect(quebradas).toEqual([]);
  expect(erros).toEqual([]);
});

test("movimento reduzido: conteúdo visível sem animação de entrada", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  await page.goto("/");
  await page.locator("#planos").scrollIntoViewIfNeeded();
  const ops = await page.locator("[data-reveal]").evaluateAll((els) => els.map((e) => getComputedStyle(e).opacity));
  expect(ops.every((o) => o === "1")).toBe(true);
  await expect(page.locator(".hero__titulo")).toBeVisible();
  await ctx.close();
});

test("acessibilidade básica: um h1, títulos em todas as seções, foco visível", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("h1")).toHaveCount(1);
  const semTitulo = await page.evaluate(() =>
    Array.from(document.querySelectorAll("main section")).filter((s) => !s.querySelector("h1, h2")).map((s) => s.id),
  );
  expect(semTitulo).toEqual([]);
  await page.keyboard.press("Tab");
  await expect(page.locator(".pular")).toBeFocused();
  const outline = await page.locator(".pular").evaluate((e) => e.getBoundingClientRect().top);
  expect(outline).toBeGreaterThanOrEqual(0);
  await page.keyboard.press("Tab");
  const foco = await page.evaluate(() => getComputedStyle(document.activeElement!).outlineStyle);
  expect(foco).not.toBe("none");
});
