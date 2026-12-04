import { useState } from "react";
import { useData } from "../../hooks/useRequests";
import type { Group } from "./settings-model";

export function useSystemConfig() {
  const [group, setGroup] = useState<Group>("google");
  const rows = useData(`/system-config/${group}`);
  const status = useData("/system-config/integrations/status");
  return { group, setGroup, rows, status };
}
