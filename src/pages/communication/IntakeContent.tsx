import { Data } from "../../components/ui";
import { useData } from "../../hooks/useRequests";
import { list, fmt } from "../../lib/format";
import type { Row } from "../../services/types";

export function IntakeContent({ receipt }: { receipt: Row }) {
  const messageId = receipt.emailMessage?.id;
  const query = useData(
    `/inbox/messages/${encodeURIComponent(messageId ?? "")}`,
    Boolean(messageId),
  );
  const person = receipt.payload?.person ?? receipt.payload ?? {};
  const email = person.email;
  const name =
    person.fullName && person.fullName !== email ? person.fullName : undefined;
  const customAnswers = list(receipt.payload?.customAnswers);

  return (
    <section
      aria-label={messageId ? "Email ứng tuyển" : "Thông tin ứng viên"}
      className="my-4 grid gap-3 rounded-xl border border-line bg-canvas p-4"
    >
      <dl className="m-0 grid gap-1 text-sm">
        {name && (
          <div>
            <dt className="inline font-semibold">Họ tên: </dt>
            <dd className="inline m-0">{name}</dd>
          </div>
        )}
        {email && (
          <div>
            <dt className="inline font-semibold">
              {messageId ? "Người gửi: " : "Email: "}
            </dt>
            <dd className="inline m-0 break-all">{email}</dd>
          </div>
        )}
        {!name && !email && (
          <div className="text-muted">Chưa có thông tin liên hệ.</div>
        )}
      </dl>
      {customAnswers.length > 0 && (
        <div className="border-t border-line pt-3">
          <h4 className="m-0 mb-2 text-sm">Câu trả lời bổ sung</h4>
          <dl className="m-0 grid gap-2 text-sm">
            {customAnswers.map((answer, index) => (
              <div key={index}>
                <dt className="font-semibold">{answer.label}</dt>
                <dd className="m-0 whitespace-pre-wrap wrap-anywhere">
                  {list(answer.values).join("\n")}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}
      {messageId && (
        <Data q={query}>
          {(data) => {
            const message = list(data.thread).find(
              (item) => item.id === messageId,
            );
            return (
              <>
                {message?.receivedAt && (
                  <p className="m-0 text-xs text-muted">
                    Nhận lúc {fmt(message.receivedAt)}
                  </p>
                )}
                <div className="border-t border-line pt-3">
                  <h4 className="m-0 mb-2 text-sm">Nội dung email</h4>
                  <p className="m-0 whitespace-pre-wrap wrap-anywhere text-sm leading-relaxed">
                    {message?.body?.trim() ||
                      "Thư không có nội dung dạng văn bản."}
                  </p>
                </div>
              </>
            );
          }}
        </Data>
      )}
    </section>
  );
}
