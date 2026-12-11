import { useToasts } from "../components/ui/ToastProvider";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../services/http";

export function useData(
  path: string,
  enabled = true,
  refetchInterval?: number,
) {
  return useQuery({
    queryKey: [path],
    queryFn: () => api(path),
    enabled,
    refetchInterval,
  });
}

export function usePagedData(
  path: string,
  filters: Record<string, string>,
  enabled = true,
  refetchInterval?: number,
) {
  const [page, setPage] = useState(1);
  const limit = 20;
  const query = new URLSearchParams({
    page: String(page),
    limit: String(limit),
    includeTotal: "true",
  });
  for (const [key, value] of Object.entries(filters)) {
    if (value.trim()) query.set(key, value.trim());
  }
  const result = useData(`${path}?${query}`, enabled, refetchInterval);
  const total = result.data?.meta?.total;
  const pages =
    typeof total === "number" ? Math.max(1, Math.ceil(total / limit)) : 1;
  useEffect(() => {
    if (typeof total === "number" && page > pages) setPage(pages);
  }, [page, pages, total]);
  return { result, page, pages, setPage, total };
}

export function useAction() {
  const q = useQueryClient();
  const toasts = useToasts();
  const [busy, setBusy] = useState(false);
  async function run<T>(fn: () => Promise<T>) {
    setBusy(true);
    try {
      const value = await fn();
      await q.invalidateQueries();
      toasts?.notify("success", "Thao tác thành công");
      return value;
    } catch (error) {
      toasts?.notify("error", error instanceof Error ? error.message : String(error));
      return undefined;
    } finally {
      setBusy(false);
    }
  }

  return { busy, run };
}
