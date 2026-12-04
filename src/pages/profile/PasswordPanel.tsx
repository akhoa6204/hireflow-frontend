import { profileCard } from "./profile-styles";
import { Button, Field } from "../../components/ui";

import type { useProfile } from "./useProfile";

export function PasswordPanel({ model }: { model: ReturnType<typeof useProfile> }) {
  const {
    password,
    changePassword,
  } = model;

  return (
    <section
      id="security"
      aria-labelledby="profile-security"
      className={profileCard}
    >
      <h2 id="profile-security" className="m-0 text-lg font-bold">
        Đổi mật khẩu
      </h2>

      <form
        className="mt-4 grid gap-4"
        onSubmit={changePassword}
      >
        <Field
          label="Mật khẩu hiện tại"
          name="current"
          type="password"
          autoComplete="current-password"
          maxLength={72}
        />
        <Field
          label="Mật khẩu mới"
          name="newPassword"
          type="password"
          autoComplete="new-password"
          minLength={10}
          maxLength={72}
        />
        <Field
          label="Nhập lại mật khẩu mới"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          minLength={10}
          maxLength={72}
        />
        <div>
          <Button disabled={password.busy}>Đổi mật khẩu</Button>
        </div>
      </form>
    </section>
  );
}
