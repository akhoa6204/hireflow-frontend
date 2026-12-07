# API integration

Use the shared [HTTP client](../src/services/http.ts) and query hooks. Keep `VITE_API_URL` aligned with the backend prefix and configure the backend origin for the frontend. Handle validation and authorization responses as application errors.

Picker reads runtime configuration from the backend. Legacy fallback keys are `VITE_GOOGLE_PICKER_CLIENT_ID`, `VITE_GOOGLE_PICKER_PROJECT_NUMBER` and `VITE_GOOGLE_PICKER_API_KEY`. The key delivered to the browser is a restricted browser key. OAuth client secrets and provider tokens must not be bundled.

CV download and preview use authorized backend document responses. Components release temporary object URLs after use.
