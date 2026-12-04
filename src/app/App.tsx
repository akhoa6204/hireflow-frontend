import { ToastProvider } from "../components/ui/ToastProvider";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "../hooks/useAuth";
import { AppRoutes } from "../routes/AppRoutes";

const client = new QueryClient({
  defaultOptions: { queries: { retry: false, staleTime: 15000 } },
});

export function App() {
  return (
    <QueryClientProvider client={client}>
      <AuthProvider>
        <ToastProvider>
          <AppRoutes />
        </ToastProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
