import { useState } from "react";
import { Button, Data, Field, Head, Panel } from "../../components/ui";
import { list } from "../../lib/format";
import { GroupMembersTable } from "./GroupMembersTable";
import { useGroupDetail } from "./useGroupDetail";

export function TeamMembers({ groupId }: { groupId: string }) {
  const model = useGroupDetail(groupId);
  const [search, setSearch] = useState("");
  const [memberIds, setMemberIds] = useState<string[]>([]);
  const [removeMemberIds, setRemoveMemberIds] = useState<string[]>([]);
  const dirty = memberIds.length > 0 || removeMemberIds.length > 0;
  const term = search.trim().toLocaleLowerCase("vi");

  return (
    <>
      <Head title="Nhóm của tôi">
        {dirty && (
          <Button
            type="button"
            disabled={model.action.busy}
            onClick={async () => {
              if (await model.saveMembers({ memberIds, removeMemberIds })) {
                setMemberIds([]);
                setRemoveMemberIds([]);
              }
            }}
          >
            Lưu
          </Button>
        )}
      </Head>
      <Panel title="Thành viên">
        {groupId ? (
          <>
            <div className="mb-4 w-full sm:max-w-92">
              <Field
                label="Tìm theo tên hoặc email"
                type="search"
                required={false}
                value={search}
                onChange={setSearch}
              />
            </div>
            <Data q={model.query}>
              {(group) => (
                <GroupMembersTable
                  members={list(group.users).filter((user) =>
                    `${user.fullName} ${user.email}`.toLocaleLowerCase("vi").includes(term),
                  )}
                  available={model.availableMembers}
                  memberIds={memberIds}
                  onChange={setMemberIds}
                  editable={model.canManageMembers}
                  busy={model.action.busy}
                  removeMemberIds={removeMemberIds}
                  onToggleRemove={(id) =>
                    setRemoveMemberIds((previous) =>
                      previous.includes(id)
                        ? previous.filter((value) => value !== id)
                        : [...previous, id],
                    )
                  }
                  canRemoveMember={model.canRemoveMember}
                  showEmail
                  empty={term ? "Không tìm thấy thành viên phù hợp." : undefined}
                />
              )}
            </Data>
            {model.users.isError && (
              <p role="alert">Không tải được danh sách tài khoản chưa thuộc nhóm.</p>
            )}
          </>
        ) : (
          <p className="text-muted">Tài khoản của bạn chưa thuộc nhóm tuyển dụng.</p>
        )}
      </Panel>
    </>
  );
}
