import { chapters } from "./landingContent";

export function LandingNav() {
  return (
    <nav aria-label="Các bước" className="hidden flex-wrap gap-7 font-mono text-[0.8125rem] font-medium md:flex">
      {chapters.map(({ id, index, word }) => (
        <a key={id} href={`#${id}`} className="text-ink no-underline hover:text-accent">
          {index.slice(0, 2)} {word.replace(".", "")}
        </a>
      ))}
      <a href="#du-lieu" className="text-ink no-underline hover:text-accent">Dữ liệu</a>
    </nav>
  );
}
