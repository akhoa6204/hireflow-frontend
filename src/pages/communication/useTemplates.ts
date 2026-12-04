import { useState, type FormEvent } from "react";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { useAction, useData } from "../../hooks/useRequests";
import { form } from "../../lib/format";
import { api } from "../../services/http";
import type { Row } from "../../services/types";

export function useTemplates() {
  const u = useCurrentUser(),
    q = useData("/templates"),
    a = useAction(),
    [edit, setEdit] = useState<Row | null>(null),
    [copy, setCopy] = useState<Row | null>(null);

  function saveTemplate(e: FormEvent<HTMLFormElement>) {
    const b = form(e);
    void a.run(async () => {
      await api(
        edit ? `/templates/${edit.id}` : "/templates",
        edit ? "PATCH" : "POST",
        edit ? { name: b.name, subject: b.subject, body: b.body } : b,
      );
      setEdit(null);
      setCopy(null);
    });
  }

  return { u, q, a, edit, setEdit, copy, setCopy, saveTemplate };
}
