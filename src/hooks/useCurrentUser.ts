import { useAuth } from "./useAuth";

export function useCurrentUser() {
  const { user } = useAuth();
  if (!user) throw new Error("A signed-in user is required");
  return user;
}
