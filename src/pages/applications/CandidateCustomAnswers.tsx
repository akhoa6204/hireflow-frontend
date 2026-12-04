import {
  Panel
} from "../../components/ui";

export function CandidateCustomAnswers({ answers }: {
  answers: ReadonlyMap<string, { label: string; values: string[] }>;
}) {
  return (
    <Panel title="Câu trả lời bổ sung">
      <p className="text-sm text-muted">
        Câu trả lời gần nhất theo từng trường.
      </p>
      <dl className="grid gap-3 sm:grid-cols-2">
        {[...answers].map(([key, answer]) => (
          <div key={key}>
            <dt className="font-semibold">{answer.label}</dt>
            <dd className="m-0 whitespace-pre-wrap wrap-anywhere">
              {answer.values.join("\n")}
            </dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
}
