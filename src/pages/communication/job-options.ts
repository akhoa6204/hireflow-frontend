import { list } from "../../lib/format";
import type { Row, User } from "../../services/types";

export function jobOptions(jobs: Row[], u: User): [string, string][] {
  return jobs
    .filter((j) => j.status === "OPEN")
    .flatMap((j) =>
      list(j.groups)
        .filter((g) => g.groupId === u.groupId && g.active)
        .map((g) => [g.id, `${j.code} · ${j.title}`] as [string, string]),
    );
}
