
import { BrandLogo } from "../../components/branding/BrandLogo";
import { BrandIllustration } from "../../components/branding/BrandIllustration";


export function LoginBrandPanel() {
  return (
    <section
      className="relative hidden min-w-0 flex-col justify-center overflow-hidden bg-sidebar px-[clamp(1.5rem,4.5vw,6rem)] py-12 text-white md:flex"
      aria-labelledby="login-brand-heading"
    >
      <BrandLogo
        variant="dark"
        tagline
        size={52}
        className="relative mb-10 max-w-full object-contain object-left"
      />
      <BrandLogo
        variant="dark"
        symbolOnly
        size={520}
        alt=""
        className="pointer-events-none absolute -right-56 -top-52 opacity-10"
      />
      <h2
        id="login-brand-heading"
        lang="en"
        className="relative m-0 max-w-140 text-[clamp(2.25rem,4.2vw,4.75rem)] leading-[1.05] font-extrabold tracking-[-0.055em]"
      >
        Simplify hiring.{" "}
        <span className="block text-mint">Find the right talent.</span>
      </h2>
      <p
        lang="en"
        className="relative mt-5 mb-8 max-w-108 text-base leading-relaxed text-slate-300"
      >
        Manage candidates, connect recruitment channels, and build exceptional
        teams — all in one workspace.
      </p>
      <div className="relative -mx-3">
        <BrandIllustration />
      </div>
    </section>
  );
}
