import { useState } from "react";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { useData } from "../../hooks/useRequests";
import type { Period } from "./types";

export function useDashboard() {
  const user = useCurrentUser();
  const [period, setPeriod] = useState<Period>("week");
  const summary = useData(`/dashboard?period=${period}`);
  return { user, period, setPeriod, summary };
}
