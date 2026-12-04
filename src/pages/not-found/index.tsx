import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BrandLogo } from "../../components/branding/BrandLogo";

const actionClass =
  "cursor-pointer rounded-[9px] border px-[17px] py-[13px] font-[system-ui,sans-serif] text-[0.92rem] font-[650] leading-normal no-underline hover:brightness-95 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-accent";
const sheetClass =
  "absolute w-[38%] rounded-[15px] border border-[#c8dfd8] px-[7%] pt-[13%] max-[760px]:pt-[8%]";
const lineClass =
  "my-[13%] block h-[6%] rounded-full bg-[#dcece7] first:w-[58%] first:bg-[#83c3b5] last:w-[62%]";

export default function NotFound() {
  const navigate = useNavigate();
  const canGoBack = window.history.state?.idx > 0;

  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Không tìm thấy trang · HireFlow";
    return () => {
      document.title = previousTitle;
    };
  }, []);

  return (
    <div className="m-0 min-h-svh bg-[#f6f9f8] font-[system-ui,sans-serif] text-base leading-[1.55] text-ink [&_*]:box-border">
      <header className="mx-auto max-w-[1240px] border-b border-[#dae6e2] px-8 py-7 max-[760px]:px-[22px] max-[760px]:py-[19px]">
        <BrandLogo size={41} className="block h-auto w-[148px]" />
      </header>
      <main className="mx-auto grid min-h-[calc(100svh-96px)] max-w-[1120px] grid-cols-[1fr_1.06fr] items-center gap-[60px] px-[30px] py-[55px] max-[760px]:min-h-0 max-[760px]:max-w-[550px] max-[760px]:grid-cols-1 max-[760px]:gap-[30px] max-[760px]:px-[22px] max-[760px]:py-11">
        <section aria-labelledby="not-found-title">
          <span className="rounded-full border border-[#bfdcd4] bg-[#e6f4ef] px-3 py-1.5 font-mono text-[0.9rem] font-bold text-[#0e625b]">404</span>
          <h1 id="not-found-title" className="mt-4 mb-[18px] text-[clamp(2.5rem,4.8vw,4.65rem)] leading-[1.06] tracking-[-0.065em]">
            Không tìm thấy trang
          </h1>
          <p className="m-0 max-w-[36ch] text-[1.08rem] text-[#4c606b]">
            Đường dẫn có thể đã thay đổi hoặc trang đã được gỡ. Bạn có thể quay
            lại hoặc tiếp tục từ trang tổng quan.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              className={`${actionClass} border-accent bg-accent text-white`}
              to="/dashboard"
              replace
            >
              Về trang tổng quan <span aria-hidden="true">→</span>
            </Link>
            {canGoBack && (
              <button
                className={`${actionClass} border-[#d5e4df] bg-white text-ink`}
                type="button"
                onClick={() => navigate(-1)}
              >
                Quay lại
              </button>
            )}
          </div>
        </section>
        <div className="relative isolate aspect-[1.15] min-w-0 overflow-hidden rounded-[32px] border border-[#cde4dc] bg-[radial-gradient(#83b4a8_1px,transparent_1.5px),linear-gradient(145deg,#eaf7f2,#d7ebe4)] bg-size-[21px_21px,100%_100%] max-[760px]:aspect-[1.5]" aria-hidden="true">
          <div className={`${sheetClass} top-[22%] left-[44%] h-[58%] rotate-[14deg] bg-[#edf7f4] shadow-[0_10px_30px_#113e341c]`}>
            <i className={lineClass} />
            <i className={lineClass} />
          </div>
          <div className={`${sheetClass} top-[17%] left-[29%] h-[63%] -rotate-10 bg-white shadow-[0_18px_45px_#113e342b]`}>
            <i className={lineClass} />
            <i className={lineClass} />
            <i className={lineClass} />
            <i className={lineClass} />
          </div>
          <div className="absolute top-[41%] left-[53%] grid aspect-square w-[27%] place-items-center rounded-full border-[clamp(7px,1.1vw,13px)] border-accent bg-[#dcf4ecdd] font-[system-ui] text-[clamp(18px,3vw,37px)] font-[750] text-[#0e625b] shadow-[0_12px_26px_#094d4538] after:absolute after:top-[87%] after:left-[79%] after:h-[16%] after:w-[68%] after:origin-[9%_center] after:rotate-45 after:rounded-full after:bg-accent after:content-['']">?</div>
        </div>
      </main>
    </div>
  );
}
