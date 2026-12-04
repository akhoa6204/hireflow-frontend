import { useState } from "react";
import { useToasts } from "../../components/ui/ToastProvider";
import { useAction } from "../../hooks/useRequests";
import { api } from "../../services/http";
import type { Entry, Group, Probe, Value } from "./settings-model";

export function useSettingsForm(group: Group, rows: Entry[]) {
  const action = useAction();
  const toasts = useToasts();
  const [testing, setTesting] = useState(false);
  const [draft, setDraft] = useState<Record<string, Value>>({});
  const path = `/system-config/${group}`;
  const provider =
    group === "company" || group === "system" ? undefined : group;
  const last = rows
    .filter((row) => row.updatedAt)
    .sort((a, b) => b.updatedAt!.localeCompare(a.updatedAt!))[0];

  function change(key: string, value: Value) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  async function save() {
    const saved = await action.run(() => api(path, "PUT", { values: draft }));
    if (saved) setDraft({});
  }

  async function testConnection() {
    setTesting(true);
    try {
      const probe = await api<Probe>(`${path}/test`, "POST", { values: draft });
      toasts?.notify(probe.ok ? "success" : "error", probe.message);
    } catch (error) {
      toasts?.notify("error", error instanceof Error ? error.message : String(error));
    } finally {
      setTesting(false);
    }
  }

  return {
    action,
    draft,
    testing,
    provider,
    last,
    change,
    save,
    testConnection,
  };
}
