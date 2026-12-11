import { Section } from "../../components/erp";
import type { Row } from "../../services/types";
import { GroupMembersTable } from "./GroupMembersTable";
import type { useGroupDetail } from "./useGroupDetail";

export function GroupMembersPanel({
  members,
  model,
  memberIds,
  onChange,
  removeMemberIds,
  onToggleRemove,
}: {
  members: Row[];
  model: ReturnType<typeof useGroupDetail>;
  memberIds: string[];
  removeMemberIds: string[];
  onToggleRemove: (id: string) => void;
  onChange: (ids: string[]) => void;
}) {
  return (
    <Section title="Thành viên">
      <div className="pt-4">
      <GroupMembersTable
        members={members}
        available={model.availableMembers}
        memberIds={memberIds}
        onChange={onChange}
        editable={model.canManageMembers}
        busy={model.action.busy}
        removeMemberIds={removeMemberIds}
        onToggleRemove={onToggleRemove}
        canRemoveMember={model.canRemoveMember}
      />
      </div>
    </Section>
  );
}
