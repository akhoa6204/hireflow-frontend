import { GroupMembersTable } from "./GroupMembersTable";
import {
  Button, Panel
} from "../../components/ui";
import { list } from "../../lib/format";

import type { Row } from "../../services/types";
import type { useGroupDetail } from "./useGroupDetail";

export function GroupMembersPanel({ group, model }: {
  group: Row;
  model: ReturnType<typeof useGroupDetail>;
}) {
  const { action, setMember, canRemoveMember } = model;
  return (
    <Panel title={group.name}>
      <GroupMembersTable
        members={list(group.users)}
        linkToUser
        empty="Nhóm chưa có thành viên."
        renderAction={(user) =>
          canRemoveMember(user.id) ? (
            <Button
              type="button"
              variant="danger"
              disabled={action.busy}
              onClick={() => setMember(user.id)}
            >
              Gỡ khỏi nhóm
            </Button>
          ) : null
        }
      />
    </Panel>
  );
}
