import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Button,
  Data,
  DataTable,
  Field,
  Head,
  Panel,
} from "../../components/ui";
import { list } from "../../lib/format";
import { useData } from "../../hooks/useRequests";

export function Groups() {
  const q = useData("/groups");
  const navigate = useNavigate();
  const [search, setSearch] = useState("");

  return (
    <>
      <Head title="Nhóm tuyển dụng">
        <Button type="button" onClick={() => navigate("/groups/new")}>
          Tạo mới
        </Button>
      </Head>
      <Panel title="Danh sách nhóm">
        <div className="mb-4 w-full sm:max-w-92">
          <Field
            label="Tìm theo tên nhóm"
            type="search"
            required={false}
            value={search}
            onChange={setSearch}
          />
        </div>
        <Data q={q}>
          {(data) => {
            const groups = list(data).filter((group) =>
              String(group.name)
                .toLocaleLowerCase("vi")
                .includes(search.trim().toLocaleLowerCase("vi")),
            );
            return (
              <DataTable
                rows={groups}
                empty={
                  search.trim()
                    ? "Không tìm thấy nhóm phù hợp."
                    : "Chưa có nhóm tuyển dụng."
                }
                onRowClick={(group) => navigate(`/groups/${group.id}`)}
                columns={[
                  [
                    "Tên nhóm",
                    (group) => (
                      <Link
                        className="font-semibold text-ink no-underline hover:text-accent hover:underline"
                        to={`/groups/${group.id}`}
                      >
                        {group.name}
                        {group.description && (
                          <span
                            className="mt-0.5 block max-w-96 truncate text-xs font-normal text-muted"
                            title={group.description}
                          >
                            {group.description}
                          </span>
                        )}
                      </Link>
                    ),
                  ],
                  [
                    "Trưởng nhóm",
                    (group) =>
                      list(group.users).find(
                        (user) =>
                          user.role === "HR_LEAD" && user.status === "ACTIVE",
                      )?.fullName ?? "Chưa có",
                  ],
                  ["Thành viên", (group) => list(group.users).length],
                  [
                    "Đang hoạt động",
                    (group) =>
                      list(group.users).filter(
                        (user) => user.status === "ACTIVE",
                      ).length,
                  ],
                ]}
              />
            );
          }}
        </Data>
      </Panel>
    </>
  );
}
