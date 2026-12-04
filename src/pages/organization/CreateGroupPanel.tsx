import {
  Button, Field, Panel
} from "../../components/ui";

import type { useGroups } from "./useGroups";

export function CreateGroupPanel({ model }: { model: ReturnType<typeof useGroups> }) {
  const {
    a,
    createGroup,
  } = model;

  return (
    <Panel title="Tạo nhóm">
      <form
        className="grid gap-4 items-end flex-wrap mt-4 [&_label]:flex-[1_1_9rem]"
        onSubmit={createGroup}
      >
        <Field label="Tên nhóm" name="name" />
        <Button disabled={a.busy}>Tạo</Button>
      </form>
    </Panel>
  );
}
