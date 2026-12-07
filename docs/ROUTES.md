# Routes

| Path | Audience |
| --- | --- |
| `/`, `/login` | Visitors and sign-in |
| `/privacy`, `/terms`, `/data-deletion` | Public |
| `/activate`, `/accept-invite`, `/feedback` | Token-based public flows |
| `/dashboard`, `/profile` | Authenticated workspace |
| `/users`, `/groups`, `/system-config` | Admin workspace entry points |
| `/team`, `/inbox`, `/talent-pool`, `/reports` | Recruitment roles |
| `/jobs`, `/applications`, `/interviews`, `/forms` | Role-aware recruiting views |

[Route definitions](../src/routes/AppRoutes.tsx) · [Navigation](../src/routes/navigation.ts). Detail and mutation permissions are enforced by the API.
