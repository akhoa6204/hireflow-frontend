import { Button } from "../../components/ui";


const loginInput =
  "w-full min-h-12 rounded-xl border border-line bg-white pl-11 pr-4 text-base text-ink placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

function InputIcon({ password = false }: { password?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {password ? (
        <path d="M6 11h12v10H6zM8 11V7a4 4 0 1 1 8 0v4m-4 4v2" />
      ) : (
        <path d="M3 5h18v14H3zM3 6l9 7 9-7" />
      )}
    </svg>
  );
}


import type { useLogin } from "./useLogin";

export function LoginForm({ model }: { model: ReturnType<typeof useLogin> }) {
  const {
    action,
    showPassword,
    togglePassword,
    submitLogin,
  } = model;

  return (
    <form
      className="grid gap-5"
      aria-busy={action.busy}
      onSubmit={submitLogin}
    >
      <div className="grid gap-2">
        <label className="text-sm font-semibold" htmlFor="login-email">
          Email
        </label>
        <div className="relative">
          <InputIcon />
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="username"
            required
            className={loginInput}
          />
        </div>
      </div>
      <div className="grid gap-2">
        <label className="text-sm font-semibold" htmlFor="login-password">
          Mật khẩu
        </label>
        <div className="relative">
          <InputIcon password />
          <input
            id="login-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            className={loginInput + " pr-16"}
          />
          <button
            type="button"
            aria-controls="login-password"
            onClick={togglePassword}
            className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded border-0 bg-transparent p-1 text-sm font-semibold text-accent focus-visible:outline-2 focus-visible:outline-accent"
          >
            {showPassword ? "Ẩn" : "Hiện"}
            <span className="sr-only"> mật khẩu</span>
          </button>
        </div>
      </div>
      <Button className="mt-1 min-h-12" disabled={action.busy}>
        {action.busy ? "Đang đăng nhập…" : "Đăng nhập"}
      </Button>
    </form>
  );
}
