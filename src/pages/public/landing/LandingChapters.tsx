import { publicContainer } from "../shell";
import { ToolLogo } from "./ToolLogo";
import { chapters, googleLogo, type Chapter, type ChapterTag } from "./landingContent";

function ChapterTagLabel({ label, tool }: ChapterTag) {
  return (
    <li className="inline-flex items-center gap-2">
      {tool ? <ToolLogo src={googleLogo(tool)} size={20} /> : <span aria-hidden="true">—</span>}
      {label}
    </li>
  );
}

function ChapterBlock({ id, index, word, title, body, tags, highlight }: Chapter) {
  return (
    <article id={id} aria-labelledby={`${id}-title`} className="scroll-mt-4 border-b border-line">
      <div className={`${publicContainer} flex flex-wrap gap-x-16 gap-y-8 py-16`}>
        <div className="min-w-0 flex-[1_1_22rem]">
          <p className="m-0 font-mono text-[0.8125rem] text-muted">{index}</p>
          <p aria-hidden="true" className={`m-0 mt-2 text-[clamp(3.5rem,8vw,6rem)] leading-none font-black tracking-[-0.05em] ${highlight ? "text-accent" : "text-ink"}`}>
            {word}
          </p>
        </div>
        <div className="min-w-0 flex-[1.4_1_30rem]">
          <h2 id={`${id}-title`} className="m-0 text-[2.125rem] leading-tight font-bold tracking-tight">{title}</h2>
          <p className="m-0 mt-3.5 text-lg leading-relaxed text-slate-700">{body}</p>
          <ul className="m-0 mt-5.5 flex list-none flex-wrap gap-x-7 gap-y-2 p-0 font-mono text-[0.8125rem] text-ink">
            {tags.map((tag) => <ChapterTagLabel key={tag.label} {...tag} />)}
          </ul>
        </div>
      </div>
    </article>
  );
}

export function LandingChapters() {
  return (
    <section aria-label="Bốn bước tuyển dụng" className="border-t border-ink">
      {chapters.map((chapter) => <ChapterBlock key={chapter.id} {...chapter} />)}
    </section>
  );
}
