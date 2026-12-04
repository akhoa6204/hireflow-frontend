import { profileCard } from "./profile-styles";
import { Button, Field } from "../../components/ui";

import type { useProfile } from "./useProfile";

export function PersonalInfoPanel({ model }: { model: ReturnType<typeof useProfile> }) {
  const {
    user,
    profile,
    saveProfile,
  } = model;

  return (
    <section
      id="personal"
      aria-labelledby="profile-personal"
      className={profileCard}
    >
      <h2 id="profile-personal" className="m-0 text-lg font-bold">
        Thông tin cá nhân
      </h2>

      <form
        className="mt-4 grid gap-4"
        onSubmit={saveProfile}
      >
        <Field
          key={user.fullName}
          label="Họ tên"
          name="fullName"
          autoComplete="name"
          defaultValue={user.fullName}
        />
        <Field
          label="Email đăng nhập"
          type="email"
          value={user.email}
          readOnly
          className="bg-canvas text-muted"
        />
        <div>
          <Button disabled={profile.busy}>Lưu thông tin</Button>
        </div>
      </form>
    </section>
  );
}
