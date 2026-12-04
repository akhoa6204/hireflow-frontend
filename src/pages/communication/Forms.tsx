import { Head } from "../../components/ui";
import { FormConnectionPanel } from "./FormConnectionPanel";
import { ConnectedFormsPanel } from "./ConnectedFormsPanel";
import { useForms } from "./useForms";

export function Forms() {
  const { connection, connectedForms } = useForms();
  return (
    <div className="mx-auto max-w-312">
      <Head
        title="Biểu mẫu ứng tuyển"
        sub="Quản lý biểu mẫu ứng tuyển và kết nối với các vị trí được giao."
      />

      <div className="grid items-start gap-5 [&>section]:mb-0">
        <FormConnectionPanel model={connection} />
        <ConnectedFormsPanel model={connectedForms} />
      </div>
    </div>
  );
}
