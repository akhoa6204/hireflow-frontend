import { GroupMembersTable } from "./GroupMembersTable";
import { list } from "../../lib/format";
import {
  Button, Panel, Select
} from "../../components/ui";
import type { Row } from "../../services/types";
import { Link } from "react-router-dom";

import type { useGroups } from "./useGroups";

export function RecruitingGroupCard({ group: g, model }: {
  group: Row;
  model: ReturnType<typeof useGroups>;
}) {
  const { a, availableMembers, addMember } = model;
  return (
    <Panel title={g.name}>
      <Link
        className="mb-3 inline-block text-accent-hover underline"
        to={`/groups/${g.id}`}
      >
        Chi tiết nhóm
      </Link>
      <GroupMembersTable members={list(g.users)} />
      <form
        className="grid gap-4 items-end flex-wrap mt-4 [&_label]:flex-[1_1_9rem]"
        onSubmit={(event) => addMember(event, g.id)}
      >
        <Select
          label="Thêm thành viên"
          name="uid"
          options={availableMembers}
        />
        <Button disabled={a.busy}>Thêm</Button>
      </form>
    </Panel>
  );
}
