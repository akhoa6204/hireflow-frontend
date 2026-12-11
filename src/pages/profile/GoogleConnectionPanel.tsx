import { Link } from "react-router-dom";
import { googlePermissionsUrl } from "../public/PublicSite";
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
    revocationUnconfirmed,
    getGoogleState,
  } = model;

  return (
    <section id="google" aria-labelledby="profile-google" className={profileCard}>
      <div className="flex items-start gap-3">
        <span
          className="grid size-10 shrink-0 place-items-center bg-accent-soft text-accent"
          aria-hidden="true"
        >
          <WorkspaceIcon name="/inbox" />
        </span>
        <div>
          <h2 id="profile-google" className="m-0 text-lg font-bold">
            Kết nối Google
          </h2>
          <p className="m-0 mt-1 text-sm text-muted">
            Kết nối Gmail để nhận và gửi thư tuyển dụng, Forms và Drive để nhập hồ sơ từ biểu mẫu, và Calendar để quản lý lịch phỏng vấn.
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm">
        <Link to="/privacy">Cách HireFlow sử dụng dữ liệu Google</Link>
        <Link to="/data-deletion">Yêu cầu xóa dữ liệu</Link>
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
                <p className="m-0 border-l-2 border-amber-500 bg-amber-50 px-3 py-2 text-sm text-amber-900">
                  {warning}
                </p>
              )}
              {revocationUnconfirmed && !connected && (
                <p role="status" className="m-0 text-sm text-amber-900">
                  HireFlow đã ngắt kết nối. Google chưa xác nhận thu hồi quyền truy cập.
                </p>
              )}
              {!connected && status.email && (
                <a className="text-sm" href={googlePermissionsUrl}>
                  Quản lý quyền truy cập trong Tài khoản Google
                </a>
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
                {(connected || status.status === "ERROR") && (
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
