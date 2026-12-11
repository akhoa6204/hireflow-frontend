import { Eyebrow, KpiStrip, StatusTabs } from "../../components/erp";
import { useData } from "../../hooks/useRequests";
import { IntakeQueuePanel } from "./IntakeQueuePanel";
import { IntakeReviewPanel } from "./IntakeReviewPanel";
import { useInboxReview } from "./useInboxReview";
import { InboxMessages } from "./inbox-messages";
import { Templates } from "./Templates";

type InboxTab = "review" | "mail" | "templates";

export function Inbox() {
  const model = useInboxReview();
  const summary = useData("/intakes/summary");
  const counts = summary.data as { pending?: number; importedToday?: number; inboundToday?: number } | undefined;
  const tab = (["review", "mail", "templates"].includes(model.tab) ? model.tab : "review") as InboxTab;

  return (
    <div className="grid gap-5">
      <header>
        <Eyebrow>Tiếp nhận · Gmail cá nhân</Eyebrow>
        <h1 className="m-0 mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">Hộp thư</h1>
      </header>
      <KpiStrip
        items={[
          { label: "Cần xử lý", value: counts?.pending ?? null, note: "Hồ sơ chờ duyệt hoặc lỗi", tone: counts?.pending ? "warn" : "muted" },
          { label: "Đã tiếp nhận hôm nay", value: counts?.importedToday ?? null, note: "Đã tạo hồ sơ ứng viên" },
          { label: "Thư mới hôm nay", value: counts?.inboundToday ?? null, note: "Trong hộp thư của bạn" },
        ]}
      />
      <StatusTabs<InboxTab>
        label="Mục hộp thư"
        value={tab}
        onChange={model.changeTab}
        tabs={[
          ["review", "Duyệt hồ sơ", counts?.pending],
          ["mail", "Thư cá nhân", undefined],
          ["templates", "Mẫu email", undefined],
        ]}
      />
      {tab === "templates" ? (
        <Templates />
      ) : tab === "mail" ? (
        <InboxMessages />
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(16rem,22rem)_minmax(0,1fr)]">
          <IntakeQueuePanel model={model} />
          <IntakeReviewPanel model={model} />
        </div>
      )}
    </div>
  );
}
