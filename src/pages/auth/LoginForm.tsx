import { darkAction } from "../public/shell";
import { LoginField } from "./LoginField";
import type { useLogin } from "./useLogin";

export function LoginForm({ model }: { model: ReturnType<typeof useLogin> }) {
  const { action, showPassword, togglePassword, submitLogin } = model;

  return (
    <form className="grid gap-6" aria-busy={action.busy} onSubmit={submitLogin}>
      <LoginField id="login-email" label="Email" name="email" type="email" autoComplete="username" required />
      <LoginField
        id="login-password"
        label="Mật khẩu"
        name="password"
        type={showPassword ? "text" : "password"}
        autoComplete="current-password"
        required
        trailing={
          <button
            type="button"
            aria-controls="login-password"
            onClick={togglePassword}
            className="absolute top-1/2 right-2 min-h-10 -translate-y-1/2 cursor-pointer border-0 bg-transparent px-3 font-mono text-xs font-medium text-ink uppercase hover:text-accent focus-visible:outline-2 focus-visible:outline-accent"
          >
            {showPassword ? "Ẩn" : "Hiện"}
            <span className="sr-only"> mật khẩu</span>
          </button>
        }
      />
      <button type="submit" className={`${darkAction} mt-2 w-full`} disabled={action.busy}>
        {action.busy ? "Đang đăng nhập…" : "Đăng nhập"}
        {!action.busy && <span aria-hidden="true">→</span>}
      </button>
    </form>
  );
}
