import { useSearchParams } from "react-router-dom";
import { useData } from "../../hooks/useRequests";
import { tabs, type Group } from "./settings-model";

export function useSystemConfig() {
  const [search, setSearch] = useSearchParams();
  const requested = search.get("tab");
  const group = (tabs.some(([key]) => key === requested) ? requested : "google") as Group;
  const rows = useData(`/system-config/${group}`);
  const status = useData("/system-config/integrations/status");
  const setGroup = (next: Group) => setSearch(next === "google" ? {} : { tab: next }, { replace: true });
  return { group, setGroup, rows, status };
}
