/** Fotogramas da transição entre capítulos (desktop), para conferir o movimento. */
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
const URL = process.argv[2] || "http://localhost:5910/";
const alvo = process.argv[3] || "atendimento";
const out = "evidencias/screenshots/transicao";
mkdirSync(out, { recursive: true });
const b = await chromium.launch({ channel: "msedge" });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto(URL, { waitUntil: "networkidle" });
await p.addStyleTag({ content: "html{scroll-snap-type:none!important;scroll-behavior:auto!important}" });
const top = await p.evaluate((id) => document.getElementById(id).getBoundingClientRect().top + scrollY, alvo);
const passos = [0.95, 0.75, 0.5, 0.25, 0];
for (const [i, f] of passos.entries()) {
  await p.evaluate((y) => window.scrollTo(0, y), top - 900 * f);
  await p.waitForTimeout(700);
  await p.screenshot({ path: `${out}/${alvo}-${i}.png` });
}
await b.close();
