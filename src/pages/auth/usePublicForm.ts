import { useData,useAction } from "../../hooks/useRequests";
import { form } from "../../lib/format";
import { useEffect,useState,type FormEvent } from "react";
import { api } from "../../services/http";


function tokenFromUrl() {
  return (
    new URLSearchParams(location.hash.slice(1)).get("token") ||
    new URLSearchParams(location.search).get("token") ||
    ""
  );
}


export function usePublicForm(feedback: boolean) {
  const [token] = useState(tokenFromUrl);
  const a = useAction();
  const [done, setDone] = useState(false);
  const q = useData(
    "/public/feedback?token=" + encodeURIComponent(token),
    feedback && !!token,
  );
  useEffect(() => {
    if (location.hash || location.search)
      history.replaceState(null, "", location.pathname);
  }, []);

  function submit(event: FormEvent<HTMLFormElement>) {
    const fields = form(event);
    void a.run(async () => {
      await api(
        feedback ? "/public/feedback" : "/auth/accept-invite",
        "POST",
        feedback
          ? {
              token,
              technical: +fields.technical,
              communication: +fields.communication,
              problemSolving: +fields.problemSolving,
              recommendation: fields.recommendation,
              ...(fields.strengths ? { strengths: fields.strengths } : {}),
              ...(fields.weaknesses ? { weaknesses: fields.weaknesses } : {}),
            }
          : { token, password: fields.password },
        false,
      );
      setDone(true);
    });
  }

  return { token, a, done, q, submit };
}
