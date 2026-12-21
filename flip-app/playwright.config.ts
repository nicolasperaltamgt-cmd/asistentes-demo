import { existsSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

const sandboxChromium = "/opt/pw-browsers/chromium";

export default defineConfig({
  testDir: "./tests",
  timeout: 30_000,
  fullyParallel: true,
  reporter: [["list"]],
  use: {
    baseURL: "http://localhost:3100",
    ...devices["Pixel 7"],
    launchOptions: { executablePath: process.env.PW_CHROMIUM ?? (existsSync(sandboxChromium) ? sandboxChromium : undefined) },
  },
  webServer: {
    command: "npm run build && npx next start -p 3100",
    url: "http://localhost:3100",
    reuseExistingServer: true,
    timeout: 180_000,
  },
});
