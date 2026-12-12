import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Eye, FolderSearch, ShieldCheck } from "lucide-react";
import LocaleLink from "@/components/LocaleLink";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getSession } from "@/lib/session";
import { config } from "@/lib/config";
import { getViewer } from "@/lib/github";
import { AppError } from "@/lib/errors";
import { Uploader } from "@/components/Uploader";
import { getT } from "@/lib/i18n/server";
import { localizePath } from "@/lib/i18n/navigation";
import { formatBytes, fill } from "@/lib/i18n/format";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return {
    title: t.meta.importTitle,
    description: t.meta.importDescription,
    robots: { index: false, follow: false },
  };
}

/**
 * Page d'import — réservée aux utilisateurs connectés.
 *
 * Si une archive a été déposée sur la landing (`/`), elle a été déposée dans
 * IndexedDB (`lib/pending-import.ts`) : le composant `Uploader` la récupère
 * à son montage et lance l'envoi. Sinon, la zone de dépôt attend un fichier.
 *
 * Composition : une colonne de travail étroite et centrée, parce que le geste
 * est unique. Le titre ne répète pas le titre de la page dans le `h1` du site :
 * il dit ce qu'on attend de vous, la zone de dépôt le propose, et les trois
 * faits utiles (limite, sécurité, suite) sont posés en dessous sur un filet.
 */
export default async function ImportPage() {
  const [session, { locale, urlLocale, t }] = await Promise.all([
    getSession(),
    getT(),
  ]);
  if (!session) redirect(localizePath("/login", urlLocale));

  /*
   * Le cookie de session survit jusqu'à 7 jours, mais le jeton GitHub qu'il
   * contient peut expirer ou être révoqué bien avant. Sans ce contrôle, le
   * visiteur dépose une archive de 200 Mo, attend l'extraction… puis échoue au
   * push sur un 401. On vérifie donc le jeton **avant** d'afficher la zone de
   * dépôt : s'il est refusé, on passe par `/logout` (purge du cookie) qui
   * relance immédiatement l'autorisation GitHub.
   *
   * Une panne réseau ou un quota API n'est PAS une session expirée : on laisse
   * la page s'afficher, l'upload tranchera avec un message explicite.
   */
  try {
    await getViewer(session.token);
  } catch (err) {
    if (err instanceof AppError && err.code === "UNAUTHORIZED")
      redirect(localizePath("/logout", urlLocale));
  }

  const maxLabel = formatBytes(config.limits.maxUploadBytes, locale);
  const extractLabel = formatBytes(config.limits.maxExtractBytes, locale);

  /* Les trois faits qui comptent avant de déposer un fichier. */
  const facts = [
    {
      icon: Eye,
      label: t.importPage.limitLabel,
      body: fill(t.importPage.limitBody, {
        upload: maxLabel,
        extract: extractLabel,
      }),
    },
    {
      icon: ShieldCheck,
      label: t.importPage.securityLabel,
      body: t.importPage.securityBody,
    },
    {
      icon: FolderSearch,
      label: t.importPage.afterLabel,
      body: t.importPage.afterBody,
    },
  ];

  return (
    <main className="flex-1">
      <div className="mx-auto w-full max-w-3xl px-[var(--gutter)] py-12 sm:py-16">
        {/* --------------------------------------------------------- le titre */}
        <div className="animate-fade-up">
          <h1 className="max-w-[24ch] text-[length:var(--text-display-s)]">
            {t.importPage.dropTitle}
          </h1>
          <p className="mt-4 max-w-[52ch] text-lead leading-relaxed text-mist">
            {t.importPage.lead}
          </p>
        </div>

        {/* -------------------------------------------------- la zone de dépôt */}
        <div className="mt-8">
          <Uploader
            locale={locale}
            maxLabel={maxLabel}
            extractLabel={extractLabel}
            maxBytes={config.limits.maxUploadBytes}
            t={t.uploader}
          />
        </div>

        {/* ----------------------------------------------- les trois faits */}
        <dl className="mt-10 grid gap-px overflow-hidden rounded-[var(--radius-card)] border border-edge bg-edge sm:grid-cols-3">
          {facts.map((f) => (
            <div key={f.label} className="flex flex-col gap-2 bg-panel p-4">
              <dt className="flex items-center gap-1.5 text-sm font-medium text-chalk">
                <f.icon
                  className="h-3.5 w-3.5 shrink-0 text-mist"
                  aria-hidden="true"
                />
                {f.label}
              </dt>
              <dd className="text-xs leading-relaxed text-mist">{f.body}</dd>
            </div>
          ))}
        </dl>

        {/* --------------------------------------------- le détour facultatif */}
        <div className="mt-8 flex flex-col gap-3 border-t border-edge pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-[44ch] text-sm leading-relaxed text-mist">
            {t.importPage.browseLead}
          </p>
          <LocaleLink
            href="/repos"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "shrink-0",
            )}
          >
            <FolderSearch className="h-4 w-4" aria-hidden="true" />
            {t.importPage.browseCta}
          </LocaleLink>
        </div>
      </div>
    </main>
  );
}
