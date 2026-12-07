import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import { authService } from "../services/auth.service";
import type { User } from "../services/types";

type Credentials = Parameters<typeof authService.login>[0];
type AuthState = {
  user: User | null;
  loading: boolean;
  login: (credentials: Credentials) => Promise<string | undefined>;
  finishPasswordReset: (
    input: Parameters<typeof authService.finishPasswordReset>[0],
  ) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const queryClient = useQueryClient();

  useEffect(() => {
    let active = true;
    authService
      .restore()
      .then((result) => {
        if (active) setUser(result);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function login(credentials: Credentials) {
    const result = await authService.login(credentials);
    queryClient.clear();
    if ("passwordResetToken" in result) {
      setUser(null);
      return result.passwordResetToken;
    }
    setUser(result.user);
  }

  async function finishPasswordReset(
    input: Parameters<typeof authService.finishPasswordReset>[0],
  ) {
    const result = await authService.finishPasswordReset(input);
    queryClient.clear();
    setUser(result);
  }

  async function logout() {
    await authService.logout();
    queryClient.clear();
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, login, finishPasswordReset, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error("AuthProvider is missing");
  return auth;
}
