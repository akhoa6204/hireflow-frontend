import { useCurrentUser } from "../../hooks/useCurrentUser";
import { FormCatalog } from "./FormCatalog";
import { Eyebrow } from "../../components/erp";
import { FormConnectionPanel } from "./FormConnectionPanel";
import { ConnectedFormsPanel } from "./ConnectedFormsPanel";
import { useForms } from "./useForms";

export function Forms() {
  const actor = useCurrentUser();
  if (actor.role === "ADMIN")
    return (
      <div className="grid gap-6">
        <FormsHeader note="Toàn bộ biểu mẫu Google Forms đang đồng bộ vào HireFlow." />
        <FormCatalog admin />
      </div>
    );
  return <PersonalForms showCatalog={actor.role === "HR_LEAD" && Boolean(actor.groupId)} />;
}

function PersonalForms({ showCatalog }: { showCatalog: boolean }) {
  const { connection, connectedForms } = useForms();
  return (
    <div className="grid gap-6">
      <FormsHeader note="Kết nối Google Forms với các vị trí bạn được giao để hồ sơ tự về Hộp thư." />
      <div className="grid items-start gap-8">
        <FormConnectionPanel model={connection} />
        <ConnectedFormsPanel model={connectedForms} />
        {showCatalog && <FormCatalog admin={false} />}
      </div>
    </div>
  );
}

function FormsHeader({ note }: { note: string }) {
  return (
    <header>
      <Eyebrow>Tiếp nhận · Google Forms</Eyebrow>
      <h1 className="m-0 mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">Biểu mẫu ứng tuyển</h1>
      <p className="m-0 mt-1 text-sm text-muted">{note}</p>
    </header>
  );
}
