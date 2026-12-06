import { Wordmark, actionBtn } from "./kit";
import { useEffect } from "react";
import { useBrand } from "../lib/brand";
import { applyPageSeo } from "../seo/site";
import { GUIDES, GUIDES_INDEX, GUIDES_UPDATED } from "../seo/guides";
import type { Guide } from "../seo/guides";
import { LegalLinks } from "./Legal";
import { href } from "./links";
import type { Nav } from "./links";

// Help guides: the same reading layout as the legal pages, with the guide's
// steps, a way to buy, and links to the other guides.
export function GuidePage({ guide, nav }: { guide?: Guide; nav: Nav }) {
  const brand = useBrand();
  useEffect(() => applyPageSeo(guide ?? GUIDES_INDEX), [guide]);
  const go = (path: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    nav(path);
  };
  const others = GUIDES.filter((g) => g !== guide);

  return (
    <div className="min-h-screen bg-zener-black text-white">
      <header className="border-b border-white/[0.07]">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-5 sm:px-8">
          <a
            href={href("/")}
            onClick={go("/")}
            className="text-[15px] font-black tracking-[0.34em]"
          >
            <Wordmark name={brand.display_name} />
          </a>
          <a
            href={href("/guides")}
            onClick={go("/guides")}
            className="text-[13px] text-white/45 hover:text-white"
          >
            Guides
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
        {guide ? (
          <>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              {guide.heading}
            </h1>
            <p className="mt-2 text-[13px] text-white/40">
              Updated {GUIDES_UPDATED} · Zenerlink
            </p>
            <p className="mt-8 text-[15px] leading-7 text-white/75">
              {guide.intro}
            </p>
            {guide.steps ? (
              <ol className="mt-8 list-decimal space-y-3 pl-5 text-[15px] leading-7 text-white/75">
                {guide.steps.map((s) => (
                  <li key={s.slice(0, 40)}>{s}</li>
                ))}
              </ol>
            ) : null}
            {guide.sections.map(([heading, paras]) => (
              <section key={heading} className="mt-10">
                <h2 className="text-lg font-semibold">{heading}</h2>
                {paras.map((p) => (
                  <p
                    key={p.slice(0, 40)}
                    className="mt-3 text-[15px] leading-7 text-white/65"
                  >
                    {p}
                  </p>
                ))}
              </section>
            ))}
            <a
              href={href("/")}
              onClick={go("/")}
              className={`${actionBtn} mt-12 inline-flex`}
            >
              Buy electricity
            </a>
          </>
        ) : (
          <>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Prepaid electricity guides
            </h1>
            <p className="mt-8 text-[15px] leading-7 text-white/75">
              {GUIDES_INDEX.description}
            </p>
          </>
        )}
        <section className="mt-14">
          {guide ? (
            <h2 className="text-lg font-semibold">More guides</h2>
          ) : null}
          <ul className="mt-4 space-y-4">
            {others.map((g) => (
              <li key={g.path}>
                <a
                  href={href(g.path)}
                  onClick={go(g.path)}
                  className="text-[15px] font-medium text-zener-gold hover:underline"
                >
                  {g.heading}
                </a>
                <p className="mt-1 text-[13px] leading-6 text-white/45">
                  {g.description}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="border-t border-white/[0.07]">
        <div className="mx-auto flex max-w-3xl flex-wrap justify-between gap-3 px-5 py-8 text-[12px] text-white/35 sm:px-8">
          <span>
            &copy; {brand.display_name}. A product of Zieon Energies Ltd, RC
            9519634.
          </span>
          <LegalLinks nav={nav} />
        </div>
      </footer>
    </div>
  );
}
