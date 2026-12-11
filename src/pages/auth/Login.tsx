import { supportEmail } from "../public/publicConfig";
import { PublicLayout, monoLabel, publicContainer } from "../public/shell";
import { LoginForm } from "./LoginForm";
import { LoginStatement } from "./LoginStatement";
import { PasswordResetForm } from "./PasswordResetForm";
import { useLogin } from "./useLogin";

export function Login() {
  const model = useLogin();
  const resetting = Boolean(model.passwordReset);
  return (
    <PublicLayout>
      <div className={`${publicContainer} grid flex-1 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]`}>
        <LoginStatement />
        <section className="flex min-w-0 flex-col justify-center py-12 md:py-14 md:pl-14 lg:pl-20">
          <div className="w-full max-w-[26rem]">
            <p className={monoLabel}>{resetting ? "BƯỚC CUỐI" : "ĐĂNG NHẬP"}</p>
            <h1 className="m-0 mt-4 text-[clamp(2.5rem,4.5vw,3.75rem)] leading-[1.02] font-black tracking-[-0.045em]">
              {resetting ? (
                <>Tạo mật khẩu <span className="md:block">mới</span></>
              ) : (
                <>Chào mừng <span className="md:block">trở lại</span></>
              )}
            </h1>
            <p className="m-0 mt-4 mb-10 text-[1.0625rem] leading-relaxed text-slate-700">
              {resetting
                ? "Bạn cần tạo mật khẩu mới trước khi vào HireFlow."
                : "Đăng nhập vào không gian tuyển dụng của bạn."}
            </p>
            {resetting ? <PasswordResetForm model={model} /> : <LoginForm model={model} />}
            <p className="m-0 mt-10 border-t border-line pt-5 text-sm leading-relaxed text-muted">
              Tài khoản do tổ chức của bạn cấp. Cần hỗ trợ?
              <a href={`mailto:${supportEmail}`} className="block w-fit font-semibold text-ink hover:text-accent">{supportEmail}</a>
            </p>
          </div>
        </section>
      </div>
    </PublicLayout>
  );
}
