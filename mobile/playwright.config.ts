import { defineConfig } from "@playwright/test";

/*
 * Runs the real app in Chromium at the size of a phone, together with the real website, which has the camera page.
 * The camera shows a recorded video (see e2e/camera.spec.ts).
 */
const SITE_PORT = 3100;
const APP_PORT = 8090;

export default defineConfig({
  testDir: "./e2e",
  timeout: 60_000,
  workers: 1,
  reporter: "list",
  use: {
    baseURL: `http://localhost:${APP_PORT}`,
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  webServer: [
    {
      command: `pnpm dev --port ${SITE_PORT}`,
      cwd: "..",
      // The tests must never send a real report.
      env: { COACH_REPORT_WEBHOOK_URL: "" },
      url: `http://localhost:${SITE_PORT}/app/camera/squats`,
      timeout: 120_000,
      reuseExistingServer: !process.env.CI,
    },
    {
      command: `npx expo export -p web && npx expo serve --port ${APP_PORT}`,
      env: { EXPO_PUBLIC_SITE_URL: `http://localhost:${SITE_PORT}` },
      url: `http://localhost:${APP_PORT}`,
      timeout: 180_000,
      reuseExistingServer: !process.env.CI,
    },
  ],
});
