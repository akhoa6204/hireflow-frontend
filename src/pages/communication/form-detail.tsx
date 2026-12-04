import { Link } from "react-router-dom";
import { Data } from "../../components/ui";
import { FormOverview } from "./FormOverview";
import { FormMappingSummary } from "./FormMappingSummary";
import { MappingEditor } from "./MappingEditor";
import { useFormDetail } from "./useFormDetail";

export function FormDetail() {
  const model = useFormDetail();
  return (
    <div className="mx-auto max-w-312">
      <Link className="mb-4 inline-block wrap-anywhere font-[650] text-accent-hover hover:underline" to="/forms">
        ← Biểu mẫu ứng tuyển
      </Link>

      <Data q={model.query}>
        {(record) => (
          <>
            <FormOverview record={record} model={model} />
            {model.editing && model.connected && (
              <div id="form-mapping-editor">
                <MappingEditor key={record.id} record={record} model={model} />
              </div>
            )}
            <FormMappingSummary mappings={model.mappings} customFields={model.customFields} />
          </>
        )}
      </Data>
    </div>
  );
}
