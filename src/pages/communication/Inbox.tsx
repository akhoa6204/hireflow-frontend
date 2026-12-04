import { IntakeQueuePanel } from "./IntakeQueuePanel";
import { IntakeReviewPanel } from "./IntakeReviewPanel";
import { useInboxReview } from "./useInboxReview";
import { Button, Head } from "../../components/ui";
import { InboxMessages } from "./inbox-messages";
import { Templates } from "./Templates";

export function Inbox() {
  const model = useInboxReview();
  const { tab, changeTab } = model;
  return (
    <>
      <Head title="Hộp thư" sub="Hộp thư cá nhân · đồng bộ Gmail" />
      <div className="flex items-center gap-[0.6rem] flex-wrap m-[0.65rem_0_1rem]">
        {[
          ["review", "Duyệt hồ sơ"],
          ["mail", "Thư cá nhân"],
          ["templates", "Mẫu email"],
        ].map(([v, l]) => (
          <Button
            key={v}
            variant={tab === v ? "primary" : "secondary"}
            onClick={() => changeTab(v)}
          >
            {l}
          </Button>
        ))}
      </div>

      {tab === "templates" ? (
        <Templates />
      ) : tab === "mail" ? (
        <InboxMessages />
      ) : (
        <div className="grid grid-cols-[minmax(12rem,1fr)_minmax(0,2fr)] gap-4 max-[800px]:grid-cols-1">
          <IntakeQueuePanel model={model} />
          <IntakeReviewPanel model={model} />
        </div>
      )}
    </>
  );
}
