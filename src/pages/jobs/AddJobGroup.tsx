import type { useJobDetail } from "./useJobDetail";
import {
  Input,
  Button,
  Data,
  Dialog,
  Field
} from "../../components/ui";
import { useId } from "react";

type AvailableGroup = { id: string; name: string };

export function AddJobGroup({ model, busy }: {
  model: ReturnType<typeof useJobDetail>["allocation"];
  busy: boolean;
}) {
  const {
    options,
    selected,
    quickOpen,
    setQuickOpen,
    dialogOpen,
    setDialogOpen,
    search,
    setSearch,
    dialogSearch,
    setDialogSearch,
    quota,
    setQuota,
    groups,
    matches,
    choose,
    addGroup,
  } = model;
  const dropdownId = useId();
  const choices = (items: AvailableGroup[]) =>
    items.length ? (
      items.map((group) => (
        <button
          type="button"
          key={group.id}
          onClick={() => choose(group)}
          className="block w-full cursor-pointer rounded-md border-0 bg-transparent px-3 py-2 text-left text-sm text-ink hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-accent"
        >
          {group.name}
        </button>
      ))
    ) : (
      <p className="px-3 text-sm text-muted">Không tìm thấy nhóm phù hợp.</p>
    );

  return (
    <>
      <form
        className="mt-4 grid gap-3"
        onSubmit={addGroup}
      >
        <Data q={options}>
          {() =>
            groups.length ? (
              <div
                className="relative grid gap-1"
                onBlur={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget))
                    setQuickOpen(false);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Escape" && quickOpen) {
                    event.currentTarget.querySelector("button")?.focus();
                    setQuickOpen(false);
                  }
                }}
              >
                <span className="text-sm font-semibold">Nhóm cần thêm</span>
                <Button
                  type="button"
                  variant="secondary"
                  aria-expanded={quickOpen}
                  aria-controls={dropdownId}
                  className="flex w-full items-center justify-between text-left"
                  aria-label={
                    selected
                      ? `Nhóm cần thêm: ${selected.name}`
                      : "Chọn nhóm cần thêm"
                  }
                  onClick={() => {
                    setSearch("");
                    setQuickOpen(!quickOpen);
                  }}
                >
                  {selected?.name ?? "Chọn nhóm…"}{" "}
                  <span aria-hidden="true">⌄</span>
                </Button>
                {quickOpen && (
                  <div
                    id={dropdownId}
                    className="absolute inset-x-0 top-full z-10 mt-1 grid gap-1 rounded-lg border border-line bg-surface p-2 shadow-lg"
                  >
                    <Input
                      type="search"
                      aria-label="Tìm nhanh nhóm"
                      placeholder="Tìm theo tên nhóm…"
                      autoFocus
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") event.preventDefault();
                      }}
                    />
                    {choices(matches(search).slice(0, 6))}
                    {groups.length > 6 && (
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={() => {
                          setDialogSearch(search);
                          setQuickOpen(false);
                          setDialogOpen(true);
                        }}
                      >
                        Tìm thêm…
                      </Button>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <p className="m-0 text-sm text-muted">
                Không còn nhóm nào để phân bổ.
              </p>
            )
          }
        </Data>
        {groups.length > 0 && (
          <>
            <Field
              label="Chỉ tiêu"
              name="quota"
              type="number"
              min={1}
              step={1}
              value={quota}
              onChange={setQuota}
            />
            <Button disabled={!selected || busy}>Lưu phân bổ</Button>
          </>
        )}
      </form>
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title="Tìm nhóm để phân bổ"
        actions={
          <Button
            type="button"
            variant="secondary"
            onClick={() => setDialogOpen(false)}
          >
            Đóng
          </Button>
        }
      >
        <Field
          label="Tên nhóm"
          type="search"
          required={false}
          value={dialogSearch}
          onChange={setDialogSearch}
        />
        <div className="mt-3 max-h-[45dvh] overflow-auto rounded-lg border border-line p-1">
          {choices(matches(dialogSearch))}
        </div>
      </Dialog>
    </>
  );
}
