# Frontend deployment

Vercel builds the SPA with `VITE_API_URL` set to the appropriate backend. Keep deep-link rewrites to the SPA entry point and verify login, refresh and public URLs after promotion. Align backend CORS and cookie settings with the deployed frontend origin. Review the build and GitHub check results before moving a production alias.

[Vercel manifest](../vercel.json) · [GitHub workflow](../.github/workflows/ci.yml)
