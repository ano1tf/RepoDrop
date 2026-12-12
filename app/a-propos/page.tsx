import type { Metadata } from "next";
import LocaleLink from "@/components/LocaleLink";

import {
  buildAboutStructuredData,
  buildPageMetadata,
  serializeJsonLd,
  SITE_NAME,
} from "@/lib/seo";
import { getT } from "@/lib/i18n/server";
import { ogLocaleOf } from "@/lib/i18n/locales";

/**
 * Page « À propos » indexable (`/a-propos`).
 *
 * Page de confiance : mission, sécurité, localisation. Elle émet un
 * JSON-LD `AboutPage` + `Organization` (preuve d'E-E-A-T) et figure dans le
 * sitemap et le pied de page, pour renforcer l'entité RepoDrop auprès des
 * moteurs au-delà des mots-clés transactionnels.
 */
// Ne pas figer le dictionnaire français à la compilation : le rendu dépend de la requête.
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getT();
  return buildPageMetadata({
    title: t.about.aboutTitle,
    description: t.about.aboutLead,
    keywords: [
      SITE_NAME,
      t.about.aboutTitle,
      "GitHub",
      ".rar",
      ".zip",
      ".tar.gz",
    ],
    path: "/a-propos",
    ogLocale: ogLocaleOf(locale),
  });
}

export default async function AboutPage() {
  const { locale, t } = await getT();
  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? "https://repodrop.com";

  const structuredData = buildAboutStructuredData(origin, {
    title: `${t.about.aboutTitle} — ${SITE_NAME}`,
    description: t.about.aboutLead,
    breadcrumbs: [
      { name: t.footer.home, path: "/" },
      { name: t.about.aboutTitle, path: "/a-propos" },
    ],
    inLanguage: locale,
  });

  const breadcrumbs = [
    { name: t.footer.home, path: "/" },
    { name: t.about.aboutTitle, path: "/a-propos" },
  ];

  const sections = [
    { heading: t.about.aboutSecurityTitle, body: t.about.aboutSecurityBody },
    { heading: t.about.aboutLocalTitle, body: t.about.aboutLocalBody },
    { heading: t.about.aboutFaqTitle, body: t.about.aboutFaqBody },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }}
      />
      <main className="mx-auto w-full max-w-3xl px-[var(--gutter)] py-12 sm:py-16">
        <nav aria-label={t.about.aboutTitle} className="mb-10">
          <ol className="flex flex-wrap items-center gap-2 text-xs text-faint">
            {breadcrumbs.map((crumb, index) => (
              <li key={crumb.name} className="flex items-center gap-2">
                {index > 0 && <span aria-hidden="true">/</span>}
                {crumb.path === "/" ? (
                  <LocaleLink
                    href={crumb.path}
                    className="font-medium text-chalk hover:underline"
                  >
                    {crumb.name}
                  </LocaleLink>
                ) : (
                  <span className="font-medium text-chalk">{crumb.name}</span>
                )}
              </li>
            ))}
          </ol>
        </nav>

        <header className="mb-12 max-w-[52ch]">
          <h1>{t.about.aboutTitle}</h1>
          <p className="mt-4 text-lead leading-relaxed text-mist">
            {t.about.aboutLead}
          </p>
        </header>

        <div className="space-y-12">
          <section>
            <h2 className="text-xl font-semibold tracking-tight">
              {t.about.aboutMissionTitle}
            </h2>
            <p className="mt-3 leading-relaxed text-mist">
              {t.about.aboutIntro}
            </p>
          </section>

          {sections.map((section) => (
            <section key={section.heading}>
              <h2 className="text-xl font-semibold tracking-tight">
                {section.heading}
              </h2>
              <p className="mt-3 leading-relaxed text-mist">{section.body}</p>
            </section>
          ))}
        </div>

        <div className="mt-16 border-t border-edge pt-8">
          <LocaleLink
            href="/"
            className="group inline-flex items-center gap-2 text-sm font-medium text-mist transition-colors duration-150 hover:text-go"
          >
            <span aria-hidden="true" className="inline-block rtl:rotate-180">
              ←
            </span>{" "}
            {t.footer.home}
          </LocaleLink>
        </div>
      </main>
    </>
  );
}
