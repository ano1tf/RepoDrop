import type { Metadata } from "next";
import { GuideProse } from "@/components/GuideProse";
import LocaleLink from "@/components/LocaleLink";
import { ArrowLeft, ArrowRight, Calendar, ChevronDown } from "lucide-react";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { getT } from "@/lib/i18n/server";
import { ogLocaleOf } from "@/lib/i18n/locales";
import { formatNumber } from "@/lib/i18n/format";
import {
  buildArticleStructuredData,
  buildPageMetadata,
  resolveSiteUrl,
  serializeJsonLd,
} from "@/lib/seo";
import { getGuides } from "@/lib/seo-guides";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const [{ slug }, { locale, t }] = await Promise.all([params, getT()]);
  const guides = getGuides(locale);
  const guide = guides.find((g) => g.slug === slug);
  if (!guide) return {};

  // Lien de navigation séquentielle entre guides (rel="prev"/"next") :
  // consolide le maillage interne et aide les moteurs à reconstituer la
  // structure de l'index des guides.
  const currentIndex = guides.findIndex((g) => g.slug === guide.slug);
  const prev = currentIndex > 0 ? guides[currentIndex - 1] : undefined;
  const next =
    currentIndex >= 0 && currentIndex < guides.length - 1
      ? guides[currentIndex + 1]
      : undefined;

  return buildPageMetadata({
    title: guide.title,
    description: guide.description,
    path: `/guides/${guide.slug}`,
    ogLocale: ogLocaleOf(locale),
    keywords: guide.keywords,
    // Contenu éditorial daté : type article et dates dans OpenGraph.
    ogType: "article",
    article: {
      publishedTime: guide.datePublished,
      modifiedTime: guide.dateModified,
      section: t.guides.guidesTitle,
      tags: guide.keywords,
    },
    // rel="prev"/"next" dans le <head> (balises <link>).
    prev: prev ? `/guides/${prev.slug}` : undefined,
    next: next ? `/guides/${next.slug}` : undefined,
  });
}

export default async function GuidePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const [{ slug }, reqHeaders, { locale, t }] = await Promise.all([
    params,
    headers(),
    getT(),
  ]);
  const guides = getGuides(locale);
  const guide = guides.find((g) => g.slug === slug);
  if (!guide) notFound();

  const baseUrl = resolveSiteUrl({ headers: reqHeaders });

  const related = guide.related
    .map((s) => guides.find((g) => g.slug === s))
    .filter((g): g is NonNullable<typeof g> => Boolean(g));

  // Navigation séquentielle (rel="prev"/"next") : guide précédent / suivant.
  const currentIndex = guides.findIndex((g) => g.slug === guide.slug);
  const prev = currentIndex > 0 ? guides[currentIndex - 1] : undefined;
  const next =
    currentIndex >= 0 && currentIndex < guides.length - 1
      ? guides[currentIndex + 1]
      : undefined;

  const jsonLd = serializeJsonLd(
    buildArticleStructuredData({
      origin: baseUrl,
      inLanguage: locale,
      title: guide.title,
      description: guide.description,
      datePublished: guide.datePublished,
      dateModified: guide.dateModified,
      keywords: guide.keywords,
      steps: guide.steps,
      faq: guide.faq,
      breadcrumbs: [
        { name: t.footer.home, path: "/" },
        { name: t.guides.guidesTitle, path: "/guides" },
        { name: guide.title, path: `/guides/${guide.slug}` },
      ],
    }),
  );

  return (
    <main className="flex-1">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd }}
      />
      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        {/* Breadcrumb visible */}
        <nav aria-label={t.guides.guidesTitle} className="mb-8">
          <ol className="flex flex-wrap items-center gap-1.5 text-xs text-mist">
            <li>
              <LocaleLink
                href="/"
                className="transition-colors hover:text-chalk"
              >
                {t.footer.home}
              </LocaleLink>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <LocaleLink
                href="/guides"
                className="transition-colors hover:text-chalk"
              >
                {t.guides.guidesTitle}
              </LocaleLink>
            </li>
            <li aria-hidden="true">/</li>
            <li className="truncate text-chalk">{guide.title}</li>
          </ol>
        </nav>

        <article className="animate-fade-up">
          <div>
            <h1 className="max-w-[24ch] font-display text-[clamp(1.9rem,1.4rem+1.9vw,2.75rem)] font-medium leading-[1.1] tracking-tight text-chalk">
              {guide.title}
            </h1>
            <div className="mt-3 flex items-center gap-2 text-xs text-mist">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              <time dateTime={guide.dateModified}>
                {new Intl.DateTimeFormat(locale, {
                  dateStyle: "long",
                  timeZone: "UTC",
                }).format(new Date(guide.dateModified))}
              </time>
            </div>
            <p className="mt-5 max-w-[58ch] text-lead leading-relaxed text-mist">
              {guide.intro}
            </p>

            {/* Étapes HowTo */}
            <section className="mt-10">
              <h2 className="font-display text-title font-medium tracking-tight text-chalk">
                {t.guides.steps}
              </h2>
              <ol className="mt-4 flex flex-col border-t border-edge">
                {guide.steps.map((step, i) => (
                  <li
                    key={i}
                    className="flex gap-4 border-b border-edge py-3.5"
                  >
                    <span
                      className="code mt-0.5 shrink-0 text-go tabular-nums"
                      aria-hidden="true"
                    >
                      {formatNumber(i + 1, locale)}
                    </span>
                    <p className="text-sm leading-relaxed text-chalk">{step}</p>
                  </li>
                ))}
              </ol>
            </section>

            {/* Sections */}
            {guide.sections.map((section) => (
              <section key={section.heading} className="mt-10">
                <h2 className="font-display text-title font-medium tracking-tight text-chalk">
                  {section.heading}
                </h2>
                <div className="mt-4 max-w-[62ch] space-y-4">
                  {section.paragraphs.map((p, i) => (
                    <p key={i} className="text-sm leading-relaxed text-mist">
                      <GuideProse text={p} />
                    </p>
                  ))}
                </div>
              </section>
            ))}

            {/* FAQ locale */}
            {guide.faq.length > 0 && (
              <section className="mt-10">
                <h2 className="font-display text-title font-medium tracking-tight text-chalk">
                  {t.home.faqTitle}
                </h2>
                <div className="mt-4 space-y-3">
                  {guide.faq.map((item) => (
                    <details
                      key={item.question}
                      className="group border-t border-edge last:border-b"
                    >
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-3.5 font-medium text-chalk transition-colors hover:text-go [&::-webkit-details-marker]:hidden">
                        <span>{item.question}</span>
                        <ChevronDown
                          aria-hidden="true"
                          className="h-4 w-4 shrink-0 text-mist transition-transform duration-200 group-open:rotate-180 group-open:text-go"
                        />
                      </summary>
                      <div className="max-w-[62ch] pb-4 text-sm leading-relaxed text-mist">
                        <GuideProse text={item.answer} />
                      </div>
                    </details>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Guides associés — maillage interne */}
          {related.length > 0 && (
            <section className="mt-12">
              <h2 className="font-display text-title font-medium tracking-tight text-chalk">
                {t.guides.relatedTitle}
              </h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {related.map((r) => (
                  <li key={r.slug}>
                    <LocaleLink
                      href={`/guides/${r.slug}`}
                      className="panel group flex h-full flex-col gap-1 p-4 transition-colors transition-transform duration-200 ease-out hover:border-go/30"
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-chalk">
                          {r.title}
                        </span>
                        <ArrowRight
                          className="h-3.5 w-3.5 shrink-0 text-mist transition-transform duration-200 group-hover:translate-x-1 group-hover:text-go rtl:rotate-180"
                          aria-hidden="true"
                        />
                      </span>
                      <span className="line-clamp-2 text-xs leading-relaxed text-mist">
                        {r.description}
                      </span>
                    </LocaleLink>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Navigation séquentielle entre guides (rel=prev/next) */}
          {(prev || next) && (
            <nav
              aria-label={t.guides.guidesTitle}
              className="mt-12 grid gap-3 sm:grid-cols-2"
            >
              {prev ? (
                <LocaleLink
                  href={`/guides/${prev.slug}`}
                  rel="prev"
                  className="panel group flex flex-col gap-1 p-4 transition-colors transition-transform duration-200 ease-out hover:border-go/30"
                >
                  <span className="flex items-center gap-1.5 text-xs text-mist">
                    <ArrowLeft
                      className="h-3.5 w-3.5 rtl:rotate-180"
                      aria-hidden="true"
                    />
                    {t.guides.prev}
                  </span>
                  <span className="text-sm font-medium text-chalk">
                    {prev.title}
                  </span>
                </LocaleLink>
              ) : (
                <span className="hidden sm:block" />
              )}
              {next ? (
                <LocaleLink
                  href={`/guides/${next.slug}`}
                  rel="next"
                  className="panel group flex flex-col items-end gap-1 p-4 text-right transition-colors transition-transform duration-200 ease-out hover:border-go/30"
                >
                  <span className="flex items-center gap-1.5 text-xs text-mist">
                    {t.guides.next}
                    <ArrowRight
                      className="h-3.5 w-3.5 rtl:rotate-180"
                      aria-hidden="true"
                    />
                  </span>
                  <span className="text-sm font-medium text-chalk">
                    {next.title}
                  </span>
                </LocaleLink>
              ) : (
                <span className="hidden sm:block" />
              )}
            </nav>
          )}

          {/* Retour */}
          <div className="mt-12">
            <LocaleLink
              href="/guides"
              className={cn(
                buttonVariants({}),
                "inline-flex items-center gap-1.5",
              )}
            >
              <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
              {t.guides.backToGuides}
            </LocaleLink>
          </div>
        </article>
      </div>
    </main>
  );
}
