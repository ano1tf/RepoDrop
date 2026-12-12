import type { Metadata } from "next";
import LocaleLink from "@/components/LocaleLink";
import { ArrowRight, Search } from "lucide-react";
import { getT } from "@/lib/i18n/server";
import { ogLocaleOf } from "@/lib/i18n/locales";
import {
  buildGuidesIndexStructuredData,
  buildPageMetadata,
  resolveSiteUrl,
  serializeJsonLd,
} from "@/lib/seo";
import { getGuides } from "@/lib/seo-guides";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { headers } from "next/headers";

/**
 * Page d'index des **guides SEO** (`/guides`).
 *
 * Page publique indexable : elle regroupe l'ensemble du contenu éditorial
 * ciblé par mots-clés (import RAR/ZIP/TAR sur GitHub…) et sert de hub de
 * maillage interne vers chaque guide. Les données structurées `ItemList`
 * aident les moteurs à hiérarchiser le contenu.
 */
export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getT();
  return buildPageMetadata({
    title: t.guides.guidesTitle,
    description: t.guides.guidesLead,
    path: "/guides",
    ogLocale: ogLocaleOf(locale),
  });
}

export default async function GuidesPage() {
  const [reqHeaders, { locale, t }] = await Promise.all([headers(), getT()]);
  const baseUrl = resolveSiteUrl({ headers: reqHeaders });

  const guides = getGuides(locale);
  const jsonLd = serializeJsonLd(
    buildGuidesIndexStructuredData(
      baseUrl,
      guides,
      [
        { name: t.footer.home, path: "/" },
        { name: t.guides.guidesTitle, path: "/guides" },
      ],
      { name: t.guides.guidesTitle, description: t.guides.guidesLead, locale },
    ),
  );

  return (
    <main className="flex-1">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd }}
      />
      <div className="mx-auto max-w-[var(--container-page)] px-[var(--gutter)] py-12 sm:py-16">
        {/*
 Un index, pas une pile de cartes : le titre de chaque guide est une
 rangée sur une grille de deux colonnes, séparée par un filet. On
 parcourt les titres d'un œil, on ne lit pas cinq encadrés.
 */}
        <div className="flex flex-col gap-6 border-b border-edge pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div className="animate-fade-up section-head">
            <h1>{t.guides.guidesTitle}</h1>
            <p className="mt-4 max-w-[52ch] text-lead leading-relaxed text-mist">
              {t.guides.guidesLead}
            </p>
          </div>
          <LocaleLink
            href="/recherche"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "shrink-0",
            )}
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            {t.guides.searchTitle}
          </LocaleLink>
        </div>

        <ul className="grid sm:grid-cols-2">
          {guides.map((guide) => (
            <li key={guide.slug} className="border-b border-edge">
              <LocaleLink
                href={`/guides/${guide.slug}`}
                className="group flex h-full flex-col gap-2 py-6 pe-6 transition-colors duration-200"
              >
                <div className="flex items-start justify-between gap-4">
                  <h2 className="text-title font-medium text-chalk transition-colors duration-200 group-hover:text-go">
                    {guide.title}
                  </h2>
                  <ArrowRight
                    className="mt-1 h-4 w-4 shrink-0 text-faint transition-[transform,color] duration-200 group-hover:translate-x-0.5 group-hover:text-go rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
                    aria-hidden="true"
                  />
                </div>
                <p className="text-sm leading-relaxed text-mist">
                  {guide.description}
                </p>
                <span className="mt-auto inline-flex items-center gap-1 pt-2 text-xs font-medium text-go">
                  {t.guides.readMore}
                </span>
              </LocaleLink>
            </li>
          ))}
        </ul>

        <div className="mt-10">
          <LocaleLink
            href="/"
            className={cn(buttonVariants({ variant: "outline" }))}
          >
            {t.notFound.back}
          </LocaleLink>
        </div>
      </div>
    </main>
  );
}
