import { defineConfig, devices } from "@playwright/test";

// A cloud container already has a Chromium, and only that one.
const chromiumPath = process.env.CHROMIUM_PATH;
const chromium = {
  name: "chromium",
  use: { ...devices["Desktop Chrome"], launchOptions: { executablePath: chromiumPath } },
};

export default defineConfig({
  testDir: "tests/browser",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  use: { baseURL: "http://localhost:3100" },
  webServer: {
    command: "node tests/browser/start-app.ts",
    url: "http://localhost:3100",
    gracefulShutdown: { signal: "SIGTERM", timeout: 10_000 },
  },
  projects: chromiumPath
    ? [chromium]
    : [
        chromium,
        { name: "firefox", use: devices["Desktop Firefox"] },
        { name: "webkit", use: devices["Desktop Safari"] },
      ],
});
