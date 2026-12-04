import { Data, Head } from "../../components/ui";
import { list } from "../../lib/format";
import { CreateGroupPanel } from "./CreateGroupPanel";
import { RecruitingGroupCard } from "./RecruitingGroupCard";
import { useGroups } from "./useGroups";

export function Groups() {
  const model = useGroups();
  return (
    <>
      <Head title="Nhóm tuyển dụng" sub="Mỗi HR chỉ thuộc một nhóm" />

      <CreateGroupPanel model={model} />
      <Data q={model.q}>
        {(data) => list(data).map((group) => (
          <RecruitingGroupCard key={group.id} group={group} model={model} />
        ))}
      </Data>
    </>
  );
}
