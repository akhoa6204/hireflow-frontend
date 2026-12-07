import { defineConfig, devices } from "@playwright/test";
import { fileURLToPath } from "node:url";

const backend = fileURLToPath(new URL("../hireflow-backend/", import.meta.url));
const frontend = "http://localhost:5190";
const api = "http://localhost:33192/api/v1";

export default defineConfig({
  testDir: "./e2e",
  workers: 1,
  retries: 0,
  use: { ...devices["Desktop Chrome"], baseURL: frontend, trace: "retain-on-failure" },
  webServer: [
    {
      cwd: backend,
      command: "node scripts/with-local-db.cjs hireflow_test node dist/main.js",
      env: { PORT: "33192", APP_ORIGIN: frontend },
      url: api + "/health",
      reuseExistingServer: false,
    },
    {
      command: "npm run dev -- --port 5190 --bypass-lock",
      env: { VITE_API_URL: api },
      url: frontend,
      reuseExistingServer: false,
    },
  ],
});
