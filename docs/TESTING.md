# Frontend testing

Run `npm run lint`, `npm test` and `npm run build`. For browser tests, install Chromium with `npx playwright install chromium` and place the backend in the sibling `hireflow-backend` directory. Build the backend and migrate and seed an isolated local `hireflow_test` DB using the backend test instructions. Expose its configuration to Playwright. The config starts frontend on port 5190 and API on 33192.

Use fictional users and disable external providers during local E2E work. [Playwright config](../playwright.config.ts) · [Browser tests](../e2e)
