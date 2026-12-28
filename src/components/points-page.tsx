import type { ReactNode } from "react";
import { PageHeader } from "@/components/page-header";
import { container } from "@/components/ui";

type Props = { title: string; intro: string; sections: { title: string; points: ReactNode[] }[] };

/** A page of rules or facts: a title, and a list under each heading. */
export function PointsPage({ title, intro, sections }: Props) {
  return (
    <>
      <PageHeader back={{ href: "/", label: "Home page" }} />
      <main className={`${container} pt-5 pb-16 sm:pt-10`}>
        <h1 className="text-[clamp(2.25rem,5vw,3.25rem)] leading-none font-black tracking-[-0.035em]">{title}</h1>
        <p className="mt-3 max-w-[60ch] text-lg text-muted">{intro}</p>
        {sections.map((section) => (
          <section key={section.title} className="mt-9 max-w-[68ch]">
            <h2 className="text-2xl font-black">{section.title}</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-muted">
              {section.points.map((point, i) => (
                <li key={i}>{point}</li>
              ))}
            </ul>
          </section>
        ))}
      </main>
    </>
  );
}
