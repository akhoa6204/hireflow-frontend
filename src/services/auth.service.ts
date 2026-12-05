import { api, refresh, setToken } from "./http";
import type { User } from "./types";

async function loadUser(accessToken: string) {
  setToken(accessToken);
  try {
    return await api<User>("/me");
  } catch (error) {
    setToken("");
    throw error;
  }
}

export const authService = {
  async restore() {
    return (await refresh()) ? api<User>("/me") : null;
  },

  async login(credentials: { email: string; password: string }) {
    const result = await api<
      { accessToken: string } | { passwordResetToken: string }
    >("/auth/login", "POST", credentials, false);
    if ("passwordResetToken" in result) return result;
    return { user: await loadUser(result.accessToken) };
  },

  async finishPasswordReset(input: {
    email: string;
    token: string;
    password: string;
  }) {
    const { accessToken } = await api<{ accessToken: string }>(
      "/auth/password-reset",
      "POST",
      input,
      false,
    );
    return loadUser(accessToken);
  },

  async logout() {
    await api("/auth/logout", "POST", undefined, false);
    setToken("");
  },
};
