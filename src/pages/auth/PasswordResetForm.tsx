import { darkAction, outlineAction } from "../public/shell";
import { LoginField } from "./LoginField";
import type { useLogin } from "./useLogin";

export function PasswordResetForm({ model }: { model: ReturnType<typeof useLogin> }) {
  const { action, submitPasswordReset, cancelPasswordReset } = model;
  const passwordRules = { type: "password", minLength: 10, maxLength: 72, autoComplete: "new-password", required: true } as const;

  return (
    <form className="grid gap-6" aria-busy={action.busy} onSubmit={submitPasswordReset}>
      <LoginField id="reset-password" label="Mật khẩu mới" name="password" {...passwordRules} />
      <LoginField id="reset-confirmation" label="Nhập lại mật khẩu mới" name="confirmation" {...passwordRules} />
      <div className="mt-2 grid gap-3">
        <button type="submit" className={`${darkAction} w-full`} disabled={action.busy}>
          Lưu mật khẩu và đăng nhập
        </button>
        <button type="button" className={`${outlineAction} w-full`} disabled={action.busy} onClick={cancelPasswordReset}>
          Quay lại đăng nhập
        </button>
      </div>
    </form>
  );
}
