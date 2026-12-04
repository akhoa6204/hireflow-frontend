
import { BrandLogo } from "../../components/branding/BrandLogo";

import { LoginBrandPanel } from "./LoginBrandPanel";
import { LoginForm } from "./LoginForm";
import { useLogin } from "./useLogin";

export function Login() {
  const model = useLogin();
  return (
    <main className="grid min-h-dvh bg-surface md:grid-cols-[55%_45%]">
      <LoginBrandPanel />
      <section className="grid min-w-0 place-items-center px-[clamp(1.5rem,5vw,5rem)] py-10">
        <div className="w-full max-w-100">
          <BrandLogo
            tagline
            size={52}
            className="mb-10 max-w-full object-contain object-left"
          />
          <h1 className="m-0 text-[clamp(1.9rem,3vw,2.8rem)] leading-tight tracking-tight">
            Chào mừng trở lại
          </h1>
          <p className="mt-2 mb-8 text-muted">
            Đăng nhập vào không gian tuyển dụng của bạn.
          </p>
          <LoginForm model={model} />

        </div>
      </section>
    </main>
  );
}
