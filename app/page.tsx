import type { Metadata } from "next";
import { headers } from "next/headers";
import LocaleLink from "@/components/LocaleLink";
import {
  Archive,
  ArrowRight,
  Check,
  ChevronDown,
  Eye,
  FileArchive,
  FileWarning,
  FolderArchive,
  Gauge,
  GitBranch,
  Lock,
  MousePointerClick,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import { getSession } from "@/lib/session";
import {
  buildPageMetadata,
  buildStructuredData,
  resolveSiteUrl,
  serializeJsonLd,
} from "@/lib/seo";
import { WorkflowDemo } from "@/components/WorkflowDemo";
import { demoCopyFrom } from "@/components/workflow-demo/copy";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getT } from "@/lib/i18n/server";
import { LOCALES, ogLocaleOf } from "@/lib/i18n/locales";
import type { Dict } from "@/lib/i18n/types";
import { demoRepository } from "@/lib/demo-repo";
import { fill, formatBytes, formatNumber } from "@/lib/i18n/format";
import { config } from "@/lib/config";
import { getGuides } from "@/lib/seo-guides";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getT();
  return buildPageMetadata({
    title: undefined,
    description: t.meta.description,
    path: "/",
    // Le titre localisé remplace le titre par défaut du layout.
    overrideTitle: t.meta.title,
    ogLocale: ogLocaleOf(locale),
  });
}

/*
 * Le parcours de la page, dans l'ordre :
 * hero — ce que fait le produit, l'action, et la démonstration vivante
 * formats — les cinq extensions réellement lues, en clair
 * étapes — les trois gestes, sur une ligne de rail
 * garanties — ce que le serveur refuse, parce que c'est la vraie objection
 * guides — le maillage éditorial
 * FAQ — les cinq questions qui restent
 * clôture — l'action, une seule fois de plus
 *
 * Une idée par écran : pas de bandeau de chiffres inventés, pas de grille de
 * fonctionnalités à icônes, pas de chapeau au-dessus d'un titre. Chaque section
 * montre un fait du produit ; l'accueil n'empile pas des adjectifs.
 */
export default async function Home() {
  const [session, reqHeaders, { locale, t }] = await Promise.all([
    getSession(),
    headers(),
    getT(),
  ]);
  const baseUrl = resolveSiteUrl({ headers: reqHeaders });

  /*
   * Les gabarits du dictionnaire portent des accolades (`{upload}`,
   * `{extract}`, `{files}`) : ils doivent être remplis au rendu, sinon le
   * visiteur lit « jusqu'à {upload} compressés ». Les valeurs viennent de la
   * configuration (donc des vraies limites du serveur) et sont formatées dans
   * la langue courante — « 200 Mo » en français, « 200 MB » en anglais.
   * Le même objet `limitValues` alimente la FAQ visible **et** les données
   * structurées JSON-LD, pour que les deux ne divergent jamais.
   */
  const limitValues = {
    upload: formatBytes(config.limits.maxUploadBytes, locale),
    extract: formatBytes(config.limits.maxExtractBytes, locale),
    files: formatNumber(config.limits.maxFiles, locale),
    uploads: formatNumber(config.limits.uploadsPerHour, locale),
    pushes: formatNumber(config.limits.pushesPerHour, locale),
  };

  const faqItems = [
    { question: t.faq.q1, answer: t.faq.a1 },
    { question: t.faq.q2, answer: fill(t.faq.a2, limitValues) },
    { question: t.faq.q3, answer: t.faq.a3 },
    { question: t.faq.q4, answer: t.faq.a4 },
    { question: t.faq.q5, answer: t.faq.a5 },
  ];

  const jsonLd = serializeJsonLd(
    buildStructuredData(baseUrl, {
      locale,
      title: t.meta.title,
      description: t.meta.description,
      faq: faqItems,
      // HowTo : les étapes « Comment ça marche » de l'accueil.
      steps: [t.home.step1Title, t.home.step2Title, t.home.step3Title],
      features: [
        t.home.feature1Body,
        t.home.feature2Body,
        t.home.feature3Body,
        t.home.feature4Body,
        t.home.feature5Body,
      ],
    }),
  );
  // Un visiteur doit se connecter avant de pouvoir importer ; un utilisateur
  // connecté va droit à la page d'import.
  const ctaHref = session ? "/import" : "/login";
  const ctaLabel = t.home.ctaImport;

  /* Ce que le serveur refuse, dans l'ordre où un import le rencontre. */
  const guards = [
    { icon: FileWarning, title: t.home.guard1Title, body: t.home.guard1Body },
    {
      icon: ShieldCheck,
      title: t.home.guard2Title,
      body: fill(t.home.guard2Body, limitValues),
    },
    { icon: Lock, title: t.home.guard3Title, body: t.home.guard3Body },
    {
      icon: Gauge,
      title: t.home.guard4Title,
      body: fill(t.home.guard4Body, limitValues),
    },
  ];

  /* Les trois gestes, sur une ligne de rail. */
  const steps = [
    { title: t.home.step1Title, body: t.home.step1Body, icon: Lock },
    {
      title: t.home.step2Title,
      body: t.home.step2Body,
      icon: MousePointerClick,
    },
    { title: t.home.step3Title, body: t.home.step3Body, icon: GitBranch },
  ];

  /* Les cinq capacités, en rangées : un titre, une ligne, rien de plus. */
  const capabilities = [
    { icon: Archive, title: t.home.feature1Title, body: t.home.feature1Body },
    { icon: Eye, title: t.home.feature3Title, body: t.home.feature3Body },
    { icon: Terminal, title: t.home.feature4Title, body: t.home.feature4Body },
    { icon: GitBranch, title: t.home.feature5Title, body: t.home.feature5Body },
  ];

  return (
    <main className="flex-1">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd }}
      />

      {/* --------------------------------------------------------------- hero */}
      <section className="relative">
        <div className="mx-auto grid max-w-[var(--container-page)] items-center gap-x-16 gap-y-12 px-[var(--gutter)] pb-[var(--section-gap-s)] pt-14 sm:pt-20 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:pt-24">
          <div>
            <h1>
              {t.home.heroTitleLine1}
              <br />
              {t.home.heroTitleLine2}
            </h1>
            <p className="mt-6 max-w-[46ch] text-lead leading-relaxed text-mist">
              {t.home.heroBody}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <LocaleLink
                href={ctaHref}
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "w-full sm:w-auto",
                )}
              >
                <FolderArchive className="h-4 w-4" aria-hidden="true" />
                {ctaLabel}
                <ArrowRight
                  className="h-4 w-4 rtl:rotate-180"
                  aria-hidden="true"
                />
              </LocaleLink>
              <a
                href="#comment"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "w-full sm:w-auto",
                )}
              >
                {t.home.ctaHow}
              </a>
            </div>

            <ul className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-faint">
              <CheckItem>{t.home.checkSandboxed}</CheckItem>
              <CheckItem>{t.home.checkToken}</CheckItem>
              <CheckItem>
                {fill(t.home.checkLanguages, {
                  count: formatNumber(LOCALES.length, locale),
                })}
              </CheckItem>
            </ul>
          </div>

          {/*
 La démonstration : le produit lui-même, pas une illustration. Elle
 reçoit un .zip réel, en lit l'index localement, et annonce le dépôt
 qui sera créé. Le panneau de droite montre où l'archive arrive.
 */}
          <div className="min-w-0">
            <WorkflowDemo
              copy={demoCopyFrom(t.home)}
              locale={locale}
              authenticated={Boolean(session)}
              maxBytes={config.limits.maxUploadBytes}
            />
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------- ce qui est lu */}
      <section className="border-y border border-edge bg-ink2/60">
        <div className="mx-auto flex max-w-[var(--container-page)] flex-col gap-6 px-[var(--gutter)] py-12 lg:flex-row lg:items-center lg:justify-between lg:gap-12">
          <div className="min-w-0">
            <h2 className="text-title">{t.home.formatsTitle}</h2>
            <p className="mt-2 max-w-[56ch] text-sm leading-relaxed text-mist">
              {t.home.formatsBody}
            </p>
          </div>
          <ul className="flex flex-wrap items-center gap-2">
            {[".rar", ".zip", ".tar", ".tar.gz", ".tgz"].map((ext) => (
              <li
                key={ext}
                className="inline-flex items-center gap-2 rounded-[var(--radius-control)] border border-edge bg-panel px-3 py-2 text-sm text-chalk"
              >
                <FileArchive
                  className="h-3.5 w-3.5 text-go"
                  aria-hidden="true"
                />
                <bdi dir="ltr" className="code text-chalk">
                  {ext}
                </bdi>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ----------------------------------------------------------- étapes */}
      <section id="comment" className="scroll-mt-24">
        <div className="mx-auto max-w-[var(--container-page)] px-[var(--gutter)] py-[var(--section-gap)]">
          <div className="section-head">
            <h2>{t.home.stepsTitle}</h2>
            <p className="mt-4 text-lead leading-relaxed text-mist">
              {t.home.stepsLead}
            </p>
          </div>

          {/*
 Une vraie liste ordonnée : la séquence est réelle, donc le compteur
 est légitime (il n'est pas un numéro décoratif posé sur une carte).
 */}
          <ol className="mt-12 grid gap-px overflow-hidden rounded-[var(--radius-card)] border border-edge bg-edge md:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.title} className="bg-panel">
                <div className="flex h-full flex-col p-6 sm:p-7">
                  <div className="flex items-center gap-3">
                    <span
                      className="code grid h-7 w-7 shrink-0 place-items-center rounded-[var(--radius-tag)] border border-edge bg-ink text-xs text-mist"
                      aria-hidden="true"
                    >
                      {formatNumber(i + 1, locale)}
                    </span>
                    <s.icon
                      className="h-[1.125rem] w-[1.125rem] text-go"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mt-5">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-mist">
                    {s.body}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ------------------------------------------------------- garanties */}
      <section
        id="securite"
        className="scroll-mt-24 border-t border-edge bg-ink2/60"
      >
        <div className="mx-auto max-w-[var(--container-page)] px-[var(--gutter)] py-[var(--section-gap)]">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
            <div className="section-head">
              <h2>{t.home.securityTitle}</h2>
              <p className="mt-4 text-lead leading-relaxed text-mist">
                {t.home.securityLead}
              </p>
              <p className="mt-6 max-w-[46ch] border-t border-edge pt-5 text-xs leading-relaxed text-faint">
                {fill(t.home.limitsNote, limitValues)}
              </p>
            </div>

            {/*
 Des rangées, pas une grille de cartes : quatre vérifications qui
 s'enchaînent, séparées par un filet. Un titre, une phrase, un
 signe. Ce qu'un refus veut dire se lit mieux en liste.
 */}
            <dl className="divide-y divide-edge border-y border-edge">
              {guards.map((g) => (
                <div key={g.title} className="flex gap-4 py-5">
                  <span className="mt-0.5 shrink-0 text-go" aria-hidden="true">
                    <g.icon className="h-[1.125rem] w-[1.125rem]" />
                  </span>
                  <div className="min-w-0">
                    <dt className="text-sm font-medium text-chalk">
                      {g.title}
                    </dt>
                    <dd className="mt-1 text-sm leading-relaxed text-mist">
                      {g.body}
                    </dd>
                  </div>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------- capacités */}
      <section>
        <div className="mx-auto max-w-[var(--container-page)] px-[var(--gutter)] py-[var(--section-gap)]">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
            <div className="section-head">
              <h2>
                {t.home.featuresTitle}
                <span className="block text-mist">
                  {t.home.featuresTitleAccent}
                </span>
              </h2>
              <p className="mt-4 text-lead leading-relaxed text-mist">
                {t.home.featuresLead}
              </p>
            </div>

            {/*
 Rangées de définition : le titre à gauche, l'explication à droite,
 un filet entre chaque. Aucune tuile d'icône au-dessus d'un titre,
 aucun emoji, aucun carton identique répété trois fois.
 */}
            <dl className="divide-y divide-edge border-y border-edge">
              {capabilities.map((f) => (
                <div
                  key={f.title}
                  className="grid gap-2 py-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] sm:gap-8"
                >
                  <dt className="flex items-start gap-2.5 text-sm font-medium text-chalk">
                    <f.icon
                      className="mt-0.5 h-4 w-4 shrink-0 text-mist"
                      aria-hidden="true"
                    />
                    {f.title}
                  </dt>
                  <dd className="text-sm leading-relaxed text-mist">
                    {f.body}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------------- guides */}
      {/*
 Section de maillage interne : chaque guide est une page indexable
 ciblée par mots-clés (import RAR/ZIP/TAR sur GitHub…). Les liens
 depuis l'accueil renforcent la hiérarchie du site et aident les
 moteurs à découvrir le contenu éditorial.
 */}
      <section
        id="guides"
        className="scroll-mt-24 border-t border-edge bg-ink2/60"
      >
        <div className="mx-auto max-w-[var(--container-page)] px-[var(--gutter)] py-[var(--section-gap)]">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="section-head">
              <h2>{t.guides.guidesTitle}</h2>
              <p className="mt-4 text-lead leading-relaxed text-mist">
                {t.guides.guidesLead}
              </p>
            </div>
            <LocaleLink
              href="/guides"
              className="inline-flex items-center gap-1.5 text-sm text-go transition-colors duration-150 hover:text-chalk"
            >
              {t.guides.readMore}
              <ArrowRight
                className="h-3.5 w-3.5 rtl:rotate-180"
                aria-hidden="true"
              />
            </LocaleLink>
          </div>

          {/* Même écriture que l'index des guides : des filets, pas des cartes. */}
          <ul className="mt-10 grid gap-x-10 border-t border-edge sm:grid-cols-2">
            {getGuides(locale).map((guide) => (
              <li key={guide.slug} className="border-b border-edge">
                <LocaleLink
                  href={`/guides/${guide.slug}`}
                  className="group flex h-full flex-col gap-1.5 py-4"
                >
                  <span className="flex items-start justify-between gap-4">
                    <h3 className="font-display text-base font-medium leading-snug text-chalk transition-colors duration-150 group-hover:text-go">
                      {guide.title}
                    </h3>
                    <ArrowRight
                      className="mt-1 h-4 w-4 shrink-0 text-faint transition-[color,transform] duration-150 group-hover:translate-x-0.5 group-hover:text-go rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                  <p className="line-clamp-2 max-w-[46ch] text-sm leading-relaxed text-mist">
                    {guide.description}
                  </p>
                </LocaleLink>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* -------------------------------------------------------------- FAQ */}
      <section id="faq" className="scroll-mt-24">
        <div className="mx-auto max-w-[var(--container-page)] px-[var(--gutter)] py-[var(--section-gap)]">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
            <div className="section-head">
              <h2>{t.home.faqTitle}</h2>
              <p className="mt-4 text-lead leading-relaxed text-mist">
                {t.home.faqLead}
              </p>
            </div>
            <div className="divide-y divide-edge border-y border-edge">
              {faqItems.map((item) => (
                <details key={item.question} className="group">
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 text-[text-[15px]] font-medium text-chalk transition-colors duration-150 hover:text-go [&::-webkit-details-marker]:hidden">
                    <span>{item.question}</span>
                    <ChevronDown
                      aria-hidden="true"
                      className="mt-0.5 h-4 w-4 shrink-0 text-faint transition-transform duration-200 group-open:rotate-180 group-open:text-go"
                    />
                  </summary>
                  <p className="max-w-[68ch] pb-6 text-sm leading-relaxed text-mist">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------------- clôture */}
      <section className="border-t border-edge bg-ink2/60">
        <div className="mx-auto flex max-w-[var(--container-page)] flex-col gap-8 px-[var(--gutter)] py-[var(--section-gap-s)] lg:flex-row lg:items-end lg:justify-between">
          <div className="section-head">
            <h2>{t.home.ctaTitle}</h2>
            <p className="mt-4 max-w-[52ch] text-lead leading-relaxed text-mist">
              {t.home.ctaLead}
            </p>
          </div>
          <div className="shrink-0">
            <LocaleLink
              href={ctaHref}
              className={cn(buttonVariants({ size: "lg" }), "w-full sm:w-auto")}
            >
              <FolderArchive className="h-4 w-4" aria-hidden="true" />
              {ctaLabel}
              <ArrowRight
                className="h-4 w-4 rtl:rotate-180"
                aria-hidden="true"
              />
            </LocaleLink>
          </div>
        </div>
      </section>

      {/* Le résultat d'un import, en pied de parcours. */}
      <GitHubRepoMock t={t} locale={locale} />
    </main>
  );
}

/* ------------------------------------------------------------------ briques */

function CheckItem({ children }: { children: React.ReactNode }) {
  return (
    <li className="inline-flex items-center gap-1.5">
      <Check className="h-3.5 w-3.5 text-go" aria-hidden="true" /> {children}
    </li>
  );
}

/**
 * Ce qui existe **après** l'import : une page de dépôt GitHub avec ses fichiers
 * et son commit. Ce n'est pas une fenêtre de navigateur dessinée (pas de barre
 * de titre décorative, pas de pastilles couleur) : c'est une capture mise en
 * page, avec sa légende au-dessous, comme une figure de document.
 *
 * 100 % décoratif : aucun appel réseau, aucun état.
 */
function GitHubRepoMock({ t, locale }: { t: Dict; locale: string }) {
  const fileName = t.home.mockFile;
  const repo = demoRepository(fileName);
  const files = [
    { name: "src/", dir: true, meta: "" },
    { name: "package.json", meta: formatBytes(1126, locale) },
    { name: "README.md", meta: formatBytes(2458, locale) },
    { name: ".gitignore", meta: formatBytes(312, locale) },
  ];

  return (
    <figure className="mx-auto max-w-[var(--container-page)] px-[var(--gutter)] pb-[var(--section-gap-s)]">
      <div className="panel overflow-hidden">
        {/* En-tête de dépôt : propriétaire, nom, visibilité, branche. */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-edge px-5 py-4">
          <FolderArchive
            className="h-4 w-4 shrink-0 text-mist"
            aria-hidden="true"
          />
          <bdi dir="ltr" className="code text-sm text-mist">
            {`${repo.owner}/`}
            <span className="font-semibold text-chalk">{repo.name}</span>
          </bdi>
          <span className="rounded-[var(--radius-tag)] border border-edge px-2 py-0.5 text-xs text-faint">
            {t.ui.public}
          </span>
          <span className="ms-auto inline-flex items-center gap-1.5 text-xs text-mist">
            <GitBranch className="h-3 w-3 text-faint" aria-hidden="true" />
            <bdi dir="ltr" className="code">
              main
            </bdi>
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs text-faint">
            <Archive className="h-3 w-3" aria-hidden="true" />
            <bdi dir="ltr" className="code">
              {fileName}
            </bdi>
          </span>
        </div>

        {/* Le commit d'import, en tête de liste comme sur GitHub. */}
        <div className="flex flex-wrap items-center gap-2.5 border-b border-edge bg-ink2/50 px-5 py-3">
          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-go/40 bg-go/10 text-go">
            <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
          </span>
          <span className="min-w-0 truncate text-xs font-medium text-chalk">
            {t.home.demoPushed}
          </span>
          <span className="min-w-0 truncate text-xs text-mist">
            {fill(t.job.commitDefault, { name: fileName })}
          </span>
        </div>

        <ul className="divide-y divide-edge">
          {files.map((row) => (
            <li
              key={row.name}
              className="flex items-center gap-2.5 px-5 py-2.5"
            >
              {row.dir ? (
                <FolderArchive
                  className="h-3.5 w-3.5 shrink-0 text-mist"
                  aria-hidden="true"
                />
              ) : (
                <FileArchive
                  className="h-3.5 w-3.5 shrink-0 text-faint"
                  aria-hidden="true"
                />
              )}
              <bdi
                dir="ltr"
                className={cn("code", row.dir ? "text-chalk" : "text-mist")}
              >
                {row.name}
              </bdi>
              <span className="ms-auto shrink-0 text-xs text-faint">
                {row.meta}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <figcaption className="mt-3 text-xs text-faint">
        {t.home.demoPushed}
      </figcaption>
    </figure>
  );
}
