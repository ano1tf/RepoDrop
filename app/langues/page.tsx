import type { Metadata } from "next";
import LocaleLink from "@/components/LocaleLink";
import { ArrowRight, Check, Languages } from "lucide-react";
import { getT } from "@/lib/i18n/server";
import { DICTIONARIES } from "@/lib/i18n/dictionary";
import {
  LOCALES,
  dirOf,
  localeDefinition,
  ogLocaleOf,
} from "@/lib/i18n/locales";
import { localeSwitchPath } from "@/lib/i18n/navigation";
import { fill, formatNumber } from "@/lib/i18n/format";
import { languageLabeler } from "@/lib/i18n/search";
import { buildPageMetadata, serializeJsonLd } from "@/lib/seo";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Page de présentation des langues (`/langues`).
 *
 * Elle sert de **preview** : chaque carte montre le titre et l'accroche tirés
 * du dictionnaire de la langue (pas une simple liste de noms), et cliquer
 * dessus bascule réellement l'interface (`/api/locale?to=xx&next=/langues`), puis y
 * revient.
 *
 * `noindex` : c'est un utilitaire de démonstration, pas du contenu éditorial.
 */
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getT();
  return buildPageMetadata({
    title: t.nav.language,
    description: t.meta.description,
    path: "/langues",
    noIndex: true,
    ogLocale: ogLocaleOf(locale),
  });
}

export default async function LanguagesPage() {
  const { locale, t } = await getT();
  const languageName = languageLabeler(locale);

  const jsonLd = serializeJsonLd({
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `${t.nav.language} — RepoDrop`,
    numberOfItems: LOCALES.length,
    itemListElement: LOCALES.map((l, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: l.nativeName,
      identifier: l.code,
    })),
  });

  return (
    <main className="flex-1">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd }}
      />

      <div className="mx-auto max-w-[var(--container-page)] px-[var(--gutter)] py-12 sm:py-16">
        <div className="animate-fade-up section-head">
          <h1 className="flex items-center gap-3">
            <Languages className="h-6 w-6 text-go" aria-hidden="true" />
            {t.nav.language}
          </h1>
          <p className="mt-4 text-lead leading-relaxed text-mist">
            {t.home.statLanguagesSub}
          </p>
          <p className="mt-2 text-sm text-go">
            {formatNumber(LOCALES.length, locale)}
            <span className="text-faint"> · </span>
            {fill(t.nav.languageCurrent, {
              name: localeDefinition(locale).nativeName,
            })}
          </p>
        </div>

        <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {LOCALES.map((l) => {
            const dict = DICTIONARIES[l.code];
            const active = l.code === locale;
            return (
              <li key={l.code}>
                <a
                  href={localeSwitchPath(l.code, "/langues")}
                  rel="nofollow"
                  lang={l.code}
                  dir={l.dir}
                  aria-current={active ? "true" : undefined}
                  className={cn(
                    "panel group flex h-full flex-col gap-2 p-4 transition-colors duration-150",
                    active ? "border border-go/50" : "hover:border-edge2",
                  )}
                >
                  <div className="flex items-center gap-2">
                    <span aria-hidden="true" className="text-xl leading-none">
                      {l.flag}
                    </span>
                    <span className="flex-1 truncate font-medium text-chalk">
                      {l.nativeName}
                    </span>
                    <span className="code text-faint">{l.code}</span>
                    {active && <Check className="h-4 w-4 shrink-0 text-go" />}
                  </div>

                  <p
                    lang={locale}
                    dir={dirOf(locale)}
                    className="flex flex-wrap items-center gap-2 text-xs text-faint"
                  >
                    <span>{languageName(l)}</span>
                    {l.dir === "rtl" && (
                      <span className="rounded-[var(--radius-tag)] border border-edge px-1.5 py-0.5 text-2xs text-mist">
                        {t.nav.rightToLeft}
                      </span>
                    )}
                  </p>

                  {/* Aperçu réel : le titre de la langue, pas une étiquette. */}
                  <p className="mt-1 line-clamp-2 text-sm font-medium leading-snug text-chalk">
                    {dict.meta.title}
                  </p>
                  <p className="line-clamp-2 text-xs leading-relaxed text-mist">
                    {dict.home.heroTitleLine2}
                  </p>

                  <span className="mt-auto inline-flex items-center gap-1 pt-2 text-xs font-medium text-go opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                    {dict.nav.languageChange}
                    <ArrowRight className="h-3 w-3 rtl:rotate-180" />
                  </span>
                </a>
              </li>
            );
          })}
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
