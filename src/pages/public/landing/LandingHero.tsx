import { publicContainer, darkAction } from "../shell";
import { Link } from "react-router-dom";
import { ToolLogo } from "./ToolLogo";
import { googleLogo, googleTools, heroWords, type HeroWord } from "./landingContent";

function HeroWordRow({ word, note, logos, highlight }: HeroWord) {
  return (
    <span className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-b border-line">
      <span className={`text-[clamp(4.5rem,13vw,11.5rem)] leading-[1.04] font-black tracking-[-0.06em] ${highlight ? "text-accent" : "text-ink"}`}>
        {word}
      </span>
      <span aria-hidden="true" className="inline-flex items-center gap-3 pb-3 font-mono text-[0.9375rem] font-medium tracking-normal text-muted sm:whitespace-nowrap">
        <span className="inline-flex gap-1.5">
          {logos.map((logo) => <ToolLogo key={logo} src={logo} />)}
        </span>
        {note}
      </span>
    </span>
  );
}

export function LandingHero() {
  return (
    <section className={`${publicContainer} pt-6`}>
      <h1 aria-label={heroWords.map(({ word }) => word).join(" ")} className="m-0 flex flex-col">
        {heroWords.map((item) => <HeroWordRow key={item.word} {...item} />)}
      </h1>
      <div className="flex flex-wrap items-end justify-between gap-7 pt-10 pb-22">
        <div className="min-w-0 max-w-140">
          <p className="m-0 text-[1.375rem] leading-normal text-ink">
            HireFlow là không gian làm việc cho đội tuyển dụng. Bốn việc bạn làm mỗi ngày, gom về một chỗ, nối sẵn với Google Workspace.
          </p>
          <ul aria-label="Công cụ Google được hỗ trợ" className="m-0 mt-5 flex list-none flex-wrap items-center gap-x-4.5 gap-y-2.5 p-0">
            <li className="font-mono text-[0.8125rem] text-muted">Nối sẵn với</li>
            {googleTools.map((tool) => (
              <li key={tool.id} className="inline-flex items-center gap-1.5 text-sm font-semibold">
                <ToolLogo src={googleLogo(tool.id)} />
                {tool.shortName}
              </li>
            ))}
          </ul>
        </div>
        <Link to="/login" className={darkAction}>
          Vào không gian làm việc <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  );
}
