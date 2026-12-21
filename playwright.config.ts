import { defineConfig } from "@playwright/test";

/**
 * Testes funcionais e de responsividade. Usam o Edge instalado (channel: "msedge"),
 * sem baixar navegadores. O servidor é o build de produção (vite preview).
 */
export default defineConfig({
  testDir: "tests",
  testMatch: /.*\.spec\.ts/,
  timeout: 60_000,
  fullyParallel: true,
  workers: 4,
  reporter: [["list"], ["html", { outputFolder: "evidencias/playwright-report", open: "never" }], ["json", { outputFile: "evidencias/resultados.json" }]],
  use: {
    baseURL: "http://localhost:5911/",
    channel: "msedge",
    trace: "retain-on-failure",
  },
  webServer: {
    command: "npm run build && npm run preview",
    url: "http://localhost:5911/",
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
