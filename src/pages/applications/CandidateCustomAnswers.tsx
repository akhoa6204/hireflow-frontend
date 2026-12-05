export function CandidateCustomAnswers({
  answers,
}: {
  answers: ReadonlyMap<string, { label: string; values: string[] }>;
}) {
  return (
    <section className="mt-5 border-t border-line pt-4">
      <h3 className="m-0 text-sm font-semibold">Câu trả lời bổ sung</h3>
      <dl className="mb-0 mt-3 grid gap-3 sm:grid-cols-2">
        {[...answers].map(([key, answer]) => (
          <div key={key}>
            <dt className="font-semibold">{answer.label}</dt>
            <dd className="m-0 whitespace-pre-wrap wrap-anywhere">
              {answer.values.join("\n")}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
