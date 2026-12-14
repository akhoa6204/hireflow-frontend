<img src="public/branding/hireflow-logo.svg" alt="HireFlow" width="220">

# HireFlow Frontend

[Tiếng Việt](README.vi.md) · [Live application](https://hireflow.io.vn/) · [Backend repository](https://github.com/akhoa6204/hireflow-backend)

[![Frontend CI](https://github.com/akhoa6204/hireflow-frontend/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/akhoa6204/hireflow-frontend/actions/workflows/ci.yml)

HireFlow is a recruitment workspace for account and group administration, job posting, candidate intake, interview coordination and hiring decisions. This repository contains the browser application and its public product, privacy, terms and data deletion pages. Workspace access requires an invited account.

## Contents

- [Features and roles](#features-and-roles)
- [Screenshots](#screenshots)
- [Architecture](#architecture)
- [Local setup](#local-setup)
- [Scripts and testing](#scripts-and-testing)
- [Deployment](#deployment)
- [Limitations and roadmap](#limitations-and-roadmap)
- [Documentation](#documentation)

## Features and roles

| Role | Main work |
| --- | --- |
| Admin | Accounts, recruitment groups, lead appointment, system configuration, and company-wide job, candidate and interview visibility |
| HR Lead | Team recruiting, job management, candidate workflow, decision review, Google Forms and team CV backup |
| Recruiter | Assigned recruitment work, owned applications, personal Gmail inbox, Forms and interviews within server-enforced scope |

Applications enter through Gmail, Forms or manual entry. Recruiters review and associate them with a job, screen the CV, schedule interviews, track feedback and record the hiring outcome. The workspace also includes talent and reporting views for recruitment roles. Google Meet links are generated through Google Calendar when the account supports it.

```mermaid
flowchart LR
    Jobs[Open position] --> Intake[Gmail, Forms or manual intake]
    Intake --> Review[Review and create application]
    Review --> Screen[Screen candidate]
    Screen --> Interview[Interview and feedback]
    Interview --> Decision[Decision or offer]
    Decision --> Outcome[Hiring outcome]
```

## Screenshots

The workspace uses a flat ERP layout: white surfaces, mono labels and dense tables, with the brand teal (`accent`, #0F766E) on primary buttons, selected tabs, rules and charts. Every image below comes from the current build with fictional data served by a local fixture API.

The design system, every screen at desktop, tablet and mobile width, and a clickable prototype with dialogs are in the [Figma file](https://www.figma.com/design/TGUicVcfANqVB3JBozQ1JO).

![HireFlow landing page](docs/assets/screenshots/landing.jpg)

### Dashboards by role

| Admin | HR Lead | Recruiter |
| --- | --- | --- |
| ![Admin dashboard](docs/assets/screenshots/admin-dashboard.jpg) | ![HR Lead dashboard](docs/assets/screenshots/lead-dashboard.jpg) | ![Recruiter dashboard](docs/assets/screenshots/recruiter-dashboard.jpg) |

### Recruiting

| Candidate list | Pipeline |
| --- | --- |
| ![Candidate list](docs/assets/screenshots/candidates.jpg) | ![Pipeline board](docs/assets/screenshots/pipeline.jpg) |
| **Candidate details** | **Jobs** |
| ![Candidate details](docs/assets/screenshots/candidate-detail.jpg) | ![Job list](docs/assets/screenshots/jobs.jpg) |
| **Interviews** | **Reports** |
| ![Interview week view](docs/assets/screenshots/interviews.jpg) | ![Recruitment report](docs/assets/screenshots/reports.jpg) |

### Organization and settings

| Accounts | System configuration |
| --- | --- |
| ![Accounts](docs/assets/screenshots/users.jpg) | ![System configuration](docs/assets/screenshots/system-config.jpg) |

### Mobile

| Sign in | Recruiter dashboard |
| --- | --- |
| <img src="docs/assets/screenshots/login-mobile.jpg" alt="Sign in on mobile" width="260"> | <img src="docs/assets/screenshots/recruiter-mobile.jpg" alt="Recruiter dashboard on mobile" width="260"> |

See the [screen gallery](docs/SCREENSHOTS.md) for every captured view.

## Architecture

React 18, TypeScript, Vite, React Router, TanStack Query, Axios and Tailwind CSS. Vitest and Testing Library cover components and client logic. Playwright exercises browser workflows backed by a local fixture API.

- `src/routes/` defines public, session and role-aware routing. Backend authorization remains authoritative.
- `src/pages/` groups features by business domain. `src/components/` contains shared UI and workspace layout.
- `src/hooks/` handles session and query state. Feature components keep ephemeral form and dialog state locally.
- `src/services/` owns API requests, session refresh and document downloads.
- `public/` contains branding. `test/` and `e2e/` contain automated tests.

The production build splits feature bundles where routes use lazy loading. API lists support pagination where implemented. CV previews use authenticated downloads and browser object URLs. See [architecture](docs/ARCHITECTURE.md), [routing](docs/ROUTES.md) and [API integration](docs/API-INTEGRATION.md).

## Local setup

Use Node.js 24 to align with the backend toolchain. The frontend CI workflow uses Node.js 22. Start the [backend](https://github.com/akhoa6204/hireflow-backend#local-setup) first, then run:

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Open `http://localhost:5173` and sign in with a locally provisioned account.

| Variable | Meaning |
| --- | --- |
| `VITE_API_URL` | API base URL including `/api/v1`, for example `http://localhost:3000/api/v1` |
| `VITE_GOOGLE_PICKER_*` | Optional legacy build-time fallback. Admin-managed backend configuration is preferred. See [API integration](docs/API-INTEGRATION.md). |

Vite variables are exposed to the browser. Keep server secrets, OAuth client secrets and database credentials on the backend.

## Scripts and testing

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local Vite server |
| `npm run lint` | Type and unused-symbol checks |
| `npm test` / `npm run test:coverage` | Run Vitest suites |
| `npm run build` / `npm run preview` | Build and preview `dist/` |
| `npm run test:e2e` | Run Playwright against local browser and API fixture servers |

See [Testing](docs/TESTING.md) for database isolation and Playwright setup.

## Deployment

GitHub Actions runs frontend validation. Vercel builds from the repository, uses the production API base through `VITE_API_URL`, and serves the SPA entry point for deep links. The [Vercel configuration](vercel.json) runs a production dependency audit, type checks, tests and the build. [Deployment guide](docs/DEPLOYMENT.md)

## Limitations and roadmap

- Google integrations depend on account grants, the OAuth publishing configuration and provider availability.
- CV backup status tracks the Drive copy separately from the primary CV in HireFlow.
- Future documentation and maintenance targets include more edge-case UI coverage for disconnected integrations and accessibility regression checks.

## Documentation

[Architecture](docs/ARCHITECTURE.md) · [Routes](docs/ROUTES.md) · [UI guidelines](docs/UI-GUIDELINES.md) · [Authentication](docs/AUTHENTICATION.md) · [API integration](docs/API-INTEGRATION.md) · [Testing](docs/TESTING.md) · [Deployment](docs/DEPLOYMENT.md) · [Screenshots](docs/SCREENSHOTS.md) · [Troubleshooting](docs/TROUBLESHOOTING.md)

Maintained by [Anh Khoa](https://github.com/akhoa6204).
