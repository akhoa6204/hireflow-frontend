import { roleLabels } from "../../lib/labels";
import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { BrandLogo } from "../../components/branding/BrandLogo";
import { WorkspaceIcon } from "../../components/layout/WorkspaceIcon";
import { Button, Data, Field, Msg, Pill } from "../../components/ui";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { useGoogleConnection, googleConnectionWarning } from "../../hooks/useGoogleConnection";
import { useAction } from "../../hooks/useRequests";
import { form } from "../../lib/format";
import { api } from "../../services/http";

const card = "min-w-0 scroll-mt-24 rounded-panel border border-line bg-surface p-5 shadow-panel sm:p-6";

export function Profile() {
  const user = useCurrentUser();
  const canConnect = user.role !== "ADMIN";
  const { hash } = useLocation();
  useEffect(() => {
    if (hash === "#google" && canConnect) document.getElementById("google")?.scrollIntoView();
  }, [hash, canConnect]);
  const google = useGoogleConnection(canConnect);
  const connection = useAction();
  const profile = useAction();
  const password = useAction();
  const initials = user.fullName.trim().split(/\s+/).slice(-2).map(part => part[0]).join("").toLocaleUpperCase("vi");

  return (
    <div className="mx-auto grid max-w-5xl gap-5">
      <header className="relative isolate overflow-hidden rounded-2xl bg-sidebar px-5 py-6 text-white sm:px-8 sm:py-8">
        <BrandLogo symbolOnly variant="dark" size={260} alt=""
          className="pointer-events-none absolute -right-12 -top-26 -z-10 opacity-15" />
        <h1 className="m-0 text-2xl font-bold tracking-tight sm:text-3xl">Hồ sơ của tôi</h1>
        <div className="mt-5 flex min-w-0 items-center gap-4">
          <span aria-hidden="true" className="grid size-13 shrink-0 place-items-center rounded-full bg-mint text-lg font-bold text-ink">{initials}</span>
          <div className="min-w-0">
            <p className="m-0 break-words text-lg font-semibold">{user.fullName}</p>
            <p className="m-0 mt-1 break-words text-sm text-slate-300">{user.email}</p>
          </div>
          <span className="hidden shrink-0 rounded-full border border-white/25 px-3 py-1 text-xs font-semibold sm:inline">{roleLabels[user.role]}</span>
        </div>
        <span className="mt-3 inline-block rounded-full border border-white/25 px-2.5 py-1 text-xs font-semibold sm:hidden">{roleLabels[user.role]}</span>
      </header>

      {canConnect && (
        <section id="google" aria-labelledby="profile-google" className={card}>
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent" aria-hidden="true"><WorkspaceIcon name="/inbox" /></span>
            <div>
              <h2 id="profile-google" className="m-0 text-lg font-bold">Kết nối Google</h2>
              <p className="m-0 mt-1 text-sm text-muted">Dùng Gmail để nhận hồ sơ và Google Calendar để đặt lịch phỏng vấn.</p>
            </div>
          </div>
          <Msg a={connection} />
          <Data q={google}>{status => {
            const warning = googleConnectionWarning(status, false);
            const connected = status.status === "CONNECTED";
            return (
              <div className="mt-4 grid gap-3 border-t border-line pt-4">
                <div className="flex flex-wrap items-center gap-2">
                  {status.email && <span className="min-w-0 break-all text-sm font-semibold">{status.email}</span>}
                  <Pill v={status.status} label={connected ? "Đã kết nối" : status.status === "ERROR" ? "Cần kết nối lại" : "Chưa kết nối"} />
                </div>
                {warning && <p className="m-0 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">{warning}</p>}
                <div className="flex flex-wrap gap-2">
                  <Button type="button" variant={connected && !warning ? "secondary" : "primary"} disabled={connection.busy}
                    onClick={() => void connection.run(async () => {
                      const result = await api("/google/connect", "POST");
                      location.assign(result.url);
                    })}>
                    {status.email ? "Kết nối lại Google" : "Kết nối Google"}
                  </Button>
                  {connected && <Button type="button" variant="danger" disabled={connection.busy} onClick={() => {
                    if (confirm("Ngắt kết nối Google sẽ dừng tiếp nhận thư mới. Tiếp tục?"))
                      void connection.run(() => api("/google/disconnect", "POST"));
                  }}>Ngắt kết nối</Button>}
                </div>
              </div>
            );
          }}</Data>
        </section>
      )}

      <section id="personal" aria-labelledby="profile-personal" className={card}>
        <h2 id="profile-personal" className="m-0 text-lg font-bold">Thông tin cá nhân</h2>
        <Msg a={profile} />
        <form className="mt-4 grid gap-4" onSubmit={event => {
          const values = form(event);
          void profile.run(() => api("/me", "PATCH", values));
        }}>
          <Field key={user.fullName} label="Họ tên" name="fullName" autoComplete="name" defaultValue={user.fullName} />
          <Field label="Email đăng nhập" type="email" value={user.email} readOnly
            className="bg-canvas text-muted" />
          <div><Button disabled={profile.busy}>Lưu thông tin</Button></div>
        </form>
      </section>

      <section id="security" aria-labelledby="profile-security" className={card}>
        <h2 id="profile-security" className="m-0 text-lg font-bold">Đổi mật khẩu</h2>
        <Msg a={password} />
        <form className="mt-4 grid gap-4" onSubmit={event => {
          const element = event.currentTarget;
          const values = form(event);
          void password.run(async () => {
            if (values.newPassword !== values.confirmPassword) throw new Error("Mật khẩu xác nhận không khớp.");
            await api("/me/password", "POST", { current: values.current, newPassword: values.newPassword }, false);
            element.reset();
          });
        }}>
          <Field label="Mật khẩu hiện tại" name="current" type="password" autoComplete="current-password" maxLength={72} />
          <Field label="Mật khẩu mới" name="newPassword" type="password" autoComplete="new-password" minLength={10} maxLength={72} />
          <Field label="Nhập lại mật khẩu mới" name="confirmPassword" type="password" autoComplete="new-password" minLength={10} maxLength={72} />
          <div><Button disabled={password.busy}>Đổi mật khẩu</Button></div>
        </form>
      </section>
    </div>
  );
}
