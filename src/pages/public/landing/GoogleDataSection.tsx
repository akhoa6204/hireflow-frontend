import { publicContainer } from "../shell";
import { Link } from "react-router-dom";
import { policyLinks } from "../publicConfig";
import { ToolLogo } from "./ToolLogo";
import { googleLogo, googleTools } from "./landingContent";

export function GoogleDataSection() {
  return (
    <section id="du-lieu" aria-labelledby="du-lieu-title" className={`${publicContainer} flex scroll-mt-4 flex-wrap gap-12 py-24`}>
      <div className="min-w-0 flex-[1_1_22rem]">
        <h2 id="du-lieu-title" className="m-0 text-[clamp(2.5rem,5vw,3.5rem)] leading-[1.02] font-black tracking-[-0.045em]">
          Dữ liệu Google, nói rõ từng dòng.
        </h2>
        <p className="m-0 mt-4.5 text-[1.0625rem] leading-relaxed text-slate-700">
          Token mã hóa AES-256-GCM. Không bán dữ liệu, không quảng cáo, không huấn luyện AI. Ngắt kết nối bất cứ lúc nào trong trang hồ sơ.
        </p>
        <nav aria-label="Chính sách dữ liệu" className="mt-5 flex flex-wrap gap-x-5.5 gap-y-2 text-[0.9375rem] font-semibold">
          {policyLinks.map(([path, label]) => (
            <Link key={path} to={path} className="text-accent hover:text-accent-hover">{label}</Link>
          ))}
        </nav>
      </div>
      <dl className="m-0 min-w-0 flex-[1.4_1_30rem] border-t border-ink">
        {googleTools.map((tool) => (
          <div key={tool.id} className="grid gap-x-6 gap-y-2 border-b border-line py-4.5 sm:grid-cols-[13rem_minmax(0,1fr)]">
            <dt className="flex items-center gap-2.5 text-[1.0625rem] font-extrabold">
              <ToolLogo src={googleLogo(tool.id)} size={24} />
              {tool.name}
            </dt>
            <dd className="m-0 text-base leading-normal text-slate-700">{tool.purpose}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
