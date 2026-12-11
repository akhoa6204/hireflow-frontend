import { Link } from "react-router-dom";
import { supportEmail } from "../PublicSite";
import { darkAction, landingContainer } from "./landingContent";

export function LandingCallToAction() {
  return (
    <section aria-labelledby="bat-dau-title" className="border-t border-ink">
      <div className={`${landingContainer} flex flex-wrap items-end justify-between gap-7 pt-18 pb-14`}>
        <h2 id="bat-dau-title" className="m-0 text-[clamp(3.5rem,13vw,12.5rem)] leading-[0.9] font-black tracking-[-0.07em] text-accent">
          Bắt đầu.
        </h2>
        <div className="min-w-0 flex-[0_1_22.5rem] pb-3.5">
          <p className="m-0 text-base leading-relaxed text-slate-700">
            Đăng nhập bằng tài khoản tổ chức đã cấp. Cần hỗ trợ:{" "}
            <a href={`mailto:${supportEmail}`} className="font-bold break-all text-ink">{supportEmail}</a>
          </p>
          <Link to="/login" className={`${darkAction} mt-4.5`}>
            Vào không gian làm việc <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
