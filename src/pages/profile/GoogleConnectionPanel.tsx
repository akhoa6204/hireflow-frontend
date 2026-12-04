import { profileCard } from "./profile-styles";
import { WorkspaceIcon } from "../../components/layout/WorkspaceIcon";
import { Button, Data, Pill } from "../../components/ui";

import type { useProfile } from "./useProfile";

export function GoogleConnectionPanel({ model }: { model: ReturnType<typeof useProfile> }) {
  const {
    connection,
    google,
    connectGoogle,
    disconnectGoogle,
    getGoogleState,
  } = model;

  return (
    <section id="google" aria-labelledby="profile-google" className={profileCard}>
      <div className="flex items-start gap-3">
        <span
          className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent"
          aria-hidden="true"
        >
          <WorkspaceIcon name="/inbox" />
        </span>
        <div>
          <h2 id="profile-google" className="m-0 text-lg font-bold">
            Kết nối Google
          </h2>
          <p className="m-0 mt-1 text-sm text-muted">
            Dùng Gmail để nhận hồ sơ và Google Calendar để đặt lịch phỏng
            vấn.
          </p>
        </div>
      </div>

      <Data q={google}>
        {(status) => {
          const { warning, connected } = getGoogleState(status);
          return (
            <div className="mt-4 grid gap-3 border-t border-line pt-4">
              <div className="flex flex-wrap items-center gap-2">
                {status.email && (
                  <span className="min-w-0 break-all text-sm font-semibold">
                    {status.email}
                  </span>
                )}
                <Pill
                  v={status.status}
                  label={
                    connected
                      ? "Đã kết nối"
                      : status.status === "ERROR"
                        ? "Cần kết nối lại"
                        : "Chưa kết nối"
                  }
                />
              </div>
              {warning && (
                <p className="m-0 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">
                  {warning}
                </p>
              )}
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant={connected && !warning ? "secondary" : "primary"}
                  disabled={connection.busy}
                  onClick={connectGoogle}
                >
                  {status.email ? "Kết nối lại Google" : "Kết nối Google"}
                </Button>
                {connected && (
                  <Button
                    type="button"
                    variant="danger"
                    disabled={connection.busy}
                    onClick={disconnectGoogle}
                  >
                    Ngắt kết nối
                  </Button>
                )}
              </div>
            </div>
          );
        }}
      </Data>
    </section>
  );
}
