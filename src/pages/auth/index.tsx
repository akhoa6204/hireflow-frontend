import { useData, useAction } from "../../hooks/useRequests";
import { form } from "../../lib/format";
import { Button, Data, Field, Msg, Select } from "../../components/ui";
import { displayLabel } from "../../lib/labels";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { api } from "../../services/http";

import { BrandLogo } from "../../components/branding/BrandLogo";
import { BrandIllustration } from "../../components/branding/BrandIllustration";
import { useAuth } from "../../hooks/useAuth";

const loginInput = "w-full min-h-12 rounded-xl border border-line bg-white pl-11 pr-4 text-base text-ink placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

function InputIcon({ password = false }: { password?: boolean }) {
  return (
    <svg aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {password ? <path d="M6 11h12v10H6zM8 11V7a4 4 0 1 1 8 0v4m-4 4v2" /> : <path d="M3 5h18v14H3zM3 6l9 7 9-7" />}
    </svg>
  );
}

export function Login() {
  const { login } = useAuth();
  const action = useAction();
  const [showPassword, setShowPassword] = useState(false);

  return (
    <main className="grid min-h-dvh bg-surface md:grid-cols-[55%_45%]">
      <section className="relative hidden min-w-0 flex-col justify-center overflow-hidden bg-sidebar px-[clamp(1.5rem,4.5vw,6rem)] py-12 text-white md:flex" aria-labelledby="login-brand-heading">
        <BrandLogo variant="dark" tagline size={52} className="relative mb-10 max-w-full object-contain object-left" />
        <BrandLogo variant="dark" symbolOnly size={520} alt="" className="pointer-events-none absolute -right-56 -top-52 opacity-10" />
        <h2 id="login-brand-heading" lang="en" className="relative m-0 max-w-140 text-[clamp(2.25rem,4.2vw,4.75rem)] leading-[1.05] font-extrabold tracking-[-0.055em]">
          Simplify hiring. <span className="block text-mint">Find the right talent.</span>
        </h2>
        <p lang="en" className="relative mt-5 mb-8 max-w-108 text-base leading-relaxed text-slate-300">
          Manage candidates, connect recruitment channels, and build exceptional teams — all in one workspace.
        </p>
        <div className="relative -mx-3"><BrandIllustration /></div>
      </section>
      <section className="grid min-w-0 place-items-center px-[clamp(1.5rem,5vw,5rem)] py-10">
        <div className="w-full max-w-100">
          <BrandLogo tagline size={52} className="mb-10 max-w-full object-contain object-left" />
          <h1 className="m-0 text-[clamp(1.9rem,3vw,2.8rem)] leading-tight tracking-tight">Chào mừng trở lại</h1>
          <p className="mt-2 mb-8 text-muted">Đăng nhập vào không gian tuyển dụng của bạn.</p>
          <form className="grid gap-5" aria-busy={action.busy} onSubmit={(event) => {
            const values = form(event);
            void action.run(() => login({ email: values.email, password: values.password }));
          }}>
            <div className="grid gap-2">
              <label className="text-sm font-semibold" htmlFor="login-email">Email</label>
              <div className="relative">
                <InputIcon />
                <input id="login-email" name="email" type="email" autoComplete="username" required className={loginInput} />
              </div>
            </div>
            <div className="grid gap-2">
              <label className="text-sm font-semibold" htmlFor="login-password">Mật khẩu</label>
              <div className="relative">
                <InputIcon password />
                <input id="login-password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" required className={loginInput + " pr-16"} />
                <button type="button" aria-controls="login-password" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded border-0 bg-transparent p-1 text-sm font-semibold text-accent focus-visible:outline-2 focus-visible:outline-accent">
                  {showPassword ? "Ẩn" : "Hiện"}<span className="sr-only"> mật khẩu</span>
                </button>
              </div>
            </div>
            <Button className="mt-1 min-h-12" disabled={action.busy}>{action.busy ? "Đang đăng nhập…" : "Đăng nhập"}</Button>
          </form>
          <Msg a={action} />
        </div>
      </section>
    </main>
  );
}

function tokenFromUrl() {
  return (
    new URLSearchParams(location.hash.slice(1)).get("token") ||
    new URLSearchParams(location.search).get("token") ||
    ""
  );
}

export function PublicForm({ feedback = false }: { feedback?: boolean }) {
  const [token] = useState(tokenFromUrl);
  const a = useAction();
  const [done, D] = useState(false);
  const q = useData(
    "/public/feedback?token=" + encodeURIComponent(token),
    feedback && !!token,
  );
  useEffect(() => {
    if (location.hash || location.search)
      history.replaceState(null, "", location.pathname);
  }, []);
  return (
    <main className="min-h-dvh grid place-items-center p-4 [background:radial-gradient(ellipse_at_12%_10%,_#224d52,_transparent_55%),_var(--color-sidebar)] text-white">
      <div className="text-ink bg-white rounded-[1.2rem] [padding:clamp(1.25rem,_5vw,_2.75rem)] [width:min(100%,_30rem)] [box-shadow:0_24px_75px_#05172280] [&_h1]:[font-size:clamp(1.55rem,_4vw,_2rem)] [&_form]:mt-[1.35rem]">
        <BrandLogo tagline className="mb-8 max-w-full object-contain object-left" />
        <h1 className="[font-size:clamp(1.65rem,_3vw,_2.35rem)] [letter-spacing:-0.045em] [line-height:1.16] [margin:0_0_0.4rem]">{feedback ? "Đánh giá phỏng vấn" : "Kích hoạt tài khoản"}</h1>
        {!token ? (
          <p className="my-[0.45rem] mx-0">Thiếu token từ đường dẫn email.</p>
        ) : done ? (
          <p className="my-3 wrap-anywhere rounded-[0.55rem] bg-[#e3f5ed] px-[0.85rem] py-[0.65rem] text-[#18573f]">
            Hoàn tất.{" "}
            {feedback ? (
              "Cảm ơn bạn đã đánh giá."
            ) : (
              <Link to="/login" className="text-accent-hover [text-underline-offset:0.2em] not-hover:no-underline focus-visible:outline-3 focus-visible:outline-[#2d92ad] focus-visible:outline-offset-2">Đăng nhập</Link>
            )}
          </p>
        ) : (
          <>
            {feedback && (
              <Data q={q}>
                {(v) => (
                  <p className="my-[0.45rem] mx-0">
                    {v.candidateName} · {v.jobTitle}
                  </p>
                )}
              </Data>
            )}
            <form
              onSubmit={(e) => {
                const b = form(e);
                void a.run(async () => {
                  await api(
                    feedback ? "/public/feedback" : "/auth/accept-invite",
                    "POST",
                    feedback
                      ? {
                          token,
                          technical: +b.technical,
                          communication: +b.communication,
                          problemSolving: +b.problemSolving,
                          recommendation: b.recommendation,
                          ...(b.strengths ? { strengths: b.strengths } : {}),
                          ...(b.weaknesses ? { weaknesses: b.weaknesses } : {}),
                        }
                      : { token, password: b.password },
                    false,
                  );
                  D(true);
                });
              }} className="grid gap-4"
            >
              {feedback ? (
                <>
                  {["technical", "communication", "problemSolving"].map(
                    (n, i) => (
                      <Select
                        key={n}
                        label={
                          ["Kỹ thuật", "Giao tiếp", "Giải quyết vấn đề"][i]
                        }
                        name={n}
                        options={[1, 2, 3, 4, 5].map((x) => [
                          String(x),
                          `${x}/5`,
                        ])}
                      />
                    ),
                  )}
                  <Field label="Điểm mạnh" name="strengths" required={false} />
                  <Field label="Điểm yếu" name="weaknesses" required={false} />
                  <Select
                    label="Đề xuất"
                    name="recommendation"
                    options={["STRONG_HIRE", "HIRE", "CONSIDER", "NO_HIRE"].map(
                      (x) => [x, displayLabel(x)],
                    )}
                  />
                </>
              ) : (
                <Field
                  label="Mật khẩu mới (ít nhất 10 ký tự)"
                  name="password"
                  type="password"
                />
              )}
              <Button disabled={a.busy || (feedback && !q.isSuccess)}>
                Gửi
              </Button>
            </form>
            <Msg a={a} />
          </>
        )}
      </div>
    </main>
  );
}
