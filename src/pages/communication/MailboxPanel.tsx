import {
  Button,
  Data, Panel, Pagination
} from "../../components/ui";
import { fmt, list } from "../../lib/format";

import type { useInboxMessages } from "./useInboxMessages";

export function MailboxPanel({ model }: { model: ReturnType<typeof useInboxMessages> }) {
  const {
    messages,
    selectedId,
    setSelectedId,
    page,
    pages,
    changePage,
  } = model;

  return (
    <Panel title="Thư cá nhân">
      <Data q={messages}>
        {(data) => {
          const rows = list(data.data);
          return rows.length ? (
            <ul className="m-0 grid list-none gap-2 p-0">
              {rows.map((message) => (
                <li key={message.id}>
                  <Button
                    type="button"
                    className="w-full text-left"
                    variant={
                      selectedId === message.id ? "primary" : "secondary"
                    }
                    aria-pressed={selectedId === message.id}
                    onClick={() => setSelectedId(message.id)}
                  >
                    <span className="block">
                      {message.subject || "(Không tiêu đề)"}
                    </span>
                    <small className="block font-normal">
                      {message.sender} · {fmt(message.receivedAt)}
                    </small>
                  </Button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted">Chưa có thư đồng bộ.</p>
          );
        }}
      </Data>
      {pages > 1 && (
        <div className="mt-4">
          <Pagination
            page={page}
            pages={pages}
            onChange={changePage}
          />
        </div>
      )}
    </Panel>
  );
}
