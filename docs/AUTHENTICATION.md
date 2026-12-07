# Frontend authentication

The session provider handles sign-in, refresh and sign-out. Protected routes wait for the session and check allowed roles before rendering workspace routes. Invitation and feedback paths remain independent public flows. Google OAuth connects provider features from the workspace rather than serving as the HireFlow sign-in flow.

[Session provider](../src/hooks/useAuth.tsx) · [Protected route](../src/routes/ProtectedRoute.tsx) · [Auth API client](../src/services/auth.service.ts)
