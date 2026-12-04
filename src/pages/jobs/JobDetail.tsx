import { JobGroupAllocation } from "./JobGroupAllocation";
import { JobDescription } from "./JobDescription";
import { useJobDetail } from "./useJobDetail";
import {
  Data, Head,
  Pill
} from "../../components/ui";
export function JobDetail() {
  const {
    id,
    own,
    canAllocate,
    allocation,
    q,
    a,
    editingGroupId,
    setEditingGroupId,
    updateJob,
    transitionJob,
    duplicateJob,
    saveQuota,
    removeGroup,
  } = useJobDetail();
  return (
    <>

      <Data q={q}>
        {(j) => (
          <>
            <Head title={j.title} sub={`${j.code} · ${j.department}`}>
              <Pill v={j.status} />
            </Head>
            <JobDescription job={j} ownsJob={own} busy={a.busy} updateJob={updateJob} transitionJob={transitionJob} duplicateJob={duplicateJob} />
            <JobGroupAllocation job={j} canAllocate={canAllocate} allocation={allocation} id={id} action={a} editingGroupId={editingGroupId} setEditingGroupId={setEditingGroupId} saveQuota={saveQuota} removeGroup={removeGroup} />
          </>
        )}
      </Data>
    </>
  );
}
