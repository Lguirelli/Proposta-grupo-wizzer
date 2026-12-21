/**
 * Capturas de validação visual com Playwright (Edge instalado na máquina).
 * Uso: node tests/shots.mjs [url]   (padrão: http://localhost:5910/)
 * Salva em evidencias/screenshots/<viewport>/<seção>.png e uma página inteira por viewport.
 */
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";

const URL = process.argv[2] || "http://localhost:5910/";
const OUT = "evidencias/screenshots";
const VIEWPORTS = [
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
const only = process.env.VP ? process.env.VP.split(",") : null;
const SECOES = [
  ["01-hero", "#topo"],
  ["02-servicos", "#servicos"],
  ["03-atendimento", "#atendimento"],
  ["04-planos", "#planos"],
  ["05-planos-completa", "#planos"],
  ["07-campanhas", "#campanhas"],
  ["08-extras", "#extras"],
  ["09-condicoes", "#condicoes"],
  ["10-encerramento", "#encerramento"],
];

const browser = await chromium.launch({ channel: "msedge" });
for (const [nome, w, h] of VIEWPORTS) {
  if (only && !only.includes(nome)) continue;
  const dir = `${OUT}/${nome}`;
  mkdirSync(dir, { recursive: true });
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: w < 768, isMobile: w < 768 });
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: "networkidle" });
  await page.waitForTimeout(2200);
  // percorre a página para disparar as entradas e o carregamento das imagens
  const alt = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < alt; y += Math.round(h * 0.6)) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await page.waitForTimeout(140);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${dir}/00-pagina-inteira.png`, fullPage: true });
  for (const [arq, sel] of SECOES) {
    if (arq === "05-planos-completa") await page.getByRole("radio", { name: "Comparação completa" }).click();
    await page.evaluate((s) => {
      const el = document.querySelector(s);
      window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - (s === "#topo" ? 0 : 0));
    }, sel);
    await page.waitForTimeout(900);
    if (arq === "01-hero") {
      await page.screenshot({ path: `${dir}/${arq}.png` });
    } else {
      const el = page.locator(sel);
      await el.screenshot({ path: `${dir}/${arq}.png` });
    }
  }
  await ctx.close();
  console.log("ok", nome);
}
await browser.close();
