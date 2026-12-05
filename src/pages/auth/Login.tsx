import { Button, Field } from "../../components/ui";

import { PublicLayout } from "../public/PublicSite";

import { LoginBrandPanel } from "./LoginBrandPanel";
import { LoginForm } from "./LoginForm";
import { useLogin } from "./useLogin";

export function Login() {
  const model = useLogin();
  return (
    <PublicLayout>
      <div className="grid flex-1 bg-surface md:grid-cols-[55%_45%]">
        <LoginBrandPanel />
        <section className="grid min-w-0 place-items-center px-[clamp(1.5rem,5vw,5rem)] py-10">
          <div className="w-full max-w-100">
            <h1 className="m-0 text-[clamp(1.9rem,3vw,2.8rem)] leading-tight tracking-tight">
              {model.passwordReset ? "Tạo mật khẩu mới" : "Chào mừng trở lại"}
            </h1>
            <p className="mt-2 mb-8 text-muted">
              {model.passwordReset
                ? "Bạn cần tạo mật khẩu mới trước khi vào HireFlow."
                : "Đăng nhập vào không gian tuyển dụng của bạn."}
            </p>
            {model.passwordReset ? (
              <form className="grid gap-4" onSubmit={model.submitPasswordReset}>
                <Field
                  label="Mật khẩu mới"
                  name="password"
                  type="password"
                  minLength={10}
                  maxLength={72}
                  autoComplete="new-password"
                />
                <Field
                  label="Nhập lại mật khẩu mới"
                  name="confirmation"
                  type="password"
                  minLength={10}
                  maxLength={72}
                  autoComplete="new-password"
                />
                <Button type="submit" disabled={model.action.busy}>
                  Lưu mật khẩu và đăng nhập
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  disabled={model.action.busy}
                  onClick={model.cancelPasswordReset}
                >
                  Quay lại đăng nhập
                </Button>
              </form>
            ) : (
              <LoginForm model={model} />
            )}
          </div>
        </section>
      </div>
    </PublicLayout>
  );
}
