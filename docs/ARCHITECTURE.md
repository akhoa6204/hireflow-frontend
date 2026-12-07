# Frontend architecture

```mermaid
flowchart LR
    Router[React Router] --> Pages[Domain pages]
    Pages --> UI[Shared components]
    Pages --> Queries[TanStack Query and feature hooks]
    Queries --> HTTP[Axios client]
    HTTP --> API[HireFlow REST API]
```

Use feature pages under `src/pages` for domain workflows and shared UI under `src/components`. Keep server state in query caches, temporary edits in local state, and authentication in the session provider. Vite bundles assets and lazy-loaded areas into the static application.
