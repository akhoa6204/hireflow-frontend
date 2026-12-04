import { Button,Data,Field } from "../../components/ui";
import { Link } from "react-router-dom";

import { BrandLogo } from "../../components/branding/BrandLogo";

import { InterviewFeedbackFields } from "./InterviewFeedbackFields";
import { usePublicForm } from "./usePublicForm";

export function PublicForm({ feedback = false }: { feedback?: boolean }) {
  const { token, a, done, q, submit } = usePublicForm(feedback);
  return (
    <main className="min-h-dvh grid place-items-center p-4 [background:radial-gradient(ellipse_at_12%_10%,_#224d52,_transparent_55%),_var(--color-sidebar)] text-white">
      <div className="text-ink bg-white rounded-[1.2rem] [padding:clamp(1.25rem,_5vw,_2.75rem)] [width:min(100%,_30rem)] [box-shadow:0_24px_75px_#05172280] [&_h1]:[font-size:clamp(1.55rem,_4vw,_2rem)] [&_form]:mt-[1.35rem]">
        <BrandLogo
          tagline
          className="mb-8 max-w-full object-contain object-left"
        />
        <h1 className="[font-size:clamp(1.65rem,_3vw,_2.35rem)] [letter-spacing:-0.045em] [line-height:1.16] [margin:0_0_0.4rem]">
          {feedback ? "Đánh giá phỏng vấn" : "Kích hoạt tài khoản"}
        </h1>
        {!token ? (
          <p className="my-[0.45rem] mx-0">Thiếu token từ đường dẫn email.</p>
        ) : done ? (
          <p className="my-3 wrap-anywhere rounded-[0.55rem] bg-[#e3f5ed] px-[0.85rem] py-[0.65rem] text-[#18573f]">
            Hoàn tất.{" "}
            {feedback ? (
              "Cảm ơn bạn đã đánh giá."
            ) : (
              <Link
                to="/login"
                className="text-accent-hover [text-underline-offset:0.2em] not-hover:no-underline focus-visible:outline-3 focus-visible:outline-[#2d92ad] focus-visible:outline-offset-2"
              >
                Đăng nhập
              </Link>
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
              onSubmit={submit}
              className="grid gap-4"
            >
              {feedback ? (
                <InterviewFeedbackFields />
              ) : (
                <Field label="Mật khẩu mới (ít nhất 10 ký tự)" name="password" type="password" />
              )}
              <Button disabled={a.busy || (feedback && !q.isSuccess)}>
                Gửi
              </Button>
            </form>

          </>
        )}
      </div>
    </main>
  );
}
