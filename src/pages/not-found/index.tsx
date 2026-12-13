import { useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { PublicLayout, darkAction, monoLabel, outlineAction, publicContainer } from "../public/shell";

export default function NotFound() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { user } = useAuth();
  const canGoBack = window.history.state?.idx > 0;
  const home = user
    ? { to: "/dashboard", label: "Về trang tổng quan" }
    : { to: "/", label: "Về trang chủ" };

  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Không tìm thấy trang · HireFlow";
    return () => {
      document.title = previousTitle;
    };
  }, []);

  return (
    <PublicLayout>
      <div className={`${publicContainer} grid flex-1 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]`}>
        <section aria-hidden="true" className="hidden min-w-0 flex-col justify-between border-r border-ink py-14 pr-12 md:flex">
          <p className={monoLabel}>MÃ LỖI · HTTP 404</p>
          <p className="m-0 my-10 border-y border-line text-[clamp(6rem,14vw,12rem)] leading-[1] font-black tracking-[-0.07em] text-ink">
            4<span className="text-accent">0</span>4
          </p>
          <p className={monoLabel}>Không gian tuyển dụng HireFlow</p>
        </section>
        <section aria-labelledby="not-found-title" className="flex min-w-0 flex-col justify-center py-12 md:py-14 md:pl-14 lg:pl-20">
          <div className="w-full max-w-[30rem]">
            <p className={monoLabel}>LỖI 404 · KHÔNG TÌM THẤY</p>
            <h1 id="not-found-title" className="m-0 mt-4 text-[clamp(2.5rem,4.5vw,3.75rem)] leading-[1.02] font-black tracking-[-0.045em]">
              Không tìm thấy <span className="md:block">trang này</span>
            </h1>
            <p className="m-0 mt-4 text-[1.0625rem] leading-relaxed text-slate-700">
              Đường dẫn có thể đã thay đổi hoặc trang đã được gỡ.
            </p>
            <p className="m-0 mt-6 border-y border-line py-3 font-mono text-sm break-all text-muted">
              {pathname}
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link className={darkAction} to={home.to} replace>
                {home.label} <span aria-hidden="true">→</span>
              </Link>
              {canGoBack && (
                <button className={outlineAction} type="button" onClick={() => navigate(-1)}>
                  Quay lại
                </button>
              )}
            </div>
          </div>
        </section>
      </div>
    </PublicLayout>
  );
}
